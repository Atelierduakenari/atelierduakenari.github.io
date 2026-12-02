// Peranakan Tionghoa, "Seribu Tahun Bersama" (百年好合). The invitation is a Chinese-Indonesian wedding house:
// - the cover is red lacquer with gold lattice, paper lanterns, a pair of golden pheasants (the painted "phoenix") and
//   tree peonies (mudan, the flower of riches and honour) from antique botanical plates;
// - the gate is a pair of red lacquer doors with peony panels and a gold 囍 that splits down the middle;
// - before the couple's photo there is one full screen: the old Chinese quarter of Batavia (photo c. 1911, tinted in code)
//   behind a Chinese-Indonesian house drawn in code (swallowtail ridge, red columns, moon windows, couplets, lanterns),
//   a pair of mandarin ducks (lifelong fidelity) in front, peonies and lotus at its feet;
// - panels carry a faint Chinese peony fan painting or the old quarter, a moon-gate lattice and lantern silhouettes;
// - the countdown is the tea ceremony (tea pai): a teapot, two cups and the dragon-and-phoenix candles.
// All pictures are public domain or CC0 (SUMBER-LUKISAN.md) or drawn here. Characters used: 囍 and the wedding wishes
// 百年好合 (a hundred years of harmony) and 永结同心 (forever one heart), both standard on Chinese wedding couplets.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = '../themes/peranakan/hiasan/', R = '../hiasan/';
  // brush font for 囍 and the couplets; only these nine characters are downloaded
  const HURUF = 'https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&text=%E5%9B%8D%E7%99%BE%E5%B9%B4%E5%A5%BD%E5%90%88%E6%B0%B8%E7%BB%93%E5%90%8C%E5%BF%83&display=swap';
  const XI = '<b class="pk-xi" aria-hidden="true">囍</b>';
  const DOA = '<p class="pk-doa" aria-hidden="true"><span>百年好合</span><i></i><span>永结同心</span></p>';

  // Paper lantern: red body with gold ribs, cap and tassel. Each one sways from its own string.
  const LAMPION = `<svg viewBox="0 0 40 92" aria-hidden="true"><path d="M20 0V14" stroke="#7A5A1E" stroke-width="1.2"/>
      <rect x="12" y="14" width="16" height="5" rx="1" fill="#C9973F"/><ellipse cx="20" cy="40" rx="18" ry="22" fill="#C0272D"/>
      <g fill="none" stroke="#8E1A1F" stroke-width="1.1"><path d="M20 18V62"/><path d="M11 21C5 32 5 48 11 59M29 21C35 32 35 48 29 59"/></g>
      <ellipse cx="14" cy="33" rx="4" ry="9" fill="#FFD9A0" opacity=".35"/><rect x="12" y="61" width="16" height="5" rx="1" fill="#C9973F"/>
      <path d="M20 66V72M16 72H24L22 90H18Z" fill="#E3B95B" stroke="#C9973F"/></svg>`;
  const lampion = (n) => `<div class="pk-lampion-baris" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="pk-lampion" style="--i:${i}">${LAMPION}</i>`).join('')}</div>`;

  // Chinese-Indonesian house (rumah Tionghoa / klenteng front): stone base and steps, red columns, white walls, red double
  // door with 囍, round moon windows, couplets on the columns, a tiled roof whose ridge ends rise into swallowtails.
  const RUMAH = `<svg viewBox="0 -10 400 310" aria-hidden="true"><defs>
      <linearGradient id="pk-gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B5550"/><stop offset="1" stop-color="#34302C"/></linearGradient>
      <radialGradient id="pk-sinar"><stop offset="0" stop-color="#FFE2A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFB060" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="200" cy="292" rx="190" ry="8" fill="#2E1A12" opacity=".28"/>
    <path d="M30 262H370V280H30Z" fill="#B9AA92" stroke="#4A3A2A"/><path d="M150 280H250V286H150ZM142 286H258V292H142Z" fill="#A8977C" stroke="#4A3A2A" stroke-width=".8"/>
    <rect x="52" y="140" width="296" height="122" fill="#F2E6D2" stroke="#4A3A2A"/>
    <g fill="#9E1C20" stroke="#4A0E10">${[60, 132, 254, 326].map((x) => `<rect x="${x}" y="134" width="14" height="128"/>`).join('')}</g>
    <g>${[[67, '百年好合'], [333, '永结同心']].map(([x, t]) => `<rect x="${x - 9}" y="150" width="18" height="92" fill="#C0272D" stroke="#C9973F"/>`
      + `<text x="${x}" y="166" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="15" fill="#F2CF7A" text-anchor="middle" writing-mode="tb" letter-spacing="4">${t}</text>`).join('')}</g>
    <rect x="164" y="170" width="72" height="92" fill="#8E1A1F" stroke="#C9973F" stroke-width="2"/><path d="M200 170V262" stroke="#C9973F" stroke-width="1.6"/>
    <g fill="none" stroke="#C9973F" stroke-width="1">${[172, 206].map((x) => `<rect x="${x}" y="178" width="22" height="30"/><rect x="${x}" y="216" width="22" height="38"/>`).join('')}</g>
    <circle cx="196" cy="214" r="2.6" fill="#E3B95B"/><circle cx="204" cy="214" r="2.6" fill="#E3B95B"/>
    <text x="200" y="164" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="20" fill="#C0272D" text-anchor="middle">囍</text>
    ${[110, 290].map((x) => `<circle cx="${x}" cy="196" r="26" fill="#3B2A22" stroke="#C9973F" stroke-width="3"/><g stroke="#C9973F" stroke-width="1.2">`
      + `<path d="M${x - 26} 196H${x + 26}M${x} 170V222M${x - 18} 178L${x + 18} 214M${x + 18} 178L${x - 18} 214"/></g><circle cx="${x}" cy="196" r="8" fill="#C0272D" stroke="#C9973F"/>`).join('')}
    <path d="M40 100H360L384 138H16Z" fill="url(#pk-gt)" stroke="#1E1A16" stroke-width="1.4"/>
    <g stroke="#1E1A16" stroke-width=".7" opacity=".55">${Array.from({ length: 30 }, (_, i) => `<path d="M${30 + i * 12} 102L${22 + i * 12.4} 136"/>`).join('')}</g>
    <path d="M16 138H384" stroke="#2D7F78" stroke-width="4"/><path d="M20 142H380" stroke="#C9973F" stroke-width="2"/>
    <path d="M64 100Q200 88 336 100" fill="none" stroke="#1E1A16" stroke-width="7" stroke-linecap="round"/>
    <path d="M64 100C54 98 46 88 40 70L50 78L48 64C56 80 62 90 70 96ZM336 100C346 98 354 88 360 70L350 78L352 64C344 80 338 90 330 96Z" fill="#1E1A16"/>
    <path d="M70 92H330" stroke="#C0272D" stroke-width="3"/><circle cx="200" cy="86" r="7" fill="#C9973F" stroke="#7A5A1E"/>
    <g class="pk-rumah-lampion">${[104, 296].map((x) => `<circle cx="${x}" cy="166" r="22" fill="url(#pk-sinar)" class="pk-sinar"/><path d="M${x} 142V150" stroke="#2E1A12"/>`
      + `<ellipse cx="${x}" cy="164" rx="10" ry="13" fill="#C0272D" stroke="#7A1418"/><path d="M${x - 6} 151H${x + 6}M${x - 6} 177H${x + 6}" stroke="#C9973F" stroke-width="3"/><path d="M${x} 179V188" stroke="#E3B95B" stroke-width="2"/>`).join('')}</g>
  </svg>`;

  // Tea ceremony: a red teapot and two cups on a lacquer tray between the dragon and phoenix candles.
  const TEH = `<svg class="pk-teh" viewBox="0 0 140 90" aria-hidden="true"><g stroke="#4A0E10" stroke-width="1" stroke-linejoin="round">
      ${[14, 126].map((x) => `<rect x="${x - 5}" y="22" width="10" height="50" fill="#C0272D"/><path d="M${x} 22C${x - 4} 14 ${x} 8 ${x} 6C${x} 8 ${x + 4} 14 ${x} 22Z" fill="#FFC85A" stroke="none" class="pk-api"/>`
        + `<path d="M${x - 5} 34C${x} 38 ${x} 44 ${x + 5} 46M${x - 5} 52C${x} 56 ${x} 60 ${x + 5} 64" fill="none" stroke="#E3B95B"/><rect x="${x - 8}" y="72" width="16" height="6" fill="#C9973F"/>`).join('')}
      <path d="M26 74H114L108 82H32Z" fill="#7A1418"/>
      <path d="M50 70C42 70 40 52 50 46H86C96 52 94 70 86 70Z" fill="#C0272D"/><path d="M86 52C96 50 102 44 104 38" fill="none" stroke="#C0272D" stroke-width="4"/>
      <path d="M50 52C42 50 40 60 48 62" fill="none" stroke="#C0272D" stroke-width="3"/><path d="M56 46C60 38 76 38 80 46Z" fill="#9E1C20"/><circle cx="68" cy="38" r="3" fill="#C9973F"/>
      <text x="68" y="64" font-family="'Ma Shan Zheng','Noto Serif SC',serif" font-size="13" fill="#F2CF7A" text-anchor="middle" stroke="none">囍</text>
      ${[34, 102].map((x) => `<path d="M${x - 7} 62H${x + 7}L${x + 5} 72H${x - 5}Z" fill="#F4EBD6"/><path d="M${x - 7} 65H${x + 7}" stroke="#2D7F78"/>`).join('')}</g></svg>`;

  // Moon gate lattice, used as the faint watermark in the middle of every panel.
  const BULAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g fill="none" stroke="#000" stroke-width="3"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="34"/>
      <path d="M16 50H84M50 16V84M26 26L74 74M74 26L26 74"/><rect x="38" y="38" width="24" height="24"/></g></svg>`;
  const svgUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.includes('xmlns') ? svg : svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;

  // Flower bed of antique plates: Chinese tree peonies and lotus (Curtis, Witte, Blanco) with Redouté roses between.
  // [file, left %, bottom %, width %, rotation]
  const DEPAN = [[`${H}peony1`, -8, -4, 30, -8], [`${H}kepala-a`, 14, 7, 15, 0], [`${H}peony3`, 18, -6, 24, 6], [`${H}teratai`, 34, -3, 22, -4],
    [`${H}kepala-b`, 46, 8, 14, 0], [`${H}peony2`, 52, -6, 22, 5], [`${R}antik-r02`, 66, -2, 20, -6], [`${H}kepala-c`, 80, 6, 15, 0], [`${H}peony1`, 80, -5, 28, 8],
    [`${H}kepala-d`, 2, 9, 13, 0], [`${R}antik-r05`, 26, 4, 18, 10], [`${H}kepala-a`, 58, 5, 16, -10], [`${H}kepala-b`, 90, 10, 12, 0]];
  const TEPI = [[`${H}peony3`, -12, 3, 24, 6], [`${H}kepala-c`, -2, 11, 14, 0], [`${H}peony2`, -11, 15, 22, 10], [`${H}kepala-a`, -3, 21, 13, 0], [`${R}antik-r06`, -12, 24, 24, 12],
    [`${H}kepala-b`, -4, 34, 14, 0], [`${H}teratai`, -10, 38, 21, 18], [`${H}kepala-d`, -3, 46, 12, 0], [`${H}peony1`, -12, 49, 22, 24], [`${R}antik-mawar-putih`, -14, 54, 18, 30]];
  const kebun = () => {
    const img = ([n, x, y, w, r], i, sisi) => `<img src="${n}.webp" alt="" style="left:${x}%;bottom:${y}%;width:${w}%;--r:${r}deg;--d:${(i * 0.07 + (sisi ? 0.3 : 0)).toFixed(2)}s${sisi === 'ka' ? ';--s:-1' : ''}">`;
    return `<div class="kebun" aria-hidden="true">${TEPI.map((k, i) => img(k, i, 'ki')).join('')}${TEPI.map(([n, x, y, w, r], i) => img([n, 100 - x - w, y, w, -r], i, 'ka')).join('')}${DEPAN.map((k, i) => img(k, i)).join('')}</div>`;
  };

  // Corner flowers on every paper panel (as in Bugis): a peony plate top right, another bottom left, small heads in the
  // other two corners, different on each panel.
  const ATAS = ['peony1', 'peony3', 'teratai', 'peony2'], BAWAH = ['peony2', 'teratai', 'peony1', 'peony3'], KEP = ['a', 'b', 'c', 'd'];
  const sudut = (i) => `<img class="pk-sudut pk-sudut-ka" src="${H}${ATAS[i % 4]}.webp" alt="" aria-hidden="true" loading="lazy">`
    + `<img class="pk-sudut pk-sudut-ki" src="${H}${BAWAH[i % 4]}.webp" alt="" aria-hidden="true" loading="lazy">`
    + `<img class="pk-sudut pk-sudut-kia" src="${H}kepala-${KEP[i % 4]}.webp" alt="" aria-hidden="true" loading="lazy">`
    + `<img class="pk-sudut pk-sudut-kab" src="${H}kepala-${KEP[(i + 2) % 4]}.webp" alt="" aria-hidden="true" loading="lazy">`;
  // Garlands hanging from the top corners while the guest reads: a red cord with three lanterns and a Chinese knot.
  const SIMPUL = '<path d="M20 0V10" stroke="#8E1A1F" stroke-width="1.4"/><path d="M20 10L28 18L20 26L12 18Z" fill="none" stroke="#C0272D" stroke-width="2.4"/><path d="M20 14L24 18L20 22L16 18Z" fill="#C9973F"/><path d="M20 26V34" stroke="#C0272D" stroke-width="1.4"/><path d="M15 34H25L23 48H17Z" fill="#E3B95B"/>';
  const UNTAI = `<svg viewBox="0 0 40 300" aria-hidden="true"><path d="M20 0V250" stroke="#8E1A1F" stroke-width="1.2"/>
      ${[[40, 1], [130, .8], [210, .65]].map(([y, k]) => `<g transform="translate(${20 - 20 * k} ${y}) scale(${k})">${LAMPION.replace(/<svg[^>]*>|<\/svg>/g, '')}</g>`).join('')}
      <g transform="translate(0 250)">${SIMPUL}</g></svg>`;
  const RONCE = `<div class="pk-ronce" aria-hidden="true"><i class="pk-ronce-ki">${UNTAI}</i><i class="pk-ronce-ka">${UNTAI}</i></div>`;
  // Falling peony and lotus heads in the edge lanes only (never across the text), and four butterflies.
  const HUJAN = [[1, 34, 15, 0, 'a', 16], [92, 30, 17, 3, 'b', -18], [4, 26, 19, 7, 'c', 14], [89, 36, 16, 10, 'd', -20], [0, 24, 21, 13, 'b', 18], [94, 26, 18, 5, 'a', -14], [6, 22, 23, 16, 'd', 12], [86, 24, 20, 1, 'c', -16]];
  const SAYAP = '<path d="M20 15C14 2 2 0 3 9C4 15 12 16 20 16Z"/><path d="M20 17C12 17 6 22 9 28C12 32 18 24 20 18Z"/>';
  const KUPU = `<svg viewBox="0 0 40 32"><g class="pk-kepak-ki">${SAYAP}</g><g class="pk-kepak-ka"><g transform="matrix(-1 0 0 1 40 0)">${SAYAP}</g></g><rect x="19" y="10" width="2" height="14" rx="1" fill="#3B1210"/></svg>`;
  // Swallows (yan, the bird of spring and a happy home) cross the sky of the cover and the house screen only, never the text panels.
  const WALET = '<svg viewBox="0 0 100 70"><path class="pk-sayap" d="M68 33C66 18 50 6 24 1C36 11 42 21 46 34Z"/><path class="pk-sayap" d="M68 37C66 52 50 64 24 69C36 59 42 49 46 36Z"/><path d="M79 35C79 31 75 29 71 29L48 31L20 21L35 35L20 49L48 39L71 41C75 41 79 39 79 35Z"/></svg>';
  const JALUR = [[-12, 14, 112, 6, 16, 1, 1], [112, 8, -12, 15, 19, 6, 0.8], [-12, 4, 112, 12, 22, 11, 0.7], [112, 18, -12, 5, 18, 15, 0.9]];
  const terbang = () => `<div class="pk-langit" aria-hidden="true">${JALUR.map(([x0, y0, x1, y1, t, w, b]) => `<i class="pk-walet" style="--x0:${x0}vw;--y0:${y0}vh;--x1:${x1}vw;--y1:${y1}vh;--t:${t}s;--w:${w}s;--b:${b};--arah:${x1 > x0 ? 1 : -1}">${WALET}</i>`).join('')}</div>`;
  const KILAU = [[8, 6, 7, 0, 4], [18, 20, 9, 2, 3], [30, 4, 8, 4, 5], [44, 14, 10, 1, 3], [58, 8, 7, 3, 4], [70, 22, 9, 5, 3], [82, 6, 8, 2.5, 5], [92, 16, 10, 6, 3], [12, 40, 9, 7, 3], [88, 44, 8, 1.5, 4]];
  const kilau = () => `<div class="pk-kilau" aria-hidden="true">${KILAU.map(([x, y, t, w, u]) => `<i style="left:${x}%;bottom:${y}%;--t:${t}s;--w:${w}s;--u:${u}px"></i>`).join('')}</div>`;
  const UDARA = () => `<div class="pk-hujan" aria-hidden="true">${HUJAN.map(([x, u, t, w, k, g]) => `<i style="--x:${x}vw;--u:${u}px;--t:${t}s;--w:${w}s;--g:${g}px"><img src="${H}kepala-${k}.webp" alt=""></i>`).join('')}</div>`
    + `<div class="pk-kupu-lapis" aria-hidden="true">${['a', 'b', 'c', 'd', 'e', 'f'].map((k) => `<i class="pk-kupu pk-kupu-${k}">${KUPU}</i>`).join('')}</div>`;
  // Gold ruyi-cloud corners for the cover (drawn in code).
  const AWAN = `<svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="#E3B95B" stroke-width="3" stroke-linecap="round">
      <path d="M6 114V30C6 16 16 6 30 6H114"/><path d="M16 114V36C16 24 24 16 36 16H114" stroke-width="1.5"/>
      <path d="M30 6C30 22 44 30 56 24C66 18 62 4 52 6C44 8 46 18 52 18"/><path d="M6 30C22 30 30 44 24 56C18 66 4 62 6 52C8 44 18 46 18 52"/></g>
      <circle cx="30" cy="30" r="7" fill="#C0272D" stroke="#E3B95B" stroke-width="2"/></svg>`;
  const SUDUT_SAMPUL = `<div class="pk-awan" aria-hidden="true">${['ka', 'ki', 'kab', 'kib'].map((k) => `<i class="pk-awan-${k}">${AWAN}</i>`).join('')}</div>`;
  // Guzheng-like loop: plucked tones on the Chinese pentatonic scale (gong mode), WebAudio, no file.
  const guzheng = (notes, beat, vol) => { let ctx, loop; const tone = (f, t) => { [[1, vol, 'triangle'], [2, vol * 0.3, 'sine'], [3, vol * 0.1, 'sine']].forEach(([m, v, type]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 1.7); }); };
    const len = notes.reduce((a, [, b]) => a + b, 0) * beat;
    return { start() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
        const play = () => { let t = ctx.currentTime + 0.06; notes.forEach(([f, b]) => { if (f) tone(f, t); t += b * beat; }); };
        play(); clearInterval(loop); loop = setInterval(play, len * 1000); },
      stop() { clearInterval(loop); ctx && ctx.suspend(); } };
  };
  // C D E G A, a slow flowing line with a glissando at each phrase end
  const music = guzheng([[392, 1], [440, 1], [523, 2], [440, 1], [392, 1], [330, 2], [294, 1], [330, 1], [392, 1], [440, .5], [523, .5], [587, .5], [659, .5], [587, 3],
    [523, 1], [440, 1], [392, 2], [330, 1], [294, 1], [262, 2], [294, .5], [330, .5], [392, .5], [440, .5], [392, 3], [0, 1]], 0.36, 0.055);

  window.UNDANGAN_THEME = {
    music,
    fonts: 'https://fonts.googleapis.com/css2?family=Yeseva+One&family=Jost:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap',
    openLabel: 'Buka pintu',
    navBawah: true,
    pemutar: 'piringan',
    // the portrait frame is a moon gate
    bingkai: 'M.5 0A.5 .5 0 1 1 .5 1A.5 .5 0 1 1 .5 0Z',
    adegan: { pembuka: false, gerak: true, partikel: 'kelopak', lapisan: [] },
    hias: { kertas: true, siluet: [] },
    // a tap scatters peony and lotus petals
    tabur: ['kepala-a', 'kepala-b', 'kepala-c', 'kepala-d'].map((k) => `${H}${k}.webp`),
    cover(cover) {
      // the brush font for 囍 and the couplets (only these characters are downloaded)
      if (!document.querySelector('link[data-pk-huruf]')) document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" data-pk-huruf href="${HURUF}">`);
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      const inner = cover.querySelector('.cover-inner');
      inner?.insertAdjacentHTML('afterbegin', XI);
      requestAnimationFrame(() => { if (!cover.querySelector('.pk-doa')) (cover.querySelector('.ad-tanggal') || cover.querySelector('.cover-names'))?.insertAdjacentHTML('afterend', DOA); });
      if (!document.querySelector('.pk-hujan')) document.body.insertAdjacentHTML('beforeend', UDARA());
      if (!cover.querySelector('.pk-sampul')) cover.insertAdjacentHTML('beforeend', `<div class="pk-sampul" aria-hidden="true">${SUDUT_SAMPUL}${lampion(5)}`
        + `<img class="pk-kuau" src="${H}kuau.webp" alt="" width="900" height="587">${kilau()}${terbang()}${kebun()}</div>`);
      requestAnimationFrame(() => cover.classList.add('pk-hidup'));
    },
    open(stage, ev, guest) {
      return new Promise((done) => {
        // two red lacquer doors: a peony panel above, lattice below, brass rings, and a gold 囍 split on the seam
        const daun = (sisi) => `<i class="pk-daun pk-daun-${sisi}"><b class="pk-pintu-isi"><span class="pk-panel"><img src="${H}${sisi === 'ki' ? 'peony3' : 'peony2'}.webp" alt=""></span>`
          + `<span class="pk-kisi"></span><span class="pk-gelang"></span></b><b class="pk-belah">${XI}</b></i>`;
        const serpih = Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${90 + (i % 5) * 34}px;--w:${(i % 4) * 0.08}s"></i>`).join('')
          + ['a', 'b', 'c', 'd', 'a', 'b', 'c', 'd'].map((k, i) => `<img src="${H}kepala-${k}.webp" alt="" style="--a:${i * 45 + 20}deg;--d:${150 + (i % 3) * 40}px;--w:${0.1 + (i % 4) * 0.07}s">`).join('');
        stage.innerHTML = `<div class="pk-stage"><div class="pk-serpih" aria-hidden="true">${serpih}</div><div class="pk-sapa">${XI}<p class="pk-salam">Selamat datang,</p><p class="pk-tamu">${esc(guest || 'Bapak/Ibu/Saudara/i')}</p>${DOA}</div>`
          + `<div class="pk-gerbang" aria-hidden="true">${daun('ki')}${daun('ka')}</div><img class="pk-gerbang-kuau" src="${H}kuau.webp" alt="" aria-hidden="true"></div>`;
        const s = stage.firstElementChild;
        const c = document.querySelector('#cover'); if (c) c.style.visibility = 'hidden';
        let usai = false; const t = [];
        const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); s.classList.add('pk-3'); setTimeout(done, 700); };
        t.push(setTimeout(() => s.classList.add('pk-1'), 400));
        t.push(setTimeout(() => s.classList.add('pk-2'), 2200));
        t.push(setTimeout(selesai, 5200));
        s.addEventListener('click', selesai);
      });
    },
    decorate(main, ev) {
      // a gold line with 囍 under every heading
      main.querySelectorAll('.sec h2').forEach((h) => { if (!h.nextElementSibling?.classList.contains('pk-garis')) h.insertAdjacentHTML('afterend', '<p class="pk-garis" aria-hidden="true"><i></i><b>囍</b><i></i></p>'); });
      main.querySelector('.closing-names')?.insertAdjacentHTML('afterend', DOA);
      const io = 'IntersectionObserver' in window && new IntersectionObserver((l) => l.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('pk-tampak'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
      if (!document.querySelector('.pk-ronce')) document.body.insertAdjacentHTML('beforeend', RONCE);
      // corner flowers on every paper panel, different on each
      [...main.querySelectorAll('.sec')].filter((x) => !x.hidden && !x.matches('.hero,.quote,.countdown,.closing,.share,.pk-panggung')).forEach((x, i) => {
        if (!x.querySelector('.pk-sudut')) x.insertAdjacentHTML('afterbegin', sudut(i));
      });
      const hero = main.querySelector('.sec.hero');
      if (hero && !hero.querySelector('.pk-lampion-baris')) { hero.classList.add('pk-hero'); hero.insertAdjacentHTML('afterbegin', lampion(2)); }
      // the countdown becomes the tea ceremony
      const cd = main.querySelector('.sec.countdown');
      if (cd && !cd.querySelector('.pk-teh')) { cd.classList.add('pk-upacara'); cd.querySelector('h2')?.insertAdjacentHTML('beforebegin', TEH); }
      // lanterns hang over the quote and the closing
      main.querySelectorAll('.sec.quote,.sec.closing').forEach((x) => { if (!x.querySelector('.pk-lampion-baris')) x.insertAdjacentHTML('afterbegin', lampion(2)); });
      // panels are never plain: a faint Chinese painting or the old quarter at head and foot, a moon-gate lattice in the
      // middle, a lantern and the house as silhouettes at the foot (alternating sides)
      const LUKIS = ['kipas', 'pecinan'];
      const rumah = svgUrl(RUMAH), lamp = svgUrl(LAMPION), bulan = svgUrl(BULAN);
      [...main.querySelectorAll('.sec')].filter((x) => !x.hidden && !x.matches('.quote,.countdown,.closing,.share,.pk-panggung')).forEach((x, i) => {
        if (x.querySelector('.pk-lukis')) return;
        const [a, b] = i % 2 ? [lamp, rumah] : [rumah, lamp];
        x.insertAdjacentHTML('afterbegin', `<i class="hk-siluet pk-lukis" aria-hidden="true" style="--lukis:url(adegan/${LUKIS[i % 2]}.webp)"></i>`
          + `<i class="hk-siluet pk-tanda" aria-hidden="true" style='--m:${bulan}'></i>`
          + `<i class="hk-siluet pk-sl pk-sl-ki ${a === lamp ? 'pk-sl-lampion' : ''}" aria-hidden="true" style='--m:${a}'></i><i class="hk-siluet pk-sl pk-sl-ka ${b === lamp ? 'pk-sl-lampion' : ''}" aria-hidden="true" style='--m:${b}'></i>`);
      });
      // one full screen before the couple's photo: the old Chinese quarter behind the house, mandarin ducks in front, flowers
      if (!main.querySelector('.pk-panggung')) {
        const nama = (ev?.names || []).map(esc);
        main.insertAdjacentHTML('afterbegin', `<section class="sec ad-pembuka pk-panggung" aria-label="${nama.join(' dan ')}">
          <div class="pk-pg-latar" aria-hidden="true"></div>${lampion(4)}
          <div class="pk-pg-judul">${XI}<p class="pk-pg-label">${esc(ev?.label || 'Undangan Pernikahan')}</p>
            <h2 class="pk-pg-nama">${nama.map((n) => `<span>${n}</span>`).join('<i>&amp;</i>')}</h2>${DOA}</div>
          <div class="pk-pg-rumah" aria-hidden="true">${RUMAH}</div>
          <img class="pk-pg-bebek pk-pg-ki" src="${H}bebek.webp" alt="" aria-hidden="true" width="489" height="520">
          <img class="pk-pg-bebek pk-pg-ka" src="${H}bebek.webp" alt="" aria-hidden="true" width="489" height="520">
          ${terbang()}${kebun()}<p class="pk-pg-ajak" aria-hidden="true">Geser ke atas</p></section>`);
      }
      [...main.querySelectorAll('.sec')].filter((x) => !x.hidden && !x.matches('.pk-panggung,.hero,.closing,.share,.countdown,.quote')).forEach((x, i) => {
        if (i % 2 || x.querySelector('.pk-sela')) return;
        const k = (i / 2) % 2 ? 'kuau' : 'bebek';
        x.insertAdjacentHTML('beforeend', `<img class="pk-sela pk-sela-${(i / 2) % 2 ? 'ka' : 'ki'} pk-sela-${k}" src="${H}${k}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`);
      });
      const tutup = main.querySelector('.sec.closing');
      if (tutup && !tutup.querySelector('.pk-tutup-bebek')) tutup.insertAdjacentHTML('afterbegin', `<div class="pk-tutup-bebek" aria-hidden="true"><img src="${H}bebek.webp" alt=""><img src="${H}bebek.webp" alt=""></div>`);
      if (tutup && !tutup.querySelector('.pk-tutup-rumah')) tutup.insertAdjacentHTML('beforeend', `<div class="pk-tutup-rumah" aria-hidden="true">${RUMAH}</div>`);
      const uc = main.querySelector('.sec.wishes');
      if (uc && !uc.querySelector('.pk-naskah')) uc.insertAdjacentHTML('afterbegin', '<i class="hk-siluet pk-naskah" aria-hidden="true"></i>');
      main.querySelectorAll('.pk-teh,.pk-garis,.pk-sudut,.pk-sela,.pk-tutup-bebek').forEach((g) => (io ? io.observe(g) : g.classList.add('pk-tampak')));
    },
    async storyHias(x, { W, H: tinggi, muat, fase }) {
      if (fase !== 'latar') return;
      const g = await muat('../themes/peranakan/adegan/pecinan.webp');
      if (g) { x.globalAlpha = 0.2; x.drawImage(g, 0, 0, W, tinggi); x.globalAlpha = 1; }
    },
  };
})();
