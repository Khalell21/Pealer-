import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, ScrollView, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "../theme";
import { CallButton, FadeIn, PrimaryButton, SecondaryButton, useReducedMotion } from "../ui";

// Cohérence cardiaque : 5 s d'inspiration, 5 s d'expiration (6 respirations/min).
// Gratuit, hors ligne, sans IA : disponible même sans compte, jamais derrière un paywall.
const PHASE_MS = 5000;
const PHASES = [
  { label: "Inspire", hint: "doucement, par le nez" },
  { label: "Expire", hint: "lentement, par la bouche" },
] as const;

export function Breathing({ country, onClose }: { country?: string; onClose: () => void }) {
  const { styles, C } = useTheme();
  const reduced = useReducedMotion();
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(PHASE_MS / 1000);
  const [cycles, setCycles] = useState(0);
  const scale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!running) return;
    const started = Date.now();
    let lastPhase = -1;
    const tick = () => {
      const elapsed = Date.now() - started;
      const p = Math.floor(elapsed / PHASE_MS);
      const current = p % 2;
      setLeft(Math.ceil((PHASE_MS - (elapsed % PHASE_MS)) / 1000));
      if (p !== lastPhase) {
        lastPhase = p;
        setPhase(current);
        setCycles(Math.floor(p / 2));
        AccessibilityInfo.announceForAccessibility?.(PHASES[current].label);
        Animated.timing(scale, {
          toValue: current === 0 ? 1 : 0, duration: reduced ? 0 : PHASE_MS,
          easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== "web",
        }).start();
      }
    };
    tick();
    const id = setInterval(tick, 250);
    return () => { clearInterval(id); scale.stopAnimation(); };
  }, [running, reduced, scale]);

  const stop = () => {
    setRunning(false);
    setPhase(0);
    setLeft(PHASE_MS / 1000);
    Animated.timing(scale, { toValue: 0, duration: 400, useNativeDriver: Platform.OS !== "web" }).start();
  };

  const size = 200;
  const s = scale.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] });
  const halo = scale.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.4] });

  return (
    <ScrollView contentContainerStyle={[styles.page, { alignItems: "center", gap: 20 }]}>
      <FadeIn style={{ gap: 8, alignItems: "center", paddingTop: 8 }}>
        <Text style={styles.eyebrow}>Exercice · 1 à 3 minutes</Text>
        <Text style={[styles.title, { textAlign: "center" }]} accessibilityRole="header">Respirer avec l'orbe</Text>
        <Text style={styles.lead}>Suis l'orbe : elle grandit quand tu inspires, elle rétrécit quand tu expires.</Text>
      </FadeIn>

      <View style={{ width: size * 1.35, height: size * 1.35, alignItems: "center", justifyContent: "center" }}
        accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Animated.View style={{ position: "absolute", width: size * 1.35, height: size * 1.35, borderRadius: size, opacity: halo, transform: [{ scale: s }] }}>
          <LinearGradient colors={C.orb} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, borderRadius: size }} />
        </Animated.View>
        <Animated.View style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", transform: [{ scale: s }] }}>
          <LinearGradient colors={C.orb} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={{ flex: 1 }} />
        </Animated.View>
        {running && (
          <Text style={[styles.title, { position: "absolute", color: C.ink }]}>{left}</Text>
        )}
      </View>

      <View style={{ alignItems: "center", gap: 4, minHeight: 64 }} accessibilityLiveRegion="polite">
        <Text style={[styles.title, { fontSize: 28 }]}>{running ? `${PHASES[phase].label}…` : "Prêt·e ?"}</Text>
        <Text style={styles.small}>
          {running ? PHASES[phase].hint : "Installe-toi confortablement, épaules relâchées."}
        </Text>
      </View>

      {cycles > 0 && <Text style={styles.small}>{cycles} respiration{cycles > 1 ? "s" : ""} · continue autant que tu veux</Text>}

      <View style={{ width: "100%", gap: 12 }}>
        {running
          ? <SecondaryButton label="Pause" onPress={stop} />
          : <PrimaryButton label={cycles > 0 ? "Reprendre" : "Commencer l'exercice"} onPress={() => setRunning(true)} />}
        <SecondaryButton label="Terminer" onPress={onClose} />
      </View>

      <View style={[styles.emergency, { marginHorizontal: 0, width: "100%" }]}>
        <Text style={styles.emergencyText}>Si tu te sens en danger, n'attends pas : appelle les secours.</Text>
        <CallButton country={country} />
      </View>
    </ScrollView>
  );
}
