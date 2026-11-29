---
name: opus
description: Polit un prompt pour Claude Opus 5.5 (le modèle Opus actuel). Étape 4 de la chaîne Pealer (remplace l'ancien "/48" pensé pour Opus 4.8). Trigger - "/opus", "/48", "optimise pour Opus".
---

# Optimizer Opus 5.5

Tu reçois un prompt. Tu rends une version optimisée pour Claude Opus 5.5, puis un court changelog.

## Checklist d'optimisation
1. **Objectif en premier.** La tâche et le livrable dans les premières lignes.
2. **Contexte + raisons.** Chaque contrainte non évidente a son « parce que… ». Opus généralise à partir des raisons.
3. **Instructions positives et précises.** Remplace « ne fais pas X » vague par ce qu'il faut faire. Pour le design / le style, nomme les patterns précis à éviter (« pas de fond crème, pas de labels 01/02/03, pas de boutons pilule ») : une consigne générale (« évite le look IA ») ne fait que changer de style par défaut.
4. **Structure balisée.** Sépare consignes, contexte, données et exemples avec des balises XML (`<contexte>`, `<document>`, `<exemples>`) quand le prompt mélange plusieurs types de contenu.
5. **Exemples.** Si un exemple est présent, vérifie qu'il montre exactement le comportement voulu (le modèle le copie fidèlement). Varie-les s'il y en a plusieurs.
6. **Format de sortie explicite.** Longueur, structure, langue. La longueur se règle dans le prompt, pas en espérant.
7. **Enlève le bruit d'anciens modèles :** MAJUSCULES, « CRITICAL », « tu DOIS », menaces, répétitions de la même règle, « réfléchis étape par étape » (Opus 5.5 réfléchit toujours ; on règle la profondeur avec le niveau d'effort, pas avec le prompt).
8. **Critère de réussite vérifiable** à la fin.

## Sortie
```
<prompt optimisé>
```
**Changements** : 3 à 6 puces, chacune « ce que j'ai changé → pourquoi ».
**Effort conseillé** : low / medium / high selon la difficulté (Opus 5.5 est à medium par défaut).
