# Teaser VoiceKeeper (Reel vertical, 18 s)

Fait avec les skills `cartoon-3d-short` (style diorama papier) et `captions` (sous-titres mot à mot dans la zone sûre des Shorts).
Voix : Piper `fr_FR-upmc-medium`, locuteur **pierre** (id 1), choisi le 2026-12-28 (gratuit, local, français natif). Kokoro a été abandonné : sa seule voix française sonnait parfois néerlandaise.
Crédit obligatoire en description : « Voix : Piper fr_FR-upmc (pierre), corpus UPMC/MaryTTS (CC-BY-SA 4.0) ».
Autres voix testées : `fr_FR-siwis-medium` (CC-BY 4.0), jessica (upmc id 0), voir `voix-comparaison.mp3`. `fr_FR-tom` écarté (licence AGPL).

## Refaire la vidéo
```sh
npm ci
pip install piper-tts
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-fr_FR-upmc-medium.tar.bz2 && tar xjf vits-piper-fr_FR-upmc-medium.tar.bz2
python3 tools/voice.py tools/lines.json public/voice.wav public/words.json vits-piper-fr_FR-upmc-medium 1
ffmpeg -i public/voice.wav -af "adeclick,highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=7" -ar 48000 out/voice_clean.wav
npx remotion render src/index.ts Teaser out/frames --sequence --image-format=png \
  --browser-executable=/opt/pw-browsers/chromium --gl=swangle --concurrency=2
python3 tools/fix_frames.py out/frames      # refait les images noires ou abîmées (rendu 3D logiciel)
ffmpeg -framerate 30 -i out/frames/element-%03d.png -i out/voice_clean.wav -c:v libx264 -crf 18 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out/VoiceKeeper-teaser.mp4
```
Pourquoi pas un simple `remotion render` en mp4 : sans carte graphique, le rendu 3D rate parfois une image (image noire = « flash » à l'écran). On rend en images, on contrôle chacune, puis on monte.
Ne jamais réduire un objet 3D à une taille nulle : le moteur décroche et l'image se casse.
`public/voice.wav` n'est pas versionné. Le minutage des mots est estimé phrase par phrase (pas d'alignement Whisper ici).
