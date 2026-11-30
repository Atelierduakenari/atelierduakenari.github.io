// Telepon Pesan Suara · rekam → simpan di tablet (IndexedDB) → kirim ke R2 + audio_messages saat ada sinyal.
// Alamat: telepon-pesan-suara/?e=<slug acara undangan>   (uji format: &mime=mp4 atau &mime=webm)
// LIVE bila undangan-digital/config.js berisi Supabase URL + anon key; kosong = MODE CONTOH (pesan hanya di tablet).
// Server harus dijalankan dari folder produk/ supaya ../undangan-digital/ terbaca (lihat BUKA-MOCKUP.bat).
(() => {
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const slug = (params.get('e') || 'contoh-minimal').toLowerCase();
  let ev, cfg, ctx, session = 0, idleTimer, lastMsg;
  const SB = window.UNDANGAN_CONFIG || {};
  const live = !!(SB.SUPABASE_URL && SB.SUPABASE_ANON_KEY);
  const store = {
    get(k) { try { return localStorage.getItem(`telepon:${slug}:${k}`); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(`telepon:${slug}:${k}`, v); } catch {} },
  };

  // ---------- Layar ----------
  function show(name) {
    document.querySelectorAll('[data-screen]').forEach((s) => (s.hidden = s.dataset.screen !== name));
    clearTimeout(idleTimer);
    // Tamu pergi di tengah jalan: kembali ke layar diam.
    const wait = { consent: 45e3, name: 60e3, saved: 30e3, error: 30e3 }[name];
    if (wait) idleTimer = setTimeout(() => show('idle'), wait);
    const f = document.querySelector(`[data-screen="${name}"] input, [data-screen="${name}"] .key:not(.key-ghost)`);
    f?.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { session++; show(g.dataset.go); } });

  // ---------- Acara, tema, paket (satu sumber: Undangan Digital) ----------
  // DEMO: undangan-digital/events/<slug>.json. LIVE (langkah 2): RPC get_event dari tabel events yang sama.
  const U = '../undangan-digital/';

  async function loadEvent() {
    show('loading');
    try {
      if (!/^[a-z0-9-]{3,60}$/.test(slug)) throw new Error('Alamat acara salah. Contoh: ?e=contoh-minimal');
      ev = live ? await rpc('get_event', { p_slug: slug, p_code: null })
        : await fetch(`${U}events/${slug}.json`, { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null));
      if (!ev) throw new Error(`Acara "${slug}" tidak ditemukan atau belum live.`);
      store.set('acara', JSON.stringify(ev)); // salinan untuk hari acara tanpa sinyal
    } catch (e) {
      try { ev = JSON.parse(store.get('acara')); } catch { ev = null; }
      if (!ev) {
        $('#fail-msg').textContent = navigator.onLine ? e.message : 'Tablet sedang offline dan data acara belum pernah dimuat. Sambungkan internet sekali, lalu coba lagi.';
        return show('fail');
      }
    }
    const names = ev.names || [];
    // Satu acara = satu tema: hanya lewat bersama/tema.js. Motif = gaya undangan bila config.theme belum menyebutkannya.
    const t = window.DK_TEMA.terapkan({ motif: ev.style, ...ev.theme });
    $('meta[name="theme-color"]').content = t.accent;
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);

    // Paket: events.config.paket['telepon-pesan-suara'] = { pilihan: 'satu' | 'gagang', tambahan: ['film-suara'] }.
    // shortcut: acara CONTOH tanpa paket dianggap 'satu' supaya mockup bisa dicoba; acara sungguhan tanpa paket = tidak aktif.
    const paket = ev.paket?.['telepon-pesan-suara'] || (ev.is_sample ? { pilihan: params.get('paket') === 'satu' ? 'satu' : 'gagang' } : null);
    // Kredit "dibuat oleh dua kenari" bisa dimatikan untuk paket premium (FITUR-200 no. 2).
    document.querySelectorAll('.maker, .wcard-brand').forEach((el) => (el.hidden = ev.kredit === false));
    $('#couple').textContent = $('#wcard-names').textContent = names.join(' & ') || 'Pengantin';
    $('#sample-tag').hidden = !ev.is_sample;
    if (!paket) return show('off');
    const gagang = paket.pilihan === 'gagang';
    $('#idle-title').textContent = gagang ? 'Angkat gagang telepon' : 'Sentuh untuk menelepon';
    $('#step-1').textContent = gagang ? 'Angkat gagang' : 'Sentuh layar';
    $('#start').textContent = gagang ? 'Atau sentuh layar untuk mulai' : 'Mulai menelepon';
    $('#speak-hint').textContent = gagang ? 'Bicara lewat gagang telepon' : 'Bicara dekat tablet';
    // Film pesan suara ikut dibeli: tamu perlu tahu suaranya bisa diputar di film itu (persetujuan UU PDP).
    $('#film-note').hidden = !(paket.tambahan || []).includes('film-suara');

    // Pengaturan milik produk ini: events.config.audio_guestbook (KONVENSI). Kosong = nilai bawaan.
    cfg = { max_seconds: 60, dial_tone: 'builtin', text: {}, ...ev.audio_guestbook };
    cfg.greeting_text ??= names.length ? `Halo! Ini ${names.join(' dan ')}. Terima kasih sudah datang. Setelah bunyi tuut, tinggalkan pesan untuk kami ya.` : '';
    buildDials(names.map((n) => n[0]).join('&') || '♥');
    $('#max-label').textContent = cfg.max_seconds;
    if (cfg.text.idle) $('#idle-title').textContent = cfg.text.idle;
    document.querySelectorAll('[data-text]').forEach((el) => { if (cfg.text[el.dataset.text]) el.textContent = cfg.text[el.dataset.text]; });
    if (live && !store.get('kode')) return show('setup');
    show('idle');
    refreshQueue(); kirim();
  }
  $('#retry').onclick = loadEvent;

  // Piringan putar: angka diam di pelat, roda berlubang di atasnya yang bisa berputar.
  function buildDials(label) {
    const ns = 'http://www.w3.org/2000/svg';
    document.querySelectorAll('.dial').forEach((el, k) => {
      const pos = (i, r) => { const a = ((-60 - i * 30) * Math.PI) / 180; return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]; };
      const holes = [...Array(10).keys()].map((i) => { const [x, y] = pos(i, 66); return `<circle cx="${x}" cy="${y}" r="15"/>`; }).join('');
      const nums = [...Array(10).keys()].map((i) => { const [x, y] = pos(i, 66); return `<text x="${x}" y="${y + 6}">${(i + 1) % 10}</text>`; }).join('');
      const [sx1, sy1] = pos(-4, 80), [sx2, sy2] = pos(-4, 99); // penahan jari di arah jam 4
      el.innerHTML = `<svg viewBox="0 0 200 200" xmlns="${ns}">
        <defs><mask id="holes${k}"><rect width="200" height="200" fill="#fff"/><g fill="#000">${holes}</g></mask></defs>
        <circle cx="100" cy="100" r="99" fill="#cfd0ca" stroke="#6e6f6b" stroke-width="2"/>
        <circle cx="100" cy="100" r="88" style="fill:var(--tema-bg)"/>
        <g style="fill:var(--tema-fg)" font-family="Jost, sans-serif" font-size="17" font-weight="600" text-anchor="middle">${nums}</g>
        <g class="wheel"><circle cx="100" cy="100" r="88" style="fill:var(--tema-fg)" mask="url(#holes${k})"/>
          <circle cx="100" cy="100" r="88" fill="none" stroke="rgb(255 255 255 / .18)" stroke-width="2"/></g>
        <circle cx="100" cy="100" r="36" style="fill:var(--tema-bg)" stroke="#6e6f6b" stroke-width="2"/>
        <text x="100" y="108" text-anchor="middle" font-size="22" style="fill:var(--tema-fg);font-family:var(--tema-huruf-judul)">${label.replace(/[<&>]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' })[c])}</text>
        <line x1="${sx1}" y1="${sy1}" x2="${sx2}" y2="${sy2}" stroke="#a3a49f" stroke-width="7" stroke-linecap="round"/>
      </svg>`;
    });
  }

  // Gelombang suara: batang membulat, tengah-tengah kanvas. Dipakai di layar rekam dan di kartu.
  function drawBars(cv, levels, color, bars) {
    const g = cv.getContext('2d'), w = cv.width / bars;
    g.clearRect(0, 0, cv.width, cv.height);
    g.fillStyle = color;
    levels.slice(-bars).forEach((l, i) => {
      const h = Math.max(w * 0.6, l * cv.height * 0.95), x = i * w + w * 0.2, bw = w * 0.6;
      g.beginPath(); g.roundRect ? g.roundRect(x, (cv.height - h) / 2, bw, h, bw / 2) : g.rect(x, (cv.height - h) / 2, bw, h); g.fill();
    });
  }

  // ---------- Suara: nada sambung, sapaan, tuut ----------
  function audioCtx() {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume(); // iOS: harus dipanggil di dalam sentuhan
    return ctx;
  }
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function tone(hz, ms, vol = 0.18) {
    const c = audioCtx(), o = c.createOscillator(), g = c.createGain();
    o.frequency.value = hz; g.gain.value = vol;
    o.connect(g).connect(c.destination); o.start(); await sleep(ms); o.stop();
  }
  function playFile(src, maxMs) {
    return new Promise((resolve) => {
      const a = new Audio(src);
      const done = () => { clearTimeout(t); a.pause(); resolve(); };
      const t = setTimeout(done, maxMs);
      a.onended = a.onerror = done;
      a.play().catch(done);
    });
  }
  async function dialTone(my) {
    if (cfg.dial_tone && cfg.dial_tone !== 'builtin') return playFile(cfg.dial_tone, 8e3);
    for (let i = 0; i < 2 && my === session; i++) { await tone(425, 1000); await sleep(1000); } // nada sambung Indonesia: 425 Hz, 1 dtk bunyi / 1 dtk diam
  }
  function greeting() {
    if (cfg.greeting) return playFile(cfg.greeting, 90e3);
    if (!cfg.greeting_text || !window.speechSynthesis) return sleep(300);
    // Belum ada rekaman pengantin: bacakan teks contoh dengan suara mesin.
    return new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(cfg.greeting_text);
      u.lang = 'id-ID'; u.rate = 0.95;
      const t = setTimeout(resolve, 2000 + cfg.greeting_text.length * 90); // iOS kadang tidak memanggil onend
      u.onend = u.onerror = () => { clearTimeout(t); resolve(); };
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    });
  }

  // ---------- Alur tamu ----------
  $('[data-screen="idle"]').onclick = () => { audioCtx(); show('consent'); };
  $('#agree').onclick = () => { $('#guest-name').value = ''; show('name'); };
  $('#skip-name').onclick = () => { $('#guest-name').value = ''; startCall(); };
  $('#call').onclick = startCall;
  $('#guest-name').onkeydown = (e) => { if (e.key === 'Enter') startCall(); };
  let stopRec;
  $('#hangup-early').onclick = () => { session++; window.speechSynthesis?.cancel(); stopRec?.(); show('idle'); };

  async function startCall() {
    const my = ++session;
    audioCtx();
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) return fail(isSecureContext ? 'Browser ini tidak bisa merekam. Pakai Safari (iPadOS 14.5 ke atas) atau Chrome terbaru.' : 'Halaman harus dibuka lewat https.');
    show('ringing');
    $('#ring-step').textContent = 'Menyambungkan…'; $('#ring-title').textContent = 'Tuut… tuut…';
    await dialTone(my);
    if (my !== session) return;
    $('#ring-step').textContent = (ev.names || []).join(' & ') || 'Pengantin';
    $('#ring-title').textContent = 'Sedang menyapa Anda…';
    await greeting();
    if (my !== session) return;
    // Mikrofon dinyalakan SETELAH sapaan: di iPad, mikrofon aktif membuat suara sapaan mengecil.
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      return fail(e.name === 'NotAllowedError' ? 'Izin mikrofon ditolak. Buka pengaturan browser, izinkan mikrofon untuk halaman ini, lalu coba lagi.'
        : e.name === 'NotFoundError' ? 'Mikrofon atau gagang telepon tidak terdeteksi. Cek kabel, lalu coba lagi.'
        : `Mikrofon gagal dinyalakan (${e.name}).`);
    }
    if (my !== session) return stream.getTracks().forEach((t) => t.stop());
    $('#ring-title').textContent = 'Tuut!';
    await tone(1000, 450, 0.25);
    if (my !== session) return stream.getTracks().forEach((t) => t.stop());
    record(stream, my);
  }
  function fail(msg) { session++; $('#error-msg').textContent = msg; show('error'); }

  // ---------- Rekam ----------
  function pickMime() {
    const force = params.get('mime');
    const list = ['audio/webm;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm']
      .filter((m) => !force || m.includes(force));
    return list.find((m) => MediaRecorder.isTypeSupported?.(m)) || '';
  }

  function record(stream, my) {
    const mime = pickMime();
    let rec;
    try { rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined); }
    catch (e) { stream.getTracks().forEach((t) => t.stop()); return fail(`Format rekaman tidak didukung (${mime || 'bawaan'}).`); }
    const chunks = [], levels = [];
    const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser();
    an.fftSize = 1024; src.connect(an);
    const buf = new Uint8Array(an.fftSize), cv = $('#wave');
    const max = cfg.max_seconds, t0 = performance.now();
    let tick, stopped = false;
    const waveColor = getComputedStyle(document.documentElement).getPropertyValue('--tema-fg').trim() || '#2A1A1C';

    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop()); src.disconnect();
      const duration = Math.round((performance.now() - t0) / 100) / 10;
      if (my !== session) return;
      if (duration < 1.5 || !chunks.length) return fail('Pesannya terlalu pendek. Silakan coba lagi.');
      const type = rec.mimeType || mime || chunks[0].type || 'audio/webm';
      const blob = new Blob(chunks, { type });
      lastMsg = {
        id: crypto.randomUUID?.() || String(Date.now()) + Math.random().toString(16).slice(2),
        event_slug: slug,
        guest_name: $('#guest-name').value.trim().slice(0, 60) || null,
        mime: type, duration, peaks: downsample(levels, 120),
        audio: await blob.arrayBuffer(), // ArrayBuffer, bukan Blob: Safari lama gagal menyimpan Blob di IndexedDB
        created_at: new Date().toISOString(), status: 'local',
        token: tokenBaru(), // kunci dengar ulang tamu (QR); server hanya menyimpan hash-nya
      };
      try { await db('readwrite', (s) => s.put(lastMsg)); }
      catch (e) { return fail('Pesan gagal disimpan di tablet (memori penuh?). Hubungi kru.'); }
      $('#thanks-title').textContent = lastMsg.guest_name ? `Terima kasih, ${lastMsg.guest_name}!` : 'Terima kasih!';
      $('#wcard-guest').textContent = lastMsg.guest_name ? `dari ${lastMsg.guest_name}` : 'dari seorang tamu';
      $('#wcard-meta').textContent = `${fmt(duration)} · ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      drawBars($('#wcard-wave'), lastMsg.peaks.length < 60 ? lastMsg.peaks : downsample(lastMsg.peaks, 60), '#c79a3e', 60);
      drawQr(lastMsg);
      refreshQueue(); kirim();
      show('saved');
    };

    const stop = () => { if (stopped) return; stopped = true; clearInterval(tick); if (rec.state !== 'inactive') rec.stop(); };
    $('#stop').onclick = stopRec = stop;

    // setInterval, bukan requestAnimationFrame: batas waktu tetap jalan walau layar sempat tidak digambar.
    function frame() {
      an.getByteTimeDomainData(buf);
      let sum = 0; for (const v of buf) sum += (v - 128) ** 2;
      levels.push(Math.min(1, Math.sqrt(sum / buf.length) / 50));
      const s = (performance.now() - t0) / 1000;
      $('#timer').textContent = fmt(s);
      $('#remain').textContent = `sisa ${Math.max(0, Math.ceil(max - s))} detik`;
      $('#bar-fill').style.width = `${Math.min(100, (s / max) * 100)}%`;
      drawBars(cv, levels, waveColor, 48);
      if (s >= max) stop();
    }
    rec.start(500);
    show('record');
    frame();
    tick = setInterval(frame, 80);
  }

  function downsample(a, n) {
    if (a.length <= n) return a.map((v) => +v.toFixed(3));
    const out = [], step = a.length / n;
    for (let i = 0; i < n; i++) { const part = a.slice(Math.floor(i * step), Math.floor((i + 1) * step)); out.push(+Math.max(...part).toFixed(3)); }
    return out;
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  // ---------- Putar ulang ----------
  let player;
  function play(msg, key) {
    key.dataset.label ||= key.textContent;
    const reset = () => document.querySelectorAll('.playing').forEach((b) => { b.classList.remove('playing'); b.textContent = b.dataset.label; });
    if (player) { player.pause(); URL.revokeObjectURL(player.src); reset(); }
    if (player?.msgId === msg.id) return (player = null);
    player = new Audio(URL.createObjectURL(new Blob([msg.audio], { type: msg.mime })));
    player.msgId = msg.id;
    key.classList.add('playing'); key.textContent = '■ Berhenti';
    player.onended = () => { reset(); player = null; };
    player.play().catch(() => { key.textContent = 'Gagal diputar'; });
  }
  $('#replay').onclick = (e) => { clearTimeout(idleTimer); play(lastMsg, e.currentTarget); };

  // ---------- IndexedDB ----------
  let dbp;
  function db(mode, fn) {
    dbp ||= new Promise((res, rej) => {
      const r = indexedDB.open('telepon-pesan-suara', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('messages', { keyPath: 'id' }).createIndex('event_slug', 'event_slug');
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
    return dbp.then((d) => new Promise((res, rej) => {
      const tx = d.transaction('messages', mode), req = fn(tx.objectStore('messages'));
      tx.oncomplete = () => res(req?.result); tx.onerror = () => rej(tx.error);
    }));
  }
  const allMessages = () => db('readonly', (s) => s.index('event_slug').getAll(slug));

  // Status antrean & sinyal di sudut layar (FITUR-200 no. 11).
  let sending = false, sendError = '';
  async function refreshQueue() {
    const list = await allMessages().catch(() => []);
    const wait = list.filter((m) => m.status !== 'done').length;
    let label, state;
    if (!live) { label = `${list.length} pesan di tablet · mode contoh`; state = 'demo'; }
    else if (!wait) { label = `${list.length} pesan · semua terkirim`; state = 'ok'; }
    else if (sendError) { label = `${wait} belum terkirim · ${sendError}`; state = 'err'; }
    else if (!navigator.onLine) { label = `${wait} menunggu sinyal`; state = 'wait'; }
    else { label = sending ? `Mengirim ${wait} pesan…` : `${wait} menunggu dikirim`; state = 'wait'; }
    $('#queue-label').textContent = label;
    $('#queue-btn').dataset.state = state;
  }
  addEventListener('online', () => { refreshQueue(); kirim(); });
  addEventListener('offline', refreshQueue);
  setInterval(() => kirim(), 30e3);

  // ---------- Kirim (LIVE): r2-sign PUT → unggah ke R2 → register_audio. Tiap langkah aman diulang. ----------
  async function rpc(fn, args) {
    const r = await fetch(`${SB.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', cache: 'no-store',
      headers: { apikey: SB.SUPABASE_ANON_KEY, Authorization: `Bearer ${SB.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
    return r.status === 204 ? null : r.json();
  }
  const extOf = (mime) => (/mp4|m4a|aac/.test(mime) ? 'm4a' : /ogg/.test(mime) ? 'ogg' : 'weba');

  async function kirim() {
    if (!live || sending || !navigator.onLine || !store.get('kode')) return;
    sending = true; sendError = ''; refreshQueue();
    try {
      const list = (await allMessages()).filter((m) => m.status !== 'done').sort((a, b) => a.created_at.localeCompare(b.created_at));
      for (const m of list) {
        if (!m.r2_key) {
          const r = await fetch(`${SB.SUPABASE_URL}/functions/v1/r2-sign`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.SUPABASE_ANON_KEY },
            body: JSON.stringify({ mode: 'put', slug, code: store.get('kode'), product: 'telepon-pesan-suara', ext: extOf(m.mime), size: m.audio.byteLength }),
          });
          const j = await r.json().catch(() => ({}));
          if (r.status === 403) throw new Error('kode perangkat salah');
          if (!r.ok) throw new Error('server sibuk');
          const put = await fetch(j.url, { method: 'PUT', headers: { 'content-type': j.headers['content-type'] }, body: m.audio });
          if (!put.ok) throw new Error('unggah gagal');
          m.r2_key = j.key; await db('readwrite', (s) => s.put(m)); // file sudah aman di R2; tinggal dicatat
        }
        await rpc('register_audio', { p_slug: slug, p_device_code: store.get('kode'), p_id: m.id, p_token: m.token, p_r2_key: m.r2_key,
          p_duration: m.duration, p_mime: m.mime, p_guest_code: m.guest_code || null, p_guest_name: m.guest_name, p_recorded_at: m.created_at });
        // shortcut: rekaman tetap disimpan di tablet sebagai cadangan; dihapus manual setelah serah terima.
        m.status = 'done'; await db('readwrite', (s) => s.put(m)); refreshQueue();
      }
    } catch (e) {
      sendError = navigator.onLine ? e.message : '';
    } finally { sending = false; refreshQueue(); }
  }

  // ---------- QR dengar ulang (FITUR-200 no. 71): hanya pesan milik token ini ----------
  function tokenBaru() {
    const b = crypto.getRandomValues(new Uint8Array(16));
    return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function drawQr(m) {
    const url = new URL(`dengar/?e=${encodeURIComponent(slug)}&t=${encodeURIComponent(m.token)}`, location.href).href;
    const q = window.qrcode(0, 'M'); q.addData(url); q.make();
    $('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    $('#qr').dataset.url = url;
  }

  // ---------- Pasang tablet (kru): kode perangkat dari pemilik ----------
  $('#setup-form').onsubmit = async (e) => {
    e.preventDefault();
    const code = $('#setup-code').value.trim().toLowerCase();
    $('#setup-msg').textContent = 'Memeriksa…';
    try {
      if (!(await rpc('audio_device_ok', { p_slug: slug, p_device_code: code }))) throw new Error('Kode salah, sudah dicabut, atau acara belum live.');
      store.set('kode', code); $('#setup-msg').textContent = ''; show('idle'); refreshQueue(); kirim();
    } catch (err) { $('#setup-msg').textContent = navigator.onLine ? err.message : 'Butuh internet untuk memeriksa kode.'; }
  };

  // ---------- Daftar pesan (kru) ----------
  $('#queue-btn').onclick = async () => {
    const list = (await allMessages()).sort((a, b) => b.created_at.localeCompare(a.created_at));
    $('#list').replaceChildren(...list.map((m) => {
      const li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('b'), t = document.createElement('span');
      b.className = 'key key-sm'; b.textContent = '▶'; b.setAttribute('aria-label', `Putar pesan ${m.guest_name || 'tanpa nama'}`);
      b.onclick = () => play(m, b);
      n.textContent = m.guest_name || 'Tanpa nama';
      t.textContent = `${fmt(m.duration)} · ${new Date(m.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} · ${m.mime.split(';')[0]}`;
      li.append(b, n, t); return li;
    }));
    $('#list-empty').hidden = list.length > 0;
    $('#list-format').textContent = `Format rekam di perangkat ini: ${pickMime() || 'bawaan browser'}`;
    $('#list-dlg').showModal();
  };
  $('#list-close').onclick = () => { player?.pause(); $('#list-dlg').close(); };

  refreshQueue();
  loadEvent();
})();
