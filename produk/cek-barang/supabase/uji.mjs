// Uji SQL Cek Barang di PGlite lokal (tidak pernah menyentuh Supabase asli). Jalankan: node produk/cek-barang/supabase/uji.mjs
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const proj = fileURLToPath(new URL('../../..', import.meta.url)).replace(/[\/]$/, '');
const pg = `${proj}/produk/buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist`;
const { PGlite } = await import(pathToFileURL(`${pg}/index.js`).href);
const { pgcrypto } = await import(pathToFileURL(`${pg}/contrib/pgcrypto.js`).href);
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(readFileSync(`${proj}/produk/buku-tamu-digital/supabase/tes/shim.sql`, 'utf8'));
await db.exec(`create schema if not exists extensions; create extension if not exists pgcrypto with schema extensions;
  create or replace function auth.role() returns text language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), current_user::text) $$;
  create schema storage; grant usage on schema storage to anon, authenticated;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text, created_at timestamptz default now());
  alter table storage.objects enable row level security; grant all on storage.objects to anon, authenticated;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name, '/'))[1:greatest(cardinality(string_to_array(name, '/')) - 1, 0)] $$;`);
await db.exec(readFileSync(`${proj}/produk/undangan-digital/supabase/schema.sql`, 'utf8'));
const sql = readFileSync(new URL('cek-barang.sql', import.meta.url), 'utf8');
await db.exec(sql);
await db.exec(sql); // aman diulang

const P = '11111111-1111-1111-1111-111111111111', L = '22222222-2222-2222-2222-222222222222';
await db.query(`insert into auth.users(id, email) values ($1,'p@x'), ($2,'l@x')`, [P, L]); // P = pemilik pertama
const sebagai = async (role, uid, q, p) => { await db.exec(`set role ${role}; set request.jwt.claim.sub = '${uid || ''}'`); try { return (await db.query(q, p)).rows; } finally { await db.exec('reset role; reset request.jwt.claim.sub'); } };
const pem = (q, p) => sebagai('authenticated', P, q, p), lain = (q, p) => sebagai('authenticated', L, q, p), anon = (q, p) => sebagai('anon', null, q, p);
const satu = async (f, q, p) => Object.values((await f(q, p))[0])[0];

// jadwal bawaan sekali saja; draf daftar barang hanya sekali, semuanya bertanda draf
assert.equal(await satu(pem, `select count(*)::int from cb_jadwal`), 2);
assert.equal(await satu(pem, `select count(*)::int from cb_tas where nama like '(draf)%'`), 5);
assert.equal(await satu(pem, `select count(*)::int from cb_barang where catatan not like 'draf%'`), 0);
await pem(`update cb_tas set arsip = true`); // uji di bawah memakai tas baru

// pemilik mengatur tas & barang; akun lain dan anon tidak bisa
const tas = await satu(pem, `insert into cb_tas(nama, tempat) values ('Tas iPad 1','Lemari A') returning id`);
const [b1, b2, b3] = [];
const ipad = await satu(pem, `insert into cb_barang(tas_id, nama, jumlah) values ($1,'iPad',2) returning id`, [tas]);
const tri = await satu(pem, `insert into cb_barang(tas_id, nama) values ($1,'Tripod') returning id`, [tas]);
const kab = await satu(pem, `insert into cb_barang(tas_id, nama) values ($1,'Kabel') returning id`, [tas]);
await assert.rejects(lain(`insert into cb_tas(nama) values ('x')`), /row-level security/);
assert.equal((await lain(`select * from cb_tas`)).length, 0);
await assert.rejects(anon(`select * from cb_tas`), /permission denied/);
await assert.rejects(pem(`delete from cb_barang where id = $1`, [kab]), /permission denied/); // tidak dihapus, diarsipkan
await assert.rejects(pem(`insert into cb_barang(tas_id, nama, jumlah) values ($1,'x',0)`, [tas]), /check/);

// kode kru
const kode = await satu(pem, `select cb_kru_baru('Kru Satu')`);
await assert.rejects(lain(`select cb_kru_baru('x')`), /Khusus pemilik/);
await assert.rejects(anon(`select cb_data('salahsalah')`), /Kode kru salah/);
const d = await satu(anon, `select cb_data($1)`, [kode]);
assert.equal(d.nama, 'Kru Satu'); assert.equal(d.tas[0].barang.length, 3); assert.equal(d.jadwal.length, 2);
await assert.rejects(anon(`select kode_hash from cb_kru`), /permission denied/);

// unggah: token sah boleh, folder karangan ditolak
const tok = await satu(anon, `select cb_mulai($1)`, [kode]);
assert.match(tok, /^t[0-9a-f]{32}$/);
const id = 'aaaaaaaa-0000-4000-8000-000000000001';
const f0 = `cek/${tok}/${id}-0.jpg`, f1 = `cek/${tok}/${id}-1.jpg`;
await anon(`insert into storage.objects(bucket_id, name) values ('cek-barang',$1), ('cek-barang',$2)`, [f0, f1]);
await assert.rejects(anon(`insert into storage.objects(bucket_id, name) values ('cek-barang','cek/tdeadbeefdeadbeefdeadbeefdeadbeef/x-0.jpg')`), /row-level security/);
await assert.rejects(anon(`insert into storage.objects(bucket_id, name) values ('cek-barang','patokan/x.jpg')`), /row-level security/);
await assert.rejects(anon(`select name from storage.objects`).then((r) => assert.equal(r.length, 1)), /./); // anon tidak bisa melihat foto

const cek = (o) => JSON.stringify({ id, tas, jadwal: d.jadwal[0].id, foto: f0, waktu_hp: new Date().toISOString(), dimuat: d.sekarang,
  barang: [{ id: ipad, status: 'ada', ada: 1 }, { id: tri, status: 'rusak', catatan: 'kaki patah', foto: f1 }, { id: kab, status: 'hilang' }], ...o });
await assert.rejects(anon(`select cb_kirim($1,$2)`, [kode, cek({ barang: [{ id: ipad, status: 'ada' }] })]), /belum dicentang: Kabel|belum dicentang: Tripod/);
await assert.rejects(anon(`select cb_kirim($1,$2)`, [kode, cek({ barang: [{ id: ipad, status: 'ada', ada: 5 }, { id: tri, status: 'ada' }, { id: kab, status: 'ada' }] })]), /harus 0 sampai 2/);
await assert.rejects(anon(`select cb_kirim($1,$2)`, [kode, cek({ barang: [{ id: ipad, status: 'ada' }, { id: tri, status: 'rusak', foto: f1 }, { id: kab, status: 'ada' }] })]), /catatan untuk barang rusak/);
await assert.rejects(anon(`select cb_kirim($1,$2)`, [kode, cek({ foto: `cek/${tok}/${id}-9.jpg` })]), /belum terunggah/);
await assert.rejects(anon(`select cb_kirim($1,$2)`, [kode, cek({ barang: [{ id: ipad, status: 'ada' }, { id: tri, status: 'rusak', catatan: 'x', foto: f0 }, { id: kab, status: 'ada' }] })]), /Foto barang rusak/);
const r1 = await satu(anon, `select cb_kirim($1,$2)`, [kode, cek()]);
assert.equal(r1.status, 'baru');
const r2 = await satu(anon, `select cb_kirim($1,$2)`, [kode, cek()]); // kirim 2x
assert.equal(r2.status, 'sudah');
assert.equal(await satu(pem, `select count(*)::int from cb_cek`), 1);
assert.equal(await satu(pem, `select oleh_nama from cb_cek`), 'Kru Satu'); // nama dari server, bukan dari HP
// kru lain tidak bisa memakai foto kru ini
const kode2 = await satu(pem, `select cb_kru_baru('Kru Dua')`);
await assert.rejects(anon(`select cb_kirim($1,$2)`, [kode2, cek({ id: 'aaaaaaaa-0000-4000-8000-000000000002' })]), /belum terunggah/);

// ringkasan pemilik
const rk = await satu(pem, `select cb_ringkas()`);
assert.equal(rk.cek.length, 1); assert.equal(rk.cek[0].masalah.length, 3); // iPad kurang 1, tripod rusak, kabel hilang
assert.equal(rk.masalah.length, 3); assert.equal(rk.belum.length, 0); // jadwal Kenari bukan harian, tidak ada acara hari ini
await assert.rejects(anon(`select cb_ringkas()`), /permission denied/);
await assert.rejects(lain(`select cb_ringkas()`), /Khusus pemilik/);
await pem(`update cb_jadwal set harian = true`);
assert.equal((await satu(pem, `select cb_ringkas()`)).belum.length, 1); // jadwal ke-2 belum
// kode dicabut
await pem(`update cb_kru set aktif = false where nama = 'Kru Satu'`);
await assert.rejects(anon(`select cb_data($1)`, [kode]), /Kode kru salah/);
console.log('cek-barang SQL: semua uji lulus');
