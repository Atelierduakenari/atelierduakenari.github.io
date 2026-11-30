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
console.log('OK tema.js');
