import { useMemo } from "react";
import { Platform, StyleSheet, useColorScheme } from "react-native";

// Deux palettes (clair / sombre, suivies automatiquement depuis le système).
// Contrastes texte vérifiés WCAG AA (≥ 4,5:1) sur le fond et les surfaces.
type Stops = readonly [string, string, ...string[]];
export type Palette = {
  scheme: "light" | "dark"; bg: string; aurora: Stops; surface: string; surfaceStrong: string; ink: string; muted: string;
  line: string; accent: string; onAccent: string; accentSoft: string; userBubble: string; orb: Stops; danger: string;
  onDanger: string; dangerText: string; dangerSoft: string; shadow: string;
};

const light: Palette = {
  scheme: "light",
  bg: "#F6F1EA",
  aurora: ["#F8DFCB", "#F6F1EA", "#E3E3F6", "#D7EDE5"],
  surface: "rgba(255,255,255,0.78)",
  surfaceStrong: "#FFFFFF",
  ink: "#17191F",
  muted: "#565C6B",
  line: "rgba(23,25,31,0.09)",
  accent: "#2E6B61",
  onAccent: "#FFFFFF",
  accentSoft: "#DCEBE5",
  userBubble: "#E7E2F6",
  orb: ["#9FD8C8", "#B9B2F0", "#F6C3A5"],
  danger: "#B4231A",
  onDanger: "#FFFFFF",
  dangerText: "#A11D15",
  dangerSoft: "#FBE8E4",
  shadow: "#3A2E1F",
};

const dark: Palette = {
  scheme: "dark",
  bg: "#0D1014",
  aurora: ["#1C1733", "#0D1014", "#0D1014", "#0C211E"],
  surface: "rgba(255,255,255,0.06)",
  surfaceStrong: "#171B21",
  ink: "#ECEEF2",
  muted: "#A3AAB7",
  line: "rgba(255,255,255,0.10)",
  accent: "#86D3C3",
  onAccent: "#0B1311",
  accentSoft: "rgba(134,211,195,0.14)",
  userBubble: "#28253D",
  orb: ["#3E9C89", "#6E62D8", "#C9805C"],
  danger: "#C42B1C",
  onDanger: "#FFFFFF",
  dangerText: "#FF9A8F",
  dangerSoft: "rgba(255,110,95,0.12)",
  shadow: "#000000",
};


// Polices : Fraunces (titres, chaleureuse) + Inter (texte, très lisible).
export const F = {
  display: "Fraunces_600SemiBold",
  displayLight: "Fraunces_400Regular",
  body: "Inter_400Regular",
  medium: "Inter_500Medium",
  bold: "Inter_600SemiBold",
};

const shadow = (C: Palette, y: number, blur: number, opacity: number) =>
  Platform.select({
    web: { boxShadow: `0 ${y}px ${blur}px rgba(0,0,0,${C.scheme === "dark" ? opacity * 2 : opacity})` } as object,
    default: { shadowColor: C.shadow, shadowOffset: { width: 0, height: y }, shadowRadius: blur / 2, shadowOpacity: opacity * 1.5, elevation: Math.round(y) },
  });

function makeStyles(C: Palette) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: C.bg },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 20, paddingVertical: 12 },
    brandRow: { flexDirection: "row", alignItems: "center", gap: 10 },
    brand: { fontFamily: F.display, fontSize: 22, color: C.ink, letterSpacing: -0.4 },
    headerActions: { flexDirection: "row", alignItems: "center", gap: 8 },
    headerLink: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    headerLinkText: { fontFamily: F.medium, color: C.ink, fontSize: 14 },
    iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    iconButtonText: { fontSize: 19, color: C.ink, fontFamily: F.medium, marginTop: -1 },
    sos: { backgroundColor: C.danger, paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, flexDirection: "row", alignItems: "center", gap: 6, ...shadow(C, 4, 14, 0.12) },
    sosDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.onDanger },
    sosText: { fontFamily: F.bold, color: C.onDanger, fontSize: 14 },

    emergency: { marginHorizontal: 16, marginBottom: 8, backgroundColor: C.dangerSoft, padding: 18, gap: 12, borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    emergencyTitle: { fontFamily: F.display, fontSize: 19, color: C.dangerText },
    emergencyText: { fontFamily: F.body, color: C.ink, fontSize: 15, lineHeight: 22 },
    callButton: { alignSelf: "flex-start", backgroundColor: C.danger, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, flexDirection: "row", gap: 8, alignItems: "center" },
    breatheButton: { alignSelf: "flex-start", backgroundColor: C.surfaceStrong, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    breatheText: { fontFamily: F.bold, color: C.ink, fontSize: 15 },
    overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.bg, zIndex: 10 },
    callButtonText: { fontFamily: F.bold, color: C.onDanger, fontSize: 15 },

    page: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40, gap: 16, maxWidth: 560, width: "100%", alignSelf: "center" },
    hero: { alignItems: "center", gap: 14, paddingTop: 12, paddingBottom: 6 },
    center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 16 },
    eyebrow: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1.6, textTransform: "uppercase", color: C.accent },
    display: { fontFamily: F.display, fontSize: 36, lineHeight: 40, color: C.ink, letterSpacing: -1, textAlign: "center" },
    title: { fontFamily: F.display, fontSize: 30, lineHeight: 35, color: C.ink, letterSpacing: -0.6 },
    lead: { fontFamily: F.body, fontSize: 17, lineHeight: 26, color: C.muted, textAlign: "center" },
    body: { fontFamily: F.body, fontSize: 16, lineHeight: 24, color: C.ink },
    small: { fontFamily: F.body, fontSize: 14, lineHeight: 20, color: C.muted },
    label: { fontFamily: F.bold, fontSize: 15, color: C.ink, marginTop: 4 },
    info: { fontFamily: F.medium, fontSize: 15, lineHeight: 22, color: C.accent },
    error: { fontFamily: F.medium, fontSize: 15, lineHeight: 22, color: C.dangerText },

    card: { backgroundColor: C.surface, borderRadius: 28, padding: 20, gap: 14, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, ...shadow(C, 10, 40, 0.06) },
    cardTitle: { fontFamily: F.display, fontSize: 20, color: C.ink },
    solidCard: { backgroundColor: C.surfaceStrong },
    point: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
    pointIcon: { width: 32, height: 32, borderRadius: 12, backgroundColor: C.accentSoft, alignItems: "center", justifyContent: "center" },
    pointIconText: { fontSize: 13, color: C.accent, fontFamily: F.bold },
    pointText: { flex: 1, fontFamily: F.body, fontSize: 15, lineHeight: 22, color: C.ink },
    row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingVertical: 4 },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: C.line },

    checkRow: { flexDirection: "row", gap: 14, alignItems: "flex-start", padding: 16, borderRadius: 20, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    checkRowOn: { borderColor: C.accent, backgroundColor: C.accentSoft },
    checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, borderColor: C.accent, marginTop: 1, alignItems: "center", justifyContent: "center" },
    checkboxOn: { backgroundColor: C.accent },
    checkMark: { color: C.onAccent, fontFamily: F.bold, fontSize: 14, lineHeight: 16 },

    legal: { flexDirection: "row", gap: 18, flexWrap: "wrap", justifyContent: "center" },
    link: { fontFamily: F.medium, color: C.muted, textDecorationLine: "underline", fontSize: 13 },

    input: { ...(Platform.OS === "web" ? ({ outlineColor: C.accent } as object) : {}), backgroundColor: C.surfaceStrong, borderWidth: 1, borderColor: C.line, borderRadius: 18, paddingHorizontal: 18, paddingVertical: 15, fontSize: 16, fontFamily: F.body, color: C.ink },
    inputFocus: { borderColor: C.accent },
    passwordWrap: { justifyContent: "center" },
    peek: { position: "absolute", right: 8, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
    peekText: { fontFamily: F.medium, color: C.accent, fontSize: 14 },

    primary: { backgroundColor: C.accent, borderRadius: 999, minHeight: 56, paddingHorizontal: 24, alignItems: "center", justifyContent: "center", ...shadow(C, 8, 24, 0.12) },
    primaryText: { fontFamily: F.bold, color: C.onAccent, fontSize: 16 },
    secondary: { borderRadius: 999, minHeight: 54, paddingHorizontal: 24, alignItems: "center", justifyContent: "center", backgroundColor: C.surface, borderWidth: 1, borderColor: C.line },
    secondaryText: { fontFamily: F.bold, color: C.ink, fontSize: 16 },
    textButton: { paddingVertical: 10, paddingHorizontal: 12, alignItems: "center", alignSelf: "center", borderRadius: 999 },
    textButtonText: { fontFamily: F.medium, color: C.accent, fontSize: 15 },
    dangerButton: { borderRadius: 999, minHeight: 54, alignItems: "center", justifyContent: "center", backgroundColor: C.dangerSoft },
    dangerText: { fontFamily: F.bold, color: C.dangerText, fontSize: 16 },
    pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
    disabled: { opacity: 0.4 },

    chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999, borderWidth: 1, borderColor: C.line, backgroundColor: C.surface },
    chipOn: { backgroundColor: C.ink, borderColor: C.ink },
    chipText: { fontFamily: F.medium, color: C.ink, fontSize: 15 },
    chipTextOn: { color: C.bg },

    crisisBanner: { marginHorizontal: 16, marginTop: 4, backgroundColor: C.dangerSoft, padding: 16, gap: 12, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    crisisText: { fontFamily: F.medium, color: C.ink, lineHeight: 22, fontSize: 15 },

    chatContent: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 24, gap: 18, maxWidth: 720, width: "100%", alignSelf: "center" },
    botRow: { flexDirection: "row", gap: 12, alignItems: "flex-start", maxWidth: "100%" },
    botText: { flex: 1, fontFamily: F.body, color: C.ink, fontSize: 17, lineHeight: 27 },
    userBubble: { alignSelf: "flex-end", maxWidth: "82%", backgroundColor: C.userBubble, borderRadius: 24, borderBottomRightRadius: 8, paddingHorizontal: 18, paddingVertical: 12 },
    userText: { fontFamily: F.body, color: C.ink, fontSize: 16, lineHeight: 24 },
    noticeBubble: { alignSelf: "center", maxWidth: "92%", backgroundColor: C.accentSoft, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 10 },
    noticeText: { fontFamily: F.medium, color: C.ink, fontSize: 14, lineHeight: 20, textAlign: "center" },
    typingRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    typing: { fontFamily: F.body, color: C.muted, fontSize: 15 },
    starters: { gap: 10, width: "100%" },
    starter: { paddingHorizontal: 18, paddingVertical: 14, borderRadius: 20, backgroundColor: C.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line },
    starterText: { fontFamily: F.medium, color: C.ink, fontSize: 15 },

    chatTools: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, maxWidth: 720, width: "100%", alignSelf: "center" },
    composerWrap: { paddingHorizontal: 12, paddingTop: 6, maxWidth: 720, width: "100%", alignSelf: "center" },
    composer: { flexDirection: "row", gap: 8, padding: 6, paddingLeft: 18, borderRadius: 30, backgroundColor: C.surfaceStrong, borderWidth: StyleSheet.hairlineWidth, borderColor: C.line, alignItems: "flex-end", ...shadow(C, 12, 40, 0.1) },
    composerInput: { flex: 1, minHeight: 44, maxHeight: 160, paddingVertical: 11, fontSize: 16, lineHeight: 22, fontFamily: F.body, color: C.ink },
    sendButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.accent, alignItems: "center", justifyContent: "center" },
    sendIcon: { color: C.onAccent, fontSize: 20, fontFamily: F.bold, marginTop: -2 },
    disclosure: { fontFamily: F.body, fontSize: 12, color: C.muted, textAlign: "center", paddingTop: 8, paddingBottom: 8, paddingHorizontal: 16 },
  });
}

const cache = { light: { C: light, styles: makeStyles(light) }, dark: { C: dark, styles: makeStyles(dark) } };

/** Couleurs et styles du thème courant (suit le mode clair / sombre du système). */
export function useTheme() {
  const scheme = useColorScheme();
  return useMemo(() => (scheme === "dark" ? cache.dark : cache.light), [scheme]);
}

export type Styles = ReturnType<typeof makeStyles>;
