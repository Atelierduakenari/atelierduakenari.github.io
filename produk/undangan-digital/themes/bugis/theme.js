// Bugis Makassar: two panels of lipa' sabbe silk (maroon/gold/green check) cover the screen and draw apart from the
// centre with a silk sheen, revealing the names.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Gilda+Display&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="bg-stage"><p class="bg-names">${ev.names.map(esc).join('<span>&amp;</span>')}</p>
          <div class="bg-panel bg-l lipa"></div><div class="bg-panel bg-r lipa"></div></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('bg-open'), 700);
        setTimeout(done, 2800);
      });
    },
    cover(cover) { cover.classList.add('lipa'); },
  };
})();
