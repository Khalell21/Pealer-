import { crisisResource } from "./crisis";
import type { Mode } from "./lib/scenarios";
import { CHAT_URL, callFunction, supabase, type ChatReply, type ChatTurn } from "./supabase";

export type TalkResult = {
  /** Réponse de l'IA, ou message de l'app (limite, erreur) si `notice`. */
  text: string;
  notice: boolean;
  /** Ressource d'aide à afficher en bandeau, si le serveur a détecté un risque. */
  crisis: string | null;
  /** Le serveur demande de quitter l'exercice (risque détecté, ou réponse de secours). */
  exitMode: boolean;
};

/** Envoie la conversation au serveur. Seuls les messages visibles ou marqués `hidden` partent ; jamais les notices. */
export async function talk(turns: ChatTurn[], mode: Mode | null, country: string | undefined, minor: boolean): Promise<TalkResult> {
  const help = () => crisisResource(country, minor);
  const notice = (text: string) => ({ text, notice: true, crisis: null, exitMode: false });
  try {
    const messages = turns.filter((t) => !t.notice).map(({ role, content }) => ({ role, content }));
    const { status, data } = await callFunction<ChatReply>(CHAT_URL, mode ? { messages, mode } : { messages });
    const crisis = data.crisis ? data.crisis_resource ?? help() : null;
    if (status === 200 && data.reply) return { text: data.reply, notice: false, crisis, exitMode: !!data.exit_mode };
    if (status === 401) {
      await supabase.auth.signOut();
      return notice("Ta session a expiré : reconnecte-toi. L'aide urgente reste disponible en haut.");
    }
    if (status === 429) return notice("Tu écris très vite : prends une petite pause d'une minute, je suis toujours là.");
    if (status === 402) return notice("Tu as atteint la limite gratuite du jour. L'aide urgente reste disponible en haut.");
    if (status === 413) return notice("La conversation est devenue trop longue. Recommence pour continuer.");
    return notice(`Je n'arrive pas à répondre pour l'instant. ${help()}`);
  } catch {
    return notice(`Connexion impossible pour l'instant. ${help()}`);
  }
}
