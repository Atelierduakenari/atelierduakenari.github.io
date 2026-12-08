"""Builds supabase/JALANKAN-PERTAMA.sql: every product's SQL in dependency order, plus the sample invitations.
Run from the repo root: python supabase/gabung.py   (then: node supabase/uji.mjs)"""
import json
import pathlib
import subprocess

root = pathlib.Path(__file__).resolve().parent.parent

def committed(p):
    # Read the committed version, so half-finished edits of other sessions never reach the bundle.
    return subprocess.run(['git', 'show', f'HEAD:{p}'], cwd=root, capture_output=True, check=True).stdout.decode('utf-8-sig').replace('\r\n', '\n')

PARTS = [  # order matters: core tables first, shared devices next, then products
    ('Undangan Digital: events, guests, rsvps, wishes', 'produk/undangan-digital/supabase/schema.sql'),
    ('Pintu Tamu: undangan khusus tamu yang diundang', 'produk/undangan-digital/supabase/pintu.sql'),
    ('Perangkat acara bersama (event_devices)', 'produk/bersama/supabase/perangkat.sql'),
    ('Foto & musik undangan (Supabase Storage)', 'supabase/penyimpanan.sql'),
    ('iPadBooth', 'produk/ipadbooth-acara/supabase/booth.sql'),
    ('Buku Tamu Digital', 'produk/buku-tamu-digital/supabase/guestbook.sql'),
    ('Serah Terima', 'produk/serah-terima/supabase/delivery.sql'),
    ('Telepon Pesan Suara', 'produk/telepon-pesan-suara/supabase/audio.sql'),
    ('QR Digicam', 'produk/qr-digicam/supabase/digicam.sql'),
    ('Lagu Acara (Virtual Vinyl Player)', 'produk/vinyl-player/supabase/vinyl.sql'),
]
out = ['-- ATELIER DUA KENARI · jalankan di SQL Editor project Supabase "dua-kenari". Aman diulang.',
       '-- File ini DIBUAT OTOMATIS oleh supabase/gabung.py dari SQL tiap produk. Jangan diedit langsung.', '']
# New Supabase projects may skip auto-granting tables to the API; signed-in owners still need them (RLS decides rows).
# This runs FIRST, so a product file can still take a right away afterwards (e.g. no DELETE on audio_messages). Anon gets nothing.
out += ['-- ===================== Hak akses API untuk pemilik yang login (baris tetap dijaga RLS; produk boleh mencabut sesudahnya)',
        'grant usage on schema public to anon, authenticated;',
        'alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;',
        'alter default privileges in schema public grant usage, select on sequences to authenticated;',
        'grant select, insert, update, delete on all tables in schema public to authenticated;',
        'grant usage, select on all sequences in schema public to authenticated;', '']
for title, p in PARTS:
    out += [f'-- ===================== {title} ({p})', committed(p), '']
out.append('-- ===================== Acara CONTOH untuk uji coba (boleh dihapus kapan saja)')
PRESET = json.loads(committed('produk/bersama/tema-preset.json'))
# Sample events get every service at its fullest option so each product can be tried in Supabase.
PAKET_CONTOH = {'undangan-digital': {'pilihan': 'personal'},
                'telepon-pesan-suara': {'pilihan': 'gagang', 'tambahan': ['film-suara', 'foto-penelepon', 'pesan-jauh']},
                'ipadbooth-acara': {'pilihan': 'keliling-stand', 'jam': 3, 'tambahan': ['video', 'cetak']}, 'qr-digicam': {'pilihan': 'album-tv'},
                'buku-tamu-digital': {'pilihan': 'polaroid'},
                'serah-terima': {'pilihan': 'standar'}}
contoh = subprocess.run(['git', 'ls-tree', '--name-only', 'HEAD', 'produk/undangan-digital/events/'], cwd=root,
                        capture_output=True, check=True, text=True).stdout.split()
for f in sorted(pathlib.PurePosixPath(x) for x in contoh if pathlib.PurePosixPath(x).name.startswith('contoh-')):
    ev = json.loads(committed(str(f)))
    slug, style = f.stem, ev.pop('style')
    guests = ev.pop('demo_guests', {})
    ev.pop('demo_wishes', None)
    # Missing theme keys fall back to the style's preset, so one sample looks the same in every product.
    base = {k: v for k, v in PRESET.get(style, {}).items() if k != 'nama'}
    ev['theme'] = {**base, **(ev.get('theme') or {})}
    ev['paket'] = {**PAKET_CONTOH, **(ev.get('paket') or {})}
    ev.setdefault('suka_ucapan', True); ev.setdefault('konfirmasi_hadiah', True)  # samples show likes, replies and gift confirmation live  # a sample's own packages win, every other service stays on for testing
    cfg = json.dumps(ev, ensure_ascii=False).replace("'", "''")
    out.append(f"insert into public.events(slug, style, config, status, owner) values ('{slug}', '{style}', '{cfg}'::jsonb, 'live', null) "
               "on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';")
    for code, g in guests.items():
        g = g if isinstance(g, dict) else {'name': g}  # demo_guests: "nama" or {name, grp, max}
        q = lambda v: 'null' if v is None else "'" + str(v).replace("'", "''") + "'"
        out.append(f"insert into public.guests(event_id, code, name, grp, max_pax) select id, {q(code)}, {q(g['name'])}, {q(g.get('grp'))}, "
                   f"{int(g['max']) if g.get('max') else 'null'} from public.events where slug = '{slug}' "
                   "on conflict (event_id, code) do update set name = excluded.name, grp = excluded.grp, max_pax = excluded.max_pax;")

target = root / 'supabase/JALANKAN-PERTAMA.sql'
target.write_text('\n'.join(out) + '\n', encoding='utf-8', newline='\n')
print('ok', target.stat().st_size, 'bytes,', len(PARTS), 'bagian')
