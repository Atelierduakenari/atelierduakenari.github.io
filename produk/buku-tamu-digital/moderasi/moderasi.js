// Moderasi untuk pengantin/kru: masuk dengan kode (?k= atau ketik), sembunyikan/setujui ucapan, buka TV/buku/poster.
(async () => {
  const $ = (s) => document.querySelector(s);
  let ev, data = { approval: false, items: [] }, filter = 'all';

  try { ev = await BT.event(); await BT.look(true); }
  catch (e) { console.warn(e); $('#loading').hidden = true; $('#failed').hidden = false; return; }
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
  };
  mode.addEventListener('change', links); links();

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
  function render() {
    $('#approval').checked = data.approval;
    const all = data.items;
    const counts = { all: all.length, wait: all.filter(waiting).length, hidden: all.filter((w) => w.hidden).length };
    document.querySelectorAll('.tabs button').forEach((b) => { b.querySelector('span').textContent = `(${counts[b.dataset.f]})`; });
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
