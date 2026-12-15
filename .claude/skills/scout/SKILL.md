---
name: scout
description: Mode proactif. Cherche dans les tendances récentes des idées de prompts qui répondent à un vrai besoin et les ajoute au backlog. Utiliser pour /scout, « trouve-moi des idées », ou quand une tâche planifiée le demande.
---

# /scout [thème optionnel]

1. Lis `docs/BACKLOG.md` et `docs/CATALOG.md` pour ne pas proposer ce qu'on a déjà.
2. Lance l'agent `researcher` sur le thème (ou, sans thème, sur : IA générative, création de contenu, vente, immobilier, productivité). Demande 5 idées.
3. Garde les 3 meilleures selon : besoin prouvé, peu de concurrence de qualité, faisable en un prompt.
4. Ajoute-les en haut de la section « Idées » de `docs/BACKLOG.md` avec la date, le besoin en une phrase et une source.
5. Ingère les sources retenues dans le wiki (skill `karpathy-llm-wiki`, sujet `tendances`).
6. Note la date du scout dans `docs/BACKLOG.md` (ligne `Dernier scout:`).
7. Présente les 3 idées à l'utilisateur et propose `/new-prompt` sur la meilleure. Ne lance rien sans son oui.
