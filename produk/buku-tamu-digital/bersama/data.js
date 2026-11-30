// Lapisan data bersama Buku Tamu Digital.
// LIVE (undangan-digital/config.js terisi): semua lewat RPC Supabase (submit_wish milik Undangan + gb_* di supabase/guestbook.sql).
// DEMO (config kosong): acara dari undangan-digital/events/<slug>.json, ucapan di localStorage browser ini.
//   Ucapan dari halaman undangan (localStorage wish:<slug>) ikut tampil, persis seperti satu tabel `wishes` di mode live.
window.BT = (() => {
  const U = '../../undangan-digital/';
  const qs = new URLSearchParams(location.search);
  const slug = (qs.get('e') || '').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const key = (qs.get('k') || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
  const cfg = window.UNDANGAN_CONFIG || {};
  const live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  };
  const load = (tag, attrs) => new Promise((ok, no) => { const el = Object.assign(document.createElement(tag), attrs); el.onload = ok; el.onerror = no; document.head.appendChild(el); });

  async function rpc(fn, args) {
    const r = await fetch(`${cfg.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', cache: 'no-store',
      headers: { apikey: cfg.SUPABASE_ANON_KEY, Authorization: `Bearer ${cfg.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
    return r.status === 204 ? null : r.json();
  }

  // ---------- acara ----------
  let ev;
  async function event() {
    if (!slug) throw new Error('no slug');
    if (live) { ev = await rpc('get_event', { p_slug: slug, p_code: null }); if (!ev) throw new Error('not found'); }
    else {
      // Dengan server: file JSON undangan. Dibuka klik dua kali (file://): salinan contoh di contoh.js.
      ev = await fetch(`${U}events/${slug}.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (!ev && window.BT_CONTOH?.[slug]) ev = JSON.parse(JSON.stringify(window.BT_CONTOH[slug]));
      if (!ev) throw new Error('not found');
    }
    ev.names = ev.names || ['', ''];
    ev.guestbook = ev.guestbook || {};
    return ev;
  }

  // Tema = gaya undangan (theme.css) + warna/huruf klien dari config.theme. Hasilnya juga dikembalikan untuk canvas.
  async function look(withEngine = false) {
    const style = /^[a-z0-9-]+$/.test(ev.style || '') ? ev.style : 'minimal';
    document.body.classList.add(`theme-${style}`);
    if (withEngine) await load('link', { rel: 'stylesheet', href: `${U}engine/engine.css` }).catch(() => {});
    await load('link', { rel: 'stylesheet', href: `${U}themes/${style}/theme.css` }).catch(() => {});
    window.UNDANGAN_THEME = null;
    await load('script', { src: `${U}themes/${style}/theme.js` }).catch(() => {});
    const fonts = [window.UNDANGAN_THEME?.fonts].filter(Boolean);
    const t = ev.theme || {}, s = document.body.style;
    for (const k of ['bg', 'fg', 'accent', 'card', 'muted']) if (/^#[0-9a-f]{3,8}$/i.test(t[k] || '')) s.setProperty(`--${k}`, t[k]);
    for (const [k, v] of [['font_display', '--font-display'], ['font_body', '--font-body']]) {
      if (!/^[A-Za-z0-9 ]{2,40}$/.test(t[k] || '')) continue;
      fonts.push(`https://fonts.googleapis.com/css2?family=${t[k].trim().replace(/ /g, '+')}:wght@400;600&display=swap`);
      s.setProperty(v, `'${t[k]}', ${k === 'font_display' ? 'serif' : 'system-ui, sans-serif'}`);
    }
    await Promise.all(fonts.map((href) => load('link', { rel: 'stylesheet', href }).catch(() => {})));
    await Promise.race([document.fonts?.ready, wait(2500)]);
    const cs = getComputedStyle(document.body), v = (n, d) => cs.getPropertyValue(n).trim() || d;
    const L = {
      style, bg: v('--bg', '#FFFFFF'), fg: v('--fg', '#1C1A19'), accent: v('--accent', '#8A6D3B'), card: v('--card', '#F6F3EE'),
      muted: v('--muted', '#6B6460'), fontDisplay: v('--font-display', 'Georgia, serif'), fontBody: v('--font-body', 'system-ui, sans-serif'),
    };
    L.dark = lum(L.bg) < 0.4;
    return L;
  }
  function lum(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex.length === 4 ? '#' + [...hex.slice(1)].map((c) => c + c).join('') : hex);
    if (!m) return 1;
    const n = parseInt(m[1], 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }

  // ---------- DEMO store ----------
  const K = { mine: `gb:${slug}`, inv: `wish:${slug}`, hidden: `gb-hidden:${slug}`, ok: `gb-ok:${slug}`, appr: `gb-approval:${slug}` };
  const hash = (s) => { let h = 5381; for (const c of s) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
  function demoAll() {
    const base = Date.parse(ev.date || '2027-01-01') - 864e5;
    // Acara contoh langsung terisi ucapan CONTOH supaya TV, moderasi, buku, dan poster tidak kosong saat dicoba.
    const seed = ev.is_sample ? api.SAMPLE.map(([name, text]) => ({ name, text })) : [];
    return [
      ...[...(ev.demo_wishes || []), ...seed].map((w, i) => ({ id: `s-${i}`, name: w.name, anon: !w.name, text: w.text, at: new Date(base + i * 6e4).toISOString() })),
      ...store.get(K.inv, []).map((w) => ({ id: `u-${hash(w.text + w.at)}`, name: w.name, anon: !w.name, text: w.text, at: w.at })),
      ...store.get(K.mine, []),
    ].sort((a, b) => a.at.localeCompare(b.at));
  }
  const demoApproval = () => store.get(K.appr, !!ev.guestbook.approval);

  // ---------- API ----------
  const api = {
    live, slug, key, reduce, esc, wait, store, rpc, event, look,
    names: () => ev.names.filter(Boolean).join(' & '),

    async submit(b) {
      if (live) return rpc('submit_wish', { p_slug: slug, p_code: null, p_name: b.name, p_text: b.text, p_anon: b.anon, p_trap: b.trap || null });
      await wait(400);
      if (b.trap) return;
      const list = store.get(K.mine, []);
      list.push({ id: `d-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: b.name, anon: !!b.anon, text: b.text, at: new Date().toISOString() });
      store.set(K.mine, list.slice(-500));
    },

    // TV: { now, items:[{id,name,text,at}], hidden:[id] }
    async feed(since) {
      if (live) return rpc('gb_tv_feed', { p_slug: slug, p_since: since || null });
      const hidden = store.get(K.hidden, []), ok = store.get(K.ok, {}), appr = demoApproval();
      const items = demoAll().filter((w) => !hidden.includes(w.id) && (!appr || ok[w.id]))
        .map((w) => ({ id: w.id, name: w.anon ? null : w.name, text: w.text, at: appr ? ok[w.id] : w.at }))
        .filter((w) => !since || w.at > since).sort((a, b) => a.at.localeCompare(b.at));
      return { now: new Date().toISOString(), items, hidden };
    },

    mod: {
      async list() {
        if (live) return rpc('gb_mod_list', { p_slug: slug, p_key: key });
        if (key !== 'demo') throw new Error('Kode moderasi salah');
        const hidden = store.get(K.hidden, []), ok = store.get(K.ok, {});
        return { approval: demoApproval(), items: demoAll().reverse().map((w) => ({ ...w, hidden: hidden.includes(w.id), approved: !!ok[w.id] })) };
      },
      async set(id, action) {
        if (live) return rpc('gb_mod_set', { p_slug: slug, p_key: key, p_id: id, p_action: action });
        const hidden = new Set(store.get(K.hidden, [])), ok = store.get(K.ok, {});
        if (action === 'hide') hidden.add(id); if (action === 'show') hidden.delete(id);
        if (action === 'approve') ok[id] = ok[id] || new Date().toISOString(); if (action === 'unapprove') delete ok[id];
        store.set(K.hidden, [...hidden]); store.set(K.ok, ok);
      },
      async approval(on) {
        if (live) return rpc('gb_mod_approval', { p_slug: slug, p_key: key, p_on: on });
        store.set(K.appr, !!on);
      },
    },

    // Buku/poster: config acara + semua ucapan yang tampil (urut waktu) + polaroid.
    async book() {
      if (live) { const b = await rpc('gb_book', { p_slug: slug, p_key: key }); ev = { ...b, names: b.names || ['', ''], guestbook: b.guestbook || {} }; return ev; }
      if (key !== 'demo') throw new Error('Kode moderasi salah');
      await event();
      const hidden = store.get(K.hidden, []);
      return { ...ev, wishes: demoAll().filter((w) => !hidden.includes(w.id)).map((w) => ({ name: w.anon ? null : w.name, text: w.text, at: w.at })), entries: [] };
    },

    // Kode QR sebagai <svg>. Butuh qrcode-generator (dimuat di halaman); tanpa itu kembalikan link teks.
    qr(text) {
      if (!window.qrcode) return `<span class="qr-fallback">${esc(text)}</span>`;
      const q = window.qrcode(0, 'M'); q.addData(text); q.make();
      return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    },
    url(page, params = {}) {
      const u = new URL(`../${page}/index.html`, location.href);
      u.search = new URLSearchParams({ e: slug, ...params }).toString();
      return u.href;
    },
    fmt(iso, opt) { return new Intl.DateTimeFormat('id-ID', { timeZone: ev?.timezone || 'Asia/Makassar', ...opt }).format(new Date(iso)); },
  };

  // CONTOH untuk simulasi di TV demo dan bahan jualan. Bukan data sungguhan.
  api.SAMPLE = [
    ['Tante Rina', 'Selamat menempuh hidup baru! Semoga jadi keluarga yang sakinah, mawaddah, warahmah.'],
    ['Keluarga Hasan', 'Bahagia selalu sampai kakek nenek. Doa terbaik dari kami sekeluarga.'],
    [null, 'Semoga rumah tangganya penuh tawa dan sabar yang tidak habis-habis.'],
    ['Dimas', 'Akhirnya! Selamat ya, jangan lupa traktir kami di ulang tahun pertama.'],
    ['Teman Kantor', 'Selamat berbahagia. Semoga langgeng dan selalu saling menguatkan.'],
    ['Om Budi', 'Barakallahu lakuma wa baraka alaikuma wa jama\'a bainakuma fi khair.'],
    ['Sepupu Lia', 'Kalian berdua cocok sekali. Semoga cepat dapat momongan yang lucu.'],
    ['Pak RT', 'Selamat menempuh hidup baru, semoga menjadi keluarga teladan di lingkungan.'],
    [null, 'Terima kasih sudah mengundang. Malam ini indah, seindah kalian berdua.'],
    ['Sahabat SMA', 'Dari teman sebangku jadi saksi pelaminan. Bahagia terus ya!'],
    ['Bu Guru Ani', 'Doa ibu menyertai. Saling jaga, saling sayang, saling memaafkan.'],
    ['Kak Mega', 'Selamat! Semoga setiap hari terasa seperti hari ini.'],
    ['Paman Yusuf', 'Semoga Allah memberkahi pernikahan kalian dan mengumpulkan kalian dalam kebaikan.'],
    ['Rekan Kuliah', 'Dulu ngerjain tugas bareng, sekarang ngerjain hidup bareng. Selamat!'],
    ['Keluarga Besar Samarinda', 'Selamat datang di keluarga besar kami. Bahagia selalu.'],
    [null, 'Cinta yang sabar dan tulus, semoga itu yang kalian jaga selamanya.'],
    ['Nenek', 'Cucu nenek sudah besar. Jaga satu sama lain ya, Nak.'],
    ['Tim Futsal', 'Selamat bro! Mulai sekarang izin main harus lewat satu pintu.'],
    ['Mbak Sari', 'Gaun dan dekorasinya cantik sekali, secantik pasangannya. Selamat!'],
    ['Teman Kos', 'Selamat ya! Semoga rumah barunya selalu ramai tawa.'],
    ['Om dan Tante Gunawan', 'Selamat menempuh bahtera rumah tangga. Saling percaya, saling menjaga.'],
    [null, 'Semoga kalian selalu menemukan alasan untuk saling jatuh cinta lagi.'],
    ['Adik Bungsu', 'Kakak jangan lupa main ke rumah ya. Selamat menikah!'],
    ['Sahabat Kecil', 'Dua puluh tahun berteman, hari ini aku ikut menangis bahagia.'],
  ];
  // Ucapan CONTOH yang "datang" sendiri di layar TV demo (simulasi tamu menulis).
  api.SIM = [
    ['Tamu Contoh', 'Selamat berbahagia! Doa terbaik untuk kalian berdua.'],
    ['Keluarga Rahman', 'Semoga menjadi keluarga yang penuh berkah dan kasih sayang.'],
    [null, 'Langgeng sampai tua, ya!'],
    ['Teman SMP', 'Akhirnya nyusul juga. Selamat menempuh hidup baru!'],
    ['Bu Ratna', 'Semoga cepat diberi momongan yang soleh dan solehah.'],
    ['Sepupu Andi', 'Selamat! Kalian pasangan paling serasi malam ini.'],
    ['Rekan Kerja', 'Happy wedding! Semoga sukses dan bahagia selalu.'],
    [null, 'Terima kasih sudah berbagi kebahagiaan ini dengan kami.'],
  ];
  return api;
})();
