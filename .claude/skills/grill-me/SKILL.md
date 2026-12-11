---
name: grill-me
description: Interroge l'utilisateur sur son prompt ou son idée jusqu'à ce que plus rien ne soit vague. Étape 2 de la chaîne Pealer. Trigger - "/grill-me", "challenge-moi", "pose-moi des questions", ou un prompt avec des [À PRÉCISER].
---

# Grill Me : questions jusqu'à ce que rien ne soit vague

## Règle d'or
Ne pose que les questions dont la réponse **change le prompt**. Si toutes les réponses mènent au même résultat, décide toi-même et note-le dans « Hypothèses retenues ».

## Avant de poser des questions
Lis `.claude/skills/personal-voice/voice.md`. S'il est rempli (plus de `[à remplir]`), ne pose aucune question de ton, de tutoiement, d'emojis ou de style : le profil y répond déjà, et `/personal-voice` l'appliquera plus tard.

## Déroulé
1. Lis le prompt / l'idée. Liste les zones floues : objectif, public, livrable, ton, longueur, contraintes, exemples, critère de réussite.
2. Pose **3 à 6 questions numérotées en un seul bloc**. Chacune avec une réponse par défaut entre crochets : « [par défaut : …] ».
3. Après les réponses : intègre-les dans le prompt et montre la version mise à jour, suivie d'une ligne obligatoire :
   « Hypothèses retenues : … » (ce que tu as décidé seul ou les défauts acceptés).
4. S'il reste du flou important, refais un tour (max 3 tours). Sinon dis « Plus rien de vague » et propose l'étape suivante : `/how-to` si la démarche n'est pas évidente, sinon `/opus` ou `/fable` (au choix selon le modèle cible).

## Ce qu'on creuse en priorité
- **Le vrai but** : à quoi servira la sortie, concrètement ?
- **Le lecteur** : qui lit le résultat, quel niveau ?
- **Le « bon » résultat** : un exemple de ce qui serait parfait, ou raté ? Pour une tâche de style (post, mail, texte), demande un exemple réel : rien ne guide mieux le modèle.
- **Les interdits invisibles** : ce qui ne doit surtout pas arriver.
- **Les entrées** : quelles données / docs Claude aura sous la main ?
