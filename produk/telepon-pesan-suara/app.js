// Telepon Pesan Suara · langkah 1: rekam → simpan di tablet (IndexedDB) → putar ulang. Belum ada server.
// Alamat: telepon-pesan-suara/?e=<slug acara undangan>   (uji format: &mime=mp4 atau &mime=webm)
// Server harus dijalankan dari folder produk/ supaya ../undangan-digital/ terbaca (lihat BUKA-MOCKUP.bat).
(() => {
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const slug = (params.get('e') || 'contoh-minimal').toLowerCase();
  let ev, cfg, ctx, session = 0, idleTimer, lastMsg;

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

  // ---------- Acara & tema (satu sumber: Undangan Digital) ----------
  // DEMO: undangan-digital/events/<slug>.json. LIVE (langkah 2): RPC get_event dari tabel events yang sama.
  const U = '../undangan-digital/';
  const load = (tag, attrs) => new Promise((ok, no) => { const el = Object.assign(document.createElement(tag), attrs); el.onload = ok; el.onerror = no; document.head.appendChild(el); });

  // Sama seperti Buku Tamu & QR Digicam: gaya undangan (theme.css) lalu warna/huruf khusus klien dari config.theme.
  async function applyLook() {
    const style = /^[a-z0-9-]+$/.test(ev.style || '') ? ev.style : null;
    const fonts = [];
    if (style) {
      document.body.classList.add(`theme-${style}`);
      await load('link', { rel: 'stylesheet', href: `${U}themes/${style}/theme.css` }).catch(() => {});
      window.UNDANGAN_THEME = null;
      await load('script', { src: `${U}themes/${style}/theme.js` }).catch(() => {});
      if (window.UNDANGAN_THEME?.fonts) fonts.push(window.UNDANGAN_THEME.fonts);
    }
    const t = ev.theme || {}, s = document.body.style;
    for (const k of ['bg', 'fg', 'accent', 'card']) if (/^#[0-9a-f]{3,8}$/i.test(t[k] || '')) s.setProperty(`--${k}`, t[k]);
    for (const [k, v] of [['font_display', '--font-display'], ['font_body', '--font-body']]) {
      if (!/^[A-Za-z0-9 ]{2,40}$/.test(t[k] || '')) continue;
      fonts.push(`https://fonts.googleapis.com/css2?family=${t[k].trim().replace(/ /g, '+')}:wght@400;600&display=swap`);
      s.setProperty(v, `'${t[k]}', ${k === 'font_display' ? 'serif' : 'system-ui, sans-serif'}`);
    }
    await Promise.all(fonts.map((href) => load('link', { rel: 'stylesheet', href }).catch(() => {})));
    await Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 2500))]);
    $('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--accent').trim();
  }

  async function loadEvent() {
    show('loading');
    try {
      if (!/^[a-z0-9-]{3,60}$/.test(slug)) throw new Error('Alamat acara salah. Contoh: ?e=contoh-minimal');
      const r = await fetch(`${U}events/${slug}.json`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(`Acara "${slug}" tidak ditemukan.`);
      ev = await r.json();
    } catch (e) {
      $('#fail-msg').textContent = navigator.onLine ? e.message : 'Tablet sedang offline dan data acara belum tersimpan.';
      return show('fail');
    }
    const names = ev.names || [];
    // Pengaturan milik produk ini: events.config.audio_guestbook (KONVENSI). Kosong = nilai bawaan.
    cfg = { max_seconds: 60, dial_tone: 'builtin', text: {}, ...ev.audio_guestbook };
    cfg.greeting_text ??= names.length ? `Halo! Ini ${names.join(' dan ')}. Terima kasih sudah datang. Setelah bunyi tuut, tinggalkan pesan untuk kami ya.` : '';
    await applyLook();
    $('#couple').textContent = $('#wcard-names').textContent = names.join(' & ') || 'Pengantin';
    buildDials(names.map((n) => n[0]).join('&') || '♥');
    $('#sample-tag').hidden = !ev.is_sample;
    $('#max-label').textContent = cfg.max_seconds;
    if (cfg.text.idle) $('#idle-title').textContent = cfg.text.idle;
    document.querySelectorAll('[data-text]').forEach((el) => { if (cfg.text[el.dataset.text]) el.textContent = cfg.text[el.dataset.text]; });
    show('idle');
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
        <circle cx="100" cy="100" r="88" style="fill:var(--bg)"/>
        <g style="fill:var(--fg)" font-family="Jost, sans-serif" font-size="17" font-weight="600" text-anchor="middle">${nums}</g>
        <g class="wheel"><circle cx="100" cy="100" r="88" style="fill:var(--fg)" mask="url(#holes${k})"/>
          <circle cx="100" cy="100" r="88" fill="none" stroke="rgb(255 255 255 / .18)" stroke-width="2"/></g>
        <circle cx="100" cy="100" r="36" style="fill:var(--bg)" stroke="#6e6f6b" stroke-width="2"/>
        <text x="100" y="108" text-anchor="middle" font-size="22" style="fill:var(--fg);font-family:var(--font-display)">${label.replace(/[<&>]/g, (c) => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' })[c])}</text>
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
      };
      try { await db('readwrite', (s) => s.put(lastMsg)); }
      catch (e) { return fail('Pesan gagal disimpan di tablet (memori penuh?). Hubungi kru.'); }
      $('#thanks-title').textContent = lastMsg.guest_name ? `Terima kasih, ${lastMsg.guest_name}!` : 'Terima kasih!';
      $('#wcard-guest').textContent = lastMsg.guest_name ? `dari ${lastMsg.guest_name}` : 'dari seorang tamu';
      $('#wcard-meta').textContent = `${fmt(duration)} · ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`;
      drawBars($('#wcard-wave'), lastMsg.peaks.length < 60 ? lastMsg.peaks : downsample(lastMsg.peaks, 60), '#c79a3e', 60);
      refreshQueue();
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
      drawBars(cv, levels, '#f4ecda', 48);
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

  async function refreshQueue() {
    const n = (await allMessages().catch(() => [])).length;
    $('#queue-label').textContent = `${n} pesan di tablet`;
    $('#queue-btn').classList.toggle('is-empty', n === 0);
  }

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
