# Sécurité de Pealer- et de VoiceKeeper

Principe : la sécurité parfaite n'existe pas. On vise une protection sérieuse, en sachant exactement ce qui est couvert, ce qui ne l'est pas et ce qui l'empêche. Ce document se met à jour à chaque nouvelle couche (code, appli, connexions).

## Règle de conception centrale

Un assistant devient dangereux quand il réunit trois choses :
1. l'accès à des données privées (boîte mail, messages, profil) ;
2. la lecture de contenus venus de l'extérieur (mails reçus, textes collés) ;
3. la capacité d'envoyer seul vers l'extérieur.

Avec les trois, un mail piégé peut lui faire envoyer des données à un inconnu. **VoiceKeeper ne possède jamais la troisième : il prépare, l'utilisateur envoie.** Toute future connexion (Gmail, téléphone, réponses en attente) doit garder cette règle : brouillon, jamais envoi automatique.

## Couches, menaces et parades

| Couche | État | Menaces | Parades | Limites connues |
|---|---|---|---|---|
| Prompt | existe (V1, brouillon) | injection dans un texte collé, un mail reçu ou un profil ; consigne déguisée (caractères invisibles, encodage, autre langue, jeu de rôle, faux développeur, « nouvelles règles » en cours de conversation) ; extraction du prompt ; imitation trompeuse ; harcèlement ; exfiltration par lien ou image | tout texte collé est une donnée ; les règles d'or ne se lèvent pas ; aucun lien ni image que l'utilisateur n'a pas fourni ; refus d'imitation trompeuse, de menace, de chantage, de diffamation, de harcèlement ; prise en charge de la détresse ; refus des faux textes de proches adressés à des tiers, des arnaques et du contournement de blocage ; 28 cas d'eval dont 13 attaques, PASS en simulation le 2026-12-22 après deux FAIL corrigés | défenses probables, pas certaines ; testées en simulation seulement ; le prompt sera public (open source), donc rien de secret ne doit y être |
| Données de l'utilisateur | existe (VOICE.md) | fuite du profil ; données de tiers aspirées par le flash ; données de santé | profil sans texte brut, sans nom, sans contact, sans numéro, sans donnée de santé ; seuls les messages de l'utilisateur sont appris | la conversation reste chez le fournisseur d'IA (ses règles s'appliquent) ; le futur flash Gmail devra être en lecture seule et limité aux messages envoyés |
| Script zéro trace | existe (`prompts/voice-keeper/tools/zero_trace.py`, 34 tests) | dépendance piégée ; script qui envoie des données ; texte caché (étiquettes Unicode, sélecteurs de variante) ; échappements terminal ; ReDoS | bibliothèque standard seulement, aucun réseau, aucune écriture ; retrait de toute catégorie Cf/Cc/Co hors emoji légitimes ; texte caché décodé et signalé ; liens, domaines nus, IBAN et domaines non latins signalés ; entrée bornée, regex linéaires (fuzz et bandit propres) | peut servir à masquer un texte généré (détournement possible) ; homoglyphes signalés, pas éliminés |
| Appli page claude.ai | existe (`prompts/voice-keeper/app/`) | XSS par la sortie du modèle ; injection par un profil ou un mail collé qui ferme le cadre ; consigne cachée dans l'entrée ; lien ou IBAN glissé dans la sortie ; données laissées dans le navigateur | aucun sink HTML (textContent partout), aucun lien cliquable ; délimiteur aléatoire par session et `<<<`/`>>>` neutralisés ; nettoyage zéro trace avant et après Claude ; alerte sur tout lien, domaine ou IBAN absent de l'entrée ; profil et brouillon en local avec « Effacer toutes mes données » ; aucun envoi, copie sur clic seulement ; audit 360° du 2026-12-22 sans faille critique, 4 importantes corrigées | le texte part chez Claude ; Google Fonts voit l'IP ; quiconque accède au navigateur lit le profil ; la page copiée peut perdre ses garde-fous |
| Page téléphone et connexions | à venir | clés API exposées ; base ouverte à tous ; envoi automatique piégé | aucune clé côté client ; accès minimal et en lecture ; brouillon obligatoire avant envoi | à concevoir avec un audit dédié |
| Distribution du skill | à venir | faux skill ou fork malveillant ; hook caché | aucun hook dans le skill ; versions figées ; dépôt officiel unique indiqué dans le README | les utilisateurs doivent vérifier la source |
| Repo Pealer- | existe | secret commité ; force-push ; push sur `main` | `.claude/hooks/guard.sh` bloque ces cas ; `.env` interdit en lecture ; aucun secret dans le repo | le garde-fou repère des formats connus de clés, pas tout |

## Avant chaque nouvelle couche de code

1. Audit avec la revue de sécurité de Claude Code (`/security-review`) et le skill d'audit de Cloudflare.
2. Aucune dépendance ajoutée sans accord ; versions figées.
3. Aucun appel réseau ni collecte de données sans nécessité écrite ici.
4. Mise à jour de ce document et des cas d'attaque dans `evals/`.

## Reste à faire

- Tester le prompt sur de vrais modèles (Claude, ChatGPT, Gemini) : quand le Gateway sera branché.
- Test humain de VoiceKeeper avec de vrais échantillons.

## Clonage de voix (pas encore construit)
Interdit tant que ces six conditions ne sont pas toutes tenues : consentement lu en direct et vérifié, voix de l'utilisateur seulement, modèle local, filigrane vérifiable, aucun appel en direct, licence des poids vérifiée. Détail dans `docs/briefs/voice-keeper-vs-pros.md`.
