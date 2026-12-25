import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Alert, Animated, Easing, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { crisisResource, emergencyNumber } from "./crisis";
import { PRIVACY_URL, TERMS_URL } from "./supabase";
import { useTheme } from "./theme";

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

/** Respecte le réglage système « Réduire les animations ». */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduced);
    return () => sub.remove();
  }, []);
  return reduced;
}

/** Connexion internet (web uniquement ; sur mobile natif, on considère qu'on est en ligne). */
export function useOnline() {
  const nav = Platform.OS === "web" ? (globalThis.navigator as Navigator | undefined) : undefined;
  const [online, setOnline] = useState(nav?.onLine ?? true);
  useEffect(() => {
    if (Platform.OS !== "web" || !globalThis.addEventListener) return;
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    globalThis.addEventListener("online", on);
    globalThis.addEventListener("offline", off);
    return () => { globalThis.removeEventListener("online", on); globalThis.removeEventListener("offline", off); };
  }, []);
  return online;
}

/** Fond « aurore » : dégradé doux, plein écran, derrière tout le contenu. */
export function Backdrop() {
  const { C } = useTheme();
  return (
    <LinearGradient colors={C.aurora} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill} pointerEvents="none" />
  );
}

/** Orbe qui « respire » (cycle de 10 s ≈ 6 respirations/min, rythme apaisant). Statique si animations réduites. */
export function Orb({ size = 96, active = true }: { size?: number; active?: boolean }) {
  const { C } = useTheme();
  const reduced = useReducedMotion();
  const breath = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || !active) return breath.setValue(0.5);
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breath, { toValue: 1, duration: 4500, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== "web" }),
      Animated.timing(breath, { toValue: 0, duration: 5500, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== "web" }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, active, breath]);
  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.06] });
  const haloOpacity = breath.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.55] });
  return (
    <View style={{ width: size * 1.3, height: size * 1.3, alignItems: "center", justifyContent: "center" }}
      importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Animated.View style={{ position: "absolute", width: size * 1.3, height: size * 1.3, borderRadius: size, opacity: haloOpacity, transform: [{ scale }] }}>
        <LinearGradient colors={C.orb} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{ flex: 1, borderRadius: size, opacity: 0.35 }} />
      </Animated.View>
      <Animated.View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", transform: [{ scale }] }}>
        <LinearGradient colors={C.orb} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ flex: 1 }} />
        <View style={{ position: "absolute", top: size * 0.14, left: size * 0.2, width: size * 0.34, height: size * 0.22, borderRadius: size, backgroundColor: "rgba(255,255,255,0.35)" }} />
      </Animated.View>
    </View>
  );
}

/** Apparition douce (fondu + léger glissement). */
export function FadeIn({ children, delay = 0, style }: { children: ReactNode; delay?: number; style?: object }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: reduced ? 0 : 420, delay: reduced ? 0 : delay, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== "web" }).start();
  }, [v, delay, reduced]);
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  return <Animated.View style={[style, { opacity: v, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export function CallButton({ country }: { country?: string }) {
  const { styles } = useTheme();
  const number = emergencyNumber(country);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Appeler le ${number}`}
      style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}
      onPress={() => Linking.openURL(`tel:${number}`)}>
      <Text style={styles.callButtonText}>✆  Appeler le {number}</Text>
    </Pressable>
  );
}

/** Ouvre l'exercice de respiration (gratuit, hors ligne). */
export function BreatheButton({ onPress }: { onPress: () => void }) {
  const { styles } = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => [styles.breatheButton, pressed && styles.pressed]}>
      <Text style={styles.breatheText}>◯  Respirer avec moi</Text>
    </Pressable>
  );
}

export function EmergencyPanel({ country, minor, onBreathe }: { country?: string; minor: boolean; onBreathe: () => void }) {
  const { styles } = useTheme();
  return (
    <FadeIn style={styles.emergency}>
      <View accessibilityRole="alert" style={{ gap: 12 }}>
        <Text style={styles.emergencyTitle}>Tu n'es pas seul·e.</Text>
        <Text style={styles.emergencyText}>{crisisResource(country, minor)}</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          <CallButton country={country} />
          <BreatheButton onPress={onBreathe} />
        </View>
      </View>
    </FadeIn>
  );
}

export function LegalLinks() {
  const { styles } = useTheme();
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

export function Chip({ label, selected, onPress, accessibilityLabel }: { label: string; selected: boolean; onPress: () => void; accessibilityLabel?: string }) {
  const { styles } = useTheme();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} aria-checked={selected} accessibilityLabel={accessibilityLabel ?? label} onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && styles.pressed]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

type ButtonProps = { label: string; onPress: () => void; disabled?: boolean };
type Variant = "primary" | "secondary" | "danger" | "text";

function Button({ label, onPress, disabled, variant }: ButtonProps & { variant: Variant }) {
  const { styles } = useTheme();
  const box = { primary: styles.primary, secondary: styles.secondary, danger: styles.dangerButton, text: styles.textButton }[variant];
  const txt = { primary: styles.primaryText, secondary: styles.secondaryText, danger: styles.dangerText, text: styles.textButtonText }[variant];
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [box, pressed && styles.pressed, disabled && styles.disabled]}>
      <Text style={txt}>{label}</Text>
    </Pressable>
  );
}

export const PrimaryButton = (p: ButtonProps) => <Button {...p} variant="primary" />;
export const SecondaryButton = (p: ButtonProps) => <Button {...p} variant="secondary" />;
export const DangerButton = (p: ButtonProps) => <Button {...p} variant="danger" />;
export const TextButton = (p: ButtonProps) => <Button {...p} variant="text" />;

/** Carte « verre dépoli » pour regrouper du contenu. */
export function Card({ children, title }: { children: ReactNode; title?: string }) {
  const { styles } = useTheme();
  return (
    <View style={styles.card}>
      {title && <Text style={styles.cardTitle} accessibilityRole="header">{title}</Text>}
      {children}
    </View>
  );
}

/** Ligne d'information avec pastille-icône. */
export function Point({ icon, children }: { icon: string; children: ReactNode }) {
  const { styles } = useTheme();
  return (
    <View style={styles.point}>
      <View style={styles.pointIcon}><Text style={styles.pointIconText}>{icon}</Text></View>
      <Text style={styles.pointText}>{children}</Text>
    </View>
  );
}
