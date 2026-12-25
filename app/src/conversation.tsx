import { useEffect, useRef, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View, type ScrollViewInstance } from "react-native";
import type { Mode } from "./lib/scenarios";
import type { ChatTurn } from "./supabase";
import { talk } from "./talk";
import { useTheme } from "./theme";
import { BreatheButton, CallButton, FadeIn, Orb } from "./ui";

const MAX_INPUT = 4000;

/** Conversation d'un exercice : en mémoire uniquement, rien n'est enregistré. */
export function useModeChat(initialMode: Mode | null, country: string | undefined, minor: boolean) {
  const [mode, setMode] = useState<Mode | null>(initialMode);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [sending, setSending] = useState(false);
  const [crisis, setCrisis] = useState<string | null>(null);
  // Le serveur a demandé de quitter l'exercice : on repasse en écoute normale pour la suite.
  const [exited, setExited] = useState(false);

  const send = async (turn: ChatTurn, opts: { base?: ChatTurn[]; mode?: Mode | null } = {}) => {
    if (sending) return;
    const next = [...(opts.base ?? turns), turn];
    // Un mode explicite (relancer une scène) l'emporte ; sinon, après une sortie, on reste en écoute normale.
    const useMode = opts.mode !== undefined ? opts.mode : exited ? null : mode;
    setTurns(next);
    setSending(true);
    const r = await talk(next, useMode, country, minor);
    if (r.crisis) setCrisis(r.crisis);
    if (r.exitMode) { setExited(true); setMode(null); }
    setTurns([...next, { role: "assistant", content: r.text, notice: r.notice }]);
    setSending(false);
  };

  const reset = () => { setTurns([]); setCrisis(null); setExited(false); setMode(initialMode); };

  return { mode, setMode, turns, setTurns, sending, crisis, exited, send, reset };
}

type ViewProps = {
  turns: ChatTurn[];
  sending: boolean;
  crisis: string | null;
  exited: boolean;
  country?: string;
  onBreathe: () => void;
  onSend: (text: string) => void;
  placeholder: string;
  /** Nom affiché pour les réponses (ex. « Recruteur·se » pendant la simulation). */
  speaker: string;
  top?: ReactNode;
  disabled?: boolean;
};

export function ConversationView({ turns, sending, crisis, exited, country, onBreathe, onSend, placeholder, speaker, top, disabled }: ViewProps) {
  const { styles, C } = useTheme();
  const [draft, setDraft] = useState("");
  const listRef = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    const timers = [50, 300].map((ms) => setTimeout(() => listRef.current?.scrollToEnd({ animated: ms > 50 }), ms));
    return () => timers.forEach(clearTimeout);
  }, [turns, sending, crisis]);

  const canSend = !!draft.trim() && !sending && !disabled;
  const submit = () => {
    if (!canSend) return;
    onSend(draft.trim());
    setDraft("");
  };
  const onKeyPress = (e: { nativeEvent: { key: string; shiftKey?: boolean }; preventDefault?: () => void }) => {
    if (Platform.OS === "web" && e.nativeEvent.key === "Enter" && !e.nativeEvent.shiftKey) {
      e.preventDefault?.();
      submit();
    }
  };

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
      {top}
      <ScrollView ref={listRef} style={{ flex: 1 }} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.chatContent}>
        {exited && (
          <View style={styles.noticeBubble} accessibilityRole="alert">
            <Text style={styles.noticeText}>L'exercice est mis de côté. On continue simplement à parler, à ton rythme.</Text>
          </View>
        )}
        {turns.map((item, i) => item.hidden ? null : (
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
              <View style={styles.botRow} accessibilityLabel={`${speaker} : ${item.content}`}>
                <Orb size={22} active={false} />
                <Text style={styles.botText} selectable>{item.content}</Text>
              </View>
            )}
          </FadeIn>
        ))}
        {sending && (
          <FadeIn style={styles.typingRow}>
            <Orb size={22} />
            <Text style={styles.typing} accessibilityLiveRegion="polite">{speaker} réfléchit…</Text>
          </FadeIn>
        )}
      </ScrollView>
      <View style={styles.composerWrap}>
        <View style={styles.composer}>
          <TextInput
            style={[styles.composerInput, Platform.OS === "web" && ({ outlineStyle: "none" } as object)]}
            placeholder={placeholder}
            placeholderTextColor={C.muted}
            accessibilityLabel="Ton message"
            value={draft}
            onChangeText={setDraft}
            onKeyPress={onKeyPress}
            editable={!disabled}
            multiline
            maxLength={MAX_INPUT}
          />
          <Pressable accessibilityRole="button" accessibilityLabel="Envoyer" onPress={submit} disabled={!canSend}
            style={({ pressed }) => [styles.sendButton, pressed && styles.pressed, !canSend && styles.disabled]}>
            <Text style={styles.sendIcon}>↑</Text>
          </Pressable>
        </View>
      </View>
      <Text style={styles.disclosure}>Tu parles à une IA, pas à un professionnel de santé. Rien n'est enregistré.</Text>
    </KeyboardAvoidingView>
  );
}
