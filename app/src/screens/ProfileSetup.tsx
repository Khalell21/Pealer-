import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { supabase } from "../supabase";
import { styles } from "../theme";
import { Chip, COUNTRIES, PrimaryButton } from "../ui";

export function CountryPicker({ value, onChange }: { value: string | null | undefined; onChange: (c: string | null) => void }) {
  return (
    <View style={styles.chips} accessibilityRole="radiogroup">
      {COUNTRIES.map((c) => (
        <Chip key={c.label} label={c.label} selected={value === c.code} onPress={() => onChange(c.code)} />
      ))}
    </View>
  );
}

export function ProfileSetup({ userId, onDone }: { userId: string; onDone: () => void }) {
  const [country, setCountry] = useState<string | null | undefined>(undefined);
  const [minor, setMinor] = useState<boolean | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const save = async () => {
    setBusy(true);
    setError(false);
    const now = new Date().toISOString();
    const { error } = await supabase
      .from("profiles")
      .update({ country, is_minor: minor, onboarded_at: now, health_consent_at: now })
      .eq("id", userId);
    setBusy(false);
    if (error) return setError(true);
    onDone();
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.title} accessibilityRole="header">Deux questions</Text>
      <Text style={styles.body}>Elles servent uniquement à te donner les bons numéros d'aide et à adapter l'accompagnement.</Text>
      <Text style={styles.label}>Dans quel pays es-tu ?</Text>
      <CountryPicker value={country} onChange={setCountry} />
      <Text style={styles.label}>Quel âge as-tu ?</Text>
      <View style={styles.chips} accessibilityRole="radiogroup">
        <Chip label="Moins de 18 ans" selected={minor === true} onPress={() => setMinor(true)} />
        <Chip label="18 ans ou plus" selected={minor === false} onPress={() => setMinor(false)} />
      </View>
      {minor === true && (
        <Text style={styles.small}>
          Ce choix est définitif : il garde un accompagnement adapté aux jeunes. Si tu as moins de 15 ans, parles-en à un parent.
        </Text>
      )}
      {error && <Text style={styles.error}>Impossible d'enregistrer ton profil. Réessaie.</Text>}
      <PrimaryButton label="Commencer" disabled={busy || country === undefined || minor === undefined} onPress={save} />
    </ScrollView>
  );
}
