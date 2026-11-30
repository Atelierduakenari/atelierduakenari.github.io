// Satu acara = satu tema. Semua produk Dua Kenari memakai file ini untuk menerapkan events.config.theme,
// supaya undangan, telepon, booth, digicam, buku tamu, dan serah terima satu nada untuk klien yang sama.
// Pakai: <script src="../bersama/tema.js"></script> lalu DK_TEMA.terapkan(acara.theme)
// CSS produk memakai var(--tema-bg), var(--tema-fg), var(--tema-aksen), var(--tema-kartu),
// var(--tema-huruf-judul), var(--tema-huruf-teks), dan <html data-motif="..."> untuk ornamen.
(function () {
  // bingkai = the style's frame as an SVG path in a 1x1 box (default: the arch), used for portraits and the monogram.
  const BINGKAI = 'M0 1V.34C0 .15.22 0 .5 0S1 .15 1 .34V1Z';
  const BAWAAN = { bg: '#FBF6EC', fg: '#2A1A1C', accent: '#5E1C26', card: '#F4F0E2', font_display: 'DM Serif Display', font_body: 'Jost', motif: 'polos', bingkai: BINGKAI };
  const WARNA = /^#[0-9a-fA-F]{3,8}$/;
  const HURUF = /^[A-Za-z0-9 ]{2,40}$/;
  const JALUR = /^[MmLlHhVvCcSsQqTtAaZz0-9 .,-]{4,400}$/; // SVG path letters and numbers only

  function bersihkan(t) {
    const out = { ...BAWAAN };
    for (const k of ['bg', 'fg', 'accent', 'card']) if (WARNA.test(t?.[k] || '')) out[k] = t[k];
    for (const k of ['font_display', 'font_body']) if (HURUF.test(t?.[k] || '')) out[k] = t[k];
    if (/^[a-z0-9-]{2,30}$/.test(t?.motif || '')) out.motif = t.motif;
    if (JALUR.test(t?.bingkai || '')) out.bingkai = t.bingkai;
    return out;
  }

  // The couple's initials from events.config.names, e.g. ['Sekar', 'Wisnu'] -> ['S', 'W'].
  const inisial = (names) => (Array.isArray(names) ? names : []).map((n) => [...String(n).trim()][0] || '').filter(Boolean).map((c) => c.toLocaleUpperCase('id'));

  // Monogram pattern (moved here from the invitation engine): the initials inside the style frame, repeated in a staggered
  // tile. Returns a CSS url(...) for background-image, so the booth frame, guestbook cover and packaging match the invitation.
  function pola({ huruf = [], bingkai = BINGKAI, warna = '#000', alpha = 0.2 } = {}) {
    const x = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const t = x(huruf.join('&')), w = x(warna), path = x(JALUR.test(bingkai) ? bingkai : BINGKAI);
    const satu = (tx, ty) => `<g transform="translate(${tx} ${ty})"><path d="${path}" transform="scale(34 44)" fill="none" stroke="${w}" stroke-opacity="${alpha}" stroke-width="1" vector-effect="non-scaling-stroke"/>`
      + `<text x="17" y="33" text-anchor="middle" font-family="Georgia,serif" font-size="${t.length > 7 ? 9 : 12}" fill="${w}" fill-opacity="${alpha}">${t}</text></g>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="112" viewBox="0 0 96 112">${satu(7, 6)}${satu(55, 62)}${satu(55, -50)}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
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

  window.DK_TEMA = { BAWAAN, BINGKAI, bersihkan, terapkan, inisial, pola };
})();
