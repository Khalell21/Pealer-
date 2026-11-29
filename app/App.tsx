import { StatusBar } from "expo-status-bar";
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
import { styles } from "./src/theme";
import { EmergencyPanel, PrimaryButton } from "./src/ui";

const APP_NAME = "PsyGPT";

type Screen = "loading" | "welcome" | "auth" | "reset" | "profile" | "chat" | "settings" | "offline";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [screen, setScreen] = useState<Screen>("loading");
  const [consented, setConsented] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);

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

  const inApp = !!session && !!profile?.onboarded_at && (screen === "chat" || screen === "settings");

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.root}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <Text style={styles.brand} accessibilityRole="header">{APP_NAME}</Text>
          <View style={styles.headerActions}>
            {inApp && (
              <Pressable
                accessibilityRole="button"
                onPress={() => setScreen(screen === "settings" ? "chat" : "settings")}
                style={styles.headerLink}
              >
                <Text style={styles.headerLinkText}>{screen === "settings" ? "Retour" : "Réglages"}</Text>
              </Pressable>
            )}
            {/* Toujours visible, sans compte, jamais derrière un paywall. */}
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: showEmergency }}
              onPress={() => setShowEmergency((v) => !v)} style={styles.sos}>
              <Text style={styles.sosText}>Aide urgente</Text>
            </Pressable>
          </View>
        </View>

        {showEmergency && <EmergencyPanel country={profile?.country ?? undefined} minor={profile?.is_minor ?? false} />}

        {screen === "loading" && <ActivityIndicator style={{ marginTop: 48 }} />}
        {screen === "offline" && (
          <View style={styles.center}>
            <Text style={styles.body}>Connexion impossible pour l'instant.</Text>
            <PrimaryButton label="Réessayer" onPress={() => { setScreen("loading"); loadProfile(); }} />
          </View>
        )}
        {screen === "welcome" && (
          <Welcome consented={consented} setConsented={setConsented} onContinue={() => setScreen("auth")} />
        )}
        {screen === "auth" && <Auth onBack={() => setScreen("welcome")} />}
        {screen === "reset" && <ResetPassword onDone={() => { setScreen("loading"); loadProfile(); }} />}
        {screen === "profile" && session && <ProfileSetup userId={session.user.id} onDone={loadProfile} />}
        {screen === "chat" && profile && <Chat profile={profile} />}
        {screen === "settings" && profile && session && (
          <Settings profile={profile} userId={session.user.id} onProfileChanged={loadProfile} />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
