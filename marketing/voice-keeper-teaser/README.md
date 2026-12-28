# Teaser VoiceKeeper (Reel vertical, 18 s)

Fait avec les skills `cartoon-3d-short` (style diorama papier) et `captions` (sous-titres mot à mot dans la zone sûre des Shorts).
Voix : Kokoro (gratuit, local), voix `ff_siwis`. Aucun service payant.

## Refaire la vidéo
```sh
npm ci
python3 tools/voice.py tools/lines.json public/voice.wav public/words.json   # besoin de kokoro-onnx + modèles dans /root/kokoro
npx remotion render src/index.ts Teaser out/VoiceKeeper-teaser.mp4 \
  --browser-executable=/opt/pw-browsers/chromium --gl=swangle
```
`public/voice.wav` n'est pas versionné : il se régénère avec la commande voix.
Le minutage des mots est estimé phrase par phrase (pas d'alignement Whisper : le modèle n'est pas téléchargeable depuis ce cloud).
