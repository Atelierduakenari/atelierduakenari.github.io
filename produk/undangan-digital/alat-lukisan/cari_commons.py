"""Search Wikimedia Commons for candidate source art and build a contact sheet to look at.
Usage: python -I cari_commons.py <out_dir (new, empty)> <query> [<query> ...]
Writes NNN.jpg thumbnails, index.json (title, size, licence, artist, date, page, original url) and lembar.jpg."""
import json, re, sys, time, pathlib, urllib.parse, urllib.request
from PIL import Image, ImageDraw

API = 'https://commons.wikimedia.org/w/api.php'
UA = {'User-Agent': 'dk-art-research/1.0 (design research)'}


def ambil(url, tries=3):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40) as r:
                return r.read()
        except Exception as e:  # noqa: BLE001 - network hiccup: wait and retry
            if i == tries - 1:
                raise
            time.sleep(2 + i * 3)


def teks(v):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', (v or {}).get('value', '') or '')).strip()[:90]


def cari(q, limit):
    p = {'action': 'query', 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': 360, 'format': 'json'}
    if q.startswith('cat:'):  # every file of one category
        p.update({'generator': 'categorymembers', 'gcmtitle': 'Category:' + q[4:], 'gcmtype': 'file', 'gcmlimit': 60})
    else:
        p.update({'generator': 'search', 'gsrsearch': f'{q} filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': limit})
    d = json.loads(ambil(f'{API}?{urllib.parse.urlencode(p)}'))
    pages = sorted((d.get('query') or {}).get('pages', {}).values(), key=lambda x: x.get('index', 0))
    for pg in pages:
        ii = (pg.get('imageinfo') or [{}])[0]
        m = ii.get('extmetadata') or {}
        yield {'q': q, 'title': pg.get('title', ''), 'w': ii.get('width'), 'h': ii.get('height'), 'thumb': ii.get('thumburl'),
               'url': ii.get('url'), 'page': ii.get('descriptionurl'), 'lisensi': teks(m.get('LicenseShortName')),
               'artis': teks(m.get('Artist')), 'tahun': teks(m.get('DateTimeOriginal')), 'kredit': teks(m.get('Credit'))}


def main():
    out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    limit = 10
    rows, seen = [], set()
    for q in sys.argv[2:]:
        try:
            for r in cari(q, limit):
                if r['title'] in seen or not r['thumb'] or (r['w'] or 0) < 1000:
                    continue
                seen.add(r['title']); rows.append(r)
        except Exception as e:  # noqa: BLE001
            print('gagal cari', q, e)
        time.sleep(0.4)
    for i, r in enumerate(rows):
        try:
            (out / f'{i:03d}.jpg').write_bytes(ambil(r['thumb']))
        except Exception as e:  # noqa: BLE001
            r['gagal'] = str(e)
        time.sleep(0.15)
    (out / 'index.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding='utf-8')
    # contact sheet: 6 columns, each cell 240x270 with the index number and licence
    cols, cw, ch = 6, 240, 270
    sheet = Image.new('RGB', (cols * cw, ((len(rows) + cols - 1) // cols) * ch), '#222')
    d = ImageDraw.Draw(sheet)
    for i, r in enumerate(rows):
        x, y = (i % cols) * cw, (i // cols) * ch
        try:
            im = Image.open(out / f'{i:03d}.jpg').convert('RGB'); im.thumbnail((cw - 8, ch - 44))
            sheet.paste(im, (x + (cw - im.width) // 2, y + 4))
        except Exception:  # noqa: BLE001
            pass
        d.text((x + 4, y + ch - 38), f"#{i} {r['w']}x{r['h']}", fill='#fff')
        d.text((x + 4, y + ch - 24), (r['lisensi'] or '?')[:34], fill='#9f9' if re.search(r'public domain|cc0|pd', r['lisensi'] or '', re.I) else '#fc6')
        d.text((x + 4, y + ch - 12), (r['tahun'] or '')[:20] + ' ' + (r['artis'] or '')[:18], fill='#ccc')
    sheet.save(out / 'lembar.jpg', quality=80)
    print(len(rows), 'kandidat ->', out / 'lembar.jpg')


if __name__ == '__main__':
    main()
