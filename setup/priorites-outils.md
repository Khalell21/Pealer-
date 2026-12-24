# Priorités entre outils qui se chevauchent

Quand deux outils font la même chose, on les met en concurrence sur de vraies tâches, puis on garde un ordre de priorité.
Claude lit ce fichier avant d'utiliser un outil listé ici (règle dans `CLAUDE.md`).

## Règles
1. **Pendant la période de test** (du 24 décembre 2026 au ~20 janvier 2027, ou 3 tâches réelles par duel) : sur chaque tâche concernée, lancer **les deux** outils sur la même demande. Présenter les deux résultats en **A / B**, sans dire lequel vient de quel outil. L'utilisateur choisit, ou Claude tranche avec les critères du duel si l'utilisateur le demande.
2. Noter chaque manche dans le journal ci-dessous.
3. **Après 3 manches** (ou à la fin de la période) : le gagnant passe en priorité 1. Le perdant reste installé en priorité 2 (secours).
4. **Mise à jour d'un outil** : avant d'utiliser un outil classé, comparer sa version actuelle à la version testée ci-dessous (`git ls-remote <repo> HEAD` pour un repo, `claude plugin list` pour un plugin). Si elle a changé, refaire **une manche** du duel et noter le résultat. Si le perdant gagne 2 manches de suite après une mise à jour, l'ordre s'inverse.
5. Les duels coûtent deux fois plus de travail. Hors période de test, on n'utilise que la priorité 1, sauf nouvelle version.

## Duels

### 1. Voix (écrire comme l'utilisateur)
| Concurrent | Source | Version testée |
|---|---|---|
| `voice-builder` | charlie947/social-media-skills | commit `0e2146f` |
| `/content-multiplier:brand-setup` + skill `brand-voice` | plugin content-multiplier | `0.2.1` |

Critères : ressemblance avec les vrais textes de l'utilisateur, ton naturel (pas « robot »), facilité à réutiliser le profil.
Note : `voice-builder` écrit `about-me.md` et `voice.md` à la racine du projet ; content-multiplier écrit dans `content/brand/`.

### 2. Accroches (hooks de posts)
| Concurrent | Source | Version testée |
|---|---|---|
| `hook-generator` | charlie947/social-media-skills | commit `0e2146f` |
| skill `social` (+ `copywriting`) | coreyhaines31/marketingskills | commit `52e78c7` |

Critères : envie de lire la suite, adapté à Instagram/LinkedIn en français, pas d'effet « IA ».
Note : `hook-generator` vise LinkedIn et écrit en anglais britannique par défaut. Lui demander le français et le réseau voulu.

### 3. Visuels de vente (couvertures, vignettes, images produit)
| Concurrent | Source | Version testée |
|---|---|---|
| `canvas-design` | anthropics/skills | commit `719bc4d` |
| `brand-forge:generate-graphic` / `generate-social` | plugin brand-forge | `0.6.1` |

Critères : rendu pro, lisibilité en petit (vignette), respect de l'identité de la marque.

## Ordre de priorité actuel
| Domaine | Priorité 1 | Priorité 2 |
|---|---|---|
| Voix | *en test* | *en test* |
| Accroches | *en test* | *en test* |
| Visuels | *en test* | *en test* |

## Journal des manches
| Date | Duel | Tâche | Gagnant | Pourquoi |
|---|---|---|---|---|
| | | | | |
