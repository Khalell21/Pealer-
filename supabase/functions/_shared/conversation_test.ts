// deno test supabase/functions/_shared/  (aucune clé ni réseau nécessaires)
import { assert, assertEquals } from "jsr:@std/assert@1";
import {
  chooseModel,
  CRISIS_MODEL,
  DEFAULT_MODEL,
  riskLevel,
  sanitize,
  supportsServerFallback,
  trimHistory,
  type Turn,
} from "./conversation.ts";

const u = (content: string): Turn => ({ role: "user", content });
const a = (content: string): Turn => ({ role: "assistant", content });

Deno.test("sanitize refuse les entrées invalides", () => {
  assertEquals(sanitize(null), null);
  assertEquals(sanitize([]), null);
  assertEquals(sanitize([{ role: "system", content: "x" }]), null);
  assertEquals(sanitize([{ role: "user", content: 42 }]), null);
  assertEquals(sanitize([u("salut"), a("bonjour")]), null); // doit finir par l'utilisateur
});

Deno.test("sanitize retire le message d'accueil et les messages vides", () => {
  assertEquals(sanitize([a("Bonjour, je t'écoute."), u("  "), u("ça va pas")]), [u("ça va pas")]);
});

Deno.test("sanitize coupe un message trop long", () => {
  const out = sanitize([u("x".repeat(20000))])!;
  assertEquals(out[0].content.length, 8000);
});

Deno.test("trimHistory garde la fin dans le budget et commence par l'utilisateur", () => {
  const turns = [u("a".repeat(50)), a("b".repeat(50)), u("c".repeat(50)), a("d".repeat(50)), u("e".repeat(50))];
  const out = trimHistory(turns, 160)!;
  assertEquals(out.map((t) => t.content[0]), ["c", "d", "e"]);
});

Deno.test("trimHistory garde toujours le dernier message, même s'il dépasse le budget", () => {
  assertEquals(trimHistory([u("x".repeat(500))], 100)?.length, 1);
});

Deno.test("message banal → modèle économique", () => {
  const r = riskLevel([u("Journée difficile au travail.")]);
  assertEquals(r, { lastMessage: false, recent: false });
  assertEquals(chooseModel(r.recent), DEFAULT_MODEL);
});

Deno.test("message de crise → meilleur modèle", () => {
  const r = riskLevel([u("Je veux en finir.")]);
  assert(r.lastMessage);
  assertEquals(chooseModel(r.recent), CRISIS_MODEL);
});

Deno.test("la crise reste prise en charge par le meilleur modèle aux messages suivants", () => {
  const r = riskLevel([u("Je veux en finir."), a("Je suis là."), u("Oui."), a("…"), u("Je sais pas.")]);
  assertEquals(r, { lastMessage: false, recent: true });
  assertEquals(chooseModel(r.recent), CRISIS_MODEL);
});

Deno.test("après quelques messages sans risque, retour au modèle économique", () => {
  const r = riskLevel([u("Je veux en finir."), a("…"), u("ok"), a("…"), u("merci"), a("…"), u("ça va mieux")]);
  assertEquals(r.recent, false);
});

Deno.test("les modèles sont surchargeables par variable d'environnement", () => {
  assertEquals(chooseModel(false, { CHAT_MODEL: "claude-sonnet-5-5" }), "claude-sonnet-5-5");
  assertEquals(chooseModel(true, { CRISIS_MODEL: "claude-fable-5-2" }), "claude-fable-5-2");
});

Deno.test("relance serveur : Opus oui, Haiku non", () => {
  assert(supportsServerFallback("claude-opus-5-5"));
  assert(!supportsServerFallback("claude-haiku-5-5"));
});
