// Keraton Jawa (unggulan). Gagasan: pagelaran wayang dimulai. Di sampul, gunungan berdiri di tengah diapit Rama dan Sinta
// (jejer pembuka pagelaran); saat undangan dibuka gunungan diangkat (bedhol kayon), wayang menepi, dan dunia di baliknya
// terbuka: pesta desa di kaki Gunung Arjuno (litografi Salm 1869), burung walet melintas.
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
    + [[3, 13, 0, 22, 'ma'], [91, 16, 4, 20, 'tb'], [8, 19, 9, 18, 'tb'], [86, 15, 12, 20, 'mk'], [5, 22, 6, 16, 'mk'], [1, 14, 2, 22, 'ta'], [89, 17, 7, 20, 'ma'], [10, 15, 11, 18, 'ta'], [93, 18, 3, 20, 'mk'], [84, 14, 9, 18, 'ta'], [0, 20, 14, 20, 'ma'], [2, 17, 1, 18, 'm1'], [92, 21, 8, 16, 'm2'], [7, 23, 15, 16, 'm1'], [88, 19, 5, 18, 'm2']].map(([x, t, w, u, g]) => `<i class="jw-daun jw-daun-${g}" style="--x:${x}vw;--t:${t}s;--w:${w}s;--u:${u}px"></i>`).join('')
    // kunang-kunang emas: [kiri vw, atas vh, durasi s, jeda s]
    + [[8, 30, 7, 0], [92, 22, 9, 2], [14, 62, 8, 4], [86, 70, 10, 1], [4, 84, 7, 5], [95, 48, 8, 3], [20, 12, 9, 6], [78, 90, 7, 2.5]].map(([x, y, t, w]) => `<i class="jw-kunang" style="left:${x}vw;top:${y}vh;--t:${t}s;--w:${w}s"></i>`).join('')
    + ['a', 'b', 'c', 'd', 'e', 'f'].map((k) => `<i class="jw-kupu jw-kupu-${k}">${KUPU}</i>`).join('')
    + JALUR.map(([x0, y0, x1, y1, t, w, b]) => `<i class="jw-walet" style="--x0:${x0}vw;--y0:${y0}vh;--x1:${x1}vw;--y1:${y1}vh;--t:${t}s;--w:${w}s;--b:${b};--arah:${x1 > x0 ? 1 : -1}">${WALET}</i>`).join('')
    + '</div>';
  // Aksara Jawa ha na ca ra ka, da ta sa wa la: hiasan saja (tanpa ejaan), seperti baris Lontara di Bugis.
  const AKSARA = `<p class="jw-aksara" aria-hidden="true">${['ꦲꦤꦕꦫꦏ', 'ꦢꦠꦱꦮꦭ'].join(' ')}</p>`;
  // Janur kuning: daun kelapa muda berlekuk, tanda ada hajatan di Jawa. Dua helai menyilang di belakang tumpeng.
  const JANUR = `<svg viewBox="0 0 30 130" aria-hidden="true"><path d="M15 128C13 96 11 58 15 4C19 58 17 96 15 128Z" fill="#E6C75A" stroke="#9C7A1E" stroke-width=".8"/>
      ${Array.from({ length: 9 }, (_, i) => { const y = 112 - i * 11; return `<path d="M15 ${y}L${4 + i * .4} ${y - 9}M15 ${y}L${26 - i * .4} ${y - 9}" stroke="#D2AE3C" stroke-width="2.2" stroke-linecap="round"/>`; }).join('')}
      <path d="M15 128V6" stroke="#9C7A1E" stroke-width=".7"/></svg>`;
  // Tumpeng: nasi kuning mengerucut di atas tampah beralas daun pisang, lauk melingkar (telur, cabai, kacang panjang).
  const TUMPENG = `<svg class="jw-tumpeng" viewBox="0 0 90 80" aria-hidden="true"><g stroke="#5A3A10" stroke-width=".9" stroke-linejoin="round">
      <ellipse cx="45" cy="66" rx="42" ry="10" fill="#B07A3A"/><ellipse cx="45" cy="64" rx="38" ry="8" fill="#4E8A3A"/>
      ${Array.from({ length: 12 }, (_, i) => `<path d="M${10 + i * 6} 63l3 -4l3 4" fill="#5E9C45"/>`).join('')}
      <path d="M45 6C40 6 22 46 20 60H70C68 46 50 6 45 6Z" fill="#F2C94C"/><path d="M45 6C43 6 39 16 35 28" fill="none" stroke="#F8DE86" stroke-width="2"/>
      <path d="M41 6H49L45 1Z" fill="#B23A2A"/></g>
      ${[[16, 61, '#FFFFFF', '#F2B33A'], [74, 61, '#FFFFFF', '#F2B33A']].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.4" fill="${a}" stroke="#5A3A10" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="1.8" fill="${b}"/>`).join('')}
      <path d="M24 66q4-3 8 0M58 66q4-3 8 0" stroke="#B23A2A" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M36 69h18" stroke="#3E7A2E" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  // Bunga pojok tiap panel: lukisan mawar antik (Redouté, domain publik) berganti tiap panel, plus satu bunga Jawa kecil.
  const ANTIK = ['antik-r01', 'antik-mawar-jambon', 'antik-r04', 'antik-r07', 'antik-mawar-putih', 'antik-r02', 'antik-r09', 'antik-r05'];
  const KECIL = ['kantil', 'cempaka', 'kenanga', 'melati-1'];
  // Joglo digambar sendiri dengan kode (vektor, tajam di HP mana pun), lengkap dengan tarub pengantin: janur kuning
  // melengkung di tangga, rumbai bleketepe di tepi atap, dua lampu gantung, dan tuwuhan (pisang raja) di kiri-kanan tangga.
  const genteng = (id, pts, y0, y1) => `<clipPath id="${id}"><polygon points="${pts}"/></clipPath><polygon points="${pts}" fill="url(#jg-gt)" stroke="#3B2414" stroke-width="1.2"/>`
    + `<g clip-path="url(#${id})" stroke="#5E2E17" stroke-width=".8" opacity=".55">${Array.from({ length: Math.ceil((y1 - y0) / 5) }, (_, i) => `<path d="M0 ${y0 + i * 5}H400"/>`).join('')}</g>`;
  const SAKA = [70, 118, 166, 234, 282, 330];
  const pisang = (x, f) => `<g class="jw-tuwuh" transform="translate(${x} 0) scale(${f} 1)"><path d="M0 236V178" stroke="#6E7A3A" stroke-width="5"/>`
    + [[-4, 182, -26, 160], [2, 186, 24, 158], [-2, 194, -30, 184], [3, 198, 28, 188]].map(([a, b, c, d]) => `<path d="M${a} ${b}Q${(a + c) / 2} ${d - 10} ${c} ${d}Q${(a + c) / 2 + 4} ${d + 4} ${a} ${b}Z" fill="#6F8F3E" stroke="#3E5320" stroke-width=".8"/>`).join('') + '</g>';
  const JOGLO = `<svg viewBox="0 0 400 280" aria-hidden="true"><defs>
      <linearGradient id="jg-gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B3653C"/><stop offset="1" stop-color="#7E3F22"/></linearGradient>
      <linearGradient id="jg-kayu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5A3218"/><stop offset=".5" stop-color="#7C4A26"/><stop offset="1" stop-color="#5A3218"/></linearGradient>
      <radialGradient id="jg-sinar"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".95"/><stop offset="1" stop-color="#FFD36B" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="200" cy="270" rx="196" ry="9" fill="#3B2414" opacity=".28"/>
    <rect x="96" y="150" width="208" height="86" fill="#4A2A14"/>
    <g stroke="#C99A45" stroke-width="1.2" fill="url(#jg-kayu)">${[108, 172, 236].map((x) => `<rect x="${x}" y="162" width="56" height="74"/><rect x="${x + 6}" y="168" width="44" height="22" fill="none"/><path d="M${x + 28} 196V236" fill="none"/>`).join('')}</g>
    <g fill="url(#jg-kayu)" stroke="#2E1A0C" stroke-width="1">${SAKA.map((x) => `<rect x="${x - 3.5}" y="148" width="7" height="88"/><path d="M${x - 7} 236H${x + 7}L${x + 5} 230H${x - 5}Z" fill="#9C8B6E"/>`).join('')}</g>
    ${genteng('jg-a', '18,160 382,160 352,132 48,132', 132, 160)}
    ${genteng('jg-b', '58,134 342,134 292,90 108,90', 90, 134)}
    ${genteng('jg-c', '110,92 290,92 234,28 166,28', 28, 92)}
    <path d="M18 160H382M58 134H342M110 92H290" stroke="#2E1A0C" stroke-width="2.2"/>
    <rect x="160" y="22" width="80" height="7" rx="2" fill="#5E2E17" stroke="#2E1A0C"/>
    <path d="M160 22C152 18 152 8 158 6C158 12 162 16 166 18ZM240 22C248 18 248 8 242 6C242 12 238 16 234 18Z" fill="#C99A45" stroke="#5A3A10" stroke-width=".8"/>
    <g fill="#E3C35A" stroke="#9C7A1E" stroke-width=".6">${Array.from({ length: 36 }, (_, i) => `<path d="M${20 + i * 10} 160l5 9l5-9Z"/>`).join('')}</g>
    <g class="jw-lampu">${[150, 250].map((x) => `<circle cx="${x}" cy="176" r="16" fill="url(#jg-sinar)" class="jw-sinar"/><path d="M${x} 160V168" stroke="#2E1A0C"/><path d="M${x - 5} 168H${x + 5}L${x + 3} 180H${x - 3}Z" fill="#F2CF7A" stroke="#5A3A10" stroke-width=".8"/>`).join('')}</g>
    <path d="M40 236H360V252H40Z" fill="#C4AE86" stroke="#5A4630"/><path d="M40 244H360" stroke="#9C8B6E" stroke-width=".8"/>
    <path d="M168 252H232V258H168ZM160 258H240V264H160ZM152 264H248V270H152Z" fill="#B59E78" stroke="#5A4630" stroke-width=".8"/>
    ${pisang(136, 1)}${pisang(264, -1)}
    ${[[150, 1], [250, -1]].map(([x, f]) => `<g class="jw-janur-l" style="transform-origin:${x}px 268px"><path d="M${x} 268C${x - f * 4} 220 ${x + f * 8} 180 ${x + f * 34} 168" fill="none" stroke="#E3C35A" stroke-width="4" stroke-linecap="round"/>`
      + Array.from({ length: 7 }, (_, i) => { const t = i / 6, px = x + f * 34 * t * t, py = 268 - 100 * t; return `<path d="M${px.toFixed(1)} ${py.toFixed(1)}l${-f * 7} ${8}M${px.toFixed(1)} ${py.toFixed(1)}l${f * 7} ${8}" stroke="#D2AE3C" stroke-width="2" stroke-linecap="round"/>`; }).join('') + '</g>').join('')}
  </svg>`;
  // Kembar mayang: sepasang rangkaian janur khas pengantin Jawa, ditancapkan di batang pisang di atas bokor kuningan.
  const KEMBAR = `<svg viewBox="0 0 60 150" aria-hidden="true">
      <path d="M14 150L18 132H42L46 150Z" fill="#C99A45" stroke="#6E4A14" stroke-width=".8"/><path d="M12 132H48L44 124H16Z" fill="#E3B95B" stroke="#6E4A14" stroke-width=".8"/>
      <rect x="25" y="70" width="10" height="56" rx="3" fill="#7E9A48" stroke="#3E5320" stroke-width=".8"/>
      <g class="jw-mayang" style="transform-origin:30px 74px">${Array.from({ length: 13 }, (_, i) => { const a = -78 + i * 13, r = a * Math.PI / 180, x = 30 + Math.sin(r) * 44, y = 74 - Math.cos(r) * 44;
        return `<path d="M30 74Q${(30 + x) / 2 + Math.cos(r) * 6} ${(74 + y) / 2} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${i % 2 ? '#E3C35A' : '#D2AE3C'}" stroke-width="3" stroke-linecap="round"/>`; }).join('')}
      ${[[30, 26, '#FFFFFF'], [18, 34, '#C2416B'], [42, 34, '#C2416B'], [10, 50, '#FFFFFF'], [50, 50, '#FFFFFF'], [30, 44, '#A8262F']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" stroke="#6E4A14" stroke-width=".5"/>`).join('')}
      <path d="M30 30l-7 -6l7 -14l7 14Z" fill="#E3C35A" stroke="#9C7A1E" stroke-width=".7"/></g></svg>`;
  // the joglo stands between two Javan green peafowl (Pavo muticus, native to Java) and a pair of kembar mayang, roses at its feet
  const PEKARANGAN = (svg) => `<img class="jw-jg-merak jw-jg-ki" src="../hiasan/antik-merak-hijau.webp" alt="" width="567" height="900">`
    + `<img class="jw-jg-merak jw-jg-ka" src="../hiasan/antik-merak-hijau.webp" alt="" width="567" height="900">${svg}`
    + `<i class="jw-kembar jw-kembar-ki">${KEMBAR}</i><i class="jw-kembar jw-kembar-ka">${KEMBAR}</i>`
    + `<span class="jw-jg-taman">${['merah', 'putih', 'jambon', 'ungu', 'putih', 'jambon', 'merah'].map((k, i) => `<img src="../hiasan/kepala-${k}.webp" alt="" style="--i:${i}">`).join('')}</span>`;
  // the cover gets the same drifting blooms, fireflies and butterflies as the inside, and two Redouté arrangements at its foot
  const SAMPUL = () => `<div class="jw-hias jw-hias-sampul" aria-hidden="true">${HIAS.slice(HIAS.indexOf('<i class="jw-daun'), HIAS.indexOf('<i class="jw-walet'))}</div>`
    + `<div class="jw-taman-s" aria-hidden="true">${kebun('../hiasan/')}</div>`;
  // Gerbang kitab: dua halaman Serat Jatipustaka (naskah beraksara Jawa, domain publik) menutup layar seperti kitab;
  // gunungan berdiri di lipatan tengah, sepasang merak hijau masuk dari bawah, lalu kitab terbuka dan pesta desa tampak.
  const KITAB = () => `<b class="jw-kitab"><i class="jw-hal jw-hal-ki"></i><i class="jw-hal jw-hal-ka"></i><i class="jw-kitab-gunungan"></i>`
    + `<img class="jw-km jw-km-ki" src="../hiasan/antik-merak-hijau.webp" alt="" width="567" height="900"><img class="jw-km jw-km-ka" src="../hiasan/antik-merak-hijau.webp" alt="" width="567" height="900"></b>`;
  const gerbang = (stage, ev, tamu) => new Promise((done) => {
    // behind the book: "Sugeng rawuh" and the guest's name, gold flakes and blooms burst out as the pages part
    const serpih = Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${90 + (i % 5) * 34}px;--w:${(i % 4) * 0.08}s"></i>`).join('')
      + ['melati-1', 'kantil', 'cempaka', 'telang-a', 'mawar-a', 'kenanga', 'melati-2', 'telang-b'].map((k, i) => `<img src="../themes/jawa/hiasan/${k}.webp" alt="" style="--a:${i * 45 + 20}deg;--d:${150 + (i % 3) * 40}px;--w:${0.1 + (i % 4) * 0.07}s">`).join('');
    const nama = String(tamu || 'Bapak/Ibu/Saudara/i').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    stage.innerHTML = `<div class="jw-gerbang" aria-hidden="true"><div class="jw-sapa"><i class="jw-gunungan"></i><p class="jw-rawuh">Sugeng rawuh,</p><p class="jw-tamu">${nama}</p>${AKSARA}</div>`
      + `<div class="jw-serpih">${serpih}</div><i class="jw-daun-pintu jw-dp-ki">${KITAB()}</i><i class="jw-daun-pintu jw-dp-ka">${KITAB()}</i></div>`;
    const g = stage.firstElementChild, t = [];
    let usai = false;
    const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); g.classList.add('jw-g2'); document.getElementById('cover')?.classList.add('ad-pudar');
      setTimeout(() => g.classList.add('jw-g3'), 2400); setTimeout(done, 3100); };
    t.push(setTimeout(() => g.classList.add('jw-g1'), 300));
    t.push(setTimeout(selesai, 2900));
    g.addEventListener('click', selesai);
  });
  // Kebun bunga lukisan antik (Redouté dan Blanco, domain publik): hamparan rapat di depan rumah sampai menutup kakinya,
  // dan rumpun di kedua tepi layar sampai kira-kira setengah tinggi layar. [nama, kiri %, bawah %, lebar %, putar deg]
  const KEBUN_DEPAN = [['antik-r04', -6, -4, 26, -8], ['kepala-merah', 12, 6, 15, 0], ['antik-mawar-jambon', 18, -6, 24, 6], ['antik-r09', 34, -3, 22, -4],
    ['kepala-putih', 46, 7, 14, 0], ['antik-peony-ungu', 52, -6, 25, 5], ['antik-r02', 66, -2, 22, -6], ['kepala-jambon', 80, 6, 15, 0], ['antik-r07', 82, -5, 26, 8],
    ['kepala-ungu', 2, 9, 13, 0], ['antik-r05', 26, 4, 18, 10], ['antik-r01', 58, 5, 18, -10], ['kepala-merah', 90, 10, 12, 0]];
  const KEBUN_TEPI = [['antik-r09', -12, 3, 24, 6], ['kepala-merah', -2, 11, 14, 0], ['antik-mawar-jambon', -11, 15, 23, 10], ['kepala-ungu', -3, 21, 13, 0], ['antik-r06', -12, 24, 24, 12], ['kepala-jambon', -4, 34, 14, 0], ['antik-r03', -10, 38, 21, 18], ['kepala-putih', -3, 46, 12, 0], ['antik-r08', -9, 49, 19, 24],
    ['antik-mawar-putih', -14, 50, 18, 30]];
  const kebun = (H, ekstra = []) => {
    const img = ([n, x, y, w, r], i, sisi) => `<img src="${H}${n}.webp" alt="" style="left:${x}%;bottom:${y}%;width:${w}%;--r:${r}deg;--d:${(i * 0.07 + (sisi ? 0.3 : 0)).toFixed(2)}s${sisi === 'ka' ? ';--s:-1' : ''}">`;
    const depan = KEBUN_DEPAN.map((k, i) => img(ekstra.length && i % 4 === 3 ? [ekstra[i % ekstra.length], k[1], k[2] + 4, 14, 0] : k, i));
    const ki = KEBUN_TEPI.map((k, i) => img(k, i, 'ki'));
    const ka = KEBUN_TEPI.map(([n, x, y, w, r], i) => img([n, 100 - x - w, y, w, -r], i, 'ka'));
    return `<div class="kebun" aria-hidden="true">${ki.join('')}${ka.join('')}${depan.join('')}</div>`;
  };
  // Gamelan-like loop: saron and bonang tones on a slendro-like scale (metal bars: fundamental plus inharmonic partials),
  // a gong every phrase. WebAudio, no file.
  const gamelan = (notes, beat, vol) => { let ctx, loop; const bilah = (f, t, v, panjang) => { [[1, v], [2.76, v * 0.35], [5.4, v * 0.12]].forEach(([m, g0]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(g0, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + panjang / m ** 0.3);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + panjang + 0.1); }); };
    const len = notes.reduce((a, [, b]) => a + b, 0) * beat;
    return { start() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
        const play = () => { let t = ctx.currentTime + 0.06; bilah(74, t, vol * 1.6, 4.5); notes.forEach(([f, b]) => { if (f) bilah(f, t, vol, 1.8); t += b * beat; }); };
        play(); clearInterval(loop); loop = setInterval(play, len * 1000); },
      stop() { clearInterval(loop); ctx && ctx.suspend(); } };
  };
  // slendro-like 1 2 3 5 6 (approx. 268 307 352 405 466 Hz), a slow balungan with a bonang answer
  const music = gamelan([[352, 1], [307, 1], [352, 1], [405, 1], [466, 1], [405, 1], [352, 2], [268, 1], [307, 1], [352, 1], [307, 1], [268, 2], [0, 1],
    [405, 1], [466, 1], [536, 1], [466, 1], [405, 1], [352, 1], [307, 2], [352, 1], [405, 1], [352, 1], [307, 1], [268, 3], [0, 1]], 0.42, 0.07);
  window.UNDANGAN_THEME = {
    music,
    pemutar: 'piringan',
    navBawah: true,
    fonts: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Vidaloka&family=Poppins:wght@400;500;600&family=Noto+Sans+Javanese&display=swap',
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
    adegan: { pembuka: 'lapis', tutup: 900, gerbang, gerak: true, lambang: '<i class="jw-gunungan"></i>', lapisan: ['latar', 'acara', 'penutup', 'bawah'] },
    // Sampul mode adegan: ukiran emas di keempat pojok + mahkota, lalu jejer wayang di bawah nama.
    layar: 'belah', // laptop: pinned couple photo on the left, invitation scrolls on the right (audit 4 Des #5)
    sampulKlien: true, // gambar_tema.sampul (sampul Canva khusus pasangan) menggantikan sampul ini; lihat engine sampulKlien()
    cover(cover) {
      if (!document.body.classList.contains('ad-aktif')) return;
      cover.insertAdjacentHTML('afterbegin', UKIR);
      if (!cover.querySelector('.jw-taman-s')) cover.insertAdjacentHTML('beforeend', SAMPUL());
      cover.querySelector('.cover-names')?.insertAdjacentHTML('afterend', JEJER);
      // the joglo behind the gunungan, centred on it so the scene stays symmetric (audit 4 Des #1)
      cover.querySelector('.jw-jejer')?.insertAdjacentHTML('afterbegin', `<i class="jw-joglo-sampul" style='--m:url("data:image/svg+xml,${encodeURIComponent(JOGLO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")'></i>`);
      // Sinta's figure is wider than Rama's, so the gunungan sits left of the middle: shift the row until the gunungan is centred, joglo on it
      const tengah = () => { const r = cover.querySelector('.jw-jejer'), g = r?.querySelector('.jw-gunungan'), j = r?.querySelector('.jw-joglo-sampul'); if (!g || !j) return; const c = g.offsetLeft + g.offsetWidth / 2; j.style.left = `${c}px`; r.style.transform = `translateX(${Math.round(r.clientWidth / 2 - c)}px)`; }; // transform, not translate: Chromium 101 WebViews
      requestAnimationFrame(tengah); addEventListener('resize', tengah, { passive: true });
      // baris aksara Jawa di bawah tanggal (engine/adegan.js menambah tanggal setelah nama)
      requestAnimationFrame(() => { if (!cover.querySelector('.jw-aksara')) (cover.querySelector('.ad-tanggal') || cover.querySelector('.cover-names'))?.insertAdjacentHTML('afterend', AKSARA); });
    },
    // Panel pertama setelah adegan: foto pasangan dan ayat dalam satu panel (nama sudah tampil di judul adegan).
    // Hiasan tetap (ronce melati di pojok atas, kantil di pojok bawah, walet melintas) menemani seluruh undangan.
    decorate(main) {
      if (!document.body.classList.contains('ad-lapis')) return;
      if (!document.querySelector('.jw-hias:not(.jw-hias-sampul)')) document.body.insertAdjacentHTML('beforeend', HIAS);
      // joglo bertarub berdiri di depan lukisan pesta desa (adegan dibuat engine sesudah decorate ini, jadi tunggu satu putaran)
      setTimeout(() => { const sc = main.querySelector('.ad-buka-scene'); if (sc && !sc.querySelector('.jw-joglo')) (sc.querySelector('.ad-buka-bawah') || sc.lastElementChild).insertAdjacentHTML('beforebegin', `<div class="jw-joglo">${PEKARANGAN(JOGLO)}</div>` + kebun('../hiasan/', ['../themes/jawa/hiasan/melati-1', '../themes/jawa/hiasan/cempaka', '../themes/jawa/hiasan/kenanga', '../themes/jawa/hiasan/telang-a'].map((x) => x.replace('../hiasan/', '')))); });
      const hero = main.querySelector('.sec.hero'), q = main.querySelector('.sec.quote');
      const ayat = q && !q.hidden && q.querySelector('blockquote');
      if (hero && ayat) { hero.append(ayat); q.hidden = true; }
      // a faint gold silhouette at the foot of every panel, a different one each time (gunungan, Rama, Sinta)
      // tiap panel tidak boleh polos: lukisan antik samar di kepala dan kaki panel (berganti tiap panel), plus sepasang siluet
      // di kaki panel (wayang Rama-Sinta, gunungan, joglo buatan sendiri), juga berganti tiap panel
      const LUKIS = ['latar', 'penutup', 'kitab-ki', 'naskah', 'kitab-ka'];
      const PASANG = [['rama', 'sinta'], ['gunungan', 'joglo'], ['sinta', 'gunungan'], ['joglo', 'rama']];
      const joglo = `url("data:image/svg+xml,${encodeURIComponent(JOGLO.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
      [...main.querySelectorAll('.sec')].filter((s) => !s.hidden && !s.classList.contains('ad-pembuka')).forEach((s, i) => {
        if (s.querySelector('.jw-siluet')) return;
        const [ki, ka] = PASANG[i % PASANG.length];
        const sl = (n, sisi) => `<i class="jw-siluet jw-siluet-${n} jw-sl-${sisi}" aria-hidden="true"${n === 'joglo' ? ` style='--m:${joglo}'` : ''}></i>`;
        s.insertAdjacentHTML('afterbegin', `<i class="jw-siluet jw-lukis" aria-hidden="true" style="--lukis:url(adegan/${LUKIS[i % LUKIS.length]}.webp)"></i>${sl(ki, 'ki')}${sl(ka, 'ka')}<i class="jw-siluet jw-siluet-tengah" aria-hidden="true"></i>`);
      });
      // buket mawar, melati, dan telang di sambungan antarbagian, bergantian kiri-kanan; mekar saat terlihat
      const io = 'IntersectionObserver' in window && new IntersectionObserver((l) => l.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('jw-buka'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
      [...main.querySelectorAll('.sec')].filter((s) => !s.hidden).slice(1).forEach((s, i) => {
        const b = document.createElement('i'); b.className = `jw-buket jw-buket-${i % 2 ? 'ka' : 'ki'}`; b.setAttribute('aria-hidden', 'true');
        s.append(b); if (io) io.observe(b); else b.classList.add('jw-buka');
        // pojok bawah di sisi seberang buket: mawar antik berganti tiap panel dan satu bunga Jawa kecil
        if (!s.matches('.countdown,.ber-foto,.pita-gelap') && !s.querySelector('.jw-pojok')) {
          const sisi = i % 2 ? 'ki' : 'ka';
          s.insertAdjacentHTML('beforeend', `<img class="jw-pojok jw-pojok-${sisi}" src="../hiasan/${ANTIK[i % ANTIK.length]}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async"><img class="jw-pojok jw-pojok-kecil jw-pojok-${sisi}" src="../themes/jawa/hiasan/${KECIL[i % KECIL.length]}.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`);
          s.querySelectorAll('.jw-pojok').forEach((g) => (io ? io.observe(g) : g.classList.add('jw-buka')));
        }
      });
      // hitung mundur: tumpeng diapit dua helai janur kuning yang menyilang
      const cd = main.querySelector('.sec.countdown');
      if (cd && !cd.querySelector('.jw-hajat')) {
        cd.querySelector('h2')?.insertAdjacentHTML('beforebegin', `<div class="jw-hajat" aria-hidden="true"><i class="jw-janur jw-janur-ki">${JANUR}</i><i class="jw-janur jw-janur-ka">${JANUR}</i>${TUMPENG}</div>`);
        const h = cd.querySelector('.jw-hajat'); if (io) io.observe(h); else h.classList.add('jw-buka');
      }
      // naskah aksara Jawa kuno samar di belakang ucapan, dan baris aksara di bawah nama penutup
      const uc = main.querySelector('.sec.wishes');
      if (uc && !uc.querySelector('.jw-naskah')) uc.insertAdjacentHTML('afterbegin', '<i class="jw-naskah" aria-hidden="true"></i>');
      const nm = main.querySelector('.closing-names');
      if (nm && !main.querySelector('.closing .jw-aksara')) nm.insertAdjacentHTML('afterend', AKSARA);
      // a green peafowl walks in at every second panel joint, alternating sides (as the peacocks in Bugis)
      [...main.querySelectorAll('.sec')].filter((x) => !x.hidden && !x.matches('.ad-pembuka,.hero,.closing,.share,.countdown,.quote')).forEach((x, i) => {
        if (i % 2 || x.querySelector('.jw-sela')) return;
        x.insertAdjacentHTML('beforeend', `<img class="jw-sela jw-sela-${(i / 2) % 2 ? 'ka' : 'ki'}" src="../hiasan/antik-merak-hijau.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`);
      });
      // the closing: a pair of green peafowl facing the monogram, and the joglo with its tarub at the foot
      const tutup = main.querySelector('.sec.closing');
      if (tutup && !tutup.querySelector('.jw-tutup-merak')) tutup.insertAdjacentHTML('afterbegin', '<div class="jw-tutup-merak" aria-hidden="true"><img src="../hiasan/antik-merak-hijau.webp" alt=""><img src="../hiasan/antik-merak-hijau.webp" alt=""></div>');
      if (tutup && !tutup.querySelector('.jw-tutup-rumah')) tutup.insertAdjacentHTML('beforeend', `<div class="jw-tutup-rumah" aria-hidden="true">${JOGLO}</div>`);
      const pantau = 'IntersectionObserver' in window && new IntersectionObserver((l) => l.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('jw-buka'); pantau.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
      main.querySelectorAll('.jw-sela,.jw-tutup-merak').forEach((g) => (pantau ? pantau.observe(g) : g.classList.add('jw-buka')));
      // the scene title gets the aksara row under the date, like the Lontara and couplet rows
      setTimeout(() => { const tg = main.querySelector('.ad-pembuka .ad-tanggal, .ad-pembuka .ad-buka-judul > :last-child'); if (tg && !main.querySelector('.ad-pembuka .jw-aksara')) tg.insertAdjacentHTML('afterend', AKSARA); });
    },
  };
})();
