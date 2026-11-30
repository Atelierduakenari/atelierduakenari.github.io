// Tes database Wawancara Tamu di PGlite. Jalankan: node --test uji-wawancara.mjs
import { PGlite } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/index.js'
import { pgcrypto } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js'
import { readFileSync } from 'node:fs'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const f = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const O = '00000000-0000-0000-0000-0000000000a1', X = '00000000-0000-0000-0000-0000000000b2'
const ID = '11111111-2222-4333-8444-555555555555', ID2 = '11111111-2222-4333-8444-666666666666'
const KEY = 'events/acara-a/ipadbooth-acara/2027-02-14/0d6f1c2e-aaaa-4bbb-8ccc-123456789abc.webm'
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
const add = (o = {}) => { const a = { slug: 'acara-a', code, id: ID, key: KEY, izin: true, promo: false, ...o }
  return one(null, `select wawancara_add($1,$2,$3,$4,'Bagaimana mereka bertemu?','Rina','teman',42.5,$5,$6,now())`,
    [a.slug, a.code, a.id, a.key, a.izin, a.promo]) }

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(f('../../../buku-tamu-digital/supabase/tes/shim.sql'))
  await db.exec('create schema if not exists extensions; grant usage on schema extensions to anon, authenticated;')
  await db.exec(f('../../../undangan-digital/supabase/schema.sql'))
  await db.exec(f('../../../bersama/supabase/perangkat.sql'))
  await db.exec(f('../booth.sql'))
  await db.exec(f('../wawancara.sql'))
  await db.exec(f('../wawancara.sql')) // aman dijalankan ulang
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await as(O, `insert into events(slug, style, status, config) values ('acara-a', 'jawa', 'live', '{"paket":{"wawancara-tamu":{"pilihan":"keliling","jam":2}}}')`)
  await as(O, `insert into events(slug, style, status, config) values ('acara-b', 'jawa', 'live', '{"paket":{"ipadbooth-acara":{"pilihan":"stand"}}}')`)
  code = await one(O, `select device_new('acara-a', 'HP kru')`)
  codeB = await one(O, `select device_new('acara-b', 'iPad')`)
})

test('tamu tidak bisa membaca tabel wawancara', async () => {
  assert.match(await err(as(null, `select * from booth_interviews`)), /permission denied/)
})

test('tanpa izin pengantin ditolak; paket tanpa wawancara ditolak; kode salah ditolak', async () => {
  assert.match(await err(add({ izin: false })), /Izin tamu/)
  assert.match(await err(add({ slug: 'acara-b', code: codeB, key: KEY.replace('acara-a', 'acara-b') })), /tidak termasuk paket/)
  assert.match(await err(add({ code: 'salahsalah' })), /Kode perangkat salah/)
  assert.match(await err(add({ key: KEY.replace('.webm', '.jpg') })), /Lokasi file/)
  assert.match(await err(add({ key: KEY.replace('acara-a', 'acara-b') })), /Lokasi file/)
})

test('catat idempoten; izin promosi bawaan false; statistik; pemilik melihat, pemilik lain tidak', async () => {
  assert.equal(await add(), true); assert.equal(await add(), true)
  assert.equal(await add({ id: ID2, key: KEY.replace('0d6f', '9999'), promo: true }), true)
  const r = await as(O, `select pertanyaan, nama_tamu, hubungan, durasi::float, izin_pengantin, izin_promosi from booth_interviews order by izin_promosi`)
  assert.equal(r.length, 2)
  assert.deepEqual(r[0], { pertanyaan: 'Bagaimana mereka bertemu?', nama_tamu: 'Rina', hubungan: 'teman', durasi: 42.5, izin_pengantin: true, izin_promosi: false })
  assert.deepEqual(await one(null, `select wawancara_jumlah('acara-a', $1)`, [code]), { klip: 2, promosi: 1 })
  assert.equal(await one(null, `select wawancara_jumlah('acara-a', 'salahsalah')`), null)
  assert.equal((await as(X, `select * from booth_interviews`)).length, 0)
})
