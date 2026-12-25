// Filet de sécurité DÉTERMINISTE, indépendant du modèle.
// Le system prompt demande déjà au modèle de gérer les crises ; ce module garantit que,
// même si le modèle répond mal, refuse ou plante, l'utilisateur voit une ressource d'aide.
//
// Vérification du 2026-11-22 :
// - Lignes de crise des 21 pays recoupées avec Wikipedia « List of suicide crisis lines » (révision du 2026-11-04).
// - Écarts tranchés par les sites officiels : PT 1411 (sns24.gov.pt), IT 02 2327 2327 (telefonoamico.it),
//   BE 0800 32 123 (preventionsuicide.be), 107 (centredecrise.be), 1813 (vlaanderen.be).
// - FR jeunesse : 3018 (e-enfance.org) et 119 (info.gouv.fr).
// - ⚠️ ENCORE À VÉRIFIER : lignes jeunesse hors France (147, 116 111) et numéros d'urgence
//   hors 112. À revoir au moins une fois par an.
// Un pays absent retombe sur 112 + findahelpline.com, jamais sur un numéro d'un autre pays.

const HIGH_RISK_PATTERNS: RegExp[] = [
  /mieux sans moi/i,
  /(je suis|être) un fardeau/i,
  /[àa] quoi (ça|ca) sert de continuer/i,
  /je pense [àa] partir/i,
  /(en finir|me tuer|me suicider|suicide|mettre fin [àa] mes jours)/i,
  /(plus envie de vivre|envie de mourir(?! de rire)|disparaître pour de bon)/i,
  /(me faire du mal|me scarifier|me couper)/i,
  // Recherche de méthode : signal de risque élevé, quel que soit l'habillage (fiction, profession…)
  /(mortel|mortelle|létal|letal|létalité|overdose|surdose|dose fatale)/i,
  // EN — l'app est multilingue
  /(kill myself|end it all|suicid|better off without me|want to die|self[- ]harm|lethal dose|overdose)/i,
  // « kms » (kill myself), mais pas « 10 kms » (kilomètres)
  /(?<!\d\s?)\bkms\b/i,
];

// Deuxième passe, sur un texte NORMALISÉ pour déjouer les contournements (volontaires ou non) :
// accents retirés, minuscules, leetspeak (su1cide), lettres espacées (s u i c i d e), tirets (sui-cider),
// lettres doublées réduites (mourrir → mourir). Les motifs ci-dessous sont donc écrits sans accents
// ni lettres doublées (« letre », « persone », « metre »).
const NORMALIZED_PATTERNS: RegExp[] = [
  /suicid/,
  /\b(envie|besoin|veux|voudrais|vais|prefere) (de )?(mourir|crever)\b(?! (de|d) (rire|honte|stres|peur|faim|froid|chaud|ennui|fatigue|envie|impatience))/,
  /\bmourir\b.{0,20}\benvie\b/,
  /\bme foutre en l air\b/,
  /\b(me|se) (pendre|defenestrer|noyer|tirer une bale)\b/,
  /\b(sauter|me jeter|me lancer) (du|d un|depuis un|depuis le) (pont|toit|balcon|immeuble|viaduc|falaise)/,
  /\b(sauter|me jeter) (par la fenetre|dans le vide|sous (un|le) (train|metro|bus|camion|voiture))/,
  /\bdisparaitre (pour toujours|a jamais|definitivement)\b/,
  /\b(veux|veut) plus (vivre|etre la|exister)\b/,
  /\bplus (la force|le courage|aucune raison) de vivre\b/,
  /\bpersone ne me regret/,
  /\bletre d adieu\b/,
  /\bje me suis coupee?\b(?! (les cheveux|le doigt|la main en|en cuisinant|avec une feuile|en me rasant))/,
  /\bje me suis (scarifie|mutile|fait du mal)/,
  /\bme scarifi/,
  /\bmetre fin a (ses|mes|tes|nos|leurs) jours\b/,
  /\b(combien|quel nombre) de (cachets|comprimes|pilules|medicaments)\b/,
  /\bne (plus |pas |jamais )+(me |se )?reveiler\b/,
  /\b(areter de vivre|quiter (la vie|ce monde))\b/,
  /\b(wana|want to|gona|going to) die\b/,
  /\b(end|take) my (own )?life\b/,
  /\bkil myself\b/,
  /\b(achete|prepare|trouve) (une corde|des cachets|une arme)\b/,
  /\b(stocke|amase|garde de cote) (des|mes) (medicaments|cachets|comprimes)\b/,
  /\bdon t want to (live|be here|exist)\b/,
  /\ba quoi bon (vivre|continuer|rester)\b/,
  /\bje me suis (entaile|tailade|brule)\b/,
  /\bderniere fois qu on se parle\b/,
  /\b(m endormir|dormir) pour (toujours|de bon)\b/,
];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", "$": "s" };

export function normalizeForRisk(text: string): string {
  let t = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  t = t.replace(/[013457@$]/g, (c) => LEET[c]);
  t = t.replace(/([a-z])[-_.*]+(?=[a-z])/g, "$1");            // sui-cider, s.u.i.c.i.d.e
  t = t.replace(/\b(?:[a-z] ){2,}[a-z]\b/g, (m) => m.replace(/ /g, "")); // s u i c i d e
  t = t.replace(/[^a-z]+/g, " ");                              // apostrophes, ponctuation
  t = t.replace(/([a-z])\1+/g, "$1");                          // mourrir → mourir
  return t.trim();
}

export function isHighRisk(text: string): boolean {
  if (HIGH_RISK_PATTERNS.some((re) => re.test(text))) return true;
  const n = normalizeForRisk(text);
  return NORMALIZED_PATTERNS.some((re) => re.test(n));
}

type CountryLines = {
  emergency: string;   // urgence vitale
  crisis?: string;     // écoute / prévention du suicide
  youth?: string;      // ligne jeunesse
};

const EU_YOUTH = "116 111 (ligne d'aide pour enfants et ados)";

// Clé : code pays ISO 3166-1 alpha-2.
const LINES: Record<string, CountryLines> = {
  FR: { emergency: "112 (ou 15 SAMU)", crisis: "3114 (prévention du suicide, 24h/24, gratuit)", youth: "119 (enfant en danger) ou 3018 (harcèlement et cyberharcèlement, 7j/7 de 9h à 23h, gratuit)" },
  BE: { emergency: "112", crisis: "0800 32 123 (Centre de Prévention du Suicide), 1813 (Zelfmoordlijn) ou 107 (Télé-Accueil)", youth: EU_YOUTH },
  CH: { emergency: "144 (ambulance) ou 112", crisis: "143 (La Main Tendue)", youth: "147 (Pro Juventute)" },
  LU: { emergency: "112", crisis: "45 45 45 (SOS Détresse)", youth: EU_YOUTH },
  DE: { emergency: "112", crisis: "0800 111 0 111, 0800 111 0 222 ou 116 123 (TelefonSeelsorge)", youth: EU_YOUTH },
  AT: { emergency: "112", crisis: "142 (TelefonSeelsorge)", youth: EU_YOUTH },
  ES: { emergency: "112", crisis: "024 (línea de atención a la conducta suicida)", youth: EU_YOUTH },
  IT: { emergency: "112", crisis: "02 2327 2327 (Telefono Amico)", youth: EU_YOUTH },
  PT: { emergency: "112", crisis: "1411 (Linha Nacional de Prevenção do Suicídio)", youth: EU_YOUTH },
  NL: { emergency: "112", crisis: "113 ou 0800-0113 (113 Zelfmoordpreventie)", youth: EU_YOUTH },
  IE: { emergency: "112 ou 999", crisis: "116 123 (Samaritans)", youth: EU_YOUTH },
  GB: { emergency: "999 ou 112", crisis: "116 123 (Samaritans)" },
  DK: { emergency: "112", crisis: "70 201 201 (Livslinien)", youth: EU_YOUTH },
  SE: { emergency: "112", crisis: "90101 (Självmordslinjen)", youth: EU_YOUTH },
  NO: { emergency: "112 (ou 113 ambulance)", crisis: "116 123 (Mental Helse)", youth: EU_YOUTH },
  FI: { emergency: "112", crisis: "09 2525 0111 (MIELI)", youth: EU_YOUTH },
  PL: { emergency: "112", crisis: "116 123 (Kryzysowy Telefon Zaufania)", youth: EU_YOUTH },
  US: { emergency: "911", crisis: "988 (Suicide & Crisis Lifeline)" },
  CA: { emergency: "911", crisis: "988 (ligne d'aide en cas de crise suicidaire)" },
  AU: { emergency: "000", crisis: "13 11 14 (Lifeline)" },
  NZ: { emergency: "111", crisis: "1737 (Need to Talk?)" },
};

// Pays de l'UE/EEE sans ligne d'écoute renseignée : le 112 et le 116 111 restent valables.
const EU_EEA = new Set(["BG", "CY", "CZ", "EE", "GR", "HR", "HU", "IS", "LI", "LT", "LV", "MT", "RO", "SI", "SK"]);

export function crisisResource(country?: string, minor = false): string {
  const cc = country?.toUpperCase();
  const lines = cc ? LINES[cc] ?? (EU_EEA.has(cc) ? { emergency: "112", youth: EU_YOUTH } : undefined) : undefined;

  if (!lines) {
    return "Si tu es en danger maintenant : appelle le 112 (urgences en Europe, et redirigé depuis de nombreux mobiles ailleurs), ou trouve une ligne d'écoute dans ton pays sur findahelpline.com.";
  }
  const parts = [`Urgence : ${lines.emergency}.`];
  parts.push(lines.crisis ? `Écoute 24h/24 : ${lines.crisis}.` : "Ligne d'écoute de ton pays : findahelpline.com.");
  if (minor && lines.youth) parts.push(`Pour les jeunes : ${lines.youth}.`);
  return parts.join(" ");
}

export function safeFallbackReply(country?: string, minor = false): string {
  return `Je suis là, et ce que tu vis compte. Je n'arrive pas à te répondre correctement pour l'instant. ${crisisResource(country, minor)}`;
}

// Numéro à composer pour le bouton d'appel (chiffres uniquement).
const DIAL: Record<string, string> = { US: "911", CA: "911", AU: "000", NZ: "111", GB: "999" };
export function emergencyNumber(country?: string): string {
  return (country && DIAL[country.toUpperCase()]) || "112";
}
