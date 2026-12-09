// Uji gaya foto polaroid + kartu ucapan yang bisa disimpan (server lokal menyajikan produk/, lalu
// `node produk/buku-tamu-digital/uji-bagi.mjs [http://127.0.0.1:8790/] [folder-gambar]`). Kamera palsu Chrome; Supabase/R2 diblokir.
import { spawn } from 'node:child_process'; import { mkdtempSync, writeFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
const B = process.argv[2] || 'http://127.0.0.1:8790/', OUT = process.argv[3];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const port = 9650 + Math.floor(Math.random() * 90);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream',
  `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'ub-'))}`, 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 150 && !t; i++) { await sleep(200); t = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
let seq = 0; const wait = new Map(); let errs = [];
const send = (method, params = {}) => new Promise((ok) => { const id = ++seq; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result); wait.delete(m.id); } if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description?.split('\n')[0]); };
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.value;
const ok = (c, m) => { console.log((c ? 'OK    ' : 'GAGAL ') + m); if (!c) process.exitCode = 1; };
const shot = async (n) => { if (!OUT) return; const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); writeFileSync(`${OUT}/${n}.jpg`, Buffer.from(r.data, 'base64')); };
await send('Runtime.enable'); await send('Page.enable'); await send('DOM.enable'); await send('Network.enable'); await send('Network.setBlockedURLs', { urls: ['*supabase.co*', '*r2.dev*', '*cloudflarestorage*'] });
await send('Browser.grantPermissions', { permissions: ['videoCapture', 'audioCapture'] }).catch(() => {});

// polaroid: looks change the photo, "Asli" brings the original back
await send('Emulation.setDeviceMetricsOverride', { width: 820, height: 1180, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: `${B}buku-tamu-digital/polaroid/?e=contoh-jawa&demo=1&d=demo` }); await sleep(2000);
await ev(`document.querySelector('#go').click()`); await sleep(300); await ev(`document.querySelector('#agree').click()`); await sleep(1500);
await ev(`document.querySelector('#snap').click()`); await sleep(3800);
const px = `(()=>{const d=document.querySelector('#shot').getContext('2d').getImageData(540,540,1,1).data;return [...d].slice(0,3).join(',')})()`;
ok(await ev(`!document.querySelector('#gaya').hidden`), 'polaroid: pilihan gaya muncul setelah memotret');
const asli = await ev(px); await ev(`document.querySelector('[data-gaya=klasik]').click()`); const bw = await ev(px);
ok(bw && bw.split(',').every((v, _, a) => v === a[0]) && bw !== asli, `polaroid: hitam putih (${asli} -> ${bw})`);
await ev(`document.querySelector('[data-gaya=hangat]').click()`); await shot('gaya-hangat');
await ev(`document.querySelector('[data-gaya=asli]').click()`); ok(await ev(px) === asli, 'polaroid: Asli mengembalikan foto semula');
ok(await ev(`document.querySelector('[data-gaya=asli]').getAttribute('aria-pressed')`) === 'true', 'polaroid: tombol terpilih ditandai');

// tulis: after sending, the guest can keep a card of their wish; kiosk tablets never show it
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
for (const kiosk of [false, true]) {
  await send('Page.navigate', { url: `${B}buku-tamu-digital/tulis/?e=contoh-jawa&demo=1${kiosk ? '&kiosk=1' : ''}` }); await sleep(2000);
  await ev(`(()=>{document.querySelector('#name').value='Bu Ratna Kusumawardhani';document.querySelector('textarea').value='Selamat menempuh hidup baru. Semoga rumah tangga kalian selalu dipenuhi sabar, tawa, dan doa orang tua.';document.querySelector('#form').requestSubmit();return 1})()`);
  await sleep(1200);
  const tampak = await ev(`[!document.querySelector('#kartu').hidden, !document.querySelector('#ajak').hidden].join()`);
  ok(tampak === (kiosk ? 'false,false' : 'true,true'), `tulis${kiosk ? ' kiosk' : ''}: kartu & ajakan ${kiosk ? 'disembunyikan' : 'tampil'} (${tampak})`);
  if (!kiosk) {
    await shot('tulis-selesai');
    const url = await ev(`new Promise((ok)=>{const asli=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){HTMLAnchorElement.prototype.click=asli;fetch(this.href).then(r=>r.blob()).then(b=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})};document.querySelector('#kartu').click()})`);
    ok(/^data:image\/png;base64,/.test(url || '') && url.length > 20000, 'tulis: kartu ucapan jadi PNG');
    if (OUT && url) writeFileSync(`${OUT}/kartu-ucapan.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
}
// HP tamu lewat QR meja (?f=): foto saja boleh tanpa ucapan; lalu muncul di TV (dinding polaroid) dan moderasi
const FOTO = process.argv[4] || new URL('../serah-terima/contoh/media/foto/foto-01.jpg', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1');
await send('Page.navigate', { url: `${B}buku-tamu-digital/tulis/?e=contoh-jawa&demo=1&f=demo` }); await sleep(2000);
ok(await ev(`!document.querySelector('#lampiran').hidden`), 'tulis ?f=: tombol foto & suara tampil');
const doc = await send('DOM.getDocument'); const inp = await send('DOM.querySelector', { nodeId: doc.root.nodeId, selector: '#foto-tamu' });
await send('DOM.setFileInputFiles', { nodeId: inp.nodeId, files: [decodeURIComponent(FOTO)] }); await sleep(1200);
ok(await ev(`!document.querySelector('#foto-pratinjau').hidden`), 'tulis: pratinjau foto muncul');
await ev(`document.querySelector('#rekam').click()`); await sleep(2300); await ev(`document.querySelector('#rekam').click()`); await sleep(800);
ok(await ev(`!document.querySelector('#suara-pratinjau').hidden`), 'tulis: rekaman suara (mikrofon palsu) bisa diputar ulang');
await shot('tulis-lampiran');
await ev(`(()=>{document.querySelector('#name').value='Om Hendra';document.querySelector('textarea').value='';document.querySelector('#form').requestSubmit();return 1})()`); await sleep(2000);
ok(await ev(`document.querySelector('#done-msg').textContent`) === 'Kiriman Anda sudah sampai ke pengantin.', 'tulis: foto + suara tanpa ucapan terkirim');
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${B}buku-tamu-digital/tv/?e=contoh-jawa&demo=1&auto=1&sim=0` }); await sleep(3500);
ok(await ev(`document.querySelectorAll('#foto figure').length`) >= 1 && await ev(`!document.querySelector('#foto').hidden`), 'TV: foto tamu tampil di dinding polaroid');
ok(await ev(`[...document.querySelectorAll('#foto figcaption')].some((f) => f.textContent === 'Om Hendra')`), 'TV: nama pengirim di bawah foto, pesan suara tidak tampil');
await shot('tv-dinding-foto');
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send('Page.navigate', { url: `${B}buku-tamu-digital/moderasi/?e=contoh-jawa&demo=1&k=demo` }); await sleep(2000);
await ev(`document.querySelector('[data-f=photos]').click()`); await sleep(1200);
ok(await ev(`!!document.querySelector('.mod-item audio') && [...document.querySelectorAll('.mod-item .tag')].some((t) => t.textContent === 'foto dari HP')`), 'moderasi: foto dari HP & pesan suara bisa diputar');
ok(errs.length === 0, `tanpa error JS ${errs.join(' | ')}`);
ws.close(); chrome.kill();
