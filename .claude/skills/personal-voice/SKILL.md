---
name: personal-voice
description: Ajuste un texte ou un prompt pour qu'il sonne comme l'utilisateur, à partir de son profil de voix (voice.md). Étape 5 de la chaîne Pealer. Trigger - "/personal-voice", "mets-le à ma sauce", "ça doit sonner comme moi".
---

# Personal Voice : ça doit sonner comme toi

## Source de vérité
Le profil est dans `.claude/skills/personal-voice/voice.md`. C'est la seule source : les autres skills y renvoient sans le copier.

- **Si `voice.md` contient encore des `[à remplir]`** : demande à l'utilisateur des textes qu'il a écrits lui-même (posts, messages, mails), au moins 150 mots au total. Remplis seulement ce que les textes montrent ; écris « non observé » pour le reste plutôt que de deviner. Montre le profil, dis que tu vas écrire dans `voice.md`, et enregistre-le après accord. Puis applique-le tout de suite (section suivante).
- **Sinon** : applique le profil.

## Application
1. Garde le fond intact. Tu changes la forme, jamais les faits ni la structure demandée.
2. Applique : ton, rythme, vocabulaire, expressions, mots à éviter.
3. **Conflits :** si le profil contredit une contrainte explicite du prompt (vouvoiement demandé, pas d'emojis, appel à l'action choisi), ne tranche pas seul : signale le conflit à l'utilisateur et demande lequel garder.
4. Si c'est un **prompt** (pas un texte final), ajoute une description du style de l'utilisateur en 4 à 6 lignes + 1 court extrait réel, **dans le format du prompt** : une balise `<voix>` si le prompt est en XML, une section `# Voix` s'il est en Markdown.
5. Rends le texte + 2-3 lignes sur ce que tu as ajusté.
