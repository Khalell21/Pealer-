import { Alert, Linking, Platform, Pressable, Text, View } from "react-native";
import { crisisResource, emergencyNumber } from "./crisis";
import { PRIVACY_URL, TERMS_URL } from "./supabase";
import { styles } from "./theme";

export const COUNTRIES: { code: string | null; label: string }[] = [
  { code: "FR", label: "France" }, { code: "BE", label: "Belgique" }, { code: "CH", label: "Suisse" },
  { code: "LU", label: "Luxembourg" }, { code: "CA", label: "Canada" }, { code: "DE", label: "Allemagne" },
  { code: "AT", label: "Autriche" }, { code: "ES", label: "Espagne" }, { code: "IT", label: "Italie" },
  { code: "PT", label: "Portugal" }, { code: "NL", label: "Pays-Bas" }, { code: "IE", label: "Irlande" },
  { code: "GB", label: "Royaume-Uni" }, { code: "DK", label: "Danemark" }, { code: "SE", label: "Suède" },
  { code: "NO", label: "Norvège" }, { code: "FI", label: "Finlande" }, { code: "PL", label: "Pologne" },
  { code: "US", label: "États-Unis" }, { code: "AU", label: "Australie" }, { code: "NZ", label: "Nouvelle-Zélande" },
  { code: null, label: "Autre pays" },
];

/** Alert.alert ne fait rien sur le web : on passe par window.alert / window.confirm. */
export function notify(title: string, message: string) {
  if (Platform.OS === "web") globalThis.alert?.(`${title}\n\n${message}`);
  else Alert.alert(title, message);
}

export function confirmAction(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === "web") {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: "Annuler", style: "cancel" },
    { text: confirmLabel, style: "destructive", onPress: onConfirm },
  ]);
}

export function CallButton({ country }: { country?: string }) {
  const number = emergencyNumber(country);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Appeler le ${number}`} style={styles.callButton}
      onPress={() => Linking.openURL(`tel:${number}`)}>
      <Text style={styles.callButtonText}>Appeler le {number}</Text>
    </Pressable>
  );
}

export function EmergencyPanel({ country, minor }: { country?: string; minor: boolean }) {
  return (
    <View style={styles.emergency} accessibilityRole="alert">
      <Text style={styles.emergencyText}>{crisisResource(country, minor)}</Text>
      <CallButton country={country} />
    </View>
  );
}

export function LegalLinks() {
  const open = (url: string, name: string) =>
    url ? Linking.openURL(url) : notify(name, "Document à rédiger avant la mise en ligne.");
  return (
    <View style={styles.legal}>
      <Text accessibilityRole="link" style={styles.link} onPress={() => open(PRIVACY_URL, "Politique de confidentialité")}>
        Politique de confidentialité
      </Text>
      <Text accessibilityRole="link" style={styles.link} onPress={() => open(TERMS_URL, "Conditions d'utilisation")}>
        Conditions d'utilisation
      </Text>
    </View>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress}
      style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

type ButtonProps = { label: string; onPress: () => void; disabled?: boolean };

export function PrimaryButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} onPress={onPress} disabled={disabled}
      style={[styles.primary, disabled && styles.disabled]}>
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} onPress={onPress} disabled={disabled}
      style={[styles.secondary, disabled && styles.disabled]}>
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function TextButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[styles.textButton, disabled && styles.disabled]}>
      <Text style={styles.textButtonText}>{label}</Text>
    </Pressable>
  );
}

export function DangerButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[styles.dangerButton, disabled && styles.disabled]}>
      <Text style={styles.dangerText}>{label}</Text>
    </Pressable>
  );
}
