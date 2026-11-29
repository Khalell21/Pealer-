import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { callFunction, DELETE_ACCOUNT_URL, supabase, type Profile } from "../supabase";
import { styles } from "../theme";
import { confirmAction, COUNTRIES, DangerButton, LegalLinks, notify, PrimaryButton, SecondaryButton, TextButton } from "../ui";
import { CountryPicker } from "./ProfileSetup";

export function Settings({ profile, userId, onProfileChanged }: { profile: Profile; userId: string; onProfileChanged: () => void }) {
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
      <Text style={styles.title} accessibilityRole="header">Réglages</Text>
      <Text style={styles.body}>Pays : {countryLabel}</Text>
      {editingCountry ? (
        <>
          <CountryPicker value={country} onChange={setCountry} />
          <PrimaryButton label="Enregistrer le pays" disabled={busy} onPress={saveCountry} />
          <TextButton label="Annuler" onPress={() => { setCountry(profile.country); setEditingCountry(false); }} />
        </>
      ) : (
        <TextButton label="Changer de pays" onPress={() => setEditingCountry(true)} />
      )}
      <Text style={styles.body}>Profil : {profile.is_minor ? "moins de 18 ans" : "18 ans ou plus"}</Text>
      <Text style={styles.small}>Tes conversations ne sont pas conservées : elles disparaissent quand tu fermes l'app.</Text>
      <LegalLinks />
      <SecondaryButton label="Se déconnecter" disabled={busy} onPress={() => supabase.auth.signOut()} />
      <DangerButton label="Supprimer mon compte" disabled={busy} onPress={deleteAccount} />
    </ScrollView>
  );
}
