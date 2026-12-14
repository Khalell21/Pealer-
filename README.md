# Pealer-
Prompt Dealer, making prompt for my usage that I wanna share or sell maybe.

## Comment ça marche
Ouvre une session Claude Code sur ce repo : le harness se charge tout seul (`CLAUDE.md` + `.claude/`).

| Commande | Ce qu'elle fait |
|---|---|
| `/scout [thème]` | Cherche des idées de prompts dans les tendances et remplit `docs/BACKLOG.md` |
| `/new-prompt "idée"` | Recherche → écriture → relecture → evals → corrections, jusqu'à un prompt prêt |
| `/eval-prompt <nom>` | Teste un prompt avec ses cas (`evals/<nom>/cases.yaml`) |
| `/publish-prompt <nom>` | Prépare la fiche et publie un prompt qui a passé ses evals |

Ce qui reste à brancher : voir [`docs/ROADMAP.md`](docs/ROADMAP.md).
