import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Fraunces_400Regular } from "@expo-google-fonts/fraunces/400Regular";
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, AppState, Platform, Pressable, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import type { Session } from "@supabase/supabase-js";
import { Auth, ResetPassword } from "./src/screens/Auth";
import { Chat } from "./src/screens/Chat";
import { ProfileSetup } from "./src/screens/ProfileSetup";
import { Settings } from "./src/screens/Settings";
import { Welcome } from "./src/screens/Welcome";
import { supabase, type Profile } from "./src/supabase";
import { useTheme } from "./src/theme";
import { Backdrop, BreatheButton, EmergencyPanel, Orb, PrimaryButton, useOnline } from "./src/ui";
import { Breathing } from "./src/screens/Breathing";
import { Grounding } from "./src/screens/Grounding";
import { LockScreen } from "./src/screens/Lock";
import { Anxiety } from "./src/screens/Anxiety";
import { Coffre } from "./src/screens/Coffre";
import { Tools, type Tool } from "./src/screens/Tools";
import { parseStoredPin, type StoredPin } from "./src/lib/pin";
import { KEYS, load, remove, save } from "./src/store";
import { quickExit } from "./src/quickexit";

const APP_NAME = "PsyGPT";
const DISCREET_NAME = "Carnet";
// Retour sur l'app après plus de 30 s ailleurs : le code est redemandé.
const RELOCK_MS = 30_000;

// L'écran de démarrage (orbe) reste affiché jusqu'au chargement des polices.
SplashScreen.preventAutoHideAsync().catch(() => {});

type Screen = "loading" | "welcome" | "auth" | "reset" | "profile" | "chat" | "settings" | "tools" | "anxiety" | "coffre" | "offline";
const IN_APP: Screen[] = ["chat", "settings", "tools", "anxiety", "coffre"];

export default function App() {
  const { styles, C } = useTheme();
  // Polices embarquées (aucun appel réseau à Google : les fichiers sont dans le bundle).
  const [fontsLoaded, fontError] = useFonts({ Fraunces_400Regular, Fraunces_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [screen, setScreen] = useState<Screen>("loading");
  const [consented, setConsented] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  // Exercice en surimpression : l'écran dessous (et la conversation en cours) reste intact.
  const [overlay, setOverlay] = useState<"breathing" | "grounding" | null>(null);
  const openBreathing = () => { setShowEmergency(false); setOverlay("breathing"); };
  const [pin, setPin] = useState<StoredPin | null>(null);
  const [locked, setLocked] = useState(false);
  const [discreet, setDiscreet] = useState(false);
  const brandName = discreet ? DISCREET_NAME : APP_NAME;

  const refreshPin = useCallback(async () => setPin(parseStoredPin(await load(KEYS.pin))), []);

  // Au démarrage : code et mode discret (stockés sur l'appareil uniquement).
  useEffect(() => {
    load(KEYS.pin).then(async (v) => {
      const p = parseStoredPin(v);
      // Code présent mais abîmé ou trafiqué : on ne laisse pas entrer sans code, on déconnecte.
      if (v !== null && !p) { await remove(KEYS.pin); await supabase.auth.signOut(); }
      setPin(p); setLocked(!!p);
    });
    load(KEYS.discreet).then((v) => setDiscreet(v === true));
  }, []);

  // Verrouillage au retour après un passage en arrière-plan.
  useEffect(() => {
    let leftAt = 0;
    const sub = AppState.addEventListener("change", (state) => {
      if (state !== "active") leftAt = leftAt || Date.now();
      else {
        if (leftAt && Date.now() - leftAt > RELOCK_MS) setLocked((l) => l || !!pin);
        leftAt = 0;
      }
    });
    return () => sub.remove();
  }, [pin]);

  // Mode discret : le titre de l'onglet suit aussi.
  useEffect(() => {
    if (Platform.OS === "web" && globalThis.document) globalThis.document.title = brandName;
  }, [brandName]);

  // Sortie rapide au clavier (web) : touche Échap.
  useEffect(() => {
    if (Platform.OS !== "web" || !globalThis.addEventListener) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") quickExit(); };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  }, []);

  const setDiscreetSaved = (v: boolean) => { setDiscreet(v); save(KEYS.discreet, v).catch(() => {}); };
  const openTool = (t: Tool) => {
    if (t === "breathing" || t === "grounding") setOverlay(t);
    else setScreen(t);
  };
  const online = useOnline();

  const loadProfile = useCallback(async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("country, is_minor, onboarded_at, health_consent_at")
      .single<Profile>();
    // Une erreur réseau ne doit pas renvoyer vers l'onboarding : on propose de réessayer.
    if (error && !data) return setScreen("offline");
    setProfile(data);
    setScreen((s) => (IN_APP.includes(s) && s !== "chat" ? s : data?.onboarded_at ? "chat" : "profile"));
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setScreen("welcome");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s);
      if (event === "PASSWORD_RECOVERY") setScreen("reset");
      if (!s) {
        setProfile(null);
        setScreen("welcome");
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session && screen !== "reset") loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id, loadProfile]);

  // Retour du réseau sur l'écran « hors connexion » : on réessaie tout seul.
  useEffect(() => {
    if (online && screen === "offline") loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online]);

  const inApp = !!session && !!profile?.onboarded_at && IN_APP.includes(screen) && !locked;

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return <View style={styles.root} />;

  return (
    <SafeAreaProvider>
      <View style={styles.root}>
      <Backdrop />
      <SafeAreaView style={{ flex: 1 }}>
        <StatusBar style={C.scheme === "dark" ? "light" : "dark"} />
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Orb size={20} active={false} />
            <Text style={styles.brand} accessibilityRole="header">{brandName}</Text>
          </View>
          <View style={styles.headerActions}>
            {inApp && screen === "chat" && (
              <Pressable accessibilityRole="button" accessibilityLabel="Outils" onPress={() => setScreen("tools")}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
                <Text style={styles.iconButtonText}>◇</Text>
              </Pressable>
            )}
            {inApp && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={screen === "chat" ? "Réglages" : "Retour à la conversation"}
                onPress={() => setScreen(screen === "chat" ? "settings" : "chat")}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Text style={styles.iconButtonText}>{screen === "chat" ? "⚙\uFE0E" : "←"}</Text>
              </Pressable>
            )}
            <Pressable accessibilityRole="button" accessibilityLabel="Sortie rapide" accessibilityHint="Remplace immédiatement l'écran par une page météo"
              onPress={quickExit} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
              <Text style={styles.iconButtonText}>✕</Text>
            </Pressable>
            {/* Toujours visible, sans compte, jamais derrière un paywall. */}
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: showEmergency }}
              onPress={() => setShowEmergency((v) => !v)} style={({ pressed }) => [styles.sos, pressed && styles.pressed]}>
              <View style={styles.sosDot} />
              <Text style={styles.sosText}>Aide urgente</Text>
            </Pressable>
          </View>
        </View>

        {showEmergency && (
          <EmergencyPanel country={profile?.country ?? undefined} minor={profile?.is_minor ?? false} onBreathe={openBreathing} />
        )}

        {!online && (
          <View style={[styles.noticeBubble, { marginBottom: 8 }]} accessibilityRole="alert">
            <Text style={styles.noticeText}>Hors connexion · Aide urgente et respiration restent disponibles</Text>
          </View>
        )}

        <View style={{ flex: 1 }}>

        {locked && pin && <LockScreen stored={pin} onUnlock={() => setLocked(false)} />}
        {!locked && <>
        {screen === "loading" && <ActivityIndicator color={C.accent} style={{ marginTop: 48 }} />}
        {screen === "offline" && (
          <View style={styles.center}>
            <Text style={styles.body}>Connexion impossible pour l'instant.</Text>
            <Text style={[styles.small, { textAlign: "center" }]}>
              L'IA a besoin d'internet. En attendant, « Aide urgente » et l'exercice de respiration marchent sans connexion.
            </Text>
            <PrimaryButton label="Réessayer" onPress={() => { setScreen("loading"); loadProfile(); }} />
            <BreatheButton onPress={openBreathing} />
          </View>
        )}
        {screen === "welcome" && (
          <Welcome consented={consented} setConsented={setConsented} onContinue={() => setScreen("auth")} />
        )}
        {screen === "auth" && <Auth onBack={() => setScreen("welcome")} />}
        {screen === "reset" && <ResetPassword onDone={() => { setScreen("loading"); loadProfile(); }} />}
        {screen === "profile" && session && <ProfileSetup userId={session.user.id} onDone={loadProfile} />}
        {screen === "chat" && profile && <Chat profile={profile} onBreathe={openBreathing} />}
        {screen === "settings" && profile && session && (
          <Settings profile={profile} userId={session.user.id} onProfileChanged={loadProfile}
            hasPin={!!pin} onPinChanged={refreshPin} discreet={discreet} onDiscreet={setDiscreetSaved} />
        )}
        {screen === "tools" && profile && <Tools onOpen={openTool} online={online} />}
        {screen === "anxiety" && profile && (
          <Anxiety country={profile.country ?? undefined} minor={profile.is_minor} onBreathe={openBreathing} online={online} />
        )}
        {screen === "coffre" && profile && (
          <Coffre country={profile.country ?? undefined} minor={profile.is_minor} onBreathe={openBreathing} online={online} onClose={() => setScreen("tools")} />
        )}
        </>}
        {overlay && (
          <View style={styles.overlay}>
            <Backdrop />
            {overlay === "breathing"
              ? <Breathing country={profile?.country ?? undefined} onClose={() => setOverlay(null)} />
              : <Grounding country={profile?.country ?? undefined} onClose={() => setOverlay(null)} />}
          </View>
        )}
        </View>
      </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
