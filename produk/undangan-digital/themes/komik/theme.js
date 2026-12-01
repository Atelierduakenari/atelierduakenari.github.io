// Komik Pahlawan: "today the little one is the hero". The cover is a comic-book cover (masthead, issue number, price box);
// the opening is one comic page whose three panels slam in, ending in a BOOM! burst that fills the screen.
// All art is original (themes/komik/SUMBER-LUKISAN.md): no licensed characters, names, emblems or costume colours.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tgl = (ev, o) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', ...o }).format(new Date(ev.date));
  const ART = '../themes/komik/hiasan/';
  // ev.gambar_tema = { sampul, aksi, ledak }: the client's own pictures (uploaded by them) replace our art; ev.palet = 'hijau' for a green/purple book.
  const aman = (u) => (typeof u === 'string' && /^(https?:\/\/|\.\.?\/|\/)[^"'<>\s]+$/.test(u) ? u : '');
  const gb = (ev, k) => aman((ev.gambar_tema || {})[k]);
  const palet = (ev) => { if (ev.palet === 'hijau') document.body.classList.add('km-hijau'); };
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Bangers&family=Nunito:wght@400;600;800&display=swap',
    openLabel: 'Buka komiknya!',
    bingkai: 'M.05 0H1L.95 1H0Z', // a slanted comic panel (portraits here and in the booth/guest book), never an arch
    cover(cover, ev) {
      palet(ev);
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      cover.insertAdjacentHTML('afterbegin', `<img class="km-sampul" src="${gb(ev, 'sampul') || `${ART}sampul.webp`}" alt="" aria-hidden="true">`);
      const kicker = cover.querySelector('.cover-kicker'); if (kicker) kicker.hidden = false; // the issue title (event label) belongs on a comic cover
      cover.querySelector('.cover-inner').insertAdjacentHTML('afterbegin', `<div class="km-kepala" aria-hidden="true">
        <span class="km-edisi">Edisi spesial</span><span class="km-nomor">No. ${esc(tgl(ev, { day: 'numeric' }))}<small>${esc(tgl(ev, { month: 'short', year: 'numeric' }))}</small></span></div>`);
    },
    open(stage, ev, guest) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="km-halaman">
          <div class="km-panel km-p1"><img src="${gb(ev, 'aksi') || gb(ev, 'sampul') || `${ART}atap.webp`}" alt=""><p class="km-narasi">Suatu sore di kota kita...</p></div>
          <div class="km-panel km-p2"><p class="km-balon">Halo, ${esc(guest)}! Ada misi penting untukmu.</p></div>
          <div class="km-panel km-p3">${gb(ev, 'ledak') ? `<img class="km-p3-gambar" src="${gb(ev, 'ledak')}" alt="">` : ''}<div class="km-ledak"><b>BOOM!</b></div><p class="km-p3-nama">${ev.names.map(esc).join(' &amp; ')}</p></div>
          <p class="km-lewati">Ketuk untuk lanjut</p></div>`;
        const s = stage.firstElementChild;
        let usai = false;
        const selesai = () => { if (usai) return; usai = true; s.classList.add('km-meledak'); setTimeout(done, 520); };
        const t = [setTimeout(() => s.classList.add('km-1'), 60), setTimeout(() => s.classList.add('km-2'), 800),
          setTimeout(() => s.classList.add('km-3'), 1550), setTimeout(selesai, 3300)];
        s.addEventListener('click', () => { t.forEach(clearTimeout); s.classList.add('km-1', 'km-2', 'km-3'); selesai(); });
      });
    },
    decorate(main, ev) {
      palet(ev);
      // No client photo: the hero panel is the rooftop art. With a photo, the engine's frame gets the comic treatment in CSS.
      const foto = main.querySelector('#hero-foto');
      if (!foto || foto.hidden) main.querySelector('.sec.hero')?.insertAdjacentHTML('afterbegin', `<figure class="km-hero-panel"><img src="${gb(ev, 'aksi') || gb(ev, 'sampul') || `${ART}atap.webp`}" alt=""></figure>`);
      // ev.hero_stats = [{ label, nilai 1-10 }]: a "Hero Stats" card for the host, shown only when filled in.
      const stats = (Array.isArray(ev.hero_stats) ? ev.hero_stats : []).filter((x) => x && x.label).slice(0, 5);
      if (stats.length) main.querySelector('.sec.hero')?.insertAdjacentHTML('beforeend', `<div class="km-stats"><h3>Hero stats</h3>${stats.map((x) => {
        const n = Math.max(1, Math.min(10, parseInt(x.nilai, 10) || 5));
        return `<div class="km-stat"><span>${esc(x.label)}</span><i role="img" aria-label="${n} dari 10"><b style="--n:${n / 10}"></b></i></div>`;
      }).join('')}</div>`);
      const qr = main.querySelector('.qr-checkin h3');
      if (qr) qr.textContent = 'Kartu akses pahlawan';
    },
  };
})();
