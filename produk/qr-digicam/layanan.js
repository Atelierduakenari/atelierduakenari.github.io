// QR Digicam · bantuan bersama untuk halaman TV dan album/moderasi pengantin.
// LIVE bila undangan-digital/config.js berisi Supabase; selain itu mode CONTOH dengan foto buatan (tanpa jaringan).
window.Digicam = (() => {
  const q = new URLSearchParams(location.search);
  const slug = (q.get('e') || '').toLowerCase();
  const CFG = window.UNDANGAN_CONFIG || {};
  const LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY) && q.get('uji') !== '1';
  const base = (CFG.SUPABASE_URL || '').replace(/\/+$/, '');
  const head = { apikey: CFG.SUPABASE_ANON_KEY, Authorization: `Bearer ${CFG.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' };

  async function rpc(fn, args) {
    const r = await fetch(`${base}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { ...head, ...CFG.SKEMA }, body: JSON.stringify(args) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw new Error(d?.message || `HTTP ${r.status}`);
    return d;
  }
  // URL lihat sementara (1 jam) dari r2-sign. key = kode QR (TV) atau kode moderasi (pengantin).
  async function urls(key, files, product = 'qr-digicam') {
    const out = {};
    for (let i = 0; i < files.length; i += 200) {
      const r = await fetch(`${base}/functions/v1/r2-sign`, { method: 'POST', headers: head,
        body: JSON.stringify({ mode: 'get', slug, key, product, files: files.slice(i, i + 200) }) });
      if (!r.ok) throw new Error(r.status === 403 ? 'Kode salah' : `r2-sign ${r.status}`);
      Object.assign(out, (await r.json()).urls);
    }
    return out;
  }
  async function acara() {
    let ev = LIVE ? await rpc('get_event', { p_slug: slug, p_code: null }).catch(() => null) : null;
    if (!ev && /^[a-z0-9-]{3,60}$/.test(slug)) ev = await fetch(`../../undangan-digital/events/${slug}.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (!ev) throw new Error('Acara tidak ditemukan');
    window.DK_TEMA?.terapkan({ motif: ev.style, ...(ev.theme || {}) });
    return ev;
  }
  const paket = (ev) => ev.paket?.['qr-digicam']?.pilihan || (ev.is_sample ? 'album-tv' : null);

  // Foto CONTOH (adegan pesta berwarna, nuansa film) supaya halaman bisa dicoba tanpa acara sungguhan.
  function contoh(n) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 800;
    const t = c.getContext('2d'), h = (n * 47) % 360, g = t.createLinearGradient(0, 0, 0, 800);
    g.addColorStop(0, `hsl(${h} 45% 28%)`); g.addColorStop(1, `hsl(${(h + 60) % 360} 40% 45%)`);
    t.fillStyle = g; t.fillRect(0, 0, 600, 800);
    for (let i = 0; i < 26; i++) { t.globalAlpha = 0.5; t.fillStyle = `hsl(${(h + i * 29) % 360} 80% 65%)`; t.beginPath(); t.arc((i * 137 + n * 31) % 600, (i * 89 + n * 17) % 560, 18 + (i * 7) % 50, 0, 7); t.fill(); }
    t.globalAlpha = 0.85; t.fillStyle = '#fff'; t.font = 'bold 56px sans-serif'; t.textAlign = 'center'; t.fillText('CONTOH', 300, 690);
    t.globalAlpha = 1; t.fillStyle = '#ff9a2a'; t.font = 'bold 26px monospace'; t.textAlign = 'right'; t.fillText(`'27 02 14  #${n}`, 570, 770);
    return c.toDataURL('image/jpeg', 0.75);
  }
  return { slug, LIVE, q, rpc, urls, acara, paket, contoh };
})();
