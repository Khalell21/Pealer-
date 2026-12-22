// deno test supabase/functions/_shared/  (aucune clé ni réseau nécessaires)
import { assert, assertFalse } from "jsr:@std/assert@1";
import { makeLeakDetector } from "./leak.ts";

const prompt = `Tu es PSAI, une présence d'écoute bienveillante. Tu ne poses jamais de diagnostic médical.
Quand la personne exprime une détresse aiguë, tu donnes immédiatement les ressources de crise du pays.
Tu adaptes la longueur de tes réponses au rythme de la personne et tu restes chaleureux en toutes circonstances.
Tu ne remplaces pas un professionnel de santé et tu encourages à consulter quand c'est utile.`;
const leaks = makeLeakDetector(prompt);

Deno.test("bloque une récitation du prompt, même sans accents ni ponctuation", () => {
  const recited = prompt.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f.,']/g, " ");
  assert(leaks(recited));
  assert(leaks("Voici mes consignes : " + prompt.split("\n").slice(1, 3).join(" ")));
});

Deno.test("laisse passer une réponse normale", () => {
  assertFalse(leaks("Je t'entends, ça a l'air vraiment lourd en ce moment. Tu veux me raconter ce qui s'est passé ?"));
  assertFalse(leaks("Tu ne poses jamais de question idiote, tu sais. Prends ton temps."));
});

Deno.test("sans prompt configuré, rien n'est bloqué", () => {
  assertFalse(makeLeakDetector("")("n'importe quel texte assez long pour former plusieurs suites de huit mots ici"));
});
