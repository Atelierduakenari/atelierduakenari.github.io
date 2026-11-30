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

## Mode acara (siap, menunggu config.js diisi)
- `kirim.js`: antrean offline IndexedDB → r2-sign (put, ipadbooth-acara) → PUT R2 → booth_photo_add. Diuji dengan server tiruan + sinyal putus 2x.
- Kru: Pasang ke acara (slug + kode perangkat bersama). QR tamu langsung muncul; foto menyusul saat ada sinyal.
- `m/`: halaman hasil tamu bertema acara (dikirim / unduh / bagikan / minta hapus) lewat booth_photo_get + r2-sign get.
- Booth lama dari toko teh (booth.js, unggah ke Supabase Storage) sudah dihapus; `index.html` membuka `uji/`.

- Tema: `produk/bersama/tema.js` (DK_TEMA.terapkan) untuk layar kru; bingkai foto ikut warna, huruf, dan motif acara (motif → pola bingkai di `acara.js`).
- Paket: `events.config.paket['ipadbooth-acara']`. Keliling = kamera belakang, 1 foto, hitung 2; Stand = kamera depan/HP, strip, hitung 3; tidak ada di paket = booth tidak aktif.

## Belum dibuat
- Tambahan paket: video gerak berbingkai, cetak di tempat.
- Slideshow TV di perangkat lain (ambil dari `booth_gallery`).
- Editor bingkai PNG di halaman pemilik.

## Butuh pemilik
- Akun GitHub Dua Kenari (untuk link uji di iPad/HP).
- Project Supabase `dua-kenari` + bucket R2 `dua-kenari-media`.
