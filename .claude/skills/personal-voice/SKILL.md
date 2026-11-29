---
name: personal-voice
description: Ajuste un texte ou un prompt pour qu'il sonne comme l'utilisateur, à partir de son profil de voix (voice.md). Étape 6 de la chaîne Pealer. Trigger - "/personal-voice", "mets-le à ma sauce", "ça doit sonner comme moi".
---

# Personal Voice — ça doit sonner comme toi

## Source de vérité
Le profil est dans `voice.md` (à côté de ce fichier). 

- **Si `voice.md` est vide ou contient encore les `[à remplir]`** : demande à l'utilisateur 3 à 5 textes qu'il a écrits lui-même (posts, messages, mails). Analyse-les et remplis `voice.md` (ton, longueur des phrases, tutoiement/vouvoiement, expressions fétiches, mots bannis, ponctuation, emojis, langue/franglais). Montre-lui le profil avant de l'enregistrer.
- **Sinon** : applique le profil.

## Application
1. Garde le fond intact. Tu changes la forme, jamais les faits ni la structure demandée.
2. Applique : ton, rythme, vocabulaire, expressions, mots à éviter.
3. Si c'est un **prompt** (pas un texte final), ajoute une section `# Voix` au prompt qui décrit le style de l'utilisateur en 4 à 6 lignes + 1 court extrait réel, pour que Claude écrive comme lui.
4. Rends le texte + 2-3 lignes sur ce que tu as ajusté.
