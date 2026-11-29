---
name: prompt-master
description: Transforme un brain dump (idée brute, notes en vrac, vocal retranscrit) en spec de tâche propre et prête à coller dans Claude. Étape 1 de la chaîne Pealer. Trigger - "/prompt-master", "fais-moi un prompt", "transforme ça en prompt", ou quand l'utilisateur colle une idée en vrac et veut un prompt.
---

# Prompt Master — brain dump in, task spec out

## Ce que tu fais
Tu prends le texte brut de l'utilisateur et tu en sors **un prompt structuré**, sans rien inventer.

## Étapes
1. Lis tout le dump. Repère : l'objectif réel, le livrable, le public, les contraintes, le contexte, ce qui manque.
2. N'invente aucun fait. Ce qui manque devient un `[À PRÉCISER : …]` dans le prompt.
3. Si plus de 3 trous bloquants : propose d'enchaîner sur `/grill-me` au lieu de deviner.
4. Rends le prompt dans ce format :

```
# Rôle
<qui Claude doit être, en une phrase, seulement si ça change le résultat>

# Contexte
<pourquoi cette tâche existe, pour qui, ce qui a déjà été fait>

# Tâche
<ce qu'il faut produire, verbe d'action, une seule tâche principale>

# Contraintes
<ce qui est imposé : longueur, ton, outils, interdits — avec la raison quand elle aide>

# Format de sortie
<structure exacte du livrable>

# Critères de réussite
<comment on sait que c'est réussi, vérifiable>
```

5. Sous le prompt, une ligne : « Trous restants : … » (ou « aucun »), et l'étape suivante conseillée (`/grill-me`, `/opus` ou `/fable`).

## Règles
- Dis ce qu'il faut faire, pas seulement ce qu'il ne faut pas faire.
- Donne la raison d'une contrainte quand elle n'est pas évidente : le modèle généralise mieux.
- Pas de MAJUSCULES pour insister, pas de « CRITIQUE », « IMPÉRATIF » : les modèles actuels sur-réagissent.
- Garde la langue de l'utilisateur.
