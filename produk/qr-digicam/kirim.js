// QR Digicam · rol film di HP tamu + antrean unggah offline (KONVENSI: simpan dulu di HP, kirim begitu ada sinyal).
// Setiap jepretan masuk IndexedDB dulu, jadi tidak hilang walau sinyal putus atau halaman ditutup.
// Alur kirim per foto: Edge Function bersama r2-sign (put, produk "qr-digicam") → PUT ke R2 → RPC register_photo.
// Tiap langkah aman diulang: r2_key disimpan begitu file masuk R2, dan register_photo idempoten per r2_key.
// Blob tetap disimpan di HP: itulah album pribadi tamu.
window.DigicamRol = (() => {
  const DBN = 'dk-qr-digicam', ST = 'foto';
  let cfg = null, jalan = false, tunda = 0, timer = 0;
  const dengar = [];

  let dbp;
  const db = () => dbp || (dbp = new Promise((ok, no) => {
    const r = indexedDB.open(DBN, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }).createIndex('acara', 'slug');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }));
  const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => {
    const t = d.transaction(ST, mode); let hasil; Promise.resolve(f(t.objectStore(ST))).then((v) => (hasil = v));
    t.oncomplete = () => ok(hasil); t.onerror = () => no(t.error);
  }); };
  const req = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const taruh = (rec) => tx('readwrite', (s) => { s.put(rec); });
  const milikAcara = (slug) => tx('readonly', (s) => req(s.index('acara').getAll(slug)));

  async function rpc(fn, args) {
    const r = await fetch(`${cfg.url}/rest/v1/rpc/${fn}`, { method: 'POST',
      headers: { ...(window.UNDANGAN_CONFIG || {}).SKEMA, apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    const d = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(new Error(d?.message || `RPC ${r.status}`), { tetap: r.status === 400, status: r.status });
    return d;
  }

  async function kirimSatu(rec) {
    if (!rec.r2_key) {
      const s = await fetch(`${cfg.url}/functions/v1/r2-sign`, { method: 'POST',
        headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'put', slug: rec.slug, code: rec.code, product: 'qr-digicam', ext: 'jpg', size: rec.blob.size }) });
      if (!s.ok) throw Object.assign(new Error(s.status === 403 ? 'QR acara tidak dikenali' : `r2-sign ${s.status}`), { tetap: s.status === 403 || s.status === 400 });
      const { key, url, headers } = await s.json();
      const h = { ...headers }; delete h['content-length']; // diisi browser sendiri
      const p = await fetch(url, { method: 'PUT', headers: h, body: rec.blob });
      if (!p.ok) throw new Error(`R2 ${p.status}`);
      rec.r2_key = key; await taruh(rec); // file sudah di R2: jangan unggah ulang bila langkah berikut gagal
    }
    const dasar = { p_slug: rec.slug, p_code: rec.code, p_session: rec.sesi, p_r2_key: rec.r2_key };
    const label = { ...(rec.meja ? { p_table: rec.meja } : {}), ...(rec.misi ? { p_mission: rec.misi } : {}) };
    // shortcut: database lama tanpa p_table/p_mission menjawab 404 → kirim ulang tanpa label; hapus setelah digicam.sql baru live di semua project.
    const hasil = await rpc('register_photo', { ...dasar, ...label })
      .catch((e) => (e.status === 404 && Object.keys(label).length ? rpc('register_photo', dasar) : Promise.reject(e)));
    rec.terkirim = Date.now(); delete rec.galat; await taruh(rec);
    return hasil;
  }

  async function putar() {
    clearTimeout(timer);
    if (jalan || !cfg) return;
    jalan = true;
    try {
      const antre = (await milikAcara(cfg.slug)).filter((r) => !r.terkirim && !r.ditolak).sort((a, b) => a.t - b.t);
      for (const rec of antre) {
        if (!navigator.onLine) break;
        try { const h = await kirimSatu(rec); tunda = 0; cfg.onJatah?.(h); }
        catch (e) {
          rec.coba = (rec.coba || 0) + 1; rec.galat = String(e.message || e);
          if (e.tetap) rec.ditolak = true; // mis. rol film habis di server: jangan dicoba terus
          await taruh(rec);
          if (!e.tetap) { tunda = Math.min(60000, (tunda || 2000) * 2); break; }
        }
      }
    } finally { jalan = false; kabar(); }
    if ((await status()).menunggu) timer = setTimeout(putar, tunda || 5000);
  }

  async function status() {
    const a = cfg ? await milikAcara(cfg.slug) : [];
    const sisa = a.filter((r) => !r.terkirim && !r.ditolak);
    return { menunggu: sisa.length, terkirim: a.filter((r) => r.terkirim).length, ditolak: a.filter((r) => r.ditolak).length,
      galat: sisa.find((r) => r.galat)?.galat || null, online: navigator.onLine, live: !!cfg?.url };
  }
  async function kabar() { const s = await status(); for (const f of dengar) try { f(s); } catch {} }

  return {
    // c: { slug, url?, key?, onJatah? } — tanpa url/key = mode contoh: foto hanya disimpan di HP.
    mulai(c) {
      cfg = { ...c, url: (c.url || '').replace(/\/+$/, '') };
      addEventListener('online', () => { kabar(); putar(); });
      addEventListener('offline', kabar);
      if (cfg.url) putar(); else kabar();
    },
    async tambah(rec) {
      const r = { id: crypto.randomUUID(), t: Date.now(), ...rec };
      await taruh(r); kabar(); if (cfg?.url) setTimeout(putar, 0);
      return r;
    },
    foto: (slug) => milikAcara(slug).then((a) => a.sort((x, y) => x.t - y.t)),
    status, dengar: (f) => dengar.push(f), rpc: (fn, a) => rpc(fn, a), kirimSekarang: putar,
  };
})();
