"""Cut the flowers out of the antique botanical plates and build the foreground layer (depan.webp, transparent).
Usage: python -I bunga.py <flora_dir> <adegan_dir>
Writes the cut-outs (potong-*.png), depan.webp, and lihat-depan.png (the layer over the background, to look at)."""
import io, sys, pathlib
import numpy as np
from scipy import ndimage
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

W, H = 1080, 1920


def potong(im, hapus=(), ungu=False, tebal=3, sisa=1, lubang=350):
    """Plate on white paper -> RGBA cut-out. White enclosed by ink stays only when it is small (lubang, in px):
    a petal or a highlight, not a gap between leaves. hapus: boxes in percent (x0, y0, x1, y1) wiped first
    (stamps, numbers, captions). ungu: wipe the purple library stamp by colour. sisa: how many largest pieces to keep."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    h, w = a.shape[:2]
    for x0, y0, x1, y1 in hapus:
        a[int(h * y0 / 100):int(h * y1 / 100), int(w * x0 / 100):int(w * x1 / 100)] = 255
    if ungu:
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        a[ndimage.binary_dilation((b - g > 22) & (r - g > 8), iterations=3)] = 255
    d = 255 - a.min(axis=2)                                   # distance from white
    tinta = d > 16
    tutup = ndimage.binary_dilation(tinta, iterations=tebal)  # close small gaps in outlines
    lab, _ = ndimage.label(~tutup)
    tepi = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    luas = ndimage.sum(np.ones_like(lab), lab, range(lab.max() + 1))
    kecil = np.isin(lab, [i for i in range(1, lab.max() + 1) if i not in tepi and luas[i] <= lubang])
    benda = tinta | (ndimage.binary_dilation(kecil, iterations=tebal + 1) & ~tinta & ndimage.binary_dilation(tinta, iterations=tebal + 2))
    lab2, n = ndimage.label(ndimage.binary_dilation(benda, iterations=5))
    if n > sisa:                                              # keep the largest pieces: loose studies and specks go
        besar = np.argsort(ndimage.sum(benda, lab2, range(1, n + 1)))[::-1][:sisa] + 1
        benda &= np.isin(lab2, besar)
    dalam = ndimage.distance_transform_edt(benda)
    alpha = benda.astype(np.float32)
    pinggir = benda & (dalam <= 1.5)
    alpha[pinggir] = np.clip((d[pinggir] - 8) / 46, 0, 1)
    al = alpha[..., None]
    rgb = np.where(al > 0.02, (a - (1 - al) * 255) / np.maximum(al, 0.02), 0).clip(0, 255)   # take the paper white out of edge pixels
    out = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    return out.crop(out.getbbox())


def selaras(im, jenuh=0.80, hangat=(250, 240, 216), terang=0.97):
    """Bring a bright modern scan toward the aged print: less saturated, warm paper tint."""
    r, g, b, al = im.split()
    rgb = ImageEnhance.Color(Image.merge('RGB', (r, g, b))).enhance(jenuh)
    rgb = ImageEnhance.Brightness(rgb).enhance(terang)
    rgb = Image.composite(Image.new('RGB', im.size, hangat), rgb, Image.new('L', im.size, 26))   # 10 % paper tint
    return Image.merge('RGBA', (*rgb.split(), al))


def tempel(kanvas, im, tinggi, kiri=None, kanan=None, bawah=None, putar=0, cermin=False):
    """Paste a cut-out scaled to `tinggi` px high; kiri/kanan/bawah are the edges it sits on (px, may be off-canvas)."""
    if cermin:
        im = ImageOps.mirror(im)
    if putar:
        im = im.rotate(putar, resample=Image.BICUBIC, expand=True)
        im = im.crop(im.getbbox())
    im = im.resize((round(im.width * tinggi / im.height), tinggi), Image.LANCZOS)
    x = kiri if kiri is not None else W - kanan - im.width
    y = H - bawah - im.height
    kanvas.alpha_composite(im, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0), min(im.width, W - x), min(im.height, H - y)))


def simpan(img, f, batas_kb):
    for q in range(88, 28, -3):
        b = io.BytesIO(); img.save(b, 'WEBP', quality=q, alpha_quality=85, method=6)
        if b.tell() <= batas_kb * 1024:
            f.write_bytes(b.getvalue()); print(f'{f.name} q{q} {b.tell() // 1024} KB'); return
    raise SystemExit(f'{f.name}: tetap di atas {batas_kb} KB')


def main():
    flora, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
    buka = lambda pola: Image.open(next(flora.glob(pola)))
    kenanga = potong(buka('022-*'), hapus=[(86, 0, 100, 10), (6, 78, 20, 88), (0, 90, 100, 100)], ungu=True)
    cempaka = potong(buka('010-*'))
    sambac = buka('002-*'); sw, sh = sambac.size
    melati1 = potong(sambac.crop((int(sw * .195), int(sh * .19), int(sw * .465), int(sh * .73))), tebal=4, lubang=9000)
    melati2 = potong(sambac.crop((int(sw * .555), int(sh * .14), int(sw * .80), int(sh * .67))), tebal=4, lubang=9000)
    for n, im in (('kenanga', kenanga), ('cempaka', cempaka), ('melati1', melati1), ('melati2', melati2)):
        im.save(out / f'potong-{n}.png'); print(n, im.size)
    kenanga, cempaka = selaras(kenanga), selaras(cempaka)
    melati1, melati2 = selaras(melati1, jenuh=0.85, terang=1.0), selaras(melati2, jenuh=0.85, terang=1.0)

    k = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    # melati only, low in the corners: white flowers against the dark ground of the print, the village stays visible
    tempel(k, melati2, 400, kiri=-40, bawah=-70, putar=-16)
    tempel(k, melati1, 330, kiri=150, bawah=-90, putar=-34)
    tempel(k, melati1, 420, kanan=-50, bawah=-80, putar=14, cermin=True)
    tempel(k, melati2, 320, kanan=170, bawah=-90, putar=32, cermin=True)
    # soft contact shadow under the whole bouquet so it sits in front of the print
    al = k.getchannel('A')
    bayang = Image.new('RGBA', (W, H), (30, 18, 9, 0)); bayang.putalpha(al.filter(ImageFilter.GaussianBlur(14)).point(lambda v: v * 0.38))
    depan = Image.alpha_composite(bayang, k)
    simpan(depan, out / 'depan.webp', 150)
    latar = Image.open(out / 'lihat-latar.png').convert('RGBA')
    Image.alpha_composite(latar, depan).convert('RGB').save(out / 'lihat-depan.png')
    kertas = Image.new('RGBA', (1500, 760), (244, 235, 214, 255)); x = 20
    for im in (kenanga, cempaka, melati1, melati2):
        t = im.copy(); t.thumbnail((440, 700)); kertas.alpha_composite(t, (x, 30)); x += t.width + 30
    kertas.convert('RGB').save(out / 'lihat-potongan.png')
    cek = Image.new('RGBA', (W, H), (70, 40, 20, 255)); Image.alpha_composite(cek, depan).convert('RGB').save(out / 'lihat-depan-gelap.png')


if __name__ == '__main__':
    main()
