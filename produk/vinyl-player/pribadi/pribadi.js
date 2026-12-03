// Piringan Pribadi: pemutar lagu pribadi pemilik. Lagu di Cloudflare R2 folder pribadi/<user id>/ lewat r2-sign (mode 'pribadi'),
// login sama dengan dasbor pemilik. Tidak ada link publik; lagu diputar lewat URL bertanda tangan 6 jam.
// Nama file di R2 = base64url("Artis - Judul") + ekstensi; gambar dengan nama sama jadi label piringan.
import { tokenPemilik, contoh, $, esc, fmtWaktu } from '../bersama/api.js';
import { Turntable } from '../bersama/vinyl.js';
import { Pemutar, sesiMedia } from '../bersama/audio.js';
import { tanda, getar, goyang } from '../bersama/interaksi.js';

const C = window.UNDANGAN_CONFIG || {};
const AUDIO = /\.(mp3|m4a)$/i, GAMBAR = /\.(jpe?g|png|webp)$/i, MAKS = 30e6;
const pemutar = new Pemutar('saku');
let token, lagu = [], idx = 0, tt, berputar = false, sibuk = false;
const urlCache = new Map();

const PESAN = {
  LOGIN: 'Sesi login habis. Masuk lagi di dasbor pemilik.', NOT_OWNER: 'Akun ini bukan akun pemilik Dua Kenari.',
  BAD_SLUG: 'Penjaga pintu R2 belum diperbarui. Tempel ulang TEMPEL-r2-sign.ts di Supabase.', BAD_SIZE: 'file lebih dari 30 MB', BAD_TYPE: 'hanya MP3, M4A, atau gambar',
};
async function r2p(body) {
  let r;
  try { r = await fetch(`${C.SUPABASE_URL}/functions/v1/r2-sign`, { method: 'POST', headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'pribadi', ...body }) }); }
  catch { throw new Error('Tidak ada koneksi. Periksa internet lalu coba lagi.'); }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(PESAN[j?.error] || j?.error || `Galat ${r.status}`);
  return j;
}
const b64 = (t) => btoa(String.fromCharCode(...new TextEncoder().encode(t))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const dariB64 = (t) => { try { return new TextDecoder().decode(Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))); } catch { return t; } };

// "Artis - Judul" -> { artist, title }
function namaLagu(file) {
  const dasar = file.replace(/\.[^.]+$/, '').replace(/\s*[([](official|lyric|audio|video|visualizer)[^)\]]*[)\]]/gi, '').trim();
  const [a, ...t] = dasar.split(' - ');
  return t.length ? { artist: a, title: t.join(' - ') } : { artist: '', title: dasar };
}

// path = nama file di R2 (tanpa folder; folder ditentukan server dari login), name = nama tampilan + ekstensi.
async function daftarFile() {
  if (contoh) return [{ path: 'contoh', name: 'Dua Kenari - Lagu Contoh.mp3', contohUrl: '../contoh/lagu-contoh.mp3' }];
  const { files } = await r2p({ op: 'list' });
  return files.map((f) => { const i = f.file.lastIndexOf('.'); return { path: f.file, name: `${dariB64(f.file.slice(0, i))}${f.file.slice(i)}` }; })
    .sort((x, y) => x.name.localeCompare(y.name, 'id'));
}
async function urlTanda(path) {
  const c = urlCache.get(path); if (c && c.exp > Date.now()) return c.u;
  const { urls } = await r2p({ op: 'get', files: [path] });
  urlCache.set(path, { u: urls[path], exp: Date.now() + 5.5 * 3600e3 }); return urls[path];
}

async function muatDaftar() {
  const semua = await daftarFile();
  const sampul = new Map(semua.filter((f) => GAMBAR.test(f.name)).map((f) => [f.name.replace(/\.[^.]+$/, ''), f.path]));
  const kini = lagu[idx]?.path;
  lagu = semua.filter((f) => AUDIO.test(f.name)).map((f) => ({ ...f, ...namaLagu(f.name), cover: sampul.get(f.name.replace(/\.[^.]+$/, '')) || null }));
  idx = Math.max(0, lagu.findIndex((t) => t.path === kini));
  $('#daftar').innerHTML = lagu.length ? lagu.map((t, i) => `<li data-i="${i}"><button type="button" class="pilih"><span class="no">A${i + 1}</span>
      <span class="t"><strong>${esc(t.title)}</strong><small>${esc(t.artist || '—')}</small></span><span class="d"></span></button>
      <button type="button" class="hapus" data-hapus="${i}" aria-label="Hapus ${esc(t.title)}">×</button></li>`).join('')
    : '<li class="kosong">Belum ada lagu. Ketuk "+ Tambah lagu".</li>';
  $('#putar').disabled = !lagu.length;
  $('#petunjuk').textContent = lagu.length ? 'Ketuk piringan untuk memutar' : '';
  await tampilkan();
}

async function tampilkan() {
  const t = lagu[idx];
  $('#judul').textContent = t ? t.title : '—';
  const cover = t?.cover ? await urlTanda(t.cover).catch(() => null) : null;
  tt.setLabel({ title: t ? t.title : 'Piringan Pribadi', sub: t ? `A${idx + 1}` : '', cover });
  tandaiDaftar();
  if (t) sesiMedia({ title: t.title, artist: t.artist, album: 'Piringan Pribadi', cover, onPlay: () => mulai(), onPause: () => jeda(), onNext: () => pilih(idx + 1), onPrev: () => pilih(idx - 1) });
}
function tandaiDaftar() {
  for (const li of document.querySelectorAll('#daftar li[data-i]')) { const ya = Number(li.dataset.i) === idx; li.classList.toggle('aktif', ya); li.classList.toggle('berputar', ya && berputar); }
}
function setMain(on) {
  berputar = on; tandaiDaftar(); $('#putar').classList.toggle('main', on); $('#putar').setAttribute('aria-label', on ? 'Jeda' : 'Putar');
  tt.setPlaying(on); if (on) $('#petunjuk').classList.add('hilang');
}
const urlLagu = (t) => (t.contohUrl ? Promise.resolve(t.contohUrl) : urlTanda(t.path));

// Dipanggil langsung dari ketukan, supaya iOS mengizinkan play().
async function mulai() {
  if (sibuk || !lagu.length) return;
  sibuk = true;
  const tombol = $('#putar'), tunggu = setTimeout(() => tombol.classList.add('memuat'), 150);
  try {
    const t = lagu[idx];
    if (pemutar.kunci === t.path) { const p = pemutar.lanjut(); tt.turunkan(); await p; }
    else { tt.turunkan(); await pemutar.putar({ kunci: t.path, url: await urlLagu(t) }); }
    setMain(true); tanda(tombol, 'berhasil');
  } catch {
    tanda(tombol, 'gagal', 500); getar([20, 40, 20]);
    setMain(false); tt.angkat(); $('#petunjuk').classList.remove('hilang');
    $('#petunjuk').textContent = 'Lagu belum bisa diputar. Periksa koneksi lalu ketuk lagi.';
  } finally { sibuk = false; clearTimeout(tunggu); tombol.classList.remove('memuat'); }
}
function jeda() { pemutar.jeda(); setMain(false); }
const toggle = () => (berputar ? jeda() : mulai());
async function pilih(i) { if (!lagu.length) return; idx = (i + lagu.length) % lagu.length; await tampilkan(); pemutar.kunci = null; await mulai(); }

function detak() {
  const t = lagu[idx];
  if (t) {
    const pos = pemutar.kunci === t.path ? pemutar.posisiMs() : 0, dur = pemutar.kunci === t.path ? pemutar.durasiMs() : 0;
    tt.setProgress(dur ? pos / dur : 0, dur); $('#waktu').textContent = `${fmtWaktu(pos)} / ${dur ? fmtWaktu(dur) : '–:––'}`;
  }
  requestAnimationFrame(detak);
}

// Unggah ke R2: minta URL PUT 10 menit, lalu kirim file langsung dari perangkat. Nama sama = ditimpa.
async function unggah(files) {
  if (contoh) return void ($('#unggah-status').textContent = 'Mode contoh: unggah dimatikan.');
  const pilihan = [...files].filter((f) => AUDIO.test(f.name) || GAMBAR.test(f.name));
  const ditolak = [...files].length - pilihan.length;
  const label = $('#tambah'); label.setAttribute('aria-disabled', 'true');
  let ok = 0; const gagal = [];
  for (const [i, f] of pilihan.entries()) {
    $('#unggah-status').textContent = `Mengunggah ${i + 1} dari ${pilihan.length}: ${f.name}`;
    if (f.size > MAKS) { gagal.push(`${f.name} (lebih dari 30 MB)`); continue; }
    const ext = f.name.split('.').pop().toLowerCase().replace('jpeg', 'jpg');
    const tampil = f.name.replace(/\.[^.]+$/, '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, 100) || `Lagu ${Date.now()}`;
    try {
      const s = await r2p({ op: 'put', name: b64(tampil), ext, size: f.size });
      let r; try { r = await fetch(s.url, { method: 'PUT', headers: { 'Content-Type': s.headers['content-type'] }, body: f }); } catch { throw new Error('koneksi putus'); }
      if (!r.ok) throw new Error(`R2 ${r.status}`);
      ok++; urlCache.delete(s.file);
    } catch (e) { gagal.push(`${f.name} (${e.message})`); }
  }
  label.removeAttribute('aria-disabled');
  $('#unggah-status').textContent = [ok ? `${ok} file masuk.` : '', ditolak ? `${ditolak} file dilewati (bukan MP3/M4A/gambar; video MP4 ubah dulu jadi M4A).` : '', gagal.length ? `Gagal: ${gagal.join(', ')}` : ''].filter(Boolean).join(' ');
  if (gagal.length || !ok) goyang(label); else tanda(label, 'berhasil');
  await muatDaftar().catch((e) => ($('#unggah-status').textContent = e.message));
}

async function hapus(i) {
  const t = lagu[i];
  if (!t || contoh || !confirm(`Hapus "${t.title}" dari piringan pribadi? File di cloud ikut terhapus.`)) return;
  try {
    if (pemutar.kunci === t.path) { jeda(); pemutar.kunci = null; }
    await r2p({ op: 'hapus', files: [t.path, ...(t.cover ? [t.cover] : [])] });
    await muatDaftar();
  } catch (e) { $('#unggah-status').textContent = e.message; getar([20, 40, 20]); }
}

function gagalTampil(judul, pesan, masuk = false) {
  document.querySelector('.sampul').hidden = true; $('#gagal').hidden = false;
  $('#gagal-judul').textContent = judul; $('#gagal-pesan').textContent = pesan; $('#masuk').hidden = !masuk; $('#ulang').hidden = masuk;
}
async function muat() {
  if (!contoh && !C.SUPABASE_URL) return gagalTampil('Belum tersambung', 'Layanan belum tersambung.');
  token = await tokenPemilik();
  if (!token) return gagalTampil('Masuk dulu', 'Piringan Pribadi memakai login dasbor pemilik. Masuk di sana, lalu buka halaman ini lagi.', true);
  try {
    $('#gagal').hidden = true; document.querySelector('.sampul').hidden = false;
    $('#contoh').hidden = !contoh;
    await muatDaftar();
    document.querySelector('.sampul').removeAttribute('aria-busy');
  } catch (e) { gagalTampil('Lagu belum bisa dibuka', e.message, e.message === PESAN.LOGIN); }
}

tt = new Turntable($('#tt'), { style: 'walnut', onToggle: toggle, onSeek: (ms) => { if (pemutar.kunci === lagu[idx]?.path) pemutar.geser(ms); } });
$('#putar').addEventListener('click', toggle);
$('#daftar').addEventListener('click', (e) => {
  const h = e.target.closest('[data-hapus]'); if (h) return hapus(Number(h.dataset.hapus));
  const li = e.target.closest('li[data-i]'); if (li) pilih(Number(li.dataset.i));
});
$('#file').addEventListener('change', (e) => { if (e.target.files.length) unggah(e.target.files).finally(() => (e.target.value = '')); });
$('#ulang').addEventListener('click', muat);
$('#keluar').addEventListener('click', () => { jeda(); try { localStorage.removeItem('dk-owner-sesi'); } catch {} location.reload(); });
pemutar.onended = () => pilih(idx + 1); // ulang dari awal setelah lagu terakhir
requestAnimationFrame(detak);
muat();
