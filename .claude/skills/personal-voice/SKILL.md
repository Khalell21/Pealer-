---
name: personal-voice
description: Ajuste un texte ou un prompt pour qu'il sonne comme l'utilisateur, à partir de son profil de voix (voice.md). Étape 4 de la chaîne Pealer. Trigger - "/personal-voice", "mets-le à ma sauce", "ça doit sonner comme moi".
---

# Personal Voice : ça doit sonner comme toi

## Le profil
Le profil de référence est `.claude/skills/personal-voice/voice.md`. Un prompt peut contenir un résumé de ce profil (il doit pouvoir fonctionner seul, collé dans un chat), mais c'est `voice.md` qu'on met à jour.

- **Si `voice.md` contient encore des `[à remplir]`** : utilise les textes réels déjà récoltés par `/grill-me` s'il y en a ; sinon demande-les (au moins 150 mots au total). Remplis seulement ce que les textes montrent ; écris « non observé » pour le reste. Sous 150 mots, continue mais marque le profil « provisoire » en tête du fichier, avec une ligne disant d'ajouter des textes plus tard. Montre le profil, dis que tu vas écrire dans `voice.md`, enregistre après accord, puis applique-le tout de suite.
- **Sinon** : applique le profil.

## Application
1. Garde le fond intact. Tu changes la forme, jamais les faits ni la structure demandée.
2. Applique : ton, rythme, vocabulaire, expressions, mots à éviter.
3. **Conflits :** si le profil contredit une contrainte explicite du prompt (vouvoiement demandé, pas d'emojis, appel à l'action choisi), ne tranche pas seul : signale le conflit à l'utilisateur et demande lequel garder.
4. Si c'est un **prompt**, ajoute une section `# Voix` :
   - le style en 4 à 6 lignes (ton, rythme, tournures typiques décrites, mots à éviter) ;
   - un court extrait réel, choisi **hors du sujet du prompt** (sinon le modèle recopie ses idées et ses formules), présenté ainsi : « Extrait pour illustrer le ton. Ne reprends ni ses phrases ni ses idées. »
5. Rends le prompt complet + 2-3 lignes sur ce que tu as ajusté.
