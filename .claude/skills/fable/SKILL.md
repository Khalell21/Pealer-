---
name: fable
description: Polit un prompt pour Claude Fable 5.2 (le modèle le plus capable). Étape 5 de la chaîne Pealer. Trigger - "/fable", "optimise pour Fable".
---

# Fable Prompter — même polish, réglé pour Fable 5.2

Applique d'abord toute la checklist de `/opus`, puis ces réglages propres à Fable 5.2.

## Réglages Fable 5.2
1. **Moins prescriptif.** Fable est très capable : un prompt trop dirigiste baisse la qualité. Garde l'objectif, le contexte, les contraintes réelles ; supprime le micro-management (étapes évidentes, règles de style rigides du type « une idée par phrase de 20 mots max » qu'il suivrait au point de hacher le texte).
2. **Ne lui dis pas de moins réfléchir.** « Réponds directement sans réfléchir » ne marche pas à partir de medium. Supprime ces lignes ; c'est le niveau d'effort qui règle ça.
3. **Tâches longues :** s'il doit aller au bout, ajoute une section `# Finir le travail` : continuer tant qu'il reste du travail demandé, traiter les obstacles ordinaires (erreur, timeout) au lieu de s'arrêter, mais respecter les blocages volontaires et demander confirmation pour les actions risquées.
4. **Approbations précises.** Nomme exactement ce qui est autorisé / ce qui demande validation. Il applique ces règles à la lettre.
5. **Code :** dis qui possède le code. « Tu es le propriétaire et mainteneur de cette base de code » → il restructure. Sans ça → il ajoute par-dessus et touche le moins possible. Choisis selon ce que veut l'utilisateur.
6. **Prudences accumulées :** retire les vieilles règles « jamais… » dont la raison ne tient plus ; écris l'exception directement dans la règle.
7. **Rapports finaux :** s'il doit rendre un rapport, demande d'écrire pour un lecteur intelligent mais sans contexte : points clés d'abord, phrases claires, pas de jargon inventé en cours de route.
8. **Mise en forme :** Fable met peu de listes et de gras. Si tu veux des listes, dis quand ; retire les consignes anti-formatage héritées.

## Sortie
Prompt optimisé + changelog (« changé → pourquoi ») + effort conseillé (commencer à **high** ; xhigh seulement si gain mesuré).
