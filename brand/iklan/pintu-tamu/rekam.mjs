// Records index.html to MP4 1080x1920 30 fps, frame by frame (GSAP timeline seeked per frame, so every frame is exact).
// Needs: a local server at the repo root (python -m http.server 8792), Chrome, ffmpeg.
// node rekam.mjs [keluaran.mp4] [fps]   ·   node rekam.mjs --foto 0,3,7,12,17,19,22,24,28  (still frames for review)
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const arg = process.argv.slice(2), foto = arg[0] === '--foto' ? arg[1].split(',').map(Number) : null;
const out = foto ? 'foto' : (arg[0] || 'iklan-pintu-tamu.mp4'), fps = +(arg[1] || 30);
const URL_ = 'http://127.0.0.1:8792/brand/iklan/pintu-tamu/?rekam=1';
const port = 9500 + Math.floor(Math.random() * 90);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'rk-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t; for (let i = 0; i < 50 && !t; i++) { await sleep(200); t = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
let seq = 0; const wait = new Map(); const errs = [];
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result); wait.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((ok) => { const id = ++seq; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result?.value;
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 540, height: 960, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: URL_ }); await sleep(2500); await ev('IKLAN.siap.then(()=>1)'); await sleep(500);
if (errs.length || !(await ev('!!window.IKLAN'))) { console.log('halaman error, tidak direkam:', errs.join(' | ')); chrome.kill(); process.exit(1); }
const ambil = async () => Buffer.from((await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64');
if (foto) {
  mkdirSync('foto', { recursive: true });
  for (const s of foto) { await ev(`IKLAN.tl.seek(${s}, false); 1`); await sleep(120); writeFileSync(join('foto', `t${String(s).replace('.', '_')}.jpg`), await ambil()); }
} else {
  const dir = mkdtempSync(join(tmpdir(), 'bingkai-')), n = Math.round(30 * fps);
  for (let i = 0; i <= n; i++) { await ev(`IKLAN.tl.seek(${i / fps}, false); 1`); writeFileSync(join(dir, `${String(i).padStart(4, '0')}.jpg`), await ambil()); if (i % 90 === 0) console.log(`${i}/${n}`); }
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', join(dir, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: 'inherit' });
  rmSync(dir, { recursive: true, force: true });
  console.log(r.status === 0 ? `ok ${out}` : 'ffmpeg gagal');
}
console.log('errors:', errs.join(' | ') || 'none');
chrome.kill(); process.exit(0);
