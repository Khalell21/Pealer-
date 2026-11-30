import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type ScrollViewInstance, type TextInputInstance } from "react-native";
import { crisisResource } from "../crisis";
import { CHAT_URL, callFunction, supabase, type ChatReply, type ChatTurn, type Profile } from "../supabase";
import { useTheme } from "../theme";
import { BreatheButton, CallButton, confirmAction, FadeIn, Orb, TextButton } from "../ui";

const GREETING =
  "Bonjour. Je suis PsyGPT, une IA d'écoute — pas un professionnel de santé. " +
  "C'est un espace pour parler de ce que tu traverses, sans jugement et à ton rythme. " +
  "Tu peux commencer par le début, ou simplement par ce qui est là maintenant. Je t'écoute.";

const MAX_INPUT = 4000;

// Amorces pour aider à commencer : elles remplissent le champ, sans envoyer.
const STARTERS = [
  "Je me sens anxieux·se en ce moment",
  "J'ai besoin de vider mon sac",
  "Je n'arrive pas à dormir",
  "Je ne sais pas par où commencer",
];

export function Chat({ profile, onBreathe }: { profile: Profile; onBreathe: () => void }) {
  const { styles, C } = useTheme();
  const inputRef = useRef<TextInputInstance>(null);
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

  const empty = turns.length === 1;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {crisis && (
        <FadeIn style={styles.crisisBanner}>
          <View accessibilityRole="alert" style={{ gap: 12 }}>
            <Text style={styles.crisisText}>{crisis}</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
              <CallButton country={country} />
              <BreatheButton onPress={onBreathe} />
            </View>
          </View>
        </FadeIn>
      )}
      {!empty && (
        <View style={styles.chatTools}>
          <Text style={styles.small}>Rien n'est enregistré.</Text>
          <TextButton label="Nouvelle conversation" onPress={reset} disabled={sending} />
        </View>
      )}
      <ScrollView
        ref={listRef}
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => !empty && listRef.current?.scrollToEnd({ animated: false })}
        contentContainerStyle={[styles.chatContent, empty && { flexGrow: 1, justifyContent: "center" }]}
      >
        {empty ? (
          <FadeIn style={[styles.hero, { gap: 18 }]}>
            <Orb size={64} />
            <Text style={[styles.title, { textAlign: "center" }]} accessibilityRole="header">Qu'est-ce qui est là, maintenant ?</Text>
            <Text style={styles.lead}>Je suis une IA d'écoute, pas un professionnel de santé. Commence par où tu veux : je t'écoute.</Text>
            <View style={styles.starters}>
              {STARTERS.map((s, i) => (
                <FadeIn key={s} delay={150 + i * 60}>
                  <Pressable accessibilityRole="button" accessibilityHint="Remplit le champ de message"
                    style={({ pressed }) => [styles.starter, pressed && styles.pressed]}
                    onPress={() => { setDraft(s); inputRef.current?.focus(); }}>
                    <Text style={styles.starterText}>{s}</Text>
                  </Pressable>
                </FadeIn>
              ))}
            </View>
          </FadeIn>
        ) : (
          turns.map((item, i) => (
            <FadeIn key={i}>
              {item.role === "user" ? (
                <View style={styles.userBubble} accessibilityLabel={`Toi : ${item.content}`}>
                  <Text style={styles.userText} selectable>{item.content}</Text>
                </View>
              ) : item.notice ? (
                <View style={styles.noticeBubble} accessibilityLabel={`Information : ${item.content}`}>
                  <Text style={styles.noticeText}>{item.content}</Text>
                </View>
              ) : (
                <View style={styles.botRow} accessibilityLabel={`PsyGPT : ${item.content}`}>
                  <Orb size={22} active={false} />
                  <Text style={styles.botText} selectable>{item.content}</Text>
                </View>
              )}
            </FadeIn>
          ))
        )}
        {sending && (
          <FadeIn style={styles.typingRow}>
            <Orb size={22} />
            <Text style={styles.typing} accessibilityLiveRegion="polite">PsyGPT réfléchit…</Text>
          </FadeIn>
        )}
      </ScrollView>
      <View style={styles.composerWrap}>
        <View style={styles.composer}>
          <TextInput
            ref={inputRef}
            style={[styles.composerInput, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]}
            placeholder="Écris ce que tu ressens…"
            placeholderTextColor={C.muted}
            accessibilityLabel="Ton message"
            value={draft}
            onChangeText={setDraft}
            onKeyPress={onKeyPress}
            multiline
            numberOfLines={1}
            maxLength={MAX_INPUT}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Envoyer" onPress={send} disabled={!canSend}
            style={({ pressed }) => [styles.sendButton, pressed && styles.pressed, !canSend && styles.disabled]}>
            <Text style={styles.sendIcon}>↑</Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.disclosure}>PsyGPT est une IA, pas un professionnel de santé. En cas de danger : « Aide urgente ».</Text>
    </KeyboardAvoidingView>
  );
}
