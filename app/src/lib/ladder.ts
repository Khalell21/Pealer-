// Échelle des défis (anxiété sociale) : logique pure, testée par ladder_test.ts.
// Gardée uniquement sur l'appareil, jamais envoyée au serveur.

export type Difficulty = 1 | 2 | 3;
export type Challenge = { id: string; text: string; difficulty: Difficulty; doneAt: string | null };

export const MAX_CHALLENGES = 40;
export const MAX_TEXT = 140;

export const DIFFICULTY_LABEL: Record<Difficulty, string> = { 1: "Facile", 2: "Moyen", 3: "Difficile" };

export const SUGGESTIONS: { text: string; difficulty: Difficulty }[] = [
  { text: "Dire bonjour et merci à la boulangerie en regardant la personne", difficulty: 1 },
  { text: "Demander l'heure ou son chemin à un passant", difficulty: 1 },
  { text: "Appeler pour prendre un rendez-vous au lieu de le faire en ligne", difficulty: 2 },
  { text: "Poser une question en réunion ou en cours", difficulty: 2 },
  { text: "Dire non à une demande qui ne me convient pas", difficulty: 3 },
  { text: "Aller à un événement et parler à une personne que je ne connais pas", difficulty: 3 },
];

const isDifficulty = (v: unknown): v is Difficulty => v === 1 || v === 2 || v === 3;

export function addChallenge(list: Challenge[], text: string, difficulty: Difficulty, id: string): Challenge[] {
  const clean = text.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT);
  if (!clean || !isDifficulty(difficulty) || list.length >= MAX_CHALLENGES) return list;
  if (list.some((c) => c.text.toLowerCase() === clean.toLowerCase())) return list;
  return sortLadder([...list, { id, text: clean, difficulty, doneAt: null }]);
}

export function toggleDone(list: Challenge[], id: string, nowIso: string): Challenge[] {
  return list.map((c) => (c.id === id ? { ...c, doneAt: c.doneAt ? null : nowIso } : c));
}

export function removeChallenge(list: Challenge[], id: string): Challenge[] {
  return list.filter((c) => c.id !== id);
}

/** Du plus facile au plus difficile : on monte l'échelle marche par marche. */
export function sortLadder(list: Challenge[]): Challenge[] {
  return [...list].sort((a, b) => a.difficulty - b.difficulty);
}

/** Lecture tolérante du stockage : une donnée abîmée ou trafiquée est écartée, jamais affichée telle quelle. */
export function parseLadder(v: unknown): Challenge[] {
  if (!Array.isArray(v)) return [];
  const out: Challenge[] = [];
  for (const c of v.slice(0, MAX_CHALLENGES)) {
    if (!c || typeof c !== "object") continue;
    const { id, text, difficulty, doneAt } = c as Record<string, unknown>;
    if (typeof id !== "string" || typeof text !== "string" || !isDifficulty(difficulty)) continue;
    out.push({ id, text: text.slice(0, MAX_TEXT), difficulty, doneAt: typeof doneAt === "string" ? doneAt : null });
  }
  return sortLadder(out);
}
