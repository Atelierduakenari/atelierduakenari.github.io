// Surat & Perangko: the cover is the front of an envelope (stamp + postmark dated for the event).
// Opening: the flap lifts, the letter slides up out of the envelope with the names on it.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const postDate = (ev) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(ev.date)).toUpperCase();
  const STAMP = `<span class="st-stamp" aria-hidden="true"><svg viewBox="0 0 60 72"><rect x="6" y="6" width="48" height="60" fill="#5E8C7A"/>
    <circle cx="30" cy="30" r="12" fill="#F2E3C6"/><path d="M14 58 C22 44 38 44 46 58" fill="#3E6B5A"/><path d="M24 30 c0 -6 12 -6 12 0 c0 5 -6 9 -6 9 s-6 -4 -6 -9z" fill="#B3402F"/></svg></span>`;
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=Courier+Prime:wght@400;700&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka amplop',
    // Keraton Jawa standard: panel kit (and a painted scene where the theme has no opener of its own)
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { buket: '../hiasan/buket-mawar.webp', siluet: [] },
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="st-stage"><div class="st-env">
          <div class="st-letter"><p class="st-dear">Untuk yang kami sayangi,</p><p class="st-names">${ev.names.map(esc).join(' &amp; ')}</p><p class="st-sign">${esc(postDate(ev))}</p></div>
          <div class="st-pocket"></div><div class="st-flap"></div></div></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('st-open'), 600);
        setTimeout(() => s.classList.add('st-pull'), 1300);
        setTimeout(done, 3000);
      });
    },
    cover(cover, ev) {
      const inner = cover.querySelector('.cover-inner');
      inner.insertAdjacentHTML('afterbegin', `${STAMP}<span class="st-postmark" aria-hidden="true"><b>${esc((ev.city || 'Samarinda').toUpperCase())}</b><i>${esc(postDate(ev))}</i></span>`);
    },
  };
})();
