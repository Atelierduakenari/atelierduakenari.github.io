// Pegas: spring open/close for every Dua Kenari <dialog> that opts in with data-pegas (no library, Chromium 101 safe).
//   <dialog data-pegas>          pops up from slightly below and smaller; closes the same way back
//   <dialog data-pegas="lembar"> bottom sheet: slides up, follows the finger when pulled down, a flick throws it closed
//   <dialog data-pegas="foto">   photo viewer: the photo grows out of the thumbnail that was tapped and shrinks back into it
// Pages keep calling dlg.showModal() / dlg.close(); Esc and the Back handlers that call close() animate too.
// Springs start from the value on screen, so a dialog grabbed or reopened mid-flight never jumps (interruptible).
// Only transform + opacity move. prefers-reduced-motion: a short fade instead.
(() => {
  if (window.DK_PEGAS) return;
  const kurangi = matchMedia('(prefers-reduced-motion: reduce)');
  const SEMUA = new WeakMap();

  // One spring on a number. damping 1 = no overshoot, response = seconds to get there (Apple's two parameters).
  function pegas(dari, ke, { v = 0, damping = 1, response = 0.38, langkah, selesai }) {
    const k = (2 * Math.PI / response) ** 2, c = 4 * Math.PI * damping / response;
    let x = dari, t0 = performance.now(), id;
    const jalan = (t) => {
      let dt = Math.min(0.25, (t - t0) / 1000); t0 = t; // slow frames (old TV, busy phone) still finish on time
      while (dt > 0) { const h = Math.min(dt, 1 / 240); v += (-k * (x - ke) - c * v) * h; x += v * h; dt -= h; }
      if (Math.abs(x - ke) < 0.0008 && Math.abs(v) < 0.01) { x = ke; v = 0; langkah(x); selesai?.(); return; }
      langkah(x); id = requestAnimationFrame(jalan);
    };
    id = requestAnimationFrame(jalan);
    return { henti: () => cancelAnimationFrame(id), get x() { return x; }, get v() { return v; } };
  }

  // the last thing tapped that holds a picture: the photo viewer grows from it
  let sumber = null;
  addEventListener('pointerdown', (e) => { sumber = e.target.closest?.('img, button, a, li')?.querySelector?.('img') || (e.target.tagName === 'IMG' ? e.target : null); }, true);

  function siapkan(dlg) {
    const jenis = dlg.dataset.pegas || 'modal';
    const s = { p: 0, anim: null, tutupAsli: dlg.close.bind(dlg), menutup: false, flip: null };
    SEMUA.set(dlg, s);
    const isi = () => dlg.querySelector('[data-pegas-isi]') || dlg.querySelector('img, video');

    function gambar(p) {
      if (jenis === 'lembar') { dlg.style.transform = `translateY(${(1 - p) * 100}%)`; dlg.style.opacity = Math.min(1, p * 3); return; }
      if (jenis === 'foto' && s.flip) {
        const { dx, dy, sk } = s.flip, el = isi(), q = Math.max(0, p);
        if (el) el.style.transform = `translate(${dx * (1 - p)}px, ${dy * (1 - p)}px) scale(${sk + (1 - sk) * p})`;
        for (const a of dlg.children) if (!a.contains(el)) a.style.opacity = q;
        return;
      }
      dlg.style.opacity = Math.max(0, Math.min(1, p));
      dlg.style.transform = `translateY(${(1 - p) * 18}px) scale(${0.94 + 0.06 * p})`;
    }
    function bersih() {
      dlg.style.transform = dlg.style.opacity = ''; dlg.classList.remove('pegas-flip');
      const el = isi(); if (el) el.style.transform = '';
      for (const a of dlg.children) a.style.opacity = '';
    }
    function latar(masuk, ms) { // ::backdrop cannot follow a spring frame by frame; a matching fade is close enough
      try { dlg.animate({ opacity: masuk ? [0, 1] : [1, 0] }, { duration: ms, pseudoElement: '::backdrop', fill: 'forwards', easing: 'ease-out' }); } catch {}
    }
    function ukurFlip(src) { // src: the thumbnail the photo grew from (kept from opening, so the close button does not replace it)
      s.flip = null;
      const el = isi(); if (jenis !== 'foto' || kurangi.matches || !el || !src || !src.isConnected) return; // reduced motion: no flip, just the fade
      el.style.transform = '';
      const a = src.getBoundingClientRect(), b = el.getBoundingClientRect();
      if (!a.width || !b.width || a.bottom < 0 || a.top > innerHeight) return; // thumbnail scrolled away: plain pop
      // object-fit: contain — the visible picture is smaller than the element box
      // the big photo may still be loading: show the thumbnail inside it meanwhile, and borrow its shape (same photo)
      if (el.tagName === 'IMG' && !el.complete && src.currentSrc) { el.style.background = `url("${src.currentSrc}") center/contain no-repeat`; el.addEventListener('load', () => { el.style.background = ''; }, { once: true }); }
      const nw = el.naturalWidth || el.videoWidth || src.naturalWidth || b.width, nh = el.naturalHeight || el.videoHeight || src.naturalHeight || b.height;
      const skala = Math.min(b.width / nw, b.height / nh), w = nw * skala, h = nh * skala;
      s.flip = { dx: a.left + a.width / 2 - (b.left + b.width / 2), dy: a.top + a.height / 2 - (b.top + b.height / 2), sk: Math.max(a.width / w, a.height / h) };
      dlg.classList.add('pegas-flip');
    }
    function ke(target, opsi = {}) {
      const dari = s.anim ? s.anim.x : s.p, v = s.anim ? s.anim.v : (opsi.v || 0);
      s.anim?.henti();
      if (kurangi.matches) { // reduced motion: fade only
        dlg.style.transform = ''; dlg.animate({ opacity: target ? [0, 1] : [1, 0] }, { duration: 160, fill: 'forwards' }).finished.then(() => { s.p = target; s.anim = null; opsi.selesai?.(); }, () => {});
        return;
      }
      s.anim = pegas(dari, target, { v: opsi.v ?? v, damping: opsi.damping ?? (jenis === 'lembar' ? 0.86 : 1), response: opsi.response ?? (jenis === 'foto' ? 0.42 : 0.34),
        langkah: (x) => { s.p = x; gambar(x); },
        selesai: () => { s.anim = null; opsi.selesai?.(); } });
    }

    dlg.close = (nilai) => {
      if (!dlg.open || s.menutup) return;
      s.menutup = true;
      if (jenis === 'foto' && s.flip) ukurFlip(s.sumber); // shrink back into the thumbnail if it is still on screen
      latar(false, 260);
      ke(0, { selesai: () => { s.menutup = false; s.tutupAsli(nilai); dlg.getAnimations?.().forEach((a) => a.cancel()); bersih(); } });
    };
    const bukaAsli = dlg.showModal.bind(dlg);
    dlg.showModal = () => { if (s.menutup) { s.menutup = false; latar(true, 200); ke(1); return; } bukaAsli(); }; // reopened while closing: turn around from where it is
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); dlg.close(); }); // Esc
    dlg.addEventListener('submit', (e) => { if (e.target.method === 'dialog' && !e.defaultPrevented) { e.preventDefault(); dlg.close(e.submitter?.value); } }); // <form method=dialog>

    // opening: watched, so pages need no change
    new MutationObserver(() => {
      if (!dlg.open || s.menutup) return;
      dlg.getAnimations?.().forEach((a) => a.cancel());
      s.p = 0; s.sumber = sumber; ukurFlip(s.sumber); gambar(0); latar(true, 260); requestAnimationFrame(() => ke(1, { selesai: () => { if (!s.menutup) bersih(); } }));
    }).observe(dlg, { attributes: true, attributeFilter: ['open'] });

    // sheet: pull down to close, flick to throw it away; content that is scrolled keeps scrolling
    if (jenis === 'lembar') {
      let mulai = null, jejak = [];
      dlg.addEventListener('pointerdown', (e) => {
        if (e.button > 0 || e.target.closest('input, textarea, select, [contenteditable]') || dlg.scrollTop > 0) return;
        mulai = { y: e.clientY, p: s.anim ? s.anim.x : s.p, aktif: false, id: e.pointerId }; jejak = [[e.timeStamp, e.clientY]];
      });
      dlg.addEventListener('pointermove', (e) => {
        if (!mulai || e.pointerId !== mulai.id) return;
        const dy = e.clientY - mulai.y;
        if (!mulai.aktif) { if (Math.abs(dy) < 10) return; if (dy < 0) { mulai = null; return; } mulai.aktif = true; s.anim?.henti(); s.anim = null; dlg.setPointerCapture(e.pointerId); }
        const h = dlg.offsetHeight || 1; let p = mulai.p - dy / h;
        if (p > 1) p = 1 + (p - 1) * 0.15; // rubber band above the open position
        s.p = p; gambar(p); jejak.push([e.timeStamp, e.clientY]); if (jejak.length > 6) jejak.shift();
      });
      const lepas = (e) => {
        if (!mulai || e.pointerId !== mulai.id) return; const m = mulai; mulai = null; if (!m.aktif) return;
        const [t0, y0] = jejak[0], [t1, y1] = jejak[jejak.length - 1], vy = (y1 - y0) / Math.max(1, t1 - t0) * 1000; // px/s, down = +
        const h = dlg.offsetHeight || 1, d = 0.998, ujung = s.p - (vy / 1000) * d / (1 - d) / h; // Apple's momentum projection
        if (ujung < 0.5) { s.menutup = true; latar(false, 220); s.anim = null; ke(0, { v: -vy / h, damping: 1, selesai: () => { s.menutup = false; s.tutupAsli(); bersih(); } }); }
        else ke(1, { v: -vy / h });
      };
      dlg.addEventListener('pointerup', lepas); dlg.addEventListener('pointercancel', lepas);
    }
  }

  const css = document.createElement('style'); // while a photo flies out of its thumbnail the black viewer is the backdrop, not the dialog
  css.textContent = 'dialog.pegas-flip{background:transparent!important}';
  document.head.append(css);
  const pasang = (root = document) => root.querySelectorAll?.('dialog[data-pegas]').forEach((d) => { if (!SEMUA.has(d)) siapkan(d); });
  const mulai = () => { pasang(); new MutationObserver(() => pasang()).observe(document.body, { childList: true, subtree: true }); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', mulai) : mulai();

  window.DK_PEGAS = { pegas, pasang };
})();
