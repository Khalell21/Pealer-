import { assertEquals } from "jsr:@std/assert@1";
import { LEVELS, SCENARIOS } from "./scenarios.ts";
import { parseMode, SCENARIOS as SERVER } from "../../../supabase/functions/_shared/modes.ts";

Deno.test("les scènes de l'app existent toutes côté serveur (et inversement)", () => {
  assertEquals(SCENARIOS.map((s) => s.id).sort(), Object.keys(SERVER).sort());
});

Deno.test("chaque scène et chaque niveau proposés par l'app sont acceptés par le serveur", () => {
  for (const s of SCENARIOS) for (const l of LEVELS) {
    assertEquals(parseMode({ kind: "simulation", scenario: s.id, level: l.level }), { kind: "simulation", scenario: s.id, level: l.level });
  }
});
