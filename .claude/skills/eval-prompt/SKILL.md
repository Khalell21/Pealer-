---
name: eval-prompt
description: Teste un prompt avec ses cas de evals/<nom>/cases.yaml et enregistre un résultat PASS ou FAIL daté. Utiliser pour /eval-prompt, « teste ce prompt », ou avant toute publication.
---

# /eval-prompt <nom>  (ou « all » pour tout re-tester)

## Mode actuel : sans clé payante
1. Vérifie que `prompts/<nom>/prompt.md` et `evals/<nom>/cases.yaml` existent.
2. Lance l'agent `evaluator` avec ces deux fichiers.
3. Enregistre son rapport dans `evals/<nom>/results/AAAA-MM-JJ.md` (date du jour), avec le verdict en première ligne : `VERDICT: PASS` ou `VERDICT: FAIL`.
4. Mets à jour `meta.yaml` : `last_eval`, `last_verdict`, `tested_on`.

Limite connue : ici le même modèle écrit et juge. C'est un premier filtre, pas une preuve.

## Mode multi-modèles : quand le Gateway sera branché
Si la variable `AI_GATEWAY_API_KEY` existe dans l'environnement (voir `docs/ROADMAP.md`) :
1. Génère un fichier promptfoo à partir de `cases.yaml` (fournisseurs : un modèle Anthropic, un OpenAI, un Google, via le Gateway).
2. Lance `npx -y promptfoo@latest eval -c <fichier> --no-progress-bar` et enregistre la sortie dans `results/`.
3. Le prompt passe seulement s'il passe sur **chaque** modèle listé dans `meta.yaml > target_models`.

## Pour « all »
Re-teste tous les prompts en `status: ready` ou `published`. Liste ceux qui sont passés en FAIL : c'est une alerte à remonter à l'utilisateur en premier.
