---
name: write-a-skill
description: Transforme un prompt finalisé et essayé en skill Claude réutilisable (.claude/skills/<nom>/SKILL.md). Étape 8 de la chaîne Pealer. Trigger - "/write-a-skill", "fais-en un skill", "je veux le réutiliser".
---

# Write a Skill : mettre le prompt en bouteille

Si le prompt n'est pas passé par `/essai`, propose de le faire d'abord.

## Étapes
1. Demande (ou déduis) : nom court en kebab-case, quand le skill doit se déclencher, ce qui varie d'une utilisation à l'autre (= les entrées).
2. Crée `.claude/skills/<nom>/SKILL.md` en répartissant le prompt dans le gabarit : les entrées du prompt vont dans « Entrées attendues », son format de sortie dans « Format de sortie », tout le reste (tâche, contexte, contraintes, critères) dans « Instructions ». Les titres du prompt descendent d'un niveau (`#` devient `###`) pour ne pas casser la hiérarchie.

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
4. Fichiers de référence : renvoie aux fichiers existants par leur chemin plutôt que de les copier (par exemple `.claude/skills/personal-voice/voice.md` pour la voix), pour garder une seule source de vérité. Mets dans le dossier du skill uniquement ce qui lui est propre (exemples, templates).
5. Relis le skill avec une demande typique : Claude aurait-il tout ce qu'il faut ? Liste les manques à l'utilisateur et demande s'il faut les combler, au lieu de les combler d'office.
6. Montre le fichier créé. Propose de le committer.
