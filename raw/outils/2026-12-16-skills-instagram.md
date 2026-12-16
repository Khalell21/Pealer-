# Essai des skills vus sur Instagram

> Source: inspection et essai par l'orchestrateur Pealer- dans ce cloud
> Collected: 2026-12-16
> Published: 2026-12-16

- prompt-master (nidhinjs/prompt-master, licence dans le repo) : SKILL.md de 4943 mots, 2 fichiers de références, aucun script, aucun hook. Ne s'active que sur demande explicite de prompt. Installé dans ~/.claude/skills.
- unslop (heydamir/unslop, CC-BY-4.0) : plugin, SKILL.md de 5761 mots, scripts Node (captures Playwright, vidéo ffmpeg), aucun hook. Installé comme plugin unslop@heydamir.
- unslop-text (JCarterJohnson/vibecoded-design-tells, MIT) : SKILL.md de 2348 mots, script unslop_text_scan.py de 349 lignes, bibliothèque standard Python seulement. Installé dans ~/.claude/skills.
- Essai de unslop_text_scan.py :
  - texte anglais plein de tics : 5 trouvailles, verdict « STRONG AI-writing tells » ;
  - texte français plein de tics (« J'espère que vous allez bien », « Ce n'est pas seulement X, c'est Y », « N'hésitez pas », gras Markdown, « En résumé », espace fine insécable U+202F) : 1 seule trouvaille, le tiret cadratin. Le scanner ne connaît que l'anglais.
- Nuance : en typographie française, l'espace fine insécable U+202F est correcte devant ; : ! ?. Un nettoyeur ne doit pas la retirer aveuglément, mais suivre l'habitude de l'auteur.
- unslop-text avertit que le registre « sur-corrigé » (fautes de frappe volontaires, minuscules forcées, phrases toutes courtes) est lui-même repéré comme un tic.
- BMAD (bmad-code-org/BMAD-METHOD) : non installé. Méthode agile complète avec plusieurs agents, recouvre le harness Pealer- et coûte des tokens ; la vidéo qui la présente dit elle-même « Arrête d'installer chaque skill Claude ».
- brag : déjà dans les scripts de démarrage.
