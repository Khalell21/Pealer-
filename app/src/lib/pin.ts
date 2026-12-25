// Verrouillage par code : logique pure (sans React Native), testée par pin_test.ts.
// Le code protège des regards (un proche qui prend le téléphone). Ce n'est pas un chiffrement :
// les conversations ne sont de toute façon jamais enregistrées.

export type StoredPin = { salt: string; hash: string };
export type Failures = { count: number; until: number };
export type Digest = (text: string) => Promise<string>;

export const PIN_MIN = 4;
export const PIN_MAX = 6;
const FREE_TRIES = 5;
const BASE_WAIT_MS = 30_000;
const MAX_WAIT_MS = 15 * 60_000;

export function isValidPin(pin: string): boolean {
  return new RegExp(`^\\d{${PIN_MIN},${PIN_MAX}}$`).test(pin);
}

export async function makePin(pin: string, salt: string, digest: Digest): Promise<StoredPin> {
  if (!isValidPin(pin)) throw new Error("invalid_pin");
  return { salt, hash: await digest(`${salt}:${pin}`) };
}

export async function checkPin(pin: string, stored: StoredPin, digest: Digest): Promise<boolean> {
  if (!isValidPin(pin)) return false;
  const hash = await digest(`${stored.salt}:${pin}`);
  // Comparaison à durée constante (habitude saine, même si l'enjeu est faible ici).
  let diff = hash.length ^ stored.hash.length;
  for (let i = 0; i < Math.max(hash.length, stored.hash.length); i++) diff |= (hash.charCodeAt(i) || 0) ^ (stored.hash.charCodeAt(i) || 0);
  return diff === 0;
}

/** Attente imposée après un échec : 5 essais libres, puis 30 s, 1 min, 2 min… jusqu'à 15 min. */
export function waitAfter(count: number): number {
  if (count < FREE_TRIES) return 0;
  return Math.min(BASE_WAIT_MS * 2 ** (count - FREE_TRIES), MAX_WAIT_MS);
}

export function registerFailure(f: Failures, now: number): Failures {
  const count = f.count + 1;
  return { count, until: now + waitAfter(count) };
}

export function remainingWait(f: Failures, now: number): number {
  return Math.max(0, f.until - now);
}

/** Valeur lue dans le stockage : tout ce qui n'a pas la bonne forme est ignoré. */
export function parseStoredPin(v: unknown): StoredPin | null {
  if (!v || typeof v !== "object") return null;
  const { salt, hash } = v as Record<string, unknown>;
  return typeof salt === "string" && typeof hash === "string" && salt && hash ? { salt, hash } : null;
}

export function parseFailures(v: unknown): Failures {
  if (!v || typeof v !== "object") return { count: 0, until: 0 };
  const { count, until } = v as Record<string, unknown>;
  return {
    count: typeof count === "number" && Number.isFinite(count) && count > 0 ? Math.floor(count) : 0,
    until: typeof until === "number" && Number.isFinite(until) ? until : 0,
  };
}
