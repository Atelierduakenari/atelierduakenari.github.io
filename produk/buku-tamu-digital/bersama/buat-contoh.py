# Membuat contoh.js dari undangan-digital/events/contoh-*.json supaya mockup jalan
# walau index.html dibuka dengan klik dua kali (file://, tanpa server). Jalankan ulang bila contoh undangan berubah:
#   python buat-contoh.py
import json, pathlib
here = pathlib.Path(__file__).parent
ev = {p.stem: json.loads(p.read_text(encoding='utf8')) for p in sorted((here / '../../undangan-digital/events').glob('contoh-*.json'))}
(here / 'contoh.js').write_text('// DIBUAT OTOMATIS oleh buat-contoh.py, jangan diedit manual. Isi contoh (CONTOH), bukan data sungguhan.\n'
  'window.BT_CONTOH = ' + json.dumps(ev, ensure_ascii=False, indent=1) + ';\n', encoding='utf8')
print('contoh.js:', ', '.join(ev))
