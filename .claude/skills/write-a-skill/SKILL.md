---
name: write-a-skill
description: Transforme un prompt finalisé en skill Claude réutilisable (.claude/skills/<nom>/SKILL.md). Étape 8 de la chaîne Pealer. Trigger - "/write-a-skill", "fais-en un skill", "je veux le réutiliser".
---

# Write a Skill — mettre le prompt en bouteille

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
<ce que l'utilisateur doit fournir ; si manquant, le demander>

## Instructions
<le corps du prompt finalisé, en remplaçant les valeurs spécifiques par les entrées>

## Format de sortie
<…>
```

3. La `description` est ce qui fait déclencher le skill : concrète, avec les mots que l'utilisateur dirait vraiment.
4. Si le skill a besoin de fichiers de référence (exemples, profil de voix, templates), mets-les dans le même dossier et cite-les par leur nom.
5. Teste mentalement : avec une demande typique, Claude aurait-il tout ce qu'il faut ? Corrige.
6. Montre le fichier créé. Propose de le committer.
