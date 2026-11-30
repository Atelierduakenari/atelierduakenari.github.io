// Pesta & Sweet Seventeen: velvet stage curtains part, a disco ball drops and glints, the name lights up.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Righteous&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Mulai pestanya',
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="ps-stage"><div class="ps-ball"></div><p class="ps-name">${ev.names.map(esc).join(' &amp; ')}</p>
          <div class="ps-cur ps-l"></div><div class="ps-cur ps-r"></div></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('ps-open'), 500);
        setTimeout(done, 2900);
      });
    },
  };
})();
