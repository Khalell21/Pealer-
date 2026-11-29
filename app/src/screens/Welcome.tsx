import { Pressable, ScrollView, Text, View } from "react-native";
import { styles } from "../theme";
import { LegalLinks, PrimaryButton } from "../ui";

export function Welcome(props: { consented: boolean; setConsented: (v: boolean) => void; onContinue: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.title} accessibilityRole="header">Un espace pour parler, à ton rythme.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Avant de commencer</Text>
        <Text style={styles.body}>• Tu parles à une intelligence artificielle, pas à un humain ni à un professionnel de santé.</Text>
        <Text style={styles.body}>• PsyGPT ne pose pas de diagnostic et ne remplace pas un suivi médical ou psychologique.</Text>
        <Text style={styles.body}>• En cas de danger, le bouton « Aide urgente » en haut est toujours disponible, même sans compte.</Text>
        <Text style={styles.body}>• Tes conversations ne sont pas conservées : elles disparaissent quand tu fermes l'app.</Text>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: props.consented }}
        onPress={() => props.setConsented(!props.consented)}
        style={styles.checkRow}
      >
        <View style={[styles.checkbox, props.consented && styles.checkboxOn]}>
          {props.consented && <Text style={styles.checkMark}>✓</Text>}
        </View>
        <Text style={[styles.body, { flex: 1 }]}>
          J'accepte que mes messages, qui peuvent contenir des informations sur ma santé, soient traités par
          l'IA pour me répondre, sans être conservés. Je peux retirer ce consentement en supprimant mon compte.
        </Text>
      </Pressable>
      <LegalLinks />
      <PrimaryButton label="Continuer" disabled={!props.consented} onPress={props.onContinue} />
    </ScrollView>
  );
}
