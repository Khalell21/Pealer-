import { Linking, Platform } from "react-native";

// Sortie rapide : un geste et l'écran laisse place à une page neutre (la météo).
// Sur le web, `replace` retire PsyGPT de l'onglet : le bouton « retour » ne le réaffiche pas directement.
const NEUTRAL_URL = "https://www.google.com/search?q=m%C3%A9t%C3%A9o";

export function quickExit() {
  if (Platform.OS === "web") {
    try { globalThis.document && (globalThis.document.body.style.visibility = "hidden"); } catch { /* rien */ }
    globalThis.location?.replace(NEUTRAL_URL);
    return;
  }
  Linking.openURL(NEUTRAL_URL).catch(() => {});
}
