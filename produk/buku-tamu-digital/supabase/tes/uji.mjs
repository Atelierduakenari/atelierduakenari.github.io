// Tes database Buku Tamu: schema Undangan Digital + guestbook.sql dijalankan di PGlite (Postgres lokal).
// Jalankan: npm install, lalu npm test (di folder ini).
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { readFileSync } from 'node:fs'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const f = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const O = '00000000-0000-0000-0000-0000000000a1', X = '00000000-0000-0000-0000-0000000000b2'
let db, key

async function as(uid, sql, params = []) {
  return db.transaction(async (tx) => {
    if (uid === null) await tx.exec('set local role anon')
    else await tx.exec(`set local role authenticated; select set_config('request.jwt.claim.sub', '${uid}', true)`)
    return (await tx.query(sql, params)).rows
  })
}
const err = async (p) => { try { await p } catch (e) { return String(e.message) } return 'NO_ERROR' }
const one = async (uid, sql, params) => Object.values((await as(uid, sql, params))[0])[0]
const feed = (since = null) => one(null, 'select gb_tv_feed($1, $2)', ['acara-a', since])
const wish = (name, text, anon = false, slug = 'acara-a') => as(null, 'select submit_wish($1, null, $2, $3, $4, null)', [slug, name, text, anon])

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(f('./shim.sql'))
  await db.exec(f('../../../undangan-digital/supabase/schema.sql'))
  await db.exec(f('../guestbook.sql'))
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await as(O, `insert into events(slug, style, status) values ('acara-a', 'pixel', 'live'), ('acara-draft', 'pixel', 'draft')`)
  await as(X, `insert into events(slug, style, status) values ('acara-b', 'pixel', 'live')`)
})

test('tamu (anon) tidak bisa membaca tabel langsung', async () => {
  for (const t of ['wishes', 'guestbook_keys', 'guestbook_moderation', 'guestbook_entries', 'time_capsule'])
    assert.match(await err(as(null, `select * from ${t}`)), /permission denied/, t)
})

test('ucapan dari HP masuk ke TV; nama disembunyikan bila tamu memilih', async () => {
  await wish('Tante Rina', 'Selamat menempuh hidup baru!')
  await wish('Om Budi', 'Bahagia selalu.', true)
  const d = await feed()
  assert.equal(d.items.length, 2)
  assert.equal(d.items[0].name, 'Tante Rina')
  assert.equal(d.items[1].name, null)
  assert.equal((await feed(d.now)).items.length, 0, 'since: tidak mengulang ucapan lama')
})

test('acara draft / slug salah tidak tampil di TV', async () => {
  assert.equal(await one(null, 'select gb_tv_feed($1, null)', ['acara-draft']), null)
  assert.equal(await one(null, 'select gb_tv_feed($1, null)', ['tidak-ada']), null)
})

test('kode moderasi: hanya pemilik acara yang bisa membuat, hash tidak terbaca', async () => {
  assert.match(await err(as(X, `select guestbook_new_key('acara-a')`)), /tidak ditemukan/)
  assert.match(await err(as(null, `select guestbook_new_key('acara-a')`)), /permission denied/)
  key = await one(O, `select guestbook_new_key('acara-a')`)
  assert.match(key, /^[a-z0-9]{10}$/)
  assert.equal((await as(O, 'select * from guestbook_keys')).length, 0)
})

test('kode salah ditolak; kode benar melihat semua ucapan', async () => {
  assert.match(await err(as(null, 'select gb_mod_list($1, $2)', ['acara-a', 'salahsalah'])), /Kode moderasi salah/)
  assert.match(await err(as(null, 'select gb_mod_list($1, $2)', ['acara-b', key])), /Kode moderasi salah/)
  const d = await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key.toUpperCase()])
  assert.equal(d.items.length, 2)
  assert.equal(d.approval, false)
})

test('sembunyikan ucapan: hilang dari TV dan id-nya dikirim agar TV menghapusnya', async () => {
  const { items } = await feed()
  await as(null, 'select gb_mod_set($1, $2, $3, $4)', ['acara-a', key, items[0].id, 'hide'])
  const d = await feed()
  assert.deepEqual(d.items.map((i) => i.id), [items[1].id])
  assert.deepEqual(d.hidden, [items[0].id])
  await as(null, 'select gb_mod_set($1, $2, $3, $4)', ['acara-a', key, items[0].id, 'show'])
  assert.equal((await feed()).items.length, 2)
})

test('kode acara A tidak bisa menyentuh ucapan acara B', async () => {
  await wish('Tamu B', 'Ucapan di acara lain', false, 'acara-b')
  const idB = (await one(null, 'select gb_tv_feed($1, null)', ['acara-b'])).items[0].id
  assert.match(await err(as(null, 'select gb_mod_set($1, $2, $3, $4)', ['acara-a', key, idB, 'hide'])), /tidak ditemukan/)
})

test('mode persetujuan: ucapan baru baru tampil setelah disetujui', async () => {
  await as(null, 'select gb_mod_approval($1, $2, true)', ['acara-a', key])
  assert.equal((await feed()).items.length, 0)
  const since = (await feed()).now
  await wish('Sepupu', 'Doa terbaik untuk kalian.')
  const list = (await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])).items
  const target = list.find((w) => w.name === 'Sepupu')
  assert.equal(target.approved, false)
  await as(null, 'select gb_mod_set($1, $2, $3, $4)', ['acara-a', key, target.id, 'approve'])
  const d = await feed(since)
  assert.deepEqual(d.items.map((i) => i.text), ['Doa terbaik untuk kalian.'])
  await as(null, 'select gb_mod_approval($1, $2, false)', ['acara-a', key])
})

test('buku tamu: semua ucapan yang tampil, urut waktu, tanpa yang disembunyikan', async () => {
  const { items } = await feed()
  await as(null, 'select gb_mod_set($1, $2, $3, $4)', ['acara-a', key, items[2].id, 'hide'])
  const b = await one(null, 'select gb_book($1, $2)', ['acara-a', key])
  assert.deepEqual(b.wishes.map((w) => w.name), ['Tante Rina', null])
  assert.equal(b.style, 'pixel')
  assert.match(await err(as(null, 'select gb_book($1, $2)', ['acara-a', 'bukankode'])), /Kode moderasi salah/)
})

test('kode lama tidak berlaku setelah kode baru dibuat', async () => {
  const old = key
  key = await one(O, `select guestbook_new_key('acara-a')`)
  assert.match(await err(as(null, 'select gb_mod_list($1, $2)', ['acara-a', old])), /Kode moderasi salah/)
})
