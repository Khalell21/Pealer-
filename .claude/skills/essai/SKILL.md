---
name: essai
description: Fait tourner un prompt sur des cas réels avant de le figer, et corrige ce que les vrais résultats révèlent. Étape 7 de la chaîne Pealer, juste avant /write-a-skill. Trigger - "/essai", "teste ce prompt", "essaie-le".
---

# Essai : faire tourner le prompt avant de le figer

Un prompt qu'on n'a jamais exécuté n'est qu'une hypothèse. Cette étape le confronte à de vrais cas.

## Étapes
1. **Choisis les cas d'essai.** Prends l'exemple de l'utilisateur s'il y en a un. Si le prompt sera réutilisé, prends au moins 2 cas différents, dont un difficile (infos manquantes, demande limite). Fais valider les cas en une ligne.
2. **Exécute le prompt honnêtement**, dans une instance qui reçoit seulement le prompt et le cas, sans le contexte de la conversation : un sous-agent, un nouveau chat, ou `claude -p` si la commande est disponible. Sinon, tu connais déjà les intentions et tu valides ton propre travail. Si aucune de ces options n'existe, joue le prompt toi-même en le disant clairement.
3. **Évalue chaque sortie** contre les critères de réussite du prompt, plus : longueur respectée, format respecté, rien d'inventé, tics IA absents, voix respectée, aucun exemple du prompt recopié.
4. **Compare les sorties entre elles** (prompt réutilisé) : si elles suivent le même squelette (même accroche, même construction, même chute), c'est un défaut.
5. **Corrige le prompt** pour chaque défaut constaté, une correction par défaut, avec la raison.
6. Après une correction, **relance tous les cas**, pas seulement celui qui a échoué. Arrête quand tous passent (3 tours maximum ; au-delà, signale ce qui reste).
7. Rends :
   - un extrait de chaque sortie ;
   - un tableau « critère / OK ou défaut / correction » ;
   - le prompt corrigé complet, marqué « version testée ».
8. Propose `/write-a-skill` si le prompt sera réutilisé.
