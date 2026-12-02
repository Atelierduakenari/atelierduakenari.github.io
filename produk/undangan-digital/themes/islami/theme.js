// Islami Elegan: eight-point star tiles assemble one by one into a frame, then the names appear inside it.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Rub el hizb style star: two overlapping squares, a geometric motif with no figurative or sacred text.
  const STAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><rect x="8" y="8" width="24" height="24"/><rect x="8" y="8" width="24" height="24" transform="rotate(45 20 20)"/><circle cx="20" cy="20" r="5"/></g></svg>';
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    // Jawa-level scene and panel kit with our own ComfyUI painting (adegan/latar.webp)
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { ronce: '', buket: '../hiasan/melati.webp', siluet: [] },
    open(stage, ev) {
      return new Promise((done) => {
        const n = 7; // tiles per side
        const tiles = [];
        for (let i = 0; i < n; i++) tiles.push([i, 0]);
        for (let j = 1; j < n; j++) tiles.push([n - 1, j]);
        for (let i = n - 2; i >= 0; i--) tiles.push([i, n - 1]);
        for (let j = n - 2; j > 0; j--) tiles.push([0, j]);
        stage.innerHTML = `<div class="is-stage"><div class="is-frame" style="--n:${n}">${tiles.map(([x, y], k) =>
          `<span class="is-tile" style="grid-area:${y + 1}/${x + 1};animation-delay:${k * 55}ms">${STAR}</span>`).join('')}
          <div class="is-names" style="animation-delay:${tiles.length * 55 + 200}ms">${ev.names.map(esc).join('<span>&amp;</span>')}</div></div></div>`;
        setTimeout(done, tiles.length * 55 + 1900);
      });
    },
  };
})();
