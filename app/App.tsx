import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Fraunces_400Regular } from "@expo-google-fonts/fraunces/400Regular";
import { Fraunces_600SemiBold } from "@expo-google-fonts/fraunces/600SemiBold";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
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

const APP_NAME = "PsyGPT";

// L'écran de démarrage (orbe) reste affiché jusqu'au chargement des polices.
SplashScreen.preventAutoHideAsync().catch(() => {});

type Screen = "loading" | "welcome" | "auth" | "reset" | "profile" | "chat" | "settings" | "offline";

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
  const [breathing, setBreathing] = useState(false);
  const openBreathing = () => { setShowEmergency(false); setBreathing(true); };
  const online = useOnline();

  const loadProfile = useCallback(async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("country, is_minor, onboarded_at, health_consent_at")
      .single<Profile>();
    // Une erreur réseau ne doit pas renvoyer vers l'onboarding : on propose de réessayer.
    if (error && !data) return setScreen("offline");
    setProfile(data);
    setScreen((s) => (s === "settings" ? s : data?.onboarded_at ? "chat" : "profile"));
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

  const inApp = !!session && !!profile?.onboarded_at && (screen === "chat" || screen === "settings");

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
            <Text style={styles.brand} accessibilityRole="header">{APP_NAME}</Text>
          </View>
          <View style={styles.headerActions}>
            {inApp && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={screen === "settings" ? "Retour à la conversation" : "Réglages"}
                onPress={() => setScreen(screen === "settings" ? "chat" : "settings")}
                style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
              >
                <Text style={styles.iconButtonText}>{screen === "settings" ? "←" : "⚙\uFE0E"}</Text>
              </Pressable>
            )}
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
          <Settings profile={profile} userId={session.user.id} onProfileChanged={loadProfile} />
        )}
        {breathing && (
          <View style={styles.overlay}>
            <Backdrop />
            <Breathing country={profile?.country ?? undefined} onClose={() => setBreathing(false)} />
          </View>
        )}
        </View>
      </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}
