// Builds TEMPEL-r2-sign.ts: the r2-sign Edge Function as ONE file, for pasting into the Supabase dashboard editor
// (the dashboard could not deploy index.ts + inti.ts together). Same logic, inti.ts inlined without `export`.
// Run after changing inti.ts or index.ts: node produk/bersama/supabase/buat-tempel-r2-sign.mjs (the r2-sign test checks it).
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('./functions/r2-sign/', import.meta.url);
const baca = (f) => readFileSync(new URL(f, dir), 'utf8').replace(/\r\n/g, '\n');

export function satuFile() {
  const index = baca('index.ts').split('\n');
  const awalImpor = index.findIndex((l) => l.startsWith('import '));
  const akhirImpor = index.findLastIndex((l) => l.startsWith('import '));
  const kepala = index.slice(0, awalImpor);
  const impor = index.slice(awalImpor, akhirImpor + 1).filter((l) => !l.includes("'./inti.ts'"));
  const badan = index.slice(akhirImpor + 1).join('\n').trim();
  const inti = baca('inti.ts').replace(/^export (?=(async )?function |const |type )/gm, '').trim();
  return [
    '// TEMPEL KE SUPABASE: Edge Functions > r2-sign > index.ts, ganti semua isinya, lalu Deploy (Verify JWT mati).',
    '// File ini dibuat otomatis dari functions/r2-sign/inti.ts + index.ts. Jangan diedit di sini.',
    ...kepala, ...impor, '', inti, '', badan, '',
  ].join('\n');
}

if (import.meta.main) {
  writeFileSync(new URL('./TEMPEL-r2-sign.ts', import.meta.url), satuFile());
  console.log('ok TEMPEL-r2-sign.ts');
}
