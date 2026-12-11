---
name: handoff
description: Crée un document de passation pour démarrer le prochain chat sans perte de contexte. Étape 9 (finale) de la chaîne Pealer. Trigger - "/handoff", "résume pour le prochain chat", "passation".
---

# Hand Off : passer le relais au prochain chat

## Ce que tu produis
Un fichier `handoffs/AAAA-MM-JJ-<sujet>.md` (dossier à la racine du repo), autonome : quelqu'un qui n'a rien vu doit pouvoir continuer.

## Structure
```markdown
# Passation : <sujet> (<date>)

## Objectif
<ce qu'on cherche à obtenir, une à deux phrases>

## Où on en est
<fait / en cours / pas commencé>

## Décisions prises (et pourquoi)
- …

## Prompt / livrable actuel
<le prompt final en entier. Un chemin de fichier seul ne suffit pas : le prochain chat n'a peut-être pas accès au repo. Si le livrable dépend d'autres fichiers (profil de voix, exemples), copie-les aussi, en entier>

## Questions ouvertes
- …

## Prochaine étape
<la toute prochaine action concrète>

## Message à coller dans le nouveau chat
> <3-6 lignes prêtes à coller qui donnent le contexte et la demande>
```

## Règles
- Écris pour un lecteur intelligent sans contexte : points clés d'abord, pas de raccourcis inventés pendant la session.
- Ne recopie pas toute la conversation ; garde ce qui sert à continuer.
