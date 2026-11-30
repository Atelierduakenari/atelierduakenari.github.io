// Vinyl & Kaset: a record spins up, the tonearm drops onto it, the label carries the names.
// decorate() turns the schedule into a tracklist (Side A · 1, 2, ...).
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Gloock&family=Space+Mono:wght@400;700&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Putar piringan',
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="vn-stage"><div class="vn-deck">
          <div class="vn-record"><div class="vn-label"><b>${ev.names.map(esc).join(' &amp; ')}</b><small>Side A</small></div></div>
          <div class="vn-arm"><i></i></div></div></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('vn-play'), 900);
        setTimeout(done, 2800);
      });
    },
    decorate(main) {
      const h = main.querySelector('#h-sched');
      if (h) h.textContent = 'Tracklist';
      main.querySelectorAll('#sched .card').forEach((c, i) => c.insertAdjacentHTML('afterbegin', `<span class="vn-track">Side A · ${i + 1}</span>`));
    },
  };
})();
