// Peranakan: carved double doors swing open onto a Peranakan-tile floor and the names.
// 囍 (double happiness) appears on the doors only for weddings (label mentions nikah/pernikahan/wedding).
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Yeseva+One&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka pintu',
    // Jawa-level scene and panel kit with our own ComfyUI painting (adegan/latar.webp)
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { ronce: '', buket: '../hiasan/buket-peony.webp', siluet: [] },
    open(stage, ev) {
      return new Promise((done) => {
        const xi = /nikah|wedding/i.test(ev.label || '') ? '<b class="pk-xi">囍</b>' : '';
        const door = (side) => `<div class="pk-door pk-${side}"><i></i><i></i>${xi}</div>`;
        stage.innerHTML = `<div class="pk-stage ubin"><p class="pk-names">${ev.names.map(esc).join('<span>&amp;</span>')}</p>${door('l')}${door('r')}</div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('pk-open'), 700);
        setTimeout(done, 2800);
      });
    },
    cover(cover) { cover.classList.add('ubin'); },
  };
})();
