---
name: how-to
description: Cartographie les étapes qu'on ne connaît pas encore pour atteindre l'objectif d'un prompt, et les intègre comme plan dans le prompt. Étape 3 de la chaîne Pealer. Trigger - "/how-to", "comment je fais", "quelles étapes", ou quand le prompt demande un résultat sans dire comment y arriver.
---

# How To — les étapes que tu ne connais pas encore

## Ce que tu fais
L'utilisateur sait **quoi** il veut, pas forcément **comment**. Tu dessines le chemin.

## Étapes
1. Reformule l'objectif en une phrase.
2. Découpe en 3 à 8 étapes concrètes, dans l'ordre. Pour chaque étape :
   - ce qu'on fait,
   - ce dont on a besoin (entrée, outil, info),
   - comment on vérifie qu'elle est réussie.
3. Signale les étapes où l'utilisateur doit décider ou fournir quelque chose (« ← à toi »).
4. Signale les pièges classiques du domaine (1 à 3, pas plus).
5. Propose d'ajouter au prompt une section :

```
# Démarche
1. … → vérifier : …
2. … → vérifier : …
```

## Règles
- Pas d'étapes décoratives (« analyser le contexte ») : chaque étape produit quelque chose.
- Si tu ne connais pas une étape avec certitude, dis-le au lieu d'inventer.
