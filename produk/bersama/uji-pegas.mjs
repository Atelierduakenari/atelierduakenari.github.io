// Uji pegas.js (pakai: server lokal di 127.0.0.1:8790 menyajikan folder produk/, lalu `node produk/bersama/uji-pegas.mjs`).
// Checks pegas.js on bersama/contoh-pegas.html: sheet pull/flick closes, small pull springs back, Esc animates close, reduced motion fades.
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const B = process.argv[2] || 'http://127.0.0.1:8790/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9500 + Math.floor(Math.random() * 90);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'up-'))}`, 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 150 && !t; i++) { await sleep(200); t = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
let seq = 0; const wait = new Map(); const errs = [];
const send = (method, params = {}) => new Promise((ok) => { const id = ++seq; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result); wait.delete(m.id); }
  if (m.method === 'Fetch.requestPaused') send('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body: Buffer.from('window.UNDANGAN_CONFIG={};').toString('base64') });
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.split('\n')[0]); };
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
const ok = (c, m) => { console.log((c ? 'OK    ' : 'GAGAL ') + m); if (!c) process.exitCode = 1; };
const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
await send('Runtime.enable'); await send('Page.enable'); await send('Fetch.enable', { patterns: [{ urlPattern: '*config.js*' }] });
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 740, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: B + 'bersama/contoh-pegas.html' }); await sleep(1200);
const buka = async () => { await ev(`(()=>{const d=document.querySelector('#lembar');d.showModal();return 1})()`); await sleep(900); };
const kotak = () => ev(`(()=>{const r=document.querySelector('#lembar').getBoundingClientRect();return [r.x+r.width/2, r.y+20, r.height]})()`);
await buka();
ok(await ev(`document.querySelector('#lembar').open && getComputedStyle(document.querySelector('#lembar')).transform`) !== undefined, 'lembar terbuka');
let [x, y, h] = await kotak();
// small slow pull: springs back open
await mouse('mousePressed', x, y); for (let i = 1; i <= 6; i++) { await mouse('mouseMoved', x, y + i * 8); await sleep(40); } await mouse('mouseReleased', x, y + 48); await sleep(900);
ok(await ev(`document.querySelector('#lembar').open`) === true, 'tarikan kecil pelan: kembali terbuka');
// fast flick down: closes
[x, y, h] = await kotak();
await mouse('mousePressed', x, y); for (let i = 1; i <= 5; i++) { await mouse('mouseMoved', x, y + i * 30); await sleep(12); } await mouse('mouseReleased', x, y + 150); await sleep(1000);
ok(await ev(`document.querySelector('#lembar').open`) === false, 'lempar ke bawah: tertutup');
// Esc: animated close (still open right after, closed later)
await buka(); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
await sleep(60); const masih = await ev(`document.querySelector('#lembar').open`); await sleep(900);
ok(masih === true && await ev(`document.querySelector('#lembar').open`) === false, 'Esc: menutup dengan gerak, lalu benar-benar tertutup');
// close() then showModal() mid-way: turns around without error
await buka(); await ev(`(()=>{const d=document.querySelector('#lembar');d.close();setTimeout(()=>d.showModal(),90);return 1})()`); await sleep(1000);
ok(await ev(`document.querySelector('#lembar').open && getComputedStyle(document.querySelector('#lembar')).opacity`) === '1', 'dibuka lagi saat menutup: berbalik dan terbuka penuh');
// reduced motion: fade only, no transform
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.navigate', { url: B + 'bersama/contoh-pegas.html' }); await sleep(1200);
await ev(`document.querySelector('#lembar').showModal()`); await sleep(60);
ok(await ev(`document.querySelector('#lembar').style.transform`) === '', 'kurangi gerakan: tanpa geser/skala');
await ev(`document.querySelector('#lembar').close()`); await sleep(400);
ok(await ev(`document.querySelector('#lembar').open`) === false, 'kurangi gerakan: tutup tetap jalan');
// reduced motion photo: no flip transform from the thumbnail, even for one frame
{ const [fx, fy] = await ev(`(()=>{const b=document.querySelector('.foto button');b.scrollIntoView({block:'center',behavior:'instant'});const r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  await mouse('mousePressed', fx, fy); await mouse('mouseReleased', fx, fy); await sleep(30);
  ok(await ev(`(()=>{const d=document.querySelector('#foto');return d.open && d.querySelector('img').style.transform==='' && !d.classList.contains('pegas-flip')})()`) === true, 'kurangi gerakan: foto tidak tampil di posisi gambar kecil');
  await ev(`document.querySelector('#foto').close()`); await sleep(400); }
ok(!errs.length, 'tanpa error JS ' + errs.join(' | '));
chrome.kill(); process.exit();
