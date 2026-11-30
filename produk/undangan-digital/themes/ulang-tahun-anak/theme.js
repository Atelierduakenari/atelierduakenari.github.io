// Ulang Tahun Anak: a cake with candles; the guest taps "Tiup lilinnya!", the flames go out and confetti falls.
// The opening waits for that tap (it is the fun part), with a "Lewati" button for anyone in a hurry.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COLORS = ['#F25C54', '#FFB400', '#3BA7D9', '#7B61FF', '#4CC38A'];
  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap',
    openLabel: 'Buka undangan',
    open(stage, ev) {
      return new Promise((done) => {
        stage.removeAttribute('aria-hidden'); // this opening has buttons, so it must be reachable
        const candles = Math.min(Math.max(parseInt((ev.label || '').match(/\d+/)?.[0], 10) || 3, 1), 9);
        stage.innerHTML = `<div class="ua-stage">
          <p class="ua-title">${esc(ev.names[0])}</p>
          <div class="ua-cake" aria-hidden="true"><div class="ua-candles">${'<span><i></i></span>'.repeat(candles)}</div><div class="ua-top"></div><div class="ua-base"></div><div class="ua-plate"></div></div>
          <button type="button" class="ua-blow">Tiup lilinnya!</button>
          <button type="button" class="ua-skip">Lewati</button>
          <div class="ua-confetti" aria-hidden="true"></div></div>`;
        const s = stage.firstElementChild, blow = s.querySelector('.ua-blow');
        const finish = (wait) => { s.querySelectorAll('button').forEach((b) => { b.disabled = true; }); setTimeout(() => { stage.setAttribute('aria-hidden', 'true'); done(); }, wait); };
        blow.focus();
        blow.onclick = () => {
          s.classList.add('ua-out');
          s.querySelector('.ua-confetti').innerHTML = Array.from({ length: 60 }, (_, i) =>
            `<b style="left:${Math.random() * 100}%;background:${COLORS[i % COLORS.length]};animation-delay:${Math.random() * .5}s;--dx:${Math.random() * 120 - 60}px"></b>`).join('');
          finish(1900);
        };
        s.querySelector('.ua-skip').onclick = () => finish(0);
      });
    },
  };
})();
