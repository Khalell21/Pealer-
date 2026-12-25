// deno test app/src/lib/  (logique pure, sans téléphone ni réseau)
import { assert, assertEquals, assertFalse, assertRejects } from "jsr:@std/assert@1";
import { checkPin, isValidPin, makePin, parseFailures, parseStoredPin, registerFailure, remainingWait, waitAfter } from "./pin.ts";

const digest = async (t: string) =>
  Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))).map((b) => b.toString(16).padStart(2, "0")).join("");

Deno.test("format du code : 4 à 6 chiffres", () => {
  for (const ok of ["1234", "123456", "0000"]) assert(isValidPin(ok));
  for (const bad of ["123", "1234567", "12a4", " 1234", "1234 ", "١٢٣٤", "12.4", ""]) assertFalse(isValidPin(bad), bad);
});

Deno.test("bon code accepté, mauvais refusé, jamais stocké en clair", async () => {
  const stored = await makePin("2580", "sel-1", digest);
  assertFalse(JSON.stringify(stored).includes("2580"));
  assert(await checkPin("2580", stored, digest));
  assertFalse(await checkPin("2581", stored, digest));
  assertFalse(await checkPin("", stored, digest));
  assertFalse(await checkPin("2580\n", stored, digest));
});

Deno.test("le sel change l'empreinte", async () => {
  const a = await makePin("1111", "a", digest), b = await makePin("1111", "b", digest);
  assert(a.hash !== b.hash);
  assertFalse(await checkPin("1111", { salt: "b", hash: a.hash }, digest));
});

Deno.test("code invalide refusé à la création", async () => {
  await assertRejects(() => makePin("12", "s", digest));
});

Deno.test("force brute : attente croissante après 5 échecs, plafonnée à 15 min", () => {
  assertEquals([0, 1, 4].map(waitAfter), [0, 0, 0]);
  assertEquals(waitAfter(5), 30_000);
  assertEquals(waitAfter(6), 60_000);
  assertEquals(waitAfter(50), 15 * 60_000);
  let f = { count: 0, until: 0 };
  for (let i = 0; i < 5; i++) f = registerFailure(f, 1000);
  assertEquals(remainingWait(f, 1000), 30_000);
  assertEquals(remainingWait(f, 31_000), 0);
});

Deno.test("stockage trafiqué : ignoré sans planter", () => {
  assertEquals(parseStoredPin(null), null);
  assertEquals(parseStoredPin({ salt: "", hash: "x" }), null);
  assertEquals(parseStoredPin({ salt: 1, hash: "x" }), null);
  assertEquals(parseFailures({ count: -5, until: "demain" }), { count: 0, until: 0 });
  assertEquals(parseFailures({ count: Infinity, until: NaN }), { count: 0, until: 0 });
  assertEquals(parseFailures({ count: 7.9, until: 5 }), { count: 7, until: 5 });
});
