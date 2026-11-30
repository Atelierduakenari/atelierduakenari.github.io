"""One-colour canary silhouette for the modern mark, taken from the same de Boodt drawing.
Run: python siluet-kenari.py -> kenari-siluet.png (check) and kenari-siluet-symbol.svg
"""
from pathlib import Path
import re
from PIL import Image, ImageChops, ImageDraw, ImageFilter
import vtracer

HERE = Path(__file__).parent
SRC = HERE.parent.parent / 'assets' / 'images' / 'sumber' / 'kenari-de-boodt-1600.jpg'

im = Image.open(SRC).convert('RGB')
s = im.width / 698
# Bird plus the short piece of branch under its feet; the long branch and twigs are left out.
im = im.crop(tuple(int(v * s) for v in (100, 335, 440, 560)))
im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
bg = im.crop((0, 0, 40, 40)).resize((1, 1)).getpixel((0, 0))
diff = ImageChops.difference(im, Image.new('RGB', im.size, bg)).convert('L')
mask = diff.point(lambda v: 255 if v > 24 else 0)
mask = mask.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7))
# Fill every hole, then smooth hard so the edge reads cleanly at icon size.
pad = Image.new('L', (mask.width + 2, mask.height + 2), 0)
pad.paste(mask, (1, 1))
ImageDraw.floodfill(pad, (0, 0), 128)
mask = pad.crop((1, 1, mask.width + 1, mask.height + 1)).point(lambda v: 0 if v == 128 else 255)
# Drop specks and thin twigs first, then smooth hard so the edge reads cleanly at icon size.
mask = mask.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(15))
mask = mask.filter(ImageFilter.GaussianBlur(11)).point(lambda v: 255 if v > 128 else 0)
# Transparent PNG of the silhouette for CSS masks.
mask.resize((mask.width // 2, mask.height // 2), Image.LANCZOS).save(HERE / 'kenari-siluet-mask.png')
mask = ImageChops.invert(mask)  # black bird on white for tracing
mask.save(HERE / 'kenari-siluet.png')

print('mask', mask.size)
