// Uji pindahan data Kenari ujung ke ujung, di dua database PGlite tiruan (tidak pernah ke database asli):
// project lama (schema public) --langkah 2--> penerima (langkah 1) --langkah 3--> schema kenari --langkah 4--> bersih; lalu BATAL.
// Jalankan dari akar repo: node supabase/pindah/uji-pindah.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pathToFileURL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const proj = fileURLToPath(new URL('../..', import.meta.url)).replace(/[\/]$/, '');
const baca = (p) => readFileSync(`${proj}/${p}`, 'utf8');
const pg = `${proj}/produk/buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist`;
const { PGlite } = await import(pathToFileURL(`${pg}/index.js`).href);
const { pgcrypto } = await import(pathToFileURL(`${pg}/contrib/pgcrypto.js`).href);

async function dbBaru() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(baca('produk/buku-tamu-digital/supabase/tes/shim.sql'));
  await db.exec(`create schema if not exists extensions; create extension if not exists pgcrypto with schema extensions;
    create or replace function auth.role() returns text language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), current_user::text) $$;
    create schema storage;
    create table storage.buckets (id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id), name text, owner uuid);
    alter table storage.objects enable row level security;
    create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;
    grant usage on schema storage to anon, authenticated, service_role;
    grant all on storage.objects, storage.buckets to anon, authenticated, service_role;`);
  return db;
}
const sebagai = async (db, peran, uid, q, p) => {
  await db.exec(`set role ${peran}` + (uid ? `; set request.jwt.claim.sub = '${uid}'` : ''));
  try { return await db.query(q, p); } finally { await db.exec('reset role; reset request.jwt.claim.sub'); }
};
const n = async (db, q) => (await db.query(q)).rows[0].n;

// ---------- Project lama, dengan data uji ----------
const A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const lama = await dbBaru();
await lama.exec(baca('supabase/JALANKAN-PERTAMA.sql'));
await lama.query(`insert into auth.users(id, email) values ($1, 'Pemilik@Kenari.example')`, [A]); // pemilik pertama, mengambil acara contoh
await lama.query(`insert into auth.users(id, email) values ($1, 'istri@kenari.example')`, [B]);
await lama.query(`insert into pemilik(user_id) values ($1)`, [B]);
await lama.query(`insert into events(slug, style, config, status, owner) values ('nikah-uji', 'jawa', '{"names":["Ayu","Bayu"]}', 'live', $1)`, [A]);
await lama.exec(`insert into guests(event_id, code, name) select id, 'tamu0001', 'Om Joko' from events where slug = 'nikah-uji';
  insert into guests(event_id, code, name) select id, 'tamu0002', 'Tante Sri' from events where slug = 'nikah-uji';`);
await sebagai(lama, 'anon', null, `select public.submit_rsvp('nikah-uji', 'tamu0001', 'x', 'yes', 2)`);
await sebagai(lama, 'anon', null, `select public.submit_wish('nikah-uji', 'tamu0002', 'x', 'Bahagia selalu', false, '')`);
const jumlahLama = {};
for (const t of ['events', 'guests', 'rsvps', 'wishes', 'pemilik']) jumlahLama[t] = await n(lama, `select count(*)::int n from public.${t}`);

// Langkah 2 tanpa internet: bagian yang akan dikirim dibuat oleh fungsi yang sama dengan file aslinya.
const kirim = baca('supabase/pindah/2-KIRIM-DARI-LAMA.sql');
await lama.exec(kirim.slice(kirim.indexOf('-- [bagian]'), kirim.indexOf('-- [kirim]')));
const bagian = (await lama.query(`select bagian, isi from pg_temp.kenari_bagian()`)).rows;
assert.ok(bagian.some((b) => b.bagian === 'tabel:events') && bagian.some((b) => b.bagian === 'auth') && bagian.some((b) => b.bagian === 'fungsi_def'));
assert.ok(!JSON.stringify(bagian.find((b) => b.bagian === 'auth').isi).includes('password'), 'kata sandi tidak ikut terkirim');

// ---------- Project Usaha (tiruan Koi + schema kenari + penerima) ----------
const baru = await dbBaru();
await baru.exec(`create table public.pos_notas (id uuid primary key default gen_random_uuid(), total int);
  create table public.cb_tas (id uuid primary key default gen_random_uuid(), nama text not null);
  insert into public.pos_notas(total) values (15000); insert into public.cb_tas(nama) values ('Tas Koi');
  insert into storage.buckets(id, name) values ('cek-barang', 'cek-barang');`);
await baru.exec(baca('supabase/JALANKAN-DI-USAHA.sql'));
await assert.rejects(baru.exec(baca('supabase/JALANKAN-PERTAMA.sql')), /project bersama Usaha Koi & Kenari/, 'bundel lama menolak berjalan di project Usaha');
const KUNCI = 'uji-' + Math.random().toString(36).slice(2), HASH = createHash('sha256').update(KUNCI).digest('hex');
await baru.exec(baca('supabase/pindah/1-PENERIMA.sql').replaceAll('__HASH__', HASH).replaceAll('__SAMPAI__', '2999-01-01 00:00+08'));
const C = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', D = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
await baru.query(`insert into auth.users(id, email) values ($1, 'pemilik@kenari.example')`, [C]); // akun yang sama, id berbeda
const terima = async (k, b, isi) => (await sebagai(baru, 'anon', null, `select public.kenari_terima_impor($1, $2, $3) h`, [k, b, JSON.stringify(isi)])).rows[0].h;
assert.equal(await terima('salah', 'auth', []), 'kunci salah');
assert.equal(await terima(KUNCI, 'laporan', {}), 'bagian salah');
for (const b of bagian) assert.equal(await terima(KUNCI, b.bagian, b.isi), 'ok', b.bagian);
await assert.rejects(sebagai(baru, 'anon', null, `select * from kenari._impor`), /permission denied/);
await assert.rejects(sebagai(baru, 'authenticated', C, `select * from kenari._impor`), /permission denied/);

// Langkah 3: akun istri belum ada -> ditolak, tidak ada yang berubah.
const terapkan = baca('supabase/pindah/3-TERAPKAN.sql');
await assert.rejects(baru.exec(terapkan), /istri@kenari\.example/);
assert.equal(await n(baru, `select count(*)::int n from kenari.events where owner is not null`), 0, 'gagal = tidak ada yang berubah');
await baru.query(`insert into auth.users(id, email) values ($1, 'istri@kenari.example')`, [D]);
const hasil = await baru.exec(terapkan);
console.log('laporan:', hasil.at(-1).rows[0].laporan);
for (const t of Object.keys(jumlahLama)) assert.equal(await n(baru, `select count(*)::int n from kenari.${t}`), jumlahLama[t], `jumlah ${t}`);
assert.deepEqual((await baru.query(`select user_id from kenari.pemilik order by 1`)).rows.map((r) => r.user_id), [C, D]);
assert.equal(await n(baru, `select count(*)::int n from kenari.events where owner is distinct from '${C}'`), 0, 'semua acara milik akun pemilik di project baru');
assert.equal(await n(baru, `select count(*)::int n from (select slug from kenari.events group by slug having count(*) > 1) x`), 0, 'acara contoh tidak dobel');
assert.equal((await sebagai(baru, 'authenticated', C, `select count(*)::int n from kenari.guests g join kenari.events e on e.id = g.event_id where e.slug = 'nikah-uji'`)).rows[0].n, 2);
assert.equal((await sebagai(baru, 'authenticated', D, `select count(*)::int n from kenari.guests`)).rows[0].n, 0, 'pemilik kedua melihat acaranya sendiri saja');
await baru.exec(`set search_path to kenari, public, extensions`);
const ev = (await sebagai(baru, 'anon', null, `select kenari.get_event('nikah-uji', 'tamu0001') e`)).rows[0].e;
assert.equal(ev.guest_name, 'Om Joko');
await sebagai(baru, 'anon', null, `select kenari.submit_wish('nikah-uji', 'tamu0001', 'x', 'Selamat dari project baru', false, '')`);
await baru.exec(`reset search_path`);
assert.equal(await n(baru, `select count(*)::int n from public.pos_notas`), 1, 'data Koi utuh');

// Langkah 4 lalu BATAL.
await baru.exec(baca('supabase/pindah/4-BERSIHKAN.sql'));
assert.equal(await n(baru, `select (to_regclass('kenari._impor') is null and to_regprocedure('public.kenari_terima_impor(text,text,jsonb)') is null)::int n`), 1);
await baru.exec(baca('supabase/BATAL-USAHA.sql'));
assert.equal(await n(baru, `select (to_regnamespace('kenari') is null)::int n`), 1);
assert.deepEqual((await baru.query(`select id from storage.buckets order by 1`)).rows.map((r) => r.id), ['cek-barang']);
assert.equal(await n(baru, `select count(*)::int n from public.cb_tas`), 1, 'Cek Barang Koi utuh setelah BATAL');
console.log('OK: kirim (tanpa kata sandi) -> terima berkunci -> terapkan (akun lewat email, contoh diganti, jumlah cocok) -> bersihkan -> BATAL; data Koi utuh');
