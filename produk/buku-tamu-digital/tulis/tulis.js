// Formulir ucapan di HP tamu (dari QR di layar TV / meja tamu).
// ?kiosk=1 untuk tablet di meja tamu: nama tidak diingat, formulir kosong lagi setelah 6 detik.
// Tanpa sinyal: ucapan disimpan di HP (antrean IndexedDB) dan dikirim otomatis begitu online.
(async () => {
  const $ = (s) => document.querySelector(s);
  const kiosk = new URLSearchParams(location.search).has('kiosk');
  const QK = `gb-queue:${BT.slug}`, NK = 'gb-name';
  let ev;

  try {
    ev = await BT.event();
    await BT.look(true);
    if (!BT.paket().aktif) return BT.blocked('Layanan Buku Tamu Digital belum aktif untuk acara ini. Hubungi tim Dua Kenari.');
  } catch (e) {
    console.warn(e); $('#loading').hidden = true; $('#failed').hidden = false; return;
  }
  document.title = `Ucapan untuk ${BT.names()}`;
  $('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#111';
  $('#names').textContent = BT.names();
  // 19. Dua bahasa: tombol ID/EN bila acara memakai "id+en"; satu bahasa = langsung dipakai.
  const langs = BT.bahasa();
  if (langs.length === 1 && langs[0] !== BT.lang) BT.setLang(langs[0]);
  if (langs.length > 1) {
    $('#lang').hidden = false;
    const mark = () => document.querySelectorAll('[data-l]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.l === BT.lang));
    document.querySelectorAll('[data-l]').forEach((b) => b.addEventListener('click', () => { BT.setLang(b.dataset.l); mark(); setKind(kind); }));
    mark();
  }
  BT.translate();
  $('#minta-hapus').href = BT.url('hapus');
  if (kiosk) BT.kiosk();   // tablet meja tamu
  $('#contoh').hidden = !ev.is_sample;
  if (!kiosk) $('#name').value = BT.store.get(NK, '');
  $('#loading').hidden = true; $('#main').hidden = false;

  const ta = $('#text'), err = $('#err'), btn = $('#send');
  // Dua jenis pesan: ucapan (tampil di TV, 280 huruf) atau kapsul waktu (dikunci 1 tahun, 1000 huruf).
  let kind = 'wish';
  const MAX = { wish: 280, capsule: 1000 };
  const capsuleDate = () => { const d = new Date(ev.date || Date.now()); d.setFullYear(d.getFullYear() + 1); return BT.fmt(d.toISOString(), { day: 'numeric', month: 'long', year: 'numeric' }); };
  $('#capsule-date').textContent = capsuleDate();
  if (!BT.paket().kapsul) document.querySelector('.seg-tabs').hidden = true;   // kapsul waktu = tambahan berbayar
  const setKind = (k) => {
    kind = k;
    document.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.kind === k));
    $('#capsule-note').hidden = k !== 'capsule';
    $('#anon-wrap').hidden = k === 'capsule';
    $('#text-label').textContent = BT.T(k === 'capsule' ? 'Pesan untuk dibuka 1 tahun lagi' : 'Ucapan');
    ta.maxLength = MAX[k]; ta.rows = k === 'capsule' ? 6 : 4;
    btn.textContent = BT.T(k === 'capsule' ? 'Kunci di kapsul waktu' : 'Kirim ucapan');
    left();
  };
  document.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => setKind(b.dataset.kind)));
  const left = () => { $('#left').textContent = MAX[kind] - ta.value.length; $('#left-wrap').classList.toggle('low', ta.value.length > MAX[kind] - 30); };
  ta.addEventListener('input', left);
  setKind(kind);   // pasang label & tombol sesuai bahasa yang dipilih

  const show = (msg) => { err.textContent = msg; err.hidden = !msg; };
  const offline = (e) => !navigator.onLine || e instanceof TypeError; // fetch gagal karena jaringan = TypeError

  $('#form').addEventListener('submit', async (e) => {
    e.preventDefault(); show('');
    const b = { name: $('#name').value.trim(), text: ta.value.trim(), anon: $('#anon').checked, trap: $('#web').value };
    if (!b.name) { show(BT.T('Tulis nama Anda dulu.')); $('#name').focus(); return; }
    if (b.text.length < 2) { show(BT.T('Tulis ucapan Anda dulu.')); ta.focus(); return; }
    btn.disabled = true; const label = btn.textContent; btn.textContent = BT.T('Mengirim…');
    if (kind === 'capsule') {
      try { await BT.capsule.submit(b); done(false, true); }
      catch (x) { show(offline(x) ? 'Sinyal sedang lemah. Coba kirim lagi sebentar.' : /Terlalu banyak/.test(x.message) ? 'Pesan Anda sudah kami terima. Tunggu beberapa menit untuk menulis lagi.' : 'Pesan belum terkirim. Coba lagi.'); }
      finally { btn.disabled = false; btn.textContent = label; }
      if (!kiosk) BT.store.set(NK, b.name);
      return;
    }
    try {
      await BT.submit(b);
      done(false);
    } catch (x) {
      if (offline(x)) { try { await BT.wishQueue.add(b); } catch { const q = BT.store.get(QK, []); q.push(b); BT.store.set(QK, q.slice(-20)); } done(true); }
      else show(/Terlalu banyak/.test(x.message) ? 'Ucapan Anda sudah kami terima. Tunggu beberapa menit untuk menulis lagi.' : 'Ucapan belum terkirim. Coba lagi.');
    } finally { btn.disabled = false; btn.textContent = label; }
    if (!kiosk) BT.store.set(NK, b.name);
  });

  let reset;
  function done(queued, capsule) {
    $('#form').hidden = true; $('#done').hidden = false;
    $('#lead').hidden = true; document.querySelector('.seg-tabs').hidden = true; // thank-you screen stands alone
    $('#done-msg').textContent = capsule ? `Pesan Anda terkunci di kapsul waktu dan akan dibuka pengantin pada ${capsuleDate()}.`
      : queued ? 'Sinyal sedang lemah. Ucapan Anda disimpan di HP ini dan terkirim otomatis begitu ada sinyal.' : BT.T('Ucapan Anda sedang terbang ke layar.');
    $('#done').focus();
    queue();
    if (kiosk) reset = setTimeout(again, 6000);
  }
  function again() {
    clearTimeout(reset);
    ta.value = ''; left(); $('#anon').checked = false;
    if (kiosk) $('#name').value = '';
    $('#done').hidden = true; $('#form').hidden = false;
    $('#lead').hidden = false; document.querySelector('.seg-tabs').hidden = !BT.paket().kapsul;
    (kiosk || !$('#name').value ? $('#name') : ta).focus();
  }
  $('#again').addEventListener('click', again);

  // Antrean offline: kirim satu per satu, berhenti di kegagalan jaringan pertama.
  let flushing = false;
  async function flush() {
    if (flushing) return; flushing = true;
    try {
      // Antrean lama (versi sebelumnya, localStorage) dipindah ke IndexedDB sekali.
      for (const b of BT.store.get(QK, [])) await BT.wishQueue.add(b).catch(() => {});
      BT.store.set(QK, []);
      for (const it of await BT.wishQueue.list()) {
        try { await BT.submit(it); } catch (x) { if (offline(x)) break; } // error lain (mis. batas spam) = buang supaya antrean tidak macet
        await BT.wishQueue.done(it.k);
      }
    } catch {} finally { flushing = false; queue(); }
  }
  async function queue() {
    const n = (await BT.wishQueue.list().catch(() => [])).length + BT.store.get(QK, []).length, el = $('#queue');
    el.hidden = !n;
    el.textContent = n ? `${n} ucapan menunggu sinyal untuk dikirim…` : '';
  }
  addEventListener('online', flush);
  setInterval(() => navigator.onLine && flush(), 15000);
  queue(); flush();
})();
