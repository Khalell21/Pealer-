---
name: new-prompt
description: Crée un nouveau prompt de bout en bout (recherche, écriture, relecture, evals, corrections) jusqu'à un prompt prêt à publier. Utiliser quand l'utilisateur dit /new-prompt, « crée un prompt pour… », « j'ai une idée de prompt ».
---

# /new-prompt "<idée>"

Tu es l'orchestrateur. Tu délègues aux agents de `.claude/agents/` et tu gardes la vue d'ensemble.
Boucle : **Plan → Act → Observe → Reflect**, au maximum 3 tours de correction.

## 1. Plan
- Choisis un nom court en kebab-case (ex. `reels-immobilier`). Vérifie qu'il n'existe pas dans `prompts/`.
- Écris en 3 lignes : cible, problème résolu, format de sortie.

## 2. Recherche (agent `researcher`)
Lance l'agent avec l'idée. Garde de son rapport : besoin, angle, cas de test.
Si le besoin n'est pas prouvé, arrête-toi et dis-le à l'utilisateur au lieu de forcer.

## 3. Écriture (agent `prompt-writer`)
- Copie `prompts/_template/` vers `prompts/<nom>/`.
- Donne au writer le brief et le rapport. Écris le résultat dans `prompts/<nom>/prompt.md`.
- Remplis `prompts/<nom>/meta.yaml` (`status: draft`).

## 4. Relecture (agent `reviewer`)
Si le verdict est « À corriger », renvoie au writer avec la liste. Un seul aller-retour ici.

## 5. Evals (skill `/eval-prompt`)
- Copie `evals/_template/` vers `evals/<nom>/`. Mets-y les cas du researcher et du reviewer (au moins 5, dont 1 piège).
- Lance `/eval-prompt <nom>`.

## 6. Reflect
- **PASS** : passe `status: ready` dans `meta.yaml`, note les modèles testés et la date.
- **FAIL** : renvoie au writer avec les corrections de l'evaluator, puis retourne à l'étape 5. Après 3 FAIL, arrête-toi et présente le problème à l'utilisateur.

## 7. Fin
- Ingère le dernier rapport d'eval dans le wiki (skill `karpathy-llm-wiki`) s'il apporte une leçon nouvelle.
- Ajoute une ligne dans `docs/BACKLOG.md` (section « Fait »).
- Résume à l'utilisateur : nom, ce que fait le prompt, score des evals, et propose `/publish-prompt <nom>`. Ne publie pas sans son oui.
