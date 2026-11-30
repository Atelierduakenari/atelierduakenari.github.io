// Tes database QR Digicam: schema Undangan + perangkat bersama + digicam.sql di PGlite (Postgres lokal).
// Jalankan dari folder ini: node --test uji.mjs   (memakai PGlite yang sudah terpasang di produk/buku-tamu-digital/supabase/tes)
import { readFileSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../../../../', import.meta.url))
const f = (p) => readFileSync(root + p, 'utf8')
const lib = root + 'produk/buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/'
const { PGlite } = await import(pathToFileURL(lib + 'index.js').href)
const { pgcrypto } = await import(pathToFileURL(lib + 'contrib/pgcrypto.js').href)

const O = '00000000-0000-0000-0000-0000000000a1', X = '00000000-0000-0000-0000-0000000000b2'
let db, code, codeB
async function as(uid, sql, params = []) {
  return db.transaction(async (tx) => {
    if (uid === null) await tx.exec('set local role anon')
    else await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub', '${uid}', true)`)
    return (await tx.query(sql, params)).rows
  })
}
const err = async (p) => { try { await p } catch (e) { return String(e.message) } return 'NO_ERROR' }
const one = async (uid, sql, params) => Object.values((await as(uid, sql, params))[0])[0]
const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const key = (n, slug = 'acara-a') => `events/${slug}/qr-digicam/2027-02-14/${uuid(n)}.jpg`
const reg = (sess, n, c = code, slug = 'acara-a') => one(null, 'select register_photo($1, $2, $3, $4)', [slug, c, sess, key(n, slug)])
const show = (since = null, slug = 'acara-a') => one(null, 'select get_slideshow($1, $2)', [slug, since])
const S1 = 'sesi-tamu-satu-0001', S2 = 'sesi-tamu-dua-00002'

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(f('produk/buku-tamu-digital/supabase/tes/shim.sql'))
  await db.exec(f('produk/undangan-digital/supabase/schema.sql'))
  await db.exec(f('produk/bersama/supabase/perangkat.sql'))
  await db.exec(f('produk/qr-digicam/supabase/digicam.sql'))
  await db.exec(f('produk/qr-digicam/supabase/digicam.sql')) // aman dijalankan ulang
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await db.query(`insert into pemilik(user_id) values ($1) on conflict do nothing`, [X]) // dua pemilik Atelier, acara masing-masing
  await as(O, `insert into events(slug, style, status, config) values ('acara-a', 'pixel', 'live', '{"digicam":{"shots":3},"paket":{"qr-digicam":{"pilihan":"album-tv"}}}'), ('acara-draft', 'pixel', 'draft', '{}'), ('acara-album', 'minimal', 'live', '{"paket":{"qr-digicam":{"pilihan":"album"}}}'), ('acara-tanpa', 'minimal', 'live', '{}')`)
  await as(X, `insert into events(slug, style, status, config) values ('acara-b', 'jawa', 'live', '{"digicam":{"approval":true},"paket":{"qr-digicam":{"pilihan":"album-tv"}}}')`)
  code = await one(O, `select device_new('acara-a', 'QR meja')`)
  codeB = await one(X, `select device_new('acara-b', 'QR meja')`)
})

test('tamu (anon) tidak bisa membaca atau menulis tabel langsung', async () => {
  assert.match(await err(as(null, 'select * from digicam_photos')), /permission denied/)
  assert.match(await err(as(null, `insert into digicam_photos(id, event_id, guest_session, r2_key) values ('${uuid(99)}', '${uuid(1)}', '${'a'.repeat(64)}', 'x')`)), /permission denied/)
})

test('kode QR salah atau acara draft ditolak', async () => {
  assert.match(await err(reg(S1, 1, 'salahkode')), /QR acara tidak dikenali/)
  assert.match(await err(reg(S1, 1, code, 'acara-draft')), /QR acara tidak dikenali/)
})

test('jepretan tercatat, hitungan jatah benar, kirim ulang tidak dihitung dua kali', async () => {
  assert.deepEqual(await reg(S1, 1), { used: 1, shots: 3 })
  assert.deepEqual(await reg(S1, 1), { used: 1, shots: 3 }, 'antrean offline mengirim ulang')
  assert.deepEqual(await reg(S1, 2), { used: 2, shots: 3 })
  assert.deepEqual(await reg(S1, 3), { used: 3, shots: 3 })
  assert.match(await err(reg(S1, 4)), /Rol film habis/)
  assert.deepEqual(await reg(S1, 3), { used: 3, shots: 3 }, 'kirim ulang foto lama tetap boleh saat jatah habis')
  assert.deepEqual(await reg(S2, 5), { used: 1, shots: 3 }, 'sesi lain punya jatah sendiri')
  const raw = await as(O, 'select guest_session from digicam_photos limit 1')
  assert.match(raw[0].guest_session, /^[0-9a-f]{64}$/, 'yang disimpan hanya hash sesi')
})

test('file acara lain, folder lain, atau milik sesi lain ditolak', async () => {
  assert.match(await err(one(null, 'select register_photo($1,$2,$3,$4)', ['acara-a', code, S2, key(6, 'acara-b')])), /Lokasi file/)
  assert.match(await err(one(null, 'select register_photo($1,$2,$3,$4)', ['acara-a', code, S2, `events/acara-a/ipadbooth-acara/2027-02-14/${uuid(7)}.jpg`])), /Lokasi file/)
  assert.match(await err(reg(S2, 1)), /Lokasi file/, 'r2_key milik sesi lain')
  assert.match(await err(reg('pendek', 8)), /Sesi tamu/)
})

test('slideshow: foto terbaru, since tidak mengulang, foto disembunyikan pemilik hilang', async () => {
  const a = await show()
  assert.equal(a.items.length, 4)
  assert.equal(a.total, 4, 'hitungan untuk layar TV')
  assert.equal((await show(a.now)).items.length, 0)
  assert.equal(await show(null, 'acara-draft'), null)
  assert.equal(await show(null, 'tidak-ada'), null)
  await as(O, `update digicam_photos set hidden = true where id = $1`, [uuid(2)])
  const b = await show()
  assert.equal(b.items.length, 3)
  assert.ok(b.hidden.includes(uuid(2)))
})

test('pemilik lain tidak bisa melihat atau mengubah foto acara ini', async () => {
  assert.equal((await as(X, 'select * from digicam_photos')).length, 0)
  await as(X, `update digicam_photos set hidden = false where id = $1`, [uuid(2)])
  assert.equal((await as(O, 'select hidden from digicam_photos where id = $1', [uuid(2)]))[0].hidden, true)
})

test('acara dengan persetujuan: foto baru tampil di TV setelah disetujui', async () => {
  assert.deepEqual(await reg(S1, 20, codeB, 'acara-b'), { used: 1, shots: 24 })
  const a = await show(null, 'acara-b')
  assert.equal(a.items.length, 0)
  assert.ok(a.hidden.includes(uuid(20)))
  await as(X, `update digicam_photos set approved = true where id = $1`, [uuid(20)])
  const b = await show(a.now, 'acara-b')
  assert.equal(b.items.length, 1, 'TV yang sudah berjalan ikut mendapat foto yang baru disetujui')
})

test('r2-sign: URL lihat hanya untuk foto acara ini yang sedang tampil, dengan kode QR yang benar', async () => {
  const lihat = (k, files) => db.transaction(async (tx) => {
    await tx.exec('set local role service_role')
    return (await tx.query('select digicam_boleh_lihat($1, $2, $3) as ok', ['acara-a', k, files])).rows[0].ok
  })
  assert.equal(await lihat(code, [key(1), key(3)]), true)
  assert.equal(await lihat('salahkode', [key(1)]), false)
  assert.equal(await lihat(code, [key(1), key(2)]), false, 'foto yang disembunyikan')
  assert.equal(await lihat(code, [key(20, 'acara-b')]), false, 'foto acara lain')
  assert.equal(await lihat(code, []), false)
  assert.match(await err(as(null, `select digicam_boleh_lihat('acara-a', '${code}', array['x'])`)), /permission denied/)
})

test('paket: tanpa qr-digicam kamera mati; paket album tanpa slideshow TV', async () => {
  const cTanpa = await one(O, `select device_new('acara-tanpa', 'QR meja')`)
  const cAlbum = await one(O, `select device_new('acara-album', 'QR meja')`)
  assert.match(await err(reg(S1, 30, cTanpa, 'acara-tanpa')), /belum aktif/)
  assert.deepEqual(await reg(S1, 31, cAlbum, 'acara-album'), { used: 1, shots: 24 })
  assert.equal(await show(null, 'acara-album'), null, 'paket album: TV tidak aktif')
  const ok = await db.transaction(async (tx) => { await tx.exec('set local role service_role'); return (await tx.query('select digicam_boleh_lihat($1,$2,$3) as ok', ['acara-album', cAlbum, [key(31, 'acara-album')]])).rows[0].ok })
  assert.equal(ok, true, 'album acara tetap bisa dilihat')
})

test('tamu minta hapus: semua fotonya hilang dari TV, sesi lain tidak terkena', async () => {
  assert.match(await err(one(null, 'select digicam_minta_hapus($1,$2,$3)', ['acara-a', 'salahkode', S2])), /QR acara/)
  const sebelum = (await show()).items.length
  assert.equal(await one(null, 'select digicam_minta_hapus($1,$2,$3)', ['acara-a', code, S2]), 1)
  assert.equal((await show()).items.length, sebelum - 1)
  const r = await as(O, 'select count(*)::int n from digicam_photos where delete_requested_at is not null')
  assert.equal(r[0].n, 1, 'hanya foto sesi S2 yang ditandai')
})

test('kode moderasi: pengantin melihat semua foto, sembunyikan/setujui tercatat di log', async () => {
  assert.match(await err(as(X, `select digicam_new_key('acara-a')`)), /tidak ditemukan/)
  const k = await one(O, `select digicam_new_key('acara-a')`)
  assert.match(k, /^[a-z0-9]{10}$/)
  assert.match(await err(one(null, 'select digicam_mod_list($1,$2)', ['acara-a', 'salahkode1'])), /Kode moderasi salah/)
  const list = await one(null, 'select digicam_mod_list($1,$2)', ['acara-a', k])
  assert.ok(list.items.some((x) => x.hidden), 'yang disembunyikan ikut terlihat oleh pengantin')
  const target = list.items.find((x) => !x.hidden).id
  await one(null, 'select digicam_mod_set($1,$2,$3,$4)', ['acara-a', k, target, 'hide'])
  const minta = list.items.find((x) => x.minta_hapus).id
  await one(null, 'select digicam_mod_set($1,$2,$3,$4)', ['acara-a', k, minta, 'show'])
  const after = await one(null, 'select digicam_mod_list($1,$2)', ['acara-a', k])
  assert.equal(after.items.find((x) => x.id === minta).hidden, true, 'permintaan hapus tamu tidak bisa dibatalkan')
  assert.equal(after.log[0].actor, 'kode moderasi')
  assert.ok(after.log.some((l) => l.actor === 'tamu'), 'minta hapus tamu tercatat')
  await one(null, 'select digicam_mod_approval($1,$2,$3)', ['acara-a', k, true])
  assert.equal((await one(null, 'select digicam_mod_list($1,$2)', ['acara-a', k])).approval, true)
  const lihat = await db.transaction(async (tx) => { await tx.exec('set local role service_role'); return (await tx.query('select digicam_boleh_lihat($1,$2,$3) as ok', ['acara-a', k, [key(2)]])).rows[0].ok })
  assert.equal(lihat, true, 'kode moderasi boleh melihat foto yang disembunyikan')
  assert.match(await err(as(null, 'select * from digicam_log')), /permission denied/)
})

test('label meja & misi tersimpan, dibersihkan, dan argumen lama (4) tetap jalan', async () => {
  const S3 = 'sesi-tamu-tiga-00003'
  await one(null, 'select register_photo($1,$2,$3,$4,$5,$6)', ['acara-b', codeB, S3, key(301, 'acara-b'), '  Meja 7\n', 'Foto bersama mempelai'])
  await one(null, 'select register_photo($1,$2,$3,$4,$5,$6)', ['acara-b', codeB, S3, key(302, 'acara-b'), 'x'.repeat(80), '   '])
  await reg(S3, 303, codeB, 'acara-b')
  const rows = await as(X, `select r2_key, table_label, mission from digicam_photos where guest_session = '${(await import('node:crypto')).createHash('sha256').update(S3).digest('hex')}' order by r2_key`)
  assert.deepEqual(rows.map((r) => [r.table_label, r.mission]), [['Meja 7', 'Foto bersama mempelai'], ['x'.repeat(40), null], [null, null]])
})
