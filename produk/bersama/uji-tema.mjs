// Tes kecil tema.js tanpa browser. Jalankan: node produk/bersama/uji-tema.mjs
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const props = {}, head = [];
globalThis.document = {
  documentElement: { style: { setProperty: (k, v) => { props[k] = v; } }, dataset: {} },
  querySelector: () => head[0] || null,
  createElement: () => ({ dataset: {} }),
  head: { appendChild: (el) => head.push(el) },
};
globalThis.window = globalThis;
eval(readFileSync(new URL('./tema.js', import.meta.url), 'utf8'));
const t = window.DK_TEMA.terapkan({ bg: '#1D2742', accent: 'red;}body{display:none', font_display: 'Cormorant Garamond', font_body: '</style>', motif: 'jawa' });
assert.equal(t.bg, '#1D2742');
assert.equal(t.accent, '#5E1C26', 'warna tidak valid diganti bawaan');
assert.equal(t.font_body, 'Jost', 'nama huruf tidak valid diganti bawaan');
assert.equal(props['--tema-huruf-judul'], "'Cormorant Garamond', Georgia, serif");
assert.equal(document.documentElement.dataset.motif, 'jawa');
assert.match(head[0].href, /family=Cormorant\+Garamond/);
// Frame and monogram pattern shared by every service.
const T = window.DK_TEMA, gunungan = 'M.5 0C.6 .1.93 .22 1 .44V1H0V.44C.07 .22.4 .1.5 0Z';
assert.equal(T.bersihkan({ bingkai: gunungan }).bingkai, gunungan);
assert.equal(T.bersihkan({ bingkai: '"/><script>' }).bingkai, T.BINGKAI, 'bingkai tidak valid diganti bawaan');
assert.deepEqual(T.inisial(['sekar', ' Wisnu', '']), ['S', 'W']);
const p = decodeURIComponent(T.pola({ huruf: ['S', '<W>'], bingkai: gunungan, warna: '#845E1C' }));
assert.match(p, /^url\("data:image\/svg\+xml,<svg /);
assert.ok(p.includes(gunungan) && p.includes('S&amp;&lt;W&gt;') && !p.includes('<W>'), 'huruf di-escape, bingkai dipakai');
assert.ok(decodeURIComponent(T.pola({ bingkai: 'x"/><script>' })).includes(T.BINGKAI), 'bingkai jahat diganti bawaan');
console.log('OK tema.js');
