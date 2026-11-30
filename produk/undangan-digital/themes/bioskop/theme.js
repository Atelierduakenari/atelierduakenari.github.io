// Tiket Bioskop: the cover is a torn ticket. Opening: the house lights dim, the screen glows "Now Showing" with the names.
// decorate() turns the schedule into showtimes (Studio 1, 2, ...).
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Limelight&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Masuk studio',
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="bk-stage"><div class="bk-screen"><small>Now Showing</small><b>${ev.names.map(esc).join(' &amp; ')}</b></div>
          <div class="bk-seats" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div class="bk-lights"></div></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('bk-dim'), 500);
        setTimeout(() => s.classList.add('bk-on'), 1300);
        setTimeout(done, 3000);
      });
    },
    decorate(main) {
      const h = main.querySelector('#h-sched');
      if (h) h.textContent = 'Jadwal tayang';
      main.querySelectorAll('#sched .card').forEach((c, i) => c.insertAdjacentHTML('afterbegin', `<span class="bk-studio">Studio ${i + 1}</span>`));
    },
  };
})();
