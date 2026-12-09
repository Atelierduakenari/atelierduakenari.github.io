// Tes database iPadBooth Acara: schema Undangan Digital + perangkat bersama + booth.sql di PGlite (Postgres lokal).
// Jalankan: node --test uji.mjs  (memakai PGlite yang sudah dipasang di buku-tamu-digital/supabase/tes).
import { PGlite } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/index.js'
import { pgcrypto } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js'
import { readFileSync } from 'node:fs'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const f = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const O = '00000000-0000-0000-0000-0000000000a1', X = '00000000-0000-0000-0000-0000000000b2'
const ID = '11111111-2222-4333-8444-555555555555', SHARE = 'kodeBagikanTamu1234567'
const KEY = 'events/acara-a/ipadbooth-acara/2027-02-14/0d6f1c2e-aaaa-4bbb-8ccc-123456789abc.jpg'
let db, code

async function as(uid, sql, params = []) {
  return db.transaction(async (tx) => {
    if (uid === null) await tx.exec('set local role anon')
    else await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub', '${uid}', true)`)
    return (await tx.query(sql, params)).rows
  })
}
const err = async (p) => { try { await p } catch (e) { return String(e.message) } return 'NO_ERROR' }
const one = async (uid, sql, params) => Object.values((await as(uid, sql, params))[0])[0]
const add = (c = code, key = KEY, slug = 'acara-a') =>
  one(null, `select booth_photo_add($1,$2,$3,$4,$5,'foto','strip3',now())`, [slug, c, ID, SHARE, key])

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(f('../../../buku-tamu-digital/supabase/tes/shim.sql'))
  await db.exec('create schema if not exists extensions; grant usage on schema extensions to anon, authenticated;')
  await db.exec(f('../../../undangan-digital/supabase/schema.sql'))
  await db.exec(f('../../../bersama/supabase/perangkat.sql'))
  await db.exec(f('../booth.sql'))
  await db.exec(f('../booth.sql')) // aman dijalankan ulang
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await db.query('insert into pemilik(user_id) values ($1), ($2) on conflict do nothing', [O, X])   // hanya pemilik boleh membuat acara
  await as(O, `insert into events(slug, style, status, config) values ('acara-a', 'pixel', 'live', '{"names":["Laras","Bima"]}')`)
  await as(X, `insert into events(slug, style, status) values ('acara-b', 'pixel', 'live')`)
  code = await one(O, `select device_new('acara-a', 'iPad booth')`)
})

test('tamu tidak bisa membaca tabel booth; tabel booth_devices lama sudah tidak ada', async () => {
  assert.match(await err(as(null, `select * from booth_photos`)), /permission denied/)
  assert.equal(await one(O, `select to_regclass('public.booth_devices')::text`), null)
})

test('kode perangkat bersama membuka data acara; kode acara lain ditolak', async () => {
  const r = await one(null, `select booth_event('acara-a', $1)`, [code])
  assert.equal(r.slug, 'acara-a'); assert.deepEqual(r.config.names, ['Laras', 'Bima'])
  assert.equal(await one(null, `select booth_event('acara-b', $1)`, [code]), null)
  assert.match(await err(add('salahsalah')), /Kode perangkat salah/)
})

test('sebelum terunggah, halaman hasil menampilkan "dikirim"', async () => {
  assert.equal((await one(null, `select booth_photo_get($1, $2)`, [ID, SHARE])).status, 'dikirim')
})

test('catat foto idempoten, terhubung ke event_devices; tamu melihat lewat kode bagikan', async () => {
  assert.equal(await add(), true); assert.equal(await add(), true)
  assert.equal(await one(O, `select count(*)::int from booth_photos p join event_devices d on d.id = p.device_id`), 1)
  const g = await one(null, `select booth_photo_get($1, $2)`, [ID, SHARE])
  assert.equal(g.status, 'ada'); assert.equal(g.r2_key, KEY); assert.equal(g.slug, 'acara-a'); assert.equal(g.kredit, true)
  assert.equal((await one(null, `select booth_photo_get($1, 'salahsalahsalahsalah')`, [ID])).status, 'dikirim')
  assert.equal((await as(null, `select * from booth_gallery('acara-a', $1)`, [code])).length, 1)
})

test('r2-sign GET: hanya kode bagikan yang cocok untuk semua file, hanya service_role', async () => {
  const lihat = (slug, key, files) => db.transaction(async (tx) => {
    await tx.exec('set local role service_role')
    return Object.values((await tx.query('select booth_boleh_lihat($1,$2,$3)', [slug, key, files])).rows[0])[0]
  })
  assert.equal(await lihat('acara-a', SHARE, [KEY]), true)
  assert.equal(await lihat('acara-b', SHARE, [KEY]), false)
  assert.equal(await lihat('acara-a', 'salahsalahsalahsalah', [KEY]), false)
  assert.equal(await lihat('acara-a', SHARE, [KEY, KEY.replace('0d6f', '9999')]), false)
  assert.equal(await lihat('acara-a', SHARE, []), false)
  assert.equal(await lihat('acara-a', code, [KEY]), true)            // kode perangkat aktif: slideshow semua tablet
  assert.equal(await lihat('acara-b', code, [KEY]), false)           // kode perangkat acara lain
  assert.equal(await lihat('acara-a', code, ['events/acara-a/qr-digicam/2027-02-14/x.jpg']), false)
  assert.match(await err(as(null, 'select booth_boleh_lihat($1,$2,$3)', ['acara-a', SHARE, [KEY]])), /permission denied/)
})

test('path file harus di folder ipadbooth-acara milik acara itu', async () => {
  assert.match(await err(add(code, KEY.replace('acara-a', 'acara-b'))), /Lokasi file/)
  assert.match(await err(add(code, KEY.replace('ipadbooth-acara', 'qr-digicam'))), /Lokasi file/)
})

test('TV acara: booth_slideshow untuk anon, hanya acara berpaket booth, foto saja, kode QR Digicam boleh lihat file', async () => {
  const tv = (slug = 'acara-a', since = null) => one(null, `select booth_slideshow($1, $2)`, [slug, since])
  assert.equal(await tv(), null)                                           // belum membeli paket booth
  await as(O, `update events set config = config || '{"paket":{"ipadbooth-acara":{"pilihan":"stand"}}}' where slug = 'acara-a'`)
  const a = await tv()
  assert.deepEqual(a.items.map((x) => x.id), [ID]); assert.equal(a.items[0].r2_key, KEY); assert.equal(a.total, 1)
  assert.equal(await tv('acara-b'), null)                                  // acara lain
  assert.equal((await tv('acara-a', a.now)).items.length, 0)               // hanya yang lebih baru dari panggilan sebelumnya
  await one(null, `select booth_photo_add($1,$2,$3,$4,$5,'video','strip3',now())`,
    ['acara-a', code, '11111111-2222-4333-8444-666666666666', 'kodeVideoTamu12345678', KEY.replace('.jpg', '.webm')])
  assert.equal((await tv()).items.length, 1)                               // video tidak diputar di TV foto
  const tvKode = await one(O, `select device_new('acara-a', 'TV', 'qr-digicam')`)
  const lihat = (key) => db.transaction(async (tx) => { await tx.exec('set local role service_role')
    return Object.values((await tx.query('select booth_boleh_lihat($1,$2,$3)', ['acara-a', key, [KEY]])).rows[0])[0] })
  assert.equal(await lihat(tvKode), true)
  assert.equal(await lihat('kodeSalahSekali'), false)
  assert.match(await err(as(null, `select * from booth_photos`)), /permission denied/)   // tabel tetap tertutup untuk anon
})

test('tamu minta hapus: hilang dari galeri dan link', async () => {
  assert.equal(await one(null, `select booth_photo_delete($1, $2)`, [ID, SHARE]), true)
  assert.equal((await one(null, `select booth_photo_get($1, $2)`, [ID, SHARE])).status, 'dihapus')
  assert.equal((await as(null, `select * from booth_gallery('acara-a', $1)`, [code])).filter((r) => r.id === ID).length, 0)
})

test('TV acara: foto yang diminta hapus keluar dari antrean TV', async () => {
  const a = await one(null, `select booth_slideshow('acara-a', null)`)
  assert.equal(a.items.length, 0); assert.ok(a.hidden.includes(ID)); assert.equal(a.total, 0)
})

test('perangkat dicabut pemilik langsung berhenti', async () => {
  await as(O, `update event_devices set revoked = true`)
  assert.equal(await one(null, `select booth_event('acara-a', $1)`, [code]), null)
  assert.match(await err(add()), /Kode perangkat salah/)
})
