// Bunyi: soft sound + iPhone haptic for every Dua Kenari page, on top of sentuh.js (which already ripples and buzzes Android).
// Listens to the 'dk-umpan' event sentuh.js sends ('ketuk' | 'sukses' | 'galat'); pages may send it too ('jepret' = camera shutter):
//   document.dispatchEvent(new CustomEvent('dk-umpan', { detail: 'sukses' }))
// - Sound is WebAudio, tiny volume, made only after the person has touched the page (no autoplay, no files to load).
// - Mute: any <button data-bunyi> toggles it; the choice is kept in localStorage 'dk-bunyi' ('0' = muted). Pages that
//   set data-bunyi-awal="0" on <html> start muted. While an element with data-bunyi-diam is shown, nothing sounds.
// - iPhone (no navigator.vibrate): iOS 18 Safari ticks the Taptic Engine when an <input type=checkbox switch> toggles,
//   so a hidden one is toggled inside the tap. Older iPhones simply skip it; the visual press stays.
(() => {
  if (window.DK_BUNYI) return;
  const KUNCI = 'dk-bunyi';
  const baca = () => { try { const v = localStorage.getItem(KUNCI); return v == null ? document.documentElement.dataset.bunyiAwal !== '0' : v === '1'; } catch { return true; } };
  let nyala = baca(), ctx = null;
  const sentuhan = () => navigator.userActivation ? navigator.userActivation.hasBeenActive : !!ctx;

  function nada(urutan) {
    // a visible [data-bunyi-diam] (recording, ringing, playback) keeps the page silent so no click lands in a recording
    if (!nyala || !sentuhan() || document.querySelector('[data-bunyi-diam]:not([hidden])')) return;
    try {
      ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + 0.005;
      for (const [f, mulai, lama, vol = 0.05, jenis = 'sine'] of urutan) {
        const g = ctx.createGain();
        let o;
        if (jenis === 'desis') { // short noise burst through a band-pass: a camera shutter's "tsk"
          const n = Math.ceil(ctx.sampleRate * lama), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
          for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
          o = ctx.createBufferSource(); o.buffer = buf;
          const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 0.9;
          o.connect(bp); bp.connect(g);
        } else { o = ctx.createOscillator(); o.type = jenis; o.frequency.setValueAtTime(f, t0 + mulai); o.connect(g); }
        g.gain.setValueAtTime(0.0001, t0 + mulai);
        g.gain.exponentialRampToValueAtTime(vol, t0 + mulai + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + mulai + lama);
        g.connect(ctx.destination); o.start(t0 + mulai); o.stop(t0 + mulai + lama + 0.02);
      }
    } catch {}
  }
  const BUNYI = {
    ketuk: [[1320, 0, 0.045, 0.025]],
    sukses: [[880, 0, 0.16, 0.045], [1318.5, 0.09, 0.28, 0.04]],          // A5 → E6, a small rising chime
    galat: [[220, 0, 0.12, 0.05, 'triangle'], [196, 0.13, 0.16, 0.05, 'triangle']],
    jepret: [[3200, 0, 0.035, 0.09, 'desis'], [140, 0.005, 0.06, 0.06, 'triangle'], [2400, 0.07, 0.03, 0.05, 'desis']], // kamera: rana buka-tutup
  };

  // iPhone haptic: a hidden switch toggled from inside the tap
  let saklar = null;
  const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function haptik() {
    if (!iOS || navigator.vibrate) return;
    try {
      if (!saklar) {
        saklar = document.createElement('label');
        saklar.setAttribute('aria-hidden', 'true');
        saklar.style.cssText = 'position:fixed;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none;left:-9px;top:0';
        const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
        saklar.append(i); document.body.append(saklar);
      }
      saklar.click();
    } catch {}
  }

  document.addEventListener('dk-umpan', (e) => {
    const j = e.detail;
    if (!BUNYI[j]) return;
    nada(BUNYI[j]);
    // sentuh.js already buzzes taps (10 ms) and errors (20-40-20); a success gets its own 15 ms
    if (j === 'sukses' || j === 'jepret') try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(j === 'jepret' ? 20 : 15); } catch {}
    haptik();
  });

  // mute buttons
  function segarkan() {
    document.querySelectorAll('[data-bunyi]').forEach((b) => {
      b.setAttribute('aria-pressed', String(!nyala));
      b.setAttribute('aria-label', nyala ? 'Matikan bunyi' : 'Nyalakan bunyi');
      b.title = b.getAttribute('aria-label');
      b.classList.toggle('bunyi-bisu', !nyala);
      if (!b.childElementCount) b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="bunyi-gel" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="bunyi-x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
    });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bunyi]'); if (!b) return;
    nyala = !nyala;
    try { localStorage.setItem(KUNCI, nyala ? '1' : '0'); } catch {}
    segarkan();
    if (nyala) nada(BUNYI.ketuk);
  });
  addEventListener('storage', (e) => { if (e.key === KUNCI) { nyala = baca(); segarkan(); } });
  const css = document.createElement('style');
  css.textContent = '[data-bunyi] .bunyi-x{display:none}[data-bunyi].bunyi-bisu .bunyi-x{display:inline}[data-bunyi].bunyi-bisu .bunyi-gel{display:none}';
  document.head.append(css);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', segarkan) : segarkan();

  window.DK_BUNYI = { main: (j) => document.dispatchEvent(new CustomEvent('dk-umpan', { detail: j })), nyala: () => nyala };
})();
