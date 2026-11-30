"""Put screenshots side by side for a quick look. Usage: python -I jajar.py <out.jpg> <height> <img> [<img> ...]"""
import sys
from PIL import Image
out, h = sys.argv[1], int(sys.argv[2])
ims = [Image.open(f).convert('RGB') for f in sys.argv[3:]]
ims = [im.resize((round(im.width * h / im.height), h), Image.LANCZOS) for im in ims]
s = Image.new('RGB', (sum(i.width for i in ims) + 12 * (len(ims) - 1), h), '#222'); x = 0
for im in ims:
    s.paste(im, (x, 0)); x += im.width + 12
s.save(out, quality=88); print(s.size)
