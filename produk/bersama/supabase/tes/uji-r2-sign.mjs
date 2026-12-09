// Tes logika Edge Function r2-sign (tanpa Deno, tanpa akun R2). Jalankan: npm install, lalu npm test.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AwsClient } from 'aws4fetch'
import { validate, validateOwner, validateDaftar, objectKey, presign, viewerCall } from '../functions/r2-sign/inti.ts'
import { readFileSync } from 'node:fs'
import { satuFile } from '../buat-tempel-r2-sign.mjs'

test('TEMPEL-r2-sign.ts (versi satu file untuk dasbor Supabase) sama dengan inti.ts + index.ts', () => {
  const ada = readFileSync(new URL('../TEMPEL-r2-sign.ts', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  assert.equal(ada, satuFile(), 'jalankan: node produk/bersama/supabase/buat-tempel-r2-sign.mjs')
})

test('pemeriksa GET: semua produk menerima daftar file (buku tamu: TV hanya foto yang tampil)', () => {
  const g = (product) => validate({ mode: 'get', slug: 'laras-bima', key: 'tokentamu1', product, files: [`events/laras-bima/${product}/2027-02-14/a.weba`] })
  assert.deepEqual(viewerCall(g('telepon-pesan-suara')).args.p_files, ['events/laras-bima/telepon-pesan-suara/2027-02-14/a.weba'])
  assert.equal(viewerCall(g('ipadbooth-acara')).fn, 'booth_boleh_lihat')
  assert.equal(viewerCall(g('buku-tamu-digital')).fn, 'gb_boleh_lihat'); assert.equal(viewerCall(g('buku-tamu-digital')).args.p_files.length, 1)
  assert.equal(viewerCall(g('qr-digicam')).fn, 'digicam_boleh_lihat')
  assert.equal(viewerCall(g('vinyl-player')).fn, 'vinyl_boleh_lihat')
  assert.equal(validate({ mode: 'put', slug: 'laras-bima', code: 'abcd1234', product: 'vinyl-player', ext: 'mp3', size: 9e6 }).ext, 'mp3')
  assert.equal(validate({ mode: 'put', slug: 'laras-bima', code: 'abcd1234', product: 'telepon-pesan-suara', ext: 'weba', size: 1e6 }).ext, 'weba')
})

const bad = (b) => { try { validate(b); return 'NO_ERROR' } catch (e) { return e.message } }
const put = { mode: 'put', slug: 'laras-bima', code: 'abcd1234', product: 'buku-tamu-digital', ext: 'jpg', size: 120000 }

test('menolak permintaan yang aneh atau berbahaya', () => {
  assert.equal(bad({ ...put, slug: '../x' }), 'BAD_SLUG')
  assert.equal(bad({ ...put, product: 'toko-teh' }), 'BAD_PRODUCT')
  assert.equal(bad({ ...put, ext: 'exe' }), 'BAD_TYPE')
  assert.equal(bad({ ...put, size: 50e6 }), 'BAD_SIZE', 'foto maks 15 MB')
  assert.equal(bad({ ...put, code: '' }), 'BAD_CODE')
  const get = { mode: 'get', slug: 'laras-bima', key: 'kodemoderasi', product: 'buku-tamu-digital' }
  assert.equal(bad({ ...get, files: ['events/acara-lain/buku-tamu-digital/2027-02-14/a.jpg'] }), 'BAD_FILES', 'file acara lain')
  assert.equal(bad({ ...get, files: ['events/laras-bima/buku-tamu-digital/../../rahasia.jpg'] }), 'BAD_FILES')
  assert.equal(bad({ ...get, files: ['events/laras-bima/ipadbooth-acara/2027-02-14/a.jpg'] }), 'BAD_FILES', 'produk lain')
  assert.equal(validate({ ...get, files: ['events/laras-bima/buku-tamu-digital/2027-02-14/a.jpg'] }).files.length, 1)
})

test('path file mengikuti KONVENSI (tanggal WITA)', () => {
  const k = objectKey(validate(put), new Date('2027-02-14T17:30:00Z'), 'id-1')
  assert.equal(k, 'events/laras-bima/buku-tamu-digital/2027-02-15/id-1.jpg') // 01.30 WITA sudah tanggal 15
})

test('URL unggah bertanda tangan, berlaku 5 menit, ukuran & tipe ikut ditandatangani', async () => {
  const aws = new AwsClient({ accessKeyId: 'AKIDTEST', secretAccessKey: 'rahasia', service: 's3', region: 'auto' })
  const u = new URL(await presign(aws, { account: 'acc', bucket: 'dua-kenari-media' }, 'events/laras-bima/buku-tamu-digital/2027-02-14/a.jpg', 'PUT', 300,
    { 'content-type': 'image/jpeg', 'content-length': '120000' }))
  assert.equal(u.host, 'acc.r2.cloudflarestorage.com')
  assert.equal(u.searchParams.get('X-Amz-Expires'), '300')
  assert.ok(u.searchParams.get('X-Amz-Signature'))
  assert.match(u.searchParams.get('X-Amz-SignedHeaders'), /content-length;content-type/)
  assert.ok(!u.href.includes('rahasia'), 'kunci rahasia tidak ikut di URL')
})

test('pemilik: semua produk satu acara boleh, acara lain dan .. ditolak', () => {
  const ok = validateOwner({ slug: 'laras-bima', files: ['events/laras-bima/qr-digicam/2027-02-14/a.jpg', 'events/laras-bima/telepon-pesan-suara/2027-02-14/b.weba'] })
  assert.equal(ok.files.length, 2)
  const no = (b) => { try { validateOwner(b); return 'NO_ERROR' } catch (e) { return e.message } }
  assert.equal(no({ slug: 'laras-bima', files: ['events/acara-lain/qr-digicam/a.jpg'] }), 'BAD_FILES')
  assert.equal(no({ slug: 'laras-bima', files: ['events/laras-bima/../acara-lain/a.jpg'] }), 'BAD_FILES')
  assert.equal(no({ slug: '../x', files: [] }), 'BAD_SLUG')
})

test('daftar pemilik: email dan password diperiksa', () => {
  assert.equal(validateDaftar({ email: ' Owner@Contoh.example ', password: 'rahasia123' }).email, 'owner@contoh.example')
  const no = (b) => { try { validateDaftar(b); return 'NO_ERROR' } catch (e) { return e.message } }
  assert.equal(no({ email: 'bukan-email', password: 'rahasia123' }), 'BAD_EMAIL')
  assert.equal(no({ email: 'a@b.co', password: 'pendek' }), 'BAD_PASSWORD')
})

test('pesan suara dari jauh: kode tamu hanya untuk Telepon, weba/m4a, maks 10 MB', () => {
  const ok = validate({ mode: 'put', slug: 'laras-bima', guest: 'k7x2', product: 'telepon-pesan-suara', ext: 'weba', size: 2e6 })
  assert.equal(ok.guest, 'k7x2'); assert.equal(ok.code, undefined)
  const g = { mode: 'put', slug: 'laras-bima', guest: 'k7x2', product: 'telepon-pesan-suara', ext: 'm4a', size: 2e6 }
  assert.equal(bad({ ...g, product: 'qr-digicam', ext: 'jpg' }), 'BAD_TYPE', 'hanya telepon')
  assert.equal(bad({ ...g, ext: 'mp3' }), 'BAD_TYPE')
  assert.equal(bad({ ...g, size: 11e6 }), 'BAD_SIZE')
  assert.equal(bad({ ...g, guest: 'K7X2!' }), 'BAD_CODE')
  assert.equal(bad({ mode: 'put', slug: 'laras-bima', product: 'telepon-pesan-suara', ext: 'weba', size: 1e6 }), 'BAD_CODE', 'tanpa kode perangkat maupun kode tamu')
})

test('pribadi: hanya nama file aman, folder tidak bisa dipilih pemanggil', async () => {
  const { validatePribadi, kunciPribadi } = await import('../functions/r2-sign/inti.ts')
  const nama = Buffer.from('Daniel Caesar - Superpowers').toString('base64url')
  assert.deepEqual(validatePribadi({ op: 'put', name: nama, ext: 'M4A', size: 2.8e6 }), { op: 'put', name: nama, ext: 'm4a', size: 2.8e6 })
  const salah = (b) => { try { validatePribadi(b); return 'NO_ERROR' } catch (e) { return e.message } }
  assert.equal(salah({ op: 'put', name: '../x', ext: 'mp3', size: 10 }), 'BAD_NAME')
  assert.equal(salah({ op: 'put', name: nama, ext: 'mp4', size: 10 }), 'BAD_TYPE')
  assert.equal(salah({ op: 'put', name: nama, ext: 'mp3', size: 31e6 }), 'BAD_SIZE')
  assert.equal(salah({ op: 'get', files: ['../orang-lain/a.mp3'] }), 'BAD_FILES')
  assert.equal(salah({ op: 'get', files: ['pribadi/uid/a.mp3'] }), 'BAD_FILES')
  assert.equal(salah({ op: 'hapus', files: [] }), 'BAD_FILES')
  assert.equal(validatePribadi({ op: 'put', name: 'cmFr', ext: 'json', size: 2e3 }).ext, 'json')
  assert.equal(salah({ op: 'put', name: 'cmFr', ext: 'json', size: 6e5 }), 'BAD_SIZE')
  assert.equal(salah({ op: 'put', name: 'x', ext: 'weba', size: 10 }), 'BAD_TYPE')
  assert.deepEqual(validatePribadi({ op: 'get', files: ['cmFr.json'] }).files, ['cmFr.json'])
  assert.equal(salah({ op: 'buang' }), 'BAD_MODE')
  assert.equal(kunciPribadi('u-1', `${nama}.m4a`), `pribadi/u-1/${nama}.m4a`)
})

test('isi undangan: foto/musik ke bucket publik, slug & jenis diperiksa, alamat lama diganti', async () => {
  const { validateUndangan, kunciUndangan, gantiAlamat } = await import('../functions/r2-sign/inti.ts')
  const no = (b) => { try { validateUndangan(b); return 'NO_ERROR' } catch (e) { return e.message } }
  assert.equal(validateUndangan({ op: 'put', slug: 'laras-bima', jenis: 'foto', ext: 'JPG', size: 5e5 }).ext, 'jpg')
  assert.equal(no({ op: 'put', slug: 'laras-bima', jenis: 'foto', ext: 'mp3', size: 5e5 }), 'BAD_TYPE', 'musik bukan foto')
  assert.equal(no({ op: 'put', slug: 'laras-bima', jenis: 'musik', ext: 'exe', size: 5e5 }), 'BAD_TYPE')
  assert.equal(no({ op: 'put', slug: '../x', jenis: 'foto', ext: 'jpg', size: 5e5 }), 'BAD_SLUG')
  assert.equal(no({ op: 'put', slug: 'laras-bima', jenis: 'foto', ext: 'jpg', size: 50e6 }), 'BAD_SIZE')
  assert.equal(no({ op: 'hapus', slug: 'laras-bima' }), 'BAD_MODE')
  assert.equal(kunciUndangan('laras-bima', 'foto-a.jpg'), 'undangan/laras-bima/foto-a.jpg')
  const lama = 'https://x.supabase.co/storage/v1/object/public/undangan/laras-bima/'
  const g = gantiAlamat({ photos: { hero: { src: lama + 'foto-1.jpg' } }, musik: { lagu: [{ src: lama + 'musik-2.mp3' }] }, lain: 'https://x.supabase.co/storage/v1/object/public/undangan/acara-lain/f.jpg' }, lama, 'https://pub-1.r2.dev/undangan/laras-bima/')
  assert.equal(g.jumlah, 2)
  assert.equal(g.config.photos.hero.src, 'https://pub-1.r2.dev/undangan/laras-bima/foto-1.jpg')
  assert.match(g.config.lain, /acara-lain/, 'acara lain tidak disentuh')
})

test('HP tamu Buku Tamu: foto/suara saja, maks 12 MB, hanya produk buku tamu', () => {
  const p = (o) => validate({ mode: 'put', slug: 'laras-bima', code: 'qrmeja01', product: 'buku-tamu-digital', tamu: true, ext: 'jpg', size: 2e6, ...o })
  assert.equal(p({}).tamu, true); assert.equal(p({ ext: 'weba' }).ext, 'weba')
  assert.throws(() => p({ ext: 'mp4' }), /BAD_TYPE/)
  assert.throws(() => p({ size: 13e6 }), /BAD_SIZE/)
  assert.throws(() => p({ product: 'qr-digicam' }), /BAD_TYPE/)
  assert.equal(validate({ mode: 'put', slug: 'laras-bima', code: 'abcd1234', product: 'buku-tamu-digital', ext: 'jpg', size: 2e6 }).tamu, undefined, 'tablet biasa tetap jalur lama')
})
