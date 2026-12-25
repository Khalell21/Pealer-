import { assert, assertEquals } from "jsr:@std/assert@1";
import { addChallenge, MAX_CHALLENGES, MAX_TEXT, parseLadder, removeChallenge, toggleDone } from "./ladder.ts";

Deno.test("ajout trié du plus facile au plus difficile, sans doublon ni vide", () => {
  let l = addChallenge([], "Dire non", 3, "a");
  l = addChallenge(l, "  dire   bonjour ", 1, "b");
  l = addChallenge(l, "DIRE NON", 2, "c");
  l = addChallenge(l, "   ", 1, "d");
  assertEquals(l.map((c) => c.text), ["dire bonjour", "Dire non"]);
});

Deno.test("limites : longueur et nombre", () => {
  const long = addChallenge([], "x".repeat(500), 1, "a");
  assertEquals(long[0].text.length, MAX_TEXT);
  let l: ReturnType<typeof parseLadder> = [];
  for (let i = 0; i < MAX_CHALLENGES + 5; i++) l = addChallenge(l, `défi ${i}`, 1, `${i}`);
  assertEquals(l.length, MAX_CHALLENGES);
});

Deno.test("cocher, décocher, supprimer", () => {
  let l = addChallenge([], "Appeler", 2, "a");
  l = toggleDone(l, "a", "2026-12-25T10:00:00Z");
  assertEquals(l[0].doneAt, "2026-12-25T10:00:00Z");
  l = toggleDone(l, "a", "x");
  assertEquals(l[0].doneAt, null);
  assertEquals(removeChallenge(l, "a"), []);
});

Deno.test("stockage abîmé ou trafiqué : seules les entrées valides restent", () => {
  assertEquals(parseLadder("pas une liste"), []);
  const out = parseLadder([null, 5, { id: "a", text: "ok", difficulty: 2 }, { id: "b", text: "<script>", difficulty: 9 },
    { id: "c", text: "y".repeat(999), difficulty: 1, doneAt: 3 }, { id: 7, text: "z", difficulty: 1 }]);
  assertEquals(out.map((c) => c.id), ["c", "a"]);
  assertEquals(out[0].text.length, MAX_TEXT);
  assertEquals(out[0].doneAt, null);
  assert(out.every((c) => !c.text.includes("<script>")));
});
