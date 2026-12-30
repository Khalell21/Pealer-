# Pealer

**Prompt Dealer** : des prompts et des skills Claude que j'écris pour mon usage, et que je partage.

*English summary below.*

## Ce qu'il y a dedans

### 1. La chaîne Pealer : 10 skills pour écrire de meilleurs prompts

Des skills [Claude Code](https://code.claude.com) qui transforment une idée en vrac en prompt testé et réutilisable. On les lance dans l'ordre, et on saute les étapes optionnelles qui ne servent pas.

| Étape | Commande | Rôle |
|---|---|---|
| 1 | `/prompt-master` | Transforme une idée en vrac en prompt structuré, sans rien inventer |
| 2 | `/grill-me` | Pose les questions qui manquent, et récolte tes textes réels une seule fois |
| 3 | `/how-to` | Ajoute la démarche et transforme les pièges du domaine en contraintes |
| 4 | `/personal-voice` | Fait sonner le résultat comme toi, à partir d'un profil de voix |
| 5 | `/anti-ai` | Retire les tics d'écriture IA et protège la sortie contre eux |
| 6 | `/opus` ou `/fable` | Optimise le prompt pour Claude Opus 5.5 ou Claude Fable 5.2 |
| 7 | `/essai` | Fait tourner le prompt sur de vrais cas dans une instance neuve, et corrige |
| 8 | `/write-a-skill` | Emballe la version testée en skill réutilisable |
| 9 | `/handoff` | Crée un document de passation pour continuer dans un autre chat |

Les étapes 1, 6 et 7 sont obligatoires ; les autres dépendent du besoin. Le détail est dans `.claude/skills/prompt-master/SKILL.md`.

**Installation**

Copie ces 10 dossiers depuis `.claude/skills/` :

```
prompt-master  grill-me  how-to  personal-voice  anti-ai
opus  fable  essai  write-a-skill  handoff
```

- dans `.claude/skills/` d'un projet, pour ce projet seulement ;
- ou dans `~/.claude/skills/`, pour tous tes projets.

Ensuite, tape `/prompt-master` dans Claude Code et colle ton idée.

> Le dossier `.claude/skills/` de ce repo contient aussi d'autres skills, venus de packs tiers. Seuls les 10 ci-dessus font partie de la chaîne Pealer.

Les skills sont écrits en français. Le profil de voix (`personal-voice/voice.md`) est vide au départ : il se remplit à la première utilisation, à partir de tes propres textes.

### 2. Optimiseur d'habitat DIY : un prompt prêt à copier

`prompts/habitat-diy/PROMPT.md` : un prompt qui accompagne une personne dans le réaménagement d'une pièce de son logement, en DIY.

- Trois modes : **Débutant** (tout expliqué pas à pas), **Expert** (fiches techniques, cotes, quincaillerie), **Urgent** (une seule proposition rapide, planning et liste d'achat tout de suite).
- Diagnostic, puis trois propositions (petit budget, équilibre, confort), puis affinage et document final.
- Limites de sécurité intégrées : électricité, gaz, murs porteurs, amiante, plomb, charges lourdes.
- Prix en fourchettes estimées, sans faux tarifs ni références inventées.
- Conçu pour la France et pour Claude Opus 5.5.

Copie le bloc du fichier dans un nouveau chat Claude, puis envoie tes photos et tes infos. La version d'origine est gardée dans `prompts/habitat-diy/v1-original/`.

## Comment c'est testé

Chaque prompt et la chaîne de skills ont été testés dans des instances Claude neuves, qui ne connaissaient que le prompt : cinq scénarios pour l'optimiseur d'habitat (débutant, expert, urgent, infos manquantes, demande dangereuse), et trois passages complets de la chaîne. Les défauts trouvés ont été corrigés avant publication.

## Licence

Les 10 skills de la chaîne Pealer et les prompts du dossier `prompts/` sont sous licence MIT (voir `LICENSE`) : tu peux les utiliser, les modifier et les partager librement, en gardant la mention de copyright. Les autres skills du dossier `.claude/skills/` viennent de packs tiers et restent sous la licence de leurs auteurs.

---

## English summary

**Pealer** ("Prompt Dealer") shares Claude prompts and skills, written in French.

- **The Pealer chain**: 10 Claude Code skills that turn a rough idea into a tested, reusable prompt: `/prompt-master` → `/grill-me` → `/how-to` → `/personal-voice` → `/anti-ai` → `/opus` or `/fable` → `/essai` (test run in a fresh instance) → `/write-a-skill` → `/handoff`. Copy the 10 folders listed above from `.claude/skills/` into your project's `.claude/skills/` or into `~/.claude/skills/`.
- **DIY home optimizer** (`prompts/habitat-diy/PROMPT.md`): a copy-paste prompt that helps someone redesign a room themselves, with Beginner, Expert and Urgent modes and built-in safety limits. French, designed for France.
- **License**: the 10 Pealer skills and the prompts in `prompts/` are MIT-licensed (see `LICENSE`). Other skills in `.claude/skills/` come from third-party packs and keep their authors' licenses.
