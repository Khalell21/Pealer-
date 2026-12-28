"""Re-render frames that are black or that break from both neighbours (WebGL capture glitches)."""
import sys, glob, subprocess
import numpy as np
from PIL import Image
d = sys.argv[1]
def load(p): return np.asarray(Image.open(p).convert('L').resize((108, 192)), dtype=np.float32)
def bad_frames():
    fs = sorted(glob.glob(d + '/element-*.png')); a = [load(p) for p in fs]; bad = []
    for i, x in enumerate(a):
        if (x < 40).mean() > 0.9: bad.append(fs[i]); continue
        if 0 < i < len(a) - 1:
            dn = np.abs(a[i-1] - a[i+1]).mean()
            if min(np.abs(x - a[i-1]).mean(), np.abs(x - a[i+1]).mean()) > 2.5 * dn + 3: bad.append(fs[i])
    return bad
for rnd in range(8):
    bad = bad_frames(); print('round', rnd, 'bad', [b[-7:-4] for b in bad], flush=True)
    if not bad: sys.exit(0)
    for p in bad:
        f = int(p.rsplit('-', 1)[1][:-4])
        subprocess.run(['npx', 'remotion', 'still', 'src/index.ts', 'Teaser', p, f'--frame={f}',
                        '--browser-executable=/opt/pw-browsers/chromium', '--gl=swangle', '--log=error'], check=False)
sys.exit(1)
