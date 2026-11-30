import { Platform } from "react-native";

/** Active le mode hors ligne (PWA) — uniquement sur le web, en version de production. */
export function registerServiceWorker() {
  if (Platform.OS !== "web" || __DEV__) return;
  const nav = globalThis.navigator as Navigator | undefined;
  if (!nav?.serviceWorker) return;
  globalThis.addEventListener?.("load", () => {
    nav.serviceWorker.register("/sw.js").catch(() => {
      // Sans service worker, l'app marche quand même (simplement pas hors ligne).
    });
  });
}
