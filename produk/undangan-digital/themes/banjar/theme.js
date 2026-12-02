// Banjar Sasirangan: a tied bundle of cloth sits in the centre; the ties loosen and the cloth unfurls into the full
// sasirangan pattern (gigi haruan zigzag + jumputan dots) behind the names.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Prata&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    // Jawa-level scene: our own ComfyUI painting (hiasan/SUMBER.md) as the layered cover and opening scene
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { ronce: '../themes/jawa/hiasan/ronce-kiri.webp', buket: '../hiasan/buket-mawar.webp', siluet: ['../hiasan/siluet-rumah-tinggi.webp', '../hiasan/siluet-sungai.webp'] },
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="bj-stage"><div class="bj-cloth sasirangan"></div><div class="bj-ties"><i></i><i></i><i></i></div>
          <p class="bj-names">${ev.names.map(esc).join(' &amp; ')}</p></div>`;
        const s = stage.firstElementChild;
        setTimeout(() => s.classList.add('bj-open'), 900);
        setTimeout(done, 2900);
      });
    },
    cover(cover) { cover.classList.add('sasirangan'); },
  };
})();
