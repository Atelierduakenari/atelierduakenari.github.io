# iPadBooth Acara · status (30 Nov 2026)

## Bisa dicoba sekarang: `uji/` (mode uji, tanpa database)
- Kamera: depan/belakang alat ini, **atau HP lain sebagai kamera** (pindai QR di iPad; gambar HP tampil langsung di iPad; foto diambil resolusi penuh dari HP). Sambungan HP↔iPad lewat PeerJS (butuh internet saat menyambung).
- Acara contoh = contoh Undangan Digital (Laras & Bima / Sekar & Wisnu / Nadia & Fajar): nama, tanggal, warna, huruf sama.
- 8 gaya foto, hitung mundur besar, kalimat izin tamu, simpan foto.
- Galeri di alat ini (sembunyikan/tampilkan) + slideshow layar penuh untuk TV.
- Diuji otomatis di laptop dengan kamera palsu: sambung HP, strip 3 foto, galeri, slideshow.

## Draf siap, belum dijalankan
- `supabase/booth.sql`: `booth_photos` + RPC + RLS, perangkat memakai tabel bersama `event_devices` (kode perangkat dari `device_new`). Tes: `supabase/tes/uji.mjs` (7/7 lulus di PGlite).
- Unggah file memakai r2-sign bersama milik chat utama (`produk/bersama/supabase/functions/r2-sign`), folder `events/<slug>/ipadbooth-acara/`.

## Belum dibuat
- Antrean offline sungguhan (IndexedDB → r2-sign → booth_photo_add) di kiosk versi acara.
- Halaman hasil tamu (`m/`) versi R2 + tombol minta hapus.
- Slideshow TV di perangkat lain (ambil dari `booth_gallery`).
- Editor bingkai PNG di halaman pemilik.

## Butuh pemilik
- Akun GitHub Dua Kenari (untuk link uji di iPad/HP).
- Project Supabase `dua-kenari` + bucket R2 `dua-kenari-media`.
