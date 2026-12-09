// Ingatan tamu per acara di HP ini. Semua produk ada di satu alamat (kenari.dkandco.id), jadi localStorage-nya sama.
// Setiap pintu (undangan, check-in, kamera, telepon, booth, ucapan) mencatat apa yang dilakukan tamu di sini,
// supaya halaman "Kenangan saya" (produk/tamu/) bisa mengumpulkannya tanpa tamu mengetik nama lagi.
// shortcut: hanya HP yang sama; gabungan lintas HP butuh kode tamu di server (tahap 2).
window.DK_TAMU = (() => {
  const SLUG = /^[a-z0-9-]{3,60}$/, KODE = /^[A-Za-z0-9_-]{4,128}$/;
  const LIST = ['suara', 'booth']; // daftar token/tautan, disimpan unik, maks 20
  const kunci = (slug) => `dk-tamu:${slug}`;
  function baca(slug) {
    if (!SLUG.test(slug || '')) return {};
    try { const t = JSON.parse(localStorage.getItem(kunci(slug))); return t && typeof t === 'object' ? t : {}; } catch { return {}; }
  }
  // isi: { nama, u (kode undangan), dc (kode kamera digicam), foto (jumlah jepretan), ucapan (waktu), suara: token, booth: id }
  function catat(slug, isi) {
    if (!SLUG.test(slug || '')) return {};
    const t = baca(slug);
    for (const [a, v] of Object.entries(isi || {})) {
      if (v == null || v === '') continue;
      if (LIST.includes(a)) { if (!KODE.test(String(v))) continue; const l = Array.isArray(t[a]) ? t[a] : []; if (!l.includes(v)) l.push(v); t[a] = l.slice(-20); }
      else if (a === 'nama') t.nama = String(v).replace(/[\u0000-\u001f]/g, '').trim().slice(0, 60);
      else if (a === 'u' || a === 'dc') { if (KODE.test(String(v))) t[a] = String(v); }
      else if (a === 'foto' || a === 'ucapan') t[a] = Number(v) || 0;
    }
    t.terakhir = Date.now();
    try { localStorage.setItem(kunci(slug), JSON.stringify(t)); } catch {}
    return t;
  }
  // Alamat halaman "Kenangan saya" dari halaman produk mana pun (base = folder produk/).
  const halaman = (slug, base = '../') => `${base}tamu/?e=${encodeURIComponent(slug)}`;
  return { baca, catat, halaman };
})();
