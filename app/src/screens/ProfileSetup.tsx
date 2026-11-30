import { useMemo, useState } from "react";
import { ScrollView, Text, TextInput, View } from "react-native";
import { supabase } from "../supabase";
import { useTheme } from "../theme";
import { Card, Chip, COUNTRIES, FadeIn, PrimaryButton } from "../ui";

/** Drapeau emoji à partir du code pays ISO (ex. « FR » → 🇫🇷). */
export function flag(code: string | null) {
  if (!code) return "🌍";
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

const fold = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Pays deviné depuis la langue de l'appareil (ex. fr-BE → BE). Simple suggestion, jamais présélectionnée. */
function deviceCountry(): string | null {
  try {
    const locales = [Intl.DateTimeFormat().resolvedOptions().locale, ...((globalThis.navigator?.languages as string[] | undefined) ?? [])];
    for (const l of locales) {
      const m = /[-_]([A-Z]{2})\b/.exec(l ?? "");
      if (m && COUNTRIES.some((c) => c.code === m[1])) return m[1];
    }
  } catch { /* ignore */ }
  return null;
}

export function CountryPicker({ value, onChange }: { value: string | null | undefined; onChange: (c: string | null) => void }) {
  const { styles, C } = useTheme();
  const [query, setQuery] = useState("");
  const suggested = useMemo(deviceCountry, []);
  const q = fold(query.trim());
  const list = q
    ? COUNTRIES.filter((c) => fold(c.label).includes(q) || (c.code ?? "").toLowerCase() === q || c.code === null)
    : [...COUNTRIES].sort((a, b) => Number(b.code === suggested) - Number(a.code === suggested));
  return (
    <View style={{ gap: 12 }}>
      <TextInput style={styles.input} placeholder="Rechercher un pays" placeholderTextColor={C.muted}
        accessibilityLabel="Rechercher un pays" value={query} onChangeText={setQuery} autoCorrect={false} />
      {suggested && !q && value === undefined && (
        <Text style={styles.small}>Suggestion d'après la langue de ton appareil : {flag(suggested)} {COUNTRIES.find((c) => c.code === suggested)?.label}</Text>
      )}
      <View style={styles.chips} accessibilityRole="radiogroup">
        {list.map((c) => (
          <Chip key={c.label} label={`${flag(c.code)}  ${c.label}`} accessibilityLabel={c.label}
            selected={value === c.code} onPress={() => onChange(c.code)} />
        ))}
      </View>
    </View>
  );
}

export function ProfileSetup({ userId, onDone }: { userId: string; onDone: () => void }) {
  const { styles } = useTheme();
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
      <FadeIn style={{ gap: 8, paddingTop: 8 }}>
        <Text style={styles.eyebrow}>Dernière étape</Text>
        <Text style={styles.title} accessibilityRole="header">Deux questions</Text>
        <Text style={styles.small}>Elles servent uniquement à te donner les bons numéros d'aide et à adapter l'accompagnement.</Text>
      </FadeIn>
      <FadeIn delay={100}>
        <Card title="Dans quel pays es-tu ?">
          <CountryPicker value={country} onChange={setCountry} />
        </Card>
      </FadeIn>
      <FadeIn delay={180}>
        <Card title="Quel âge as-tu ?">
          <View style={styles.chips} accessibilityRole="radiogroup">
            <Chip label="Moins de 18 ans" selected={minor === true} onPress={() => setMinor(true)} />
            <Chip label="18 ans ou plus" selected={minor === false} onPress={() => setMinor(false)} />
          </View>
          {minor === true && (
            <Text style={styles.small}>
              Ce choix est définitif : il garde un accompagnement adapté aux jeunes. Si tu as moins de 15 ans, parles-en à un parent.
            </Text>
          )}
        </Card>
      </FadeIn>
      {error && <Text style={styles.error}>Impossible d'enregistrer ton profil. Réessaie.</Text>}
      <PrimaryButton label="Commencer" disabled={busy || country === undefined || minor === undefined} onPress={save} />
    </ScrollView>
  );
}
