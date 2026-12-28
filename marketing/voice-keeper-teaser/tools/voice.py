import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/root/kokoro/kokoro-v1.0.onnx", "/root/kokoro/voices-v1.0.bin")
lines = json.load(open(sys.argv[1]))
out, sr_all, t, words = [], 24000, 0.0, []
for i, line in enumerate(lines):
    a, sr = k.create(line, voice="ff_siwis", speed=1.0, lang="fr-fr")
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[max(nz[0]-480,0):nz[-1]+2400].copy()
    f = int(0.012 * sr); r = np.linspace(0, 1, f, dtype=a.dtype); a[:f] *= r; a[-f:] *= r[::-1]
    d = len(a) / sr
    ws = line.split(); tot = sum(len(w) + 1 for w in ws); c = 0
    for w in ws:
        s = t + d * c / tot; c += len(w) + 1
        words.append({"w": w, "s": round(s, 3), "e": round(t + d * c / tot, 3), "line": i})
    out.append(a); t += d
    gap = 0.35; out.append(np.zeros(int(gap * sr), dtype=a.dtype)); t += gap
sf.write(sys.argv[2], np.concatenate(out), 24000)
json.dump({"dur": round(t, 3), "words": words}, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
print("dur", round(t, 2))
