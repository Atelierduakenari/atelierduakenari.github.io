# iPadBooth Acara · status (30 Nov 2026)

## Bisa dicoba sekarang: `uji/` (mode uji, tanpa database)
- Kamera: depan/belakang alat ini, **atau HP lain sebagai kamera** (pindai QR di iPad; gambar HP tampil langsung di iPad; foto diambil resolusi penuh dari HP). Sambungan HP↔iPad lewat PeerJS (butuh internet saat menyambung).
- Acara contoh = contoh Undangan Digital (Laras & Bima / Sekar & Wisnu / Nadia & Fajar): nama, tanggal, warna, huruf sama.
- 8 gaya foto, hitung mundur besar, kalimat izin tamu, simpan foto.
- Galeri di alat ini (sembunyikan/tampilkan) + slideshow layar penuh untuk TV.
- Diuji otomatis di laptop dengan kamera palsu: sambung HP, strip 3 foto, galeri, slideshow.

## Draf siap, belum dijalankan
- `supabase/booth.sql`: `booth_devices` (kode perangkat sekali pakai → token) + `booth_photos` + RPC + RLS. Tes: `supabase/tes/uji.mjs` (9/9 lulus di PGlite).
- `../../supabase/functions/r2-sign/`: Edge Function bersama untuk presigned URL R2 (belum di-deploy, belum dites jalan).

## Belum dibuat
- Antrean offline sungguhan (IndexedDB → r2-sign → booth_photo_add) di kiosk versi acara.
- Halaman hasil tamu (`m/`) versi R2 + tombol minta hapus.
- Slideshow TV di perangkat lain (ambil dari `booth_gallery`).
- Editor bingkai PNG di halaman pemilik.

## Butuh pemilik
- Akun GitHub Dua Kenari (untuk link uji di iPad/HP).
- Project Supabase `dua-kenari` + bucket R2 `dua-kenari-media`.
