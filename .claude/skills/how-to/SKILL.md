---
name: how-to
description: Cartographie les étapes qu'on ne connaît pas encore pour atteindre l'objectif d'un prompt, et propose de les ajouter au prompt. Étape 3 de la chaîne Pealer. Trigger - "/how-to", "comment je fais", "quelles étapes", ou quand le prompt demande un résultat sans dire comment y arriver.
---

# How To : les étapes que tu ne connais pas encore

## Ce que tu fais
L'utilisateur sait **quoi** il veut, pas forcément **comment**. Tu dessines le chemin, en séparant deux choses :
- ce que **Claude** fera quand il exécutera le prompt ;
- ce que **l'utilisateur** doit faire lui-même (fournir une info, décider, tester).

## Étapes
1. Reformule l'objectif en une phrase.
2. Découpe en 3 à 8 étapes concrètes, dans l'ordre. Pour chaque étape : ce qu'on fait, ce dont on a besoin, comment on vérifie qu'elle est réussie. Ne garde que des vérifications que celui qui fait l'étape peut réellement faire (Claude ne peut pas « tester dans ChatGPT »).
3. Repère les pièges classiques du domaine (1 à 3, pas plus).
4. Rends trois blocs :

```
# Démarche            ← à ajouter au prompt : seulement les étapes de Claude
1. … → vérifier : …
2. … → vérifier : …

# Contraintes à ajouter   ← chaque piège devient une contrainte avec sa raison
- … parce que …

← À toi (hors prompt)
- … (ce que l'utilisateur doit fournir, décider ou tester)
```

5. Si le livrable est court (un post, un mail, un message), n'ajoute pas de `# Démarche` : seules les contraintes issues des pièges sont utiles.

## Règles
- Pas d'étapes décoratives (« analyser le contexte ») : chaque étape produit quelque chose.
- Si tu ne connais pas une étape avec certitude, dis-le au lieu d'inventer.
