// Uji HP: membuka satu contoh di Chrome tanpa layar (375x812, mode demo), memotret tiap bagian, dan memeriksa:
// tidak ada error console, tidak ada yang melebar keluar layar, dan sampul berfoto tidak memuat lencana (lencana menutupi wajah).
// Pakai (server lokal di 127.0.0.1:8790 menyajikan folder produk/):
//   node produk/undangan-digital/uji-hp.mjs contoh-jawa [folder-keluaran] [dpr]
// Keluar dengan kode 1 bila ada yang gagal.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [slug = 'contoh-jawa', out = join(tmpdir(), 'uji-hp', slug), dpr = '1', u = 'k7x2'] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const exe = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(exe, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'uf-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let t; for (let i = 0; i < 50 && !t; i++) { await sleep(200); t = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === 'page')).catch(() => null); }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((ok) => { ws.onopen = ok; });
let seq = 0; const wait = new Map(); const errs = [];
ws.onmessage = async (e) => {
  const m = JSON.parse(e.data);
  if (m.id && wait.has(m.id)) { wait.get(m.id)(m.result); wait.delete(m.id); }
  if (m.method === 'Fetch.requestPaused') send('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 200, responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }], body: Buffer.from('window.UNDANGAN_CONFIG={};').toString('base64') });
  if (m.method === 'Runtime.exceptionThrown') errs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errs.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
};
const send = (method, params = {}) => new Promise((ok) => { const id = ++seq; wait.set(id, ok); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.value;
await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await send('Fetch.enable', { patterns: [{ urlPattern: '*config.js*' }] });
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: +dpr, mobile: true });
await send('Page.navigate', { url: `http://127.0.0.1:8790/undangan-digital/u/?e=${slug}&u=${u}` });
await sleep(4500);
const shot = async (name) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); writeFileSync(join(out, name + '.jpg'), Buffer.from(r.data, 'base64')); };
await shot('00-sampul');
const sampul = await ev(`({foto: !!document.querySelector('#cover.ber-foto, #cover.sampul-lengkung'), lencana: document.querySelectorAll('#cover .lencana').length})`);
await ev(`document.getElementById('open').click()`); await sleep(5000);
await ev(`document.querySelectorAll('.dlg-next,button').forEach(b=>{if(/Lanjut|Lewati|Tarik/.test(b.textContent))b.click()})`); await sleep(2800);
await shot('01-pembuka');
const secs = await ev(`[...document.querySelectorAll('main .sec')].filter(s=>!s.hidden&&s.offsetHeight).map(s=>s.className.split(' ').slice(1,2)[0])`);
let i = 2;
for (const c of secs.slice(1)) {
  await ev(`(()=>{const s=document.querySelector('main .sec.${c}');s.classList.add('ad-in');s.scrollIntoView({block:'start'})})()`); await sleep(2200);
  await shot(String(i++).padStart(2, '0') + '-' + c);
}
const over = await ev(`[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>376||r.left<-1)&&!e.closest('.ad-partikel,.ad-buka-scene,.jw-hias,.jw-buket,.sl-tekan,.lk-bunga,.hk-buket,.hk-ronce,.tm-mawar,.tm-walet,.bu-laut,.bu-kilap-w,.bu-udara,.bu-merak,.bu-sudut,.bu-hujan,.bu-kupu-lapis,.bu-taman,.bu-merak-sampul,.bu-sela,.bu-rumah-tutup,.bu-panggung,.kebun,.pk-sampul,.pk-panggung,.pk-lampion-baris,.pk-gerbang,.pk-sudut,.pk-hujan,.pk-kupu-lapis,.pk-ronce,.pk-awan,.jw-sela,.pk-sela,.pk-naskah,.pk-tutup-bebek,.pk-tutup-rumah,.pk-langit,.pk-kilau,.pk-serpih,.bu-sl,.jw-tutup-merak,.jw-tutup-rumah,.jw-serpih,.jw-pojok,.jw-naskah,.kn-latar,.lightbox,.sb-dek,.cover,.skip,.hp')}).slice(0,8).map(e=>e.tagName+'.'+e.className+' '+Math.round(e.getBoundingClientRect().right))`);
const sw = await ev(`document.documentElement.scrollWidth`);
const galat = errs.filter((e) => !/favicon|adegan\/latar\.webp/.test(e));
const gagal = [...galat.map((e) => `error: ${e}`), ...over.map((o) => `melebar: ${o}`), ...(sw > 375 ? [`scrollWidth ${sw}`] : []),
  ...(sampul.foto && sampul.lencana ? ['lencana di atas sampul berfoto'] : [])];
console.log(gagal.length ? `GAGAL ${slug}: ${gagal.join(' | ')}` : `OK ${slug}: ${secs.length} bagian, foto di ${out}`);
chrome.kill(); process.exit(gagal.length ? 1 : 0);
