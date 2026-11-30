import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View, type TextInputProps } from "react-native";
import { redirectUrl, supabase } from "../supabase";
import { useTheme } from "../theme";
import { Card, FadeIn, PrimaryButton, SecondaryButton, TextButton } from "../ui";

type Msg = { text: string; error?: boolean } | null;

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "au moins 10 caractères";
  if (!/[a-z]/.test(pw) || !/[A-Z]/.test(pw) || !/\d/.test(pw)) return "une majuscule, une minuscule et un chiffre";
  return null;
}

function translateAuthError(msg: string): string {
  if (/not confirmed/i.test(msg)) return "Confirme d'abord ton email : ouvre le lien reçu (pense aux spams).";
  if (/invalid login/i.test(msg)) return "Email ou mot de passe incorrect.";
  if (/rate limit|security purposes|after \d+ seconds/i.test(msg)) return "Trop de tentatives : réessaie dans une minute.";
  if (/already registered/i.test(msg)) return "Un compte existe déjà avec cet email : connecte-toi.";
  if (/password/i.test(msg)) return "Mot de passe trop faible : 10 caractères minimum, avec majuscule, minuscule et chiffre.";
  return "Une erreur est survenue. Réessaie dans un instant.";
}

/** Champ avec bordure d'accent quand il a le focus. */
function Field(props: TextInputProps) {
  const { styles, C } = useTheme();
  const [focus, setFocus] = useState(false);
  return (
    <TextInput placeholderTextColor={C.muted} {...props} style={[styles.input, focus && styles.inputFocus, props.style]}
      onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
  );
}

function PasswordInput(props: { value: string; onChange: (v: string) => void; placeholder: string; newPassword?: boolean }) {
  const { styles } = useTheme();
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.passwordWrap}>
      <Field style={{ paddingRight: 96 }} placeholder={props.placeholder} accessibilityLabel={props.placeholder}
        secureTextEntry={!visible} autoCapitalize="none" autoComplete={props.newPassword ? "new-password" : "password"}
        value={props.value} onChangeText={props.onChange} />
      <Pressable accessibilityRole="button" accessibilityLabel={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        onPress={() => setVisible(!visible)} style={styles.peek}>
        <Text style={styles.peekText}>{visible ? "Masquer" : "Afficher"}</Text>
      </Pressable>
    </View>
  );
}

export function Auth({ onBack }: { onBack: () => void }) {
  const { styles } = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Msg>(null);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const validEmail = /^\S+@\S+\.\S+$/.test(email.trim());

  const wrap = async (fn: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try { await fn(); } catch { setMessage({ text: "Connexion impossible. Vérifie ton réseau.", error: true }); }
    setBusy(false);
  };

  const signIn = () => wrap(async () => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      setMessage({ text: translateAuthError(error.message), error: true });
      if (/not confirmed/i.test(error.message)) setAwaitingConfirmation(true);
    }
  });

  const signUp = () => wrap(async () => {
    const problem = passwordProblem(password);
    if (problem) return setMessage({ text: `Mot de passe : il faut ${problem}.`, error: true });
    const { error, data } = await supabase.auth.signUp({
      email: email.trim(), password, options: { emailRedirectTo: redirectUrl() },
    });
    if (error) return setMessage({ text: translateAuthError(error.message), error: true });
    if (!data.session) {
      setAwaitingConfirmation(true);
      setMessage({ text: "Compte créé. Ouvre le lien reçu par email, puis connecte-toi." });
    }
  });

  const resend = () => wrap(async () => {
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: redirectUrl() } });
    setMessage(error ? { text: translateAuthError(error.message), error: true } : { text: "Email de confirmation renvoyé." });
  });

  const forgot = () => wrap(async () => {
    // Même réponse que l'adresse existe ou non : on ne révèle pas qui a un compte.
    await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: redirectUrl() });
    setMessage({ text: "Si un compte existe avec cet email, tu vas recevoir un lien pour choisir un nouveau mot de passe." });
  });

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <FadeIn style={{ gap: 8, paddingTop: 8 }}>
        <Text style={styles.eyebrow}>Ton espace</Text>
        <Text style={styles.title} accessibilityRole="header">Connexion ou inscription</Text>
        <Text style={styles.small}>Un compte sert uniquement à protéger l'accès. Tes conversations ne sont jamais conservées.</Text>
      </FadeIn>
      <FadeIn delay={100}>
        <Card>
          <Field placeholder="Email" accessibilityLabel="Email" autoCapitalize="none" keyboardType="email-address"
            autoComplete="email" value={email} onChangeText={setEmail} />
          <PasswordInput value={password} onChange={setPassword} placeholder="Mot de passe" />
          <Text style={styles.small}>Nouveau compte : 10 caractères minimum, avec majuscule, minuscule et chiffre.</Text>
          {message && <Text style={message.error ? styles.error : styles.info} accessibilityLiveRegion="polite">{message.text}</Text>}
          <PrimaryButton label="Se connecter" disabled={busy || !validEmail || !password} onPress={signIn} />
          <SecondaryButton label="Créer un compte" disabled={busy || !validEmail || !password} onPress={signUp} />
        </Card>
      </FadeIn>
      {awaitingConfirmation && <TextButton label="Renvoyer l'email de confirmation" disabled={busy || !validEmail} onPress={resend} />}
      <TextButton label="Mot de passe oublié ?" disabled={busy || !validEmail} onPress={forgot} />
      {!validEmail && <Text style={[styles.small, { textAlign: "center" }]}>Saisis ton email pour activer les boutons.</Text>}
      <TextButton label="← Retour" onPress={onBack} />
    </ScrollView>
  );
}

/** Ouvert depuis le lien « mot de passe oublié » (événement PASSWORD_RECOVERY). */
export function ResetPassword({ onDone }: { onDone: () => void }) {
  const { styles } = useTheme();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Msg>(null);
  const problem = passwordProblem(password);

  const save = async () => {
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMessage({ text: translateAuthError(error.message), error: true });
    onDone();
  };

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Text style={styles.title} accessibilityRole="header">Nouveau mot de passe</Text>
      <Card>
        <PasswordInput value={password} onChange={setPassword} placeholder="Nouveau mot de passe" newPassword />
        <Text style={styles.small}>{problem && password ? `Il faut ${problem}.` : "10 caractères minimum, avec majuscule, minuscule et chiffre."}</Text>
        {message && <Text style={message.error ? styles.error : styles.info}>{message.text}</Text>}
        <PrimaryButton label="Enregistrer" disabled={busy || !!problem} onPress={save} />
      </Card>
    </ScrollView>
  );
}
