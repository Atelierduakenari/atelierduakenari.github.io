// Bugis Makassar, "Pelayaran". The Bugis are a seafaring people, so the invitation is a voyage:
// - the cover and the schedule sit on a real Bugis sea chart drawn around 1820 (public domain, see SUMBER-LUKISAN.md);
// - its eight-point compass rose (redrawn here as SVG, same blue/red rays and fleur-de-lis) turns above the names;
// - a pinisi sails the bottom of the cover;
// - the bands are walasuji (the woven bamboo lattice of a Bugis wedding) and the dividers are sulapa' eppa'
//   (the four-sided diamond: fire red, water white, wind yellow, earth black);
// - a row of Lontara letters runs under the date (the alphabet only, purely decorative, so no spelling can be wrong);
// - the page itself is lipa' sabbe silk, with paper panels laid on it.
// Opening: the old chart, with a pinisi and two peacocks drawn on it, parts from the centre behind a walasuji gate while the compass spins and settles, and the
// guest is greeted with "Tabe'".
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Eight-point rose: long rays alternate blue-grey and madder red, each split light/dark along its spine, as on the 1820 chart.
  const sinar = (r, len, w, a, b) => `<g transform="rotate(${r})"><path d="M0 0L${-w} ${-w}L0 ${-len}Z" fill="${a}"/><path d="M0 0L${w} ${-w}L0 ${-len}Z" fill="${b}"/></g>`;
  const KOMPAS = `<svg class="bu-kompas" viewBox="-60 -74 120 134" aria-hidden="true"><g stroke="#3B2A20" stroke-width=".6" stroke-linejoin="round">
      ${[45, 135, 225, 315].map((r) => sinar(r, 38, 7, '#B8463A', '#7A2A22')).join('')}
      ${[0, 90, 180, 270].map((r) => sinar(r, 52, 8, '#5E6E86', '#36435A')).join('')}
      <circle r="5" fill="#E9D9B4"/><circle r="1.6" fill="#3B2A20"/></g>
      <path d="M0-56C-3-60-3-64 0-70C3-64 3-60 0-56ZM0-58C-4-58-8-61-9-65C-6-63-3-62 0-62C3-62 6-63 9-65C8-61 4-58 0-58Z" fill="#2B1A14"/></svg>`;
  // Sulapa' eppa': a diamond in four triangles (fire, water, wind, earth).
  const SULAPA = `<svg class="bu-sulapa" viewBox="-12 -12 24 24" aria-hidden="true"><g stroke="#2B1A14" stroke-width=".7" stroke-linejoin="round">
      <path d="M0 0L0-11L11 0Z" fill="#A8262F"/><path d="M0 0L11 0L0 11Z" fill="#F4EBD6"/><path d="M0 0L0 11L-11 0Z" fill="#D9A43E"/><path d="M0 0L-11 0L0-11Z" fill="#1F2A24"/></g></svg>`;
  // Bosara: the footed, dome-lidded food cover carried to a Bugis wedding (gold lid, red cloth band, pointed finial).
  const BOSARA = `<svg class="bu-bosara" viewBox="0 0 80 74" aria-hidden="true"><g stroke="#5A3A10" stroke-width="1" stroke-linejoin="round">
      <path d="M40 2L43 10H37Z" fill="#E3B95B"/><path d="M12 40C12 22 25 10 40 10S68 22 68 40Z" fill="#D9A43E"/>
      <path d="M17 30C24 24 32 21 40 21S56 24 63 30" fill="none" stroke="#7A2A22" stroke-width="3"/>
      <path d="M14 36H66" stroke="#F2CF7A" stroke-width="2"/>
      <path d="M8 40H72L68 47H12Z" fill="#A8262F"/><path d="M12 47H68L62 54H18Z" fill="#D9A43E"/>
      <path d="M30 54H50L54 66H26Z" fill="#B8862E"/><path d="M20 66H60V70H20Z" fill="#7A2A22"/></g>
      ${[20, 30, 40, 50, 60].map((x) => `<circle cx="${x}" cy="43.5" r="1.6" fill="#F2CF7A"/>`).join('')}</svg>`;
  // flowers in two corners of every paper panel (Redouté, public domain), they open as the panel arrives and sway after
  // every panel gets its own pair of corner flowers (19 Redouté plates in rotation), plus a rose head and a peony
  const ATAS = ['antik-buket', 'antik-r06', 'antik-r01', 'antik-rangkai', 'antik-r07', 'antik-mawar-tegak', 'antik-r05', 'antik-r03'];
  const BAWAH = ['antik-mawar-jambon', 'antik-r04', 'antik-r09', 'antik-r02', 'antik-peony-ungu', 'antik-r08', 'antik-mawar-putih', 'antik-r05'];
  const KEPALA = ['merah', 'putih', 'ungu', 'jambon'];
  const img = (cls, n, w, h) => `<img class="bu-sudut ${cls}" src="../hiasan/${n}.webp" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">`;
  const sudut = (i) => img('bu-sudut-ka', ATAS[i % ATAS.length], 600, 900) + img('bu-sudut-ki', BAWAH[i % BAWAH.length], 600, 900)
    + img('bu-sudut-kia', `kepala-${KEPALA[i % 4]}`, 180, 160) + img('bu-sudut-kab', `kepala-${KEPALA[(i + 2) % 4]}`, 180, 160);
  // Falling blooms: rose and peony heads cut from the Redouté plates; lanes keep mostly to the edges so text stays readable.
  // [left vw, size px, seconds, delay s, head, sway px]
  const H = '../hiasan/';
  const HUJAN = [[2, 40, 13, 0, 'merah', 16], [90, 40, 15, 3, 'putih', -22], [12, 30, 17, 6, 'ungu', 18], [80, 52, 14, 9, 'jambon', -30], [6, 36, 19, 11, 'jambon', 22],
    [94, 30, 16, 1.5, 'merah', -18], [46, 26, 21, 7.5, 'putih', 30], [3, 34, 18, 16, 'ungu', 14], [96, 44, 20, 5, 'jambon', -16], [91, 28, 24, 18, 'merah', -12], [1, 26, 22, 20, 'putih', 18], [70, 34, 18, 13, 'ungu', -24], [24, 28, 20, 4.5, 'merah', 20], [60, 24, 22, 15, 'jambon', -20]];
  // edge lanes fall in front of everything; centre lanes fall behind the panels, so they never cover text
  const bunga = (l) => l.map(([x, u, t, w, k, g]) => `<i style="--x:${x}vw;--u:${u}px;--t:${t}s;--w:${w}s;--g:${g}px"><img src="${H}kepala-${k}.webp" alt="" width="180" height="160" decoding="async"></i>`).join('');
  const tepi = (x) => x < 8 || x > 88;
  const hujan = () => `<div class="bu-hujan" aria-hidden="true">${bunga(HUJAN.filter(([x]) => tepi(x)))}${buluJatuh()}</div><div class="bu-hujan bu-hujan-blk" aria-hidden="true">${bunga(HUJAN.filter(([x]) => !tepi(x)))}</div>`;
  // Butterflies: gold-and-madder wings that flap; each follows its own looping path.
  const SAYAP = '<path d="M20 15C14 2 2 0 3 9C4 15 12 16 20 16Z"/><path d="M20 17C12 17 6 22 9 28C12 32 18 24 20 18Z"/>';
  const KUPU = `<svg viewBox="0 0 40 32"><g class="bu-kepak-ki">${SAYAP}</g><g class="bu-kepak-ka"><g transform="matrix(-1 0 0 1 40 0)">${SAYAP}</g></g><rect x="19" y="10" width="2" height="14" rx="1" fill="#2B1A14"/></svg>`;
  const kupu = () => `<div class="bu-kupu-lapis" aria-hidden="true">${['a', 'b', 'c', 'd', 'e', 'f'].map((k) => `<i class="bu-kupu bu-kupu-${k}">${KUPU}</i>`).join('')}</div>`;
  // The cover garden: four Redouté arrangements in the corners of the screen.
  const TAMAN = `<div class="bu-taman" aria-hidden="true"><img class="bu-t1" src="${H}antik-rangkai.webp" alt="" width="553" height="900"><img class="bu-t2" src="${H}antik-buket.webp" alt="" width="625" height="900">`
    + `<img class="bu-t3" src="${H}antik-peony-ungu.webp" alt="" width="699" height="900"><img class="bu-t4" src="${H}antik-mawar-merah.webp" alt="" width="667" height="900"></div>`;
  // Peacock feather drawn in code: a quill, fine barbs, and the eye (gold, green, blue, dark centre).
  const BULU = `<svg viewBox="0 0 40 120" aria-hidden="true"><path d="M20 118C20 80 21 40 20 8" stroke="#8A6326" stroke-width="1.2" fill="none"/>
      ${Array.from({ length: 22 }, (_, i) => { const y = 112 - i * 4.4, l = 6 + Math.sin(i / 21 * Math.PI) * 11; return `<path d="M20 ${y}Q${20 - l} ${y - 4} ${20 - l - 2} ${y - 9}M20 ${y}Q${20 + l} ${y - 4} ${20 + l + 2} ${y - 9}" stroke="${i > 13 ? '#3E8A5E' : '#7C8C3A'}" stroke-width=".9" fill="none" opacity=".85"/>`; }).join('')}
      <ellipse cx="20" cy="22" rx="12" ry="15" fill="#3E8A5E"/><ellipse cx="20" cy="23" rx="9" ry="11.5" fill="#D9A43E"/><ellipse cx="20" cy="24" rx="6.5" ry="8" fill="#2F7F86"/>
      <ellipse cx="20" cy="25" rx="4.2" ry="5.4" fill="#1F3F8F"/><ellipse cx="19.4" cy="25.6" rx="2" ry="2.6" fill="#131A33"/></svg>`;
  // feathers drift down the screen edges with the blooms: [left vw, height px, seconds, delay s, sway px]
  const BULU_JATUH = [[1, 70, 19, 2, 20], [93, 64, 23, 8, -18], [86, 56, 21, 15, 16], [9, 60, 25, 12, -20]];
  const buluJatuh = () => BULU_JATUH.map(([x, u, t, w, g]) => `<i class="bu-bulu-j" style="--x:${x}vw;--u:${u}px;--t:${t}s;--w:${w}s;--g:${g}px">${BULU}</i>`).join('');
  // the cover's two peacocks: a blue peacock on a branch (left) and an Indonesian green peafowl (right), both facing the names
  const MERAK_SAMPUL = `<div class="bu-merak-sampul" aria-hidden="true"><img class="bu-ms-ki" src="${H}antik-merak-dahan.webp" alt="" width="670" height="900"><img class="bu-ms-ka" src="${H}antik-merak-hijau.webp" alt="" width="567" height="900"></div>`;
  // peacocks that walk in between the panels, alternating sides and kinds
  const MERAK_SELA = ['antik-merak-dahan', 'antik-merak-hijau', 'antik-merak'];
  const MERAK = '<div class="bu-merak" aria-hidden="true"><img src="../hiasan/antik-merak.webp" alt="" width="640" height="296" loading="lazy" decoding="async"><img src="../hiasan/antik-merak.webp" alt="" width="640" height="296" loading="lazy" decoding="async"></div>';
  // A peacock's fan drawn from the same feather: eleven feathers open one after another when the panel arrives.
  const KIPAS = `<div class="bu-ekor" aria-hidden="true">${Array.from({ length: 11 }, (_, i) => `<i style="--r:${-75 + i * 15}deg;--w:${Math.abs(i - 5) * 0.09}s">${BULU}</i>`).join('')}</div>`;
  const GARIS = `<div class="bu-garis" aria-hidden="true"><i></i>${SULAPA}<i></i></div>`;
  // Walasuji band: two layers of bamboo laths crossing at 45°, with a gold binding at every crossing.
  const WALASUJI = '<div class="bu-walasuji" aria-hidden="true"></div>';
  // Lontara letters ka ga nga ngka pa ba ma mpa ta da na nra ca ja nya nca (U+1A00..U+1A0F), decoration only.
  const LONTARA = `<p class="bu-lontara" aria-hidden="true">${[...'ᨀᨁᨂᨃᨄᨅᨆᨇᨈᨉᨊᨋᨌᨍᨎᨏ'].join(' ')}</p>`;
  // The sea: three rows of waves moving at different speeds and a painted pinisi (public-domain drawing) riding them.
  const PINISI = '<div class="bu-laut" aria-hidden="true"><i class="bu-ombak bu-ombak-3"></i><img class="bu-pinisi" src="../themes/bugis/adegan/pinisi.webp" alt="" width="360" height="254" decoding="async"><i class="bu-ombak bu-ombak-2"></i><i class="bu-ombak bu-ombak-1"></i></div>';
  // Seagull seen from below: two wings that flap (CSS), body in the middle. --arah 1 flies right, -1 left.
  const CAMAR = '<svg viewBox="0 0 60 24"><path class="bu-sayap bu-sayap-ki" d="M30 12C24 4 14 2 2 6C12 7 20 10 28 15Z"/><path class="bu-sayap bu-sayap-ka" d="M30 12C36 4 46 2 58 6C48 7 40 10 32 15Z"/><ellipse cx="30" cy="13" rx="3.2" ry="2.2"/></svg>';
  // flight lanes stay in the top band of the screen, never over the names: [x0 vw, y0 vh, x1, y1, seconds, delay, size]
  const LINTAS = [[-10, 8, 110, 4, 16, 0, 1], [110, 14, -10, 6, 19, 4, .8], [-10, 3, 110, 12, 22, 9, .65], [110, 6, -10, 16, 18, 13, .9], [-10, 18, 110, 9, 25, 7, .55]];
  const camar = (lanes) => lanes.map(([x0, y0, x1, y1, t, w, b]) => `<i class="bu-camar" style="--x0:${x0}vw;--y0:${y0}vh;--x1:${x1}vw;--y1:${y1}vh;--t:${t}s;--w:${w}s;--b:${b};--arah:${x1 > x0 ? 1 : -1}">${CAMAR}</i>`).join('');
  // gold dust rising like light on water: [left %, bottom %, seconds, delay, px]
  const KILAU = [[8, 6, 7, 0, 4], [18, 20, 9, 2, 3], [30, 4, 8, 4, 5], [44, 14, 10, 1, 3], [58, 8, 7, 3, 4], [70, 22, 9, 5, 3], [82, 6, 8, 2.5, 5], [92, 16, 10, 6, 3], [12, 40, 9, 7, 3], [88, 44, 8, 1.5, 4], [50, 30, 11, 8, 3], [24, 60, 9, 3.5, 3]];
  const kilau = () => `<div class="bu-kilau" aria-hidden="true">${KILAU.map(([x, y, t, w, u]) => `<i style="left:${x}%;bottom:${y}%;--t:${t}s;--w:${w}s;--u:${u}px"></i>`).join('')}</div>`;
  // The gate is the 1820 chart itself, cut down the middle into two doors. Both doors carry the same full-width sheet
  // (each shows its own half), so the compass, the pinisi and the two peacocks drawn on it split when the doors part.
  const PETA = () => `<b class="bu-peta">${KOMPAS}<img class="bu-pp" src="../themes/bugis/adegan/pinisi.webp" alt="" width="360" height="254">`
    + `<img class="bu-pm bu-pm-ki" src="${H}antik-merak-dahan.webp" alt="" width="670" height="900"><img class="bu-pm bu-pm-ka" src="${H}antik-merak-hijau.webp" alt="" width="567" height="900"></b>`;
  const GERBANG = () => `<div class="bu-gerbang" aria-hidden="true"><i class="bu-sarung bu-ki">${PETA()}</i><i class="bu-sarung bu-ka">${PETA()}</i><i class="bu-kisi bu-ki"></i><i class="bu-kisi bu-ka"></i></div>`;

  // Kacaping-like loop (the two-string Bugis boat lute): plucked triangle tones on a pentatonic scale, WebAudio, no file.
  const kacaping = (notes, beat, vol) => { let ctx, loop; const tone = (f, t) => { [[1, vol, 'triangle'], [2, vol * 0.25, 'sine']].forEach(([m, v, type]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.2); }); };
    const len = notes.reduce((a, [, b]) => a + b, 0) * beat;
    return { start() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
        const play = () => { let t = ctx.currentTime + 0.06; notes.forEach(([f, b]) => { if (f) tone(f, t); t += b * beat; }); };
        play(); clearInterval(loop); loop = setInterval(play, len * 1000); },
      stop() { clearInterval(loop); ctx && ctx.suspend(); } };
  };
  // D E G A B (pentatonic), a lilting 3+3+2 boat rhythm
  const music = kacaping([[294,1],[330,.5],[392,1.5],[440,1],[392,1],[330,1],[294,2],[0,.5],[392,1],[440,.5],[494,1.5],[587,1],[494,1],[440,1],[392,2],[0,.5],
    [330,1],[392,.5],[440,1.5],[392,1],[330,1],[294,1],[247,1],[294,3],[0,1]], 0.3, 0.06);

  window.UNDANGAN_THEME = {
    music,
    fonts: 'https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Jost:wght@400;500;600&family=Noto+Sans+Buginese&display=swap',
    openLabel: 'Buka Undangan',
    pemutar: 'piringan',
    navBawah: true,
    // a sail: the portrait frame is the pinisi's mainsail (straight luff, curved leech)
    bingkai: 'M.08 1V.08Q.5 0 .92 .08Q.78 .5 .92 1Z',
    // The chart is the scene: cover (parallax), the schedule panel and the closing panel. The opening is the theme's own.
    adegan: { pembuka: false, gerak: true, partikel: 'kelopak', lapisan: ['latar', 'acara', 'penutup'] },
    hias: { kertas: true, ronce: '../themes/jawa/hiasan/ronce-kiri.webp', buket: '../hiasan/antik-mawar-merah.webp', siluet: ['../hiasan/siluet-merak.webp', '../hiasan/siluet-pinisi.webp', '../hiasan/siluet-panggung.webp'] },
    cover(cover) {
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      const inner = cover.querySelector('.cover-inner');
      inner?.insertAdjacentHTML('afterbegin', WALASUJI + KOMPAS);
      inner?.insertAdjacentHTML('beforeend', WALASUJI);
      const kicker = cover.querySelector('.cover-kicker'); if (kicker) kicker.hidden = false;
      // engine/adegan.js adds the date line after the names; the Lontara row goes under it once it exists
      requestAnimationFrame(() => (cover.querySelector('.ad-tanggal') || cover.querySelector('.cover-names'))?.insertAdjacentHTML('afterend', LONTARA));
      cover.insertAdjacentHTML('beforeend', TAMAN + MERAK_SAMPUL + PINISI + kilau() + `<div class="bu-langit" aria-hidden="true">${camar(LINTAS.slice(0, 3))}</div>`);
      if (!document.querySelector('.bu-hujan')) document.body.insertAdjacentHTML('beforeend', hujan() + kupu());
      requestAnimationFrame(() => cover.classList.add('bu-hidup'));
    },
    open(stage, ev, guest) {
      return new Promise((done) => {
        // gold flakes burst from the seam as the sarongs part
        const serpih = Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${90 + (i % 5) * 34}px;--w:${(i % 4) * 0.08}s"></i>`).join('')
          + ['merah', 'putih', 'ungu', 'jambon', 'merah', 'putih', 'ungu', 'jambon'].map((k, i) => `<img class="bu-mekar" src="${H}kepala-${k}.webp" alt="" style="--a:${i * 45 + 20}deg;--d:${150 + (i % 3) * 40}px;--w:${0.1 + (i % 4) * 0.07}s">`).join('');
        stage.innerHTML = `<div class="bu-stage"><div class="bu-serpih" aria-hidden="true">${serpih}</div>${GERBANG()}<img class="bu-bb bu-bb-ki" src="${H}antik-rangkai.webp" alt="" aria-hidden="true"><img class="bu-bb bu-bb-ka" src="${H}antik-buket.webp" alt="" aria-hidden="true">
          <i class="bu-kipas" aria-hidden="true"></i><div class="bu-sapa">${KOMPAS}<p class="bu-tabe">Tabe',</p><p class="bu-tamu">${esc(guest || 'Bapak/Ibu/Saudara/i')}</p>${GARIS}</div></div>`;
        const s = stage.firstElementChild;
        const c = document.querySelector('#cover'); if (c) c.style.visibility = 'hidden';
        let usai = false; const t = [];
        const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); s.classList.add('bu-3'); setTimeout(done, 700); };
        t.push(setTimeout(() => s.classList.add('bu-1'), 500));       // compass spins, the lattice gate lifts
        t.push(setTimeout(() => s.classList.add('bu-2'), 2300));       // the two halves of the chart part from the centre
        t.push(setTimeout(selesai, 5600));
        s.addEventListener('click', selesai);
      });
    },
    decorate(main) {
      // a sulapa' eppa' divider under every heading
      main.querySelectorAll('.sec h2').forEach((h) => { if (!h.nextElementSibling?.classList.contains('bu-garis')) h.insertAdjacentHTML('afterend', GARIS); });
      // walasuji bands frame the hero and the closing; the compass returns at the end of the voyage
      main.querySelector('.sec.hero')?.insertAdjacentHTML('afterbegin', WALASUJI);
      const tutup = main.querySelector('.sec.closing');
      if (tutup && !tutup.querySelector('.bu-kompas')) tutup.insertAdjacentHTML('afterbegin', KOMPAS);
      main.querySelector('.closing-names')?.insertAdjacentHTML('afterend', LONTARA);
      // the voyage home: waves and the pinisi cross the foot of the closing panel
      if (tutup && !tutup.querySelector('.bu-laut')) tutup.insertAdjacentHTML('beforeend', PINISI);
      // an old Lontara manuscript lies faintly behind the wishes
      main.querySelector('.sec.wishes')?.classList.add('bu-naskah');
      // gulls cross the top of the screen and a silk sheen passes over the page while the guest reads
      if (!document.querySelector('.bu-udara')) document.body.insertAdjacentHTML('beforeend', `<div class="bu-udara" aria-hidden="true">${camar(LINTAS)}</div><div class="bu-kilap-w" aria-hidden="true"><i class="bu-kilap"></i></div>`);
      const io = 'IntersectionObserver' in window && new IntersectionObserver((l) => l.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('bu-tampak'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
      // flower corners on every paper panel (not on the dark silk bands)
      main.querySelectorAll('.sec:not(.hero):not(.quote):not(.countdown):not(.closing):not(.share)').forEach((sec, i) => { if (!sec.hidden && !sec.querySelector('.bu-sudut')) sec.insertAdjacentHTML('afterbegin', sudut(i)); });
      // a peacock walks in at every second panel joint, alternating side and kind
      [...main.querySelectorAll('.sec:not(.hero)')].filter((x) => !x.hidden).forEach((sec, i) => {
        if (i % 2 || sec.querySelector('.bu-sela') || sec.matches('.closing,.countdown,.quote,.share')) return;
        const k = MERAK_SELA[(i / 2) % MERAK_SELA.length];
        sec.insertAdjacentHTML('beforeend', `<img class="bu-sela bu-sela-${(i / 2) % 2 ? 'ka' : 'ki'}" src="${H}${k}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`);
      });
      // a peacock fans its tail above the quote and above the hero's names
      main.querySelectorAll('.sec.quote,.sec.hero').forEach((sec) => { if (!sec.querySelector('.bu-ekor')) sec.insertAdjacentHTML('afterbegin', KIPAS); });
      // the countdown becomes "save the date": a painted Bugis village behind it and a bosara carried in
      const hitung = main.querySelector('.sec.countdown');
      if (hitung && !hitung.querySelector('.bu-bosara')) { hitung.classList.add('bu-desa'); hitung.querySelector('h2')?.insertAdjacentHTML('beforebegin', `<div class="bu-bosara-w"><i class="bu-bulu bu-bulu-ki">${BULU}</i><i class="bu-bulu bu-bulu-ka">${BULU}</i>${BOSARA}</div>`); }
      // a pair of peacocks faces the monogram at the end
      if (tutup && !tutup.querySelector('.bu-merak')) tutup.insertAdjacentHTML('afterbegin', MERAK);
      main.querySelectorAll('.bu-sudut,.bu-bosara,.bu-bosara-w,.bu-merak,.bu-sela,.bu-ekor').forEach((g) => (io ? io.observe(g) : g.classList.add('bu-tampak')));
      // a tap anywhere outside a control scatters a handful of blooms and a feather from the finger
      if (!document.body.dataset.buTabur && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.body.dataset.buTabur = '1';
        document.addEventListener('pointerdown', (e) => {
          if (document.body.classList.contains('ad-diam') || e.target.closest('a,button,input,textarea,select,label,[role=button]')) return;
          const w = document.createElement('div'); w.className = 'bu-tabur'; w.setAttribute('aria-hidden', 'true');
          w.style.cssText = `left:${e.clientX}px;top:${e.clientY}px`;
          w.innerHTML = KEPALA.concat(KEPALA).map((k, i) => `<img src="${H}kepala-${k}.webp" alt="" style="--a:${i * 45 + Math.random() * 30}deg;--d:${50 + Math.random() * 50}px">`).join('') + `<i style="--a:${Math.random() * 360}deg;--d:70px">${BULU}</i>`;
          document.body.append(w); setTimeout(() => w.remove(), 1400);
        }, { passive: true });
      }
      // dividers turn in as they come into view
      main.querySelectorAll('.bu-garis').forEach((g) => (io ? io.observe(g) : g.classList.add('bu-tampak')));
    },
    async storyHias(x, { W, H, muat, fase }) {
      if (fase !== 'latar') return;
      const peta = await muat('../themes/bugis/adegan/latar.webp');
      if (peta) { x.globalAlpha = 0.22; x.drawImage(peta, 0, 0, W, H); x.globalAlpha = 1; }
    },
  };
})();
