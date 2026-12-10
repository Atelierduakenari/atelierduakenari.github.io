// Strip Photobooth: the invitation is the first strip of the event album.
// Opening: a booth machine prints a 4-frame strip of the couple. The strip is drawn by the iPadBooth code itself
// (ipadbooth-acara/inti.js + acara.js + komposisi.js, layout strip4), so its foot (names, date, pattern) is identical
// to the strips guests print at the booth on the day. Schedule, RSVP and gift become strips you swipe sideways.
(() => {
  const BOOTH = '../../ipadbooth-acara/';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // bg / fg / accent / card / text on accent. Ivory first; the sample shows the other three as colour buttons.
  const WARNA = {
    ivory: { nama: 'Ivory', bg: '#F6F1E7', fg: '#2B2421', accent: '#B08D57', card: '#FFFDF8', 'on-accent': '#2B2421' },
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
  async function cetakStrip(ev, skala = 0.5) {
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
      fig.innerHTML = `<div class="sb-akhir-strip" aria-busy="true"></div>
        <figcaption>Ini strip pertama album ${esc(ev.names.join(' & '))}. Strip berikutnya menunggu Anda di booth foto pada hari acara.</figcaption>
        <a class="btn btn-ghost sb-simpan" download="strip-${esc(ev.names.join('-').toLowerCase())}.jpg" hidden>Simpan strip</a>`;
      sec.insertBefore(fig, sec.querySelector('h2')?.nextSibling || sec.firstChild);
    }
    const kotak = fig.querySelector('.sb-akhir-strip'), simpan = fig.querySelector('.sb-simpan');
    const cv = await tunggu(cetakStrip(ev).catch(() => null), 8000);
    kotak.removeAttribute('aria-busy');
    if (!cv) { fig.hidden = true; return; }
    stripTerakhir = cv;
    const url = cv.toDataURL('image/jpeg', 0.88);
    kotak.innerHTML = `<img src="${url}" alt="Strip foto ${esc(ev.names.join(' dan '))} dengan nama di kaki strip" width="300" height="900">`;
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
      <span class="sb-titik" aria-hidden="true">${isi.map(() => '<i></i>').join('')}</span>
      <button type="button" class="sb-geser" data-arah="1" aria-label="Strip berikutnya">›</button></div>`;
    isi[0].before(wadah);
    const d = wadah.querySelector('.sb-dek'), titik = [...wadah.querySelectorAll('.sb-titik i')];
    isi.forEach((s, i) => { s.classList.add('sb-strip'); s.dataset.no = String(i + 1).padStart(2, '0'); s.dataset.judul = judul[s.classList[1]]; d.append(s); });
    const ke = () => Math.round(d.scrollLeft / Math.max(1, isi[0].offsetWidth + 14));
    const tandai = () => titik.forEach((t, i) => t.classList.toggle('aktif', i === ke()));
    d.addEventListener('scroll', tandai, { passive: true }); tandai();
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
    open(stage, ev) {
      return new Promise(async (done) => {
        stage.innerHTML = `<div class="sb-panggung"><div class="sb-mesin" role="img" aria-label="Mesin photobooth mencetak strip foto ${esc(ev.names.join(' dan '))}">
          <div class="sb-mesin-atas"><i class="sb-lampu"></i><span>photobooth</span><span class="sb-no">No. 001</span></div>
          <div class="sb-celah"></div></div><div class="sb-keluar"></div></div>`;
        const s = stage.firstElementChild;
        const cv = await tunggu(cetakStrip(ev).catch(() => null), 6000);
        if (!cv) return setTimeout(done, 400);
        stripTerakhir = cv;
        cv.className = 'sb-kertas'; s.querySelector('.sb-keluar').append(cv);
        requestAnimationFrame(() => requestAnimationFrame(() => s.classList.add('sb-cetak')));
        setTimeout(done, 3600);
      });
    },
    decorate(main, ev) {
      dek(main);
      tombolWarna(main, ev);
      stripAkhir(main, ev);
    },
  };
})();
