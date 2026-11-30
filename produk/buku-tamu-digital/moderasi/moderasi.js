// Moderasi untuk pengantin/kru: masuk dengan kode (?k= atau ketik), sembunyikan/setujui ucapan, buka TV/buku/poster.
(async () => {
  const $ = (s) => document.querySelector(s);
  let ev, data = { approval: false, items: [] }, filter = 'all';

  try { ev = await BT.event(); await BT.look(true); }
  catch (e) { console.warn(e); $('#loading').hidden = true; $('#failed').hidden = false; return; }
  if (!BT.paket().aktif) return BT.blocked('Layanan Buku Tamu Digital belum aktif untuk acara ini. Hubungi tim Dua Kenari.');
  $('#loading').hidden = true;
  $('#contoh').hidden = !ev.is_sample;
  document.title = `Moderasi · ${BT.names()}`;

  // Kode dari ketikan dipindah ke URL supaya halaman bisa disimpan/di-bookmark.
  if (!BT.key) {
    $('#login').hidden = false;
    $('#login').addEventListener('submit', (e) => {
      e.preventDefault();
      const k = $('#code').value.replace(/[^a-z0-9]/gi, '');
      if (k) location.search = new URLSearchParams({ e: BT.slug, k }).toString();
    });
    return;
  }

  try { data = await BT.mod.list(); }
  catch (e) {
    $('#login').hidden = false; $('#code').value = BT.key;
    $('#login-err').textContent = /Kode/.test(e.message) ? 'Kode moderasi salah.' : 'Belum bisa terhubung. Periksa sinyal lalu coba lagi.';
    $('#login-err').hidden = false; return;
  }
  $('#main').hidden = false;
  $('#names').textContent = BT.names();

  const mode = $('#tv-mode');
  mode.value = ev.guestbook.mode || 'kenari';
  const links = () => {
    $('#open-tv').href = BT.url('tv', { mode: mode.value });
    $('#open-form').href = BT.url('tulis');
    $('#open-book').href = BT.url('buku', { k: BT.key });
    $('#open-poster').href = BT.url('poster', { k: BT.key });
    $('#open-polaroid').href = BT.url('polaroid', BT.live ? {} : { d: 'demo' });
    $('#open-checkin').href = BT.url('checkin', BT.live ? {} : { d: 'demo' });
    $('#open-capsule').href = BT.url('kapsul', { k: BT.key });
  };
  mode.addEventListener('change', links); links();
  // Hanya fitur yang termasuk paket acara yang ditampilkan.
  const pk = BT.paket();
  $('#open-polaroid').hidden = !pk.polaroid; $('#open-checkin').hidden = !pk.checkin;
  $('#capsule-card').hidden = !pk.kapsul;
  document.querySelector('[data-f="photos"]').hidden = !pk.polaroid;
  $('#paket-info').textContent = pk.contoh ? 'Acara CONTOH: semua fitur menyala.'
    : `Paket: ${pk.polaroid ? 'TV + Polaroid' : 'Layar TV'}${pk.kapsul ? ' · kapsul waktu' : ''}${pk.checkin ? ' · check-in' : ''}${pk.cetak ? ' · buku dicetak oleh tim Dua Kenari' : ''}.`;

  $('#approval').addEventListener('change', async (e) => {
    try { await BT.mod.approval(e.target.checked); data.approval = e.target.checked; render(); }
    catch { e.target.checked = !e.target.checked; fail('Pengaturan belum tersimpan. Coba lagi.'); }
  });
  document.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('.tabs button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    render();
  }));
  const fail = (m) => { $('#err').textContent = m; $('#err').hidden = !m; };

  const waiting = (w) => data.approval && !w.approved && !w.hidden;
  // Kapsul waktu: jumlah pesan + draf WhatsApp untuk tim (dikirim manual pada tanggalnya).
  const capDate = () => { const d = new Date(ev.date || Date.now()); d.setFullYear(d.getFullYear() + 1); return BT.fmt(d.toISOString(), { day: 'numeric', month: 'long', year: 'numeric' }); };
  function capsule() {
    const n = data.capsules || 0;
    $('#capsule-info').innerHTML = n ? `<b>${n} pesan</b> terkunci, dibuka <b>${capDate()}</b>.` : 'Belum ada pesan kapsul waktu.';
    const text = `Selamat ulang tahun pernikahan pertama, ${BT.names()}! Satu tahun lalu tamu kalian menitipkan ${n} pesan di kapsul waktu. Buka di sini: ${BT.url('kapsul', { k: BT.key })}\n\n— Atelier Dua Kenari`;
    $('#wa-capsule').href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  }
  const photoKeys = new Map();
  async function photos() {
    const list = data.entries || [];
    // Link foto berlaku 1 jam: dipakai ulang supaya gambar tidak dimuat ulang tiap 5 detik.
    list.forEach((p) => { if (!p.url && photoKeys.has(p.r2_key)) p.url = photoKeys.get(p.r2_key); });
    await BT.media(list).catch(() => {});
    list.forEach((p) => { if (p.url) photoKeys.set(p.r2_key, p.url); });
    $('#list').innerHTML = list.map((p) => `
      <li class="mod-item${p.hidden ? ' is-hidden' : ''}" data-photo="${BT.esc(p.id)}">
        <header><b>${BT.esc(p.name)}</b>${p.hidden ? '<span class="tag warn">disembunyikan</span>' : ''}<small class="muted">${BT.fmt(p.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></header>
        ${p.url ? `<img src="${BT.esc(p.url)}" alt="Polaroid ${BT.esc(p.name)}" style="width:min(100%,280px);border-radius:6px" loading="lazy">` : '<p class="muted">Foto belum bisa dimuat.</p>'}
        <div class="acts">${p.hidden ? '<button type="button" class="btn" data-pa="show">Tampilkan lagi</button>' : '<button type="button" class="btn" data-pa="hide">Sembunyikan</button>'}</div>
      </li>`).join('');
    $('#empty').hidden = !!list.length;
    $('#empty').textContent = 'Belum ada polaroid. Tamu membuatnya di tablet polaroid.';
  }
  function render() {
    capsule();
    $('#approval').checked = data.approval;
    const all = data.items;
    const counts = { all: all.length, wait: all.filter(waiting).length, hidden: all.filter((w) => w.hidden).length };
    counts.photos = (data.entries || []).length;
    document.querySelectorAll('.tabs button').forEach((b) => { b.querySelector('span').textContent = `(${counts[b.dataset.f]})`; });
    if (filter === 'photos') return photos();
    const list = all.filter((w) => filter === 'all' || (filter === 'wait' ? waiting(w) : w.hidden));
    $('#empty').hidden = !!list.length;
    $('#empty').textContent = filter === 'wait' ? 'Tidak ada ucapan yang menunggu.' : filter === 'hidden' ? 'Tidak ada ucapan yang disembunyikan.' : 'Belum ada ucapan.';
    $('#list').innerHTML = list.map((w) => `
      <li class="mod-item${w.hidden ? ' is-hidden' : ''}" data-id="${BT.esc(w.id)}">
        <header>
          <b>${BT.esc(w.name || 'Tanpa nama')}</b>
          ${w.anon ? '<span class="tag">nama disembunyikan di layar</span>' : ''}
          ${w.hidden ? '<span class="tag warn">disembunyikan</span>' : waiting(w) ? '<span class="tag warn">menunggu</span>' : ''}
          <small class="muted">${BT.fmt(w.at, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>
        </header>
        <p>${BT.esc(w.text)}</p>
        <div class="acts">
          ${waiting(w) ? '<button type="button" class="btn btn-primary" data-a="approve">Setujui</button>' : ''}
          ${w.hidden ? '<button type="button" class="btn" data-a="show">Tampilkan lagi</button>' : '<button type="button" class="btn" data-a="hide">Sembunyikan</button>'}
        </div>
      </li>`).join('');
  }
  $('#list').addEventListener('click', async (e) => {
    const pb = e.target.closest('button[data-pa]');
    if (pb) {
      const id = pb.closest('li').dataset.photo, p = data.entries.find((x) => x.id === id);
      pb.disabled = true;
      try { await BT.mod.setEntry(id, pb.dataset.pa); p.hidden = pb.dataset.pa === 'hide'; render(); }
      catch { pb.disabled = false; fail('Belum tersimpan. Periksa sinyal lalu coba lagi.'); }
      return;
    }
    const b = e.target.closest('button[data-a]'); if (!b) return;
    const id = b.closest('li').dataset.id, a = b.dataset.a, w = data.items.find((x) => x.id === id);
    b.disabled = true; fail('');
    try {
      await BT.mod.set(id, a);
      if (a === 'hide') w.hidden = true; if (a === 'show') w.hidden = false; if (a === 'approve') w.approved = true;
      render();
    } catch { b.disabled = false; fail('Belum tersimpan. Periksa sinyal lalu coba lagi.'); }
  });

  render();
  // Ucapan baru muncul sendiri. Tidak diperbarui saat ada tombol yang sedang ditekan/fokus agar daftar tidak melompat.
  setInterval(async () => {
    if (document.hidden || document.activeElement?.closest?.('.mod-item')) return;
    try { data = await BT.mod.list(); render(); } catch {}
  }, 5000);
})();
