// Reads a dropped audio file on the device: magic bytes, ID3v2 / MP4 tags, embedded cover (resized to 600 px WebP), SHA-256.
// shortcut: hashes the whole file in memory (fine up to the 50 MB limit); switch to an incremental hash for bigger files.
const latin = new TextDecoder('latin1'), utf8 = new TextDecoder('utf-8'), u16 = new TextDecoder('utf-16'), u16be = new TextDecoder('utf-16be');

function jenis(b) {
  if (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) return 'audio/mpeg';
  if (latin.decode(b.subarray(4, 8)) === 'ftyp') return 'audio/mp4';
  if (b[0] === 0xff && (b[1] & 0xf6) === 0xf0) return 'audio/aac';
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0) return 'audio/mpeg';
  return null;
}
const syncsafe = (b, i) => (b[i] << 21) | (b[i + 1] << 14) | (b[i + 2] << 7) | b[i + 3];
const be32 = (b, i) => ((b[i] << 24) >>> 0) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3];
const bersih = (s) => s.replace(/\0+$/g, '').replace(/^﻿/, '').trim();
function teks(enc, b) { return bersih(enc === 0 ? latin.decode(b) : enc === 1 ? u16.decode(b) : enc === 2 ? u16be.decode(b) : utf8.decode(b)); }

function id3(b) {
  const ver = b[3], flags = b[5], ukuran = syncsafe(b, 6) + 10, out = {};
  if (ver < 3) return out; // ID3v2.2: rare, fall back to the file name
  let i = 10;
  if (flags & 0x40) i += ver === 4 ? syncsafe(b, 10) : be32(b, 10) + 4;
  while (i + 10 < Math.min(ukuran, b.length)) {
    const id = latin.decode(b.subarray(i, i + 4));
    if (!/^[A-Z0-9]{4}$/.test(id)) break;
    const n = ver === 4 ? syncsafe(b, i + 4) : be32(b, i + 4), d = b.subarray(i + 10, i + 10 + n);
    if (id === 'TIT2') out.title = teks(d[0], d.subarray(1));
    else if (id === 'TPE1') out.artist = teks(d[0], d.subarray(1));
    else if (id === 'TALB') out.album = teks(d[0], d.subarray(1));
    else if (id === 'APIC' && !out.cover) {
      const enc = d[0]; let j = 1; while (j < d.length && d[j] !== 0) j++;
      const mime = latin.decode(d.subarray(1, j)) || 'image/jpeg'; j += 2; // null + picture type
      if (enc === 1 || enc === 2) { while (j + 1 < d.length && !(d[j] === 0 && d[j + 1] === 0)) j += 2; j += 2; } else { while (j < d.length && d[j] !== 0) j++; j++; }
      out.cover = { data: d.slice(j), type: mime.includes('/') ? mime : `image/${mime.toLowerCase()}` };
    }
    i += 10 + n;
  }
  return out;
}

function mp4(b) {
  const out = {};
  const jalan = (a, z, jalur) => {
    let i = a;
    while (i + 8 <= z) {
      let n = be32(b, i); const t = latin.decode(b.subarray(i + 4, i + 8));
      let h = 8; if (n === 1) { n = be32(b, i + 12); h = 16; } else if (n === 0) n = z - i;
      if (n < 8 || i + n > z) break;
      const isi = i + h, akhir = i + n;
      if (['moov', 'udta', 'ilst'].includes(t)) jalan(isi, akhir, t);
      else if (t === 'meta') jalan(isi + 4, akhir, t);
      else if (jalur === 'ilst') {
        const dAt = isi; // child 'data' atom
        if (latin.decode(b.subarray(dAt + 4, dAt + 8)) === 'data') {
          const tipe = be32(b, dAt + 8), payload = b.subarray(dAt + 16, dAt + be32(b, dAt));
          if (t === '©nam') out.title = utf8.decode(payload);
          else if (t === '©ART') out.artist = utf8.decode(payload);
          else if (t === '©alb') out.album = utf8.decode(payload);
          else if (t === 'covr') out.cover = { data: payload.slice(), type: tipe === 14 ? 'image/png' : 'image/jpeg' };
        }
      }
      i = akhir;
    }
  };
  jalan(0, b.length, '');
  return out;
}

async function kecilkan(c) {
  try {
    const bmp = await createImageBitmap(new Blob([c.data], { type: c.type }));
    const s = Math.min(1, 600 / Math.max(bmp.width, bmp.height));
    const cv = new OffscreenCanvas(Math.round(bmp.width * s), Math.round(bmp.height * s));
    cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
    return await cv.convertToBlob({ type: 'image/webp', quality: 0.85 });
  } catch { return null; }
}

self.onmessage = async ({ data: { id, file } }) => {
  try {
    const buf = new Uint8Array(await file.arrayBuffer());
    const mime = jenis(buf);
    if (!mime) return self.postMessage({ id, error: 'Isi file bukan MP3 atau M4A.' });
    const tag = mime === 'audio/mp4' ? mp4(buf) : buf[0] === 0x49 ? id3(buf) : {};
    const sha = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map((x) => x.toString(16).padStart(2, '0')).join('');
    const cover = tag.cover && tag.cover.data.length < 5 * 1024 * 1024 ? await kecilkan(tag.cover) : null;
    self.postMessage({ id, mime, sha256: sha, title: tag.title || '', artist: tag.artist || '', album: tag.album || '', cover });
  } catch (e) { self.postMessage({ id, error: `File tidak terbaca (${e.message}).` }); }
};
