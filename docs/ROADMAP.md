# Roadmap — ce qui marche, ce qui reste à brancher

## Étape 1 — Harness (fait, gratuit)
- [x] `CLAUDE.md` : mémoire, règles, mode proactif
- [x] 4 agents : researcher, prompt-writer, reviewer, evaluator
- [x] 4 skills : `/scout`, `/new-prompt`, `/eval-prompt`, `/publish-prompt`
- [x] Guardrails : `.claude/hooks/guard.sh` (push forcé, push sur main, suppression dangereuse, clés secrètes)
- [x] Observabilité locale : `.claude/hooks/log.sh` → `logs/tool-calls.jsonl`
- [x] Modèles : `prompts/_template/`, `evals/_template/`

## Étape 2 — Proactivité (gratuit, à activer)
- [x] Tâche planifiée hebdomadaire : `/scout` chaque lundi, résultat dans le backlog
- [x] Tâche planifiée mensuelle : `/eval-prompt all` pour détecter les prompts cassés par un nouveau modèle
- [ ] Plugins Anthropic : Skill Evals, Agent Trajectory Evals, Agent Guardrails
- [x] Mémoire : LLM Wiki (`wiki/`, skill `karpathy-llm-wiki` dans le repo)
- [x] Essai dans ce cloud : mattpocock/skills (plugin officiel), gstack (Core-10), ruflo-core
- [x] Verdict du banc d'essai (2026-12-15) : ruflo-core désinstallé ; gstack ajouté aux scripts ECC, Default et Safe (sans le pack navigateur : cdn.playwright.dev bloqué)
- [x] Verdict de l'essai (2026-12-30) : rien n'entre dans les scripts ECC, Default et Safe. prompt-master non retenu (aucun usage réel, doublon de `/new-prompt`). unslop et unslop-text réinstallés seulement pour le site et le lancement d'Au propre.
- [x] mattpocock/skills en sommeil : installé mais désactivé. Réactiver : `claude plugin enable mattpocock-skills@claude-plugins-official`

## Étape 3 — Multi-modèles (payant à l'usage)
- [ ] Compte Vercel → AI Gateway → clé API
- [ ] Clé enregistrée dans l'environnement cloud (jamais dans le repo) sous `AI_GATEWAY_API_KEY`
- [ ] Hôte du Gateway autorisé dans le réseau des environnements
- [ ] `/eval-prompt` passe en mode promptfoo (Claude + GPT + Gemini)

## Étape 4 — Publication et vente
- [ ] Supabase : table `prompts` (catalogue)
- [ ] Vercel : page catalogue
- [ ] PostHog : vues, clics, ventes, coûts IA
- [ ] Paiement : Stripe, Lemon Squeezy ou Gumroad
- [ ] Connecteurs à finir dans claude.ai : Gmail, Google Calendar, Google Drive, HyperFrames

## Étape 5 — Équipe
- [ ] Chaque membre ouvre une session cloud sur ce repo : il reçoit le même harness à 100 %
- [ ] Les améliorations du harness passent par une branche + pull request, relue avant fusion
