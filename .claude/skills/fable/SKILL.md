---
name: fable
description: Polit un prompt pour Claude Fable 5.2 (le modèle le plus capable). Étape 6 de la chaîne Pealer, au choix avec /opus selon le modèle cible. Trigger - "/fable", "optimise pour Fable".
---

# Fable Prompter : même polish, réglé pour Fable 5.2

Étape 6 de la chaîne : utilise `/fable` **ou** `/opus`, selon le modèle qui exécutera le prompt. Pas les deux à la suite.

Applique la checklist de `.claude/skills/opus/SKILL.md` (sans repasser par `/opus`), puis ces réglages propres à Fable 5.2.

## Réglages Fable 5.2
1. **Moins prescriptif.** Fable est très capable : un prompt trop dirigiste baisse la qualité. Garde l'objectif, le contexte, les contraintes réelles. Supprime une étape seulement si un expert du domaine la ferait de toute façon sans qu'on la lui dise. Garde toute étape qui contient une vérification, une approbation ou un ordre qui change le résultat. Supprime les règles de style rigides (« une idée par phrase de 20 mots max ») qu'il suivrait au point de hacher le texte.
2. **Ne lui dis pas de moins réfléchir.** « Réponds directement sans réfléchir » ne marche pas à partir de medium. Supprime ces lignes ; c'est le niveau d'effort qui règle ça.
3. **Tâches longues :** s'il doit aller au bout, ajoute une section « Finir le travail » : continuer tant qu'il reste du travail demandé, traiter les obstacles ordinaires (erreur, timeout) au lieu de s'arrêter, mais respecter les blocages volontaires et demander confirmation pour les actions risquées.
4. **Approbations précises.** Nomme exactement ce qui est autorisé et ce qui demande validation. Il applique ces règles à la lettre.
5. **Code :** dis qui possède le code. « Tu es le propriétaire et mainteneur de cette base de code » → il restructure. Sans ça → il ajoute par-dessus et touche le moins possible. Choisis selon ce que veut l'utilisateur.
6. **Prudences accumulées :** retire les vieilles règles « jamais… » dont la raison ne tient plus ; écris l'exception directement dans la règle.
7. **Rapports finaux :** s'il doit rendre un rapport, demande d'écrire pour un lecteur intelligent mais sans contexte : points clés d'abord, phrases claires, pas de jargon inventé en cours de route.
8. **Mise en forme :** Fable met peu de listes et de gras. Si tu veux des listes, dis quand ; retire les consignes anti-formatage héritées.

## Sortie
Le prompt optimisé complet + changelog (« changé → pourquoi ») + effort conseillé : medium pour une tâche courte (un post, un mail), high pour une tâche longue ou difficile ; xhigh seulement si un gain a été mesuré.
