// Tes database iPadBooth Acara: schema Undangan Digital + booth.sql di PGlite (Postgres lokal).
// Jalankan: node --test uji.mjs  (memakai PGlite yang sudah dipasang di buku-tamu-digital/supabase/tes).
import { PGlite } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/index.js'
import { pgcrypto } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js'
import { readFileSync } from 'node:fs'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const f = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const O = '00000000-0000-0000-0000-0000000000a1', X = '00000000-0000-0000-0000-0000000000b2'
const ID = '11111111-2222-4333-8444-555555555555', SHARE = 'kodeBagikanTamu1234567'
const KEY = `events/acara-a/ipadbooth/2027-02-14/${ID}.jpg`
let db, token

async function as(uid, sql, params = []) {
  return db.transaction(async (tx) => {
    if (uid === null) await tx.exec('set local role anon')
    else await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub', '${uid}', true)`)
    return (await tx.query(sql, params)).rows
  })
}
const err = async (p) => { try { await p } catch (e) { return String(e.message) } return 'NO_ERROR' }
const one = async (uid, sql, params) => Object.values((await as(uid, sql, params))[0])[0]

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(f('../../../buku-tamu-digital/supabase/tes/shim.sql'))
  await db.exec('create schema if not exists extensions; grant usage on schema extensions to anon, authenticated;')
  await db.exec(f('../../../undangan-digital/supabase/schema.sql'))
  await db.exec(f('../booth.sql'))
  await db.exec(f('../booth.sql')) // aman dijalankan ulang
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await as(O, `insert into events(slug, style, status, config) values ('acara-a', 'pixel', 'live', '{"names":["Laras","Bima"]}')`)
  await as(X, `insert into events(slug, style, status) values ('acara-b', 'pixel', 'live')`)
})

test('tamu tidak bisa membaca tabel booth langsung', async () => {
  for (const t of ['booth_devices', 'booth_photos'])
    assert.match(await err(as(null, `select * from ${t}`)), /permission denied/, t)
})

test('hanya pemilik acara yang bisa membuat kode perangkat', async () => {
  assert.match(await err(as(X, `select booth_new_device('acara-a')`)), /tidak ditemukan/)
  assert.match(await err(as(null, `select booth_new_device('acara-a')`)), /permission denied/)
})

test('kode perangkat sekali pakai, ditukar token; data acara ikut', async () => {
  const code = await one(O, `select booth_new_device('acara-a', 'iPad 1')`)
  assert.equal(code.length, 8)
  assert.match(await err(as(null, `select booth_pair('acara-b', $1)`, [code])), /salah/)
  const r = await one(null, `select booth_pair('acara-a', $1)`, [code])
  token = r.token
  assert.equal(r.slug, 'acara-a'); assert.deepEqual(r.config.names, ['Laras', 'Bima'])
  assert.match(await err(as(null, `select booth_pair('acara-a', $1)`, [code])), /sudah dipakai/)
  const raw = await one(O, `select token_hash from booth_devices limit 1`)
  assert.notEqual(raw, token) // hanya hash yang disimpan
})

test('sebelum terunggah, halaman hasil menampilkan "dikirim"', async () => {
  assert.equal((await one(null, `select booth_photo_get($1, $2)`, [ID, SHARE])).status, 'dikirim')
})

test('izin unggah r2-sign hanya untuk folder acara perangkat itu', async () => {
  assert.equal(await one(null, `select booth_boleh_unggah($1, $2)`, [token, KEY]), true)
  assert.equal(await one(null, `select booth_boleh_unggah($1, $2)`, [token, KEY.replace('acara-a', 'acara-b')]), false)
  assert.equal(await one(null, `select booth_boleh_unggah($1, $2)`, ['x'.repeat(48), KEY]), false)
})

test('catat foto idempoten; tamu melihat lewat kode bagikan', async () => {
  const add = () => one(null, `select booth_photo_add($1,$2,$3,$4,'foto','strip3',now())`, [token, ID, SHARE, KEY])
  assert.equal(await add(), true); assert.equal(await add(), true)
  assert.equal(await one(O, `select count(*)::int from booth_photos`), 1)
  const g = await one(null, `select booth_photo_get($1, $2)`, [ID, SHARE])
  assert.equal(g.status, 'ada'); assert.equal(g.r2_key, KEY)
  assert.equal((await one(null, `select booth_photo_get($1, 'salahsalahsalahsalah')`, [ID])).status, 'dikirim')
  assert.equal(await one(null, `select booth_boleh_lihat($1, $2)`, [`${ID}.${SHARE}`, KEY]), true)
  assert.equal(await one(null, `select booth_boleh_lihat($1, $2)`, [`${ID}.salah`, KEY]), false)
  assert.equal((await as(null, `select * from booth_gallery($1)`, [token])).length, 1)
})

test('path file harus sesuai id foto dan folder acara', async () => {
  const id2 = '22222222-2222-4333-8444-555555555555'
  assert.match(await err(as(null, `select booth_photo_add($1,$2,$3,$4,'foto','single',now())`,
    [token, id2, SHARE, KEY])), /Lokasi file/)
})

test('tamu minta hapus: hilang dari galeri dan link', async () => {
  assert.equal(await one(null, `select booth_photo_delete($1, $2)`, [ID, SHARE]), true)
  assert.equal((await one(null, `select booth_photo_get($1, $2)`, [ID, SHARE])).status, 'dihapus')
  assert.equal((await as(null, `select * from booth_gallery($1)`, [token])).length, 0)
  assert.equal(await one(null, `select booth_boleh_lihat($1, $2)`, [`${ID}.${SHARE}`, KEY]), false)
})

test('perangkat dicabut pemilik langsung berhenti', async () => {
  await as(O, `update booth_devices set revoked = true`)
  assert.equal(await one(null, `select booth_event($1)`, [token]), null)
  assert.match(await err(as(null, `select booth_photo_add($1,$2,$3,$4,'foto','single',now())`, [token, ID, SHARE, KEY])), /tidak dikenal/)
})
