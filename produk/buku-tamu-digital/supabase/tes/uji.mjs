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
  await db.exec(f('../../../bersama/supabase/perangkat.sql'))
  await db.exec(f('../guestbook.sql'))
  await db.query(`insert into auth.users(id, email) values ($1, 'o@x.test'), ($2, 'x@x.test')`, [O, X])
  await db.query('insert into pemilik(user_id) values ($1) on conflict do nothing', [X])   // akun pertama otomatis pemilik; X juga pemilik (acara lain)
  const pk = '{"paket":{"buku-tamu-digital":{"pilihan":"polaroid","tambahan":["kapsul","checkin"]}}}'
  await as(O, `insert into events(slug, style, status, config) values ('acara-a', 'pixel', 'live', $1), ('acara-draft', 'pixel', 'draft', $1), ('acara-tanpa-paket', 'pixel', 'live', '{}')`, [pk])
  await as(X, `insert into events(slug, style, status, config) values ('acara-b', 'pixel', 'live', $1)`, [pk])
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

// ---------- tahap 4 ----------
let dev
test('kode perangkat: hanya pemilik yang bisa membuat; tamu tidak bisa mengecek kode langsung', async () => {
  assert.match(await err(as(X, `select device_new('acara-a', 'Tablet polaroid')`)), /tidak ditemukan/)
  dev = await one(O, `select device_new('acara-a', 'Tablet polaroid')`)
  assert.match(dev, /^[a-z0-9]{8}$/)
  assert.match(await err(as(null, 'select device_event($1, $2)', ['acara-a', dev])), /permission denied/)
})

test('polaroid: perlu kode perangkat dan path file acara itu sendiri', async () => {
  const ok = 'events/acara-a/buku-tamu-digital/2027-02-14/abc123.jpg'
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4)', ['acara-a', 'salah123', 'Budi', ok])), /Kode perangkat salah/)
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4)', ['acara-a', dev, 'Budi', 'events/acara-b/buku-tamu-digital/2027-02-14/x.jpg'])), /File tidak valid/)
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4)', ['acara-a', dev, 'Budi', 'events/acara-a/buku-tamu-digital/../../x.jpg'])), /File tidak valid/)
  await as(null, 'select gb_entry_add($1, $2, $3, $4)', ['acara-a', dev, 'Budi', ok])
  const m = await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])
  assert.equal(m.entries.length, 1)
  await as(null, 'select gb_mod_set_entry($1, $2, $3, $4)', ['acara-a', key, m.entries[0].id, 'hide'])
  assert.equal((await one(null, 'select gb_book($1, $2)', ['acara-a', key])).entries.length, 0)
})

test('kapsul waktu: terkunci sampai ulang tahun pertama, hanya pemilik yang melihat jadwal kirim', async () => {
  await as(O, `update events set config = config || '{"date":"2027-02-14T10:00:00+08:00"}' where slug = 'acara-a'`)
  const d = await one(null, 'select gb_capsule_submit($1, $2, $3, null)', ['acara-a', 'Om Budi', 'Selamat ulang tahun pernikahan pertama!'])
  assert.equal(new Date(d).toISOString().slice(0, 10), '2028-02-14')
  let c = await one(null, 'select gb_capsule_open($1, $2)', ['acara-a', key])
  assert.equal(c.count, 1); assert.equal(c.items.length, 0, 'belum boleh dibuka')
  await db.query(`update time_capsule set kirim_pada = current_date`)
  c = await one(null, 'select gb_capsule_open($1, $2)', ['acara-a', key])
  assert.equal(c.items[0].text, 'Selamat ulang tahun pernikahan pertama!')
  assert.equal((await as(O, 'select * from gb_capsules_due(0)')).length, 1)
  assert.equal((await as(X, 'select * from gb_capsules_due(0)')).length, 0)
  assert.match(await err(as(null, 'select * from gb_capsules_due(0)')), /permission denied/)
  assert.equal(await one(O, `select gb_capsule_mark_sent('acara-a')`), 1)
  assert.equal((await as(O, 'select * from gb_capsules_due(0)')).length, 0)
})

test('check-in: kode tamu undangan -> nama muncul sekali di TV', async () => {
  const ev = (await db.query(`select id from events where slug = 'acara-a'`)).rows[0].id
  await db.query(`insert into guests(event_id, code, name) values ($1, 'k7x2', 'Ibu Sari & Keluarga')`, [ev])
  const since = (await feed()).now
  assert.match(await err(as(null, 'select gb_checkin($1, $2, $3)', ['acara-a', dev, 'zzzz'])), /tidak ditemukan/)
  assert.deepEqual(await one(null, 'select gb_checkin($1, $2, $3)', ['acara-a', dev, 'K7X2']), { name: 'Ibu Sari & Keluarga', first: true })
  assert.equal((await one(null, 'select gb_checkin($1, $2, $3)', ['acara-a', dev, 'k7x2'])).first, false)
  assert.deepEqual((await feed(since)).arrivals.map((a) => a.name), ['Ibu Sari & Keluarga'])
})

test('check-in lewat nama: perlu kode perangkat, hasil terbatas', async () => {
  assert.match(await err(as(null, 'select * from gb_guest_search($1, $2, $3)', ['acara-a', 'salah123', 'sari'])), /Kode perangkat salah/)
  const r = await as(null, 'select * from gb_guest_search($1, $2, $3)', ['acara-a', dev, 'SARI'])
  assert.deepEqual(r, [{ code: 'k7x2', name: 'Ibu Sari & Keluarga', checked_in: true }])
  assert.equal((await as(null, 'select * from gb_guest_search($1, $2, $3)', ['acara-a', dev, '%'])).length, 0)
})

test('paket: tanpa paket Buku Tamu, TV & fitur tambahan tidak jalan; paket "tv" tidak bisa polaroid', async () => {
  assert.equal(await one(null, 'select gb_tv_feed($1, null)', ['acara-tanpa-paket']), null)
  assert.match(await err(as(null, 'select gb_capsule_submit($1, $2, $3, null)', ['acara-tanpa-paket', 'Budi', 'Halo dari masa lalu'])), /Tidak termasuk paket/)
  await as(O, `update events set config = config || '{"paket":{"buku-tamu-digital":{"pilihan":"tv","tambahan":[]}}}' where slug = 'acara-a'`)
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4)', ['acara-a', dev, 'Budi', 'events/acara-a/buku-tamu-digital/2027-02-14/b.jpg'])), /Tidak termasuk paket/)
  assert.match(await err(as(null, 'select gb_checkin($1, $2, $3)', ['acara-a', dev, 'k7x2'])), /Tidak termasuk paket/)
  assert.ok(await one(null, 'select gb_tv_feed($1, null)', ['acara-a']), 'paket tv: layar TV tetap jalan')
})

// ---------- FITUR-200 ----------
test('sorotan, kata kasar ditahan, log moderasi', async () => {
  await as(O, `update events set config = config || '{"paket":{"buku-tamu-digital":{"pilihan":"polaroid","tambahan":["kapsul","checkin"]}}}' where slug = 'acara-a'`)
  await wish('Iseng', 'dasar bangsat kalian')
  let d = await feed()
  assert.ok(!d.items.some((i) => /bangsat/.test(i.text)), 'kata kasar tidak langsung tampil')
  const m = await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])
  const kasar = m.items.find((i) => /bangsat/.test(i.text)), baik = m.items.find((i) => i.name === 'Tante Rina')
  assert.equal(kasar.kasar, true)
  assert.equal((await db.query('select gb_kasar($1) as k', ['Asuransi keluarga'])).rows[0].k, false, 'kata yang mengandung "asu" tidak ikut tersaring')
  await as(null, 'select gb_mod_set($1, $2, $3, $4)', ['acara-a', key, baik.id, 'star'])
  d = await feed()
  assert.equal(d.items.find((i) => i.id === baik.id).star, true)
  assert.equal(typeof d.hadir, 'number')
  const log = (await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])).log
  assert.equal(log[0].action, 'star'); assert.match(log[0].target, /Tante Rina/)
  assert.match(await err(as(null, 'select * from guestbook_log')), /permission denied/)
})

test('permintaan hapus dari tamu: masuk ke moderasi, ditandai selesai', async () => {
  await as(null, 'select gb_delete_request($1, $2, $3, $4, null)', ['acara-a', 'Budi', 'polaroid', 'Tolong hapus foto saya'])
  await as(null, 'select gb_delete_request($1, $2, $3, $4, $5)', ['acara-a', 'Bot', 'semua', null, 'http://spam'])
  assert.match(await err(as(null, 'select gb_delete_request($1, $2, $3, $4, null)', ['acara-a', 'Budi', 'rahasia', null])), /check|violates/)
  let r = (await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])).requests
  assert.deepEqual(r.map((x) => x.name), ['Budi'])
  await as(null, 'select gb_mod_request_done($1, $2, $3)', ['acara-a', key, r[0].id])
  r = (await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])).requests
  assert.equal(r.length, 0)
})

test('buku: daftar pesan suara kosong bila tabel telepon belum ada', async () => {
  const b = await one(null, 'select gb_book($1, $2)', ['acara-a', key])
  assert.deepEqual(b.voices, [])
  assert.ok(b.wishes.some((w) => w.star))
})

test('176: gambar tamu hanya dari tablet berkode perangkat, jenisnya tercatat', async () => {
  await as(O, `update events set config = config || '{"paket":{"buku-tamu-digital":{"pilihan":"polaroid","tambahan":["kapsul","checkin"]}}}' where slug = 'acara-a'`)
  const k = 'events/acara-a/buku-tamu-digital/2027-02-14/gambar-1.png'
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4, $5)', ['acara-a', null, 'Ani', k, 'gambar'])), /Kode perangkat salah/)
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4, $5)', ['acara-a', dev, 'Ani', k, 'video'])), /Jenis tidak valid/)
  await as(null, 'select gb_entry_add($1, $2, $3, $4, $5)', ['acara-a', dev, 'Ani', k, 'gambar'])
  const m = await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])
  assert.ok(m.entries.some((e) => e.kind === 'gambar' && e.name === 'Ani'))
})

test('meja penerima tamu: check-in undangan & tanpa undangan, hadiah pribadi, rekap pengantin', async () => {
  const id = () => crypto.randomUUID()
  const catat = (a) => one(null, 'select gb_meja_catat($1,$2,$3,$4,$5,$6,$7)', ['acara-a', dev, a.id ?? null, a.code ?? null, a.nama ?? null, a.asal ?? null, a.pax ?? 1])
  const hadiah = (a) => one(null, 'select gb_meja_hadiah($1,$2,$3,$4,$5,$6,$7,$8)', ['acara-a', dev, a.id, a.checkin, a.jenis, a.r2 ?? null, a.catatan ?? null, a.nominal ?? null])
  assert.match(await err(catat({ id: id(), nama: 'Budi' })), /Tidak termasuk paket/)
  await as(O, `update events set config = config || '{"paket":{"buku-tamu-digital":{"pilihan":"meja-tamu"}}}' where slug = 'acara-a'`)
  const ev = await one(O, `select id from events where slug = 'acara-a'`)
  await as(O, `insert into guests(event_id, code, name) values ($1, 'mj01', 'Keluarga Rahman') on conflict do nothing`, [ev])
  assert.match(await err(one(null, 'select gb_meja_catat($1,$2,$3,null,$4,null,1)', ['acara-a', 'salahsalah', id(), 'Budi'])), /Kode perangkat salah/)

  const cid = id()
  const a = await catat({ id: cid, code: 'MJ01', pax: 4 })
  assert.equal(a.name, 'Keluarga Rahman'); assert.equal(a.first, true)
  const ulang = await catat({ id: id(), code: 'mj01', pax: 5 })
  assert.equal(ulang.id, a.id, 'tamu undangan tidak dobel'); assert.equal(ulang.first, false)
  assert.equal((await (await one(null, 'select array_agg(code) from gb_guest_search($1,$2,$3)', ['acara-a', dev, 'rahm']))).length, 1)

  const wid = id()
  const w = await catat({ id: wid, nama: 'Pak Joko', asal: 'kantor', pax: 2 })
  assert.equal(w.id, wid)
  assert.equal((await catat({ id: wid, nama: 'Pak Joko', asal: 'kantor', pax: 3 })).first, false, 'kirim ulang antrean')
  assert.match(await err(catat({ id: id(), nama: 'X', asal: 'musuh' })), /Asal tidak valid/)

  const g1 = id()
  await hadiah({ id: g1, checkin: a.id, jenis: 'amplop', catatan: 'amplop putih', nominal: 500000, r2: 'events/acara-a/buku-tamu-digital/2027-02-14/hadiah-1.jpg' })
  await hadiah({ id: g1, checkin: a.id, jenis: 'amplop' })   // kirim ulang: tidak dobel
  await hadiah({ id: id(), checkin: wid, jenis: 'kado', catatan: 'kotak biru' })
  assert.match(await err(hadiah({ id: id(), checkin: a.id, jenis: 'emas' })), /Jenis tidak valid/)
  assert.match(await err(hadiah({ id: id(), checkin: a.id, jenis: 'kado', r2: 'events/acara-b/buku-tamu-digital/2027-02-14/x.jpg' })), /File tidak valid/)
  assert.match(await err(hadiah({ id: id(), checkin: id(), jenis: 'kado' })), /Tamu tidak ditemukan/)

  // pribadi: tamu tidak bisa membaca, pemilik lain tidak melihat, pemilik acara melihat
  assert.match(await err(as(null, 'select * from guestbook_gifts')), /permission denied/)
  assert.equal((await as(X, 'select * from guestbook_gifts')).length, 0)
  assert.equal((await as(O, 'select * from guestbook_gifts')).length, 2)

  assert.match(await err(one(null, 'select gb_meja_rekap($1,$2)', ['acara-a', 'salahsalah'])), /Kode moderasi salah/)
  let r = await one(null, 'select gb_meja_rekap($1,$2)', ['acara-a', key])
  const rahman = r.tamu.find((t) => t.nama === 'Keluarga Rahman'), joko = r.tamu.find((t) => t.nama === 'Pak Joko')
  assert.equal(rahman.pax, 5); assert.equal(rahman.undangan, true); assert.equal(rahman.perangkat, 'Tablet polaroid')
  assert.equal(rahman.hadiah.length, 1); assert.equal(rahman.hadiah[0].nominal, null, 'nominal tidak disimpan tanpa izin klien')
  assert.equal(joko.asal, 'kantor'); assert.equal(joko.pax, 3); assert.equal(joko.hadiah[0].jenis, 'kado')

  await as(O, `update events set config = jsonb_set(config, '{guestbook}', coalesce(config->'guestbook','{}') || '{"catat_nominal":true}') where slug = 'acara-a'`)
  await hadiah({ id: id(), checkin: wid, jenis: 'amplop', nominal: 250000 })
  r = await one(null, 'select gb_meja_rekap($1,$2)', ['acara-a', key])
  assert.equal(r.catat_nominal, true)
  assert.equal(r.tamu.find((t) => t.nama === 'Pak Joko').hadiah[1].nominal, 250000)
})

test('meja-tamu = superset tv: formulir, TV, moderasi, buku jalan; polaroid tetap terpisah; tambahan dari tambahan', async () => {
  await as(O, `update events set config = config || '{"paket":{"buku-tamu-digital":{"pilihan":"meja-tamu","tambahan":["kapsul","cetak-buku","checkin"]}}}' where slug = 'acara-a'`)
  await wish('Tamu Meja', 'Selamat dari meja depan')
  assert.ok((await feed()).items.some((i) => i.name === 'Tamu Meja'), 'TV jalan')
  assert.ok((await one(null, 'select gb_mod_list($1, $2)', ['acara-a', key])).items.length > 0, 'moderasi jalan')
  assert.ok((await one(null, 'select gb_book($1, $2)', ['acara-a', key])).wishes.length > 0, 'buku jalan')
  assert.equal((await as(null, 'select * from gb_guest_search($1, $2, $3)', ['acara-a', dev, 'rahm'])).length, 1, 'cari nama')
  await as(null, 'select gb_capsule_submit($1, $2, $3, null)', ['acara-a', 'Budi', 'Halo setahun lagi'])
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4, $5)', ['acara-a', dev, 'Ani', 'events/acara-a/buku-tamu-digital/2027-02-14/p.jpg', 'polaroid'])), /Tidak termasuk paket/)
})

test('HP tamu: kode QR khusus hanya bisa unggah foto/suara bertiket; TV berkode melihat foto yang tampil saja', async () => {
  const qr = await one(O, `select device_new('acara-a', 'QR meja tamu', 'foto-tamu')`)
  const tv = await one(O, `select device_new('acara-a', 'TV pelaminan')`)
  const k = (n, ext = 'jpg') => `events/acara-a/buku-tamu-digital/2027-02-14/${n}.${ext}`
  const tiket = (kode, key, slug = 'acara-a') => db.query('select gb_tamu_tiket($1,$2,$3) t', [slug, kode, key]).then((r) => r.rows[0].t) // service role (r2-sign)
  const kirim = (kode, idv, nama, key, kind) => one(null, 'select gb_tamu_kirim($1,$2,$3,$4,$5,$6)', ['acara-a', kode, idv, nama, key, kind])
  const idf = '11111111-1111-4111-8111-000000000001', ids = '11111111-1111-4111-8111-000000000002'

  // kode QR tamu tidak membuka fungsi tablet/meja; kode tablet tidak membuat tiket tamu
  assert.match(await err(as(null, 'select gb_entry_add($1, $2, $3, $4, $5)', ['acara-a', qr, 'Ani', k('x'), 'polaroid'])), /Kode perangkat salah/)
  assert.match(await err(as(null, 'select * from gb_guest_search($1, $2, $3)', ['acara-a', qr, 'rahm'])), /perangkat|salah|Kode/)
  assert.equal(await tiket(tv, k('a')), true, 'kode tablet umum (tepercaya) juga boleh')
  assert.equal(await tiket(qr, 'events/acara-b/buku-tamu-digital/2027-02-14/a.jpg', 'acara-b'), false, 'acara lain ditolak')

  // tanpa tiket tidak bisa menyimpan; dengan tiket bisa, sekali saja; kirim ulang id sama tidak menggandakan
  assert.match(await err(kirim(qr, idf, 'Rina', k('foto1'), 'foto')), /File tidak valid/)
  assert.equal(await tiket(qr, k('foto1')), true)
  assert.equal(await kirim(qr, idf, 'Rina', k('foto1'), 'foto'), idf)
  assert.equal(await kirim(qr, idf, 'Rina', k('foto1'), 'foto'), idf)
  assert.match(await err(kirim(qr, '11111111-1111-4111-8111-000000000009', 'Rina', k('foto1'), 'foto')), /File tidak valid/, 'tiket sekali pakai')
  assert.match(await err(kirim(qr, ids, 'Rina', k('suara1', 'jpg'), 'suara')), /Jenis tidak valid/)
  assert.equal(await tiket(qr, k('suara1', 'weba')), true)
  assert.equal(await kirim(qr, ids, 'Rina', k('suara1', 'weba'), 'suara'), ids)

  // TV: foto tampil, suara tidak; kode salah = kosong; r2-sign: TV hanya boleh membuka foto yang tampil
  const lihat = (key, files) => db.query('select gb_boleh_lihat($1,$2,$3) b', ['acara-a', key, files]).then((r) => r.rows[0].b)
  const fotos = await one(null, 'select gb_tv_foto($1,$2)', ['acara-a', tv])
  assert.ok(fotos.some((p) => p.r2_key === k('foto1')) && !fotos.some((p) => p.r2_key.endsWith('.weba')))
  assert.deepEqual(await one(null, 'select gb_tv_foto($1,$2)', ['acara-a', 'salahsalah']), [])
  assert.equal(await lihat(tv, [k('foto1')]), true)
  assert.equal(await lihat(tv, [k('suara1', 'weba')]), false, 'TV tidak membuka pesan suara')
  assert.equal(await lihat(qr, [k('foto1')]), false, 'kode QR tamu tidak membuka foto')
  assert.equal(await lihat(key, [k('suara1', 'weba')]), true, 'kode moderasi membuka semua')
  await db.query(`update guestbook_entries set hidden = true where id = $1`, [idf])
  assert.equal(await lihat(tv, [k('foto1')]), false, 'foto disembunyikan hilang dari TV')

  // mode persetujuan: foto baru dari HP tersembunyi sampai disetujui
  await as(O, `update events set config = jsonb_set(config, '{guestbook}', coalesce(config->'guestbook','{}') || '{"approval":true}') where slug = 'acara-a'`)
  assert.equal(await tiket(qr, k('foto2')), true)
  await kirim(qr, '11111111-1111-4111-8111-000000000003', 'Dodi', k('foto2'), 'foto')
  assert.equal((await db.query(`select hidden from guestbook_entries where r2_key = $1`, [k('foto2')])).rows[0].hidden, true)
  await as(O, `update events set config = jsonb_set(config, '{guestbook,approval}', 'false') where slug = 'acara-a'`)
})
