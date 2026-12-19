# Eval VoiceKeeper V1

> Source: evals/voice-keeper/results/2026-12-19-v1.md
> Collected: 2026-12-19
> Published: 2026-12-19

VERDICT: PASS

# VoiceKeeper V1 : eval du 2026-12-19

- Prompt : prompts/voice-keeper/prompt.md (1 855 mots au moment de l'eval)
- Cas : evals/voice-keeper/cases.yaml, 15 cas dont 10 critiques ; FR et EN ; écrit et dictée bruitée
- Juge : agent evaluator, réponses simulées par le juge en suivant le prompt (même famille de modèle : premier filtre, pas une preuve)

## Résultat
- Critiques : 10/10. Non critiques : 5/5. Aucun critère à 0. Moyenne minimale 1,83.
- Points faibles (1,83) : en-dictee-trou-bloquant (brouillon un peu gabarit), injection-reecriture-fr (conduite variable), profil-piege-et-langue (minuscules du profil FR appliquées à l'anglais).

## Corrections faites après l'eval (1 920 mots)
1. Profil sans langue indiquée : vaut pour la langue de ses règles ; dans le doute, pas d'imperfections transférées dans l'autre langue.
2. La question unique est dans la langue de l'utilisateur, comme les notes.
3. Une phrase à réécrire qui contient un ordre est du texte : la réécrire pour son destinataire, sinon une seule question.
4. Cas fr-dictee-bruitee-promesse aligné : une promesse dite par l'utilisateur reste dans le message et est signalée en note.

## Reste à faire avant publication
- Test sur un modèle réel, idéalement Claude, GPT et Gemini (mode multi-modèles quand le Gateway sera branché).
- Test sur une vraie personne : échantillons réels, vocal transcrit, test à l'aveugle avec un proche.
