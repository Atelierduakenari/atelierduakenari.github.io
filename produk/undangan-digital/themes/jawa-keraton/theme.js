// Jawa Keraton (premium / paket Eksklusif): layered cinematic scenes.
// Cover: background pendopo + gunungan left/right + foliage & drape in front, with gentle parallax.
// Opening: carved gebyok doors swing open to both sides, the camera eases in, the names appear.
// Sections get their own scene (pendopo, pelaminan, candi) loaded only when scrolled near.
// All pictures are swappable slots in adegan/ (see adegan/BACA-SAYA.md). Code never draws the illustrations.
(() => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const A = (f) => `../themes/jawa-keraton/adegan/${f}`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAYERS = `<div class="jk-scene" aria-hidden="true">
    <img class="jk-l jk-bg" src="${A('latar.webp')}" alt="" decoding="async">
    <img class="jk-l jk-mid jk-mid-l" src="${A('tengah-kiri.webp')}" alt="" decoding="async">
    <img class="jk-l jk-mid jk-mid-r" src="${A('tengah-kanan.webp')}" alt="" decoding="async">
    <img class="jk-l jk-front" src="${A('depan.webp')}" alt="" decoding="async"></div>`;

  // Parallax: layers shift a few pixels with the finger/mouse (and with phone tilt where the browser allows it).
  function parallax(root) {
    if (reduce) return;
    const set = (x, y) => { root.style.setProperty('--px', x.toFixed(3)); root.style.setProperty('--py', y.toFixed(3)); };
    root.addEventListener('pointermove', (e) => set(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5), { passive: true });
    addEventListener('deviceorientation', (e) => { if (e.gamma != null) set(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) / 2); }, { passive: true });
  }

  const loaded = (img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; }));

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Marcellus&family=Lora:wght@400;600&display=swap',
    openLabel: 'Buka Undangan',
    cover(cover) {
      cover.insertAdjacentHTML('afterbegin', LAYERS);
      parallax(cover);
    },
    open(stage, ev) {
      return new Promise((done) => {
        stage.innerHTML = `<div class="jk-stage">${LAYERS}
          <p class="jk-names">${ev.names.map(esc).join('<span>&amp;</span>')}</p>
          <div class="jk-door jk-dl"><img src="${A('gebyok.webp')}" alt=""></div>
          <div class="jk-door jk-dr"><img src="${A('gebyok.webp')}" alt=""></div></div>`;
        const s = stage.firstElementChild;
        // Wait for the doors (max 1.2 s on a slow connection) so the opening never starts on an empty frame.
        Promise.race([Promise.all([...s.querySelectorAll('img')].map(loaded)), new Promise((r) => setTimeout(r, 1200))]).then(() => {
          setTimeout(() => s.classList.add('jk-open'), 350);
          setTimeout(done, 3300);
        });
      });
    },
    decorate(main, ev) {
      // Scenes per section, loaded only when the section comes near the screen.
      const SCENES = { hero: 'latar.webp', schedule: 'pelaminan.webp', share: 'candi.webp' };
      const io = 'IntersectionObserver' in window ? new IntersectionObserver((list) => list.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.style.setProperty('--adegan', `url("${A(SCENES[en.target.dataset.adegan])}")`);
        io.unobserve(en.target);
      }), { rootMargin: '300px 0px' }) : null;
      for (const [cls, file] of Object.entries(SCENES)) {
        const sec = main.querySelector(`.sec.${cls}`);
        if (!sec) continue;
        sec.dataset.adegan = cls; sec.classList.add('jk-adegan');
        io ? io.observe(sec) : sec.style.setProperty('--adegan', `url("${A(file)}")`);
      }
      // Slow ambient motion: falling petals and two birds (skipped entirely when "reduce motion" is on).
      if (!reduce) {
        document.body.insertAdjacentHTML('beforeend', `<div class="jk-ambient" aria-hidden="true">${
          Array.from({ length: 8 }, (_, i) => `<i style="left:${(i * 13 + 5) % 100}%;animation-delay:${i * 1.7}s;animation-duration:${11 + (i % 4) * 2}s"></i>`).join('')}
          <b class="jk-bird"></b><b class="jk-bird jk-bird2"></b></div>`);
      }
      // Floating "Dress code" button next to the music button, when the event has a dress code.
      const guide = main.querySelector('.sec.guide');
      if (ev.dress_code && guide && !guide.hidden) {
        const b = Object.assign(document.createElement('button'), { type: 'button', className: 'jk-dress', textContent: 'Dress code' });
        b.onclick = () => guide.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        document.body.appendChild(b);
      }
    },
  };
})();
