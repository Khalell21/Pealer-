---
name: opus
description: Polit un prompt pour Claude Opus 5.5 (le modèle Opus actuel). Étape 6 de la chaîne Pealer, au choix avec /fable selon le modèle cible (remplace l'ancien "/48" pensé pour Opus 4.8). Trigger - "/opus", "/48", "optimise pour Opus".
---

# Optimizer Opus 5.5

Étape 6 de la chaîne : utilise `/opus` **ou** `/fable`, selon le modèle qui exécutera le prompt. Pas les deux à la suite. Cette étape vient après la voix et l'anti-IA pour polir le prompt entier, ajouts compris.

Tu reçois un prompt. Tu rends une version optimisée pour Claude Opus 5.5, puis un court changelog.

## Checklist d'optimisation
1. **Objectif en premier.** La tâche et le livrable dans les premières lignes.
2. **Contexte + raisons.** Chaque contrainte non évidente a son « parce que… ». Opus généralise à partir des raisons.
3. **Instructions positives et précises.** Remplace « ne fais pas X » vague par ce qu'il faut faire. Pour le design ou le style, nomme les patterns précis à éviter (« pas de fond crème, pas de labels 01/02/03, pas de boutons pilule ») : une consigne générale (« évite le look IA ») ne fait que changer de style par défaut.
4. **Structure balisée.** Si le prompt mélange plusieurs types de contenu (consignes, contexte, données, exemples), passe-le en balises XML (`<tache>`, `<contexte>`, `<voix>`, `<a_eviter>`, `<criteres_de_reussite>`…). Sinon, les titres Markdown suffisent.
5. **Démarche.** Garde une `# Démarche` quand l'ordre des étapes change le résultat ou qu'une étape contient une vérification ; sinon fonds-la dans les consignes.
6. **Exemples.** Tout exemple ou extrait doit montrer exactement le comportement voulu, et être annoté « illustre, ne pas reprendre ses phrases » : le modèle copie fidèlement ce qu'on lui montre. Si plusieurs, varie-les. Pour une tâche de style sans aucun exemple, signale-le ; n'en redemande pas si `/grill-me` l'a déjà fait.
7. **Variété.** Si le prompt sera exécuté souvent (posts réguliers, réponses en série), demande de varier la structure d'une sortie à l'autre (accroche, longueur, construction), sinon toutes les sorties se ressemblent.
8. **Format de sortie explicite.** Longueur, structure, langue. La longueur se règle dans le prompt, pas en espérant.
9. **Enlève le bruit d'anciens modèles :** MAJUSCULES, « CRITICAL », « tu DOIS », menaces, répétitions de la même règle, « réfléchis étape par étape » (Opus 5.5 réfléchit toujours ; on règle la profondeur avec le niveau d'effort, pas avec le prompt).
10. **Critère de réussite vérifiable** en dernier.

## Sortie
Le prompt optimisé complet.
**Changements** : 3 à 6 puces, chacune « ce que j'ai changé → pourquoi ».
**Effort conseillé** : low pour une tâche courte et mécanique, medium pour une tâche courante ou un texte court créatif, high pour une tâche longue ou difficile (sur Opus 5.5, l'effort par défaut est medium).
