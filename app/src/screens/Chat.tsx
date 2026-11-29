import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type ScrollViewInstance } from "react-native";
import { crisisResource } from "../crisis";
import { CHAT_URL, callFunction, supabase, type ChatReply, type ChatTurn, type Profile } from "../supabase";
import { styles } from "../theme";
import { CallButton, confirmAction, TextButton } from "../ui";

const GREETING =
  "Bonjour. Je suis PsyGPT, une IA d'écoute — pas un professionnel de santé. " +
  "C'est un espace pour parler de ce que tu traverses, sans jugement et à ton rythme. " +
  "Tu peux commencer par le début, ou simplement par ce qui est là maintenant. Je t'écoute.";

const MAX_INPUT = 4000;

export function Chat({ profile }: { profile: Profile }) {
  // Historique en mémoire uniquement : rien n'est stocké, ni sur l'appareil ni sur le serveur.
  const [turns, setTurns] = useState<ChatTurn[]>([{ role: "assistant", content: GREETING }]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [crisis, setCrisis] = useState<string | null>(null);
  const listRef = useRef<ScrollViewInstance>(null);
  const country = profile.country ?? undefined;
  const help = () => crisisResource(country, profile.is_minor);

  // Toujours montrer le dernier message (après le rendu, y compris sur le web).
  useEffect(() => {
    // Deux passes : la mise en page (bandeau de crise, indicateur « écrit… ») peut bouger après le rendu.
    const timers = [50, 300].map((ms) => setTimeout(() => listRef.current?.scrollToEnd({ animated: ms > 50 }), ms));
    return () => timers.forEach(clearTimeout);
  }, [turns, sending, crisis]);

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    const next: ChatTurn[] = [...turns, { role: "user", content: text }];
    const notice = (content: string) => setTurns([...next, { role: "assistant", content, notice: true }]);
    setTurns(next);
    setDraft("");
    setSending(true);
    try {
      // Les messages de l'app (limites, erreurs) ne sont pas envoyés à l'IA.
      const history = next.filter((t) => !t.notice).map(({ role, content }) => ({ role, content }));
      const { status, data } = await callFunction<ChatReply>(CHAT_URL, { messages: history });
      if (data.crisis) setCrisis(data.crisis_resource ?? help());
      if (status === 200 && data.reply) {
        setTurns([...next, { role: "assistant", content: data.reply }]);
      } else if (status === 401) {
        notice("Ta session a expiré : reconnecte-toi. L'aide urgente reste disponible en haut.");
        await supabase.auth.signOut();
      } else if (status === 429) {
        notice("Tu écris très vite : prends une petite pause d'une minute, je suis toujours là.");
      } else if (status === 402) {
        notice("Tu as atteint la limite gratuite du jour. L'aide urgente reste disponible en haut.");
      } else if (status === 413) {
        notice("La conversation est devenue trop longue. Commence une nouvelle conversation pour continuer.");
      } else {
        notice(`Je n'arrive pas à répondre pour l'instant. ${help()}`);
      }
    } catch {
      notice(`Connexion impossible pour l'instant. ${help()}`);
    } finally {
      setSending(false);
    }
  };

  const reset = () =>
    confirmAction("Nouvelle conversation", "La conversation actuelle sera effacée de l'écran.", "Effacer", () => {
      setTurns([{ role: "assistant", content: GREETING }]);
      setCrisis(null);
    });

  // Web : Entrée envoie, Maj+Entrée va à la ligne.
  const onKeyPress = (e: { nativeEvent: { key: string; shiftKey?: boolean }; preventDefault?: () => void }) => {
    if (Platform.OS === "web" && e.nativeEvent.key === "Enter" && !e.nativeEvent.shiftKey) {
      e.preventDefault?.();
      send();
    }
  };

  const canSend = !!draft.trim() && !sending;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {crisis && (
        <View style={styles.crisisBanner} accessibilityRole="alert">
          <Text style={styles.crisisText}>{crisis}</Text>
          <CallButton country={country} />
        </View>
      )}
      {turns.length > 1 && (
        <View style={styles.chatTools}>
          <Text style={styles.small}>Rien n'est enregistré.</Text>
          <TextButton label="Nouvelle conversation" onPress={reset} disabled={sending} />
        </View>
      )}
      <ScrollView
        ref={listRef}
        style={{ flex: 1 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={{ padding: 16, gap: 10, maxWidth: 760, width: "100%", alignSelf: "center" }}
      >
        {turns.map((item, i) => (
          <View
            key={i}
            style={[styles.bubble, item.role === "user" ? styles.userBubble : item.notice ? styles.noticeBubble : styles.botBubble]}
            accessibilityLabel={`${item.role === "user" ? "Toi" : "PsyGPT"} : ${item.content}`}
          >
            <Text style={item.role === "user" ? styles.userText : styles.botText} selectable>{item.content}</Text>
          </View>
        ))}
        {sending && <Text style={styles.typing} accessibilityLiveRegion="polite">PsyGPT écrit…</Text>}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          style={styles.composerInput}
          placeholder="Écris ce que tu ressens…"
          accessibilityLabel="Ton message"
          value={draft}
          onChangeText={setDraft}
          onKeyPress={onKeyPress}
          multiline
          maxLength={MAX_INPUT}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Envoyer" onPress={send} disabled={!canSend}
          style={[styles.sendButton, !canSend && styles.disabled]}>
          <Text style={styles.sendText}>Envoyer</Text>
        </Pressable>
      </View>
      <Text style={styles.disclosure}>PsyGPT est une IA, pas un professionnel de santé. En cas de danger : « Aide urgente ».</Text>
    </KeyboardAvoidingView>
  );
}
