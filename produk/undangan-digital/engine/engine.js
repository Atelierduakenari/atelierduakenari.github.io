// Mesin undangan: membaca ?e=<slug>&u=<kode tamu>, memuat data acara + gaya, lalu mengisi halaman.
// Mode DEMO (config kosong): data dari ../events/<slug>.json, RSVP & ucapan disimpan di localStorage HP tamu.
// Mode SUPABASE: semua lewat fungsi RPC di supabase/schema.sql (tamu tidak pernah menulis tabel langsung).
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const qs = new URLSearchParams(location.search);
  const slug = (qs.get('e') || '').replace(/[^a-z0-9-]/gi, '');
  const code = (qs.get('u') || '').replace(/[^a-z0-9]/gi, '').slice(0, 16);
  const cfg = window.UNDANGAN_CONFIG || {};
  const live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- data ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  };
  async function rpc(fn, args) {
    const r = await fetch(`${cfg.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST',
      headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
    return r.status === 204 ? null : r.json();
  }
  const api = live ? {
    async event() { const d = await rpc('get_event', { p_slug: slug, p_code: code || null }); if (!d) throw new Error('not found'); return d; },
    rsvp: (b) => rpc('submit_rsvp', { p_slug: slug, p_code: code || null, p_name: b.name, p_attend: b.attend, p_count: b.count }),
    wish: (b) => rpc('submit_wish', { p_slug: slug, p_code: code || null, p_name: b.name, p_text: b.text, p_anon: b.anon, p_trap: b.trap }),
    wishes: () => rpc('get_wishes', { p_slug: slug }),
  } : {
    async event() {
      const r = await fetch(`../events/${slug}.json`, { cache: 'no-store' });
      if (!r.ok) throw new Error('not found');
      const ev = await r.json();
      // demo_guests: "kode": "Nama"  atau  "kode": { "name", "grp", "max" } (sama dengan kolom guests.name/grp/max_pax)
      const g = (ev.demo_guests || {})[code];
      ev.guest_name = (typeof g === 'string' ? g : g?.name) || null;
      ev.guest_group = (typeof g === 'object' && g?.grp) || null;
      ev.guest_max = (typeof g === 'object' && g?.max) || null;
      return ev;
    },
    async rsvp(b) { await wait(500); store.set(`rsvp:${slug}`, b); },
    async wish(b) {
      await wait(500);
      if (b.trap) return;
      const list = store.get(`wish:${slug}`, []);
      list.unshift({ name: b.anon ? null : b.name, text: b.text, at: new Date().toISOString() });
      store.set(`wish:${slug}`, list.slice(0, 50));
    },
    async wishes() { return [...store.get(`wish:${slug}`, []), ...(ev.demo_wishes || [])]; },
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- helpers ----------
  let ev, guest, theme;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
  const fmtDate = (iso, opt) => new Intl.DateTimeFormat('id-ID', { timeZone: ev.timezone || 'Asia/Makassar', ...opt }).format(new Date(iso));
  const load = (tag, attrs) => new Promise((ok, no) => { const el = Object.assign(document.createElement(tag), attrs); el.onload = ok; el.onerror = no; document.head.appendChild(el); });

  function applyTheme() {
    document.body.classList.add(`theme-${ev.style}`);
    document.documentElement.dataset.motif = ev.style; // same hook as bersama/tema.js, so shared ornaments match
    for (const [k, v] of Object.entries(ev.theme || {})) if (/^[a-z-]+$/.test(k)) document.documentElement.style.setProperty(`--${k}`, v);
    document.title = `${ev.names.join(' & ')} · Undangan`;
    $('meta[name="theme-color"]').content = (ev.theme && ev.theme.bg) || getComputedStyle(document.body).backgroundColor;
  }

  function bind() {
    const names = ev.names.map(esc);
    const vals = {
      label: ev.label || 'Undangan Pernikahan',
      names: names.join(' &amp; '),
      'names-break': `${names[0]}${names[1] ? `<span class="amp">&amp;</span>${names[1]}` : ''}`,
      guest: esc(guest),
      parents: esc(ev.parents || ''),
      'date-long': fmtDate(ev.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      closing: esc(ev.closing || 'Kehadiran dan doa restu Anda adalah hadiah terbaik bagi kami.'),
    };
    document.querySelectorAll('[data-bind]').forEach((el) => {
      const k = el.dataset.bind;
      el.innerHTML = k in vals ? (k === 'label' ? esc(vals[k]) : vals[k]) : esc(get(ev, k));
    });
    document.querySelectorAll('[data-if]').forEach((el) => { el.hidden = !get(ev, el.dataset.if); });
    if (!ev.parents) $('.parents').hidden = true;
    if (ev.kredit === false) $('.credit').hidden = true; // premium packages may hide "dibuat oleh dua kenari"
  }

  function schedule() {
    // schedule[].groups: only guests in those groups see that item; items without groups are for everyone.
    const mine = (s) => !Array.isArray(s.groups) || !s.groups.length || s.groups.includes(ev.guest_group);
    $('#sched').innerHTML = (ev.schedule || []).filter(mine).map((s) => `
      <article class="card">
        <h3>${esc(s.title)}</h3>
        <p>${fmtDate(s.start, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        <p class="muted">${fmtDate(s.start, { hour: '2-digit', minute: '2-digit' })}${s.end ? ` – ${fmtDate(s.end, { hour: '2-digit', minute: '2-digit' })}` : ''} ${esc(ev.tz_label || 'WITA')}</p>
        <p>${esc(s.place)}</p>
        ${s.notes ? `<p class="muted note">${esc(s.notes)}</p>` : ''}
        <a class="btn btn-ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.maps_query || s.place)}">Buka di Google Maps</a>
      </article>`).join('');
    $('#ics').onclick = () => {
      const z = (iso) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//dua kenari//undangan//ID'];
      for (const s of ev.schedule || []) lines.push('BEGIN:VEVENT', `UID:${slug}-${z(s.start)}@duakenari`, `DTSTAMP:${z(new Date().toISOString())}`, `DTSTART:${z(s.start)}`, `DTEND:${z(s.end || s.start)}`, `SUMMARY:${s.title} ${ev.names.join(' & ')}`, `LOCATION:${s.place}`, 'END:VEVENT');
      lines.push('END:VCALENDAR');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' })), download: `${slug}.ics` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
  }

  function countdown() {
    const t = new Date(ev.date).getTime();
    const tick = () => {
      let d = Math.max(0, t - Date.now());
      if (!d) { $('#cd').hidden = true; $('#cd-done').hidden = false; return; }
      const set = (k, v) => { const b = $(`[data-cd="${k}"]`); if (b.textContent !== String(v)) b.innerHTML = `<span class="gulir">${v}</span>`; };
      set('d', Math.floor(d / 864e5)); set('h', Math.floor(d / 36e5) % 24); set('m', Math.floor(d / 6e4) % 60); set('s', Math.floor(d / 1e3) % 60);
    };
    tick(); setInterval(tick, 1000);
  }

  function gift() {
    if (!ev.gift) return;
    $('#gift').innerHTML = ev.gift.map((g, i) => `
      <article class="card"><h3>${esc(g.bank)}</h3><p>${esc(g.holder)}</p><p class="acct" id="acct-${i}">${esc(g.number)}</p>
      <button type="button" class="btn btn-ghost copy" data-copy="${i}">Salin nomor</button></article>`).join('');
    $('#gift').addEventListener('click', async (e) => {
      const b = e.target.closest('[data-copy]'); if (!b) return;
      const txt = $(`#acct-${b.dataset.copy}`).textContent;
      try { await navigator.clipboard.writeText(txt); b.textContent = 'Tersalin ✓'; } catch { b.textContent = 'Salin manual: ' + txt; }
      setTimeout(() => { b.textContent = 'Salin nomor'; }, 2500);
    });
  }

  function rsvp() {
    const f = $('#rsvp-form'), btn = $('#rsvp-btn'), err = $('#rsvp-err'), ok = $('#rsvp-ok');
    if (!code || !ev.guest_name) $('#rsvp-name-wrap').hidden = false;
    // Number of people is capped per guest (guests.max_pax via get_event.guest_max); open links keep a small default.
    // Personal guest without guest_max (older database) = 10, same default as the server; open links = 5.
    const max = Math.max(1, Math.min(20, parseInt(ev.guest_max, 10) || (code && ev.guest_name ? 10 : 5)));
    f.count.innerHTML = Array.from({ length: max }, (_, i) => `<option${i + 1 === Math.min(2, max) ? ' selected' : ''}>${i + 1}</option>`).join('');
    $('#count-max').textContent = `maksimal ${max} orang`;
    const prev = live ? null : store.get(`rsvp:${slug}`, null);
    const sync = () => { $('#count-wrap').hidden = f.attend.value === 'no'; };
    if (prev) { f.attend.value = prev.attend; f.count.value = String(Math.min(prev.count || 1, max)); ok.textContent = 'Jawaban Anda sudah tersimpan. Anda bisa mengubahnya kapan saja.'; ok.hidden = false; btn.textContent = 'Ubah konfirmasi'; }
    f.addEventListener('change', sync); sync();
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); err.hidden = true; ok.hidden = true;
      const name = (ev.guest_name || $('#rsvp-name').value).trim();
      if (!name) { err.textContent = 'Tulis nama Anda dulu.'; err.hidden = false; $('#rsvp-name').focus(); return; }
      if (!f.attend.value) { err.textContent = 'Pilih apakah Anda bisa hadir.'; err.hidden = false; return; }
      btn.disabled = true; btn.textContent = 'Mengirim…';
      try {
        await api.rsvp({ name, attend: f.attend.value, count: f.attend.value === 'yes' ? +f.count.value : 0 });
        ok.textContent = f.attend.value === 'yes' ? 'Terima kasih! Kami tunggu kehadiran Anda.' : 'Terima kasih sudah memberi kabar.';
        ok.hidden = false; btn.textContent = 'Ubah konfirmasi';
      } catch { err.textContent = 'Gagal terkirim. Periksa sinyal lalu coba lagi.'; err.hidden = false; btn.textContent = 'Kirim konfirmasi'; }
      btn.disabled = false;
    });
  }

  // Optional sections, shown only when the event fills them in.
  const safeUrl = (u, rel) => (typeof u === 'string' && (/^https:\/\//.test(u) || (rel && /^(\.\.\/|\/(?!\/))[^:]*$/.test(u))) ? u : null);
  function extras() {
    const story = (ev.story || []).filter((x) => x && x.title);
    if (story.length) {
      $('#story').innerHTML = story.map((x) => `<li>${x.date ? `<span class="when">${esc(x.date)}</span>` : ''}<h3>${esc(x.title)}</h3>${x.text ? `<p>${esc(x.text)}</p>` : ''}</li>`).join('');
      $('.sec.story').hidden = false;
    }
    const pics = (ev.gallery || []).filter((g) => g && safeUrl(g.src, true));
    if (pics.length) {
      $('#gal').innerHTML = pics.map((g, i) => `<figure><button type="button" class="gal-open" data-i="${i}" aria-label="Perbesar foto ${i + 1}">${img(g)}</button>${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('');
      $('#lb-track').innerHTML = pics.map((g) => img(g)).join('');
      const lb = $('#lightbox');
      $('#gal').addEventListener('click', (e) => {
        const b = e.target.closest('.gal-open'); if (!b) return;
        lb.showModal();
        const t = $('#lb-track'); t.scrollTo({ left: t.clientWidth * +b.dataset.i, behavior: 'instant' });
      });
      $('#lb-close').onclick = () => lb.close();
      lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
      $('.sec.gallery').hidden = false;
    }
    const parts = [];
    const dc = ev.dress_code;
    if (dc && (dc.text || dc.colors?.length)) {
      const sw = (dc.colors || []).filter((c) => /^#[0-9a-f]{3,8}$/i.test(c)).map((c) => `<span class="swatch" style="background:${c}" title="${c}"></span>`).join('');
      parts.push(`<article class="card"><h3>Dress code</h3>${dc.text ? `<p>${esc(dc.text)}</p>` : ''}${sw ? `<p class="swatches" aria-hidden="true">${sw}</p>` : ''}</article>`);
    }
    if (ev.rules?.length) parts.push(`<article class="card"><h3>Mohon diperhatikan</h3><ul class="rules">${ev.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></article>`);
    const live = ev.livestream && safeUrl(ev.livestream.url);
    if (live) parts.push(`<article class="card"><h3>Siaran langsung</h3><p class="muted">${esc(ev.livestream.note || 'Bagi yang berhalangan hadir, ikuti acaranya dari rumah.')}</p>
      <a class="btn btn-ghost" target="_blank" rel="noopener" href="${esc(live)}">${esc(ev.livestream.label || 'Tonton siaran langsung')}</a></article>`);
    if (parts.length) { $('#guide').innerHTML = parts.join(''); $('.sec.guide').hidden = false; }
    // Jump menu (themes with an explorable desk already have their own navigation).
    if (!theme.hub) {
      const links = [['h-sched', 'Acara', '.sec.schedule'], ['h-guide', 'Info tamu', '.sec.guide'], ['h-rsvp', 'RSVP', '.sec.rsvp'], ['h-wish', 'Ucapan', '.sec.wishes'], ['h-gal', 'Galeri', '.sec.gallery']]
        .filter(([, , sel]) => !$(sel).hidden);
      $('#jump').innerHTML = links.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('');
      $('#jump').hidden = false;
    }
  }

  // Photo-led layout. ev.photos = { cover, hero, countdown, venue, closing }, ev.couple = [{ full_name, parents, photo }].
  // Each photo is { src, alt, pos?, w?, h? }; pos is a CSS object-position like "50% 30%". Without photos the old layout stays.
  const img = (f, eager) => {
    const src = f && safeUrl(f.src, true); if (!src) return '';
    const pos = /^\d{1,3}% \d{1,3}%$/.test(f.pos || '') ? ` style="object-position:${f.pos}"` : '';
    return `<img src="${esc(src)}" alt="${esc(f.alt || '')}" width="${+f.w || 1080}" height="${+f.h || 1440}"${pos} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  };
  // Identity motif: one frame shape per style (theme.bingkai, path in a 0..1 box), used for every portrait.
  const BINGKAI = 'M0 1V.34C0 .15.22 0 .5 0S1 .15 1 .34V1Z';
  const bingkai = (f, eager) => (img(f, eager) ? `${img(f, eager)}<svg class="bingkai-garis" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true"><path d="${theme.bingkai || BINGKAI}" vector-effect="non-scaling-stroke"/></svg>` : '');
  const latarFoto = (sec, f) => { const src = f && safeUrl(f.src, true); if (!src) return; sec.style.setProperty('--foto', `url("${src.replace(/["\\()]/g, '')}")`); sec.classList.add('ber-foto'); };
  function photos() {
    const p = ev.photos || {};
    document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="bingkai-clip" clipPathUnits="objectBoundingBox"><path d="${theme.bingkai || BINGKAI}"/></clipPath></svg>`);
    if (img(p.cover) && !document.body.classList.contains('ad-aktif')) {
      $('#cover').insertAdjacentHTML('afterbegin', img(p.cover, true).replace('<img ', '<img class="cover-foto" '));
      $('#cover').classList.add('ber-foto');
    }
    if (img(p.hero)) { $('#hero-foto').innerHTML = bingkai(p.hero); $('#hero-foto').hidden = false; }
    const couple = (ev.couple || []).filter((c) => c && c.full_name);
    if (couple.length) {
      $('#couple-row').innerHTML = couple.map((c) => `<article class="mempelai">${c.photo ? `<figure class="bingkai">${bingkai(c.photo)}</figure>` : ''}
        <h3>${esc(c.full_name)}</h3>${c.parents ? `<p class="muted">${esc(c.parents)}</p>` : ''}</article>`).join('');
      $('#couple').hidden = false; $('.hero .parents').hidden = true;
    }
    latarFoto($('.sec.countdown'), p.countdown);
    latarFoto($('.sec.closing'), p.closing);
    if (img(p.venue)) $('#sched').insertAdjacentHTML('beforebegin', `<figure class="sched-foto">${img(p.venue)}</figure>`);
    // Names appear letter by letter once (screen readers get the plain names from aria-label).
    const h = $('#h-names'); h.setAttribute('aria-label', ev.names.join(' dan '));
    let i = 0;
    h.querySelectorAll('*').forEach((el) => el.setAttribute('aria-hidden', 'true'));
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) n.replaceWith(...[...n.textContent].map((ch) => Object.assign(document.createElement('span'), { className: 'huruf', textContent: ch, style: `--i:${i++}`, ariaHidden: 'true' })));
      else walk(n);
    });
    walk(h);
  }

  // Personal check-in QR (only for guests with a code). Generated on the device by engine/qr.js: the code never leaves it.
  function qrCheckin() {
    if (!code || !ev.guest_name || !window.DK_QR) return;
    try {
      const url = `${location.origin}${location.pathname}?e=${slug}&u=${code}`;
      $('#qr').innerHTML = window.DK_QR.svg(url, { label: `QR check-in untuk ${esc(guest)}` });
      $('#qr-wrap').hidden = false;
    } catch (e) { console.warn(e); }
  }

  async function wishes() {
    const list = $('#wish-list'), empty = $('#wish-empty');
    const render = (arr) => {
      list.innerHTML = arr.map((w) => `<li><b>${esc(w.name || 'Tamu')}</b><p>${esc(w.text)}</p></li>`).join('');
      empty.hidden = arr.length > 0;
    };
    list.innerHTML = '<li class="muted">Memuat ucapan…</li>';
    try { render(await api.wishes()); } catch { list.innerHTML = ''; empty.textContent = 'Ucapan belum bisa dimuat. Coba muat ulang halaman.'; empty.hidden = false; }
    const f = $('#wish-form'), btn = $('#wish-btn'), err = $('#wish-err'), ta = $('#wish-text');
    if (!code || !ev.guest_name) $('#wish-name-wrap').hidden = false;
    ta.addEventListener('input', () => { $('#wish-left').textContent = 280 - ta.value.length; });
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); err.hidden = true;
      const name = (ev.guest_name || $('#wish-name').value).trim(), text = ta.value.trim();
      if (!name) { err.textContent = 'Tulis nama Anda dulu.'; err.hidden = false; $('#wish-name').focus(); return; }
      if (text.length < 2) { err.textContent = 'Ucapan masih kosong.'; err.hidden = false; ta.focus(); return; }
      btn.disabled = true; btn.textContent = 'Mengirim…';
      try {
        await api.wish({ name, text, anon: $('#wish-anon').checked, trap: $('#wish-web').value });
        ta.value = ''; $('#wish-left').textContent = 280;
        render(await api.wishes());
      } catch { err.textContent = 'Gagal terkirim. Periksa sinyal lalu coba lagi.'; err.hidden = false; }
      btn.disabled = false; btn.textContent = 'Kirim ucapan';
    });
  }

  function share() {
    // Share via the style's preview page (u/s/<style>.html) so WhatsApp shows that style's cover image.
    const url = new URL(`s/${ev.style}.html?e=${slug}`, location.href).href;
    $('#wa-share').href = `https://wa.me/?text=${encodeURIComponent(`Undangan ${ev.names.join(' & ')}: ${url}`)}`;
  }

  function music() {
    // The owner's own song (ev.music: a file in /musik or a full URL) wins over a theme's built-in tune.
    let m = theme.music;
    if (ev.music) {
      const a = new Audio(ev.music); a.loop = true; a.preload = 'none';
      m = { start: () => a.play().catch(() => {}), stop: () => a.pause() };
    }
    if (!m) return;
    const b = $('#music'); b.hidden = false;
    let on = true;
    b.onclick = () => { on = !on; on ? m.start() : m.stop(); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Matikan musik' : 'Nyalakan musik'); };
    m.start();
  }

  // Optional explorable board (theme.hub): drawn objects on the theme's art jump to existing sections.
  function hub() {
    const h = theme.hub;
    if (!h) return;
    const board = $('#hub-board'), back = $('#to-hub'), seen = new Set();
    const target = (t) => { const el = $(`.sec.${t}`); return el && !el.hidden ? el : null; };
    if (h.title) $('#h-hub').textContent = h.title;
    if (h.hint) $('#hub-hint').textContent = h.hint;
    board.innerHTML = `<img src="../themes/${ev.style}/${h.art}" alt="${esc(h.alt || '')}">` + h.spots.filter((s) => target(s.to)).map((s) =>
      `<button type="button" class="hub-spot" data-to="${s.to}" style="left:${s.x}%;top:${s.y}%;width:${s.w}%;height:${s.h}%"><span class="hub-tag">${esc(s.label)}</span></button>`).join('');
    board.addEventListener('click', (e) => {
      const b = e.target.closest('.hub-spot'); if (!b) return;
      seen.add(b.dataset.to); b.classList.add('seen'); b.setAttribute('aria-label', `${b.textContent} (sudah dibuka)`);
      back.hidden = false;
      target(b.dataset.to).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    back.addEventListener('click', (e) => { e.preventDefault(); $('#hub').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    $('#hub').hidden = false;
  }

  async function open() {
    $('#open').disabled = true;
    const stage = $('#stage');
    if (!reduce && theme.open) { stage.hidden = false; try { await theme.open(stage, ev, guest); } catch {} }
    stage.hidden = true; stage.innerHTML = '';
    $('#cover').hidden = true; $('#main').hidden = false;
    theme.decorate?.($('#main'), ev);
    $('#main').focus({ preventScroll: true }); scrollTo(0, 0);
    music();
  }

  async function boot() {
    try {
      if (!slug) throw new Error('no slug');
      ev = await api.event();
      guest = ev.guest_name || 'Tamu Undangan';
      applyTheme();
      await load('link', { rel: 'stylesheet', href: `../themes/${ev.style}/theme.css` });
      await load('script', { src: `../themes/${ev.style}/theme.js` });
      theme = window.UNDANGAN_THEME || {};
      // Layered scenes, particles, scroll reveal (engine/adegan.js); styles without pictures keep their look.
      if (window.DK_ADEGAN) await window.DK_ADEGAN.pasang(ev, theme).catch((e) => console.warn(e));
      if (theme.fonts) await load('link', { rel: 'stylesheet', href: theme.fonts }).catch(() => {});
      await document.fonts?.ready;
      bind(); photos(); schedule(); countdown(); gift(); rsvp(); qrCheckin(); wishes(); share(); extras(); hub();
      if (theme.openLabel) $('#open').textContent = theme.openLabel;
      theme.cover?.($('#cover'), ev);
      $('#contoh').hidden = !ev.is_sample;
      $('#loading').hidden = true; $('#cover').hidden = false;
      $('#open').addEventListener('click', open);
    } catch (e) {
      console.warn(e);
      $('#loading').hidden = true; $('#failed').hidden = false;
    }
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
