// Tes database mode Podcast (podcast.sql) di PGlite: izin TV, penanda mode, TV memuat video berizin, detak perangkat.
// Jalankan: node --test uji-podcast.mjs
import { PGlite } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/index.js'
import { pgcrypto } from '../../../buku-tamu-digital/supabase/tes/node_modules/@electric-sql/pglite/dist/contrib/pgcrypto.js'
import { readFileSync } from 'node:fs'
import { test, before } from 'node:test'
import assert from 'node:assert/strict'

const f = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const O = '00000000-0000-0000-0000-0000000000a1', X = '00000000-0000-0000-0000-0000000000b2'
const ID1 = '11111111-2222-4333-8444-555555555555', ID2 = '11111111-2222-4333-8444-666666666666', ID3 = '11111111-2222-4333-8444-777777777777'
const KEY = (n) => `events/acara-a/ipadbooth-acara/2027-02-14/0d6f1c2e-aaaa-4bbb-8ccc-12345678900${n}.mp4`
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

before(async () => {
  db = new PGlite({ extensions: { pgcrypto } })
  await db.exec(f('../../../buku-tamu-digital/supabase/tes/shim.sql'))
  await db.exec('create schema if not exists extensions; grant usage on schema extensions to anon, authenticated;')
  await db.exec(f('../../../undangan-digital/supabase/schema.sql'))
  await db.exec(f('../../../bersama/supabase/perangkat.sql'))
  await db.exec(f('../booth.sql'))
  await db.exec(f('../wawancara.sql'))
  await db.exec(f('../podcast.sql'))
  await db.exec(f('../podcast.sql')) // aman dijalankan ulang
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await db.query('insert into pemilik(user_id) values ($1), ($2) on conflict do nothing', [O, X])
  await as(O, `insert into events(slug, style, status, config) values ('acara-a', 'jawa', 'live',
    '{"paket":{"wawancara-tamu":{"pilihan":"keliling","jam":2,"tambahan":["podcast"]},"ipadbooth-acara":{"pilihan":"stand"}}}')`)
  code = await one(O, `select device_new('acara-a', 'iPad podcast')`)
})

test('panggilan lama (11 argumen, antrean offline lama) tetap jalan: izin TV false, mode biasa', async () => {
  assert.equal(await one(null, `select wawancara_add($1,$2,$3,$4,'Tanya?','Rina','teman',30,true,false,now())`, ['acara-a', code, ID1, KEY(1)]), true)
  assert.deepEqual((await as(O, `select izin_tv, mode from booth_interviews where id = $1`, [ID1]))[0], { izin_tv: false, mode: 'biasa' })
})

test('podcast: izin TV + mode tersimpan; mode asing ditolak', async () => {
  const add = (id, k, tv, mode) => one(null, `select wawancara_add(p_slug=>$1,p_code=>$2,p_id=>$3,p_r2_key=>$4,p_pertanyaan=>'A | B | C',
    p_nama=>'Budi & Sari',p_hubungan=>'',p_durasi=>58,p_izin_pengantin=>true,p_izin_promosi=>false,p_taken_at=>now(),p_izin_tv=>$5,p_mode=>$6)`,
    ['acara-a', code, id, k, tv, mode])
  assert.equal(await add(ID2, KEY(2), true, 'podcast'), true)
  assert.equal(await add(ID3, KEY(3), false, 'podcast'), true)
  assert.match(await err(add('11111111-2222-4333-8444-888888888888', KEY(4), true, 'drop table')), /mode/i)
  assert.deepEqual((await as(O, `select izin_tv, mode, nama_tamu from booth_interviews where id = $1`, [ID2]))[0], { izin_tv: true, mode: 'podcast', nama_tamu: 'Budi & Sari' })
})

test('TV: hanya video berizin TV yang diputar; tanpa izin / disembunyikan / minta hapus masuk "hidden"', async () => {
  let s = await one(null, `select booth_slideshow('acara-a', null)`)
  const vid = s.items.filter((x) => x.kind === 'video')
  assert.deepEqual(vid.map((x) => x.id), [ID2])
  assert.equal(vid[0].r2_key, KEY(2)); assert.equal(vid[0].layout, 'podcast')
  assert.ok(!JSON.stringify(s).includes('Budi'), 'nama tamu tidak bocor lewat RPC publik')
  assert.ok(s.hidden.includes(ID1) && s.hidden.includes(ID3))
  await as(O, `update booth_interviews set delete_requested_at = now() where id = $1`, [ID2])
  s = await one(null, `select booth_slideshow('acara-a', null)`)
  assert.equal(s.items.filter((x) => x.kind === 'video').length, 0); assert.ok(s.hidden.includes(ID2))
})

test('detak perangkat: kode salah ditolak; pemilik melihat status; pemilik lain & tamu tidak', async () => {
  assert.equal(await one(null, `select booth_detak('acara-a', 'salahsalah', 'wawancara', 1, 0, null, null)`), false)
  assert.equal(await one(null, `select booth_detak('acara-a', $1, 'wawancara', 3, 1, 'R2 503', now() - interval '12 minutes')`, [code]), true)
  const r = (await as(O, `select alat, menunggu, gagal, galat, tertua_at < now() - interval '10 minutes' as lama from booth_device_status`))[0]
  assert.deepEqual(r, { alat: 'wawancara', menunggu: 3, gagal: 1, galat: 'R2 503', lama: true })
  assert.equal((await as(X, `select * from booth_device_status`)).length, 0)
  assert.match(await err(as(null, `select * from booth_device_status`)), /permission denied/)
  // angka dijepit, galat dipotong 200 huruf
  await one(null, `select booth_detak('acara-a', $1, 'wawancara', -5, 999999, $2, null)`, [code, 'x'.repeat(500)])
  const r2 = (await as(O, `select menunggu, gagal, char_length(galat) as g from booth_device_status`))[0]
  assert.deepEqual(r2, { menunggu: 0, gagal: 10000, g: 200 })
})
