// Taman Cat Air: watercolour blooms open in the corners, then the names fade in on wet paper.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // One bloom: soft overlapping petals with blur, so it reads as paint rather than vector.
  const bloom = (c1, c2) => `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><filter id="ca-w"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
    <g filter="url(#ca-w)" opacity=".85">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="60" cy="36" rx="17" ry="26" fill="${c1}" opacity=".55" transform="rotate(${a} 60 60)"/>`).join('')}
    <circle cx="60" cy="60" r="12" fill="${c2}" opacity=".8"/></g>
    <g fill="#8FA88A" opacity=".6" filter="url(#ca-w)"><ellipse cx="22" cy="92" rx="18" ry="7" transform="rotate(-30 22 92)"/><ellipse cx="100" cy="98" rx="16" ry="6" transform="rotate(25 100 98)"/></g></svg>`;
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Italiana&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka undangan',
    // Jawa-level scene and panel kit with our own ComfyUI painting (adegan/latar.webp)
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { ronce: '../themes/jawa/hiasan/ronce-kiri.webp', buket: '../hiasan/buket-mawar.webp', siluet: [] },
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="ca-stage">
          <i class="ca-b ca-tl">${bloom('#F4A99A', '#E8C27A')}</i><i class="ca-b ca-br">${bloom('#F7C6B6', '#D99A6C')}</i>
          <i class="ca-b ca-tr">${bloom('#C9B6E4', '#F2D68A')}</i><i class="ca-b ca-bl">${bloom('#F4C7B0', '#E8C27A')}</i>
          <p class="ca-names">${ev.names.map(esc).join(' &amp; ')}</p></div>`;
        setTimeout(done, 2600);
      });
    },
    cover(cover) {
      cover.insertAdjacentHTML('afterbegin', `<i class="ca-b ca-tl ca-still" aria-hidden="true">${bloom('#F4A99A', '#E8C27A')}</i><i class="ca-b ca-br ca-still" aria-hidden="true">${bloom('#F7C6B6', '#D99A6C')}</i>`);
    },
  };
})();
