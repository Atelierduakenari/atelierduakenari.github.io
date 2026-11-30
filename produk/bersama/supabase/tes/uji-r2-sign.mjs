// Tes logika Edge Function r2-sign (tanpa Deno, tanpa akun R2). Jalankan: npm install, lalu npm test.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AwsClient } from 'aws4fetch'
import { validate, objectKey, presign, viewerCall } from '../functions/r2-sign/inti.ts'

test('pemeriksa GET: telepon & booth ikut menerima daftar file, buku tamu tidak', () => {
  const g = (product) => validate({ mode: 'get', slug: 'laras-bima', key: 'tokentamu1', product, files: [`events/laras-bima/${product}/2027-02-14/a.weba`] })
  assert.deepEqual(viewerCall(g('telepon-pesan-suara')).args.p_files, ['events/laras-bima/telepon-pesan-suara/2027-02-14/a.weba'])
  assert.equal(viewerCall(g('ipadbooth-acara')).fn, 'booth_boleh_lihat')
  assert.equal(viewerCall(g('buku-tamu-digital')).args.p_files, undefined)
  assert.equal(viewerCall(g('qr-digicam')), null, 'produk tanpa pemeriksa = ditolak')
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
