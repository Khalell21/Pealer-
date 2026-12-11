---
name: anti-ai
description: Retire les tics d'écriture IA d'un brouillon (texte final ou prompt) pour qu'il sonne humain. Étape 6 de la chaîne Pealer. Trigger - "/anti-ai", "ça fait trop IA", "enlève le style ChatGPT".
---

# Anti-AI : enlever les tics IA

## Repère et corrige
**Vocabulaire** : « plonger dans », « crucial », « essentiel », « incontournable », « véritable », « au cœur de », « dans un monde où », « en constante évolution », « n'hésitez pas », « levier », « booster », « game-changer », « robuste », « fluide », « delve », « tapestry », « landscape ».

**Structures** :
- « Ce n'est pas X, c'est Y » / « Pas seulement X, mais Y ».
- Les triplets systématiques (trois adjectifs, trois exemples).
- Questions rhétoriques en ouverture (« Et si… ? »).
- Conclusions qui résument tout (« En somme… », « En conclusion… »).
- Phrase-chute dramatique d'un mot. Isolée. Comme ça.
- Tirets cadratins (—) partout.
- Emojis en début de puce, gras sur un mot par phrase.
- Prose maniérée : métaphore à la place d'un énoncé direct (« un levier à actionner » au lieu de « un paramètre à changer »).

**Ton** : enthousiasme générique, flatterie (« Excellente question ! »), prudences en cascade, hedging inutile.

## Méthode
1. Liste les tics trouvés (court).
2. **Si c'est un texte final** : réécris. Dis la chose directement, avec des mots simples et concrets. Garde le sens et la longueur à ±10 %.
3. **Si c'est un prompt** : le travail principal est de protéger la sortie. Ajoute à la fin une consigne qui nomme les tics précis à éviter dans ce que Claude produira (nommer des patterns précis marche mieux que « évite le style IA »). Nettoie aussi le texte du prompt lui-même ; la limite de ±10 % s'applique à ce nettoyage, pas à la consigne ajoutée.
4. Le profil `.claude/skills/personal-voice/voice.md` passe avant cette liste : une expression que l'utilisateur emploie vraiment reste, même si elle ressemble à un tic.
