// Dasbor pemilik Atelier Dua Kenari: semua acara, nama/tanggal, tema (satu untuk semua layanan), paket, kode & link, dan pemakaian.
// Masuk lewat link email (sesi 'dk-owner', sama dengan halaman pemilik Telepon & Serah Terima). Data dijaga RLS: pemilik hanya melihat acaranya.
// Links open in a new tab WITHOUT noopener on purpose: same origin, so the 'dk-owner' sessionStorage login carries over.
(() => {
  const $ = (s) => document.querySelector(s);
  const C = window.UNDANGAN_CONFIG || {};
  const PEMAKAIAN = [['rsvps', 'RSVP'], ['wishes', 'Ucapan'], ['guestbook_entries', 'Buku tamu'], ['booth_photos', 'Foto booth'], ['digicam_photos', 'Foto digicam'], ['audio_messages', 'Pesan suara']];
  let tok = null, acara = [], preset = {}, paket = {}, sedang = null;

  const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e[k] = v; e.append(...kids); return e; };
  const tampil = (id) => { for (const s of ['#masuk', '#daftar', '#ubah']) $(s).hidden = s !== id; $('#status').hidden = true; };

  async function api(path, opt = {}) {
    const r = await fetch(`${C.SUPABASE_URL}${path}`, { ...opt, headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json', ...(opt.headers || {}) } });
    if (r.status === 401) { try { sessionStorage.removeItem('dk-owner'); } catch {} location.reload(); throw new Error('Sesi habis'); }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || `HTTP ${r.status}`);
    return r.status === 204 ? null : r.json();
  }
  async function hitung(tabel, id) {
    const r = await fetch(`${C.SUPABASE_URL}/rest/v1/${tabel}?event_id=eq.${id}&select=event_id`, { method: 'HEAD', headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${tok}`, Prefer: 'count=exact' } });
    return r.ok ? Number((r.headers.get('content-range') || '').split('/')[1]) || 0 : null; // null = tabel/izin belum ada
  }

  async function mulai() {
    if (!C.SUPABASE_URL) { $('#status').textContent = 'Supabase belum disambungkan (undangan-digital/config.js kosong).'; return; }
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get('access_token')) { try { sessionStorage.setItem('dk-owner', h.get('access_token')); } catch {} history.replaceState(null, '', location.pathname); }
    try { tok = sessionStorage.getItem('dk-owner'); } catch {}
    if (!tok) return tampil('#masuk');
    if (!(await api('/rest/v1/rpc/is_pemilik', { method: 'POST', body: '{}' }))) {
      $('#keluar').hidden = false;
      $('#status').textContent = 'Akun ini belum punya izin pemilik. Minta pemilik utama menambahkan akun Anda.';
      return;
    }
    // Sample events (no owner yet) become this owner's, so every test on the sample links shows up here.
    await api('/rest/v1/rpc/klaim_acara_contoh', { method: 'POST', body: '{}' }).catch(() => {});
    [preset, paket] = await Promise.all(['../bersama/tema-preset.json', '../bersama/paket.json'].map((u) => fetch(u).then((r) => r.json())));
    isiPilihan();
    $('#keluar').hidden = false;
    await muatDaftar();
  }

  async function muatDaftar() {
    clearInterval(ulang);
    acara = await api('/rest/v1/events?select=id,slug,style,config,status,created_at&order=created_at.desc');
    tampil('#daftar');
    const klien = acara.filter((a) => !a.config?.is_sample), contoh = acara.filter((a) => a.config?.is_sample);
    $('#kosong').hidden = klien.length > 0;
    $('#grup-contoh').hidden = !contoh.length;
    const kartu = acara.map((a) => [a, kartuAcara(a)]);
    $('#acara').replaceChildren(...kartu.filter(([a]) => !a.config?.is_sample).map(([, k]) => k));
    $('#contoh-acara').replaceChildren(...kartu.filter(([a]) => a.config?.is_sample).map(([, k]) => k));
    const total = Object.fromEntries(PEMAKAIAN.map(([, n]) => [n, 0]));
    await Promise.all(kartu.map(async ([a, k]) => {
      const angka = await Promise.all(PEMAKAIAN.map(([t]) => hitung(t, a.id)));
      k.querySelector('.pakai').replaceChildren(...PEMAKAIAN.map(([, n], j) => el('span', {}, el('b', { textContent: angka[j] ?? '–' }), n)));
      if (!a.config?.is_sample) PEMAKAIAN.forEach(([, n], j) => { total[n] += angka[j] || 0; });
    }));
    const live = klien.filter((a) => a.status === 'live').length;
    $('#ringkas').replaceChildren(el('span', { textContent: `${klien.length} acara klien · ${live} live` }), ...Object.entries(total).map(([n, v]) => el('span', { textContent: `${v} ${n.toLowerCase()}` })));
  }

  // ---------- Pantau: everything the event's guests made, refreshed every 20 s while open ----------
  let ulang = 0;
  const jam = (t) => new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Makassar' });
  const ambil = (path) => api(path).catch(() => null); // null = that product's table is not installed yet
  async function tandatangan(slug, files) {
    const urls = {};
    for (let i = 0; i < files.length; i += 200) {
      const r = await fetch(`${C.SUPABASE_URL}/functions/v1/r2-sign`, { method: 'POST', headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ mode: 'pemilik', slug, files: files.slice(i, i + 200) }) }).catch(() => null);
      if (!r?.ok) throw new Error(r?.status === 403 ? 'Acara ini bukan milik akun Anda.' : 'Foto dan suara belum bisa dibuka: fungsi r2-sign perlu diperbarui.');
      Object.assign(urls, (await r.json()).urls);
    }
    return urls;
  }
  function isiDaftar(id, rows, baris) {
    $(`#${id}-kosong`).hidden = !!rows?.length;
    $(`#${id}`).replaceChildren(...(rows || []).map(baris));
  }
  async function pantau(a) {
    $('#pantau-status').textContent = 'Memuat…';
    const q = `event_id=eq.${a.id}`;
    const [booth, digicam, buku, suara, tamu, rsvp, ucapan, hadiah] = await Promise.all([
      ambil(`/rest/v1/booth_photos?${q}&select=r2_key,kind,status,delete_requested_at,taken_at&order=taken_at.desc&limit=80`),
      ambil(`/rest/v1/digicam_photos?${q}&select=*&order=created_at.desc&limit=80`), // select=* so newer columns (table_label, mission) appear when present
      ambil(`/rest/v1/guestbook_entries?${q}&select=r2_key,guest,kind,hidden,created_at&order=created_at.desc&limit=80`),
      ambil(`/rest/v1/audio_messages?${q}&r2_key=not.is.null&select=*&order=recorded_at.desc&limit=80`), // * so photo_r2_key shows once installed
      ambil(`/rest/v1/guestbook_checkins?${q}&select=*,guests(name)&order=at.desc&limit=300`), // * : nama/asal/pax from the reception desk when installed
      ambil(`/rest/v1/rsvps?${q}&select=name,attend,people,updated_at&order=updated_at.desc&limit=300`),
      ambil(`/rest/v1/wishes?${q}&select=*&order=created_at.desc&limit=100`),
      ambil(`/rest/v1/guestbook_gifts?${q}&select=*&order=created_at.desc&limit=300`),
    ]);
    const namaTamu = Object.fromEntries((tamu || []).map((x) => [x.id, x.guests?.name || x.nama || 'Tamu']));
    const foto = [
      ...(booth || []).map((x) => ({ k: x.r2_key, asal: x.kind === 'video' ? 'Booth video' : 'Booth', t: x.taken_at, redup: x.status !== 'tampil' || !!x.delete_requested_at, video: x.kind === 'video', ket: x.delete_requested_at ? 'Tamu minta hapus' : x.status !== 'tampil' ? 'Disembunyikan' : '' })),
      ...(digicam || []).map((x) => ({ k: x.r2_key, asal: ['Digicam', x.table_label && (/^meja/i.test(x.table_label) ? x.table_label : `Meja ${x.table_label}`)].filter(Boolean).join(' · '), nama: x.mission, t: x.created_at, redup: x.hidden || !x.approved || !!x.delete_requested_at, ket: x.delete_requested_at ? 'Tamu minta hapus' : x.hidden ? 'Disembunyikan' : !x.approved ? 'Menunggu setuju' : '' })),
      ...(buku || []).map((x) => ({ k: x.r2_key, asal: x.kind === 'gambar' ? 'Gambar' : 'Polaroid', t: x.created_at, redup: x.hidden, nama: x.guest })),
    ].sort((p, r) => new Date(r.t) - new Date(p.t)).slice(0, 120);
    const orang = (tamu || []).reduce((s, x) => s + (x.pax || 1), 0);
    $('#pantau-angka').replaceChildren(...[[foto.length, 'foto & video'], [(suara || []).length, 'pesan suara'], [(tamu || []).length, `tamu hadir (${orang} orang)`], [(hadiah || []).length, 'hadiah'], [(rsvp || []).filter((r) => r.attend).length, 'RSVP hadir'], [(ucapan || []).length, 'ucapan']]
      .map(([v, n]) => el('span', { textContent: `${v} ${n}` })));
    isiDaftar('tamu', tamu, (x) => el('li', {}, el('b', { textContent: x.guests?.name || x.nama || 'Tamu' }),
      ` · ${x.pax || 1} orang${x.guest_id === null ? ' · tanpa undangan' : ''}${x.asal ? ` · ${x.asal}` : ''} `, el('span', { className: 'waktu', textContent: jam(x.at) })));
    isiDaftar('rsvp', rsvp, (x) => el('li', {}, el('b', { textContent: x.name }), ` · ${x.attend ? `hadir, ${x.people} orang` : 'tidak hadir'} `, el('span', { className: 'waktu', textContent: jam(x.updated_at) })));
    isiDaftar('ucapan', ucapan, (x) => el('li', {}, el('b', { textContent: x.name }), x.anon ? ' (tampil tanpa nama untuk tamu lain)' : '', el('div', { textContent: x.body })));
    let urls = {}, pesan = `Diperbarui ${jam(new Date())}. Otomatis setiap 20 detik.`;
    const kunci = [...foto.map((f) => f.k), ...(suara || []).flatMap((s) => [s.r2_key, s.photo_r2_key].filter(Boolean)), ...(hadiah || []).map((h) => h.r2_key).filter(Boolean)];
    if (kunci.length) try { urls = await tandatangan(a.slug, kunci); } catch (err) { pesan = err.message; }
    isiDaftar('foto', foto, (f) => {
      const media = f.video ? el('video', { src: urls[f.k] || '', muted: true, playsInline: true, preload: 'metadata' }) : el('img', { src: urls[f.k] || '', alt: `${f.asal}${f.nama ? `, ${f.nama}` : ''}, ${jam(f.t)}`, loading: 'lazy', width: 300, height: 400 });
      const ket = f.ket || (f.redup ? 'Disembunyikan' : '');
      return el('a', { href: urls[f.k] || '#', target: '_blank', className: f.redup ? 'redup' : '', title: ket }, media, el('span', { className: 'asal', textContent: ket ? `${f.asal} · ${ket}` : f.asal }));
    });
    isiDaftar('suara', suara, (s) => el('li', { className: s.photo_r2_key ? 'berfoto' : '' },
      s.photo_r2_key && urls[s.photo_r2_key] ? el('img', { className: 'wajah', src: urls[s.photo_r2_key], alt: `Foto ${s.guest_name || 'penelepon'}`, width: 56, height: 56, loading: 'lazy' }) : '',
      el('b', { textContent: s.guest_name || 'Tanpa nama' }), ` · ${Math.round(s.duration)} detik${s.untuk === 'orangtua' ? ' · untuk orang tua' : ''}${s.status === 'hidden' ? ' · disembunyikan' : ''} `,
      el('span', { className: 'waktu', textContent: jam(s.recorded_at) }),
      urls[s.r2_key] ? el('audio', { controls: true, preload: 'none', src: urls[s.r2_key] }) : ''));
    $('#hadiah-blok').hidden = hadiah === null; // table not installed yet: hide the section
    isiDaftar('hadiah', hadiah, (h) => el('li', { className: h.r2_key ? 'berfoto' : '' },
      h.r2_key && urls[h.r2_key] ? el('a', { href: urls[h.r2_key], target: '_blank' }, el('img', { className: 'wajah kotak', src: urls[h.r2_key], alt: `Foto hadiah dari ${namaTamu[h.checkin_id] || 'tamu'}`, width: 56, height: 56, loading: 'lazy' })) : '',
      el('b', { textContent: namaTamu[h.checkin_id] || 'Tamu' }), ` · ${h.jenis}${h.nominal != null ? ` · Rp${Number(h.nominal).toLocaleString('id-ID')}` : ''} `,
      el('span', { className: 'waktu', textContent: jam(h.created_at) }), h.catatan ? el('div', { textContent: h.catatan }) : ''));
    $('#pantau-status').textContent = pesan;
  }
  function pilihTab(id) {
    for (const [t, p] of [['t-pantau', '#pantau'], ['t-atur', '#form-acara'], ['t-alat', '#alat']]) {
      const on = t === id;
      $(`#${t}`).setAttribute('aria-selected', String(on));
      $(p).hidden = !on;
    }
    clearInterval(ulang);
    if (id === 't-pantau') { pantau(sedang); ulang = setInterval(() => { if (!document.hidden) pantau(sedang); }, 20000); }
  }

  function kartuAcara(a) {
    const c = a.config || {};
    const tgl = c.date ? new Date(c.date).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Makassar' }) : 'tanggal belum diisi';
    const b = el('button', { className: 'kartu acara', type: 'button' },
      el('span', { className: `lencana ${a.status}`, textContent: a.status.toUpperCase() }),
      el('h2', { textContent: (c.names || []).filter(Boolean).join(' & ') || a.slug }),
      el('p', { className: 'meta', textContent: `${c.label || ''} · ${tgl} · ${preset[a.style]?.nama || a.style}` }),
      el('div', { className: 'pakai' }, el('span', { textContent: 'Menghitung…' })));
    b.style.setProperty('--aksen', c.theme?.accent || '#5E1C26');
    b.onclick = () => buka(a);
    return b;
  }

  function isiPilihan() {
    $('#gaya').replaceChildren(...Object.entries(preset).map(([id, t]) => new Option(t.nama, id)));
    const jt = (v) => (v / 1e6).toLocaleString('id-ID');
    $('#gabungan').append(...paket.paket_gabungan.map((p) => new Option(`${p.nama} (${p.harga_min ? `Rp${jt(p.harga_min)}–${jt(p.harga_maks)} jt` : 'harga belum ditentukan'})`, p.id)));
    // Per service: its option, its add-ons (config.paket[id].tambahan) and, for the booth, rental hours.
    $('#layanan').replaceChildren(...Object.entries(paket.layanan).map(([id, l]) => {
      const s = el('select', { name: `paket:${id}` }, new Option('Tidak dipakai', ''), ...l.pilihan.map((p) => new Option(p.nama, p.id)));
      const ext = (l.tambahan || []).map((t) => el('label', { className: 'centang' }, el('input', { type: 'checkbox', name: `tambahan:${id}`, value: t.id }), t.nama));
      const jam = l.satuan === 'jam' ? [el('label', {}, 'Jumlah jam', el('input', { type: 'number', name: `jam:${id}`, min: 1, max: 12, value: 3 }))] : [];
      return el('div', { className: 'satu-layanan' }, el('label', {}, l.nama, s), ...jam, ...ext);
    }));
    $('#gabungan').onchange = () => {
      const p = paket.paket_gabungan.find((x) => x.id === $('#gabungan').value);
      if (!p) return;
      for (const id of Object.keys(paket.layanan)) $(`[name="paket:${id}"]`).value = p.isi_usulan[id] || '';
    };
  }

  const f = () => $('#form-acara').elements;
  function warnaGaya() {
    const t = preset[f().gaya.value];
    for (const k of ['bg', 'fg', 'accent', 'card']) f()[k].value = t[k].length === 4 ? '#' + [...t[k].slice(1)].map((x) => x + x).join('') : t[k];
    pratinjau();
  }
  function pratinjau() {
    const p = $('#pratinjau'), t = preset[f().gaya.value];
    p.style.background = f().bg.value; p.style.color = f().fg.value;
    p.querySelector('.pj-label').style.color = f().accent.value;
    const n = p.querySelector('.pj-nama');
    n.textContent = [f().nama1.value, f().nama2.value].filter(Boolean).join(' & ') || 'Nama & Nama';
    n.style.fontFamily = `'${t.font_display}', serif`;
    const tb = p.querySelector('.pj-tombol'); tb.style.background = f().accent.value; tb.style.color = f().bg.value;
    if (!document.querySelector(`link[data-font="${t.font_display}"]`)) document.head.append(el('link', { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?family=${encodeURIComponent(t.font_display)}&display=swap`, dataset: { font: t.font_display } }));
  }

  function buka(a) {
    sedang = a || null;
    const c = a?.config || {}, form = $('#form-acara');
    form.reset();
    $('#judul-ubah').textContent = a ? (c.names || []).join(' & ') || a.slug : 'Acara baru';
    f().nama1.value = c.names?.[0] || ''; f().nama2.value = c.names?.[1] || '';
    if (a) { f().label.value = c.label || ''; f().kota.value = c.city || 'Samarinda'; }
    f().tanggal.value = c.date ? new Date(new Date(c.date).getTime() + 8 * 3600e3).toISOString().slice(0, 16) : '';
    f().slug.value = a?.slug || ''; f().slug.readOnly = !!a;
    f().gaya.value = a?.style || 'jawa';
    warnaGaya();
    if (c.theme) for (const k of ['bg', 'fg', 'accent', 'card']) if (/^#[0-9a-f]{6}$/i.test(c.theme[k] || '')) f()[k].value = c.theme[k];
    for (const id of Object.keys(paket.layanan)) {
      $(`[name="paket:${id}"]`).value = c.paket?.[id]?.pilihan || '';
      for (const cb of document.querySelectorAll(`[name="tambahan:${id}"]`)) cb.checked = (c.paket?.[id]?.tambahan || []).includes(cb.value);
      const j = $(`[name="jam:${id}"]`); if (j) j.value = c.paket?.[id]?.jam || 3;
    }
    f().kredit.checked = c.kredit !== false;
    f().status.value = a?.status || 'draft';
    $('#pesan-simpan').textContent = '';
    pratinjau();
    $('#tab').hidden = !a;
    tampil('#ubah');
    if (a) { muatAlat(a); pilihTab('t-pantau'); } else { $('#alat').hidden = true; $('#pantau').hidden = true; $('#form-acara').hidden = false; }
    window.scrollTo(0, 0);
  }

  async function simpan(e) {
    e.preventDefault();
    const tombol = e.submitter; tombol.disabled = true;
    try {
      const t = preset[f().gaya.value], lama = sedang?.config || {};
      const pk = {};
      for (const id of Object.keys(paket.layanan)) {
        const v = $(`[name="paket:${id}"]`).value;
        if (!v) continue;
        pk[id] = { ...(lama.paket?.[id] || {}), pilihan: v, tambahan: [...document.querySelectorAll(`[name="tambahan:${id}"]:checked`)].map((cb) => cb.value) };
        const j = $(`[name="jam:${id}"]`); if (j) pk[id].jam = Math.min(12, Math.max(1, Number(j.value) || 3));
      }
      // Merge into the existing config so fields edited elsewhere (schedule, gallery, gift, ...) are kept.
      const config = {
        ...lama,
        label: f().label.value.trim(), names: [f().nama1.value.trim(), f().nama2.value.trim()].filter(Boolean),
        date: `${f().tanggal.value}:00+08:00`, timezone: 'Asia/Makassar', tz_label: 'WITA', city: f().kota.value.trim() || 'Samarinda',
        theme: { ...(lama.theme || {}), bg: f().bg.value, fg: f().fg.value, accent: f().accent.value, card: f().card.value, font_display: t.font_display, font_body: t.font_body, motif: f().gaya.value },
        paket: pk, kredit: f().kredit.checked,
      };
      if (!config.schedule) config.schedule = [{ title: config.label || 'Acara', start: config.date, place: config.city }];
      const isi = { style: f().gaya.value, config, status: f().status.value };
      const [hasil] = sedang
        ? await api(`/rest/v1/events?id=eq.${sedang.id}`, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(isi) })
        : await api('/rest/v1/events', { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify({ ...isi, slug: f().slug.value.trim() }) });
      sedang = hasil;
      $('#pesan-simpan').textContent = 'Tersimpan.';
      $('#judul-ubah').textContent = config.names.join(' & ');
      f().slug.readOnly = true; $('#tab').hidden = false; muatAlat(hasil);
    } catch (err) {
      $('#pesan-simpan').textContent = /duplicate|unique/i.test(err.message) ? 'Alamat link (slug) itu sudah dipakai. Ganti yang lain.' : `Gagal menyimpan: ${err.message}`;
    } finally { tombol.disabled = false; }
  }

  function linkTetap(a) {
    const u = (p) => new URL(`../${p}`, location.href).href, e = encodeURIComponent(a.slug), pk = a.config?.paket || {};
    const L = [['Undangan', u(`undangan-digital/u/?e=${e}`)]];
    if (pk['buku-tamu-digital']) L.push(['Buku tamu: formulir tamu', u(`buku-tamu-digital/tulis/?e=${e}`)], ['Buku tamu: layar TV', u(`buku-tamu-digital/tv/?e=${e}&mode=kenari`)]);
    if (pk['telepon-pesan-suara']) L.push(['Telepon: tablet (isi kode perangkat)', u(`telepon-pesan-suara/?e=${e}`)], ['Telepon: halaman pemilik', u(`telepon-pesan-suara/pemilik/?e=${e}`)]);
    if (pk['ipadbooth-acara']) L.push(['iPadBooth (pasang ke acara dengan kode perangkat)', u('ipadbooth-acara/')]);
    if (pk['serah-terima']) L.push(['Serah terima: halaman pemilik', u(`serah-terima/pemilik.html?e=${e}`)]);
    return L;
  }

  async function muatAlat(a) {
    $('#hasil-kode').replaceChildren();
    $('#link-tetap').replaceChildren(...linkTetap(a).map(([n, h]) => el('li', {}, `${n}: `, el('a', { href: h, textContent: h, target: '_blank' }))));
    const alat = await api(`/rest/v1/event_devices?event_id=eq.${a.id}&revoked=eq.false&select=id,label,created_at&order=created_at.desc`).catch(() => []);
    $('#perangkat').replaceChildren(...(alat.length ? alat.map((d) => {
      const cabut = el('button', { className: 'tombol kecil', type: 'button', textContent: 'Cabut' });
      cabut.onclick = async () => { if (!confirm(`Cabut "${d.label}"? Perangkat itu tidak bisa mengirim lagi.`)) return; await api(`/rest/v1/event_devices?id=eq.${d.id}`, { method: 'PATCH', body: JSON.stringify({ revoked: true }) }); muatAlat(a); };
      return el('li', {}, `${d.label} · ${new Date(d.created_at).toLocaleDateString('id-ID')} `, cabut);
    }) : [el('li', { textContent: 'Belum ada.' })]));
  }

  async function buatKode(fn) {
    const a = sedang, e = encodeURIComponent(a.slug), u = (p) => new URL(`../${p}`, location.href).href;
    const args = { p_slug: a.slug };
    if (fn === 'device_new') { const l = prompt('Nama perangkat (mis. iPad booth 1, QR meja)', 'Perangkat acara'); if (l === null) return; args.p_label = l; }
    try {
      const kode = await api(`/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });
      const link = {
        device_new: a.config?.paket?.['qr-digicam'] ? [['QR meja Digicam', u(`qr-digicam/?e=${e}&k=${kode}`)], ['TV Digicam', u(`qr-digicam/tv/?e=${e}&k=${kode}`)], ['Polaroid buku tamu', u(`buku-tamu-digital/polaroid/?e=${e}&d=${kode}`)]] : [],
        digicam_new_key: [['Album & moderasi pengantin', u(`qr-digicam/moderasi/?e=${e}&m=${kode}`)]],
        guestbook_new_key: [['Moderasi buku tamu', u(`buku-tamu-digital/moderasi/?e=${e}&k=${kode}`)], ['Buku/PDF', u(`buku-tamu-digital/buku/?e=${e}&k=${kode}`)]],
        audio_new_listen_key: [['Kotak suara pengantin', u(`telepon-pesan-suara/pengantin/?e=${e}&k=${kode}`)]],
      }[fn];
      if (fn === 'audio_new_listen_key') try { localStorage.setItem(`telepon-kunci:${a.slug}`, kode); } catch {}
      $('#hasil-kode').prepend(el('div', { className: 'kode' }, el('code', { textContent: kode }),
        el('ul', { className: 'link' }, ...link.map(([n, h]) => el('li', {}, `${n}: `, el('a', { href: h, textContent: h, target: '_blank' }))))));
      if (fn === 'device_new') muatAlat(a);
    } catch (err) { alert(`Gagal membuat kode: ${err.message}`); }
  }

  // Email + password. "Daftar" first asks r2-sign to create the FIRST owner without any confirmation e-mail
  // (Supabase's free mailer only reaches team addresses); after that, or with an older r2-sign, normal sign-up.
  $('#form-masuk').onsubmit = async (e) => {
    e.preventDefault();
    const daftar = e.submitter?.value === 'daftar', pesan = $('#pesan-masuk');
    const kirim = (url, body) => fetch(url, { method: 'POST', headers: { apikey: C.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
    const isi = { email: $('#email').value.trim(), password: $('#sandi').value };
    e.submitter.disabled = true; pesan.textContent = 'Sebentar…';
    let r, j = {}, lanjutMasuk = !daftar;
    if (daftar) {
      r = await kirim(`${C.SUPABASE_URL}/functions/v1/r2-sign`, { mode: 'daftar-pemilik', ...isi });
      j = r ? await r.json().catch(() => ({})) : {};
      if (j.ok) lanjutMasuk = true;
      else if (j.error === 'SUDAH_ADA') { e.submitter.disabled = false; pesan.textContent = 'Akun pemilik sudah ada. Isi email dan password-nya, lalu tekan Masuk.'; return; }
      else if (j.error === 'BAD_PASSWORD') { e.submitter.disabled = false; pesan.textContent = 'Password minimal 8 karakter.'; return; }
      else if (j.error === 'DAFTAR') { e.submitter.disabled = false; pesan.textContent = /already|exists|registered/i.test(j.detail) ? 'Email ini sudah terdaftar. Tekan Masuk.' : `Gagal mendaftar: ${j.detail || 'coba lagi'}`; return; }
    }
    if (!lanjutMasuk) r = await kirim(`${C.SUPABASE_URL}/auth/v1/signup?redirect_to=${encodeURIComponent(location.href.split('#')[0])}`, isi);
    else r = await kirim(`${C.SUPABASE_URL}/auth/v1/token?grant_type=password`, isi);
    e.submitter.disabled = false;
    j = r ? await r.json().catch(() => ({})) : {};
    if (j.access_token) { try { sessionStorage.setItem('dk-owner', j.access_token); } catch {} location.reload(); return; }
    if (daftar && !lanjutMasuk && r?.ok) { pesan.textContent = 'Akun dibuat. Buka email Anda dan ketuk link konfirmasi (kalau halaman sesudahnya error, abaikan saja), lalu kembali ke sini dan tekan Masuk.'; return; }
    const m = `${j.msg || j.error_description || j.message || ''}`;
    pesan.textContent = /not confirmed/i.test(m) ? 'Email belum dikonfirmasi. Ketuk link di email Anda dulu, lalu Masuk.'
      : /invalid/i.test(m) ? 'Email atau password salah.'
      : /registered|exists/i.test(m) ? 'Email ini sudah terdaftar. Tekan Masuk.'
      : `Gagal: ${m || 'tidak bisa menghubungi server'}`;
  };
  $('#keluar').onclick = () => { try { sessionStorage.removeItem('dk-owner'); } catch {} location.reload(); };
  $('#baru').onclick = () => buka(null);
  $('#kembali').onclick = () => muatDaftar();
  $('#form-acara').onsubmit = simpan;
  $('#gaya').onchange = warnaGaya;
  $('#reset-warna').onclick = warnaGaya;
  $('#form-acara').oninput = (e) => {
    if (!sedang && (e.target.name === 'nama1' || e.target.name === 'nama2')) f().slug.value = [f().nama1.value, f().nama2.value].filter(Boolean).join('-').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    pratinjau();
  };
  for (const b of document.querySelectorAll('[data-buat]')) b.onclick = () => buatKode(b.dataset.buat);
  for (const t of document.querySelectorAll('#tab [role=tab]')) t.onclick = () => pilihTab(t.id);
  $('#muat-ulang').onclick = () => pantau(sedang);
  mulai().catch((err) => { $('#status').hidden = false; $('#status').textContent = `Gagal memuat: ${err.message}`; });
})();
