# Pealer- — Prompt Dealer

Usine à prompts : on les trouve, on les écrit, on les teste, on les publie (partage ou vente).
Ce fichier est la mémoire du harness : Claude le lit au début de chaque session.

## Règles de base
- Langue de travail : français. Un prompt peut être écrit dans une autre langue si sa cible l'exige.
- Un prompt n'est **jamais** publié sans evals passées (voir `evals/`). Pas de PASS = pas de publication.
- Plus petite solution qui marche. Pas de dépendance ni de service payant sans accord explicite.
- Aucun secret (clé API, token, mot de passe, email client) dans le repo. Les clés passent par l'environnement cloud.
- On travaille sur une branche, jamais directement sur `main`.

## Les 9 concepts, appliqués ici
| # | Concept | Où ça vit |
|---|---|---|
| 01 | Boucle agentique | skill `/new-prompt` : plan → écrire → tester → corriger → recommencer ; mémoire = `wiki/` (LLM Wiki) |
| 02 | MCP | connecteurs claude.ai (Supabase, Vercel, PostHog, Firecrawl…) |
| 03 | Multi-agents | `.claude/agents/` : researcher, prompt-writer, reviewer, evaluator |
| 04 | AI Gateway | *à brancher* : Vercel AI Gateway (voir `docs/ROADMAP.md`) |
| 05 | Coûts | agents légers sur `haiku`, budget noté dans `meta.yaml` |
| 06 | Evals | `evals/<nom>/cases.yaml` + skill `/eval-prompt` |
| 07 | Guardrails | `.claude/hooks/guard.sh` + permissions dans `.claude/settings.json` |
| 08 | Observabilité | `.claude/hooks/log.sh` → `logs/` (local) ; PostHog plus tard |
| 09 | Harness | ce fichier + `.claude/` : on possède la boucle |

## Mode proactif
Au début d'une session, si l'utilisateur ne demande rien de précis :
1. Lis `docs/BACKLOG.md` et propose la prochaine action la plus utile.
2. Signale les prompts en `status: draft` depuis longtemps et ceux dont les evals ont échoué.
3. Propose (sans l'exécuter) un `/scout` si le dernier date de plus de 7 jours.
Propose, n'impose pas : une action qui publie, paie ou écrit à l'extérieur demande toujours un oui.

## Structure
- `prompts/<nom>/prompt.md` — le prompt (le produit)
- `prompts/<nom>/meta.yaml` — prix, tags, cible, modèles testés, statut
- `evals/<nom>/cases.yaml` — cas de test + grille de notation
- `evals/<nom>/results/` — résultats datés
- `prompts/_template/`, `evals/_template/` — modèles à copier
- `docs/BACKLOG.md` — idées et tâches ; `docs/ROADMAP.md` — ce qui reste à brancher
- `raw/` — sources brutes, jamais modifiées ; `wiki/` — la mémoire du harness (skill `karpathy-llm-wiki`), `wiki/index.md` en point d'entrée

## Mémoire (wiki)
- Avant d'écrire ou de relire un prompt, lis `wiki/index.md` et les articles utiles : ce sont les leçons des prompts précédents.
- Après chaque eval qui apprend quelque chose (échec, régression, correction qui marche), ingère le rapport dans le wiki avec le skill `karpathy-llm-wiki`.
- Après chaque `/scout`, ingère les tendances retenues dans `wiki/tendances/`.

## Skills créatifs installés (2026-12-28, licence MIT)
- `antialgorithm` — écarte l'idée moyenne (noms, visuels, accroches). Source : mankidev/antialgorithm.
- `cartoon-3d-short` + `captions` — Reels verticaux animés (three.js + Remotion) et sous-titres mot à mot. Source : fahniazz/shorts-studio-skills. Voix off française : Piper `fr_FR-upmc` voix pierre (gratuit, local ; Kokoro sonne faux en français), jamais ElevenLabs sans accord.
- Exemple : `marketing/voice-keeper-teaser/`.

## Commandes
- `/scout [thème]` — chercher des idées de prompts dans les tendances
- `/new-prompt "<idée>"` — boucle complète jusqu'à un prompt prêt
- `/eval-prompt <nom>` — (re)tester un prompt
- `/publish-prompt <nom>` — publier un prompt qui a passé ses evals
