import { useState } from "react";
import { Platform, Pressable, ScrollView, Share, Text, View } from "react-native";
import { parseLadder } from "../lib/ladder";
import { KEYS, load } from "../store";
import { callFunction, DELETE_ACCOUNT_URL, supabase, type Profile } from "../supabase";
import { useTheme } from "../theme";
import { Card, confirmAction, COUNTRIES, DangerButton, FadeIn, LegalLinks, notify, PrimaryButton, SecondaryButton, TextButton } from "../ui";
import { CountryPicker } from "./ProfileSetup";
import { PinSettings } from "./Lock";

// Nos engagements (page « départ propre ») : ce que l'app promet, y compris le jour où elle s'arrêterait.
const COMMITMENTS = [
  "PsyGPT est une IA d'écoute. Elle ne se présente jamais comme thérapeute ou psychologue.",
  "L'aide urgente est gratuite, toujours visible, jamais coupée par une limite.",
  "Le filet de sécurité face aux idées suicidaires ne se retire jamais.",
  "Tes conversations ne sont pas conservées sur nos serveurs. Ton échelle des défis reste sur ton appareil.",
  "Pas de séries à tenir, pas de notifications culpabilisantes : on veut que tu ailles vers les autres, pas que tu restes ici.",
  "Les numéros d'aide sont revérifiés au moins une fois par an.",
  "Si PsyGPT devait s'arrêter : prévenu·e 90 jours avant, export de tes données, et des adresses vers qui te tourner.",
];

type Props = {
  profile: Profile; userId: string; onProfileChanged: () => void;
  hasPin: boolean; onPinChanged: () => void; discreet: boolean; onDiscreet: (v: boolean) => void;
};

export function Settings({ profile, userId, onProfileChanged, hasPin, onPinChanged, discreet, onDiscreet }: Props) {
  const { styles } = useTheme();
  const [editingCountry, setEditingCountry] = useState(false);
  const [country, setCountry] = useState<string | null>(profile.country);
  const [busy, setBusy] = useState(false);
  const countryLabel = COUNTRIES.find((c) => c.code === profile.country)?.label ?? "Autre pays";

  const saveCountry = async () => {
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ country }).eq("id", userId);
    setBusy(false);
    if (error) return notify("Erreur", "Impossible d'enregistrer le pays.");
    setEditingCountry(false);
    onProfileChanged();
  };

  // Export : tout ce que l'app sait de toi (profil + échelle locale). Les conversations n'existent nulle part.
  const exportData = async () => {
    const data = {
      exporte_le: new Date().toISOString(),
      profil: { pays: profile.country, mineur: profile.is_minor, inscrit_le: profile.onboarded_at, consentement_sante_le: profile.health_consent_at },
      echelle_des_defis: parseLadder(await load(KEYS.ladder)),
      conversations: "Aucune : elles ne sont jamais conservées.",
    };
    const text = JSON.stringify(data, null, 2);
    if (Platform.OS === "web") {
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const a = globalThis.document.createElement("a");
      a.href = url; a.download = "psygpt-mes-donnees.json"; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else {
      await Share.share({ message: text });
    }
  };

  const deleteAccount = () =>
    confirmAction("Supprimer mon compte", "Ton compte et tes données seront supprimés définitivement.", "Supprimer", async () => {
      setBusy(true);
      try {
        const { status } = await callFunction<{ deleted?: boolean }>(DELETE_ACCOUNT_URL, {});
        if (status === 200) {
          notify("Compte supprimé", "Ton compte et tes données ont été effacés.");
          await supabase.auth.signOut();
        } else {
          notify("Erreur", "La suppression a échoué. Réessaie ou contacte-nous.");
        }
      } catch {
        notify("Erreur", "Connexion impossible. Réessaie plus tard.");
      } finally {
        setBusy(false);
      }
    });

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <FadeIn style={{ paddingTop: 8 }}>
        <Text style={styles.title} accessibilityRole="header">Réglages</Text>
      </FadeIn>
      <FadeIn delay={80}>
        <Card title="Profil">
          <View style={styles.row}>
            <Text style={styles.body}>Pays : {countryLabel}</Text>
            {!editingCountry && <TextButton label="Changer de pays" onPress={() => setEditingCountry(true)} />}
          </View>
          {editingCountry && (
            <>
              <CountryPicker value={country} onChange={setCountry} />
              <PrimaryButton label="Enregistrer le pays" disabled={busy} onPress={saveCountry} />
              <TextButton label="Annuler" onPress={() => { setCountry(profile.country); setEditingCountry(false); }} />
            </>
          )}
          <View style={styles.divider} />
          <Text style={styles.body}>Profil : {profile.is_minor ? "moins de 18 ans" : "18 ans ou plus"}</Text>
        </Card>
      </FadeIn>
      <FadeIn delay={140}>
        <Card title="Confidentialité">
          <Text style={styles.small}>Tes conversations ne sont pas conservées : elles disparaissent quand tu fermes l'app.</Text>
          <LegalLinks />
        </Card>
      </FadeIn>
      <FadeIn delay={170}>
        <Card title="Sécurité et discrétion">
          <PinSettings hasPin={hasPin} onChanged={onPinChanged} />
          <View style={styles.divider} />
          <Pressable accessibilityRole="switch" accessibilityState={{ checked: discreet }} aria-checked={discreet} accessibilityLabel="Mode discret" onPress={() => onDiscreet(!discreet)}
            style={[styles.checkRow, discreet && styles.checkRowOn]}>
            <View style={[styles.checkbox, discreet && styles.checkboxOn]}>{discreet && <Text style={styles.checkMark}>✓</Text>}</View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.label}>Mode discret</Text>
              <Text style={styles.small}>
                L'app s'affiche sous le nom « Carnet ».{Platform.OS === "web" ? " Sur le web, l'icône déjà installée sur l'écran d'accueil ne peut pas changer : ce sera possible avec l'app iPhone/Android." : ""}
              </Text>
            </View>
          </Pressable>
          <View style={styles.divider} />
          <Text style={styles.small}>Sortie rapide : le bouton ✕ en haut, ou la touche Échap sur ordinateur, remplace l'écran par une page météo.</Text>
        </Card>
      </FadeIn>
      <FadeIn delay={185}>
        <Card title="Nos engagements">
          {COMMITMENTS.map((c) => <Text key={c} style={styles.small}>• {c}</Text>)}
          <SecondaryButton label="Exporter mes données" onPress={() => exportData().catch(() => notify("Erreur", "L'export a échoué."))} />
        </Card>
      </FadeIn>
      <FadeIn delay={200} style={{ gap: 12 }}>
        <SecondaryButton label="Se déconnecter" disabled={busy} onPress={() => supabase.auth.signOut()} />
        <DangerButton label="Supprimer mon compte" disabled={busy} onPress={deleteAccount} />
      </FadeIn>
    </ScrollView>
  );
}
