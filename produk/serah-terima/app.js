// Serah Terima Kenangan. Alamat: ?d=<token>. Satu ekosistem dengan produk lain:
// config.js, data acara, dan gaya tema diambil dari undangan-digital/.
// Mode CONTOH bila config kosong: ?d=<slug acara contoh> (mis. contoh-jawa), acara dari undangan-digital/events/<slug>.json,
// daftar file dari contoh/<slug>.json.
(() => {
  const U = '../undangan-digital/';
  const C = window.UNDANGAN_CONFIG || {};
  const LIVE = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const token = params.get('d') || (LIVE ? '' : 'contoh-jawa');
  const PAGE = 24;
  let demo, data, photos = [], shown = 0, lbIndex = 0;

  const show = (el, on = true) => { el.hidden = !on; };
  function fail(msg) { $('#state').innerHTML = `<p>${msg}</p>`; show($('#state')); }

  // ---------- data ----------
  async function rpc(name, args) {
    const r = await fetch(`${C.SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${C.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error('rpc');
    return r.json();
  }
  async function getCover() {
    if (LIVE) return rpc('delivery_cover', { p_token: token });
    const get = (url) => fetch(url, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const [ev, files] = await Promise.all([get(`${U}events/${token}.json`), get(`contoh/${token}.json`)]);
    if (!ev || !files) return null;
    const event = { label: ev.label, names: ev.names, date: ev.date, timezone: ev.timezone, tz_label: ev.tz_label, theme: ev.theme || {}, style: ev.style, paket: ev.paket };
    demo = { pin: files.pin, data: { event, manifest: files.manifest, drive_url: files.drive_url, status: 'ready', purge_after: files.purge_after } };
    return { label: ev.label, names: ev.names, theme: event.theme, style: ev.style };
  }
  async function unlock(pin) {
    if (LIVE) return rpc('open_delivery', { p_token: token, p_pin: pin });
    return pin === demo.pin ? demo.data : { error: 'pin', left: 4 };
  }

  // ---------- file: id Drive atau src lokal (contoh) ----------
  const fileUrl = (f) => f.src || `https://drive.google.com/uc?export=download&id=${encodeURIComponent(f.id)}`;
  const thumbUrl = (f, w = 800) => f.thumb || f.src || `https://drive.google.com/thumbnail?id=${encodeURIComponent(f.id)}&sz=w${w}`;
  const mb = (n) => (n ? `${(n / 1048576).toFixed(n > 1e8 ? 0 : 1).replace('.', ',')} MB` : '');
  const dur = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  const names = (ev) => (ev.names || []).join(' & ');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // ---------- tema: satu acara = satu tema (KONVENSI) lewat bersama/tema.js ----------
  // Acara lama yang theme-nya belum berisi warna: warna & huruf diambil dari gaya undangannya, motif = gaya.
  async function temaAcara(t = {}, style) {
    const tema = { ...(t || {}) };
    if (!tema.motif && /^[a-z0-9-]{2,30}$/.test(style || '')) tema.motif = style;
    if (!tema.bg && /^[a-z0-9-]{2,30}$/.test(tema.motif || '')) {
      const css = await fetch(`${U}themes/${tema.motif}/theme.css`).then((r) => (r.ok ? r.text() : '')).catch(() => '');
      const warna = (v) => (css.match(new RegExp(`--${v}:\\s*(#[0-9A-Fa-f]{6})`)) || [])[1];
      const huruf = (v) => (css.match(new RegExp(`--${v}:\\s*'([^']+)'`)) || [])[1];
      for (const k of ['bg', 'fg', 'accent', 'card']) tema[k] ??= warna(k);
      tema.font_display ??= huruf('font-display');
      tema.font_body ??= huruf('font-body');
    }
    return tema;
  }
  const terang = (hex) => { const n = parseInt(String(hex).slice(1, 7), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6; };
  let tertema = false;
  async function applyTheme(t, style) {
    if (tertema || !window.DK_TEMA) return;
    tertema = true;
    const r = window.DK_TEMA.terapkan(await temaAcara(t, style));
    document.documentElement.style.setProperty('--on-accent', terang(r.accent) ? '#1C1A19' : '#FFFFFF');
    $('meta[name="theme-color"]').content = r.bg;
  }

  // ---------- paket: hanya layanan yang dibeli (events.config.paket, katalog di bersama/paket.json) ----------
  function layananDibeli(p) {
    if (!p || typeof p !== 'object') return null; // acara tanpa data paket: tampilkan semua yang ada
    const tambahan = (k, id) => Array.isArray(p[k]?.tambahan) && p[k].tambahan.includes(id);
    const s = new Set();
    if (p['buku-tamu-digital']) { s.add('guestbook'); s.add('poster'); }
    if (p['ipadbooth-acara'] || p['qr-digicam']) s.add('album');
    if (p['telepon-pesan-suara']) s.add('voice');
    if (tambahan('telepon-pesan-suara', 'film-suara') || tambahan('ipadbooth-acara', 'video')) s.add('film');
    return s;
  }

  // ---------- layar PIN ----------
  function renderGate(cover) {
    $('#g-names').textContent = names(cover);
    document.title = `Kenangan ${names(cover)}`;
    show($('#state'), false); show($('#gate'));
    $('#pin').focus({ preventScroll: true });
    $('#pin').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 6); });
    $('#pin-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = $('#pin').value, msg = $('#pin-msg'), btn = e.submitter || $('#pin-form button');
      if (!/^\d{6}$/.test(pin)) { msg.textContent = 'PIN terdiri dari 6 angka.'; return; }
      btn.disabled = true; msg.textContent = '';
      try {
        const res = await unlock(pin);
        if (!res || res.error === 'not_found') msg.textContent = 'Halaman ini tidak ditemukan.';
        else if (res.error === 'locked') msg.textContent = 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.';
        else if (res.error === 'pin') msg.textContent = `PIN belum cocok. Sisa ${res.left} kali percobaan.`;
        else { try { sessionStorage.setItem(`st:${token}`, JSON.stringify(res)); } catch {} render(res); }
      } catch { msg.textContent = navigator.onLine ? 'Gagal terhubung. Coba lagi sebentar.' : 'Tidak ada internet. Sambungkan dulu, lalu coba lagi.'; }
      btn.disabled = false;
    });
  }

  // ---------- isi ----------
  function render(res) {
    data = res;
    const ev = res.event; let m = res.manifest || {};
    applyTheme(ev.theme, ev.style);
    show($('#gate'), false); show($('#state'), false); show($('#isi'));
    $('#h-names').textContent = names(ev);
    document.title = `Kenangan ${names(ev)}`;
    if (ev.date) {
      const d = new Date(ev.date);
      $('#h-date').textContent = (ev.label ? `${ev.label.replace(/^undangan\s+/i, '')} · ` : '') + d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: ev.timezone || 'Asia/Makassar' });
    }
    const coverPhoto = m.album?.cover || m.album?.photos?.[0];
    if (coverPhoto) { $('#h-photo-box').replaceChildren(Object.assign(new Image(), { src: thumbUrl(coverPhoto, 900), alt: 'Foto kenangan' })); show($('#h-photo-box')); }
    const chips = [], beli = layananDibeli(ev.paket), boleh = (k) => !beli || beli.has(k);
    const add = (id, label) => { show($(`#${id}`)); chips.push(`<a href="#${id}">${label}</a>`); };
    if (boleh('film') && m.film?.file) { add('film', 'Film ucapan'); renderFilm(m.film); }
    if (boleh('guestbook') && (m.guestbook?.pdf || m.guestbook?.pages?.length)) { add('guestbook', 'Buku tamu'); renderBook(m.guestbook); }
    if (boleh('album') && m.album?.photos?.length) { add('album', 'Album foto'); renderAlbum(m.album); }
    if (boleh('voice') && m.voice?.length) { add('voice', 'Surat suara'); renderVoice(m.voice); }
    if (boleh('poster') && m.poster?.length) { add('poster', 'Poster'); renderPoster(m.poster); }
    if (!boleh('album')) m = { ...m, album: undefined }; // kartu terima kasih tanpa foto & link album
    chips.push('<a href="#thanks">Kartu terima kasih</a>');
    $('#chips').innerHTML = chips.join('');
    renderDrive(res);
    renderCard(ev, m);
    $('#isi').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function renderFilm(f) {
    const box = $('#film-box');
    if (f.file.src) box.innerHTML = `<video controls playsinline preload="metadata" ${f.poster ? `poster="${esc(f.poster.src)}"` : ''} src="${esc(f.file.src)}"></video>`;
    else box.innerHTML = `<iframe src="https://drive.google.com/file/d/${encodeURIComponent(f.file.id)}/preview" allow="autoplay; fullscreen" allowfullscreen title="Film ucapan" loading="lazy"></iframe>`;
    const a = $('#film-dl'); a.href = fileUrl(f.file);
    a.textContent = `Unduh film${f.duration ? ` · ${dur(f.duration)}` : ''}${f.file.size ? ` · ${mb(f.file.size)}` : ''}`;
  }

  function renderBook(g) {
    const pages = g.pages || [], book = $('#book');
    if (!pages.length) { show(book, false); show($('#book-ctrl'), false); }
    book.innerHTML = pages.map((p, i) => `<div class="page"><img src="${esc(thumbUrl(p, 1200))}" alt="Halaman ${i + 1}" loading="${i < 2 ? 'eager' : 'lazy'}"></div>`).join('');
    const label = $('#book-page'), prev = $('#book-prev'), next = $('#book-next');
    const step = () => book.firstElementChild?.getBoundingClientRect().width + 16 || 1;
    const cur = () => Math.round(book.scrollLeft / step());
    const update = () => { const i = cur(); label.textContent = `Halaman ${i + 1} dari ${pages.length}`; prev.disabled = i === 0; next.disabled = i >= pages.length - 1; };
    book.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    prev.onclick = () => book.scrollBy({ left: -step(), behavior: 'smooth' });
    next.onclick = () => book.scrollBy({ left: step(), behavior: 'smooth' });
    book.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') next.click(); if (e.key === 'ArrowLeft') prev.click(); });
    update();
    if (g.pdf) { const a = $('#book-pdf'); a.href = fileUrl(g.pdf); a.textContent = `Unduh PDF siap cetak${g.pdf.size ? ` · ${mb(g.pdf.size)}` : ''}`; }
    else show($('#book-pdf'), false);
    // Flipbook asli dari produk Buku Tamu Digital (selama acaranya masih aktif).
    if (g.web) $('#book-pdf').insertAdjacentHTML('afterend', `<a class="btn" href="${esc(g.web)}" target="_blank" rel="noopener">Buka flipbook lengkap</a>`);
  }

  function renderAlbum(al) {
    photos = al.photos;
    $('#album-info').textContent = `${al.count || photos.length} foto dari photobooth dan kamera tamu`;
    const zip = $('#zip');
    if (al.zip) { zip.href = fileUrl(al.zip); zip.textContent = `Unduh semua foto (ZIP${al.zip.size ? ` · ${mb(al.zip.size)}` : ''})`; } else show(zip, false);
    $('#more').onclick = morePhotos;
    morePhotos();
    $('#grid').addEventListener('click', (e) => { const b = e.target.closest('button[data-i]'); if (b) openLb(+b.dataset.i); });
  }
  function morePhotos() {
    const html = photos.slice(shown, shown + PAGE).map((p, k) =>
      `<li><button type="button" data-i="${shown + k}" aria-label="Lihat foto ${shown + k + 1}"><img src="${esc(thumbUrl(p, 600))}" alt="" loading="lazy"></button></li>`).join('');
    $('#grid').insertAdjacentHTML('beforeend', html);
    shown = Math.min(photos.length, shown + PAGE);
    show($('#more'), shown < photos.length);
  }
  function openLb(i) {
    lbIndex = (i + photos.length) % photos.length;
    const p = photos[lbIndex];
    $('#lb-frame').replaceChildren(Object.assign(new Image(), { src: thumbUrl(p, 1600), alt: `Foto ${lbIndex + 1} dari ${photos.length}` }));
    $('#lb-dl').href = fileUrl(p);
    if (!$('#lightbox').open) $('#lightbox').showModal();
  }
  $('#lb-prev').onclick = () => openLb(lbIndex - 1);
  $('#lb-next').onclick = () => openLb(lbIndex + 1);
  $('#lb-close').onclick = () => $('#lightbox').close();
  $('#lightbox').addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') openLb(lbIndex - 1); if (e.key === 'ArrowRight') openLb(lbIndex + 1); });
  let touchX = null;
  $('#lightbox').addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  $('#lightbox').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) openLb(lbIndex + (dx < 0 ? 1 : -1));
  });

  const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  function renderVoice(list) {
    const player = $('#player'), ol = $('#voices');
    ol.innerHTML = list.map((v, i) => `
      <li class="voice">
        <button class="play" type="button" data-i="${i}" aria-label="Putar pesan dari ${esc(v.guest || 'tamu')}">${ICON_PLAY}</button>
        <div><p class="voice-name">${esc(v.guest || 'Tamu tanpa nama')}</p><p class="voice-meta">${v.duration ? dur(v.duration) : 'Pesan suara'}</p></div>
        <a class="voice-dl" href="${esc(fileUrl(v.file))}" download aria-label="Unduh pesan dari ${esc(v.guest || 'tamu')}">Unduh</a>
        <div class="voice-bar"><i></i></div>
      </li>`).join('');
    let cur = -1;
    const btn = (i) => ol.querySelector(`.play[data-i="${i}"]`);
    const setIcon = (i, playing) => { const b = btn(i); if (b) { b.innerHTML = playing ? ICON_PAUSE : ICON_PLAY; b.setAttribute('aria-label', `${playing ? 'Jeda' : 'Putar'} pesan dari ${list[i].guest || 'tamu'}`); } };
    ol.addEventListener('click', (e) => {
      const b = e.target.closest('.play'); if (!b) return;
      const i = +b.dataset.i;
      if (i === cur && !player.paused) { player.pause(); return; }
      if (i !== cur) { if (cur >= 0) setIcon(cur, false); cur = i; player.src = fileUrl(list[i].file); }
      player.play().catch(() => {});
    });
    player.addEventListener('play', () => setIcon(cur, true));
    player.addEventListener('pause', () => setIcon(cur, false));
    player.addEventListener('timeupdate', () => {
      const bar = btn(cur)?.closest('.voice').querySelector('.voice-bar i');
      if (bar && player.duration) bar.style.width = `${(player.currentTime / player.duration) * 100}%`;
    });
    player.addEventListener('ended', () => { setIcon(cur, false); if (cur + 1 < list.length) btn(cur + 1).click(); });
  }

  function renderPoster(list) {
    $('#posters').innerHTML = list.map((p) => `
      <figure class="poster-card" style="margin:0">
        <img src="${esc(thumbUrl(p.preview || p.file, 1200))}" alt="${esc(p.title || 'Poster kenangan')}" loading="lazy">
        <div class="row"><a class="btn btn-primary" href="${esc(fileUrl(p.file))}" download>Unduh ${esc(p.title || 'poster')} siap cetak${p.file.size ? ` · ${mb(p.file.size)}` : ''}</a>
        ${p.web ? `<a class="btn" href="${esc(p.web)}" target="_blank" rel="noopener">Lihat di Buku Tamu</a>` : ''}</div>
      </figure>`).join('');
  }

  function renderDrive(res) {
    const link = $('#drive-link');
    if (res.drive_url) link.href = res.drive_url; else show(link, false);
    const when = res.purge_after && new Date(res.purge_after).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    $('#drive-note').textContent = res.status === 'purged'
      ? 'Semua file kini hanya tersimpan di Google Drive kalian. Simpan juga salinannya di HP atau laptop.'
      : `File asli juga ada di server kami sampai ${when || 'masa simpan berakhir'}. Setelah itu hanya ada di Google Drive, jadi sebaiknya unduh juga salinannya.`;
  }

  // ---------- kartu terima kasih ----------
  function renderCard(ev, m) {
    const cv = $('#card'), ctx = cv.getContext('2d'), msgEl = $('#card-msg');
    const css = getComputedStyle(document.documentElement);
    const v = (k) => css.getPropertyValue(k).trim();
    const albumUrl = m.album?.folder_url || '';
    msgEl.value = 'Terima kasih sudah hadir dan mendoakan kami. Kehadiran kalian membuat hari itu lengkap.';
    let photo = null;
    const cover = m.album?.cover || m.album?.photos?.[0];
    if (cover) {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => { photo = img; draw(); };
      img.src = thumbUrl(cover, 1200);
    }
    function wrap(text, maxW) {
      const words = text.split(/\s+/), lines = []; let line = '';
      for (const w of words) { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
      if (line) lines.push(line); return lines;
    }
    function draw() {
      const W = 1080, H = 1350, bg = v('--bg'), fg = v('--fg'), ac = v('--accent'), fd = v('--font-display'), fb = v('--font-body');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = ac; ctx.lineWidth = 2; ctx.strokeRect(40, 40, W - 80, H - 80);
      ctx.lineWidth = 1; ctx.strokeRect(54, 54, W - 108, H - 108);
      // foto dalam lengkung
      const ax = 290, ay = 120, aw = 500, ah = 560;
      ctx.save(); ctx.beginPath();
      ctx.moveTo(ax, ay + ah); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, ay + ah); ctx.closePath();
      ctx.clip();
      if (photo) {
        const s = Math.max(aw / photo.width, ah / photo.height);
        ctx.drawImage(photo, ax + (aw - photo.width * s) / 2, ay + (ah - photo.height * s) / 2, photo.width * s, photo.height * s);
      } else { ctx.fillStyle = v('--soft') || ac; ctx.fillRect(ax, ay, aw, ah); }
      ctx.restore();
      ctx.textAlign = 'center'; ctx.fillStyle = ac;
      ctx.font = `500 30px ${fb}`; ctx.letterSpacing = '10px';
      ctx.fillText('TERIMA KASIH', W / 2 + 5, 770);
      ctx.letterSpacing = '0px';
      ctx.fillStyle = fg; ctx.font = `400 96px ${fd}`;
      ctx.fillText(names(ev), W / 2, 880, W - 160);
      ctx.font = `400 36px ${fb}`; ctx.fillStyle = fg;
      wrap(msgEl.value.trim(), 820).slice(0, 4).forEach((l, i) => ctx.fillText(l, W / 2, 980 + i * 54));
      if (ev.date) {
        ctx.fillStyle = ac; ctx.font = `500 26px ${fb}`; ctx.letterSpacing = '4px';
        ctx.fillText(new Date(ev.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: ev.timezone || 'Asia/Makassar' }).toUpperCase(), W / 2, 1210);
        ctx.letterSpacing = '0px';
      }
      ctx.globalAlpha = .55; ctx.fillStyle = fg; ctx.font = `400 20px ${fb}`;
      ctx.fillText('dibuat oleh dua kenari', W / 2, 1270); ctx.globalAlpha = 1;
    }
    document.fonts.ready.then(draw);
    msgEl.addEventListener('input', draw);
    const blob = () => new Promise((ok) => { try { cv.toBlob(ok, 'image/png'); } catch { photo = null; draw(); cv.toBlob(ok, 'image/png'); } });
    const shareText = () => `${msgEl.value.trim()}\n\n${names(ev)}${albumUrl ? `\n\nLihat foto-foto acara kami: ${albumUrl}` : ''}`;
    const download = async () => {
      const b = await blob(); const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'kartu-terima-kasih.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $('#card-dl').onclick = download;
    $('#card-share').onclick = async () => {
      const b = await blob(); const file = new File([b], 'kartu-terima-kasih.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], text: shareText() }); return; } catch (e) { if (e.name === 'AbortError') return; } }
      await download();
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText())}`, '_blank', 'noopener');
    };
  }

  // ---------- mulai ----------
  (async () => {
    if (!/^[a-z0-9-]{6,64}$/.test(token)) return fail('Link ini tidak lengkap. Buka lagi link dari pesan WhatsApp kami.');
    show($('#sample'), !LIVE);
    if (!LIVE) $('.gate-help').textContent = 'Mode contoh: PIN-nya 123456.';
    try {
      const cover = await getCover();
      if (!cover) return fail('Halaman kenangan ini tidak ditemukan atau belum siap.');
      await applyTheme(cover.theme, cover.style);
      let cached = null; try { cached = JSON.parse(sessionStorage.getItem(`st:${token}`)); } catch {}
      if (cached?.event) return render(cached);
      // Hanya mode CONTOH: ?pin=123456 langsung membuka (untuk uji & screenshot). Mode live selalu minta PIN.
      if (!LIVE && params.get('pin') === demo.pin) return render(demo.data);
      renderGate(cover);
    } catch {
      fail(navigator.onLine ? 'Gagal memuat. Coba muat ulang halaman.' : 'Tidak ada internet. Sambungkan dulu, lalu muat ulang.');
    }
  })();
})();
