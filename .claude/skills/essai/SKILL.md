---
name: essai
description: Fait tourner un prompt sur un cas réel avant de le figer, et corrige ce que le vrai résultat révèle. Étape 7 de la chaîne Pealer, juste avant /write-a-skill. Trigger - "/essai", "teste ce prompt", "essaie-le".
---

# Essai : faire tourner le prompt avant de le figer

Un prompt qu'on n'a jamais exécuté n'est qu'une hypothèse. Cette étape le confronte à un vrai cas.

## Étapes
1. **Choisis 1 à 3 cas d'essai.** Prends l'exemple donné par l'utilisateur s'il y en a un. Ajoute si utile un cas difficile (infos manquantes, demande limite). Demande à l'utilisateur de valider les cas en une ligne.
2. **Exécute le prompt honnêtement.** Le mieux : lancer un sous-agent ou un nouveau chat qui reçoit seulement le prompt et le cas, sans le contexte de la conversation (sinon tu connais déjà les intentions et tu valides ton propre travail). Si ce n'est pas possible, joue le prompt toi-même en le disant clairement.
3. **Évalue chaque sortie** contre les critères de réussite du prompt, plus : longueur respectée, format respecté, rien d'inventé, tics IA absents, voix respectée.
4. **Corrige le prompt** pour chaque défaut constaté, une correction par défaut, avec la raison.
5. Rends :
   - les sorties obtenues (ou un extrait si elles sont longues) ;
   - un tableau « critère / OK ou défaut / correction » ;
   - le prompt corrigé.
6. Si une correction est importante, propose de relancer un essai. Sinon, propose `/write-a-skill`.
