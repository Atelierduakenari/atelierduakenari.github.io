// Keraton Jawa (unggulan). Gagasan: pagelaran wayang dimulai. Di sampul, gunungan berdiri di tengah diapit Rama dan Sinta
// (jejer pembuka pagelaran); saat undangan dibuka gunungan diangkat (bedhol kayon), wayang menepi, dan dunia di baliknya
// terbuka: kampung Jawa di kaki Semeru, daun kelapa tersibak, burung walet melintas.
// Gambar: hiasan/ (wayang dan gunungan dari buku J. Kats 1923, ukiran emas) dan adegan/ (lihat SUMBER-LUKISAN.md).
(() => {
  const JEJER = '<div class="jw-jejer" aria-hidden="true"><i class="jw-wayang jw-rama"></i><i class="jw-gunungan"></i><i class="jw-wayang jw-sinta"></i></div>';
  const UKIR = '<div class="jw-ukir" aria-hidden="true">'
    + '<i class="jw-sudut jw-ka"><b></b></i><i class="jw-sudut jw-ki"><b></b></i><i class="jw-mahkota"></i>'
    + '<i class="jw-sudut jw-kab"><b></b></i><i class="jw-sudut jw-kib"><b></b></i></div>';
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Vidaloka&family=Poppins:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    script: { family: 'Imperial Script', url: 'https://fonts.googleapis.com/css2?family=Imperial+Script&display=swap' }, // ev.huruf = 'script'
    // gunungan outline (0..1 box): frames every portrait and is drawn as a thin gold line
    bingkai: 'M.5 0C.6 .1.93 .22 1 .44V1H0V.44C.07 .22.4 .1.5 0Z',
    // Pembuka 'lapis' (adegan lukis hidup). Tambah nama file ke lapisan bila menambah gambar di adegan/.
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lambang: '<i class="jw-gunungan"></i>', lapisan: ['latar', 'acara', 'penutup', 'tepi', 'bawah', 'burung'] },
    // Sampul mode adegan: ukiran emas di keempat pojok + mahkota, lalu jejer wayang di bawah nama.
    cover(cover) {
      if (!document.body.classList.contains('ad-aktif')) return;
      cover.insertAdjacentHTML('afterbegin', UKIR);
      cover.querySelector('.cover-names')?.insertAdjacentHTML('afterend', JEJER);
    },
    // Panel pertama setelah adegan: foto pasangan dan ayat dalam satu panel (nama sudah tampil di judul adegan).
    decorate(main) {
      if (!document.body.classList.contains('ad-lapis')) return;
      const hero = main.querySelector('.sec.hero'), q = main.querySelector('.sec.quote');
      const ayat = q && !q.hidden && q.querySelector('blockquote');
      if (hero && ayat) { hero.append(ayat); q.hidden = true; }
    },
  };
})();
