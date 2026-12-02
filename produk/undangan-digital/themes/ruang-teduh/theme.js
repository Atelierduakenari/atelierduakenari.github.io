// Ruang Teduh: quiet modern architecture. The cover is two tall stone panels meeting at a thin brass seam; the names
// rise letter by letter. Opening: the panels slide apart like gallery doors and the room behind (the couple's photo) appears.
// Inside: generous white space, an asymmetric gallery, frosted cards over the venue photo. Motion: transform/opacity only.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tgl = (ev, o) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', ...o }).format(new Date(ev.date));
  const safe = (u) => (typeof u === 'string' && /^(https:\/\/|\.\.?\/)[^"'<>\s]+$/.test(u) ? u : '');
  // each letter in its own span so it can rise on its own beat (aria-hidden; the real name is in an sr-only copy)
  const huruf = (s, start = 0) => [...String(s)].map((ch, i) => `<span style="--i:${start + i}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
  const judul = (ev) => { let n = 0; return ev.names.map((nm, k) => { const h = `<span class="rt-baris">${huruf(nm, n)}</span>`; n += [...nm].length + 2; return h + (k < ev.names.length - 1 ? '<span class="rt-dan" aria-hidden="true">&amp;</span>' : ''); }).join(''); };
  const foto = (ev) => { const p = ev.tanpa_foto === true ? {} : (ev.photos || {}); const f = p.cover || p.hero; return f ? { src: safe(f.src), pos: f.pos || '50% 40%' } : null; };
  const pintu = (ev) => `<div class="rt-pintu" aria-hidden="true"><i class="rt-daun rt-daun-ki"></i><i class="rt-daun rt-daun-ka"></i><i class="rt-sambung"></i></div>`;

  // Original music-box loop (WebAudio, no file, no royalty question). notes = [freq Hz or 0, beats]; soft sine + faint octave.
  const kotakMusik = (notes, beat, vol) => { let ctx, loop; const tone = (f, t, d) => { [[1, vol], [2, vol * 0.18]].forEach(([m, v]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d + 0.05); }); };
    const len = notes.reduce((a, [, b]) => a + b, 0) * beat;
    return { start() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
        const play = () => { let t = ctx.currentTime + 0.06; notes.forEach(([f, b]) => { if (f) tone(f, t, Math.min(2.4, b * beat * 2.2)); t += b * beat; }); };
        play(); clearInterval(loop); loop = setInterval(play, len * 1000); },
      stop() { clearInterval(loop); ctx && ctx.suspend(); } };
  };
  const music = kotakMusik([[262,1],[330,1],[392,1],[494,2],[392,1],[330,1],[220,1],[262,1],[330,1],[440,2],[330,1],[0,1],[175,1],[220,1],[262,1],[330,2],[392,1],[349,1],[330,3],[0,2]], 0.36, 0.045);

  window.UNDANGAN_THEME = {
    music,
    fonts: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600&display=swap',
    openLabel: 'Masuk',
    // Keraton Jawa standard: panel kit (and a painted scene where the theme has no opener of its own)
    hias: { kertas: false, buket: '../hiasan/melati.webp', siluet: [] },
    layar: 'belah',
    pemutar: 'piringan',
    navBawah: true,
    bingkai: 'M0 0H1V1H0Z', // clean rectangle; the theme draws its own offset hairline
    cover(cover, ev) {
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      cover.insertAdjacentHTML('afterbegin', pintu(ev));
      const names = cover.querySelector('.cover-names');
      if (names) { names.innerHTML = `<span class="rt-sr">${ev.names.map(esc).join(' & ')}</span><span aria-hidden="true">${judul(ev)}</span>`; }
      const kicker = cover.querySelector('.cover-kicker'); if (kicker) kicker.hidden = false;
      names?.insertAdjacentHTML('afterend', `<p class="rt-tgl">${esc(tgl(ev, { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, ' . '))}${ev.city ? `<span>${esc(ev.city)}</span>` : ''}</p>`);
      requestAnimationFrame(() => cover.classList.add('rt-hidup'));
    },
    open(stage, ev, guest) {
      return new Promise((done) => {
        const f = foto(ev);
        stage.innerHTML = `<div class="rt-stage">${f && f.src ? `<img class="rt-ruang" src="${esc(f.src)}" alt="" style="object-position:${esc(f.pos)}">` : '<i class="rt-ruang rt-ruang-polos"></i>'}
          <p class="rt-salam"><span>Selamat datang</span>${esc(guest)}</p>${pintu(ev)}</div>`;
        const s = stage.firstElementChild;
        const c = document.querySelector('#cover'); if (c) c.style.visibility = 'hidden';
        let usai = false; const t = [];
        const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); s.classList.add('rt-3'); setTimeout(done, 600); };
        requestAnimationFrame(() => s.classList.add('rt-1'));          // seam glows, doors part
        t.push(setTimeout(() => s.classList.add('rt-2'), 900));        // greeting settles on the room
        t.push(setTimeout(selesai, 2900));
        s.addEventListener('click', selesai);
      });
    },
    decorate(main, ev) {
      // index numbers on section headings (01, 02 ...): a quiet editorial rhythm
      [...main.querySelectorAll('.sec:not(.hero)')].filter((s) => !s.hidden && s.querySelector('h2:not(.names)')).forEach((s, i) => {
        const h = s.querySelector('h2:not(.names)'); if (!h.querySelector('.rt-no')) h.insertAdjacentHTML('afterbegin', `<span class="rt-no" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>`);
      });
      // the venue photo sits behind the event cards so they read as frosted glass panes
      const p = ev.tanpa_foto === true ? {} : (ev.photos || {}), v = p.venue || p.countdown || p.closing;
      const sch = main.querySelector('.sec.schedule');
      if (sch && v && safe(v.src)) { sch.classList.add('rt-kaca'); sch.style.setProperty('--rt-latar', `url("${safe(v.src)}")`); }
    },
  };
})();
