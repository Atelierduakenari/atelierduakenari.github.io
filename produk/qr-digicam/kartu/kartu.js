// Kartu QR meja: kartu/?e=<slug>&k=<kode khusus digicam dari dasbor>. Tanpa k = kartu CONTOH (QR ke mode coba).
(async () => {
  const $ = (s) => document.querySelector(s);
  const q = new URLSearchParams(location.search);
  const slug = (q.get('e') || '').toLowerCase(), kode = (q.get('k') || '').trim();
  const CFG = window.UNDANGAN_CONFIG || {};
  const LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY);
  if (!/^[a-z0-9-]{3,60}$/.test(slug)) { $('#lembar').textContent = 'Alamat belum lengkap. Buka dari dasbor pemilik.'; return; }

  let ev = null;
  if (LIVE) ev = await fetch(`${CFG.SUPABASE_URL.replace(/\/+$/, '')}/rest/v1/rpc/get_event`, { method: 'POST',
    headers: { ...CFG.SKEMA, apikey: CFG.SUPABASE_ANON_KEY, Authorization: `Bearer ${CFG.SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_slug: slug, p_code: null }) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!ev) ev = await fetch(`../../undangan-digital/events/${slug}.json`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  if (!ev) { $('#lembar').textContent = 'Acara tidak ditemukan.'; return; }
  const T = window.DK_TEMA, tema = T.terapkan({ motif: ev.style, ...(ev.theme || {}) });
  const contoh = !kode || !/^[A-Za-z0-9_-]{6,64}$/.test(kode);
  $('#contoh').hidden = !contoh;
  const nama = (ev.names || []).join(' & ') || ev.label || 'Acara';
  $('#nama-acara').textContent = `· ${nama}`;
  document.title = `Kartu meja · ${nama}`;
  const tv = (ev.paket?.['qr-digicam']?.pilihan || (ev.is_sample ? 'album-tv' : '')) === 'album-tv';
  const kredit = ev.kredit !== false;

  const el = (tag, cls, teks) => { const e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; };
  function qrSvg(meja) {
    const u = new URL('../', location.href);
    u.search = new URLSearchParams({ e: slug, ...(contoh ? { uji: '1' } : { k: kode }), ...(meja ? { meja: String(meja) } : {}) }).toString();
    const g = window.qrcode(0, 'M'); g.addData(u.href); g.make(); // koreksi M: tahan lipatan & sedikit noda
    const d = el('div', 'qr'); d.innerHTML = g.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); d.dataset.url = u.href;
    return d;
  }
  function mono() { // inisial dalam bingkai tema acara
    const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path'), t = document.createElementNS(ns, 'text');
    s.setAttribute('viewBox', '0 0 1 1.2'); s.setAttribute('class', 'mono'); s.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', tema.bingkai || T.BINGKAI); p.setAttribute('fill', 'none'); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '.04');
    p.setAttribute('transform', 'translate(.04 .1) scale(.92 1.05)');
    t.setAttribute('x', '.5'); t.setAttribute('y', '.86'); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', '.3');
    t.setAttribute('font-family', getComputedStyle(document.documentElement).getPropertyValue('--tema-huruf-judul')); t.setAttribute('fill', 'currentColor');
    t.textContent = T.inisial(ev.names || []).join('');
    s.append(p, t); return s;
  }
  const AJAK = 'Pinjam kamera jadul kami';
  const LANGKAH = tv ? 'Pindai, jepret, lalu lihat fotomu muncul di TV.' : 'Pindai, jepret, dan fotomu masuk album pengantin.';
  function bawah(meja) {
    const b = el('div', 'bawah'); b.append(el('span', '', meja ? `Meja ${meja}` : 'Tanpa aplikasi'), el('span', '', kredit ? 'kenari.dkandco.id' : ''));
    return b;
  }
  function muka(meja) {
    const m = el('section', 'muka'); m.append(mono(), el('p', 'nama', nama), qrSvg(meja));
    const a = el('div'); a.append(el('p', 'ajak', AJAK), el('p', 'langkah', LANGKAH)); m.append(a, bawah(meja));
    return m;
  }
  function mukaTenda(meja) {
    const m = el('section', 'muka'), k = el('div', 'kanan');
    k.append(mono(), el('p', 'nama', nama), el('p', 'ajak', AJAK), el('p', 'langkah', LANGKAH));
    m.append(qrSvg(meja), k, bawah(meja)); return m;
  }

  function gambar() {
    const bentuk = $('#bentuk').value, n = Math.max(0, Math.min(80, Math.floor(+$('#meja').value || 0)));
    const meja = n ? Array.from({ length: n }, (_, i) => i + 1) : [0, 0, 0, 0].slice(0, bentuk === 'tenda' ? 2 : +bentuk.split('-')[1] || 1);
    const per = bentuk === 'tenda' ? 2 : +bentuk.split('-')[1];
    $('#halaman').textContent = `@page { size: A4 ${bentuk === 'tenda' ? 'landscape' : 'portrait'}; margin: 0; }`;
    const L = $('#lembar'); L.replaceChildren();
    for (let i = 0; i < meja.length; i += per) {
      const lb = el('div', `a4 ${bentuk === 'tenda' ? 'tenda' : bentuk}`);
      for (const nm of meja.slice(i, i + per)) {
        if (bentuk === 'tenda') { const t = el('div', 'tenda-kartu'); t.append(mukaTenda(nm), mukaTenda(nm)); lb.append(t); }
        else lb.append(muka(nm));
      }
      L.append(lb);
    }
  }
  $('#bentuk').onchange = gambar; $('#meja').oninput = gambar;
  $('#cetak').onclick = () => print();
  await document.fonts?.ready; gambar();
})();
