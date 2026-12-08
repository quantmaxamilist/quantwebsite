"""Writes the QuantWeb logo files to public/brand/ (mark, wordmark outlined from Geist SemiBold, OFL).
Run with a Python that has fontTools + brotli: python scripts/make-brand.py"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
root = os.path.join(os.path.dirname(__file__), '..')
f = TTFont(os.path.join(root, 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2'))
f = instantiateVariableFont(f, {'wght': 600})
upm = f['head'].unitsPerEm; gs = f.getGlyphSet(); cmap = f.getBestCmap(); hh = f['hhea']
S = 100 / upm                      # 1em = 100 svg units
track = -0.045 * 100               # letter-spacing -.045em
mark = 106; mark_dx = 0; gap = 0.03 * 100
centre_above_base = (hh.ascent + hh.descent) / 2 * S     # line box centre above the baseline
base_y = 100                                              # baseline y in the svg
mark_cy = base_y - centre_above_base + 7                  # translateY(.07em)
x = mark + gap; paths = []
for ch in 'uantWeb':
    g = cmap[ord(ch)]; pen = SVGPathPen(gs)
    gs[g].draw(TransformPen(pen, (S, 0, 0, -S, x, base_y)))
    paths.append(pen.getCommands()); x += f['hmtx'][g][0] * S + track
width = round(x - track + 2, 1); top = mark_cy - mark / 2; height = round(mark + 4, 1)
Q = lambda col: f'<g transform="translate(0 {top - top:.2f}) scale({mark/100})"><circle cx="46" cy="46" r="33" fill="none" stroke="{col}" stroke-width="15"/><path d="M46.4 57H67.6L97.1 86.5H75.9Z" fill="{col}"/></g>'
def logo(text, q):
    dy = -top
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" aria-label="QuantWeb"><title>QuantWeb</title>{Q(q)}<g transform="translate(0 {dy:.2f})" fill="{text}">' + ''.join(f'<path d="{p}"/>' for p in paths) + '</g></svg>\n'
out = os.path.join(root, 'public/brand'); os.makedirs(out, exist_ok=True)
INK, PAPER, GREEN = '#0C0C0D', '#FAFAF8', '#2747F5'   # GREEN is now the cobalt accent
open(f'{out}/quantweb-logo.svg', 'w').write(logo(INK, GREEN))
open(f'{out}/quantweb-logo-on-dark.svg', 'w').write(logo(PAPER, GREEN))
open(f'{out}/quantweb-logo-ink.svg', 'w').write(logo(INK, INK))
mk = lambda col: f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="QuantWeb Q"><title>QuantWeb</title><circle cx="46" cy="46" r="33" fill="none" stroke="{col}" stroke-width="15"/><path d="M46.4 57H67.6L97.1 86.5H75.9Z" fill="{col}"/></svg>\n'
open(f'{out}/quantweb-mark.svg', 'w').write(mk(GREEN)); open(f'{out}/quantweb-mark-ink.svg', 'w').write(mk(INK)); open(f'{out}/quantweb-mark-paper.svg', 'w').write(mk(PAPER))
print('logo', width, height, 'capH', f['OS/2'].sCapHeight / upm, 'centre', round(centre_above_base, 1))
