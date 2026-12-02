// Sentuh: one tap-feedback layer for every Dua Kenari page (guest invitation, owner dashboard, other services).
// Every button, tab, chip and nav link answers a tap at once:
//   press (shrinks a little), a ripple from the finger in the theme's own style, a 10 ms buzz where the phone supports it.
// Network actions: a button that turns disabled while working shows a spinner; a status line that ends in "…" spins too.
// Results: an error line (role=alert) shakes with a short double buzz, a success line (.ok) pops in with a drawn check.
// Only transform and opacity animate (Web Animations); prefers-reduced-motion keeps the colour changes and drops the motion.
// Pages call nothing to get this; DK_SENTUH.sukses(el) / goyang(el) / muat(el, on) are there for explicit moments.
(() => {
  if (window.DK_SENTUH) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SASARAN = 'button, .btn, .tombol, .chip, [role="tab"], [role="button"], .nav-bawah a, .nav a, .tab a, .gal-open, .suka, a.kartu, label.choice';
  const getar = (p) => { try { navigator.vibrate?.(p); } catch {} };
  let terakhir = null, waktu = 0;

  function riak(el, x, y) {
    if (reduce) return;
    let w = el.querySelector(':scope > .sentuh-wadah');
    if (!w) {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      w = Object.assign(document.createElement('span'), { className: 'sentuh-wadah' }); w.setAttribute('aria-hidden', 'true'); el.append(w);
    }
    const r = el.getBoundingClientRect(), d = Math.hypot(Math.max(x - r.left, r.right - x), Math.max(y - r.top, r.bottom - y)) * 2;
    const s = Object.assign(document.createElement('span'), { className: 'sentuh-riak' });
    s.style.cssText = `width:${d}px;height:${d}px;left:${x - r.left - d / 2}px;top:${y - r.top - d / 2}px`;
    w.append(s);
    s.animate([{ transform: 'scale(0)', opacity: 0.45 }, { transform: 'scale(1)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).finished.then(() => s.remove(), () => s.remove());
  }
  const tekan = (el, turun) => { if (!reduce) el.animate([{ scale: turun ? 1 : 0.95 }, { scale: turun ? 0.95 : 1 }], { duration: turun ? 110 : 260, easing: turun ? 'ease-out' : 'cubic-bezier(.3,1.6,.5,1)', fill: 'forwards' }); };

  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(SASARAN);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    terakhir = el; waktu = Date.now();
    el.classList.add('sentuh-ditekan'); tekan(el, true); riak(el, e.clientX, e.clientY); getar(10);
    const lepas = () => { el.classList.remove('sentuh-ditekan'); tekan(el, false); removeEventListener('pointerup', lepas); removeEventListener('pointercancel', lepas); };
    addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
  }, { passive: true });
  // keyboard: Enter/Space on a control gets the same ripple from its centre
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const el = e.target.closest?.(SASARAN); if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(); terakhir = el; waktu = Date.now(); riak(el, r.left + r.width / 2, r.top + r.height / 2);
  });

  function muat(el, on) {
    if (!el) return;
    el.classList.toggle('sentuh-muat', on);
    if (on) { el.setAttribute('aria-busy', 'true'); if (!el.querySelector(':scope > .sentuh-putar')) el.prepend(Object.assign(document.createElement('span'), { className: 'sentuh-putar', ariaHidden: 'true' })); }
    else { el.removeAttribute('aria-busy'); el.querySelector(':scope > .sentuh-putar')?.remove(); }
  }
  function sukses(el) {
    if (!el) return;
    el.classList.add('sentuh-ok');
    if (!reduce) el.animate([{ transform: 'translateY(6px) scale(.96)', opacity: 0 }, { transform: 'translateY(-2px) scale(1.02)', opacity: 1, offset: 0.6 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'ease-out' });
  }
  function goyang(el) {
    if (!el) return;
    getar([20, 40, 20]);
    if (!reduce) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(3px)' }, { transform: 'translateX(0)' }], { duration: 380, easing: 'ease-out' });
  }

  // Automatic: watch the page for busy buttons, status lines, errors and successes.
  const tampak = (el) => !el.hidden && el.offsetParent !== null;
  const cekStatus = (el) => { const t = (el.textContent || '').trim(); el.classList.toggle('sentuh-muat-teks', /…$|\.\.\.$/.test(t) && tampak(el)); };
  new MutationObserver((list) => {
    // one reaction per element per batch (a message often changes its text and its hidden flag together)
    const tombol = new Set(), salah = new Set(), status = new Set();
    for (const m of list) {
      const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!el) continue;
      if (m.type === 'attributes' && m.attributeName === 'disabled' && el.matches('button,.btn,.tombol')) tombol.add(el);
      const peran = el.closest('[role="alert"],[role="status"]'); if (!peran) continue;
      (peran.getAttribute('role') === 'alert' ? salah : status).add(peran);
    }
    tombol.forEach((el) => {
      const sibuk = el.disabled && (/…|\.\.\.$/.test(el.textContent) || (el === terakhir && Date.now() - waktu < 2000));
      queueMicrotask(() => muat(el, sibuk && el.disabled));
    });
    salah.forEach((p) => { if (!tampak(p) || !p.textContent.trim()) return; goyang(p); const f = document.activeElement; if (f && f.matches('input,select,textarea') && f.closest('form') === p.closest('form')) goyang(f); });
    status.forEach((p) => { cekStatus(p); if (p.classList.contains('ok') && tampak(p) && p.textContent.trim()) sukses(p); });
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden', 'disabled'], childList: true, characterData: true });
  // a field the browser rejects (required, type=email) shakes
  document.addEventListener('invalid', (e) => goyang(e.target), true);
  // status lines already on the page ("Memuat…") spin from the start
  const awal = () => document.querySelectorAll('[role="status"]').forEach(cekStatus);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', awal) : awal();

  window.DK_SENTUH = { muat, sukses, goyang, riak, getar };
})();
