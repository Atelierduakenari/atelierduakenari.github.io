"""Builds supabase/JALANKAN-PERTAMA.sql: every product's SQL in dependency order, plus the sample invitations.
Run from the repo root: python supabase/gabung.py   (then: node supabase/uji.mjs)"""
import json
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent
PARTS = [  # order matters: core tables first, shared devices next, then products
    ('Undangan Digital: events, guests, rsvps, wishes', 'produk/undangan-digital/supabase/schema.sql'),
    ('Perangkat acara bersama (event_devices)', 'produk/bersama/supabase/perangkat.sql'),
    ('iPadBooth', 'produk/ipadbooth-acara/supabase/booth.sql'),
    ('Buku Tamu Digital', 'produk/buku-tamu-digital/supabase/guestbook.sql'),
    ('Serah Terima', 'produk/serah-terima/supabase/delivery.sql'),
    ('Telepon Pesan Suara', 'produk/telepon-pesan-suara/supabase/audio.sql'),
    ('QR Digicam', 'produk/qr-digicam/supabase/digicam.sql'),
]
out = ['-- ATELIER DUA KENARI · jalankan di SQL Editor project Supabase "dua-kenari". Aman diulang.',
       '-- File ini DIBUAT OTOMATIS oleh supabase/gabung.py dari SQL tiap produk. Jangan diedit langsung.', '']
for title, p in PARTS:
    out += [f'-- ===================== {title} ({p})', (root / p).read_text(encoding='utf-8-sig'), '']
out.append('-- ===================== Acara CONTOH untuk uji coba (boleh dihapus kapan saja)')
for f in sorted((root / 'produk/undangan-digital/events').glob('contoh-*.json')):
    ev = json.loads(f.read_text(encoding='utf-8-sig'))
    slug, style = f.stem, ev.pop('style')
    guests = ev.pop('demo_guests', {})
    ev.pop('demo_wishes', None)
    cfg = json.dumps(ev, ensure_ascii=False).replace("'", "''")
    out.append(f"insert into public.events(slug, style, config, status, owner) values ('{slug}', '{style}', '{cfg}'::jsonb, 'live', null) "
               "on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';")
    for code, name in guests.items():
        out.append(f"insert into public.guests(event_id, code, name) select id, '{code}', '{name.replace(chr(39), chr(39) * 2)}' "
                   f"from public.events where slug = '{slug}' on conflict (event_id, code) do update set name = excluded.name;")
target = root / 'supabase/JALANKAN-PERTAMA.sql'
target.write_text('\n'.join(out) + '\n', encoding='utf-8')
print('ok', target.stat().st_size, 'bytes,', len(PARTS), 'bagian')
