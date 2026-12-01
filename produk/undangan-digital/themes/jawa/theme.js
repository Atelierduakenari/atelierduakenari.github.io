// Keraton Jawa (unggulan). Gagasan: pagelaran wayang dimulai. Di sampul, gunungan berdiri di tengah diapit Rama dan Sinta
// (jejer pembuka pagelaran); saat undangan dibuka gunungan diangkat (bedhol kayon), wayang menepi, dan dunia di baliknya
// terbuka: kampung Jawa di kaki Semeru, daun kelapa tersibak, burung walet melintas.
// Gambar: hiasan/ (wayang dan gunungan dari buku J. Kats 1923, ukiran emas) dan adegan/ (lihat SUMBER-LUKISAN.md).
(() => {
  const JEJER = '<div class="jw-jejer" aria-hidden="true"><i class="jw-wayang jw-rama"></i><i class="jw-gunungan"></i><i class="jw-wayang jw-sinta"></i></div>';
  const UKIR = '<div class="jw-ukir" aria-hidden="true">'
    + '<i class="jw-sudut jw-ka"><b></b></i><i class="jw-sudut jw-ki"><b></b></i><i class="jw-mahkota"></i>'
    + '<i class="jw-sudut jw-kab"><b></b></i><i class="jw-sudut jw-kib"><b></b></i></div>';
  // Walet: digambar menghadap kanan, sayap mengepak (CSS). Arah terbang menentukan hadap (--arah: 1 kanan, -1 kiri).
  const WALET = '<svg viewBox="0 0 60 40"><path class="jw-sayap jw-s2" d="M33 19C31 11 26 5 16 2C23 8 26 13 27 20Z"/>'
    + '<path d="M21 20L1 12L13 20.5L1 29L21 22.5ZM20 19.5C28 16 41 15 50 17.5C54 18.6 55 20.6 51 21.8C41 24.5 28 24 20 22.6Z"/>'
    + '<path class="jw-perut" d="M30 22C38 23.4 45 22.6 50 21.6C45 23.8 37 24.4 30 22Z"/>'
    + '<path class="jw-sayap" d="M36 19C33 9 25 2 11 0C21 6 27 12 29 20Z"/></svg>';
  // Jalur terbang di pita atas layar (3-24% tinggi), tidak pernah melintasi nama dan tanggal. [x0,y0,x1,y1,detik,jeda,besar]
  const JALUR = [[-12, 17, 112, 6, 15, 0.6, 1], [112, 9, -12, 15, 18, 5, 0.85], [112, 21, -12, 4, 21, 10, 0.7], [-12, 4, 112, 13, 17, 14, 0.9], [-12, 12, 112, 20, 24, 19, 0.6]];
  const HIAS = '<div class="jw-hias" aria-hidden="true"><i class="jw-ronce jw-ronce-ki"></i><i class="jw-ronce jw-ronce-ka"></i><i class="jw-kantil"></i>'
    + JALUR.map(([x0, y0, x1, y1, t, w, b]) => `<i class="jw-walet" style="--x0:${x0}vw;--y0:${y0}vh;--x1:${x1}vw;--y1:${y1}vh;--t:${t}s;--w:${w}s;--b:${b};--arah:${x1 > x0 ? 1 : -1}">${WALET}</i>`).join('')
    + '</div>';
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Vidaloka&family=Poppins:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    script: { family: 'Imperial Script', url: 'https://fonts.googleapis.com/css2?family=Imperial+Script&display=swap' }, // ev.huruf = 'script'
    // gunungan outline (0..1 box): frames every portrait and is drawn as a thin gold line
    bingkai: 'M.5 0C.6 .1.93 .22 1 .44V1H0V.44C.07 .22.4 .1.5 0Z',
    // Pembuka 'lapis' (adegan lukis hidup). Tambah nama file ke lapisan bila menambah gambar di adegan/.
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lambang: '<i class="jw-gunungan"></i>', lapisan: ['latar', 'acara', 'penutup', 'rumah', 'tepi', 'bawah'] },
    // Sampul mode adegan: ukiran emas di keempat pojok + mahkota, lalu jejer wayang di bawah nama.
    cover(cover) {
      if (!document.body.classList.contains('ad-aktif')) return;
      cover.insertAdjacentHTML('afterbegin', UKIR);
      cover.querySelector('.cover-names')?.insertAdjacentHTML('afterend', JEJER);
    },
    // Panel pertama setelah adegan: foto pasangan dan ayat dalam satu panel (nama sudah tampil di judul adegan).
    // Hiasan tetap (ronce melati di pojok atas, kantil di pojok bawah, walet melintas) menemani seluruh undangan.
    decorate(main) {
      if (!document.body.classList.contains('ad-lapis')) return;
      if (!document.querySelector('.jw-hias')) document.body.insertAdjacentHTML('beforeend', HIAS);
      const hero = main.querySelector('.sec.hero'), q = main.querySelector('.sec.quote');
      const ayat = q && !q.hidden && q.querySelector('blockquote');
      if (hero && ayat) { hero.append(ayat); q.hidden = true; }
    },
  };
})();
