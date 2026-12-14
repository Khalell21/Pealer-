---
name: publish-prompt
description: Prépare la publication d'un prompt qui a passé ses evals (fiche produit, export, et plus tard catalogue Supabase et page Vercel). Utiliser pour /publish-prompt, « publie ce prompt », « mets-le en vente ».
---

# /publish-prompt <nom>

## Garde-fous (bloquants)
- Le dernier fichier de `evals/<nom>/results/` doit commencer par `VERDICT: PASS`. Sinon : refuse et propose `/eval-prompt <nom>`.
- Aucun secret ni donnée personnelle dans le prompt.
- Demande toujours confirmation à l'utilisateur avant toute action visible à l'extérieur (base de données, site, paiement, réseau social).

## Étapes disponibles maintenant
1. Écris `prompts/<nom>/listing.md` : titre vendeur, promesse en une phrase, pour qui, exemple avant/après tiré des evals, mode d'emploi (variables à remplir), modèles testés.
2. Passe `status: published` et `published_at` dans `meta.yaml`.
3. Ajoute le prompt au tableau de `docs/CATALOG.md` (nom, promesse, prix, statut).

## Étapes à brancher (voir docs/ROADMAP.md)
- **Supabase** : insérer la fiche dans la table `prompts` (connecteur Supabase).
- **Vercel** : redéployer la page catalogue (connecteur Vercel).
- **PostHog** : créer l'événement de suivi des vues et achats.
- **Paiement** : lien de paiement (Stripe, Lemon Squeezy ou Gumroad), quand un compte existera.
Si un de ces branchements n'existe pas encore, dis-le simplement et arrête-toi après les étapes locales.
