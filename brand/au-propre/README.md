# Au propre — identité visuelle

- `index.html` : la planche (logotype, icône, palette, typos, maquette, règles).
- `logotype.svg` (sur papier Seyès), `logotype-seul.svg` (sans papier), `icone.svg`, `icone-1024.png`.
- Texte vectorisé : les SVG n'ont pas besoin de la police.

## Refaire
```sh
pip install fonttools uharfbuzz
# Police Playwrite FR Moderne (OFL) depuis Google Fonts (fichier .ttf)
python3 gen.py PlaywriteFRModerne-Regular.ttf .   # icône + logotypes (HarfBuzz : lettres attachées)
python3 sheet.py .                                # planche index.html
```

## Polices (gratuites, licence OFL)
- Playwrite FR Moderne : marque et titres courts, modèle d'écriture scolaire français.
- Atkinson Hyperlegible : interface et messages.
