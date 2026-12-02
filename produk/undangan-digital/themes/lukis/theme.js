// Lukis Nusantara: the competitors' best-selling look (a painted traditional house as the cover, watercolour bouquets in the
// corners, a script name, a frosted guest card) rebuilt with our own paintings (ComfyUI, hiasan/SUMBER.md) and lighter code.
// ev.hiasan = { latar: 'banjar' | 'joglo', pojok: 'buket-mawar' | 'buket-peony' | 'melati' } picks the artwork.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const H = '../hiasan/';
  const LATAR = ['banjar', 'joglo', 'minang', 'bugis', 'dayak', 'sunda'], POJOK = ['buket-mawar', 'buket-peony', 'melati', 'ukir-emas'];
  const pilih = (ev) => { const h = ev.hiasan || {}; return { latar: LATAR.includes(h.latar) ? h.latar : 'banjar', pojok: POJOK.includes(h.pojok) ? h.pojok : 'buket-mawar' }; };
  const tgl = (ev) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ev.date));
  const bunga = (src, cls) => `<img class="lk-bunga ${cls}" src="${src}" alt="" aria-hidden="true" decoding="async">`;

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Pinyon+Script&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    layar: 'belah',
    navBawah: true,
    bingkai: 'M0 1V.34C0 .15.22 0 .5 0S1 .15 1 .34V1Z',
    cover(cover, ev) {
      const h = pilih(ev);
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      const pojok = h.pojok === 'ukir-emas'
        ? [1, 2, 3, 4].map((n) => `<img class="lk-ukir lk-ukir-${n}" src="${H}ukir-sudut.webp" alt="" aria-hidden="true">`).join('')
        : bunga(`${H}${h.pojok}.webp`, 'lk-ki-atas') + bunga(`${H}${h.pojok}.webp`, 'lk-ka-bawah');
      cover.insertAdjacentHTML('afterbegin', `<img class="lk-latar" src="${H}latar-${h.latar}.webp" alt="" aria-hidden="true">` + pojok);
      const kicker = cover.querySelector('.cover-kicker'); if (kicker) kicker.hidden = false;
      cover.querySelector('.cover-names')?.insertAdjacentHTML('afterend', `<p class="lk-tgl">${esc(tgl(ev))}</p>`);
      const gaya = String((ev.hiasan || {}).gaya || '').replace(/[^a-z]/g, ''); if (gaya) document.body.classList.add(`lk-gaya-${gaya}`);
      // Keraton Jawa panel kit with each adat's own silhouettes (our ComfyUI/Kats art); the coloured bands stay, so no paper panels
      const SIL = { bugis: ['siluet-pinisi', 'siluet-panggung'], dayak: ['siluet-enggang', 'siluet-perisai'], banjar: ['siluet-rumah-tinggi', 'siluet-sungai'], joglo: ['../themes/jawa/hiasan/gunungan', '../themes/jawa/hiasan/wayang-sinta'] };
      this.hias = { kertas: false, siluet: (SIL[gaya] || []).map((n) => (n.startsWith('..') ? `${n}.webp` : `${H}${n}.webp`)) };
      requestAnimationFrame(() => cover.classList.add('lk-hidup'));
    },
    open(stage, ev) {
      // the painting and the bouquets part like a curtain: bouquets drift out, the scene lifts and fades
      return new Promise((done) => {
        const c = document.querySelector('#cover');
        stage.innerHTML = '<div class="lk-tirai"></div>';
        c?.classList.add('lk-buka');
        setTimeout(done, 1100);
      });
    },
    decorate(main, ev) {
      const h = pilih(ev), src = `${H}${h.pojok === 'ukir-emas' ? 'buket-mawar' : h.pojok}.webp`;
      main.querySelector('.sec.hero')?.insertAdjacentHTML('afterbegin', bunga(src, 'lk-sec-ki'));
      main.querySelector('.sec.closing')?.insertAdjacentHTML('afterbegin', `<img class="lk-latar-tutup" src="${H}latar-${h.latar}.webp" alt="" aria-hidden="true" loading="lazy">` + bunga(src, 'lk-sec-ka'));
      main.querySelectorAll('.sec.couple, .sec.rsvp, .sec.gift').forEach((s, i) => s.insertAdjacentHTML('afterbegin', bunga(src, i % 2 ? 'lk-sec-ki lk-kecil' : 'lk-sec-ka lk-kecil')));
    },
  };
})();
