import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import type { Digest } from "./lib/pin";

// Stockage local (sur l'appareil uniquement). Rien de ce qui est ici n'est envoyé au serveur.
// Le coffre n'y est JAMAIS écrit : il ne vit qu'en mémoire.
export const KEYS = {
  pin: "psygpt.pin",
  pinFailures: "psygpt.pin.failures",
  discreet: "psygpt.discreet",
  ladder: "psygpt.ladder",
} as const;

export async function load(key: string): Promise<unknown> {
  const raw = await AsyncStorage.getItem(key).catch(() => null);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return raw; // valeur illisible : renvoyée telle quelle, chaque lecteur la rejette (et le code verrouille)
  }
}

export async function save(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function remove(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export const sha256: Digest = (text) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, text);

export function randomId(): string {
  return Crypto.randomUUID();
}
