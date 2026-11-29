// Logique pure de la conversation (sans réseau) : validation, coupe de l'historique, choix du modèle.
// Testée par conversation_test.ts (deno test) : pas besoin de clé API pour la vérifier.
import { isHighRisk } from "./crisis.ts";

export type Turn = { role: "user" | "assistant"; content: string };

// Modèle par défaut : le moins cher (≈0,06 centime/message, voir docs/modele-economique.html).
export const DEFAULT_MODEL = "claude-haiku-5-5";
// Crise : toujours le meilleur modèle, jamais facturé à l'utilisateur.
export const CRISIS_MODEL = "claude-opus-5-5";

export const MAX_TURNS = 60;
export const MAX_CHARS_PER_MSG = 8000;
// Budget d'historique envoyé au modèle : on garde les messages les plus récents.
// ~20 000 caractères ≈ 5 000 tokens : borne le coût d'une très longue conversation.
export const MAX_HISTORY_CHARS = 20000;
// Après un signal de crise, on reste sur le modèle de crise pendant ce nombre de messages utilisateur.
export const CRISIS_STICKY_USER_TURNS = 3;

/** Valide l'entrée du client. Renvoie null si elle est invalide. */
export function sanitize(input: unknown): Turn[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const out: Turn[] = [];
  for (const m of input.slice(-MAX_TURNS)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.slice(0, MAX_CHARS_PER_MSG).trim();
    if (content) out.push({ role: m.role, content });
  }
  return trimHistory(out);
}

/** Garde la fin de la conversation dans le budget, en commençant et finissant par un message utilisateur. */
export function trimHistory(turns: Turn[], budget = MAX_HISTORY_CHARS): Turn[] | null {
  if (!turns.length || turns[turns.length - 1].role !== "user") return null;
  const kept: Turn[] = [];
  let used = 0;
  for (let i = turns.length - 1; i >= 0; i--) {
    used += turns[i].content.length;
    if (used > budget && kept.length) break;
    kept.unshift(turns[i]);
  }
  while (kept.length && kept[0].role !== "user") kept.shift();
  return kept.length ? kept : null;
}

/** Risque dans le dernier message, ou dans l'un des derniers messages utilisateur (la crise ne s'arrête pas d'un coup). */
export function riskLevel(turns: Turn[]): { lastMessage: boolean; recent: boolean } {
  const users = turns.filter((t) => t.role === "user");
  const last = users[users.length - 1]?.content ?? "";
  const lastMessage = isHighRisk(last);
  const recent = lastMessage || users.slice(-CRISIS_STICKY_USER_TURNS).some((t) => isHighRisk(t.content));
  return { lastMessage, recent };
}

export function chooseModel(recentRisk: boolean, env: { CHAT_MODEL?: string; CRISIS_MODEL?: string } = {}): string {
  return recentRisk ? env.CRISIS_MODEL || CRISIS_MODEL : env.CHAT_MODEL || DEFAULT_MODEL;
}

/** Les modèles qui acceptent la relance automatique côté serveur en cas de refus (pas Haiku). */
export function supportsServerFallback(model: string): boolean {
  return /^claude-(opus-5|opus-5-5|sonnet-5-5|fable-5)/.test(model);
}
