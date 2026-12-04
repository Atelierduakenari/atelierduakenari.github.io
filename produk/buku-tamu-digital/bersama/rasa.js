// Gerak khas Buku Tamu saat sukses: kartu ucapan kecil berlabel bergaris ganda "terbang" dari tombol yang ditekan
// ke arah layar acara; tanda centang dicap seperti stempel (CSS .done-mark di dasar.css).
// Riak, getar, pemintal, dan goyang untuk semua tombol datang dari produk/bersama/sentuh.js (lapisan bersama Dua Kenari).
// Hanya transform/opacity. prefers-reduced-motion: tanpa kartu terbang.
(() => {
  const diam = matchMedia('(prefers-reduced-motion: reduce)');
  const SUKSES = '.done, .mj-ok, #s-done, .welcome, #done';
  let posisi = null, waktu = 0;   // tombol saat ditekan (biasanya sudah tersembunyi saat layar sukses tampil)
  const catat = (el) => { if (el) { posisi = el.getBoundingClientRect(); waktu = performance.now(); } };
  addEventListener('pointerdown', (e) => catat(e.target.closest?.('button, .btn')), { passive: true });
  addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') catat(e.target.closest?.('button, .btn')); });

  function terbang() {
    const r = posisi;
    if (diam.matches || !r?.width || performance.now() - waktu > 15000) return;
    const k = Object.assign(document.createElement('span'), { className: 'rasa-kartu' });
    k.setAttribute('aria-hidden', 'true');
    k.style.left = `${r.left + r.width / 2 - 22}px`; k.style.top = `${r.top}px`;
    document.body.appendChild(k);
    k.addEventListener('animationend', () => k.remove(), { once: true });
  }
  new MutationObserver((list) => {
    for (const m of list) if (!m.target.hidden && m.target.matches?.(SUKSES)) terbang();
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
})();
