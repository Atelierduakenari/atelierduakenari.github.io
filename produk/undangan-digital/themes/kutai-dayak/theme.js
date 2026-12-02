// Kutai & Dayak Kaltim: a carved tendril ornament grows outward from the centre of the screen, then the names appear.
// Ornament = abstract fern/tendril spirals in the carving style. No hornbill, faces, figures or ritual objects (see README).
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // One quadrant of tendrils; mirrored four ways around the centre.
  const Q = `<path d="M100 100 C100 70 120 52 146 52 C168 52 180 68 176 84 C172 98 156 100 150 90 C145 82 152 74 160 77"/>
    <path d="M100 100 C126 100 146 116 150 140 C153 160 140 174 124 172 C110 170 106 156 116 150 C124 146 130 152 128 158"/>
    <path d="M146 52 C150 36 166 26 182 30 M150 140 C166 146 176 162 172 180"/>`;
  const ORN = `<svg viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-width="5">
    ${[0, 90, 180, 270].map((a, i) => `<g transform="rotate(${a} 100 100)" stroke="${i % 2 ? '#B23A2E' : '#E3B23C'}">${Q}</g>`).join('')}
    <circle cx="100" cy="100" r="9" stroke="#F4EFE6"/></g></svg>`;
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Tenor+Sans&family=Jost:wght@400;500;600&display=swap',
    openLabel: 'Buka Undangan',
    // Jawa-level scene: our own ComfyUI painting (hiasan/SUMBER.md) as the layered cover and opening scene
    adegan: { pembuka: 'lapis', tutup: 1500, gerak: true, lapisan: ['latar'] },
    hias: { buket: '../hiasan/melati.webp', siluet: ['../hiasan/siluet-enggang.webp', '../hiasan/siluet-perisai.webp'] },
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="kd-stage"><div class="kd-orn">${ORN}</div><p class="kd-names">${ev.names.map(esc).join(' &amp; ')}</p></div>`;
        setTimeout(done, 3000);
      });
    },
    cover(cover) { cover.insertAdjacentHTML('afterbegin', `<div class="kd-cover-orn" aria-hidden="true">${ORN}</div>`); },
  };
})();
