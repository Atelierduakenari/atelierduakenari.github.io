// Satu acara = satu tema. Semua produk Dua Kenari memakai file ini untuk menerapkan events.config.theme,
// supaya undangan, telepon, booth, digicam, buku tamu, dan serah terima satu nada untuk klien yang sama.
// Pakai: <script src="../bersama/tema.js"></script> lalu DK_TEMA.terapkan(acara.theme)
// CSS produk memakai var(--tema-bg), var(--tema-fg), var(--tema-aksen), var(--tema-kartu),
// var(--tema-huruf-judul), var(--tema-huruf-teks), dan <html data-motif="..."> untuk ornamen.
(function () {
  const BAWAAN = { bg: '#FBF6EC', fg: '#2A1A1C', accent: '#5E1C26', card: '#F4F0E2', font_display: 'DM Serif Display', font_body: 'Jost', motif: 'polos' };
  const WARNA = /^#[0-9a-fA-F]{3,8}$/;
  const HURUF = /^[A-Za-z0-9 ]{2,40}$/;

  function bersihkan(t) {
    const out = { ...BAWAAN };
    for (const k of ['bg', 'fg', 'accent', 'card']) if (WARNA.test(t?.[k] || '')) out[k] = t[k];
    for (const k of ['font_display', 'font_body']) if (HURUF.test(t?.[k] || '')) out[k] = t[k];
    if (/^[a-z0-9-]{2,30}$/.test(t?.motif || '')) out.motif = t.motif;
    return out;
  }

  function terapkan(theme, root = document.documentElement) {
    const t = bersihkan(theme);
    const s = root.style;
    s.setProperty('--tema-bg', t.bg); s.setProperty('--tema-fg', t.fg);
    s.setProperty('--tema-aksen', t.accent); s.setProperty('--tema-kartu', t.card);
    s.setProperty('--tema-huruf-judul', `'${t.font_display}', Georgia, serif`);
    s.setProperty('--tema-huruf-teks', `'${t.font_body}', system-ui, sans-serif`);
    root.dataset.motif = t.motif;
    const fam = [...new Set([t.font_display, t.font_body])].map((f) => `family=${f.replace(/ /g, '+')}:wght@400;500;600`).join('&');
    if (!document.querySelector('link[data-tema-huruf]')) {
      const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${fam}&display=swap` });
      l.dataset.temaHuruf = '1'; document.head.appendChild(l);
    }
    return t;
  }

  window.DK_TEMA = { BAWAAN, bersihkan, terapkan };
})();
