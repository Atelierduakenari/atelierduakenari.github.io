// Pusaka Senja: an archival folio, tied with a fine cotton thread and sealed with oxblood wax. The seal IS the open button.
// Opening: the seal presses in, the thread parts, the folio cover swings open on its spine, and the first page greets the guest.
// Everything is drawn here (CSS + inline SVG); no outside artwork. Motion uses transform and opacity only.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tgl = (ev, o) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', ...o }).format(new Date(ev.date));
  const huruf = (ev) => ev.names.map((n) => ([...String(n).trim()][0] || '').toLocaleUpperCase('id'));
  // fine-line jasmine (melati): five petals and a short stem, drawn as one ink line
  const KELOPAK = 'M0 0C-4.5-7-3.6-15.5 0-19.5C3.6-15.5 4.5-7 0 0Z';
  const MELATI = `<svg class="ps-melati" viewBox="-24 -24 48 60" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round">
    ${[0, 72, 144, 216, 288].map((r) => `<path d="${KELOPAK}" transform="rotate(${r})"/>`).join('')}<circle r="2.2"/><path d="M0 6C-1 16-4 25-9 33"/><path d="M-4 21C-9 19-12 15-13 11"/></g></svg>`;
  const PEMBATAS = `<div class="ps-pembatas" aria-hidden="true"><i></i>${MELATI}<i></i></div>`;
  const folio = (ev, guest, buka) => `<div class="ps-folio${buka ? ' ps-buka' : ''}">
      <div class="ps-dalam"><p class="ps-sapa">Selamat datang,</p><p class="ps-sapa-nama">${esc(guest)}</p>${PEMBATAS}<p class="ps-sapa-kecil">Halaman berikutnya berisi kabar bahagia kami.</p></div>
      <div class="ps-sampul-depan"><div class="ps-bingkai">
        <p class="ps-label">${esc(ev.label || 'Undangan Pernikahan')}</p>
        <h2 class="ps-nama">${ev.names.map(esc).join('<span>&amp;</span>')}</h2>
        <p class="ps-tgl">${esc(tgl(ev, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p>
        ${MELATI}
      </div></div>
      <i class="ps-benang ps-benang-ki"></i><i class="ps-benang ps-benang-ka"></i>
    </div>`;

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
  const music = kotakMusik([[440,1],[523,1],[587,1],[659,2],[587,1],[523,1],[440,2],[392,1],[440,1],[523,2],[0,1],[659,1],[784,1],[659,1],[587,2],[523,1],[440,3],[0,2]], 0.42, 0.05);

  window.UNDANGAN_THEME = {
    music,
    fonts: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Manrope:wght@400;500;600&display=swap',
    openLabel: 'Buka undangan',
    // Keraton Jawa standard: panel kit (and a painted scene where the theme has no opener of its own)
    hias: { kertas: false, buket: '../hiasan/melati.webp', siluet: ['../themes/jawa/hiasan/gunungan.webp'] },
    layar: 'belah',
    pemutar: 'piringan',
    navBawah: true,
    bingkai: 'M0 1V.36C0 .16.22 0 .5 0S1 .16 1 .36V1Z', // tall arch
    cover(cover, ev) {
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      const btn = cover.querySelector('#open');
      const inner = cover.querySelector('.cover-inner');
      inner.insertAdjacentHTML('afterbegin', folio(ev, '', false));
      const f = inner.querySelector('.ps-folio');
      // the guest line stays the engine's own element (it carries ?kepada= / guest code), moved onto the folio
      const to = cover.querySelector('.cover-to'); if (to) f.querySelector('.ps-bingkai').append(to);
      // the wax seal: the real open button, with the couple's initials pressed into it
      btn.classList.add('ps-segel');
      btn.setAttribute('aria-label', 'Buka undangan');
      btn.innerHTML = `<span class="ps-segel-huruf" aria-hidden="true">${huruf(ev).map(esc).join('<i>&amp;</i>')}</span>`;
      f.append(btn);
      f.insertAdjacentHTML('afterend', '<p class="ps-ketuk" aria-hidden="true">Tekan segel untuk membuka</p>');
    },
    open(stage, ev, guest) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="ps-stage">${folio(ev, guest, true)}<span class="ps-segel ps-segel-tiruan" aria-hidden="true"><span class="ps-segel-huruf">${huruf(ev).map(esc).join('<i>&amp;</i>')}</span></span></div>`;
        const s = stage.firstElementChild;
        const asal = document.querySelector('#cover .ps-folio')?.getBoundingClientRect();
        const f = s.querySelector('.ps-folio');
        if (asal && asal.width) Object.assign(f.style, { position: 'absolute', left: `${asal.left}px`, top: `${asal.top}px`, width: `${asal.width}px`, height: `${asal.height}px`, margin: 0 });
        const segel = document.querySelector('#cover .ps-segel')?.getBoundingClientRect(), tiru = s.querySelector('.ps-segel-tiruan');
        if (segel && segel.width) Object.assign(tiru.style, { left: `${segel.left}px`, top: `${segel.top}px`, width: `${segel.width}px`, height: `${segel.height}px` });
        const c = document.querySelector('#cover'); if (c) c.style.visibility = 'hidden';
        let usai = false; const t = [];
        const selesai = () => { if (usai) return; usai = true; t.forEach(clearTimeout); s.classList.add('ps-4'); setTimeout(done, 650); };
        requestAnimationFrame(() => s.classList.add('ps-1'));               // seal presses in
        t.push(setTimeout(() => s.classList.add('ps-2'), 420));             // thread parts, seal lifts away
        t.push(setTimeout(() => s.classList.add('ps-3'), 1000));            // cover swings open on its spine
        t.push(setTimeout(selesai, 3300));
        s.addEventListener('click', selesai);
      });
    },
    decorate(main) {
      // a fine-line jasmine divider under every section heading, and a keepsake stamp on the closing
      main.querySelectorAll('.sec h2').forEach((h) => { if (!h.nextElementSibling?.classList.contains('ps-pembatas')) h.insertAdjacentHTML('afterend', PEMBATAS); });
      main.querySelector('.closing-names')?.insertAdjacentHTML('afterend', `<p class="ps-cap" aria-hidden="true">${MELATI}</p>`);
    },
    // Story image: paper grain and a gold double rule are drawn by the engine; add the jasmine at the foot.
    async storyHias(x, { W, H, fase }) {
      if (fase !== 'depan') return;
      const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(MELATI.replace('class="ps-melati"', 'xmlns="http://www.w3.org/2000/svg" width="96" height="120" style="color:#A67C52"').replace(/currentColor/g, '#A67C52'));
      await new Promise((r) => { img.onload = r; img.onerror = r; });
      if (img.width) x.drawImage(img, W / 2 - 48, H - 270, 96, 120);
    },
  };
})();
