# Banc d essai des outils Pealer-

> Source: docs/BENCHMARK.md (orchestrateur Pealer-, 7 essais par sous-agents)
> Collected: 2026-12-15
> Published: 2026-12-15

# Banc d'essai des outils — 2026-12-15

Principe : rapport poids / puissance. Un outil reste s'il apporte plus qu'il ne coûte (vitesse, contexte, clarté), sinon il part.
Méthode : 2 bancs avec défauts plantés (réponses connues de l'orchestrateur seul), 1 essai par configuration, même modèle. Un seul essai : les écarts de temps de quelques secondes sont du bruit.

## Banc 1 — code basique (`budget.py`, 6 défauts plantés + spécification)

| Essai | Défauts trouvés | Tests cachés (13) | Durée | Outils appelés | Tokens |
|---|---|---|---|---|---|
| Corriger, sans outil | 6/6 | 13/13 | 22 s | 2 | 97 k |
| Corriger, skill TDD (Matt Pocock) | 6/6 | 13/13 | 45 s | 9 | 101 k |
| Relire, sans outil | 6/6 | — | 15 s | 1 | 96 k |
| Relire, gstack `/review` | 6/6 | — | 18 s | 3 | 104 k |
| Relire, agent Ruflo `reviewer` | 6/6 + 2 remarques utiles | — | 8 s | 1 | 95 k |

Notes : la version TDD est 2× plus lente pour le même résultat et a répondu en anglais. gstack a classé les 6 défauts « CRITICAL » sans nuance et n'a pas pu lancer ses propres scripts (ils écrivent hors du dossier).

## Banc 2 — Pealer- (prompt « Coach immobilier », 6 défauts plantés)

| Essai | Défauts trouvés | Durée | Tokens | En plus |
|---|---|---|---|---|
| Relecteur sans wiki | 6/6 | 18 s | 96 k | 11 problèmes listés |
| Relecteur avec wiki | 6/6 | 20 s | 98 k | Chaque problème relié à une leçon du wiki + 3 cas de test proposés |

## Poids mesuré

| Outil | Coût par appel d'outil (hooks) | Contexte chargé à chaque session | État |
|---|---|---|---|
| Garde-fous Pealer- | 30 ms + 10 ms (journal) | ~320 tokens (5 skills) | OK |
| gstack | 52 ms (garde-fou destructif) | ~560 tokens (13 skills) | OK, sans navigateur |
| Matt Pocock | 0 | jusqu'à ~1 670 tokens (38 skills, dont 23 manuels) | OK |
| Ruflo core | ~80 ms avant + ~100 ms après chaque commande, aussi sur fichiers, compaction, fin de tour | ~240 tokens + 4 agents ; serveur MCP 314 outils | **MCP en échec (30 s de délai, 0 outil)** |

## Verdict poids / puissance

| Outil | Verdict | Pourquoi |
|---|---|---|
| LLM Wiki (repo) | **Garder** | Léger (+2 k tokens, +2 s), dans le repo, même détection mais traçable et produit des cas de test. Le gain grandit à chaque prompt. |
| gstack | **Garder, à la demande** | Pas de gain en relecture simple, mais léger ; intérêt réel attendu sur `/office-hours` et `/plan-ceo-review` (non testés ici). |
| Matt Pocock | **Retirer pour l'instant** | 38 skills de poids, TDD 2× plus lent sans gain sur du code simple, dérive en anglais. À reprendre quand on aura du vrai code (site catalogue). |
| Ruflo core | **Retirer** | Moteur MCP en panne (0 puissance), +~180 ms sur chaque commande. Son agent relecteur est bon mais c'est un simple texte : l'idée peut être reprise dans nos agents. |
