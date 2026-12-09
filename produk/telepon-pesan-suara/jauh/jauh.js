// Pesan suara dari jauh (tambahan 'pesan-jauh'): jauh/?e=<slug>&u=<kode tamu undangan>.
// LIVE: get_event (nama dari kode undangan) → rekam → r2-sign PUT {guest: kode} → unggah → register_audio_jauh.
// Tanpa kode perangkat: server hanya menerima file yang tiketnya dikeluarkan r2-sign untuk kode tamu ini (maks. 2 pesan).
// Acara CONTOH (atau tanpa Supabase) = mode uji: alur lengkap, tapi tidak ada yang dikirim.
(() => {
  const $ = (s) => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const slug = (q.get('e') || '').toLowerCase(), code = (q.get('u') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  const SB = window.UNDANGAN_CONFIG || {};
  const live = !!(SB.SUPABASE_URL && SB.SUPABASE_ANON_KEY);
  const show = (s) => document.querySelectorAll('[data-state]').forEach((el) => (el.hidden = el.dataset.state !== s));
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let ev, demo = false, max = 60, rec, msg; // msg = rekaman terakhir { id, token, blob, mime, duration }

  async function rpc(fn, args) {
    const r = await fetch(`${SB.SUPABASE_URL}/rest/v1/rpc/${fn}`, {
      method: 'POST', cache: 'no-store',
      headers: { ...SB.SKEMA, apikey: SB.SUPABASE_ANON_KEY, Authorization: `Bearer ${SB.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
    return r.json();
  }
  const off = (title, text) => { $('#off-title').textContent = title; $('#off-msg').textContent = text; show('off'); };

  async function load() {
    show('loading');
    if (!/^[a-z0-9-]{3,60}$/.test(slug)) return off('Link belum lengkap', 'Buka halaman ini dari link undangan Anda.');
    ev = await (live ? rpc('get_event', { p_slug: slug, p_code: code || null })
      : fetch(`../../undangan-digital/events/${slug}.json`).then((r) => (r.ok ? r.json() : null))).catch(() => null);
    if (!ev) return off('Undangan tidak ditemukan', navigator.onLine ? 'Periksa kembali link undangan Anda.' : 'Sambungkan internet, lalu buka lagi.');
    const t = window.DK_TEMA.terapkan({ motif: ev.style, ...ev.theme });
    $('meta[name="theme-color"]').content = t.accent;
    $('#names').textContent = (ev.names || []).join(' & ');
    document.querySelector('.maker').hidden = ev.kredit === false;
    max = Number(ev.audio_guestbook?.max_seconds) || 60;
    const aktif = (ev.paket?.['telepon-pesan-suara']?.tambahan || []).includes('pesan-jauh');
    demo = !live || (ev.is_sample && !aktif); // acara contoh tanpa tambahan: tetap bisa dicoba, tidak dikirim
    $('#sample').hidden = !demo;
    if (!aktif && !demo) return off('Pesan suara belum tersedia', 'Pengantin belum membuka pesan suara dari jauh untuk acara ini.');
    const name = live ? ev.guest_name : ev.demo_guests?.[code];
    if (!name && !demo) return off('Link belum lengkap', 'Buka halaman ini dari link undangan pribadi Anda (yang ada nama Anda).');
    // Nama resmi dari undangan; mode uji tanpa kode: boleh diketik.
    $('#from-fixed').hidden = !name; $('#from-fixed').textContent = name ? `Dari ${name}` : '';
    $('#guest-name').hidden = !!name; $('#guest-name').value = name || '';
    $('#consent').textContent = `Suara Anda (maks. ${max} detik) disimpan untuk pengantin dan bisa dihapus kapan saja.`
      + ((ev.paket?.['telepon-pesan-suara']?.tambahan || []).includes('film-suara') ? ' Bisa diputar di film pesan suara pengantin.' : '');
    show('name');
  }

  // ---------- Rekam ----------
  const pickMime = () => ['audio/webm;codecs=opus', 'audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm'].find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || '';
  function fail(text) { $('#fail-msg').textContent = text; show('fail'); }

  async function start() {
    if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) return fail('Browser ini belum bisa merekam. Buka link ini di Chrome atau Safari terbaru.');
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { return fail(e.name === 'NotAllowedError' ? 'Izin mikrofon ditolak. Izinkan mikrofon untuk halaman ini di pengaturan browser, lalu coba lagi.' : 'Mikrofon tidak terdeteksi di perangkat ini.'); }
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Bunyi "tuut" pendek: tanda mulai bicara, sama seperti telepon di acara.
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 1000; g.gain.value = 0.2; o.connect(g).connect(ctx.destination); o.start(); await sleep(400); o.stop();
    const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Uint8Array(an.fftSize), chunks = [], mime = pickMime(), t0 = performance.now();
    let peak = 0, tick;
    rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.onstop = () => {
      clearInterval(tick); stream.getTracks().forEach((x) => x.stop()); ctx.close();
      const duration = Math.round((performance.now() - t0) / 100) / 10;
      if (duration < 1.5 || !chunks.length) return fail('Pesannya terlalu pendek. Silakan coba lagi.');
      const type = rec.mimeType || mime || chunks[0].type || 'audio/webm';
      msg = { id: crypto.randomUUID(), token: tokenBaru(), blob: new Blob(chunks, { type }), mime: type, duration: Math.min(duration, max) };
      $('#preview').src = URL.createObjectURL(msg.blob);
      $('#quiet').hidden = peak >= 0.05;
      $('#send-msg').textContent = ''; $('#send').disabled = false;
      show('review');
    };
    const frame = () => {
      an.getByteTimeDomainData(buf); let sum = 0; for (const v of buf) sum += (v - 128) ** 2;
      const l = Math.min(1, Math.sqrt(sum / buf.length) / 50); peak = Math.max(peak, l);
      const s = (performance.now() - t0) / 1000;
      $('#level').style.width = `${l * 100}%`;
      $('#timer').textContent = fmt(s);
      $('#remain').textContent = `sisa ${Math.max(0, Math.ceil(max - s))} detik`;
      if (s >= max && rec.state !== 'inactive') rec.stop();
    };
    rec.start(500); show('record'); frame(); tick = setInterval(frame, 80);
  }
  $('#start').onclick = start;
  $('#stop').onclick = () => rec?.state !== 'inactive' && rec.stop();
  $('#redo').onclick = () => { $('#preview').pause(); start(); };
  $('#retry').onclick = () => show('name');

  // ---------- Kirim ----------
  function tokenBaru() {
    const b = crypto.getRandomValues(new Uint8Array(16));
    return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  const extOf = (mime) => (/mp4|m4a|aac/.test(mime) ? 'm4a' : 'weba');

  $('#send').onclick = async () => {
    $('#preview').pause();
    $('#send').disabled = true; $('#send-msg').textContent = 'Mengirim…';
    const name = $('#guest-name').value.trim().slice(0, 60);
    try {
      if (!demo) {
        // Satu pesan = satu file: kirim ulang setelah gagal memakai file yang sudah terunggah (tiket tidak dibuang).
        if (!msg.r2_key) {
          const r = await fetch(`${SB.SUPABASE_URL}/functions/v1/r2-sign`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SB.SUPABASE_ANON_KEY },
            body: JSON.stringify({ mode: 'put', slug, guest: code, product: 'telepon-pesan-suara', ext: extOf(msg.mime), size: msg.blob.size }),
          });
          const j = await r.json().catch(() => ({}));
          if (r.status === 403) throw new Error('Batas pesan untuk undangan ini sudah tercapai, atau link sudah tidak berlaku.');
          if (!r.ok) throw new Error('Server sedang sibuk. Coba kirim lagi sebentar lagi.');
          const put = await fetch(j.url, { method: 'PUT', headers: { 'content-type': j.headers['content-type'] }, body: msg.blob });
          if (!put.ok) throw new Error('Unggah gagal. Coba kirim lagi.');
          msg.r2_key = j.key;
        }
        await rpc('register_audio_jauh', { p_slug: slug, p_guest_code: code, p_id: msg.id, p_token: msg.token, p_r2_key: msg.r2_key,
          p_duration: msg.duration, p_mime: msg.mime, p_guest_name: name || null, p_website: $('#website').value || null });
        const link = new URL(`../dengar/?e=${encodeURIComponent(slug)}&t=${encodeURIComponent(msg.token)}`, location.href).href;
        $('#listen').href = link; $('#listen').hidden = $('#listen-note').hidden = false;
      }
      $('#done-title').textContent = name ? `Terima kasih, ${name}!` : 'Terima kasih!';
      $('#done-msg').textContent = demo ? 'Mode contoh: pesan tidak dikirim. Di acara sungguhan, pesan langsung sampai ke pengantin.' : 'Pesan suara Anda sudah sampai ke pengantin.';
      show('done');
    } catch (e) {
      $('#send-msg').textContent = !navigator.onLine ? 'Tidak ada internet. Rekaman masih di sini; coba kirim lagi.' : e instanceof TypeError ? 'Server belum bisa dihubungi. Coba kirim lagi.' : e.message;
      $('#send').disabled = false;
    }
  };

  load();
})();
