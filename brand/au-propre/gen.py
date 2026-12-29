"""Génère l'identité Au propre : icône, logotype, et la planche. Texte vectorisé (pas de dépendance à la police)."""
import sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
FONT = TTFont(sys.argv[1]); OUT = sys.argv[2]
GS = FONT.getGlyphSet(); CMAP = FONT.getBestCmap(); HMTX = FONT['hmtx']
XH = FONT['OS/2'].sxHeight  # 500 : la police est dessinée pour une interligne Seyès

PAPER = '#ffffff'; LINE = '#c9c3ea'; LINE_STRONG = '#9d94d6'; MARGIN = '#e8413c'; INK = '#2a4fa8'; RED_PEN = '#c8102e'

import uharfbuzz as hb
_HB = hb.Font(hb.Face(hb.Blob.from_file_path(sys.argv[1])))
ORDER = FONT.getGlyphOrder()
def text_path(s, x, y_base, interline, tracking=0.0):
    """Chemin SVG du texte, mis en forme par HarfBuzz (lettres attachées) ; hauteur d'x = une interligne."""
    k = interline / XH; pen = SVGPathPen(GS)
    buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(_HB, buf, {})
    cx = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        GS[ORDER[info.codepoint]].draw(TransformPen(pen, (k, 0, 0, -k, x + (cx + pos.x_offset) * k, y_base - pos.y_offset * k)))
        cx += pos.x_advance
    return pen.getCommands(), cx * k

def seyes(w, h, u, x0=0, y0=0, margin_x=None, rows=None):
    """Papier Seyès : interligne u, grand carreau 4u, verticales tous les 4u, marge rouge."""
    out = []
    n = int((h - y0) / u) + 2
    for i in range(n):
        y = y0 + i * u
        if y > h: break
        if y < 0: continue
        strong = (i % 4 == 0)
        out.append(f'<line x1="0" y1="{y:.2f}" x2="{w}" y2="{y:.2f}" stroke="{LINE_STRONG if strong else LINE}" stroke-width="{u*0.06 if strong else u*0.035:.2f}"/>')
    j = 0; x = x0
    while x <= w:
        out.append(f'<line x1="{x:.2f}" y1="0" x2="{x:.2f}" y2="{h}" stroke="{LINE}" stroke-width="{u*0.035:.2f}"/>'); x += 4 * u
    if margin_x is not None:
        out.append(f'<line x1="{margin_x}" y1="0" x2="{margin_x}" y2="{h}" stroke="{MARGIN}" stroke-width="{u*0.09:.2f}"/>')
    return '\n'.join(out)

def icon(size=1024, plain=False):
    u = size / 3.3                    # gros plan : un peu moins de 3 interlignes, lisible à 40 px
    base = size * 0.66                # la lettre posée sur la ligne forte
    y0 = base - 4 * u                 # les lignes se calent sur la ligne de base
    mx = size * 0.2
    d, w = text_path('a', 0, 0, u)
    gx = mx + (size - mx - w) / 2
    d, w = text_path('a', gx, base, u * 1.0)
    grid = seyes(size, size, u, x0=size * 2, y0=y0, margin_x=mx)
    r = size * 0.2237
    clip = f'<clipPath id="c"><rect width="{size}" height="{size}" rx="{0 if plain else r}"/></clipPath>'
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" width="{size}" height="{size}">
<defs>{clip}</defs><g clip-path="url(#c)"><rect width="{size}" height="{size}" fill="{PAPER}"/>
{grid}
<path d="{d}" fill="{INK}"/></g></svg>'''

def wordmark(with_paper=True):
    u = 60; text = 'au propre'
    d0, w = text_path(text, 0, 0, u)
    mx = 2.5 * u; pad = 1.5 * u
    W = int(mx + u + w + pad); H = int(u * 8)
    base = u * 4
    d, _ = text_path(text, mx + u * 0.9, base, u)
    paper = seyes(W, H, u, x0=mx % (4 * u), y0=0, margin_x=mx) if with_paper else ''
    bg = f'<rect width="{W}" height="{H}" fill="{PAPER}"/>' if with_paper else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{bg}
{paper}
<path d="{d}" fill="{INK}"/></svg>''', (W, H)

os.makedirs(OUT, exist_ok=True)
open(f'{OUT}/icone.svg', 'w').write(icon())
wm, _ = wordmark(); open(f'{OUT}/logotype.svg', 'w').write(wm)
wm2, _ = wordmark(False); open(f'{OUT}/logotype-seul.svg', 'w').write(wm2)
print('ok')
