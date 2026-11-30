"""Section scenes and paper ornaments for the Jawa style.
  python -I lain.py sepia <photo.jpg> <out.webp> <x0%> <x1%> [y0% y1%]   one-ink (sogan on paper) portrait crop, 1080x1920
  python -I lain.py warna <print.jpg> <out.webp> <x0%> <x1%> [y0% y1%]   colour print crop, 1080x1920
  python -I lain.py hiasan <potong.png> <out.webp> <max_px>               transparent paper ornament"""
import io, sys
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

W, H = 1080, 1920


def simpan(img, f, batas_kb, **extra):
    for q in range(86, 24, -3):
        b = io.BytesIO(); img.save(b, 'WEBP', quality=q, method=6, **extra)
        if b.tell() <= batas_kb * 1024:
            open(f, 'wb').write(b.getvalue()); print(f, img.size, f'q{q}', b.tell() // 1024, 'KB'); return
    raise SystemExit(f'{f}: tetap di atas {batas_kb} KB')


def potong(im, a):
    x0, x1 = float(a[0]) / 100 * im.width, float(a[1]) / 100 * im.width
    y0, y1 = (float(a[2]) / 100 * im.height, float(a[3]) / 100 * im.height) if len(a) > 3 else (0, im.height)
    tinggi = (x1 - x0) * H / W                      # keep 9:16; centre vertically inside y0..y1
    ym = (y0 + y1) / 2
    y0, y1 = max(0, ym - tinggi / 2), min(im.height, ym + tinggi / 2)
    return im.crop((round(x0), round(y0), round(x1), round(y1))).resize((W, H), Image.LANCZOS)


mode, src, out = sys.argv[1:4]
if mode == 'sepia':
    im = potong(Image.open(src).convert('L'), sys.argv[4:])
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageOps.colorize(im, black=(46, 28, 14), white=(244, 235, 214), mid=(150, 112, 70))
    # shown faded behind a section, so 720 px wide without the film grain is enough and keeps the file small
    im = im.resize((720, 1280), Image.LANCZOS).filter(ImageFilter.MedianFilter(3))
    simpan(im, out, 120)
elif mode == 'warna':
    im = potong(Image.open(src).convert('RGB'), sys.argv[4:])
    im = ImageEnhance.Color(im).enhance(0.88).resize((720, 1280), Image.LANCZOS)   # faded section background: 720 px is enough
    simpan(im, out, 120)
else:
    im = Image.open(src).convert('RGBA'); im.thumbnail((int(sys.argv[4]),) * 2, Image.LANCZOS)
    r, g, b, al = im.split()                         # bright modern scan -> aged print: a little less colour, a warm paper tint
    rgb = ImageEnhance.Color(Image.merge('RGB', (r, g, b))).enhance(0.82)
    rgb = Image.blend(rgb, Image.new('RGB', im.size, (250, 240, 216)), 0.08)
    simpan(Image.merge('RGBA', (*rgb.split(), al)), out, 70, alpha_quality=90)
