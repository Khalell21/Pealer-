import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { ConversationView, useModeChat } from "../conversation";
import { addChallenge, DIFFICULTY_LABEL, parseLadder, removeChallenge, SUGGESTIONS, toggleDone, MAX_TEXT, type Challenge, type Difficulty } from "../lib/ladder";
import { LEVELS, SCENARIOS, scenarioLabel, type Level, type ScenarioId } from "../lib/scenarios";
import { KEYS, load, randomId, save } from "../store";
import { useTheme } from "../theme";
import { Card, Chip, confirmAction, FadeIn, PrimaryButton, SecondaryButton, TextButton } from "../ui";

type Props = { country?: string; minor: boolean; onBreathe: () => void; online: boolean };
type View_ = "hub" | "simulator" | "ladder" | "before" | "after";

export function Anxiety(props: Props) {
  const [view, setView] = useState<View_>("hub");
  const back = () => setView("hub");
  if (view === "simulator") return <Simulator {...props} onBack={back} />;
  if (view === "ladder") return <Ladder onBack={back} />;
  if (view === "before") return <BeforeKit onBack={back} onBreathe={props.onBreathe} />;
  if (view === "after") return <AfterEvent {...props} onBack={back} />;
  return <Hub onOpen={setView} online={props.online} />;
}

export function Tile({ icon, title, text, onPress, disabled }: { icon: string; title: string; text: string; onPress: () => void; disabled?: boolean }) {
  const { styles } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}. ${text}`} onPress={onPress} disabled={disabled}
      style={({ pressed }) => [styles.checkRow, pressed && styles.pressed, disabled && styles.disabled]}>
      <View style={styles.pointIcon}><Text style={styles.pointIconText}>{icon}</Text></View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.label}>{title}</Text>
        <Text style={styles.small}>{text}</Text>
      </View>
    </Pressable>
  );
}

function Hub({ onOpen, online }: { onOpen: (v: View_) => void; online: boolean }) {
  const { styles } = useTheme();
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <FadeIn style={{ gap: 8, paddingTop: 8 }}>
        <Text style={styles.eyebrow}>Anxiété sociale</Text>
        <Text style={styles.title} accessibilityRole="header">S'entraîner, à son rythme</Text>
        <Text style={styles.small}>Le but n'est pas de rester ici : c'est d'aller vers les autres, un petit pas après l'autre.</Text>
      </FadeIn>
      <FadeIn delay={80} style={{ gap: 10 }}>
        <Tile icon="◎" title="Simulateur" text={online ? "Répète une situation avec l'IA dans le rôle de l'autre." : "Demande internet."} onPress={() => onOpen("simulator")} disabled={!online} />
        <Tile icon="▲" title="Mon échelle des défis" text="Des petits pas, du plus facile au plus difficile. Sans points, sans classement." onPress={() => onOpen("ladder")} />
        <Tile icon="◷" title="Avant : 2 minutes" text="Se préparer juste avant un moment qui stresse. Sans internet." onPress={() => onOpen("before")} />
        <Tile icon="↺" title="Après : faire le point" text={online ? "Revenir sur ce qui s'est passé, sans ruminer." : "Demande internet."} onPress={() => onOpen("after")} disabled={!online} />
      </FadeIn>
    </ScrollView>
  );
}

const START = "(Je suis prêt·e. Commence la scène.)";
const DEBRIEF = "(Fin de la simulation. Fais-moi un débrief, s'il te plaît.)";

function Simulator({ country, minor, onBreathe, onBack }: Props & { onBack: () => void }) {
  const { styles } = useTheme();
  const [scenario, setScenario] = useState<ScenarioId | null>(null);
  const [level, setLevel] = useState<Level>(1);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [debriefed, setDebriefed] = useState(false);
  const chat = useModeChat(null, country, minor);

  const start = (s: ScenarioId, l: Level) => {
    const mode = { kind: "simulation" as const, scenario: s, level: l };
    chat.reset();
    chat.setMode(mode);
    setStarted(true); setPaused(false); setDebriefed(false);
    chat.send({ role: "user", content: START, hidden: true }, { base: [], mode });
  };

  const debrief = () => {
    if (!scenario) return;
    setPaused(false); setDebriefed(true);
    const mode = { kind: "debrief" as const, scenario, level };
    chat.setMode(mode);
    chat.send({ role: "user", content: DEBRIEF, hidden: true }, { mode });
  };

  if (!started || !scenario) {
    return (
      <ScrollView contentContainerStyle={styles.page}>
        <TextButton label="← Anxiété sociale" onPress={onBack} />
        <Text style={styles.title} accessibilityRole="header">Simulateur</Text>
        <Text style={styles.small}>L'IA joue l'autre personne. Tu peux faire pause, recommencer ou arrêter à tout moment. À la fin, un débrief bienveillant, sans note.</Text>
        <Card title="1. La situation">
          <View style={{ gap: 8 }} accessibilityRole="radiogroup">
            {SCENARIOS.map((s) => (
              <Chip key={s.id} label={`${s.icon}  ${s.label}`} selected={scenario === s.id} onPress={() => setScenario(s.id)} accessibilityLabel={s.label} />
            ))}
          </View>
        </Card>
        <Card title="2. La difficulté">
          <View style={styles.chips} accessibilityRole="radiogroup">
            {LEVELS.map((l) => <Chip key={l.level} label={l.label} selected={level === l.level} onPress={() => setLevel(l.level)} accessibilityLabel={`${l.label} : ${l.hint}`} />)}
          </View>
          <Text style={styles.small}>{LEVELS.find((l) => l.level === level)?.hint}</Text>
        </Card>
        <PrimaryButton label="Lancer la scène" disabled={!scenario} onPress={() => scenario && start(scenario, level)} />
      </ScrollView>
    );
  }

  const inScene = chat.mode?.kind === "simulation" && !chat.exited;
  const top = (
    <View style={[styles.chatTools, { flexDirection: "column", alignItems: "stretch", gap: 0 }]}>
      <Text style={[styles.small, { textAlign: "center" }]} numberOfLines={1}>
        {chat.exited ? "Écoute" : debriefed ? "Débrief" : `${scenarioLabel(scenario)} · ${LEVELS[level - 1].label}`}
      </Text>
      <View style={{ flexDirection: "row", justifyContent: "center", flexWrap: "wrap" }}>
      {inScene && <TextButton label={paused ? "Reprendre" : "Pause"} onPress={() => setPaused(!paused)} disabled={chat.sending} />}
      <TextButton label="Recommencer" onPress={() => start(scenario, level)} disabled={chat.sending} />
      <TextButton label="Quitter" onPress={() => confirmAction("Quitter la simulation", "La conversation sera effacée.", "Quitter", () => { chat.reset(); setStarted(false); })} />
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <ConversationView
        turns={chat.turns} sending={chat.sending} crisis={chat.crisis} exited={chat.exited}
        country={country} onBreathe={onBreathe}
        onSend={(text) => chat.send({ role: "user", content: text })}
        placeholder={paused ? "En pause" : inScene ? "Ta réplique…" : "Écris ici…"}
        speaker={inScene ? "Ton interlocuteur·rice" : "PsyGPT"}
        top={top} disabled={paused}
      />
      {paused && (
        <View style={[styles.card, styles.solidCard, { position: "absolute", left: 16, right: 16, top: 70, zIndex: 5 }]} accessibilityViewIsModal>
          <Text style={styles.cardTitle} accessibilityRole="header">Pause</Text>
          <Text style={styles.small}>Respire. Rien ne presse. Tu peux reprendre, recommencer, ou t'arrêter là avec un débrief.</Text>
          <PrimaryButton label="Reprendre la scène" onPress={() => setPaused(false)} />
          <SecondaryButton label="Arrêter et débriefer" onPress={debrief} />
          <TextButton label="Respirer un moment" onPress={onBreathe} />
        </View>
      )}
      {inScene && !paused && chat.turns.length > 3 && !chat.sending && (
        <View style={{ paddingHorizontal: 16, maxWidth: 720, width: "100%", alignSelf: "center" }}>
          <SecondaryButton label="Terminer et débriefer" onPress={debrief} />
        </View>
      )}
    </View>
  );
}

function Ladder({ onBack }: { onBack: () => void }) {
  const { styles, C } = useTheme();
  const [list, setList] = useState<Challenge[]>([]);
  const [text, setText] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>(1);
  const [celebrate, setCelebrate] = useState<string | null>(null);

  useEffect(() => { load(KEYS.ladder).then((v) => setList(parseLadder(v))); }, []);
  const update = (next: Challenge[]) => { setList(next); save(KEYS.ladder, next).catch(() => {}); };

  const add = (t: string, d: Difficulty) => { update(addChallenge(list, t, d, randomId())); setText(""); };
  const toggle = (c: Challenge) => {
    update(toggleDone(list, c.id, new Date().toISOString()));
    setCelebrate(c.doneAt ? null : `Tu l'as fait : « ${c.text} ». Remarque ce que ça t'a fait.`);
  };

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <TextButton label="← Anxiété sociale" onPress={onBack} />
      <Text style={styles.title} accessibilityRole="header">Mon échelle des défis</Text>
      <Text style={styles.small}>Chaque marche compte, même la plus petite. Ta liste reste sur cet appareil, rien n'est envoyé.</Text>
      {celebrate && (
        <FadeIn style={[styles.noticeBubble, { alignSelf: "stretch" }]}>
          <Text style={styles.noticeText} accessibilityRole="alert">{celebrate}</Text>
        </FadeIn>
      )}
      {list.length === 0 && <Text style={styles.body}>Ton échelle est vide. Ajoute un premier petit pas, ou pars d'une idée ci-dessous.</Text>}
      {list.map((c) => (
        <View key={c.id} style={[styles.checkRow, !!c.doneAt && styles.checkRowOn]}>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!c.doneAt }} aria-checked={!!c.doneAt} accessibilityLabel={c.text}
            onPress={() => toggle(c)} style={[styles.checkbox, !!c.doneAt && styles.checkboxOn]}>
            {!!c.doneAt && <Text style={styles.checkMark}>✓</Text>}
          </Pressable>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={styles.body}>{c.text}</Text>
            <Text style={[styles.small, { color: C.accent }]}>{DIFFICULTY_LABEL[c.difficulty]}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Retirer : ${c.text}`} onPress={() => update(removeChallenge(list, c.id))} hitSlop={10}>
            <Text style={styles.small}>✕</Text>
          </Pressable>
        </View>
      ))}
      <Card title="Ajouter une marche">
        <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Ex. : demander un renseignement au guichet"
          placeholderTextColor={C.muted} maxLength={MAX_TEXT} accessibilityLabel="Nouveau défi" onSubmitEditing={() => add(text, difficulty)} />
        <View style={styles.chips} accessibilityRole="radiogroup">
          {([1, 2, 3] as Difficulty[]).map((d) => <Chip key={d} label={DIFFICULTY_LABEL[d]} selected={difficulty === d} onPress={() => setDifficulty(d)} />)}
        </View>
        <PrimaryButton label="Ajouter" disabled={!text.trim()} onPress={() => add(text, difficulty)} />
      </Card>
      <Card title="Des idées pour commencer">
        {SUGGESTIONS.filter((s) => !list.some((c) => c.text === s.text)).map((s) => (
          <Pressable key={s.text} accessibilityRole="button" accessibilityHint="Ajoute ce défi à ton échelle" onPress={() => add(s.text, s.difficulty)}
            style={({ pressed }) => [styles.starter, pressed && styles.pressed]}>
            <Text style={styles.starterText}>+ {s.text} · {DIFFICULTY_LABEL[s.difficulty]}</Text>
          </Pressable>
        ))}
      </Card>
    </ScrollView>
  );
}

const BEFORE_STEPS = [
  { title: "Souffle", text: "Trois respirations lentes : inspire 4 secondes, expire 6. L'expiration longue calme le corps." },
  { title: "Le plus probable", text: "Qu'est-ce qui va le plus probablement se passer ? Pas le pire : le plus probable." },
  { title: "Même si…", text: "Même si je rougis ou que ma voix tremble, je peux continuer. Les autres le remarquent bien moins que je ne le crois." },
  { title: "Ta première phrase", text: "Prépare juste ta première phrase. Le reste viendra. Dis-la une fois à voix basse." },
  { title: "Vas-y", text: "Tu n'as pas besoin d'être parfait·e, seulement d'être là. Après, reviens faire le point si tu veux." },
];

function BeforeKit({ onBack, onBreathe }: { onBack: () => void; onBreathe: () => void }) {
  const { styles, C } = useTheme();
  const [step, setStep] = useState(0);
  const s = BEFORE_STEPS[step];
  const last = step === BEFORE_STEPS.length - 1;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <TextButton label="← Anxiété sociale" onPress={onBack} />
      <Text style={styles.eyebrow}>Avant · 2 minutes · sans internet</Text>
      <Text style={styles.title} accessibilityRole="header">Juste avant d'y aller</Text>
      <FadeIn key={step} style={[styles.card, { minHeight: 180 }]}>
        <View accessibilityLiveRegion="polite" style={{ gap: 10 }}>
          <Text style={[styles.small, { color: C.accent }]}>Étape {step + 1} sur {BEFORE_STEPS.length}</Text>
          <Text style={styles.cardTitle}>{s.title}</Text>
          <Text style={styles.body}>{s.text}</Text>
        </View>
      </FadeIn>
      {step === 0 && <TextButton label="Ouvrir l'exercice de respiration" onPress={onBreathe} />}
      <PrimaryButton label={last ? "C'est parti" : "Suivant"} onPress={() => (last ? onBack() : setStep(step + 1))} />
      {step > 0 && <SecondaryButton label="Précédent" onPress={() => setStep(step - 1)} />}
    </ScrollView>
  );
}

// Affiché seulement : jamais envoyé (l'envoi part de chat.turns).
const AFTER_INTRO = { role: "assistant" as const, content: "Raconte-moi ce moment comme il te vient : ce qui s'est passé, et ce que tu te dis depuis. On va démêler les faits de ce que l'anxiété ajoute." };

function AfterEvent({ country, minor, onBreathe, onBack }: Props & { onBack: () => void }) {
  const { styles } = useTheme();
  const chat = useModeChat({ kind: "post_event" }, country, minor);
  const top = (
    <View style={styles.chatTools}>
      <TextButton label="← Anxiété sociale" onPress={onBack} />
      {chat.turns.length > 0 && <TextButton label="Effacer" onPress={chat.reset} disabled={chat.sending} />}
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <ConversationView
        turns={[AFTER_INTRO, ...chat.turns]}
        sending={chat.sending} crisis={chat.crisis} exited={chat.exited} country={country} onBreathe={onBreathe}
        onSend={(text) => chat.send({ role: "user", content: text }, { base: chat.turns })}
        placeholder="Ce qui s'est passé…" speaker="PsyGPT" top={top}
      />
    </View>
  );
}
