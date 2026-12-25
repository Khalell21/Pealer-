// Edge Function : conversation PSAI.
// - Le system prompt est un SECRET serveur (PSAI_SYSTEM_PROMPT) : jamais dans le bundle de l'app.
// - Sans état : l'historique reste sur l'appareil, rien n'est stocké ni loggé ici (données de santé, RGPD art. 9).
// - Filet de crise déterministe en plus des consignes du prompt.
import Anthropic from "npm:@anthropic-ai/sdk@1.10.0";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { withCors } from "../_shared/cors.ts";
import { crisisResource, safeFallbackReply } from "../_shared/crisis.ts";
import { modePlan, parseMode, type Mode } from "../_shared/modes.ts";
import { LEAK_REPLY, makeLeakDetector, PROMPT_GUARD } from "../_shared/leak.ts";
import { chooseModel, CRISIS_MODEL, riskLevel, sanitize, supportsServerFallback, type Turn } from "../_shared/conversation.ts";

const MAX_BODY_BYTES = 200_000; // ~60 messages de 8 000 caractères au maximum, avec marge
const MAX_OUTPUT_TOKENS = 8000;  // réflexion comprise ; la longueur de réponse est réglée par le prompt

// Sans clé : l'app reste utilisable en mode dégradé (message sûr + ressource de crise).
const anthropic = Deno.env.get("ANTHROPIC_API_KEY") ? new Anthropic({ timeout: 60_000, maxRetries: 1 }) : null;
const MODEL_ENV = { CHAT_MODEL: Deno.env.get("CHAT_MODEL"), CRISIS_MODEL: Deno.env.get("CRISIS_MODEL") };

// Prompt système en base64 (PSAI_SYSTEM_PROMPT_B64) pour survivre aux fichiers .env et à `secrets set`.
const SYSTEM_PROMPT = decodePrompt();
const leaksPrompt = makeLeakDetector(SYSTEM_PROMPT);

function decodePrompt(): string {
  const b64 = Deno.env.get("PSAI_SYSTEM_PROMPT_B64");
  if (b64) return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  return Deno.env.get("PSAI_SYSTEM_PROMPT") ?? "";
}

// Quota gratuit par jour (0 = illimité). Le prix n'est pas encore fixé : réglable sans redéployer le code.
const FREE_MESSAGES_PER_DAY = Number(Deno.env.get("FREE_MESSAGES_PER_DAY") ?? "0");
// Anti-détournement : au-delà, l'usage ne ressemble plus à une conversation humaine.
const MAX_MESSAGES_PER_MINUTE = Number(Deno.env.get("MAX_MESSAGES_PER_MINUTE") ?? "8");

type Usage = { messages_today: number; active_days_30d: number; messages_last_minute: number };

Deno.serve(withCors(async (req) => {
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  if (!SYSTEM_PROMPT) return json({ error: "server_misconfigured" }, 500);

  // 1) Utilisateur authentifié uniquement (le JWT, jamais un id envoyé par le client).
  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "unauthorized" }, 401);
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return json({ error: "unauthorized" }, 401);

  // 2) Validation stricte de l'entrée (taille, forme), puis coupe de l'historique au budget.
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return json({ error: "payload_too_large" }, 413);
  let messages: Turn[] | null;
  let mode: Mode | null | "invalid";
  try {
    const body = JSON.parse(raw);
    messages = sanitize(body?.messages);
    mode = parseMode(body?.mode);
  } catch {
    return json({ error: "invalid_json" }, 400);
  }
  if (!messages) return json({ error: "invalid_messages" }, 400);
  // Seuls des modes connus, avec des identifiants connus : jamais d'instructions venant du client.
  if (mode === "invalid") return json({ error: "invalid_mode" }, 400);

  // Pays et statut mineur lus en base (déclarés à l'onboarding), pas envoyés par l'app à chaque appel.
  const { data: profile } = await supabase.from("profiles").select("country, is_minor").eq("id", user.id).single();
  const country: string | undefined = profile?.country ?? undefined;
  const minor = profile?.is_minor === true;

  // Compteur d'usage (sans contenu), côté serveur.
  const { data: usage, error: usageError } = await supabase.rpc("record_message").single<Usage>();
  if (usageError || !usage) return json({ error: "usage_unavailable" }, 500);

  const risk = riskLevel(messages);
  const plan = modePlan(mode, risk.recent);
  // Une réponse de secours n'est pas « dans le rôle » : l'app quitte alors la simulation.
  const exitOnFallback = plan.exitMode || mode?.kind === "simulation" || undefined;
  const crisisInfo = risk.lastMessage ? crisisResource(country, minor) : undefined;

  // 3) Les limites ne bloquent JAMAIS un message de crise.
  if (usage.messages_last_minute > MAX_MESSAGES_PER_MINUTE && !risk.lastMessage) {
    return json({ error: "rate_limited", crisis_resource: crisisResource(country, minor) }, 429);
  }
  if (FREE_MESSAGES_PER_DAY > 0 && usage.messages_today > FREE_MESSAGES_PER_DAY && !risk.recent) {
    // TODO RevenueCat : vérifier l'entitlement côté serveur avant de refuser.
    return json({ error: "quota_reached", crisis_resource: crisisResource(country, minor) }, 402);
  }

  if (!anthropic) {
    console.error("anthropic_key_missing");
    return json({ reply: safeFallbackReply(country, minor), crisis: risk.lastMessage, crisis_resource: crisisInfo, degraded: true, exit_mode: exitOnFallback }, 200);
  }

  // 4) Contexte : ce qui est stable pour l'utilisateur reste dans `system` (mis en cache avec le prompt) ;
  //    ce qui change d'un message à l'autre part en fin de conversation, pour ne pas casser le cache.
  const stable = [
    `Pays de l'utilisateur : ${country ?? "inconnu"}. Ressources à utiliser en cas de crise : ${crisisResource(country, minor)}`,
  ];
  if (minor) stable.push("L'utilisateur a déclaré être mineur : module adolescents actif, de façon permanente.");
  stable.push(...plan.notes);
  const turnNotes: string[] = [];
  if (usage.active_days_30d >= 20) {
    turnNotes.push(`L'utilisateur a utilisé l'app ${usage.active_days_30d} jours sur les 30 derniers : applique le garde-fou de prévention de la dépendance.`);
  }
  if (risk.lastMessage) turnNotes.push("Signal de risque élevé détecté dans le dernier message : applique le protocole de crise.");
  else if (risk.recent) turnNotes.push("Un signal de risque élevé a été détecté il y a peu dans cette conversation : reste attentif au protocole de crise.");

  const ask = (model: string) => callModel(model, SYSTEM_PROMPT, stable.join("\n"), messages!, turnNotes);
  try {
    let response = await ask(chooseModel(risk.recent, MODEL_ENV));
    // Haiku n'a pas de relance serveur : en cas de refus, une seule nouvelle tentative avec le modèle de crise.
    if (response.stop_reason === "refusal" && response.model !== CRISIS_MODEL) response = await ask(MODEL_ENV.CRISIS_MODEL || CRISIS_MODEL);
    logUsage(response);

    if (response.stop_reason === "refusal") {
      return json({ reply: safeFallbackReply(country, minor), crisis: true, crisis_resource: crisisResource(country, minor), exit_mode: exitOnFallback }, 200);
    }
    let reply = response.content
      .flatMap((b) => (b.type === "text" ? [b.text] : []))
      .join("")
      .trim();
    if (!reply) reply = safeFallbackReply(country, minor);
    // Réponse qui recopie le prompt : remplacée. Jamais en situation de crise (la sécurité passe avant le secret).
    if (!risk.lastMessage && leaksPrompt(reply)) {
      console.warn("prompt_leak_blocked");
      reply = LEAK_REPLY;
    }

    // Filet déterministe : en cas de risque élevé, la ressource est TOUJOURS affichée par l'app.
    return json({ reply, crisis: risk.lastMessage, crisis_resource: crisisInfo, exit_mode: plan.exitMode || undefined }, 200);
  } catch (err) {
    // Ne jamais logger le contenu de la conversation.
    const status = err instanceof Anthropic.APIError ? err.status : "network";
    console.error("anthropic_error", status);
    return json({ reply: safeFallbackReply(country, minor), crisis: risk.lastMessage, crisis_resource: crisisInfo, degraded: true, exit_mode: exitOnFallback }, 200);
  }
}));

function callModel(model: string, prompt: string, stableContext: string, turns: Turn[], notes: string[]) {
  const messages: Anthropic.Beta.BetaMessageParam[] = [...turns];
  // Message système en fin de conversation : instruction opérateur sans toucher au préfixe en cache.
  if (notes.length) messages.push({ role: "system", content: notes.join("\n") });
  const fallback = supportsServerFallback(model);
  return anthropic!.beta.messages.create({
    model,
    max_tokens: MAX_OUTPUT_TOKENS,
    output_config: { effort: "medium" },
    cache_control: { type: "ephemeral" }, // met aussi l'historique en cache (coût ÷ ~10 sur la partie relue)
    system: [
      { type: "text", text: prompt, cache_control: { type: "ephemeral" } },
      { type: "text", text: `${PROMPT_GUARD}\n${stableContext}` },
    ],
    messages,
    ...(fallback ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  });
}

// Chiffres uniquement (jamais de contenu ni d'identifiant) : sert à mesurer le vrai coût par message.
function logUsage(r: Anthropic.Beta.BetaMessage) {
  const u = r.usage;
  console.log(JSON.stringify({
    event: "chat_usage",
    model: r.model,
    input: u.input_tokens,
    cache_read: u.cache_read_input_tokens ?? 0,
    cache_write: u.cache_creation_input_tokens ?? 0,
    output: u.output_tokens,
  }));
}

function json(body: unknown, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}
