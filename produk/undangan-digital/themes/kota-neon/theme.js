// Kota Neon: an original 1980s beach-city night (sunset, palms, neon, a car on the coast road), told like an open-world game:
// a title screen, a loading screen with the couple as poster art, a "new mission" banner, WANTED cards, a GPS map to the venue,
// wishes as phone messages, a car radio, and "mission passed" at the end. No logo, name, character, map or font of any real game.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- drawings (all self-drawn SVG) ----------
  const PALEM = `<svg viewBox="0 0 140 240" aria-hidden="true"><g fill="currentColor">
    <path d="M70 70c4 40 2 90-6 168h10c6-78 6-128 2-168z"/>
    <path d="M70 72C52 50 26 44 4 52c22-2 42 6 58 22z"/><path d="M70 72C60 44 40 26 16 22c18 10 34 28 46 54z"/>
    <path d="M72 70c8-26 28-42 54-44-20 10-36 26-46 48z"/><path d="M72 72c22-16 46-18 66-6-22-4-42 2-60 14z"/>
    <path d="M70 74c-26-4-48 8-62 30 18-14 38-22 60-22z"/><path d="M72 74c26-2 46 12 58 34-16-14-36-22-58-24z"/>
    <path d="M70 72c-2-24 6-46 22-62-10 20-14 40-12 62z"/><circle cx="66" cy="80" r="5"/><circle cx="76" cy="81" r="5"/></g></svg>`;
  // skyline: towers, one hotel with a sign, lit windows drawn in the second colour
  const KOTA = (() => {
    const t = [[0, 60, 26], [24, 38, 30], [52, 70, 22], [72, 22, 34], [104, 50, 26], [128, 30, 40], [166, 64, 20], [184, 12, 30], [212, 46, 28],
      [238, 28, 36], [272, 58, 24], [294, 34, 30], [322, 66, 22], [342, 20, 32], [372, 52, 28]];
    let w = '';
    t.forEach(([x, y, l], i) => { for (let yy = y + 8; yy < 116; yy += 10) for (let xx = x + 5; xx < x + l - 4; xx += 8) if ((xx * 7 + yy * 3 + i) % 5 < 2) w += `<rect x="${xx}" y="${yy}" width="3" height="4"/>`; });
    // repeated, never stretched: three copies side by side, the row is clipped by .kn-kota
    const satu = `<svg viewBox="0 0 400 120" aria-hidden="true"><g fill="currentColor">${t.map(([x, y, l]) => `<rect x="${x}" y="${y}" width="${l}" height="${120 - y}"/>`).join('')}
      <path d="M196 12V2h2v10z"/></g><g class="kn-jendela">${w}</g></svg>`;
    return satu.repeat(5);
  })();
  const FLAMINGO = `<svg viewBox="0 0 70 120" aria-hidden="true"><g fill="currentColor">
    <path d="M40 8c-7-3-14 1-14 8 0 8 9 12 10 20 1 7-6 12-10 18-6 2-12 8-12 16 0 10 10 16 22 16 9 0 16-4 20-10 2-4 6-6 10-8-6 0-10-2-14-4-4-8-12-10-18-8 4-6 9-12 8-22C41 26 33 22 33 16c0-3 3-5 6-4z"/>
    <path d="M40 8c5 1 8 4 9 8l-4 5c0-5-2-9-5-13z"/>
    <path d="M33 84h2.4v34H33z"/><path d="M38 84h2.4l-4 16 10 6-1.4 2-11-7z"/></g></svg>`;
  const MOBIL = `<svg viewBox="0 0 170 52" aria-hidden="true"><g fill="currentColor">
    <path d="M6 34c0-6 4-10 12-11l26-4 18-11c3-2 7-3 11-3h22c4 0 8 2 10 5l9 11 34 3c8 1 14 5 14 11v6H6z"/>
    <path d="M66 10l-10 9h18l2-9zM80 10l-2 9h28l-8-9z" fill-opacity=".35"/></g>
    <circle cx="40" cy="42" r="9" fill="#120922"/><circle cx="40" cy="42" r="4" fill="currentColor"/>
    <circle cx="132" cy="42" r="9" fill="#120922"/><circle cx="132" cy="42" r="4" fill="currentColor"/>
    <rect class="kn-lampu" x="160" y="30" width="8" height="4" rx="2"/><rect class="kn-rem" x="4" y="28" width="6" height="4" rx="1.5"/></svg>`;
  const BINTANG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.6l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.7l-6.4 3.5L7 14.1l-5.3-5 7.2-.9z"/></svg>';
  const HATI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 21s-8-5.2-8-11.3C4 6.6 6.3 4.5 9 4.5c1.4 0 2.4.6 3 1.5.6-.9 1.6-1.5 3-1.5 2.7 0 5 2.1 5 5.2C20 15.8 12 21 12 21z"/></svg>';
  const bintang5 = (n = 5) => `<span class="kn-bintang" aria-hidden="true">${Array.from({ length: n }, () => BINTANG).join('')}</span>`;
  // GPS map: blocks of a made-up grid city, the coast, a dashed route from the player's blip to the venue pin
  const PETA = `<svg class="kn-peta" viewBox="0 0 320 150" aria-hidden="true">
    <rect width="320" height="150" fill="#1B0E33"/><path d="M0 120c40-6 70 6 110 0s80-20 120-14 60 12 90 6V150H0z" fill="#123B52"/>
    <g fill="#2A1850">${[[12, 10, 46, 30], [66, 10, 40, 30], [114, 10, 58, 30], [180, 10, 40, 30], [228, 10, 80, 30], [12, 48, 30, 40], [50, 48, 56, 40], [114, 48, 34, 40], [156, 48, 64, 40], [228, 48, 36, 40], [272, 48, 36, 40]]
      .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join('')}</g>
    <path class="kn-rute" d="M34 104 H110 V44 H224 V22" fill="none" stroke="#FF4FA3" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 9"/>
    <g class="kn-blip"><circle cx="34" cy="104" r="12" fill="#3EF0D9" fill-opacity=".25"/><path d="M34 96l7 14-7-4-7 4z" fill="#3EF0D9"/></g>
    <g class="kn-pin"><circle cx="224" cy="22" r="14" fill="#FFB347" fill-opacity=".25"/><circle cx="224" cy="22" r="7" fill="#FFB347"/><circle cx="224" cy="22" r="2.6" fill="#1B0E33"/></g></svg>`;
  const RADIO = '<span class="kn-radio" aria-hidden="true"><b>KN</b><i></i><i></i><i></i><i></i></span>';

  // ---------- synthwave, WebAudio, no file ----------
  // A minor: Am F C G, a bass arpeggio, a soft pad, kick and snare. Volume stays low; it stops when the tab is hidden (engine).
  const SYNTH = (() => {
    let ctx, loop, master;
    const hz = (n) => 440 * 2 ** ((n - 69) / 12);
    const CHORD = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
    const tone = (type, f, t, len, v, cut) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = type; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = cut;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(lp).connect(g).connect(master); o.start(t); o.stop(t + len + 0.05);
    };
    const kick = (t) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.18);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g).connect(master); o.start(t); o.stop(t + 0.32); };
    let derau;
    const snare = (t) => { if (!derau) { derau = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate); const d = derau.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      const s = ctx.createBufferSource(), g = ctx.createGain(), hp = ctx.createBiquadFilter(); s.buffer = derau; hp.type = 'highpass'; hp.frequency.value = 1500;
      g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); s.connect(hp).connect(g).connect(master); s.start(t); s.stop(t + 0.22); };
    const beat = 0.6, bar = beat * 4;
    const play = () => {
      const t0 = ctx.currentTime + 0.06;
      CHORD.forEach((c, b) => {
        const tb = t0 + b * bar;
        c.forEach((n) => tone('triangle', hz(n), tb, bar * 0.95, 0.05, 1400)); // pad
        for (let s = 0; s < 16; s++) tone('sawtooth', hz(c[0] - 24 + (s % 4 === 2 ? 12 : 0)), tb + s * beat / 4, 0.14, 0.09, 700); // bass
        [0, 2].forEach((k) => kick(tb + k * beat)); [1, 3].forEach((k) => snare(tb + k * beat));
        [c[2] + 12, c[1] + 12, c[0] + 12, c[1] + 12].forEach((n, k) => tone('square', hz(n), tb + k * beat + beat / 2, 0.22, 0.025, 2400)); // lead blips
      });
    };
    return {
      start() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (!master) { master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination); }
        ctx.resume(); play(); clearInterval(loop); loop = setInterval(play, bar * 4 * 1000); },
      stop() { clearInterval(loop); ctx && ctx.suspend(); },
    };
  })();

  const TAG = { '#couple': 'Profil target', '.sec.countdown': 'Misi dimulai dalam', '.sec.schedule': 'Titik tujuan', '.sec.story': 'Riwayat',
    '.sec.gallery': 'Galeri', '.sec.guide': 'Petunjuk', '.sec.rsvp': 'Terima misi', '.sec.wishes': 'Pesan masuk', '#gift-sec': 'Hadiah', '.sec.closing': 'Misi selesai' };

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Bungee&family=Yellowtail&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Mulai misi',
    music: SYNTH,
    navBawah: true,
    bingkai: 'M.08 0H1V.92L.92 1H0V.08Z', // a HUD frame with two cut corners
    adegan: { partikel: 'bintang' },
    tabur: [{ svg: BINTANG }, { svg: HATI }, { svg: BINTANG }],

    cover(cover, ev) {
      cover.insertAdjacentHTML('afterbegin', `<div class="kn-senja" aria-hidden="true">
          <i class="kn-matahari"></i><div class="kn-kota">${KOTA}</div>
          <div class="kn-camar">${[0, 1, 2].map((i) => `<b style="--i:${i}"></b>`).join('')}</div>
          <div class="kn-laut"></div><div class="kn-jalan"><i class="kn-grid"></i></div>
          <div class="kn-mobil-lintas">${MOBIL}</div>
          <i class="kn-palem kn-palem-ki">${PALEM}</i><i class="kn-palem kn-palem-ka">${PALEM}</i><i class="kn-palem kn-palem-ki2">${PALEM}</i>
          <i class="kn-flamingo kn-fl-ki">${FLAMINGO}</i><i class="kn-flamingo kn-fl-ka">${FLAMINGO}</i></div>
        <div class="kn-hud" aria-hidden="true">${bintang5()}<span class="kn-radar"><i></i></span></div>`);
      const d = new Date(ev.date);
      if (!isNaN(d)) {
        const f = new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
        cover.querySelector('.cover-names')?.insertAdjacentHTML('afterend', `<p class="kn-tgl">${esc(f.replace(/\//g, '.'))}</p>`);
      }
      // the guest line reads like a message on the phone in the game
      cover.querySelector('.cover-to')?.classList.add('kn-notif');
      const m = document.getElementById('music'); if (m) m.innerHTML = RADIO;
    },

    // Loading screen: the couple's photo as three tilted poster panels, a bar that fills, a tip, then the "new mission" banner.
    open(stage, ev, tamu) {
      const p = ev.tanpa_foto === true ? {} : (ev.photos || {});
      const f = p.hero || p.cover || (ev.couple || [])[0]?.photo;
      const src = f && /^https:\/\/|^\.\.\//.test(String(f.src || '')) ? String(f.src) : '';
      const panel = (k) => `<figure class="kn-panel kn-panel-${k}">${src ? `<img src="${esc(src)}" alt="">` : `<span class="kn-inisial">${esc(ev.names.map((n) => [...String(n)][0] || '').join('&'))}</span>`}</figure>`;
      const tips = ['Tunjukkan kode QR undangan di meja penerima tamu.', 'Konfirmasi kehadiran supaya kursi Anda disiapkan.', 'Ketuk layar di mana saja untuk menabur bintang.'];
      stage.innerHTML = `<div class="kn-muat"><div class="kn-seni">${panel('a')}${panel('b')}${panel('c')}</div>
        <p class="kn-tips"><b>Tips</b> ${esc(tips[Math.floor(Math.random() * tips.length)])}</p>
        <div class="kn-bar"><i></i></div><p class="kn-pemain">Pemain: ${esc(tamu || 'Tamu Undangan')}</p>
        <div class="kn-misi"><p class="kn-misi-label">Misi baru</p><p class="kn-misi-judul">${ev.names.map(esc).join(' &amp; ')}</p>
          <p class="kn-misi-isi">Hadir dan rayakan hari bahagia kami</p>${bintang5()}</div></div>`;
      const s = stage.firstElementChild;
      return new Promise((done) => {
        const t = [];
        let usai = false;
        const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); s.classList.add('kn-m3'); setTimeout(done, 600); };
        requestAnimationFrame(() => s.classList.add('kn-m1'));
        t.push(setTimeout(() => s.classList.add('kn-m2'), 2600));
        t.push(setTimeout(selesai, 5200));
        s.addEventListener('pointerdown', () => (s.classList.contains('kn-m2') ? selesai() : (s.classList.add('kn-m2'), t.push(setTimeout(selesai, 1800)))));
      });
    },

    decorate(main, ev) {
      // HUD tag above each heading
      Object.entries(TAG).forEach(([q, l]) => { const h = main.querySelector(`${q} h2`); if (h && !h.previousElementSibling?.classList.contains('kn-tag')) h.insertAdjacentHTML('beforebegin', `<p class="kn-tag" aria-hidden="true">${esc(l)}</p>`); });
      // hero: the sunset city behind the portrait
      const hero = main.querySelector('.sec.hero');
      if (hero && !hero.querySelector('.kn-latar')) hero.insertAdjacentHTML('afterbegin', `<div class="kn-latar kn-latar-hero" aria-hidden="true"><i class="kn-matahari"></i><div class="kn-kota">${KOTA}</div>
        <div class="kn-jalan"><i class="kn-grid"></i></div><i class="kn-palem kn-palem-ki">${PALEM}</i><i class="kn-palem kn-palem-ka">${PALEM}</i></div>`);
      // WANTED cards for the couple
      main.querySelectorAll('.mempelai').forEach((m) => {
        if (m.querySelector('.kn-dicari')) return;
        m.insertAdjacentHTML('afterbegin', '<p class="kn-dicari" aria-hidden="true">Dicari</p>');
        m.querySelector('.bingkai')?.insertAdjacentHTML('beforeend', '<i class="kn-ukur" aria-hidden="true"></i>');
        m.querySelector('h3')?.insertAdjacentHTML('afterend', `${bintang5()}<p class="kn-imbalan">Imbalan: doa restu Anda</p>`);
      });
      // GPS map on every venue card
      main.querySelectorAll('#sched .card').forEach((c) => { if (!c.querySelector('.kn-peta')) c.insertAdjacentHTML('afterbegin', PETA); });
      // panels never plain: the skyline or palms at the foot, a car or a pair of flamingos at every second joint
      const secs = [...main.querySelectorAll('.sec')].filter((x) => !x.hidden && !x.matches('.hero,.closing,.hub'));
      secs.forEach((x, i) => {
        if (x.querySelector('.kn-latar')) return;
        const kaki = i % 3 === 0 ? `<div class="kn-kota kn-kaki">${KOTA}</div>` : i % 3 === 1 ? `<i class="kn-palem kn-palem-tepi kn-pt-ki">${PALEM}</i><i class="kn-palem kn-palem-tepi kn-pt-ka">${PALEM}</i>`
          : `<i class="kn-palem kn-palem-tepi kn-pt-ka">${PALEM}</i><div class="kn-kota kn-kaki kn-kaki-sempit">${KOTA}</div>`;
        const sela = i % 2 ? '' : i % 4 === 0 ? `<div class="kn-sela kn-sela-mobil">${MOBIL}</div>` : `<div class="kn-sela kn-sela-fl"><i>${FLAMINGO}</i><i>${FLAMINGO}</i></div>`;
        x.insertAdjacentHTML('afterbegin', `<div class="kn-latar" aria-hidden="true">${kaki}${sela}</div>`);
      });
      // closing: MISSION PASSED, the car drives into the sunset, flamingos either side
      const tutup = main.querySelector('.sec.closing');
      if (tutup && !tutup.querySelector('.kn-latar')) {
        tutup.insertAdjacentHTML('afterbegin', `<div class="kn-latar kn-latar-tutup" aria-hidden="true"><i class="kn-matahari"></i><div class="kn-kota">${KOTA}</div>
          <div class="kn-jalan"><i class="kn-grid"></i></div><div class="kn-mobil-pulang">${MOBIL}</div>
          <i class="kn-flamingo kn-fl-ki">${FLAMINGO}</i><i class="kn-flamingo kn-fl-ka">${FLAMINGO}</i></div>`);
        tutup.querySelector('.closing-names')?.insertAdjacentHTML('afterend', `<p class="kn-respek" aria-hidden="true">+ Respek &nbsp;${bintang5()}</p>`);
      }
      // things that move start when they scroll into view, and stop when the motion button is used (.ad-diam)
      const io = 'IntersectionObserver' in window && !reduce && new IntersectionObserver((l) => l.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('kn-jalan-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
      main.querySelectorAll('.kn-sela,.kn-peta,.mempelai,.kn-latar-tutup').forEach((g) => (io ? io.observe(g) : g.classList.add('kn-jalan-in')));
    },

    // Story IG: the sunset sky with a striped sun and the grid road behind the portrait
    storyHias(x, { W, H, fase }) {
      if (fase !== 'latar') return;
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#140A26'); g.addColorStop(0.5, '#5B1760'); g.addColorStop(0.72, '#FF4FA3'); g.addColorStop(0.8, '#FFB347'); g.addColorStop(0.8, '#140A26');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.save(); x.globalAlpha = 0.5; x.fillStyle = '#FFB347'; x.beginPath(); x.arc(W / 2, H * 0.8, 380, Math.PI, 0); x.fill(); x.restore();
      x.fillStyle = '#140A26'; for (let i = 0; i < 7; i++) x.fillRect(0, H * 0.8 - 40 - i * 46, W, 6 + i);
      x.strokeStyle = 'rgba(62,240,217,.45)'; x.lineWidth = 3; x.beginPath();
      for (let i = -8; i <= 8; i++) { x.moveTo(W / 2 + i * 30, H * 0.8); x.lineTo(W / 2 + i * 260, H); }
      for (let k = 1; k < 8; k++) { const y = H * 0.8 + (H * 0.2) * (k / 8) ** 1.8; x.moveTo(0, y); x.lineTo(W, y); }
      x.stroke();
      x.fillStyle = 'rgba(20,10,38,.55)'; x.fillRect(0, 0, W, H);
    },
  };
})();
