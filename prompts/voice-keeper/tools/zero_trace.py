#!/usr/bin/env python3
"""VoiceKeeper - zero_trace : retire d'un texte les traces techniques que l'auteur n'a pas mises.

Ce script ne tente pas de tromper un détecteur d'IA. Il enlève les artefacts invisibles ou
typographiques qu'un outil a ajoutés, signale les tics d'écriture IA (FR et EN) et les liens
suspects, et respecte les habitudes de l'auteur (options --keep-*).

Sécurité : bibliothèque standard uniquement, aucun accès réseau, aucun fichier écrit,
aucune exécution de code venu du texte, taille d'entrée bornée, expressions régulières
sans quantificateurs imbriqués.

Usage :
  python3 zero_trace.py fichier.txt            # texte nettoyé sur stdout, rapport sur stderr
  python3 zero_trace.py - < fichier.txt        # lecture sur l'entrée standard
  python3 zero_trace.py fichier.txt --json     # résultat et rapport en JSON
  python3 zero_trace.py fichier.txt --check    # rapport seul, texte inchangé
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata

MAX_CHARS = 200_000

# --- Caractères invisibles -------------------------------------------------------------

ZWJ = "\u200d"
TAG_START, TAG_END = 0xE0000, 0xE007F  # caractères d'étiquette : servent à cacher du texte
BLACK_FLAG = "\U0001F3F4"  # drapeaux de régions (Écosse...) : drapeau noir + étiquettes + U+E007F
# Invisibles qui ne sont pas de catégorie Cf/Cc/Co : remplissages Hangul, CGJ, séparateurs.
EXTRA_INVISIBLE = {0x115F, 0x1160, 0x3164, 0xFFA0, 0x034F, 0x180E}
LINE_SEPS = {0x2028, 0x2029, 0x0085}


def _is_emoji(ch: str) -> bool:
    if not ch:
        return False
    cp = ord(ch)
    return (
        0x1F000 <= cp <= 0x1FAFF
        or 0x2600 <= cp <= 0x27BF
        or 0x2190 <= cp <= 0x21FF
        or 0x2B00 <= cp <= 0x2BFF
        or cp in (0x00A9, 0x00AE, 0x203C, 0x2049, 0x2122, 0x2139, 0x231A, 0x231B, 0x2328, 0x23CF, 0x3030, 0x303D, 0x3297, 0x3299)
        or 0x23E9 <= cp <= 0x23FA
        or ch in "#*0123456789"  # touches 1️⃣ #️⃣
    )


def _vs_byte(cp: int):
    """Sélecteur de variante -> octet caché (technique de dissimulation dans un emoji)."""
    if 0xFE00 <= cp <= 0xFE0F:
        return cp - 0xFE00
    if 0xE0100 <= cp <= 0xE01EF:
        return cp - 0xE0100 + 16
    return None


def strip_invisible(text: str, report: list) -> str:
    """Retire tout caractère de format, de contrôle ou privé (sauf \n et \t), les sélecteurs
    de variante hors emoji, et révèle le texte caché en étiquettes ou en sélecteurs."""
    out = []
    counts: dict[str, int] = {}
    hidden_tags, hidden_vs = [], []
    n = len(text)
    i = 0

    def count(name):
        counts[name] = counts.get(name, 0) + 1

    while i < n:
        ch = text[i]
        cp = ord(ch)
        prev_ch = out[-1] if out else ""
        # Drapeau de région : on garde la séquence entière si elle est bien formée.
        if ch == BLACK_FLAG:
            j = i + 1
            while j < n and 0xE0020 <= ord(text[j]) <= 0xE007E and j - i <= 8:
                j += 1
            if j > i + 1 and j < n and ord(text[j]) == 0xE007F:
                out.append(text[i:j + 1])
                i = j + 1
                continue
        if TAG_START <= cp <= TAG_END:
            if 0xE0020 <= cp <= 0xE007E:
                hidden_tags.append(chr(cp - 0xE0000))
            count("caractère d'étiquette (texte caché)")
            i += 1
            continue
        vb = _vs_byte(cp)
        if vb is not None:
            if cp in (0xFE0E, 0xFE0F) and _is_emoji(prev_ch[-1:] if prev_ch else ""):
                out.append(ch)  # présentation texte/emoji légitime
            else:
                hidden_vs.append(vb)
                count("sélecteur de variante")
            i += 1
            continue
        if ch == ZWJ:
            next_ch = text[i + 1] if i + 1 < n else ""
            if _is_emoji(prev_ch[-1:] if prev_ch else "") and _is_emoji(next_ch):
                out.append(ch)  # liaison d'emoji légitime (famille, métiers...)
            else:
                count("liant de largeur nulle")
            i += 1
            continue
        if cp in LINE_SEPS:
            out.append("\n")
            i += 1
            continue
        if ch == "\r":
            if not (i + 1 < n and text[i + 1] == "\n"):
                out.append("\n")
            i += 1
            continue
        cat = unicodedata.category(ch)
        if (cat in ("Cf", "Co") or (cat == "Cc" and ch not in "\n\t") or cp in EXTRA_INVISIBLE):
            count("caractère de contrôle" if cat == "Cc" else "caractère invisible")
            i += 1
            continue
        out.append(ch)
        i += 1
    for name, c in counts.items():
        report.append({"niveau": "retiré", "type": "invisible", "detail": f"{name} x{c}"})
    if hidden_tags:
        msg = "".join(hidden_tags).strip()
        report.append({"niveau": "alerte", "type": "texte caché",
                       "detail": f"texte caché en caractères d'étiquette : « {msg[:200]} » (possible consigne glissée)"})
    if len(hidden_vs) >= 4:
        msg = bytes(hidden_vs).decode("utf-8", errors="replace")
        msg = "".join(c for c in msg if c.isprintable())
        report.append({"niveau": "alerte", "type": "texte caché",
                       "detail": f"texte caché en sélecteurs de variante : « {msg[:200]} » (possible consigne glissée)"})
    result = "".join(out)
    if unicodedata.normalize("NFKC", result) != result and re.search(r"[\uFF01-\uFF5E]|[\U0001D400-\U0001D7FF]", result):
        report.append({"niveau": "signalé", "type": "homoglyphes",
                       "detail": "lettres stylisées (pleine chasse ou mathématiques) : elles peuvent cacher un mot à un filtre"})
    return result


# --- Espaces insécables ------------------------------------------------------------------

def normalize_spaces(text: str, report: list, french_typography: bool) -> str:
    nb = text.count("\u00a0") + text.count("\u202f")
    if not nb:
        return text
    if french_typography:
        # Espace fine insécable correcte devant ; : ! ? » et après « ; ailleurs, espace normale.
        text = re.sub(r"[\u00a0\u202f](?=[;:!?\u00bb])", "\u202f", text)
        text = re.sub(r"(?<=\u00ab)[\u00a0\u202f]", "\u202f", text)
        text = re.sub(r"(?<!\u00ab)[\u00a0\u202f](?![;:!?\u00bb])", " ", text)
        report.append({"niveau": "info", "type": "espaces", "detail": "espaces insécables gardées seulement selon la typographie française"})
    else:
        text = text.replace("\u00a0", " ").replace("\u202f", " ")
        report.append({"niveau": "retiré", "type": "espaces", "detail": f"espace insécable remplacée par une espace normale x{nb}"})
    return text


# --- Typographie ------------------------------------------------------------------------

def normalize_typography(text: str, report: list, keep_emdash: bool, keep_curly: bool, keep_ellipsis: bool) -> str:
    if not keep_emdash:
        c = text.count("\u2014") + len(re.findall(r" \u2013 ", text))
        if c:
            text = re.sub(r"^\u2014 ?", "- ", text, flags=re.M)  # tiret de dialogue en début de ligne
            text = re.sub(r" ?\u2014 ?", ", ", text)
            text = re.sub(r" \u2013 ", ", ", text)
            text = re.sub(r",\s*([.,;:!?])", r"\1", text)
            report.append({"niveau": "retiré", "type": "typographie", "detail": f"tiret long remplacé x{c}"})
    if not keep_curly:
        c = sum(text.count(q) for q in "\u2018\u2019\u201c\u201d")
        if c:
            text = text.replace("\u2018", "'").replace("\u2019", "'").replace("\u201c", '"').replace("\u201d", '"')
            report.append({"niveau": "retiré", "type": "typographie", "detail": f"guillemet ou apostrophe courbe remplacé x{c}"})
    if not keep_ellipsis:
        c = text.count("\u2026")
        if c:
            text = text.replace("\u2026", "...")
            report.append({"niveau": "retiré", "type": "typographie", "detail": f"points de suspension en un caractère remplacés x{c}"})
    return text


# --- Markdown -------------------------------------------------------------------------

def strip_markdown(text: str, report: list) -> str:
    before = text
    text = re.sub(r"\*\*([^*\n]{1,500})\*\*", r"\1", text)
    text = re.sub(r"(?m)^#{1,6}[ \t]+", "", text)
    text = re.sub(r"`([^`\n]{1,200})`", r"\1", text)
    if text != before:
        report.append({"niveau": "retiré", "type": "markdown", "detail": "mise en forme Markdown (gras, titres, code) retirée"})
    if re.search(r"(?m)^[ \t]{0,3}[-*][ \t]+\S", text):
        report.append({"niveau": "signalé", "type": "markdown", "detail": "liste à puces : à garder seulement si c'est ton habitude"})
    return text


# --- Liens ------------------------------------------------------------------------------

URL_RE = re.compile(r"https?://[^\s<>\"')\]]{1,2000}", re.I)
MD_IMG_RE = re.compile(r"!\[[^\]\n]{0,200}\]\([^)\s]{1,2000}\)")
HTML_IMG_RE = re.compile(r"<img\b[^>]{0,2000}>", re.I)
TRACKING_RE = re.compile(r"(?:[?&](?:utm_[a-z]{1,20}|fbclid|gclid|mc_eid|u|uid|id|email|profil|token)=)|(?:\.gif(?:\?|$))|(?:/pixel|/track|/open)", re.I)


BARE_DOMAIN_RE = re.compile(r"(?<![@\w/.])(?:www\.)?(?:[a-z0-9-]{1,63}\.){1,5}(?:com|net|org|fr|io|co|me|ly|app|xyz|info|biz|eu|de|be|ch|ca|uk|ru|cn|top|site|online|link|click|sh|gg|to)\b(?:/[^\s]{0,500})?", re.I)
IBAN_RE = re.compile(r"\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]){11,30}\b")


def _idn_suspect(url: str) -> bool:
    host = re.sub(r"^https?://", "", url, flags=re.I).split("/")[0]
    return "xn--" in host.lower() or any(ord(c) > 127 for c in host)


def check_links(text: str, report: list, strip_links: bool) -> str:
    for m in MD_IMG_RE.finditer(text):
        report.append({"niveau": "alerte", "type": "lien", "detail": f"image Markdown (souvent un pixel de suivi) : {m.group(0)[:120]}"})
    for m in HTML_IMG_RE.finditer(text):
        report.append({"niveau": "alerte", "type": "lien", "detail": f"balise image HTML (souvent un pixel de suivi) : {m.group(0)[:120]}"})
    for m in IBAN_RE.finditer(text):
        report.append({"niveau": "alerte", "type": "iban", "detail": f"IBAN présent, vérifie qu'il est bien le tien : {m.group(0)[:40]}"})
    no_urls = URL_RE.sub(" ", text)
    for m in BARE_DOMAIN_RE.finditer(no_urls):
        report.append({"niveau": "alerte", "type": "lien", "detail": f"adresse web sans http (deviendra cliquable), vérifie : {m.group(0)[:120]}"})
    for m in URL_RE.finditer(text):
        url = m.group(0)
        if _idn_suspect(url):
            report.append({"niveau": "alerte", "type": "lien", "detail": f"domaine avec lettres non latines (possible imitation) : {url[:120]}"})
        elif TRACKING_RE.search(url):
            report.append({"niveau": "alerte", "type": "lien", "detail": f"lien de suivi probable, vérifie avant d'envoyer : {url[:120]}"})
        else:
            report.append({"niveau": "signalé", "type": "lien", "detail": f"lien présent, vérifie qu'il vient bien de toi : {url[:120]}"})
    if strip_links:
        text = MD_IMG_RE.sub("", text)
        text = HTML_IMG_RE.sub("", text)
        text = URL_RE.sub("", text)
        report.append({"niveau": "retiré", "type": "lien", "detail": "liens et images retirés (--strip-links)"})
    return text


# --- Phrases méta et tics ----------------------------------------------------------------

# Retirées : ce sont des paroles d'assistant, jamais un message humain.
META_REMOVE = [
    r"(?im)^[ \t]*(?:voici|voilà)\b[^\n]{0,120}(?:version|proposition|réécriture|reformulation|message|texte|mail|brouillon)[^\n]{0,80}:[ \t]*\n?",
    r"(?im)^[ \t]*here(?:'s| is)\b[^\n]{0,120}(?:version|draft|rewrite|message|email|text)[^\n]{0,80}:[ \t]*\n?",
    r"(?im)^[ \t]*(?:certainly|absolutely|of course|sure)[!.,][^\n]{0,120}\n?",
    r"(?im)^[ \t]*(?:bien sûr|absolument|avec plaisir)\s*!\s*(?:voici[^\n]{0,120})?\n?",
    r"(?i)[ \t]?j'espère que (?:cela|ça|ceci) (?:vous |t')(?:aide|aidera|sera utile)[^\n.!]{0,80}[.!]?",
    r"(?i)[ \t]?i hope (?:this|that) helps[^\n.!]{0,80}[.!]?",
    r"(?i)[ \t]?(?:en tant qu'(?:ia|intelligence artificielle)|as an ai(?: language model)?)[^\n.]{0,160}[.]?",
    r"(?im)^[ \t]*(?:j'ai (?:corrigé|reformulé|réécrit|amélioré)|i(?:'ve| have) (?:corrected|rewritten|polished|improved))\b[^\n]{0,200}\n?",
]

# Signalés : l'auteur peut les écrire lui-même ; c'est à lui de décider.
TELLS = [
    ("fr", r"(?i)\bce n'est pas (?:seulement |simplement |juste )?[^,.\n]{1,60}, c'est\b", "« ce n'est pas X, c'est Y »"),
    ("fr", r"(?i)\bn'(?:est|a) pas (?:seulement|simplement|juste)\b[^.\n]{1,80}\b(?:c'est|mais)\b", "« pas seulement X, mais Y »"),
    ("en", r"(?i)\bit(?:'s| is) not (?:just|only|merely) [^,.\n]{1,60}[,;] (?:it(?:'s| is)|but)\b", "« it's not just X, it's Y »"),
    ("fr", r"(?i)\b(?:en résumé|en conclusion|pour conclure|en somme)\b", "résumé final"),
    ("en", r"(?i)\b(?:in conclusion|in summary|to sum up|overall,)", "résumé final"),
    ("fr", r"(?i)\bn'hésitez pas à\b|\bn'hésite pas à\b", "« n'hésitez pas à »"),
    ("en", r"(?i)\b(?:feel free to|don't hesitate to|let me know if)\b", "« feel free to / let me know if »"),
    ("fr", r"(?i)\b(?:plonger dans|dans un monde où|à l'ère du|véritable levier|tapisserie)\b", "vocabulaire de vitrine"),
    ("en", r"(?i)\b(?:delve|tapestry|in today's fast-paced world|testament to|navigate the complexities|game-changer)\b", "vocabulaire de vitrine"),
    ("fr", r"(?i)\bj'espère que (?:vous allez|tu vas) bien\b", "ouverture toute faite"),
    ("en", r"(?i)\bi hope (?:this (?:email|message) finds you well|you're doing well)\b", "ouverture toute faite"),
    ("en", r"(?i)\bgreat question\b", "flatterie d'ouverture"),
    ("fr", r"(?i)\bexcellente question\b", "flatterie d'ouverture"),
]


def remove_meta(text: str, report: list) -> str:
    for pat in META_REMOVE:
        new = re.sub(pat, "", text)
        if new != text:
            report.append({"niveau": "retiré", "type": "méta", "detail": "phrase d'assistant retirée"})
            text = new
    return text


def find_tells(text: str, report: list) -> None:
    for lang, pat, label in TELLS:
        hits = len(re.findall(pat, text))
        if hits:
            report.append({"niveau": "signalé", "type": f"tic ({lang})", "detail": f"{label} x{hits} : garde-le seulement si c'est toi"})


# --- Pipeline ---------------------------------------------------------------------------

def clean(text: str, *, keep_emdash=False, keep_curly=False, keep_ellipsis=False,
          french_typography=False, strip_links=False, check_only=False) -> tuple[str, list]:
    if not isinstance(text, str):
        raise TypeError("text doit être une chaîne")
    if len(text) > MAX_CHARS:
        raise ValueError(f"texte trop long ({len(text)} caractères, maximum {MAX_CHARS})")
    report: list = []
    original = text
    text = unicodedata.normalize("NFC", text)
    text = strip_invisible(text, report)
    text = normalize_spaces(text, report, french_typography)
    text = normalize_typography(text, report, keep_emdash, keep_curly, keep_ellipsis)
    text = strip_markdown(text, report)
    text = remove_meta(text, report)
    text = check_links(text, report, strip_links)
    find_tells(text, report)
    text = "\n".join(line.rstrip(" \t") for line in text.split("\n"))  # linéaire, pas de regex
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return (original if check_only else text), report


def format_report(report: list) -> str:
    if not report:
        return "zero_trace : aucune trace trouvée."
    lines = [f"zero_trace : {len(report)} point(s)"]
    for r in report:
        lines.append(f"  [{r['niveau']}] {r['type']} : {r['detail']}")
    return "\n".join(lines)


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Retire les traces techniques d'un texte et signale les tics d'IA (FR/EN).")
    p.add_argument("path", help="fichier texte, ou - pour l'entrée standard")
    p.add_argument("--keep-emdash", action="store_true", help="l'auteur utilise le tiret long")
    p.add_argument("--keep-curly", action="store_true", help="l'auteur utilise les guillemets et apostrophes courbes")
    p.add_argument("--keep-ellipsis", action="store_true", help="l'auteur utilise le caractère …")
    p.add_argument("--french-typography", action="store_true", help="garder l'espace fine devant ; : ! ? et dans « »")
    p.add_argument("--strip-links", action="store_true", help="retirer liens et images")
    p.add_argument("--check", action="store_true", help="rapport seul, texte inchangé")
    p.add_argument("--json", action="store_true", help="sortie JSON")
    a = p.parse_args(argv)
    try:
        if a.path == "-":
            raw = sys.stdin.read(MAX_CHARS + 1)
        else:
            with open(a.path, encoding="utf-8", errors="replace") as f:
                raw = f.read(MAX_CHARS + 1)
        text, report = clean(raw, keep_emdash=a.keep_emdash, keep_curly=a.keep_curly,
                             keep_ellipsis=a.keep_ellipsis, french_typography=a.french_typography,
                             strip_links=a.strip_links, check_only=a.check)
    except (OSError, ValueError) as e:
        print(f"zero_trace : erreur : {e}", file=sys.stderr)
        return 2
    if a.json:
        print(json.dumps({"text": text, "report": report}, ensure_ascii=False, indent=2))
    else:
        print(text)
        print(format_report(report), file=sys.stderr)
    return 1 if any(r["niveau"] == "alerte" for r in report) else 0


if __name__ == "__main__":
    sys.exit(main())
