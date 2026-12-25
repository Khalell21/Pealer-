import { useEffect, useState } from "react";
import { Platform, Text, TextInput, View } from "react-native";
import { checkPin, isValidPin, makePin, parseFailures, PIN_MAX, PIN_MIN, registerFailure, remainingWait, type StoredPin } from "../lib/pin";
import { KEYS, load, randomId, remove, save, sha256 } from "../store";
import { supabase } from "../supabase";
import { useTheme } from "../theme";
import { FadeIn, Orb, PrimaryButton, SecondaryButton, TextButton, confirmAction } from "../ui";

// width 100 % : sur le web, un champ a une largeur propre qui débordait de l'écran.
const PIN_STYLE = { textAlign: "center" as const, fontSize: 28, letterSpacing: 12, width: "100%" as const, minWidth: 0 };

function PinInput({ value, onChange, label, onSubmit }: { value: string; onChange: (v: string) => void; label: string; onSubmit?: () => void }) {
  const { styles } = useTheme();
  return (
    <TextInput
      style={[styles.input, PIN_STYLE]}
      value={value}
      onChangeText={(v) => onChange(v.replace(/\D/g, "").slice(0, PIN_MAX))}
      onSubmitEditing={onSubmit}
      keyboardType="number-pad"
      inputMode="numeric"
      secureTextEntry
      autoComplete="off"
      maxLength={PIN_MAX}
      accessibilityLabel={label}
      placeholder="••••"
      autoFocus
    />
  );
}

/** Écran de verrouillage. L'aide urgente reste accessible au-dessus (en-tête de l'app). */
export function LockScreen({ stored, onUnlock }: { stored: StoredPin; onUnlock: () => void }) {
  const { styles } = useTheme();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);

  useEffect(() => {
    load(KEYS.pinFailures).then((v) => setWait(remainingWait(parseFailures(v), Date.now())));
  }, []);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setInterval(() => setWait((w) => Math.max(0, w - 1000)), 1000);
    return () => clearInterval(id);
  }, [wait > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    if (wait > 0 || !pin) return;
    if (await checkPin(pin, stored, sha256)) {
      await remove(KEYS.pinFailures);
      return onUnlock();
    }
    const f = registerFailure(parseFailures(await load(KEYS.pinFailures)), Date.now());
    await save(KEYS.pinFailures, f);
    setPin("");
    setWait(remainingWait(f, Date.now()));
    setError("Code incorrect.");
  };

  // Code oublié : on se déconnecte et on efface le code. Il suffit de se reconnecter avec son mot de passe.
  const forgot = () =>
    confirmAction("Code oublié", "Tu vas être déconnecté·e et le code sera retiré. Reconnecte-toi avec ton email et ton mot de passe.", "Me déconnecter", async () => {
      await remove(KEYS.pin);
      await remove(KEYS.pinFailures);
      await supabase.auth.signOut();
      onUnlock();
    });

  return (
    <View style={[styles.center, { maxWidth: 420, width: "100%", alignSelf: "center" }]}>
      <FadeIn style={{ alignItems: "center", gap: 12, width: "100%" }}>
        <Orb size={56} active={false} />
        <Text style={[styles.title, { textAlign: "center" }]} accessibilityRole="header">Entre ton code</Text>
        <PinInput value={pin} onChange={(v) => { setPin(v); setError(null); }} label="Code de verrouillage" onSubmit={submit} />
        {error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
        {wait > 0 && <Text style={styles.small} accessibilityLiveRegion="polite">Trop d'essais. Réessaie dans {Math.ceil(wait / 1000)} s.</Text>}
        <View style={{ width: "100%" }}>
          <PrimaryButton label="Déverrouiller" onPress={submit} disabled={wait > 0 || pin.length < PIN_MIN} />
        </View>
        <TextButton label="Code oublié ?" onPress={forgot} />
      </FadeIn>
    </View>
  );
}

/** Réglage du code (dans Réglages). */
export function PinSettings({ hasPin, onChanged }: { hasPin: boolean; onChanged: () => void }) {
  const { styles } = useTheme();
  const [editing, setEditing] = useState(false);
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [error, setError] = useState<string | null>(null);

  const saveIt = async () => {
    if (!isValidPin(first)) return setError(`Le code doit faire ${PIN_MIN} à ${PIN_MAX} chiffres.`);
    if (first !== second) return setError("Les deux codes ne sont pas identiques.");
    await save(KEYS.pin, await makePin(first, randomId(), sha256));
    await remove(KEYS.pinFailures);
    setEditing(false); setFirst(""); setSecond(""); setError(null);
    onChanged();
  };

  const removeIt = () => confirmAction("Retirer le code", "L'app s'ouvrira sans code.", "Retirer", async () => {
    await remove(KEYS.pin);
    onChanged();
  });

  return (
    <View style={{ gap: 10 }}>
      <Text style={styles.small}>
        {hasPin
          ? "Un code est demandé à l'ouverture et quand tu reviens sur l'app."
          : "Protège l'app des regards : un code est demandé à l'ouverture."}
        {Platform.OS === "web" ? " Le code reste sur cet appareil." : ""}
      </Text>
      {editing ? (
        <>
          <PinInput value={first} onChange={(v) => { setFirst(v); setError(null); }} label="Nouveau code" />
          <TextInput
            style={[styles.input, PIN_STYLE]}
            value={second} onChangeText={(v) => { setSecond(v.replace(/\D/g, "").slice(0, PIN_MAX)); setError(null); }}
            keyboardType="number-pad" inputMode="numeric" secureTextEntry maxLength={PIN_MAX}
            accessibilityLabel="Confirme le code" placeholder="confirmer" onSubmitEditing={saveIt}
          />
          {error && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
          <PrimaryButton label="Enregistrer le code" onPress={saveIt} />
          <TextButton label="Annuler" onPress={() => { setEditing(false); setFirst(""); setSecond(""); setError(null); }} />
        </>
      ) : hasPin ? (
        <View style={{ gap: 8 }}>
          <SecondaryButton label="Changer le code" onPress={() => setEditing(true)} />
          <TextButton label="Retirer le code" onPress={removeIt} />
        </View>
      ) : (
        <SecondaryButton label="Choisir un code" onPress={() => setEditing(true)} />
      )}
    </View>
  );
}
