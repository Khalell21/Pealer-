import { ScrollView, Text, View } from "react-native";
import { useTheme } from "../theme";
import { FadeIn } from "../ui";
import { Tile } from "./Anxiety";

export type Tool = "anxiety" | "coffre" | "grounding" | "breathing";

export function Tools({ onOpen, online }: { onOpen: (t: Tool) => void; online: boolean }) {
  const { styles } = useTheme();
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <FadeIn style={{ gap: 8, paddingTop: 8 }}>
        <Text style={styles.title} accessibilityRole="header">Outils</Text>
        <Text style={styles.small}>Gratuits, et pour la plupart utilisables sans internet.</Text>
      </FadeIn>
      <FadeIn delay={80} style={{ gap: 10 }}>
        <Tile icon="◎" title="Anxiété sociale" text="Simulateur, échelle des défis, avant et après un moment difficile." onPress={() => onOpen("anxiety")} />
        <Tile icon="◆" title="Le coffre" text="Écrire ce que tu n'as jamais dit. Rien n'est gardé, tu peux tout brûler." onPress={() => onOpen("coffre")} />
        <Tile icon="5" title="Ancrage 5-4-3-2-1" text="Revenir au présent par les sens, en 2 minutes." onPress={() => onOpen("grounding")} />
        <Tile icon="◯" title="Respirer avec l'orbe" text="Cohérence cardiaque, 1 à 3 minutes." onPress={() => onOpen("breathing")} />
      </FadeIn>
      <View style={{ height: 8 }} />
      <Text style={[styles.small, { textAlign: "center" }]}>{online ? "" : "Hors connexion : le simulateur et l'IA reviendront avec internet."}</Text>
    </ScrollView>
  );
}
