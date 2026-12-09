// Pengaturan Cek Barang untuk Atelier Dua Kenari. URL & kunci publik dibaca dari undangan-digital/config.js (tanpa kunci rahasia).
window.CEK = {
  mode: 'kenari',
  url: (window.UNDANGAN_CONFIG || {}).SUPABASE_URL,
  key: (window.UNDANGAN_CONFIG || {}).SUPABASE_ANON_KEY,
  skema: (window.UNDANGAN_CONFIG || {}).SKEMA,
  bucket: 'kenari-cek-barang', // 'cek-barang' adalah bucket Cek Barang Tjap Dua Koi di project yang sama
  masuk: './',
  masukPemilik: '../pemilik/',
  sw: 'sw.js',
};
