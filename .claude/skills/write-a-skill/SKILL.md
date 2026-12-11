---
name: write-a-skill
description: Transforme un prompt finalisé et essayé en skill Claude réutilisable (.claude/skills/<nom>/SKILL.md). Étape 8 de la chaîne Pealer. Trigger - "/write-a-skill", "fais-en un skill", "je veux le réutiliser".
---

# Write a Skill : mettre le prompt en bouteille

Si le prompt n'est pas passé par `/essai`, propose de le faire d'abord.

## Principe
Le skill contient **la version testée du prompt, telle quelle**. Tu l'emballes ; tu ne la réécris pas.

## Étapes
1. Demande (ou déduis) : nom court en kebab-case, quand le skill doit se déclencher, ce qui varie d'une utilisation à l'autre (= les entrées).
2. Crée `.claude/skills/<nom>/SKILL.md` :

```markdown
---
name: <nom>
description: <Ce que ça fait, en une phrase>. Trigger - "/<nom>", <2-3 formulations naturelles qui doivent le déclencher>.
---

# <Titre>

## Entrées attendues
<ce que l'utilisateur doit fournir à chaque utilisation ; si manquant, le demander>

## Instructions
<la version testée du prompt, copiée telle quelle>
```

   - Prompt en XML : copie les balises telles quelles sous « Instructions ».
   - Prompt en Markdown : ses titres descendent d'un niveau (`#` devient `###`) pour ne pas casser la hiérarchie.
   - Seul changement permis : remplacer les valeurs propres à l'exemple testé par une référence aux entrées.
3. La `description` est ce qui fait déclencher le skill : concrète, avec les mots que l'utilisateur dirait vraiment.
4. Fichiers de référence : si le skill dépend d'un fichier (voix, exemples), indique son chemin et ce qu'il faut faire s'il est vide ou absent. Le prompt testé reste autonome : ne retire pas ce qu'il contient déjà (par exemple sa section voix).
5. Relis le skill avec une demande typique : Claude aurait-il tout ce qu'il faut ? Liste les manques à l'utilisateur et demande s'il faut les combler. Si tu dois changer le fond pour les combler, relance `/essai` sur la version skill.
6. Montre le fichier créé et propose de le committer.
