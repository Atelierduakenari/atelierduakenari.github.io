// Tes kecil pemilik/zip.js: hasilnya harus bisa dibuka unzip standar (dicek dengan modul zipfile Python bila ada).
// Jalankan: node uji-zip.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
globalThis.window = globalThis
eval(readFileSync(new URL('../../pemilik/zip.js', import.meta.url), 'utf8'))
assert.equal(window.DK_ZIP.crc32(new TextEncoder().encode('123456789')), 0xcbf43926) // nilai uji CRC-32 standar
const a = new Uint8Array([1, 2, 3, 250]), b = new TextEncoder().encode('waktu,tamu\r\nBu Ratna ✓')
const zip = new Uint8Array(await window.DK_ZIP([{ name: '001 Tante Rina.weba', data: a }, { name: 'daftar.csv', data: b }]).arrayBuffer())
const f = join(tmpdir(), 'uji-telepon.zip'); writeFileSync(f, zip)
const out = execFileSync('python', ['-c', `import zipfile,sys;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print([(i.filename,i.file_size) for i in z.infolist()]);print(z.read('daftar.csv').decode())`, f], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }).toString()
assert.match(out, /001 Tante Rina\.weba', 4/); assert.match(out, /Bu Ratna ✓/)
console.log('OK zip.js')
