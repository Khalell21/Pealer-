// Scènes du simulateur. Les identifiants doivent correspondre à supabase/functions/_shared/modes.ts
// (vérifié par scenarios_test.ts) : l'app n'envoie que l'identifiant, le serveur écrit les consignes.

export const SCENARIOS = [
  { id: "telephone", label: "Appeler pour prendre un rendez-vous", icon: "✆" },
  { id: "entretien", label: "Entretien d'embauche", icon: "◇" },
  { id: "dire_non", label: "Dire non à un·e collègue", icon: "✋" },
  { id: "reunion", label: "Prendre la parole en réunion", icon: "◎" },
  { id: "soiree", label: "Aborder quelqu'un en soirée", icon: "☺" },
  { id: "magasin", label: "Rapporter un article en magasin", icon: "▢" },
] as const;

export type ScenarioId = (typeof SCENARIOS)[number]["id"];
export type Level = 1 | 2 | 3;

export const LEVELS: { level: Level; label: string; hint: string }[] = [
  { level: 1, label: "Doux", hint: "La personne en face est chaleureuse" },
  { level: 2, label: "Réaliste", hint: "Neutre et un peu pressée" },
  { level: 3, label: "Corsé", hint: "Elle interrompt et insiste, sans jamais être blessante" },
];

export type Mode =
  | { kind: "simulation"; scenario: ScenarioId; level: Level }
  | { kind: "debrief"; scenario: ScenarioId; level: Level }
  | { kind: "post_event" }
  | { kind: "coffre"; depth: "ecoute" | "eclairer" };

export function scenarioLabel(id: ScenarioId): string {
  return SCENARIOS.find((s) => s.id === id)?.label ?? "";
}
