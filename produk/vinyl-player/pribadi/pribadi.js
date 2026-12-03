// Piringan Pribadi: pemutar lagu pribadi pemilik. Lagu di Supabase Storage bucket "pribadi" (privat, folder <user id>/),
// login sama dengan dasbor pemilik. Tidak ada link publik; lagu diputar lewat signed URL 6 jam. SQL: supabase/pribadi.sql.
import { tokenPemilik, contoh, $, esc, fmtWaktu } from '../bersama/api.js';
import { Turntable } from '../bersama/vinyl.js';
import { Pemutar, sesiMedia } from '../bersama/audio.js';
import { tanda, getar, goyang } from '../bersama/interaksi.js';

const C = window.UNDANGAN_CONFIG || {};
const ST = `${C.SUPABASE_URL}/storage/v1`;
const AUDIO = /\.(mp3|m4a|aac)$/i, GAMBAR = /\.(jpe?g|png|webp)$/i, MAKS = 30 * 1024 * 1024;
const pemutar = new Pemutar('saku');
let token, uid, lagu = [], idx = 0, tt, berputar = false, sibuk = false;
const urlCache = new Map();

async function st(path, { method = 'POST', body, json = true, headers = {} } = {}) {
  let r;
  try { r = await fetch(`${ST}${path}`, { method, headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, ...(json && body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: json && body ? JSON.stringify(body) : body }); }
  catch { throw new Error('Tidak ada koneksi. Periksa internet lalu coba lagi.'); }
  const j = await r.json().catch(() => null);
  if (r.status === 404 && /bucket/i.test(j?.message || '')) throw new Error('Penyimpanan pribadi belum dipasang. Jalankan supabase/pribadi.sql di Supabase.');
  if (!r.ok) throw new Error(j?.message || j?.error || `Galat ${r.status}`);
  return j;
}
const enc = (p) => p.split('/').map(encodeURIComponent).join('/');
// "Artis - Judul" -> { artist, title }
function namaLagu(file) {
  const dasar = file.replace(/\.[^.]+$/, '').replace(/\s*[([](official|lyric|audio|video|visualizer)[^)\]]*[)\]]/gi, '').trim();
  const [a, ...t] = dasar.split(' - ');
  return t.length ? { artist: a, title: t.join(' - ') } : { artist: '', title: dasar };
}

async function daftarFile() {
  if (contoh) return [{ path: 'contoh', name: 'Dua Kenari - Lagu Contoh.mp3', contohUrl: '../contoh/lagu-contoh.mp3' }];
  const isi = await st('/object/list/pribadi', { body: { prefix: `${uid}/`, limit: 1000, sortBy: { column: 'name', order: 'asc' } } });
  return isi.filter((f) => f.id).map((f) => ({ path: `${uid}/${f.name}`, name: f.name }));
}
async function urlTanda(path) {
  const c = urlCache.get(path); if (c && c.exp > Date.now()) return c.u;
  const r = await st(`/object/sign/pribadi/${enc(path)}`, { body: { expiresIn: 6 * 3600 } });
  const u = `${ST}${r.signedURL}`; urlCache.set(path, { u, exp: Date.now() + 5.5 * 3600e3 }); return u;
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

// Unggah: nama file dibersihkan (dipakai sebagai judul), file yang sama ditimpa.
async function unggah(files) {
  if (contoh) return void ($('#unggah-status').textContent = 'Mode contoh: unggah dimatikan.');
  const pilihan = [...files].filter((f) => AUDIO.test(f.name) || GAMBAR.test(f.name));
  const ditolak = [...files].length - pilihan.length;
  const label = $('#tambah'); label.setAttribute('aria-disabled', 'true');
  let ok = 0, gagal = [];
  for (const [i, f] of pilihan.entries()) {
    $('#unggah-status').textContent = `Mengunggah ${i + 1} dari ${pilihan.length}: ${f.name}`;
    if (f.size > MAKS) { gagal.push(`${f.name} (lebih dari 30 MB)`); continue; }
    const nama = f.name.normalize('NFC').replace(/[^\p{L}\p{N} ._()&,'-]/gu, '').replace(/\s+/g, ' ').trim() || `lagu-${Date.now()}.m4a`;
    const tipe = f.type || (/\.mp3$/i.test(nama) ? 'audio/mpeg' : /\.(m4a|aac)$/i.test(nama) ? 'audio/mp4' : 'image/jpeg');
    try { await st(`/object/pribadi/${enc(`${uid}/${nama}`)}`, { body: f, json: false, headers: { 'Content-Type': tipe, 'x-upsert': 'true' } }); ok++; urlCache.delete(`${uid}/${nama}`); }
    catch (e) { gagal.push(`${f.name} (${e.message})`); }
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
    await st('/object/pribadi', { method: 'DELETE', body: { prefixes: [t.path, ...(t.cover ? [t.cover] : [])] } });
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
  if (!contoh) { try { uid = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch {} }
  try {
    $('#gagal').hidden = true; document.querySelector('.sampul').hidden = false;
    $('#contoh').hidden = !contoh;
    await muatDaftar();
    document.querySelector('.sampul').removeAttribute('aria-busy');
  } catch (e) { gagalTampil('Lagu belum bisa dibuka', e.message); }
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
