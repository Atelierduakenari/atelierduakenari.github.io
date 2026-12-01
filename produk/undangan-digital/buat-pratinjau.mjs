// Membuat gambar pratinjau link (og-<gaya>.jpg, 1200x630) dan halaman pembagi u/s/<gaya>.html untuk setiap gaya.
// GitHub Pages tidak bisa membuat meta per acara, dan WhatsApp tidak menjalankan JavaScript, jadi pratinjau dibuat per gaya:
// tampilan sampul gaya itu dengan judul umum menurut jenis acara contohnya (tanpa nama, tanggal, foto, atau label CONTOH).
// Pakai (server lokal harus jalan, mis. preview "dua-kenari-produk" di port 8790):
//   node produk/undangan-digital/buat-pratinjau.mjs [http://127.0.0.1:8790/undangan-digital]
// Butuh Google Chrome atau Edge. Tanpa paket tambahan (Node 22+).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, readdirSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const local = process.argv[2] || 'http://127.0.0.1:8790/undangan-digital';
const SITE = 'https://atelierduakenari.github.io/produk/undangan-digital'; // alamat GitHub Pages (og:image wajib alamat lengkap)
const styles = readdirSync(join(here, 'themes')).filter((s) => existsSync(join(here, 'events', `contoh-${s}.json`)));
const exe = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(existsSync);
if (!exe) { console.error('Chrome/Edge tidak ditemukan.'); process.exit(1); }

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Words per event type: the share page cannot know the client's names, so it says what kind of invitation it is.
const KATA = { wedding: ['Undangan Pernikahan', 'Kami menikah'], birthday: ['Undangan Ulang Tahun', 'Ada pesta ulang tahun'],
  religious_family: ['Undangan Syukuran', 'Undangan syukuran'], milestone: ['Undangan Perayaan', 'Undangan perayaan'], corporate_community: ['Undangan Acara', 'Undangan acara'] };
const kata = (style) => KATA[JSON.parse(readFileSync(join(here, 'events', `contoh-${style}.json`), 'utf8')).jenis] || KATA.wedding;
const sharePage = (style, nama) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${kata(style)[0]}</title>
<meta name="robots" content="noindex">
<meta property="og:type" content="website">
<meta property="og:title" content="${kata(style)[0]}">
<meta property="og:description" content="Buka untuk melihat waktu, tempat, dan konfirmasi kehadiran.">
<meta property="og:image" content="${SITE}/og/og-${style}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Sampul undangan gaya ${esc(nama)}">
<meta name="twitter:card" content="summary_large_image">
<!-- Dibuat otomatis oleh buat-pratinjau.mjs. Halaman ini hanya untuk pratinjau link; tamu langsung diteruskan ke undangan. -->
<script>location.replace('../' + location.search + location.hash);</script>
</head>
<body><p><a href="../">Buka undangan</a></p></body>
</html>
`;

const profile = mkdtempSync(join(tmpdir(), 'og-shot-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(exe, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
  }
  if (!target) throw new Error('Chrome tidak merespons');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  let seq = 0; const waiting = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } };
  const send = (method, params = {}) => new Promise((ok, no) => {
    const id = ++seq; waiting.set(id, (m) => (m.error ? no(new Error(`${method}: ${m.error.message}`)) : ok(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await send('Page.enable');
  // Always render the sample files (demo mode), even when config.js points at the live database.
  await send('Fetch.enable', { patterns: [{ urlPattern: '*/undangan-digital/config.js' }] });
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data);
    if (m.method === 'Fetch.requestPaused') send('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 200,
      responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body: Buffer.from('window.UNDANGAN_CONFIG={};').toString('base64') });
  });
  mkdirSync(join(here, 'og'), { recursive: true });
  mkdirSync(join(here, 'u', 's'), { recursive: true });
  const names = JSON.parse(readFileSync(join(here, '..', 'bersama', 'tema-preset.json'), 'utf8'));
  for (const style of styles) {
    const state = async () => (await send('Runtime.evaluate', { expression:
      `!document.getElementById('cover').hidden ? 'cover' : !document.getElementById('failed').hidden ? 'failed' : 'loading'`, returnByValue: true })).result.value;
    let s = 'loading';
    for (let attempt = 0; attempt < 3 && s !== 'cover'; attempt++) {
      await send('Page.navigate', { url: `${local}/u/?e=contoh-${style}` });
      for (let i = 0; i < 50 && (s = await state()) === 'loading'; i++) await sleep(200);
    }
    if (s !== 'cover') throw new Error(`Sampul ${style} gagal dimuat`);
    await sleep(1500); // huruf & gambar
    // Generic cover: no sample names, date, guest line, button or CONTOH badge.
    await send('Runtime.evaluate', { expression: `(() => {
      const q = (s) => document.querySelectorAll(s);
      q('#contoh, .cover-to, #open:not(.sl-amplop #open), .st-postmark, .cover-foto, .cover-mono, .lencana, .sl-ketuk, .km-nomor').forEach((e) => { e.style.display = 'none'; });
      // no sample couple: any picture in the cover that is not the style's own art
      q('#cover img').forEach((e) => { if (!e.src.includes('/themes/')) (e.closest('figure') || e).style.display = 'none'; });
      // the sample's date (any short line in the cover holding a year) goes too
      const tahun = (t) => /20[0-9][0-9]/.test(t);
      [...document.querySelectorAll('#cover *')].filter((e) => tahun(e.textContent) && e.textContent.length < 60 && ![...e.children].some((k) => tahun(k.textContent))).forEach((e) => { e.style.visibility = 'hidden'; });
      q('.cover-kicker').forEach((e) => { e.hidden = false; e.textContent = ${JSON.stringify(kata(style)[0])}; });
      q('.cover-names').forEach((e) => { e.textContent = ${JSON.stringify(kata(style)[1])}; });
    })()` });
    await sleep(400);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    writeFileSync(join(here, 'og', `og-${style}.jpg`), Buffer.from(data, 'base64'));
    writeFileSync(join(here, 'u', 's', `${style}.html`), sharePage(style, names[style]?.nama || style));
    console.log(`- ${style}`);
  }
  ws.close();
} finally {
  chrome.kill();
  await sleep(300);
  try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
console.log(`ok ${styles.length} gaya`);
