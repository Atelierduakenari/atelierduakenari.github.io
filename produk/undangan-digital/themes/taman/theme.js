// Taman Mawar: a rose-garden wall frames a sage arched window holding a white line crest and the couple's initials.
// Opening: the arch window brightens and fades into a painted garden (fountain, peacocks, roses) where the names float in the
// misty sky and small swallows cross. All paintings are our own (hiasan/SUMBER.md); arch, button and birds are drawn in code.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = '../hiasan/';
  const huruf = (ev) => ev.names.map((n) => ([...String(n).trim()][0] || '').toLocaleUpperCase('id'));
  const tgl = (ev) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(ev.date)).replace(/\//g, ' . ');
  const AMPLOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" fill="currentColor" opacity=".9"/><path d="m3.5 9.8 8.5 5.4 8.5-5.4" fill="none" stroke="#fff" stroke-width="1.3"/></svg>';
  const WALET = '<svg viewBox="0 0 100 70"><path d="M68 33C66 18 50 6 24 1C36 11 42 21 46 34Z"/><path d="M68 37C66 52 50 64 24 69C36 59 42 49 46 36Z"/><path d="M79 35C79 31 75 29 71 29L48 31L20 21L35 35L20 49L48 39L71 41C75 41 79 39 79 35Z"/></svg>';
  const lambang = (ev) => `<div class="tm-lambang" aria-hidden="true"><img src="${H}lambang-garis.webp" alt=""><span>${huruf(ev).map(esc).join('<i>&amp;</i>')}</span></div>`;
  // Original music-box loop (WebAudio).
  let ctx, loop;
  const NADA = [[392, 1], [494, 1], [587, 1], [740, 2], [659, 1], [587, 1], [494, 2], [440, 1], [494, 1], [587, 2], [0, 1], [523, 1], [659, 1], [587, 1], [494, 2], [440, 1], [392, 3], [0, 2]];
  const music = { start() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); const beat = 0.4, len = NADA.reduce((a, [, b]) => a + b, 0) * beat;
      const play = () => { let t = ctx.currentTime + 0.06; NADA.forEach(([f, b]) => { if (f) [[1, 0.05], [2, 0.01]].forEach(([m, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(2.2, b * beat * 2.2)); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 2.4); }); t += b * beat; }); };
      play(); clearInterval(loop); loop = setInterval(play, len * 1000); }, stop() { clearInterval(loop); ctx && ctx.suspend(); } };

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500&display=swap',
    openLabel: 'Buka Undangan',
    layar: 'belah', navBawah: true, pemutar: 'piringan', music,
    bingkai: 'M0 1V.34C0 .15.22 0 .5 0S1 .15 1 .34V1Z',
    cover(cover, ev) {
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      cover.insertAdjacentHTML('afterbegin', `<img class="tm-dinding" src="${H}taman-dinding.webp" alt="" aria-hidden="true"><div class="tm-jendela" aria-hidden="true"></div>`);
      const inner = cover.querySelector('.cover-inner');
      inner.insertAdjacentHTML('afterbegin', lambang(ev));
      const k = cover.querySelector('.cover-kicker'); if (k) { k.hidden = false; }
      cover.querySelector('.cover-names')?.insertAdjacentHTML('afterend', `<p class="tm-tgl">${esc(tgl(ev))}</p>`);
      const btn = cover.querySelector('#open'); btn.innerHTML = `${AMPLOP}<span>${esc(btn.textContent)}</span>`;
      requestAnimationFrame(() => cover.classList.add('tm-hidup'));
    },
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="tm-stage"><img class="tm-taman" src="${H}taman-air.webp" alt="">
          <div class="tm-judul"><p>Pernikahan</p><h2>${ev.names.map(esc).join('<span>&amp;</span>')}</h2><p class="tm-judul-tgl">${esc(tgl(ev))}</p></div>
          ${[[-10, 30, 0, 12], [-14, 22, 0.6, 9], [110, 26, 0.3, 10]].map(([x, y, w, s]) => `<i class="tm-walet" style="--x:${x}vw;--y:${y}vh;--w:${w}s;--s:${s}px;--arah:${x > 50 ? -1 : 1}">${WALET}</i>`).join('')}</div>`;
        const s = stage.firstElementChild, c = document.querySelector('#cover');
        c?.classList.add('tm-buka');
        let usai = false; const t = [];
        const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); s.classList.add('tm-3'); setTimeout(done, 650); };
        t.push(setTimeout(() => { if (c) c.style.visibility = 'hidden'; s.classList.add('tm-1'); }, 650));
        t.push(setTimeout(() => s.classList.add('tm-2'), 1100));
        t.push(setTimeout(selesai, 3700));
        s.addEventListener('click', selesai);
      });
    },
    decorate(main) {
      const b = (cls) => `<img class="tm-mawar ${cls}" src="${H}buket-mawar.webp" alt="" aria-hidden="true" loading="lazy">`;
      main.querySelector('.sec.hero')?.insertAdjacentHTML('afterbegin', b('tm-ki'));
      main.querySelectorAll('.sec.couple, .sec.wishes, .sec.closing').forEach((s, i) => s.insertAdjacentHTML('afterbegin', b(i % 2 ? 'tm-ki' : 'tm-ka')));
      main.querySelector('.sec.closing')?.insertAdjacentHTML('beforeend', `<img class="tm-taman-tutup" src="${H}taman-air.webp" alt="" aria-hidden="true" loading="lazy">`);
    },
  };
})();
