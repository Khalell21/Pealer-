# Pack « Avant / Après immobilier » — en attente

**Statut : brouillon en pause.** On en reparle vers le **20 janvier 2027** (rappel programmé à 10 h 10) :
1. Y a-t-il un ordinateur depuis ?
2. Le pack est-il toujours d'actualité ?

## L'idée
Des prompts de **home staging virtuel** et de **rénovation virtuelle** pour les agents immobiliers, les propriétaires qui vendent ou louent, et les artisans qui veulent montrer un « après ».
C'est une cible qui paie et qui en a besoin toute l'année, pas seulement à une période de fête.

## Deux approches
| Approche | Outils | Ordinateur ? | Statut |
|---|---|---|---|
| **A. Retouche de la vraie photo par IA** (le cœur du pack) | Un outil qui modifie une photo jointe : ChatGPT (images), Gemini, Midjourney (éditeur), etc. | **Non**, faisable sur téléphone | Prompts rédigés dans `prompts.md`, **pas encore testés** |
| **B. Rendu 3D** (rénovation lourde, pièce qui n'existe pas encore, plusieurs angles) | Blender + Blender MCP + Poly Haven (matières, meubles, éclairages en CC0) | **Oui**, avec Blender installé | À préparer s'il y a un ordinateur |

Écartés : **UniRig** (squelettes de personnages, inutile ici). **Hunyuan3D** (sa licence « Community » exclurait l'UE, à vérifier).
**MapAnything** (reconstruction 3D depuis des photos) : peut-être plus tard, il demande une carte graphique.

## Fichiers
- `prompts.md` : 10 prompts (approche A), avec variables, variantes et conseils
- `fiche-produit.md` : brouillon d'annonces PromptBase / Gumroad et prix indicatifs

## À faire avant de vendre
- [ ] Tester chaque prompt sur 3 vraies photos (pièce vide, pièce encombrée, extérieur) et garder les meilleurs avant/après comme exemples
- [ ] Vérifier que l'outil d'image garde bien la structure de la pièce (fenêtres, portes, perspective)
- [ ] Vérifier la règle française sur les visuels retouchés dans les annonces (mention du type « visuel non contractuel » / « mise en scène virtuelle »)
- [ ] Choisir la plateforme (PromptBase, Gumroad, Etsy) et le prix après avoir regardé les concurrents
