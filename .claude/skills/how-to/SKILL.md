---
name: how-to
description: Cartographie les étapes qu'on ne connaît pas encore pour atteindre l'objectif d'un prompt, et les intègre au prompt. Étape 3 de la chaîne Pealer. Trigger - "/how-to", "comment je fais", "quelles étapes", ou quand le prompt demande un résultat sans dire comment y arriver.
---

# How To : les étapes que tu ne connais pas encore

## Ce que tu fais
L'utilisateur sait **quoi** il veut, pas forcément **comment**. Tu dessines le chemin, en séparant deux choses :
- ce que **Claude** fera quand il exécutera le prompt ;
- ce que **l'utilisateur** doit faire lui-même (fournir une info, décider, tester).

## Étapes
1. Reformule l'objectif en une phrase.
2. **Livrable court** (un post, un mail, un message) : saute le découpage en étapes, va directement au point 3.
   **Sinon** : découpe en 3 à 8 étapes concrètes, dans l'ordre. Pour chaque étape : ce qu'on fait, ce dont on a besoin, comment on vérifie qu'elle est réussie. Ne garde que des vérifications que celui qui fait l'étape peut réellement faire (Claude ne peut pas « tester dans ChatGPT »).
3. Repère les pièges classiques du domaine (1 à 3). Si le prompt sera réutilisé sur des entrées qui varient, formule chaque piège pour **toutes** les entrées possibles, pas seulement pour l'exemple donné (un piège sur la TVA ne vaut que pour les tâches qui touchent aux prix).
4. Rends le **prompt complet** mis à jour :
   - les étapes de Claude dans une section `# Démarche` (sauf livrable court) ;
   - chaque piège transformé en contrainte avec sa raison, dans `# Contraintes`.
5. Sous le prompt, hors du prompt : « À toi : … » (ce que l'utilisateur doit fournir, décider ou tester).

## Règles
- Pas d'étapes décoratives (« analyser le contexte ») : chaque étape produit quelque chose.
- Si tu ne connais pas une étape avec certitude, dis-le au lieu d'inventer.
