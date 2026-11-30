"""Download chosen Commons files (at most <width> px wide) and record their source data.
Usage: python -I unduh.py <out_dir (new, empty)> <width> <index.json> <n> [<n> ...]"""
import json, re, sys, time, pathlib, urllib.parse, urllib.request
UA = {'User-Agent': 'dk-art-research/1.0 (design research)'}
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
width = int(sys.argv[2]); rows = json.load(open(sys.argv[3], encoding='utf-8'))
catat = []
for n in map(int, sys.argv[4:]):
    r = rows[n]
    p = {'action': 'query', 'titles': r['title'], 'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': width, 'format': 'json'}
    d = json.load(urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p), headers=UA), timeout=40))
    ii = list(d['query']['pages'].values())[0]['imageinfo'][0]; m = ii['extmetadata']
    url = ii['thumburl'] if ii['width'] > width else ii['url']
    nama = f"{n:03d}-" + re.sub(r'[^A-Za-z0-9]+', '-', r['title'][5:45]).strip('-') + '.jpg'
    for coba in range(5):  # Commons answers 429 when asked too fast: wait longer each time
        try:
            (out / nama).write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=180).read()); break
        except Exception as e:  # noqa: BLE001
            if coba == 4: raise
            time.sleep(30 * (coba + 1))
    t = lambda k: re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', m.get(k, {}).get('value', ''))).strip()[:200]
    c = {'file': nama, 'judul': r['title'], 'halaman': ii['descriptionurl'], 'lisensi': t('LicenseShortName'), 'artis': t('Artist'),
         'tahun': t('DateTimeOriginal'), 'kredit': t('Credit'), 'asli': f"{ii['width']}x{ii['height']}"}
    catat.append(c); print(json.dumps(c, ensure_ascii=False), flush=True); time.sleep(7)
(out / 'sumber.json').write_text(json.dumps(catat, ensure_ascii=False, indent=1), encoding='utf-8')
