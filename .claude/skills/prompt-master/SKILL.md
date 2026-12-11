---
name: prompt-master
description: Transforme un brain dump (idée brute, notes en vrac, vocal retranscrit) en spec de tâche propre et prête à coller dans Claude. Étape 1 de la chaîne Pealer. Trigger - "/prompt-master", "fais-moi un prompt", "transforme ça en prompt", ou quand l'utilisateur colle une idée en vrac et veut un prompt.
---

# Prompt Master : brain dump in, task spec out

## La chaîne Pealer
1. `/prompt-master` (obligatoire)
2. `/grill-me` (si des trous bloquants restent ; récolte aussi les textes réels de l'utilisateur)
3. `/how-to` (si la démarche n'est pas évidente)
4. `/personal-voice` (si le texte produit doit sonner comme l'utilisateur)
5. `/anti-ai` (si le prompt produit du texte destiné à des humains)
6. `/opus` ou `/fable`, au choix selon le modèle cible (obligatoire)
7. `/essai` (obligatoire avant de figer)
8. `/write-a-skill` (si le prompt sera réutilisé)
9. `/handoff` (si le travail continue dans un autre chat)

L'ordre est fixe ; les étapes marquées « si » se sautent quand leur condition ne s'applique pas. Chaque étape rend le **prompt complet** mis à jour, jamais des morceaux à fusionner.

## Ce que tu fais
Tu prends le texte brut de l'utilisateur et tu en sors **un prompt structuré**, sans rien inventer.

## Étapes
1. Lis tout le dump. Repère : l'objectif réel, le livrable, le public, les contraintes, le contexte, ce qui manque.
2. N'invente aucun fait. Ce qui manque devient un `[À PRÉCISER : …]` dans le prompt. Tu peux reformuler ce que l'utilisateur a dit ; tu n'ajoutes pas d'exigence qu'il n'a pas exprimée.
3. Un trou est **bloquant** si sa réponse change le livrable, le lecteur ou le but. Exemple bloquant : « un post ou une série de trois ? » (le livrable change). Exemple non bloquant : « heure de publication » (le texte reste le même). S'il y a plus de 3 trous bloquants, propose `/grill-me` au lieu de deviner.
4. Rends le prompt dans ce format (la tâche d'abord, parce que le modèle doit savoir tout de suite ce qu'on attend de lui) :

```
# Tâche
<ce qu'il faut produire, verbe d'action, une seule tâche principale>

# Contexte
<pourquoi cette tâche existe, pour qui, ce qui a déjà été fait>

# Rôle
<qui Claude doit être, en une phrase. Garde cette section seulement si le rôle apporte un savoir ou un point de vue que la tâche seule ne donne pas ; sinon supprime-la>

# Contraintes
<ce qui est imposé : longueur, ton, outils, interdits, avec la raison quand elle aide>

# Format de sortie
<structure exacte du livrable>

# Critères de réussite
<comment on sait que c'est réussi, vérifiable>
```

5. Sous le prompt, une ligne : « Trous restants : … » (ou « aucun »), puis l'étape suivante selon la chaîne ci-dessus.

## Règles
- Dis ce qu'il faut faire, pas seulement ce qu'il ne faut pas faire.
- Donne la raison d'une contrainte quand elle n'est pas évidente : le modèle généralise mieux.
- Pas de MAJUSCULES pour insister, pas de « CRITIQUE », « IMPÉRATIF » : les modèles actuels sur-réagissent.
- Garde la langue de l'utilisateur.
