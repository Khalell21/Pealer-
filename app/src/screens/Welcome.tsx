import { Pressable, ScrollView, Text, View } from "react-native";
import { useTheme } from "../theme";
import { Card, FadeIn, LegalLinks, Orb, Point, PrimaryButton } from "../ui";

export function Welcome(props: { consented: boolean; setConsented: (v: boolean) => void; onContinue: () => void }) {
  const { styles } = useTheme();
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <FadeIn style={styles.hero}>
        <Orb size={92} />
        <Text style={styles.eyebrow}>Écoute · sans jugement · 24h/24</Text>
        <Text style={styles.display} accessibilityRole="header">Un espace pour parler, à ton rythme.</Text>
        <Text style={styles.lead}>Dépose ce qui pèse. PsyGPT t'écoute et t'aide à y voir plus clair.</Text>
      </FadeIn>

      <FadeIn delay={120}>
        <Card title="Avant de commencer">
          <Point icon="IA">Tu parles à une intelligence artificielle, pas à un humain ni à un professionnel de santé.</Point>
          <Point icon="≠">PsyGPT ne pose pas de diagnostic et ne remplace pas un suivi médical ou psychologique.</Point>
          <Point icon="!">En cas de danger, « Aide urgente » en haut est toujours disponible, même sans compte.</Point>
          <Point icon="∅">Tes conversations ne sont pas conservées : elles disparaissent quand tu fermes l'app.</Point>
        </Card>
      </FadeIn>

      <FadeIn delay={220} style={{ gap: 16 }}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: props.consented }}
          aria-checked={props.consented}
          onPress={() => props.setConsented(!props.consented)}
          style={[styles.checkRow, props.consented && styles.checkRowOn]}
        >
          <View style={[styles.checkbox, props.consented && styles.checkboxOn]}>
            {props.consented && <Text style={styles.checkMark}>✓</Text>}
          </View>
          <Text style={[styles.small, { flex: 1 }]}>
            J'accepte que mes messages, qui peuvent contenir des informations sur ma santé, soient traités par
            l'IA pour me répondre, sans être conservés. Je peux retirer ce consentement en supprimant mon compte.
          </Text>
        </Pressable>
        <PrimaryButton label="Commencer" disabled={!props.consented} onPress={props.onContinue} />
        <LegalLinks />
      </FadeIn>
    </ScrollView>
  );
}
