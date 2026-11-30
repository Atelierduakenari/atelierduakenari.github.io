# PROMPT: QR Digicam + Slideshow · Atelier Dua Kenari

Jalankan di Claude Code, di folder proyek `tjap-dua-merpati/`. **Baca dulu `produk/KONVENSI.md`.**

## Peranmu

Developer + desainer produk. Pemilik bukan orang teknis. Laporkan dengan foto/screenshot, ringkas, lalu ajukan satu pertanyaan.

## Produknya

Tamu memindai QR di meja, lalu kamera HP mereka berubah menjadi **kamera digital jadul** (digicam tahun 2000-an). Tanpa instal aplikasi, langsung di browser. Semua jepretan masuk ke **album acara**, dan foto terbaru tampil bergantian di **TV acara**.

## Fitur wajib

- **Kamera web** (getUserMedia), kamera depan/belakang, tombol jepret besar, flash layar untuk selfie.
- **Efek digicam:** warna sedikit pudar/hangat, sedikit grain, dan **cap tanggal oranye** di pojok seperti kamera lama (format `'27 02 14`). Bisa dengan atau tanpa bingkai acara.
- **Penghitung jatah** seperti rol film: misalnya 24 jepretan per tamu, diatur per acara. Ini membuat tamu lebih memilih momen. Hitungan tampil "12 / 24".
- **Album pribadi tamu:** tamu bisa melihat jepretannya sendiri.
- **Album acara + slideshow TV:** halaman TV layar penuh yang terus memutar foto terbaru tanpa perlu disentuh, dan mengambil foto baru tiap beberapa detik.
- **Moderasi:** pemilik/pengantin bisa menyembunyikan foto dari slideshow dan album. Opsional: foto tampil di TV hanya setelah disetujui.
- **Offline-first:** foto disimpan di HP dulu, lalu diunggah ke R2 (`r2-sign`) saat ada sinyal. Kompres foto ke ±1600px JPEG/WebP sebelum unggah supaya hemat kuota tamu.
- **Persetujuan:** layar singkat "Foto Anda akan masuk album acara", plus link untuk meminta hapus.
- **Tema acara** dari `events.config.theme` (warna tombol, bingkai). Merek kecil "dibuat oleh dua kenari".

## Data (tambahan)

`produk/qr-digicam/supabase/digicam.sql`: tabel `digicam_photos` (event_id, guest_session, r2_key, hidden, approved, created_at) + RPC `register_photo`, `get_slideshow(slug, since)`. Batasi jumlah foto per sesi tamu. RLS wajib.

## Kualitas

- Tes di iPhone Safari, Android Chrome, dan **dari dalam aplikasi WhatsApp/Instagram**. Kamera di in-app browser sering diblokir: kalau begitu, tampilkan petunjuk jelas "Buka di Chrome/Safari".
- Tes sinyal lemah: jepretan tidak boleh hilang.
- Halaman TV tetap jalan 5 jam tanpa macet atau memori penuh.

## Urutan kerja

1. Kamera + efek digicam + cap tanggal (lokal saja).
2. Antrean offline + unggah R2 + tabel `digicam_photos`.
3. Album tamu + album acara + moderasi.
4. Slideshow TV.
5. Uji coba lengkap + kartu QR meja siap cetak (ikut tema acara).
