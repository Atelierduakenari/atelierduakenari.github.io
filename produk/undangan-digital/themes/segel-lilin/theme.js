// Segel Lilin: a cotton-paper envelope closed with a red wax seal. The seal IS the open button on the cover.
// Opening: the seal cracks in two, the flap lifts, and the guest pulls the card out by its silk ribbon
// (drag up, tap, or the ribbon button; it slides out by itself after a few seconds so nobody gets stuck).
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tgl = (ev) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ev.date));
  // envelope back: body, two side flaps, bottom flap, top flap (the seal sits on its tip)
  const AMPLOP = '<i class="sl-badan"></i><i class="sl-sisi sl-sisi-ki"></i><i class="sl-sisi sl-sisi-ka"></i><i class="sl-bawah"></i><i class="sl-tutup"></i>';
  const kartu = (ev) => `<div class="sl-kartu"><img class="sl-kartu-bunga" src="../themes/segel-lilin/hiasan/bunga-a.webp" alt="">
    <p class="sl-kartu-atas">${esc(ev.label || '')}</p><p class="sl-kartu-nama">${ev.names.map(esc).join('<span>&amp;</span>')}</p>
    <p class="sl-kartu-tgl">${esc(tgl(ev))}</p></div>`;

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Figtree:wght@400;500;600&display=swap',
    openLabel: 'Ketuk segel untuk membuka undangan',
    // Keraton Jawa standard: panel kit (and a painted scene where the theme has no opener of its own)
    hias: { buket: '../hiasan/buket-peony.webp', siluet: [] },
    cover(cover) {
      // The seal leads this cover: a client cover photo or the monogram badge would compete with it.
      cover.querySelector('.cover-foto')?.remove();
      cover.classList.remove('ber-foto', 'sampul-setengah', 'sampul-atas');
      const btn = cover.querySelector('#open');
      btn.insertAdjacentHTML('beforebegin', `<div class="sl-amplop" aria-hidden="true">${AMPLOP}</div>`);
      const amp = cover.querySelector('.sl-amplop');
      amp.append(btn);
      amp.insertAdjacentHTML('afterbegin', '<img class="sl-selip" src="../themes/segel-lilin/hiasan/bunga-b.webp" alt="">');
      amp.insertAdjacentHTML('afterend', '<p class="sl-ketuk" aria-hidden="true">Ketuk segelnya</p>');
    },
    open(stage, ev) {
      return new Promise((done) => {
        const asal = document.querySelector('#cover .sl-amplop')?.getBoundingClientRect();
        stage.innerHTML = `<div class="sl-stage"><div class="sl-amplop sl-buka">${AMPLOP}${kartu(ev)}
          <i class="sl-belah sl-belah-ki"></i><i class="sl-belah sl-belah-ka"></i></div>
          <button type="button" class="sl-pita">Tarik kartunya</button></div>`;
        const s = stage.firstElementChild, amp = s.querySelector('.sl-amplop'), k = s.querySelector('.sl-kartu'), pita = s.querySelector('.sl-pita');
        // start exactly where the cover's envelope was, so the cover seems to come alive
        if (asal && asal.width) Object.assign(amp.style, { position: 'absolute', left: `${asal.left}px`, top: `${asal.top}px`, width: `${asal.width}px`, margin: 0 });
        let selesai = false, tarik = null;
        const keluar = () => {
          if (selesai) return; selesai = true; clearTimeout(nanti);
          k.style.transform = ''; s.classList.add('sl-keluar'); pita.hidden = true;
          const c = document.querySelector('#cover'); if (c) c.style.visibility = 'hidden'; // no ghost of the cover while the card fades
          setTimeout(done, 1050);
        };
        requestAnimationFrame(() => s.classList.add('sl-retak'));
        setTimeout(() => s.classList.add('sl-terbuka'), 700);
        setTimeout(() => { s.classList.add('sl-intip'); pita.focus({ preventScroll: true }); }, 1500);
        const nanti = setTimeout(keluar, 6500);
        pita.onclick = keluar;
        amp.addEventListener('pointerdown', (e) => { if (!s.classList.contains('sl-intip')) return; tarik = { y: e.clientY, t: Date.now() }; amp.setPointerCapture(e.pointerId); k.style.transition = 'none'; });
        amp.addEventListener('pointermove', (e) => { if (tarik) k.style.transform = `translateY(calc(-34% + ${Math.min(0, e.clientY - tarik.y)}px))`; });
        const lepas = (e) => {
          if (!tarik) return;
          const dy = tarik.y - e.clientY, tap = dy < 8 && Date.now() - tarik.t < 400; tarik = null; k.style.transition = '';
          dy > k.offsetHeight * 0.2 || tap ? keluar() : (k.style.transform = '');
        };
        amp.addEventListener('pointerup', lepas); amp.addEventListener('pointercancel', lepas);
      });
    },
    decorate(main) {
      // pressed flowers framing the names, and a small seal closing the letter
      const hero = main.querySelector('.sec.hero');
      hero?.insertAdjacentHTML('afterbegin', '<img class="sl-tekan sl-tekan-ki" src="../themes/segel-lilin/hiasan/bunga-a.webp" alt="" aria-hidden="true"><img class="sl-tekan sl-tekan-ka" src="../themes/segel-lilin/hiasan/bunga-b.webp" alt="" aria-hidden="true">');
      main.querySelector('.closing-names')?.insertAdjacentHTML('afterend', '<img class="sl-segel-kecil" src="../themes/segel-lilin/hiasan/segel.webp" alt="" aria-hidden="true">');
      main.querySelector('.sec.closing')?.insertAdjacentHTML('afterbegin', '<img class="sl-tekan sl-tekan-tutup" src="../themes/segel-lilin/hiasan/bunga-b.webp" alt="" aria-hidden="true">');
    },
  };
})();
