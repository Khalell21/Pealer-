# Rapport poids / puissance des outils

> Sources: Pealer- banc d'essai, 2026-12-15
> Raw: [Banc d'essai des outils](../../raw/outils/2026-12-15-banc-essai-outils.md), [Essai des skills vus sur Instagram](../../raw/outils/2026-12-16-skills-instagram.md)
> Updated: 2026-12-16

## Overview

Règle de Pealer- : un outil n'est installé que s'il apporte plus qu'il ne coûte en vitesse, en contexte et en clarté. Sur deux bancs à défauts plantés, tous les outils ont trouvé 6/6 : la différence se joue donc sur le poids et sur ce qu'ils ajoutent au-delà de la détection.

## Ce que le banc a montré

- Sur une tâche simple, le modèle seul fait déjà le travail : les skills de méthode (TDD, relecture gstack) n'ajoutent pas de détection, et le TDD a doublé la durée (22 s contre 45 s).
- Le wiki n'ajoute pas de détection non plus, mais rend la relecture traçable (chaque problème relié à une leçon) et propose des cas de test : c'est un gain de qualité pour un coût faible.
- Un outil dont le moteur ne démarre pas (Ruflo, MCP en échec) est du poids pur, et ses hooks ralentissent chaque commande.

## Skills ajoutés après le banc d'essai

- prompt-master, unslop (design) et unslop-text sont légers : aucun hook, rien ne tourne tant qu'on ne les appelle pas.
- BMAD n'est pas installé : il recouvre le harness et coûte des tokens.
- Leçon pour VoiceKeeper : le scanner unslop-text ne connaît que l'anglais. Sur un texte français plein de tics, il ne trouve que le tiret cadratin. Le français est donc un vrai manque à combler, et l'espace fine insécable doit suivre l'habitude de l'auteur, car elle est correcte en typographie française.
- Le registre sur-corrigé (fautes volontaires, minuscules forcées) est lui-même un tic : VoiceKeeper ne garde que les imperfections réelles de l'auteur, il n'en invente pas.

## Règles à appliquer avant d'installer un outil

1. Le tester sur un banc avec réponses connues, sans et avec l'outil.
2. Mesurer le poids : hooks par commande, skills chargés, serveurs qui démarrent.
3. Garder seulement si le gain est visible, ou si l'outil couvre un besoin que rien d'autre ne couvre.
4. Préférer ce qui vit dans le repo (partagé, versionné) à ce qui vit seulement dans un cloud.
5. Un seul essai ne départage pas des écarts de quelques secondes : refaire le banc sur de vraies tâches.
