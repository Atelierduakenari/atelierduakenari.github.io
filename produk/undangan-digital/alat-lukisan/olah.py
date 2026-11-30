"""Turn public-domain source art into the Jawa scene layers (themes/jawa/adegan/BACA-SAYA.md).
Usage:
  python -I olah.py latar <semeru.jpg> <out_dir>
  python -I olah.py pintu <kats-plate.jpg> <out_dir>
Every layer is also written as a PNG preview (lihat-*.png) next to the WebP."""
import io, math, sys, pathlib
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageOps

KERTAS = (244, 235, 214)   # --bg of the Jawa style: aged cream paper
SOGAN = (58, 36, 18)       # --fg: sogan brown ink
W, H = 1080, 1920


def simpan(img, f, batas_kb, **extra):
    """Highest WebP quality that stays under the size limit."""
    for q in range(86, 28, -3):
        b = io.BytesIO(); img.save(b, 'WEBP', quality=q, method=6, **extra)
        if b.tell() <= batas_kb * 1024:
            f.write_bytes(b.getvalue()); print(f'{f.name} {img.size[0]}x{img.size[1]} q{q} {b.tell() // 1024} KB'); return
    raise SystemExit(f'{f.name}: tetap di atas {batas_kb} KB')


def pita(h, tengah, lebar, puncak):
    """Vertical soft band (0..puncak) as an 'L' image 1 px wide: the mist that keeps the title readable."""
    col = Image.new('L', (1, h))
    col.putdata([round(255 * puncak * math.exp(-(((y / h) - tengah) / lebar) ** 2)) for y in range(h)])
    return col


def latar(src, out):
    """The whole 1869 print across the width, with extra sky on top: the names are lettered in the sky,
    Semeru stays whole in the middle of the screen, the village and the stream fill the bottom."""
    im = Image.open(src).convert('RGB')
    s = im.width / 900                      # coordinates below were read on a 900 px wide preview
    im = im.crop((round(36 * s), round(52 * s), round(858 * s), round(1165 * s)))
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    tambah = H - im.height                  # sky to add above the print
    # extra sky: the cloudless-enough top strip, stretched upward and mirrored so the seam is continuous,
    # then blurred more and more toward the top so stretched clouds turn into a soft gradient
    strip = im.crop((0, 0, W, 150)).resize((W, tambah), Image.BICUBIC).transpose(Image.FLIP_TOP_BOTTOM)
    halus = strip.filter(ImageFilter.GaussianBlur(26))
    naik = Image.new('L', (1, tambah)); naik.putdata([round(255 * min(1.0, (tambah - y) / (tambah * 0.75))) for y in range(tambah)])
    strip = Image.composite(halus, strip, naik.resize((W, tambah)))
    full = Image.new('RGB', (W, H)); full.paste(strip, (0, 0)); full.paste(im, (0, tambah))
    # hide the seam: blur a thin band across it
    band = full.crop((0, tambah - 40, W, tambah + 40)).filter(ImageFilter.GaussianBlur(7))
    m = Image.new('L', (1, 80)); m.putdata([round(255 * (1 - abs(y - 40) / 40)) for y in range(80)])
    full.paste(band, (0, tambah - 40), m.resize((W, 80)))
    full = ImageEnhance.Color(full).enhance(0.88)
    full = ImageEnhance.Contrast(full).enhance(1.04)
    print('langit tambahan', tambah, 'px; cetakan mulai di', round(100 * tambah / H), '%')
    full.save(out / 'lihat-latar.png')
    simpan(full, out / 'latar.webp', 190)


def pintu(src, out):
    g = Image.open(src).convert('L')
    g = g.crop((150, 100, 1150, 1845))                       # the Java gunungan only: no captions
    g = g.rotate(-1.46, resample=Image.BICUBIC, expand=True, fillcolor=255)   # the rod leans 1.46 degrees: make it upright
    g = g.point(lambda v: 255 if v > 232 else v)             # clean the page white
    px = g.load(); w, h = g.size
    gelap = lambda x, y: px[x, y] < 110
    xs = [x for x in range(w) if sum(1 for y in range(0, h, 3) if gelap(x, y)) > 6]
    ys = [y for y in range(h) if sum(1 for x in range(0, w, 3) if gelap(x, y)) > 6]
    x0, x1, y0, y1 = xs[0], xs[-1], ys[0], ys[-1]
    mid = (x0 + x1) // 2
    rod = []                                                 # the rod: darkest column near the middle, in the upper half
    for yb in range(y0 + int((y1 - y0) * 0.22), y0 + int((y1 - y0) * 0.62), 40):
        rod.append(max((sum(1 for y in range(yb, yb + 40) if gelap(x, y)), -abs(x - mid), x) for x in range(mid - 45, mid + 45))[2])
    rod.sort(); sumbu = rod[len(rod) // 2]
    print('gunungan', (x0, y0, x1, y1), 'sumbu', sumbu, 'sebaran', rod[0], rod[-1])
    half = max(sumbu - x0, x1 - sumbu) + 6
    g = g.crop((sumbu - half, y0 - 6, sumbu + half, y1 + 6))
    lebar = 800                                              # stays inside the leaf on tall phones (object-fit: cover crops the outer edge)
    g = g.resize((lebar, round(g.height * lebar / g.width)), Image.LANCZOS)
    g = g.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    # the screen (kelir) lit by the lamp: warm in the middle, night at the edges
    cx, cy, R = W / 2, H * 0.47, 1120
    stops = [(0.0, (247, 232, 194)), (0.36, (231, 203, 148)), (0.60, (156, 110, 58)), (0.82, (58, 36, 18)), (1.0, (24, 14, 7))]
    def warna(t):
        for (a, ca), (b, cb) in zip(stops, stops[1:]):
            if t <= b:
                k = (t - a) / (b - a); return tuple(round(ca[i] + (cb[i] - ca[i]) * k) for i in range(3))
        return stops[-1][1]
    kecil = Image.new('RGB', (W // 8, H // 8)); kp = kecil.load()
    for y in range(kecil.height):
        for x in range(kecil.width):
            kp[x, y] = warna(min(1.0, math.hypot(x * 8 - cx, (y * 8 - cy) * 0.82) / R))
    layar = kecil.resize((W, H), Image.BICUBIC)
    # the gunungan is the shadow: page white shows the lit screen, ink becomes deep sogan
    bayang = Image.new('L', (W, H), 255)
    bayang.paste(g, ((W - g.width) // 2, round(H * 0.47 - g.height / 2)))
    tinta = Image.new('RGB', (W, H), (24, 14, 7))
    pint = Image.composite(layar, tinta, bayang)
    pint.save(out / 'lihat-pintu-utuh.png')
    daun = pint.crop((0, 0, W // 2, H))
    cermin = Image.new('RGB', (W, H)); cermin.paste(daun, (0, 0)); cermin.paste(ImageOps.mirror(daun), (W // 2, 0))
    cermin.save(out / 'lihat-pintu-cermin.png')
    simpan(daun, out / 'pintu.webp', 120)


if __name__ == '__main__':
    out = pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
    {'latar': latar, 'pintu': pintu}[sys.argv[1]](sys.argv[2], out)
