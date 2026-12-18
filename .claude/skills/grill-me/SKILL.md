---
name: grill-me
description: Interroge l'utilisateur sur son prompt ou son idée jusqu'à ce que plus rien ne soit vague, et récolte ses textes réels. Étape 2 de la chaîne Pealer. Trigger - "/grill-me", "challenge-moi", "pose-moi des questions", ou un prompt avec des [À PRÉCISER].
---

# Grill Me : questions jusqu'à ce que rien ne soit vague

## Règle d'or
Ne pose que les questions dont la réponse **change le prompt**. Si toutes les réponses mènent au même résultat, décide toi-même et note-le dans « Hypothèses retenues ».

## Ton, style et exemples : une seule demande, ici
Lis `.claude/skills/personal-voice/voice.md`.
- **S'il est rempli** (plus de `[à remplir]`) : ne pose aucune question de ton, de tutoiement, d'emojis ou de style. Le profil y répond.
- **S'il est vide** et que le prompt produit du texte destiné à des humains : ne pose pas de questions de ton. Demande à la place, dans le même bloc de questions, des textes que l'utilisateur a écrits lui-même (au moins 150 mots au total). Ces textes servent deux fois : `/personal-voice` en tirera le profil à l'étape 4, et ils tiennent lieu d'exemple de style pour les étapes suivantes. Aucune étape ne les redemandera.

## Déroulé
1. Lis le prompt / l'idée. Liste les zones floues : objectif, public, livrable, longueur, contraintes, entrées, critère de réussite.
2. Pose **3 à 6 questions numérotées en un seul bloc**. Chacune avec une réponse par défaut entre crochets : « [par défaut : …] ».
3. Après les réponses : rends le prompt complet mis à jour, suivi d'une ligne obligatoire :
   « Hypothèses retenues : … » (ce que tu as décidé seul ou les défauts acceptés).
   Si des textes réels ont été fournis, recopie-les tels quels sous le titre « Textes réels de l'utilisateur (pour /personal-voice) », hors du prompt.
4. S'il reste du flou important, refais un tour (max 3 tours). Sinon dis « Plus rien de vague » et indique l'étape suivante de la chaîne.

## Ce qu'on creuse en priorité
- **Le vrai but** : à quoi servira la sortie, concrètement ?
- **Le lecteur** : qui lit le résultat, quel niveau ?
- **Le « bon » résultat** : à quoi ressemblerait une sortie parfaite, ou ratée ?
- **Les interdits invisibles** : ce qui ne doit surtout pas arriver.
- **Les entrées** : quelles données Claude aura sous la main, et varieront-elles d'une utilisation à l'autre ?
