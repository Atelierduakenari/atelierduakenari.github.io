// Strip Photobooth: the invitation is the first strip of the event album.
// Opening: a booth machine prints a 4-frame strip of the couple. The strip is drawn by the iPadBooth code itself
// (ipadbooth-acara/inti.js + acara.js + komposisi.js, layout strip4), so its foot (names, date, pattern) is identical
// to the strips guests print at the booth on the day. Schedule, RSVP and gift become strips you swipe sideways.
(() => {
  const BOOTH = '../../ipadbooth-acara/';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // bg / fg / accent / card / text on accent. Ivory first; the sample shows the other three as colour buttons.
  const WARNA = {
    ivory: { nama: 'Ivory', bg: '#F6F1E7', fg: '#2B2421', accent: '#856536', card: '#FFFDF8', 'on-accent': '#FFFDF8' }, // gold dark enough for text (4.8:1)
    biru: { nama: 'Dusty blue', bg: '#E8EEF2', fg: '#2E3D4F', accent: '#4F6D8A', card: '#F8FAFC', 'on-accent': '#FFFFFF' },
    marun: { nama: 'Marun', bg: '#F4F0E2', fg: '#5E1C26', accent: '#5E1C26', card: '#FBF8EE', 'on-accent': '#F4F0E2' },
    hitam: { nama: 'Hitam film', bg: '#151313', fg: '#F3EEE6', accent: '#C9A86A', card: '#201C1B', 'on-accent': '#151313' },
  };
  const muat = (src) => new Promise((ok, gagal) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = gagal; document.head.append(s);
  });
  let boothSiap = null;
  const siapkanBooth = () => (boothSiap ||= muat(`${BOOTH}inti.js`).then(() => muat(`${BOOTH}acara.js`)).then(() => muat(`${BOOTH}komposisi.js`)));

  // The couple's strip, drawn by the booth: same layout, colours, fonts, pattern and monogram as on the day.
  async function cetakStrip(ev, skala = Math.min(1, Math.max(0.5, (devicePixelRatio || 1) / 2))) { // sharp on 2x/3x screens, light on 1x
    await siapkanBooth();
    const t = window.BoothAcara.temaDariAcara({ ...ev, theme: { ...(ev.theme || {}), ...(ev._warna || {}) } });
    const K = window.BoothKomposisi;
    const foto = [...(ev.gallery || []), ev.photos?.hero, ev.photos?.cover].map((g) => g?.src).filter(Boolean).slice(0, 4);
    const [shots, monogram] = await Promise.all([
      Promise.all(foto.map((src) => K.muatGambar(src).catch(() => null))),
      t.config.monogram ? K.muatGambar(t.config.monogram).catch(() => null) : null,
    ]);
    if (t.config.fontDisplay) await document.fonts?.load(`600 40px ${t.config.fontDisplay}`).catch(() => {});
    return K.rangkai({ layout: 'strip4', shots, config: t.config, monogram, tanggal: false, lang: 'id', skala });
  }
  const tunggu = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);
  let stripTerakhir = null;
  let siapStrip = null; // promise of the strip drawn ahead of time (siap)

  function pasangWarna(ev, kunci) {
    const w = WARNA[kunci]; if (!w) return;
    ev._warna = { bg: w.bg, fg: w.fg, accent: w.accent, card: w.card };
    for (const [k, v] of Object.entries(w)) if (k !== 'nama') document.body.style.setProperty(`--${k}`, v);
    document.body.dataset.sbWarna = kunci;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = w.bg;
    document.documentElement.style.colorScheme = kunci === 'hitam' ? 'dark' : 'only light';
  }

  async function stripAkhir(main, ev) {
    const sec = main.querySelector('.sec.closing') || main.querySelector('.sec.share'); if (!sec) return;
    let fig = sec.querySelector('.sb-akhir');
    if (!fig) {
      fig = document.createElement('figure'); fig.className = 'sb-akhir';
      fig.innerHTML = `<div class="sb-akhir-strip" aria-busy="true"><p class="sb-memuat" role="status">Mencetak strip…</p></div>
        <figcaption>Ini strip pertama album ${esc(ev.names.join(' & '))}. Strip berikutnya menunggu Anda di booth foto pada hari acara.</figcaption>
        <a class="btn btn-ghost sb-simpan" download="strip-${esc(ev.names.join('-').toLowerCase())}.jpg" hidden>Simpan strip</a>`;
      sec.insertBefore(fig, sec.querySelector('h2')?.nextSibling || sec.firstChild);
    }
    const kotak = fig.querySelector('.sb-akhir-strip'), simpan = fig.querySelector('.sb-simpan');
    const cv = await tunggu((!ev._warna && siapStrip) || cetakStrip(ev).catch(() => null), 8000); // reuse the opening strip unless the colours changed
    kotak.removeAttribute('aria-busy');
    if (!cv) { fig.hidden = true; return; }
    stripTerakhir = cv;
    const url = cv.toDataURL('image/jpeg', 0.88);
    kotak.innerHTML = `<img src="${url}" alt="Strip foto ${esc(ev.names.join(' dan '))} dengan nama di kaki strip" width="300" height="900">`; const im = kotak.querySelector('img'); im.decode?.().catch(() => {}).finally(() => im.classList.add('siap'));
    simpan.href = url; simpan.hidden = false; fig.hidden = false;
  }

  // Schedule, RSVP and gift become strips side by side; swipe, or use the buttons / keyboard.
  function dek(main) {
    const isi = ['.sec.schedule', '.sec.rsvp', '.sec.gift'].map((q) => main.querySelector(q)).filter((s) => s && !s.hidden);
    if (isi.length < 2 || main.querySelector('.sb-dek')) return;
    const judul = { schedule: 'Acara', rsvp: 'RSVP', gift: 'Amplop' };
    const wadah = document.createElement('div'); wadah.className = 'sb-dek-wadah';
    wadah.innerHTML = `<p class="sb-dek-petunjuk">Geser strip ke samping</p>
      <div class="sb-dek" tabindex="0" role="region" aria-label="Strip ${isi.map((s) => judul[s.classList[1]]).join(', ')}"></div>
      <div class="sb-kendali"><button type="button" class="sb-geser" data-arah="-1" aria-label="Strip sebelumnya">‹</button>
      <span class="sb-titik" aria-hidden="true">${isi.map(() => '<i></i>').join('')}</span><span class="sb-baca" aria-live="polite"></span>
      <button type="button" class="sb-geser" data-arah="1" aria-label="Strip berikutnya">›</button></div>`;
    isi[0].before(wadah);
    const d = wadah.querySelector('.sb-dek'), titik = [...wadah.querySelectorAll('.sb-titik i')];
    isi.forEach((s, i) => { s.classList.add('sb-strip'); s.dataset.no = String(i + 1).padStart(2, '0'); s.dataset.judul = judul[s.classList[1]]; d.append(s); });
    const ke = () => Math.round(d.scrollLeft / Math.max(1, isi[0].offsetWidth + 14));
    const baca = wadah.querySelector('.sb-baca');
    const tandai = () => { const n = ke(); titik.forEach((t, i) => t.classList.toggle('aktif', i === n)); const teks = `Strip ${n + 1} dari ${isi.length}: ${isi[n]?.dataset.judul || ''}`; if (baca.textContent !== teks) baca.textContent = teks; };
    d.addEventListener('scroll', tandai, { passive: true }); tandai();
    // depth while swiping: the strip in the middle is full size, its neighbours recede a little (follows the finger 1:1,
    // native scroll-snap supplies the momentum). Skipped on reduced motion and on low-end phones.
    const pelan = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.hardwareConcurrency || 8) <= 4;
    if (!pelan) {
      const dalam = () => { const dr = d.getBoundingClientRect(), c = dr.left + dr.width / 2;
        const k = isi.map((x) => { const r = x.getBoundingClientRect(); return Math.min(1, Math.abs(r.left + r.width / 2 - c) / r.width); }); // read all, then write
        isi.forEach((x, i) => { x.style.transform = `scale(${(1 - k[i] * 0.05).toFixed(3)})`; x.style.opacity = (1 - k[i] * 0.25).toFixed(3); }); };
      let raf = 0; d.addEventListener('scroll', () => { raf ||= requestAnimationFrame(() => { raf = 0; dalam(); }); }, { passive: true }); dalam();
    }
    wadah.querySelectorAll('.sb-geser').forEach((b) => b.addEventListener('click', () => {
      const i = Math.min(isi.length - 1, Math.max(0, ke() + +b.dataset.arah));
      isi[i].scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    }));
  }

  // Sample only: four colour buttons so a couple can see the palettes (booth strip follows the choice).
  function tombolWarna(main, ev) {
    if (!ev.is_sample || main.querySelector('.sb-warna')) return;
    const hero = main.querySelector('.sec.hero'); if (!hero) return;
    const box = document.createElement('div'); box.className = 'sb-warna'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Coba warna lain');
    box.innerHTML = `<span>Coba warna lain</span>${Object.entries(WARNA).map(([k, w]) =>
      `<button type="button" data-warna="${k}" aria-pressed="${k === 'ivory'}" aria-label="${w.nama}" style="--a:${w.bg};--b:${w.fg}"></button>`).join('')}`;
    hero.append(box);
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-warna]'); if (!b) return;
      box.querySelectorAll('[data-warna]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      pasangWarna(ev, b.dataset.warna); stripAkhir(main, ev);
    });
  }

  window.UNDANGAN_THEME = {
    fonts: 'https://fonts.googleapis.com/css2?family=Young+Serif&family=Jost:wght@400;500;600&family=Space+Mono:wght@400;700&display=swap',
    openLabel: 'Cetak strip',
    pemutar: 'piringan',
    adegan: { partikel: null }, // photo paper, no falling petals (they landed on buttons)
    // Draw the strip while the guest is still on the cover (idle time), so the machine starts printing the moment they tap.
    siap(ev) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const mulai = () => { siapStrip ||= cetakStrip(ev).catch(() => null); };
      setTimeout(mulai, 400); // just after the cover has painted; idle callbacks may never fire on a busy phone
    },
    open(stage, ev) {
      return new Promise(async (done) => {
        stage.innerHTML = `<div class="sb-panggung"><div class="sb-kilat" aria-hidden="true"></div>
          <div class="sb-mesin" role="img" aria-label="Mesin photobooth mencetak strip foto ${esc(ev.names.join(' dan '))}">
          <div class="sb-mesin-atas"><i class="sb-lampu"></i><span>photobooth</span><span class="sb-no">No. 001</span></div>
          <div class="sb-celah"></div></div><div class="sb-keluar"><div class="sb-gantung"></div></div>
          <p class="sb-lewati">Ketuk untuk lewati</p></div>`;
        const s = stage.firstElementChild;
        const cv = await tunggu(siapStrip || cetakStrip(ev).catch(() => null), 6000);
        if (!cv) return setTimeout(done, 400);
        stripTerakhir = cv;
        cv.className = 'sb-kertas';
        const gantung = s.querySelector('.sb-gantung');
        gantung.append(cv, Object.assign(document.createElement('i'), { className: 'sb-kilau' }));
        const mesin = s.querySelector('.sb-mesin'), lampu = s.querySelector('.sb-lampu'), kilat = s.querySelector('.sb-kilat');
        // Light mode on low-end phones (few cores / little memory): no shake, no sheen, one smooth feed.
        const ringan = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
        const umpan = (j, g) => { window.DK_BUNYI?.main(j); if (g) window.DK_SENTUH?.getar(g); };
        const anim = [];
        const A = (el, k, o) => { const a = el.animate(k, { fill: 'forwards', ...o }); anim.push(a); return a; };
        // 1) the booth flash (the four photos were "just taken"), shutter sound
        A(kilat, [{ opacity: 0 }, { opacity: .85, offset: .12 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' });
        umpan('jepret');
        // 2) printing: the paper is fed in steps (motor pulls, pauses, pulls), each pull speeds up then slows; the machine hums
        const langkah = ringan ? [[-101, 0, 0]] : [[-101, -78, 520], [-78, -46, 560], [-46, -14, 560], [-14, 0, 420]];
        let t = 460;
        for (const [dari, ke, lama] of ringan ? [[-101, 0, 1700]] : langkah) {
          A(cv, [{ transform: `translateY(${dari}%)` }, { transform: `translateY(${ke}%)` }], { duration: lama, delay: t, easing: 'cubic-bezier(.55,0,.25,1)' });
          if (!ringan) setTimeout(() => umpan('ketuk', 6), t);
          t += lama + (ringan ? 0 : 140);
        }
        if (!ringan) A(mesin, [0, 1, -1, 1, 0].map((x, i) => ({ transform: `translate(${x * .6}px, ${i % 2 ? .5 : 0}px)` })), { duration: 140, delay: 460, iterations: Math.ceil((t - 460) / 140) });
        A(lampu, [{ opacity: 1 }, { opacity: .25 }], { duration: 260, delay: 460, iterations: Math.ceil((t - 460) / 260), direction: 'alternate', fill: 'none' });
        // 3) release: the strip drops free and swings to rest on a spring (it had momentum, so a little overshoot)
        A(gantung, [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(16px) rotate(-3deg)', offset: .45 },
          { transform: 'translateY(10px) rotate(1.4deg)', offset: .72 }, { transform: 'translateY(12px) rotate(-1.2deg)' }],
          { duration: 900, delay: t, easing: 'cubic-bezier(.3,.7,.4,1)' });
        // 4) light catches the fresh glossy paper once
        if (!ringan) A(gantung.querySelector('.sb-kilau'), [{ transform: 'translateX(-130%) skewX(-18deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translateX(130%) skewX(-18deg)', opacity: 0 }],
          { duration: 900, delay: t + 380, easing: 'cubic-bezier(.4,0,.2,1)' });
        const akhir = t + 1500;
        // Interruptible: a tap jumps every animation to its end state, then the invitation opens at once.
        let selesai = false;
        const tutup = () => { if (selesai) return; selesai = true; anim.forEach((a) => { try { a.finish(); } catch {} }); setTimeout(done, 180); };
        s.addEventListener('pointerdown', tutup, { once: true }); addEventListener('keydown', tutup, { once: true });
        setTimeout(tutup, akhir);
      });
    },
    decorate(main, ev) {
      dek(main);
      tombolWarna(main, ev);
      stripAkhir(main, ev);
    },
  };
})();
