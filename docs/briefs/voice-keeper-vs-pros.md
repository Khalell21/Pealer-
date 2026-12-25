# VoiceKeeper face à VoiceStudio et aux pros

Source : `raw/tendances/2026-12-25-voicestudio-et-pros.md`.

## La phrase qui tranche
Les autres gardent ta **voix sonore** (le timbre) ou nettoient ta **dictée**. VoiceKeeper garde ta **manière de dire**, à l'écrit d'abord. Ce qu'on prend chez eux doit servir cette promesse, pas la diluer.

## Ce qu'ils font et qu'on n'avait pas
| Chez eux | Notre version | État |
|---|---|---|
| Dictionnaire personnel (Wispr) | **Mon lexique** : prénoms, lieux, jargon que la dictée écorche, gardés dans le navigateur | fait |
| Transcription (VoiceStudio) | **Répondre à un vocal reçu** : le vocal de 4 minutes de tata devient 3 lignes, puis ta réponse ; argent, code ou lien demandé signalé | fait (transcription collée) |
| Narration (VoiceStudio) | **Écouter avant d'envoyer** : relire à l'oreille en marchant ou en conduisant, utile aux dyslexiques et aux malvoyants | fait (voix Claude) |
| Modes de nettoyage (Superwhisper) | Les bras de la pieuvre (SMS, mail, code, littéraire…) choisis seuls selon le destinataire | dans le prompt |
| Widget flottant, dicter partout | Raccourci clavier, app de bureau ou téléphone | plus tard (après le test humain) |
| Doublage, traduction | **Parle à ta belle-famille dans sa langue** : le message dans sa langue avec ta façon de dire, sa traduction fidèle en français pour savoir ce que tu envoies, et l'écoute avec l'accent de la langue | fait (voix Claude ; ta voix clonée plus tard, sous conditions) |
| Clonage de voix | **Ta voix gardée** (voir plus bas) | plus tard, sous conditions |
| Voice design, musique | rien | hors sujet |
| API, MCP, dossiers surveillés | Le prompt et VOICE.md sont déjà portables | plus tard |

## Le clonage, à la sauce Apple : « Ta voix gardée »
Le seul usage vraiment indispensable : **garder sa voix pour plus tard**. Il vise une personne malade qui risque de perdre la parole, une personne âgée qui veut laisser sa voix, ou quelqu'un qui ne peut plus parler après une opération. C'est le sens littéral de « VoiceKeeper » : on garde ta manière d'écrire **et** ta voix.

Conditions pour que ce soit légitime, à prendre aux meilleurs des pros et à durcir :
1. **Ta voix seulement.** Une phrase de consentement est lue en direct au moment de l'enregistrement, avec une phrase différente à chaque fois. Un fichier envoyé ne suffit pas.
2. **Local.** Le modèle tourne sur ton appareil. Le timbre ne quitte jamais ton téléphone.
3. **Filigrane** dans chaque son produit, et un outil public pour le vérifier.
4. **Jamais la voix d'un autre**, même d'un proche décédé, sauf l'enregistrement de consentement de cette personne de son vivant.
5. **Jamais d'appel en direct** dans la voix clonée. C'est l'arnaque du « faux proche au téléphone ».
6. Licences : les poids d'OmniVoice sont non commerciaux. Ça va pour un outil gratuit, mais il faut le revérifier.

Tant que ces six points ne sont pas tenus, « Écouter » utilise une voix Claude, jamais une copie.

## Ce qui donne la légitimité
- Le seul outil qui relie l'écrit et l'oral d'une même personne, en français, gratuitement.
- Un profil que l'utilisateur possède et peut effacer.
- Une sécurité publiée (`docs/SECURITY.md`), un audit à 360°, et des evals d'attaque, échecs compris.
- Des usages qui aident vraiment : les personnes qui ont du mal à écrire, la dyslexie, les vocaux interminables, la voix gardée.
