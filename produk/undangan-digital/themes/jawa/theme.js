// Keraton Jawa (unggulan). Gagasan: pagelaran wayang dimulai. Di sampul, gunungan berdiri di tengah diapit Rama dan Sinta
// (jejer pembuka pagelaran); saat undangan dibuka gunungan diangkat (bedhol kayon), wayang menepi, dan dunia di baliknya
// terbuka: kampung Jawa di kaki Semeru, daun kelapa tersibak, burung walet melintas.
// Gambar: hiasan/ (wayang dan gunungan dari buku J. Kats 1923, ukiran emas) dan adegan/ (lihat SUMBER-LUKISAN.md).
(() => {
  const JEJER = '<div class="jw-jejer" aria-hidden="true"><i class="jw-wayang jw-rama"></i><i class="jw-gunungan"></i><i class="jw-wayang jw-sinta"></i></div>';
  const UKIR = '<div class="jw-ukir" aria-hidden="true">'
    + '<i class="jw-sudut jw-ka"><b></b></i><i class="jw-sudut jw-ki"><b></b></i><i class="jw-mahkota"></i>'
    + '<i class="jw-sudut jw-kab"><b></b></i><i class="jw-sudut jw-kib"><b></b></i></div>';
  // Walet dilihat dari bawah (sayap terbentang, ekor bercabang), kepala ke kanan; sayap mengepak (CSS). --arah: 1 ke kanan, -1 ke kiri.
  const WALET = '<svg viewBox="0 0 100 70"><path class="jw-sayap" d="M68 33C66 18 50 6 24 1C36 11 42 21 46 34Z"/><path class="jw-sayap" d="M68 37C66 52 50 64 24 69C36 59 42 49 46 36Z"/>'
    + '<path d="M79 35C79 31 75 29 71 29L48 31L20 21L35 35L20 49L48 39L71 41C75 41 79 39 79 35Z"/><path class="jw-perut" d="M74 35C70 37.5 62 38 54 37C62 36 70 35.5 74 35Z"/></svg>';
  // Kupu-kupu dilihat dari atas, dua pasang sayap mengepak.
  const SAYAP_KUPU = '<path d="M20 15C14 2 2 0 3 9C4 15 12 16 20 16Z"/><path d="M20 17C12 17 6 22 9 28C12 32 18 24 20 18Z"/>';
  const KUPU = `<svg viewBox="0 0 40 32"><g class="jw-kepak-ki">${SAYAP_KUPU}</g><g class="jw-kepak-ka"><g transform="matrix(-1 0 0 1 40 0)">${SAYAP_KUPU}</g></g><rect x="19" y="10" width="2" height="14" rx="1" class="jw-badan"/></svg>`;
  // Jalur terbang di pita atas layar (3-24% tinggi), tidak pernah melintasi nama dan tanggal. [x0,y0,x1,y1,detik,jeda,besar]
  const JALUR = [[-12, 17, 112, 6, 15, 0.6, 1], [112, 9, -12, 15, 18, 5, 0.85], [112, 21, -12, 4, 21, 10, 0.7], [-12, 4, 112, 13, 17, 14, 0.9], [-12, 12, 112, 20, 24, 19, 0.6]];
  const HIAS = '<div class="jw-hias" aria-hidden="true"><i class="jw-ronce jw-ronce-ki"></i><i class="jw-ronce jw-ronce-ka"></i><i class="jw-kantil"></i><i class="jw-sirih"></i>'
    // bunga biru dan mawar gugur di lajur tepi kiri/kanan (tidak melintasi teks): [kiri vw, durasi s, jeda s, ukuran px, gambar a/b]
    + [[3, 13, 0, 22, 'ma'], [91, 16, 4, 20, 'tb'], [8, 19, 9, 18, 'tb'], [86, 15, 12, 20, 'mk'], [5, 22, 6, 16, 'mk'], [1, 14, 2, 22, 'ta'], [89, 17, 7, 20, 'ma'], [10, 15, 11, 18, 'ta'], [93, 18, 3, 20, 'mk'], [84, 14, 9, 18, 'ta'], [0, 20, 14, 20, 'ma']].map(([x, t, w, u, g]) => `<i class="jw-daun jw-daun-${g}" style="--x:${x}vw;--t:${t}s;--w:${w}s;--u:${u}px"></i>`).join('')
    // kunang-kunang emas: [kiri vw, atas vh, durasi s, jeda s]
    + [[8, 30, 7, 0], [92, 22, 9, 2], [14, 62, 8, 4], [86, 70, 10, 1], [4, 84, 7, 5], [95, 48, 8, 3], [20, 12, 9, 6], [78, 90, 7, 2.5]].map(([x, y, t, w]) => `<i class="jw-kunang" style="left:${x}vw;top:${y}vh;--t:${t}s;--w:${w}s"></i>`).join('')
    + ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => `<i class="jw-kupu jw-kupu-${k}">${KUPU}</i>`).join('')
    + JALUR.map(([x0, y0, x1, y1, t, w, b]) => `<i class="jw-walet" style="--x0:${x0}vw;--y0:${y0}vh;--x1:${x1}vw;--y1:${y1}vh;--t:${t}s;--w:${w}s;--b:${b};--arah:${x1 > x0 ? 1 : -1}">${WALET}</i>`).join('')
    + '</div>';
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Vidaloka&family=Poppins:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    // ketuk layar: melati, kantil, cempaka, kenanga, mawar, dan telang bertaburan dari jari (engine: theme.tabur)
    tabur: ['melati-1', 'kantil', 'mawar-a', 'telang-a', 'melati-2', 'cempaka', 'kenanga', 'telang-b'].map((n) => `../themes/jawa/hiasan/${n}.webp`),
    script: { family: 'Imperial Script', url: 'https://fonts.googleapis.com/css2?family=Imperial+Script&display=swap' }, // ev.huruf = 'script'
    // gunungan outline (0..1 box): frames every portrait and is drawn as a thin gold line
    bingkai: 'M.5 0C.6 .1.93 .22 1 .44V1H0V.44C.07 .22.4 .1.5 0Z',
    // Gambar Story IG: lukisan desa samar di belakang, ronce melati menjuntai di atas, buket bunga di pojok bawah.
    async storyHias(x, { W, H, muat, fase }) {
      const A = '../themes/jawa/', taruh = (i, dx, dy, w) => i && x.drawImage(i, dx, dy, w, w * i.height / i.width);
      if (fase === 'latar') {
        const latar = await muat(`${A}adegan/latar.webp`);
        if (latar) { x.globalAlpha = 0.16; x.drawImage(latar, 0, 0, W, H); x.globalAlpha = 1; }
        return;
      }
      const [ki, ka, buket] = await Promise.all(['hiasan/ronce-kiri', 'hiasan/ronce-kanan', 'hiasan/buket'].map((n) => muat(`${A}${n}.webp`)));
      taruh(ki, 78, 40, 120); taruh(ka, W - 198, 40, 120);
      taruh(buket, W - 360, H - 380, 300);
      if (buket) { x.save(); x.translate(330, 0); x.scale(-1, 1); taruh(buket, 0, H - 320, 240); x.restore(); } // smaller mirrored bouquet, flowers only
    },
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
      // a faint gold silhouette at the foot of every panel, a different one each time (gunungan, Rama, joglo roof, Sinta, palms)
      const SILUET = ['gunungan', 'rama', 'rumah', 'sinta', 'tepi'];
      [...main.querySelectorAll('.sec')].filter((s) => !s.hidden && !s.classList.contains('hero')).forEach((s, i) => {
        if (!s.querySelector('.jw-siluet')) s.insertAdjacentHTML('afterbegin', `<i class="jw-siluet jw-siluet-${SILUET[i % SILUET.length]}" aria-hidden="true"></i>`);
      });
      // buket mawar, melati, dan telang di sambungan antarbagian, bergantian kiri-kanan; mekar saat terlihat
      const io = 'IntersectionObserver' in window && new IntersectionObserver((l) => l.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('jw-buka'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
      [...main.querySelectorAll('.sec')].filter((s) => !s.hidden).slice(1).forEach((s, i) => {
        const b = document.createElement('i'); b.className = `jw-buket jw-buket-${i % 2 ? 'ka' : 'ki'}`; b.setAttribute('aria-hidden', 'true');
        s.append(b); if (io) io.observe(b); else b.classList.add('jw-buka');
      });
    },
  };
})();
