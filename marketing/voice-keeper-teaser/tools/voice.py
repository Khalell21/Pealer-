"""Voix off française locale et gratuite : Piper (piper-tts).
Usage : voice.py lines.json out.wav words.json <dossier_voix> [speaker_id]"""
import json, sys, glob, os, numpy as np, soundfile as sf
from piper_tts import PiperVoice, SynthesisConfig
lines_path, wav_path, words_path, vdir = sys.argv[1:5]
sid = int(sys.argv[5]) if len(sys.argv) > 5 else None
voice = PiperVoice.load(glob.glob(os.path.join(vdir, '*.onnx'))[0])
cfg = SynthesisConfig(speaker_id=sid, length_scale=1.05, noise_scale=0.6, noise_w_scale=0.7)
# ce qui est dit peut différer de ce qui est écrit (nom anglais prononcé à la française)
SAY = {"VoiceKeeper": "Voyss-Kipeur"}
out, t, words, sr = [], 0.0, [], None
for i, line in enumerate(json.load(open(lines_path))):
    spoken = line
    for a, b in SAY.items(): spoken = spoken.replace(a, b)
    ch = list(voice.synthesize(spoken, syn_config=cfg)); sr = ch[0].sample_rate
    a = np.concatenate([np.frombuffer(c.audio_int16_bytes, dtype=np.int16) for c in ch]).astype(np.float32) / 32768
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(nz[0] - sr // 50, 0):nz[-1] + sr // 10].copy()
    f = int(0.012 * sr); r = np.linspace(0, 1, f, dtype=np.float32); a[:f] *= r; a[-f:] *= r[::-1]
    d = len(a) / sr; ws = line.split(); tot = sum(len(w) + 1 for w in ws); c = 0
    for w in ws:
        s = t + d * c / tot; c += len(w) + 1
        words.append({"w": w, "s": round(s, 3), "e": round(t + d * c / tot, 3), "line": i})
    out.append(a); t += d
    out.append(np.zeros(int(0.35 * sr), dtype=np.float32)); t += 0.35
sf.write(wav_path, np.concatenate(out), sr)
json.dump({"dur": round(t, 3), "words": words}, open(words_path, "w"), ensure_ascii=False, indent=1)
print("dur", round(t, 2))
