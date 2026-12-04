// Piringan Pribadi: pemutar lagu pribadi pemilik. Lagu di Cloudflare R2 folder pribadi/<user id>/ lewat r2-sign (mode 'pribadi'),
// login sama dengan dasbor pemilik. Tidak ada link publik; lagu diputar lewat URL bertanda tangan 6 jam.
// Nama file di R2 = base64url("Artis - Judul") + ekstensi; gambar dengan nama sama jadi label piringan.
// rak.json (di folder yang sama) = pengelompokan: { jenis: { <file>: "R&B" }, rak: [{ nama, lagu: [<file>] }] }.
import { tokenPemilik, contoh, qs, $, esc, fmtWaktu, jagaLayar } from '../bersama/api.js';
import { Turntable } from '../bersama/vinyl.js';
import { Pemutar, sesiMedia } from '../bersama/audio.js';
import { tanda, getar, goyang } from '../bersama/interaksi.js';

const C = window.UNDANGAN_CONFIG || {};
const AUDIO = /\.(mp3|m4a)$/i, GAMBAR = /\.(jpe?g|png|webp)$/i, MAKS = 30e6, RAK = 'rak.json';
const TANPA = 'Belum dikelompokkan';
const pemutar = new Pemutar('saku');
let token, lagu = [], meta = { jenis: {}, rak: [] }, adaRak = false;
let kini = null, antrean = [], tab = 'semua', grup = null, cari = '', diatur = null;
let tt, berputar = false, sibuk = false, lirikUntuk;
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
  return t.length ? { artist: a.trim(), title: t.join(' - ').trim() } : { artist: '', title: dasar };
}

// ---------- data ----------
async function daftarFile() {
  if (contoh) return [{ path: 'contoh-1', name: 'Dua Kenari - Lagu Contoh.mp3', contohUrl: '../contoh/lagu-contoh.mp3' }, { path: 'contoh-2', name: 'Dua Kenari - Sore di Teras.mp3', contohUrl: '../contoh/lagu-contoh.mp3' }];
  const { files } = await r2p({ op: 'list' });
  adaRak = files.some((f) => f.file === RAK);
  return files.filter((f) => f.file !== RAK).map((f) => { const i = f.file.lastIndexOf('.'); return { path: f.file, name: `${dariB64(f.file.slice(0, i))}${f.file.slice(i)}` }; });
}
async function urlTanda(path) {
  const c = urlCache.get(path); if (c && c.exp > Date.now()) return c.u;
  const { urls } = await r2p({ op: 'get', files: [path] });
  urlCache.set(path, { u: urls[path], exp: Date.now() + 5.5 * 3600e3 }); return urls[path];
}
async function muatMeta() {
  let m = null;
  if (contoh) { try { m = JSON.parse(localStorage.getItem('piringan-contoh-rak')); } catch {} }
  else if (adaRak) { urlCache.delete(RAK); m = await fetch(await urlTanda(RAK), { cache: 'no-store' }).then((r) => r.json()).catch(() => null); }
  meta = { jenis: m?.jenis && typeof m.jenis === 'object' ? m.jenis : {}, rak: Array.isArray(m?.rak) ? m.rak.filter((r) => r?.nama && Array.isArray(r.lagu)) : [] };
}
async function simpanMeta() {
  const ada = new Set(lagu.map((t) => t.path)); // buang lagu yang sudah dihapus
  meta.jenis = Object.fromEntries(Object.entries(meta.jenis).filter(([p, j]) => ada.has(p) && j));
  meta.rak = meta.rak.map((r) => ({ nama: r.nama, lagu: r.lagu.filter((p) => ada.has(p)) }));
  const isi = JSON.stringify(meta);
  if (contoh) return localStorage.setItem('piringan-contoh-rak', isi);
  const s = await r2p({ op: 'put', name: 'rak', ext: 'json', size: new Blob([isi]).size });
  const r = await fetch(s.url, { method: 'PUT', headers: { 'Content-Type': s.headers['content-type'] }, body: isi }).catch(() => null);
  if (!r?.ok) throw new Error('Pengelompokan belum tersimpan. Periksa koneksi.');
  adaRak = true;
}

async function muatSemua() {
  const semua = await daftarFile();
  const sampul = new Map(semua.filter((f) => GAMBAR.test(f.name)).map((f) => [f.name.replace(/\.[^.]+$/, ''), f.path]));
  lagu = semua.filter((f) => AUDIO.test(f.name)).map((f) => ({ ...f, ...namaLagu(f.name), cover: sampul.get(f.name.replace(/\.[^.]+$/, '')) || null }))
    .sort((x, y) => x.title.localeCompare(y.title, 'id'));
  await muatMeta();
  // sampul kecil di daftar: satu permintaan tanda tangan untuk semua sampul sekaligus
  const perlu = lagu.map((t) => t.cover).filter((c) => c && !(urlCache.get(c)?.exp > Date.now())).slice(0, 200);
  if (perlu.length) try { const { urls } = await r2p({ op: 'get', files: perlu }); for (const [f, u] of Object.entries(urls)) urlCache.set(f, { u, exp: Date.now() + 5.5 * 3600e3 }); } catch {}
  if (!lagu.some((t) => t.path === kini)) kini = lagu[0]?.path || null;
  $('#putar').disabled = !lagu.length;
  $('#petunjuk').textContent = lagu.length ? 'Ketuk piringan untuk memutar' : '';
  render();
  await tampilkan();
}

// ---------- kelompok ----------
const laguDari = (path) => lagu.find((t) => t.path === path);
const jenisDari = (t) => meta.jenis[t.path] || '';
function kelompokan() {
  const g = new Map(), tambah = (nama, t) => { if (!g.has(nama)) g.set(nama, []); g.get(nama).push(t); };
  if (tab === 'artis') for (const t of lagu) tambah(t.artist || 'Tanpa nama artis', t);
  if (tab === 'jenis') for (const t of lagu) tambah(jenisDari(t) || TANPA, t);
  if (tab === 'rak') for (const r of meta.rak) g.set(r.nama, r.lagu.map(laguDari).filter(Boolean));
  const urut = [...g.entries()].sort(([a], [b]) => (a === TANPA) - (b === TANPA) || a.localeCompare(b, 'id'));
  return tab === 'rak' ? [...g.entries()] : urut; // rak mengikuti urutan dibuat
}
function laguTampil() {
  let daftar = lagu;
  if (tab !== 'semua' && grup !== null) daftar = (kelompokan().find(([n]) => n === grup)?.[1]) || [];
  const q = cari.trim().toLocaleLowerCase('id');
  return q ? daftar.filter((t) => `${t.title} ${t.artist} ${jenisDari(t)}`.toLocaleLowerCase('id').includes(q)) : daftar;
}

function render() {
  for (const b of document.querySelectorAll('.tab-rak [data-tab]')) b.setAttribute('aria-selected', String(b.dataset.tab === tab));
  const diGrup = tab !== 'semua' && grup !== null, kartu = tab !== 'semua' && grup === null && !cari.trim();
  $('#kepala-grup').hidden = !diGrup;
  $('#kelompok').hidden = !kartu;
  $('#daftar').hidden = kartu;
  if (kartu) {
    const g = kelompokan();
    $('#kelompok').innerHTML = g.map(([nama, isi]) => `<li><button type="button" data-grup="${esc(nama)}"><strong>${esc(nama)}</strong><small>${isi.length} lagu</small></button></li>`).join('')
      + (tab === 'rak' ? '<li class="baru"><button type="button" data-rak-baru><strong>+ Rak baru</strong><small>Kumpulkan lagu pilihan</small></button></li>' : '')
      + (!g.length && tab !== 'rak' ? '<li class="kosong">Belum ada lagu.</li>' : '');
    return;
  }
  const isi = laguTampil();
  if (diGrup) { $('#nama-grup').textContent = grup; $('#jumlah-grup').textContent = `${isi.length} lagu`; $('#putar-grup').disabled = !isi.length; }
  $('#daftar').innerHTML = isi.length ? isi.map((t, i) => `<li data-path="${esc(t.path)}"><button type="button" class="pilih"><span class="no sampul-kecil"${t.cover && urlCache.get(t.cover) ? ` style="background-image:url(&quot;${esc(urlCache.get(t.cover).u)}&quot;)"` : ''}>${t.cover && urlCache.get(t.cover) ? '' : '♪'}</span>
      <span class="t"><strong>${esc(t.title)}</strong><small>${jenisDari(t) ? `<span class="label-jenis">${esc(jenisDari(t))}</span> · ` : ''}${esc(t.artist || '—')}</small></span><span class="d"></span></button>
      <button type="button" class="atur" data-atur="${esc(t.path)}" aria-label="Atur ${esc(t.title)}">⋯</button></li>`).join('')
    : `<li class="kosong">${!lagu.length ? 'Belum ada lagu. Ketuk "+ Tambah lagu".' : cari.trim() ? 'Tidak ada lagu yang cocok.' : tab === 'rak' ? 'Rak ini masih kosong. Ketuk ⋯ di lagu untuk memasukkannya.' : 'Belum ada lagu.'}</li>`;
  tandaiDaftar();
}
function tandaiDaftar() {
  for (const li of document.querySelectorAll('#daftar li[data-path]')) { const ya = li.dataset.path === kini; li.classList.toggle('aktif', ya); li.classList.toggle('berputar', ya && berputar); }
}

// ---------- pemutar ----------
async function tampilkan() {
  const t = laguDari(kini);
  if (t?.path !== judulAnim) { judulAnim = t?.path; masuk([$('.dek .sekarang'), $('.tv-info'), $('#tv-cover')]); }
  $('#judul').textContent = t ? t.title : '—';
  $('#artis-kini').textContent = t?.artist || '';
  if (t?.path !== lirikUntuk) { lirikUntuk = t?.path; muatLirik(); }
  const cover = t?.cover ? await urlTanda(t.cover).catch(() => null) : null;
  tt.setLabel({ title: t ? t.title : 'Piringan Pribadi', sub: t?.artist || '', cover });
  tandaiDaftar();
  isiTv(t, cover);
  if (t) sesiMedia({ title: t.title, artist: t.artist, album: 'Piringan Pribadi', cover,
    // Android TV bisa mengirim "play" dari sesi media lama saat aplikasi dibuka; abaikan sebelum ada sentuhan/tombol dari orang
    onPlay: () => { if (navigator.userActivation?.hasBeenActive === false) return; mulai(); }, onPause: () => jeda(), onNext: () => geser(1), onPrev: () => geser(-1) });
}
function setMain(on) {
  berputar = on; tandaiDaftar(); $('#putar').classList.toggle('main', on); $('#putar').setAttribute('aria-label', on ? 'Jeda' : 'Putar');
  tt.setPlaying(on); if (on) $('#petunjuk').classList.add('hilang');
  $('#tv').classList.toggle('main', on); $('#tv-putar').setAttribute('aria-label', on ? 'Jeda' : 'Putar');
}
// Latar Mode TV: satu gradasi rata dari warna rata-rata sampul ke gelap (tanpa gambar buram yang belang).
async function warnaLatar(url) {
  let w = [74, 47, 26];
  if (url) try {
    // ambil ulang tanpa cache: gambar yang sama sudah dimuat sebagai latar CSS tanpa CORS, dan salinan itu membuat canvas "tercemar"
    const blob = await (await fetch(url, { mode: 'cors', cache: 'no-store' })).blob();
    const img = new Image(), src = URL.createObjectURL(blob); img.src = src; await img.decode(); URL.revokeObjectURL(src);
    const c = document.createElement('canvas'); c.width = c.height = 12; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 12, 12);
    const d = g.getImageData(0, 0, 12, 12).data; let r = 0, gg = 0, b = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; }
    const n = d.length / 4, k = 150 / Math.max(1, Math.max(r, gg, b) / n); // samakan terangnya supaya teks tetap terbaca
    w = [r, gg, b].map((v) => Math.round(Math.min(255, (v / n) * Math.min(k, 1.6))));
  } catch {} // sampul tanpa izin CORS: pakai cokelat hangat
  $('#tv').style.setProperty('--warna', `rgb(${w.join(',')})`);
}
// Mode layar: judul, sampul, dan lagu berikutnya di antrean.
const bg = (el, url) => { el.style.backgroundImage = url ? `url("${url}")` : ''; };
async function isiTv(t, cover) {
  $('#tv-judul').textContent = t ? t.title : 'Belum ada lagu';
  $('#tv-artis').textContent = t?.artist || '';
  for (const el of [$('#tv-cover'), $('#tv-label'), $('#tv-label-besar')]) bg(el, cover);
  warnaLatar(cover);
  $('#tv-cover').classList.toggle('ada', !!cover);
  const daftar = antrean.length ? antrean : lagu.map((x) => x.path), i = daftar.indexOf(kini);
  const nx = !acak && daftar.length > 1 ? laguDari(daftar[(i + 1) % daftar.length]) : null;
  $('#tv-berikut').hidden = !nx;
  if (nx) { $('#tv-berikut-judul').textContent = `${nx.title}${nx.artist ? ` · ${nx.artist}` : ''}`; bg($('#tv-berikut-cover'), nx.cover ? await urlTanda(nx.cover).catch(() => null) : null); }
}
const urlLagu = (t) => (t.contohUrl ? Promise.resolve(t.contohUrl) : urlTanda(t.path));

// Dipanggil langsung dari ketukan, supaya iOS mengizinkan play().
async function mulai() {
  const t = laguDari(kini);
  if (sibuk || !t) return;
  sibuk = true;
  if (!antrean.includes(kini)) antrean = lagu.map((x) => x.path);
  const tombol = $('#putar'), tunggu = setTimeout(() => tombol.classList.add('memuat'), 150);
  try {
    if (pemutar.kunci === t.path) { const p = pemutar.lanjut(); tt.turunkan(); await p; }
    else { tt.turunkan(); setTimeout(() => { krek(); getar(15); }, kurangGerak.matches ? 0 : 600); await pemutar.putar({ kunci: t.path, url: await urlLagu(t) }); }
    setMain(true); tanda(tombol, 'berhasil');
  } catch {
    tanda(tombol, 'gagal', 500); getar([20, 40, 20]);
    setMain(false); tt.angkat(); $('#petunjuk').classList.remove('hilang');
    $('#petunjuk').textContent = 'Lagu belum bisa diputar. Periksa koneksi lalu ketuk lagi.';
  } finally { sibuk = false; clearTimeout(tunggu); tombol.classList.remove('memuat'); }
}
function jeda() { pemutar.jeda(); setMain(false); }
const toggle = () => (berputar ? jeda() : mulai());
// Putar satu lagu; antrean = daftar yang sedang terlihat (semua, satu artis, satu jenis, atau satu rak).
async function putarDari(path, daftar) { antrean = daftar.map((t) => t.path); kini = path; putaranKe = 1; tandaAcakUlang(); pemutar.kunci = null; await tampilkan(); await mulai(); }
async function geser(arah) {
  if (!antrean.length) antrean = lagu.map((t) => t.path);
  const i = antrean.indexOf(kini), n = antrean.length;
  if (!n) return;
  if (acak && n > 1) { // acak di dalam kelompok yang sedang diputar; "sebelumnya" kembali ke lagu yang tadi
    if (arah < 0 && riwayat.length) kini = riwayat.pop();
    else { if (kini) riwayat.push(kini); riwayat.splice(0, riwayat.length - 50); const lain = antrean.filter((p) => p !== kini); kini = lain[Math.floor(Math.random() * lain.length)]; }
  } else kini = antrean[((i < 0 ? 0 : i + arah) % n + n) % n];
  putaranKe = 1; tandaAcakUlang(); pemutar.kunci = null; await tampilkan(); await mulai();
}

// ---------- acak & ulang lagu ini (diingat di perangkat) ----------
const ULANG = [1, 2, 3, Infinity]; // 1 = tidak diulang
let acak = localStorage.getItem('piringan-acak') === '1', ulang = Number(localStorage.getItem('piringan-ulang')) || 1, putaranKe = 1;
const riwayat = [];
if (!ULANG.includes(ulang)) ulang = 1;
function tandaAcakUlang() {
  for (const b of [$('#acak'), $('#tv-acak')]) b.setAttribute('aria-pressed', String(acak));
  const teks = ulang === 1 ? 'Ulang' : ulang === Infinity ? 'Ulang ∞' : `Ulang ${putaranKe}/${ulang}`;
  for (const b of [$('#ulang'), $('#tv-ulang')]) { b.setAttribute('aria-pressed', String(ulang !== 1)); b.querySelector('.ulang-teks').textContent = teks; b.dataset.angka = ulang === 1 ? '' : ulang === Infinity ? '∞' : `${putaranKe}/${ulang}`; b.setAttribute('aria-label', teks === 'Ulang' ? 'Ulang lagu ini: mati' : teks); }
}
function setAcak() { acak = !acak; localStorage.setItem('piringan-acak', acak ? '1' : '0'); riwayat.length = 0; tandaAcakUlang(); tampilkan(); }
function setUlang() { ulang = ULANG[(ULANG.indexOf(ulang) + 1) % ULANG.length]; putaranKe = 1; localStorage.setItem('piringan-ulang', String(ulang)); tandaAcakUlang(); }
function laguSelesai() { // ulang lagu ini sesuai pilihan, lalu lanjut di antrean
  if (putaranKe < ulang) { putaranKe++; tandaAcakUlang(); barisKini = -2; pemutar.geser(0); pemutar.lanjut().catch(() => geser(1)); }
  else geser(1);
}

function detak() {
  const t = laguDari(kini);
  if (t) {
    const ya = pemutar.kunci === t.path, pos = ya ? pemutar.posisiMs() : 0, dur = ya ? pemutar.durasiMs() : 0;
    tt.setProgress(dur ? pos / dur : 0, dur); if (!menggeser) $('#waktu').textContent = `${fmtWaktu(pos)} / ${dur ? fmtWaktu(dur) : '–:––'}`;
    for (const g of [$('#geser'), $('#tv-geser')]) if (g !== menggeser) { g.value = dur ? Math.round((pos / dur) * 1000) : 0; g.style.setProperty('--isi', `${g.value / 10}%`); }
    if (!menggeser) $('#tv-pos').textContent = fmtWaktu(pos);
    $('#tv-dur').textContent = dur ? fmtWaktu(dur) : '–:––';
    if (karaoke) jalanLirik(pos);
  }
  requestAnimationFrame(detak);
}

// ---------- rasa nyata: bunyi krek jarum (sangat pelan, bisa dibisukan) + animasi ganti lagu ----------
const kurangGerak = matchMedia('(prefers-reduced-motion: reduce)');
let sfx = localStorage.getItem('piringan-sfx') !== '0', ctxSfx = null, judulAnim;
function krek(kuat = 1) { // derau pendek tersaring (jarum menyentuh alur) + dentum rendah; total < 0,2 detik, volume sekitar 3%
  if (!sfx) return;
  try {
    ctxSfx = ctxSfx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctxSfx.state !== 'running') ctxSfx.resume();
    const c = ctxSfx, t = c.currentTime, n = Math.floor(c.sampleRate * 0.16), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3) * (Math.random() < 0.04 ? 3 : 1);
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.8; g.gain.value = 0.035 * kuat;
    src.buffer = buf; src.connect(bp).connect(g).connect(c.destination); src.start(t);
    const o = c.createOscillator(), og = c.createGain(); o.frequency.value = 70; og.gain.setValueAtTime(0.05 * kuat, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(og).connect(c.destination); o.start(t); o.stop(t + 0.1);
  } catch {}
}
function tandaBunyi() { $('#bunyi').setAttribute('aria-pressed', String(sfx)); $('#bunyi').setAttribute('aria-label', sfx ? 'Bunyi efek jarum: nyala' : 'Bunyi efek jarum: bisu'); }
function masuk(els) { // judul & sampul masuk halus saat lagu berganti (hanya opacity + transform)
  if (kurangGerak.matches) return;
  for (const el of els) el?.animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' });
}

// ---------- bilah waktu & lompat ----------
let menggeser = null; // bilah yang sedang diseret (jangan ditimpa oleh detak)
function lompat(ms) { // maju/mundur relatif, untuk remote dan keyboard
  const t = laguDari(kini); if (!t || pemutar.kunci !== t.path) return;
  pemutar.geser(Math.min(Math.max(0, pemutar.durasiMs() - 500), Math.max(0, pemutar.posisiMs() + ms)));
}
for (const g of [$('#geser'), $('#tv-geser')]) {
  g.addEventListener('input', () => { // pratinjau waktu selama menyeret
    menggeser = g; const dur = pemutar.durasiMs(), ms = (g.value / 1000) * dur;
    g.style.setProperty('--isi', `${g.value / 10}%`);
    $('#waktu').textContent = `${fmtWaktu(ms)} / ${dur ? fmtWaktu(dur) : '–:––'}`; $('#tv-pos').textContent = fmtWaktu(ms);
  });
  g.addEventListener('change', () => { const t = laguDari(kini); getar(12); krek(0.5); if (t && pemutar.kunci === t.path) pemutar.geser((g.value / 1000) * pemutar.durasiMs()); menggeser = null; });
  g.addEventListener('pointerup', () => setTimeout(() => { if (menggeser === g) menggeser = null; }, 0)); // seret tanpa perubahan
  g.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); lompat(e.key === 'ArrowRight' ? 10000 : -10000); } });
}

// ---------- karaoke ----------
// Lirik bertanda waktu dari LRCLIB (lrclib.net, layanan lirik terbuka), dicari dari artis + judul; tidak disimpan di server kita.
let karaoke = localStorage.getItem('piringan-karaoke') === '1', lirik = null, barisKini = -1;
const cacheLirik = new Map();
function uraiLrc(teks) {
  const baris = [];
  for (const l of String(teks || '').split(/\r?\n/)) {
    const cap = [...l.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)], isi = l.replace(/\[[^\]]*\]/g, '').trim();
    for (const c of cap) baris.push({ t: (Number(c[1]) * 60 + Number(c[2])) * 1000, teks: isi });
  }
  return baris.sort((a, b) => a.t - b.t);
}
async function cariLirik(t) {
  if (cacheLirik.has(t.path)) return cacheLirik.get(t.path);
  const p = new URLSearchParams({ artist_name: t.artist, track_name: t.title });
  let j = t.artist ? await fetch(`https://lrclib.net/api/get?${p}`).then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;
  if (!j?.syncedLyrics) {
    const hasil = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(`${t.artist} ${t.title}`.trim())}`).then((r) => (r.ok ? r.json() : [])).catch(() => []);
    j = (Array.isArray(hasil) ? hasil : []).find((x) => x.syncedLyrics) || j;
  }
  const baris = j?.syncedLyrics ? uraiLrc(j.syncedLyrics) : [];
  if (j) cacheLirik.set(t.path, baris);
  return baris;
}
async function muatLirik() {
  const t = laguDari(kini);
  barisKini = -1; lirik = null; $('#lirik-baris').innerHTML = ''; $('#lirik-baris').style.transform = '';
  if (!karaoke || !t) return;
  tampilOffset();
  $('#lirik-info').textContent = 'Mencari lirik…';
  const baris = await cariLirik(t);
  if (laguDari(kini) !== t) return; // lagu sudah berganti
  lirik = baris;
  $('#lirik-info').textContent = baris.length ? '' : 'Lirik bertanda waktu untuk lagu ini belum ditemukan. Pastikan nama file "Artis - Judul" sudah benar.';
  $('#lirik-baris').innerHTML = baris.map((b) => `<li class="${b.teks ? '' : 'jeda'}">${esc(b.teks)}</li>`).join('');
}
function jalanLirik(pos) {
  if (!lirik?.length) return;
  const p = pos + MAJU_LIRIK + (offsetLirik[kini] || 0);
  let i = -1; while (i + 1 < lirik.length && lirik[i + 1].t <= p) i++;
  const li = $('#lirik-baris').children;
  if (i !== barisKini) {
    barisKini = i;
    for (let k = 0; k < li.length; k++) { li[k].classList.toggle('kini', k === i); li[k].classList.toggle('lewat', k < i); }
    const el = li[Math.max(0, i)], kotak = $('#lirik');
    if (el) $('#lirik-baris').style.transform = `translateY(${kotak.clientHeight / 2 - el.offsetTop - el.offsetHeight / 2}px)`;
  }
  // Sapuan emas kata demi kata. LRC hanya punya waktu per baris, jadi lama nyanyi diperkirakan dari panjang teks
  // (± 70 ms per huruf), dibatasi oleh awal baris berikutnya.
  if (i >= 0 && li[i]) {
    const a = lirik[i].t, b = lirik[i + 1]?.t ?? a + 6000, lama = Math.min(b - a, Math.max(1200, lirik[i].teks.length * 70));
    li[i].style.setProperty('--isi', `${Math.min(100, Math.max(0, ((p - a) / lama) * 100))}%`);
  }
}
// Pengatur waktu lirik per lagu (diingat): + = lirik muncul lebih cepat. MAJU_LIRIK = baris tampil sedikit sebelum dinyanyikan.
const MAJU_LIRIK = 300;
let offsetLirik = {};
try { offsetLirik = JSON.parse(localStorage.getItem('piringan-offset-lirik')) || {}; } catch {}
function tampilOffset() {
  const o = offsetLirik[kini] || 0;
  $('#lirik-offset').textContent = o ? `Lirik ${o > 0 ? '+' : '−'}${(Math.abs(o) / 1000).toLocaleString('id-ID', { minimumFractionDigits: 1 })} dtk` : 'Waktu lirik pas';
}
function geserLirik(ms) {
  if (!kini) return;
  offsetLirik[kini] = Math.max(-5000, Math.min(5000, (offsetLirik[kini] || 0) + ms));
  if (!offsetLirik[kini]) delete offsetLirik[kini];
  try { localStorage.setItem('piringan-offset-lirik', JSON.stringify(offsetLirik)); } catch {}
  barisKini = -2; tampilOffset();
}
function setKaraoke(on) {
  karaoke = on; localStorage.setItem('piringan-karaoke', on ? '1' : '0');
  $('#karaoke').setAttribute('aria-pressed', String(on)); $('#tv-karaoke').setAttribute('aria-pressed', String(on)); $('#lirik-blok').hidden = !on; tampilOffset();
  $('#tv').classList.toggle('karaoke', on);
  muatLirik();
}

// ---------- mode layar (iPad, proyektor, TV) ----------
let tDiam;
function setLayar(on, penuh = true) {
  document.body.classList.toggle('layar', on); $('#tv').hidden = !on;
  // satu kotak lirik dipakai bersama: pindah ke layar TV dan kembali
  if (on) $('#tv-lirik-tempat').append($('#lirik-blok')); else $('#petunjuk').before($('#lirik-blok'));
  if (on) setTimeout(() => $('#tv-putar').focus(), 50);
  $('#layar').setAttribute('aria-pressed', String(on)); $('#layar-teks').textContent = on ? 'Keluar layar' : 'Mode layar';
  if (on) { jagaLayar(); if (penuh && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}); bangun(); }
  else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  if (karaoke) requestAnimationFrame(() => { barisKini = -2; }); // hitung ulang posisi lirik di ukuran baru
}
function bangun() { document.body.classList.remove('diam'); clearTimeout(tDiam); if (document.body.classList.contains('layar')) tDiam = setTimeout(() => document.body.classList.add('diam'), 3000); }

// ---------- atur lagu (jenis, rak, hapus) ----------
function bukaLembar(path) {
  const t = laguDari(path); if (!t) return;
  diatur = path;
  $('#lembar-artis').textContent = t.artist || 'Tanpa nama artis';
  $('#lembar-judul').textContent = t.title;
  $('#isi-jenis').value = jenisDari(t);
  $('#daftar-jenis').innerHTML = [...new Set(['Pop', 'R&B', 'Jazz', 'Akustik', 'Indie', 'Dangdut', 'Klasik', ...Object.values(meta.jenis)])].map((j) => `<option value="${esc(j)}">`).join('');
  $('#pilih-rak').innerHTML = meta.rak.map((r, i) => `<label><input type="checkbox" value="${i}" ${r.lagu.includes(path) ? 'checked' : ''}> ${esc(r.nama)}</label>`).join('') || '<span>Belum ada rak.</span>';
  $('#rak-baru').value = '';
  $('#hapus-lagu').hidden = contoh;
  $('#lembar').showModal();
}
async function simpanLembar() {
  const path = diatur, jenis = $('#isi-jenis').value.trim().slice(0, 40);
  if (jenis) meta.jenis[path] = jenis; else delete meta.jenis[path];
  const pilih = new Set([...document.querySelectorAll('#pilih-rak input:checked')].map((x) => Number(x.value)));
  meta.rak.forEach((r, i) => { const ada = r.lagu.includes(path); if (pilih.has(i) && !ada) r.lagu.push(path); if (!pilih.has(i) && ada) r.lagu = r.lagu.filter((p) => p !== path); });
  const baru = $('#rak-baru').value.trim().slice(0, 40);
  if (baru) { const r = meta.rak.find((x) => x.nama.toLocaleLowerCase('id') === baru.toLocaleLowerCase('id')); if (r) { if (!r.lagu.includes(path)) r.lagu.push(path); } else meta.rak.push({ nama: baru, lagu: [path] }); }
  render();
  try { await simpanMeta(); $('#unggah-status').textContent = 'Pengelompokan tersimpan.'; }
  catch (e) { $('#unggah-status').textContent = e.message; getar([20, 40, 20]); }
}
async function buatRak() {
  const nama = prompt('Nama rak baru (misalnya Santai malam):')?.trim().slice(0, 40);
  if (!nama) return;
  if (!meta.rak.some((r) => r.nama.toLocaleLowerCase('id') === nama.toLocaleLowerCase('id'))) meta.rak.push({ nama, lagu: [] });
  grup = nama; render();
  try { await simpanMeta(); } catch (e) { $('#unggah-status').textContent = e.message; }
}

// ---------- unggah & hapus ----------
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
  await muatSemua().catch((e) => ($('#unggah-status').textContent = e.message));
}
async function hapus(path) {
  const t = laguDari(path);
  if (!t || contoh || !confirm(`Hapus "${t.title}" dari piringan pribadi? File di cloud ikut terhapus.`)) return;
  try {
    if (pemutar.kunci === t.path) { jeda(); pemutar.kunci = null; }
    await r2p({ op: 'hapus', files: [t.path, ...(t.cover ? [t.cover] : [])] });
    lagu = lagu.filter((x) => x.path !== path);
    await simpanMeta().catch(() => {});
    await muatSemua();
  } catch (e) { $('#unggah-status').textContent = e.message; getar([20, 40, 20]); }
}

// ---------- awal ----------
function gagalTampil(judul, pesan, masuk = false) {
  document.querySelector('.sampul').hidden = true; $('#gagal').hidden = false;
  $('#gagal-judul').textContent = judul; $('#gagal-pesan').textContent = pesan; $('#masuk').hidden = !masuk; $('#coba-lagi').hidden = masuk;
}
async function muat() {
  if (!contoh && !C.SUPABASE_URL) return gagalTampil('Belum tersambung', 'Layanan belum tersambung.');
  token = await tokenPemilik();
  if (!token) return gagalTampil('Masuk dulu', 'Piringan Pribadi memakai login dasbor pemilik. Masuk di sana, lalu buka halaman ini lagi.', true);
  try {
    $('#gagal').hidden = true; document.querySelector('.sampul').hidden = false;
    $('#contoh').hidden = !contoh;
    await muatSemua();
    document.querySelector('.sampul').removeAttribute('aria-busy');
  } catch (e) { gagalTampil('Lagu belum bisa dibuka', e.message, e.message === PESAN.LOGIN); }
}

tt = new Turntable($('#tt'), { style: 'walnut', onToggle: toggle, onSeek: (ms) => { getar(12); krek(0.5); if (pemutar.kunci === kini) pemutar.geser(ms); } });
$('#putar').addEventListener('click', toggle);
$('#daftar').addEventListener('click', (e) => {
  const a = e.target.closest('[data-atur]'); if (a) return bukaLembar(a.dataset.atur);
  const li = e.target.closest('li[data-path]'); if (li) putarDari(li.dataset.path, laguTampil());
});
$('#kelompok').addEventListener('click', (e) => {
  if (e.target.closest('[data-rak-baru]')) return buatRak();
  const b = e.target.closest('[data-grup]'); if (b) { grup = b.dataset.grup; render(); }
});
document.querySelector('.tab-rak').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; grup = null; render(); } });
$('#kembali').addEventListener('click', () => { grup = null; render(); });
$('#putar-grup').addEventListener('click', () => { const isi = laguTampil(); if (isi.length) putarDari(isi[0].path, isi); });
$('#cari').addEventListener('input', (e) => { cari = e.target.value; render(); });
$('#form-lembar').addEventListener('submit', () => simpanLembar());
$('#batal-lembar').addEventListener('click', () => $('#lembar').close());
$('#hapus-lagu').addEventListener('click', () => { $('#lembar').close(); hapus(diatur); });
$('#file').addEventListener('change', (e) => { if (e.target.files.length) unggah(e.target.files).finally(() => (e.target.value = '')); });
$('#coba-lagi').addEventListener('click', muat);
$('#keluar').addEventListener('click', () => { jeda(); try { localStorage.removeItem('dk-owner-sesi'); } catch {} location.reload(); });
$('#sebelum').addEventListener('click', () => geser(-1));
$('#tv-sebelum').addEventListener('click', () => geser(-1));
$('#tv-berikut-btn').addEventListener('click', () => geser(1));
$('#tv-putar').addEventListener('click', toggle);
$('#tv-karaoke').addEventListener('click', () => setKaraoke(!karaoke));
$('#tv-rak').addEventListener('click', () => setLayar(false));
$('#berikut').addEventListener('click', () => geser(1));
$('#karaoke').addEventListener('click', () => setKaraoke(!karaoke));
$('#layar').addEventListener('click', () => setLayar(!document.body.classList.contains('layar')));
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('layar')) setLayar(false); });
for (const e of ['pointermove', 'pointerdown', 'keydown']) document.addEventListener(e, bangun, { passive: true });
// Remote TV (D-pad) / keyboard. WebView Android tidak punya navigasi spasial, jadi fokus dipindah sendiri MENURUT POSISI
// DI LAYAR: panah = elemen terdekat ke arah itu (kolom/baris yang lurus diutamakan). Kiri/kanan tanpa tombol terpilih =
// ganti lagu; OK/Enter tanpa tombol terpilih = putar/jeda; spasi = putar/jeda; K = karaoke; L = mode layar.
const BISA_FOKUS = 'button:not([disabled]), input:not([type=file]):not(.haptik), a[href]';
function pindahArah(arah) { // 'kiri' | 'kanan' | 'atas' | 'bawah'
  const ruang = $('#lembar').open ? $('#lembar') : document.body.classList.contains('layar') ? $('#tv') : document;
  const l = [...ruang.querySelectorAll(BISA_FOKUS)].filter((x) => x.getClientRects().length);
  const kini = document.activeElement;
  if (!l.includes(kini)) { (l.find((x) => x.id === 'tv-putar' || x.id === 'putar') || l[0])?.focus(); return; }
  const a = kini.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
  let terbaik = null, skor = Infinity;
  for (const x of l) {
    if (x === kini) continue;
    const b = x.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2;
    const s = arah === 'bawah' ? (by > a.bottom - 2 ? by - ay + Math.abs(bx - ax) * 2 : Infinity)
      : arah === 'atas' ? (by < a.top + 2 ? ay - by + Math.abs(bx - ax) * 2 : Infinity)
      : arah === 'kanan' ? (bx > a.right - 2 ? bx - ax + Math.abs(by - ay) * 3 : Infinity)
      : (bx < a.left + 2 ? ax - bx + Math.abs(by - ay) * 3 : Infinity);
    if (s < skor) { skor = s; terbaik = x; }
  }
  if (terbaik) { terbaik.focus(); terbaik.scrollIntoView?.({ block: 'nearest' }); }
}
// Tombol Back/Escape: tutup lembar atur, lalu keluar mode layar, lalu kembali dari satu kelompok. true = sudah ditangani;
// false = tidak ada yang ditutup (pembungkus TV boleh menutup aplikasi). Dipanggil juga oleh pembungkus WebView.
window.piringanKembali = () => {
  if ($('#lembar').open) { $('#lembar').close(); return true; }
  if (document.body.classList.contains('layar')) { setLayar(false); return true; }
  if (tab !== 'semua' && grup !== null) { grup = null; render(); return true; }
  return false;
};
// Tombol OK yang dipakai membuka aplikasi TV (atau OK yang ditahan) jangan sampai langsung memutar lagu.
const dimuat = performance.now();
document.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && (e.repeat || performance.now() - dimuat < 1500)) { e.preventDefault(); e.stopImmediatePropagation(); }
}, true);
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' || e.key === 'GoBack' || e.key === 'BrowserBack') { if (window.piringanKembali()) e.preventDefault(); return; }
  const media = { MediaRewind: () => lompat(-10000), MediaFastForward: () => lompat(10000), MediaTrackNext: () => geser(1), MediaTrackPrevious: () => geser(-1) }[e.key];
  if (media) { e.preventDefault(); return media(); }
  if (e.target.classList?.contains('geser') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return; // ditangani bilah waktu
  const k = e.key.toLowerCase(), el = document.activeElement, adaFokus = el && el !== document.body;
  const ketik = e.target.closest?.('input:not([type=checkbox]), textarea');
  if (k === 'arrowdown' && el?.id === 'tv-geser') { e.preventDefault(); return $('#tv-putar').focus(); } // TV: turun dari bilah waktu = Putar
  if (k === 'arrowdown' || k === 'arrowup') { e.preventDefault(); return pindahArah(k === 'arrowdown' ? 'bawah' : 'atas'); }
  if (ketik) return; // di kolom isian, kiri/kanan/huruf tetap untuk mengetik
  if (k === 'arrowright' || k === 'arrowleft') { e.preventDefault(); return adaFokus || $('#lembar').open ? pindahArah(k === 'arrowright' ? 'kanan' : 'kiri') : geser(k === 'arrowright' ? 1 : -1); }
  if ($('#lembar').open) return;
  if ((k === 'enter' && !adaFokus) || (k === ' ' && el?.tagName !== 'BUTTON') || k === 'mediaplaypause') { e.preventDefault(); toggle(); }
  else if (k === 'k') setKaraoke(!karaoke);
  else if (k === 'l') setLayar(!document.body.classList.contains('layar'));
});
window.addEventListener('resize', () => { barisKini = -2; });
$('#karaoke').setAttribute('aria-pressed', String(karaoke)); $('#tv-karaoke').setAttribute('aria-pressed', String(karaoke)); $('#lirik-blok').hidden = !karaoke; $('#tv').classList.toggle('karaoke', karaoke);
if (qs.get('layar') === '1') setLayar(true, false); // buka langsung di mode layar (tanpa layar penuh: browser butuh ketukan)
pemutar.onended = laguSelesai; // ulang sesuai pilihan, lalu lanjut di antrean yang sama (kembali ke awal setelah lagu terakhir)
for (const b of [$('#acak'), $('#tv-acak')]) b.addEventListener('click', setAcak);
for (const b of [$('#ulang'), $('#tv-ulang')]) b.addEventListener('click', setUlang);
$('#lirik-cepat').addEventListener('click', () => geserLirik(500));
$('#lirik-lambat').addEventListener('click', () => geserLirik(-500));
tandaAcakUlang(); tandaBunyi();
$('#bunyi').addEventListener('click', () => { sfx = !sfx; localStorage.setItem('piringan-sfx', sfx ? '1' : '0'); tandaBunyi(); if (sfx) krek(); });
requestAnimationFrame(detak);
muat();
