import { useEffect, useRef, useState } from "react";
import { Animated, AppState, Platform, ScrollView, Text, TextInput, View } from "react-native";
import { ConversationView, useModeChat } from "../conversation";
import { useTheme } from "../theme";
import { Chip, confirmAction, DangerButton, FadeIn, PrimaryButton, TextButton, useReducedMotion } from "../ui";

type Props = { country?: string; minor: boolean; onBreathe: () => void; online: boolean; onClose: () => void };
type Depth = "ecoute" | "eclairer";

const MAX_LETTER = 6000;

/**
 * Le coffre : écrire ce qu'on n'a jamais dit.
 * Le texte ne vit qu'en mémoire : jamais écrit sur l'appareil, jamais conservé sur le serveur.
 * « Brûler » l'efface immédiatement ; quitter l'écran aussi.
 */
export function Coffre({ country, minor, onBreathe, online, onClose }: Props) {
  const { styles, C } = useTheme();
  const reduced = useReducedMotion();
  const [letter, setLetter] = useState("");
  const [depth, setDepth] = useState<Depth>("ecoute");
  const [stage, setStage] = useState<"write" | "talk" | "burnt">("write");
  const chat = useModeChat({ kind: "coffre", depth }, country, minor);
  const fade = useRef(new Animated.Value(1)).current;

  const burnNow = () => {
    Animated.timing(fade, { toValue: 0, duration: reduced ? 0 : 900, useNativeDriver: Platform.OS !== "web" }).start(() => {
      setLetter("");
      chat.reset();
      setStage("burnt");
      fade.setValue(1);
    });
  };
  const burn = () => confirmAction("Brûler", "Tout ce que tu as écrit ici disparaît, définitivement.", "Brûler", burnNow);

  // Si l'app passe en arrière-plan pendant qu'on est dans le coffre, on efface (téléphone posé, prêté…).
  useEffect(() => {
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "background") { setLetter(""); chat.reset(); setStage("write"); }
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entrust = () => {
    const text = letter.trim();
    if (!text) return;
    chat.setMode({ kind: "coffre", depth });
    setStage("talk");
    chat.send({ role: "user", content: text }, { base: [], mode: { kind: "coffre", depth } });
  };

  if (stage === "burnt") {
    return (
      <View style={styles.center}>
        <FadeIn style={{ alignItems: "center", gap: 14 }}>
          <Text style={[styles.title, { textAlign: "center" }]} accessibilityRole="header">C'est parti en fumée.</Text>
          <Text style={[styles.lead, { maxWidth: 420 }]}>Rien n'a été gardé. Ce que tu as osé écrire, toi, tu le sais. C'est déjà beaucoup.</Text>
          <PrimaryButton label="Écrire à nouveau" onPress={() => setStage("write")} />
          <TextButton label="Fermer le coffre" onPress={onClose} />
        </FadeIn>
      </View>
    );
  }

  if (stage === "talk") {
    const top = (
      <View style={styles.chatTools}>
        <TextButton label="Fermer" onPress={() => confirmAction("Fermer le coffre", "Tout sera effacé.", "Fermer", () => { chat.reset(); setLetter(""); onClose(); })} />
        <TextButton label="🔥 Brûler" onPress={burn} disabled={chat.sending} />
      </View>
    );
    return (
      <Animated.View style={{ flex: 1, opacity: fade }}>
        <ConversationView
          turns={chat.turns} sending={chat.sending} crisis={chat.crisis} exited={chat.exited}
          country={country} onBreathe={onBreathe} onSend={(t) => chat.send({ role: "user", content: t })}
          placeholder="Tu peux continuer, ou t'arrêter là." speaker="PsyGPT" top={top}
        />
      </Animated.View>
    );
  }

  return (
    <Animated.View style={{ flex: 1, opacity: fade }}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <TextButton label="← Fermer le coffre" onPress={() => { setLetter(""); onClose(); }} />
        <Text style={styles.eyebrow}>Le coffre</Text>
        <Text style={styles.title} accessibilityRole="header">Ce que tu n'as jamais dit</Text>
        <Text style={styles.small}>
          Écris librement, sans destinataire. Rien n'est enregistré : ni sur ce téléphone, ni chez nous. Tu peux tout brûler à la fin.
        </Text>
        <TextInput
          style={[styles.input, { minHeight: 220, textAlignVertical: "top", lineHeight: 24 }]}
          value={letter} onChangeText={setLetter} multiline maxLength={MAX_LETTER}
          placeholder="Ce que j'aurais voulu dire…" placeholderTextColor={C.muted}
          accessibilityLabel="Ta lettre, qui ne sera pas enregistrée"
          autoCorrect={false} autoComplete="off"
        />
        <Text style={[styles.small, { textAlign: "right" }]}>{letter.length} / {MAX_LETTER}</Text>
        <View style={{ gap: 8 }}>
          <Text style={styles.label}>Si tu le confies à l'IA, tu veux qu'elle…</Text>
          <View style={styles.chips} accessibilityRole="radiogroup">
            <Chip label="m'écoute, simplement" selected={depth === "ecoute"} onPress={() => setDepth("ecoute")} />
            <Chip label="m'aide à y voir clair" selected={depth === "eclairer"} onPress={() => setDepth("eclairer")} />
          </View>
          <Text style={styles.small}>Elle ne te posera pas de questions intrusives. Le texte passe par nos serveurs le temps de la réponse, sans y être gardé.</Text>
        </View>
        <PrimaryButton label="Le confier à l'IA" disabled={!letter.trim() || !online} onPress={entrust} />
        {!online && <Text style={styles.small}>Sans internet, tu peux écrire et brûler, mais pas confier.</Text>}
        <Text style={styles.small}>Tu peux aussi juste écrire, sans rien envoyer, puis brûler.</Text>
        <DangerButton label="🔥 Brûler maintenant" disabled={!letter.trim()} onPress={burn} />
      </ScrollView>
    </Animated.View>
  );
}
