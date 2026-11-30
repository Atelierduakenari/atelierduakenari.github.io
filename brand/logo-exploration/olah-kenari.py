"""Crop the de Boodt canary (Rijksmuseum, public domain), lift it off the paper,
posterize to brand tones, then trace to SVG with vtracer.
Run: python olah-kenari.py  -> kenari-trace.png (check) and kenari-trace.svg
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps, ImageChops
import vtracer

HERE = Path(__file__).parent
SRC = HERE.parent.parent / 'assets' / 'images' / 'sumber' / 'kenari-de-boodt-1600.jpg'

im = Image.open(SRC).convert('RGB')
s = im.width / 698  # crop box was picked on a 698px-wide preview
box = tuple(int(v * s) for v in (100, 335, 478, 600))
im = im.crop(box)
im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)

# Paper colour from the top-left corner; anything clearly darker or more coloured is the bird/branch.
bg = im.crop((0, 0, 40, 40)).resize((1, 1)).getpixel((0, 0))
diff = ImageChops.difference(im, Image.new('RGB', im.size, bg)).convert('L')
mask = diff.point(lambda v: 255 if v > 26 else 0).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MedianFilter(7))
# Fill holes inside the bird: flood the outside from a padded border, everything not reached is bird.
from PIL import ImageDraw
pad = Image.new('L', (mask.width + 2, mask.height + 2), 0)
pad.paste(mask, (1, 1))
ImageDraw.floodfill(pad, (0, 0), 128)
filled = pad.crop((1, 1, mask.width + 1, mask.height + 1)).point(lambda v: 0 if v == 128 else 255)
# Keep only small holes (speckles); a wide gap such as the space between the legs stays open.
holes = ImageChops.subtract(filled, mask)
big = holes.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(15))
mask = ImageChops.subtract(filled, big)

# Tones: darker = marun, mid = gold, light = cream. Stronger contrast first.
g = ImageOps.autocontrast(im.convert('L'), cutoff=2).filter(ImageFilter.MedianFilter(3))
PAL = [(0x5E, 0x1C, 0x26), (0xA8, 0x7A, 0x3E), (0xC9, 0xA3, 0x5B), (0xF4, 0xF0, 0xE2)]
def tone(v):
    return 0 if v < 80 else 1 if v < 135 else 2 if v < 190 else 3
lut = [tone(v) for v in range(256)]
out = Image.new('RGB', im.size, (255, 255, 255))
px, gx, mx = out.load(), g.load(), mask.load()
for y in range(im.height):
    for x in range(im.width):
        if mx[x, y]:
            px[x, y] = PAL[lut[gx[x, y]]]
out.save(HERE / 'kenari-trace.png')

cfg = vtracer.Config(hierarchical='stacked', mode='spline', filter_speckle=8, color_precision=6,
                     layer_difference=24, corner_threshold=60, length_threshold=4.0,
                     splice_threshold=45, path_precision=2)
vtracer.convert_file(str(HERE / 'kenari-trace.png'), str(HERE / 'kenari-trace.svg'), cfg)
print('size', im.size, 'svg bytes', (HERE / 'kenari-trace.svg').stat().st_size)

# Turn the trace into a <symbol> whose colours follow the board's variables, and drop the paper.
import re
VARS = ['var(--i)', 'var(--a2,var(--a))', 'var(--a)', 'var(--g,var(--p))']
def nearest(hexv):
    r, g_, b = (int(hexv[i:i + 2], 16) for i in (1, 3, 5))
    if min(r, g_, b) >= 248:
        return None
    d = [sum((c - p) ** 2 for c, p in zip((r, g_, b), col)) for col in PAL]
    return VARS[d.index(min(d))]
paths = []
for m in re.finditer(r'<path d="([^"]+)" fill="(#[0-9A-Fa-f]{6})"(?: transform="([^"]+)")?/>', (HERE / 'kenari-trace.svg').read_text()):
    v = nearest(m.group(2))
    if v:
        t = f' transform="{m.group(3)}"' if m.group(3) else ''
        paths.append(f'<path d="{m.group(1)}"{t} style="fill:{v}"/>')
sym = f'<symbol id="kenariArt" viewBox="0 0 {im.width} {im.height}">' + ''.join(paths) + '</symbol>'
(HERE / 'kenari-art-symbol.svg').write_text(sym)
assert paths, 'no paths kept'
print('symbol paths', len(paths), 'bytes', len(sym))
