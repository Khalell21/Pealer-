import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useTheme } from "../theme";
import { CallButton, FadeIn, PrimaryButton, SecondaryButton } from "../ui";

// Ancrage 5-4-3-2-1 : ramener l'attention dans le présent par les sens.
// Gratuit, hors ligne, sans IA, sans compte.
const STEPS = [
  { n: 5, sense: "choses que tu vois", hint: "Une couleur, une lumière, un objet près de toi." },
  { n: 4, sense: "choses que tu peux toucher", hint: "Tes pieds au sol, le tissu de tes vêtements, une surface." },
  { n: 3, sense: "sons que tu entends", hint: "Proches ou lointains, même très faibles." },
  { n: 2, sense: "odeurs que tu sens", hint: "Ou deux odeurs que tu aimes, si rien ne vient." },
  { n: 1, sense: "chose que tu goûtes", hint: "Ou une gorgée d'eau, lentement." },
];

export function Grounding({ country, onClose }: { country?: string; onClose: () => void }) {
  const { styles, C } = useTheme();
  const [step, setStep] = useState(-1);
  const done = step >= STEPS.length;
  const current = STEPS[step];

  return (
    <ScrollView contentContainerStyle={[styles.page, { alignItems: "center", gap: 20 }]}>
      <FadeIn style={{ gap: 8, alignItems: "center", paddingTop: 8 }}>
        <Text style={styles.eyebrow}>Ancrage · 2 minutes · sans internet</Text>
        <Text style={[styles.title, { textAlign: "center" }]} accessibilityRole="header">Revenir ici, maintenant</Text>
        <Text style={styles.lead}>Quand l'anxiété monte, tes sens te ramènent au présent. Prends ton temps à chaque étape.</Text>
      </FadeIn>

      <View style={[styles.card, { width: "100%", alignItems: "center", minHeight: 200, justifyContent: "center" }]} accessibilityLiveRegion="polite">
        {step < 0 && <Text style={[styles.body, { textAlign: "center" }]}>Installe-toi. Pose tes pieds au sol. Quand tu es prêt·e, commence.</Text>}
        {current && (
          <FadeIn key={step} style={{ alignItems: "center", gap: 10 }}>
            <Text style={[styles.display, { fontSize: 64, lineHeight: 70, color: C.accent }]}>{current.n}</Text>
            <Text style={[styles.title, { fontSize: 24, textAlign: "center" }]}>{current.sense}</Text>
            <Text style={[styles.small, { textAlign: "center" }]}>{current.hint}</Text>
          </FadeIn>
        )}
        {done && (
          <FadeIn style={{ alignItems: "center", gap: 10 }}>
            <Text style={[styles.title, { fontSize: 24, textAlign: "center" }]}>Tu es ici.</Text>
            <Text style={[styles.small, { textAlign: "center" }]}>Remarque comment tu te sens maintenant, sans juger. Tu peux recommencer autant que tu veux.</Text>
          </FadeIn>
        )}
      </View>

      <View style={{ flexDirection: "row", gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {STEPS.map((s, i) => (
          <View key={s.n} style={{ width: 28, height: 6, borderRadius: 3, backgroundColor: i <= step ? C.accent : C.line }} />
        ))}
      </View>

      <View style={{ width: "100%", gap: 12 }}>
        {!done
          ? <PrimaryButton label={step < 0 ? "Commencer" : step === STEPS.length - 1 ? "Terminer l'ancrage" : "Étape suivante"} onPress={() => setStep(step + 1)} />
          : <PrimaryButton label="Recommencer" onPress={() => setStep(0)} />}
        <SecondaryButton label="Fermer" onPress={onClose} />
      </View>

      <View style={[styles.emergency, { marginHorizontal: 0, width: "100%" }]}>
        <Text style={styles.emergencyText}>Si tu te sens en danger, n'attends pas : appelle les secours.</Text>
        <CallButton country={country} />
      </View>
    </ScrollView>
  );
}
