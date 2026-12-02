// Rasa sentuh Buku Tamu (semua halaman): setiap tombol terasa ditekan, dan setiap aksi memberi jawaban.
// - tekan: riak tinta dari titik jari + getar 10 ms (HP yang mendukung)
// - tombol dinonaktifkan sesaat setelah ditekan = sedang menghubungi server -> pemintal (spinner) + aria-busy
// - pesan salah (.err) muncul -> pesan & tombol terakhir bergoyang, getar dua kali
// - layar sukses muncul -> kartu ucapan kecil "terbang" dari tombol, tanda centang dicap seperti stempel buku tamu
// Hanya transform/opacity. prefers-reduced-motion: tanpa gerak, getar dan aria tetap.
(() => {
  const diam = matchMedia('(prefers-reduced-motion: reduce)');
  const getar = (p) => { try { navigator.vibrate?.(p); } catch {} };
  const SENTUH = 'button, .btn, [role="button"], [role="radio"], a.card, a.b, label.mj-foto, .switch, .results button';
  const SUKSES = '.done, .mj-ok, #s-done, .welcome, #done';
  let terakhir = null, ditekanPada = 0, posisi = null;   // posisi: tombol saat ditekan (bisa tersembunyi saat sukses tampil)

  addEventListener('pointerdown', (e) => {
    const el = e.target.closest(SENTUH);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    terakhir = el; ditekanPada = performance.now(); posisi = el.getBoundingClientRect();
    getar(10);
    if (diam.matches) return;
    const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const riak = Object.assign(document.createElement('span'), { className: 'rasa-riak' });
    riak.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    el.classList.add('rasa-wadah'); el.appendChild(riak);
    riak.addEventListener('animationend', () => riak.remove(), { once: true });
  }, { passive: true });
  // Keyboard (Enter/Spasi) juga dapat getar: tombol tetap "menjawab" walau tidak disentuh.
  addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.(SENTUH)) { terakhir = e.target.closest(SENTUH); ditekanPada = performance.now(); posisi = terakhir.getBoundingClientRect(); } });

  const goyang = (el) => { if (!el || diam.matches) return; el.classList.remove('rasa-goyang'); void el.offsetWidth; el.classList.add('rasa-goyang'); };
  function terbang() {
    const r = posisi;
    if (diam.matches || !r?.width || performance.now() - ditekanPada > 15000) return;
    const k = Object.assign(document.createElement('span'), { className: 'rasa-kartu', ariaHidden: 'true' });
    k.style.left = `${r.left + r.width / 2 - 22}px`; k.style.top = `${r.top}px`;
    document.body.appendChild(k);
    k.addEventListener('animationend', () => k.remove(), { once: true });
  }

  new MutationObserver((list) => {
    for (const m of list) {
      const el = m.target;
      if (m.attributeName === 'disabled' && el.matches?.('button, .btn')) {
        // Dinonaktifkan tepat setelah ditekan = menunggu jaringan.
        if (el.disabled && el === terakhir && performance.now() - ditekanPada < 1500) { el.classList.add('rasa-sibuk'); el.setAttribute('aria-busy', 'true'); }
        if (!el.disabled && el.classList.contains('rasa-sibuk')) { el.classList.remove('rasa-sibuk'); el.removeAttribute('aria-busy'); }
      }
      if (m.attributeName === 'hidden' && !el.hidden) {
        if (el.matches?.('.err')) { goyang(el); goyang(terakhir); getar([12, 50, 12]); }
        else if (el.matches?.(SUKSES)) { terbang(); getar([10, 60, 20]); }
      }
      // Pesan salah yang isinya berganti saat sudah tampil juga bergoyang lagi.
      if (m.type === 'childList' && el.matches?.('.err') && !el.hidden && el.textContent.trim()) { goyang(el); goyang(terakhir); getar([12, 50, 12]); }
    }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden'], childList: true });

  window.RASA = { goyang, getar };
})();
