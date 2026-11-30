// Album acara + moderasi QR Digicam untuk pengantin/kru. Alamat: moderasi/?e=<slug>&m=<kode moderasi>.
// Kode dibuat pemilik dengan digicam_new_key('<slug>'). Tanpa Supabase = mode CONTOH (perubahan hanya di layar ini).
(async () => {
  const D = window.Digicam, $ = (s) => document.querySelector(s);
  let kode = (D.q.get('m') || '').trim(), data = null, urls = {}, filter = 'semua';
  const status = (x) => x.minta_hapus ? ['bad', 'Tamu minta dihapus'] : x.hidden ? ['bad', 'Disembunyikan'] : !x.approved ? ['warn', 'Menunggu setuju'] : ['ok', 'Tampil'];
  const waktu = (t) => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  let ev;
  try { ev = await D.acara(); } catch { $('#sub').textContent = 'Acara tidak ditemukan. Periksa alamat dari panitia.'; return; }
  $('#names').textContent = (ev.names || []).join(' & ') || 'Album kamera acara';
  $('#contoh').hidden = !ev.is_sample;
  if (ev.kredit === false) $('#brand').hidden = true;
  if (!D.paket(ev)) { $('#sub').textContent = 'Layanan kamera acara tidak termasuk paket acara ini.'; return; }

  // ---------- data ----------
  function dataContoh() {
    const items = Array.from({ length: 18 }, (_, i) => ({ id: `c${i}`, r2_key: `c${i}`, at: Date.now() - i * 600e3,
      hidden: i === 4, approved: i !== 2 && i !== 7, minta_hapus: i === 11,
      meja: i % 3 ? String(1 + (i % 8)) : null, misi: i % 4 === 1 ? 'Foto bersama mempelai' : null }));
    items[11].hidden = true;
    return { approval: false, paket: D.paket(ev), items, log: [{ action: 'sembunyikan', actor: 'tamu', at: Date.now() - 900e3 }] };
  }
  async function muat() {
    if (!D.LIVE) { data ||= dataContoh(); data.items.forEach((x, i) => (urls[x.r2_key] ||= D.contoh(i + 1))); return; }
    data = await D.rpc('digicam_mod_list', { p_slug: D.slug, p_key: kode });
    const perlu = data.items.map((x) => x.r2_key).filter((k) => !urls[k]);
    if (perlu.length) Object.assign(urls, await D.urls(kode, perlu));
  }
  async function aksi(id, act) {
    if (!D.LIVE) {
      const x = data.items.find((y) => y.id === id);
      if (act === 'hide') x.hidden = true; if (act === 'show' && !x.minta_hapus) x.hidden = false;
      if (act === 'approve') x.approved = true;
      data.log.unshift({ action: { hide: 'sembunyikan', show: 'tampilkan', approve: 'setujui' }[act], actor: 'kode moderasi', at: Date.now() });
      return;
    }
    await D.rpc('digicam_mod_set', { p_slug: D.slug, p_key: kode, p_id: id, p_action: act });
    await muat();
  }

  // ---------- tampilan ----------
  function render() {
    const lolos = { semua: () => true, tampil: (x) => !x.hidden && x.approved, menunggu: (x) => !x.hidden && !x.approved, sembunyi: (x) => x.hidden }[filter];
    const items = data.items.filter(lolos);
    const tampil = data.items.filter((x) => !x.hidden && x.approved).length;
    $('#sub').textContent = `${data.items.length} foto dari tamu · ${tampil} tampil di album${data.paket === 'album-tv' ? ' & TV' : ''}`;
    $('#approval').checked = !!data.approval;
    $('#approval-wrap').hidden = data.paket !== 'album-tv';
    const grid = $('#grid'); grid.replaceChildren();
    for (const x of items) {
      const [cls, label] = status(x), el = document.createElement('article');
      el.className = 'item' + (x.hidden ? ' dim' : '');
      el.innerHTML = `<button class="foto" aria-label="Perbesar foto"><img alt="" loading="lazy"></button>
        <span class="tag ${cls}"></span><span class="label"></span><div class="acts"></div>`;
      el.querySelector('img').src = urls[x.r2_key] || '';
      el.querySelector('.tag').textContent = `${label} · ${waktu(x.at)}`;
      el.querySelector('.label').textContent = [x.meja && `Meja ${x.meja.replace(/^meja\s*/i, '')}`, x.misi].filter(Boolean).join(' · ');
      el.querySelector('.foto').onclick = () => { $('#lb-img').src = urls[x.r2_key]; $('#lightbox').hidden = false; $('#lb-close').focus(); };
      const acts = el.querySelector('.acts'), tombol = (t, a, main) => { const b = document.createElement('button'); b.className = 'act' + (main ? ' main' : ''); b.textContent = t; b.onclick = () => jalan(x.id, a); acts.append(b); };
      if (!x.approved && !x.hidden) tombol('Setujui', 'approve', true);
      if (x.hidden) { if (!x.minta_hapus) tombol('Tampilkan', 'show'); } else tombol('Sembunyikan', 'hide');
      grid.append(el);
    }
    $('#empty').hidden = items.length > 0;
    $('#log').innerHTML = '';
    for (const l of data.log.slice(0, 15)) { const li = document.createElement('li'); li.textContent = `${waktu(l.at)} · ${l.actor} · ${l.action}`; $('#log').append(li); }
  }
  async function jalan(id, act) {
    $('#msg').textContent = 'Menyimpan…';
    try { await aksi(id, act); $('#msg').textContent = 'Tersimpan.'; render(); }
    catch { $('#msg').textContent = 'Gagal menyimpan. Periksa sinyal lalu coba lagi.'; }
  }

  document.querySelectorAll('.tabs button').forEach((b) => (b.onclick = () => {
    filter = b.dataset.f; document.querySelectorAll('.tabs button').forEach((y) => y.setAttribute('aria-pressed', y === b)); render();
  }));
  $('#approval').onchange = async (e) => {
    try {
      if (D.LIVE) { await D.rpc('digicam_mod_approval', { p_slug: D.slug, p_key: kode, p_on: e.target.checked }); await muat(); }
      else data.approval = e.target.checked;
      $('#msg').textContent = e.target.checked ? 'Foto baru menunggu persetujuan sebelum tampil.' : 'Foto baru langsung tampil.';
    } catch { e.target.checked = !e.target.checked; $('#msg').textContent = 'Gagal menyimpan pengaturan.'; }
  };
  $('#lb-close').onclick = () => ($('#lightbox').hidden = true);

  async function buka() {
    try { await muat(); $('#login').hidden = true; $('#album').hidden = false; render(); setInterval(() => muat().then(render).catch(() => {}), 30000); }
    catch (e) { $('#login').hidden = false; $('#login-err').textContent = /Kode/.test(e.message) ? 'Kode moderasi salah.' : 'Gagal memuat. Periksa sinyal.'; $('#sub').textContent = 'Masukkan kode moderasi.'; }
  }
  $('#login').onsubmit = (e) => { e.preventDefault(); kode = $('#kode').value.trim(); buka(); };
  if (D.LIVE && kode.length < 6) { $('#login').hidden = false; $('#sub').textContent = 'Masukkan kode moderasi.'; } else buka();
})();
