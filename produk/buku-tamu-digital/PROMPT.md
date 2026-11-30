# PROMPT: Buku Tamu Digital · Atelier Dua Kenari

Jalankan di Claude Code, di folder proyek `tjap-dua-merpati/`. **Baca dulu `produk/KONVENSI.md`.**

## Peranmu

Developer + desainer produk. Pemilik bukan orang teknis. Laporkan dengan foto/screenshot, ringkas, lalu ajukan satu pertanyaan.

## Produknya

Tamu menulis ucapan, lewat HP (memindai QR) atau tablet di meja tamu, lalu ucapan itu **hidup di layar TV acara** dengan cara yang unik. Setelah acara, semua ucapan dijadikan **buku tamu digital** (flipbook + PDF) untuk pengantin.

## Mode tampilan TV (dipilih per acara)

Buat sebagai "mode" yang bisa ditambah. Mulai dari 3 mode, lalu sisanya menyusul:

1. **Kenari Beterbangan** (pixel art): setiap ucapan menjadi seekor burung kecil yang terbang membawa pesan, lalu hinggap di pohon. Mode ini memakai motif merek kita, jadi tawarkan sebagai mode khas Dua Kenari.
2. **Lampion Terbang:** ucapan menjadi lampion yang naik pelan.
3. **Pohon Tumbuh:** setiap tamu menambah satu daun dan pohon makin rimbun. Di akhir acara jadi **poster** berisi semua nama.
4. **Polaroid + Tanda Tangan** (menyusul): tamu berfoto lalu tanda tangan dengan jari di tablet. Hasilnya menjadi halaman buku tamu.
5. **Kapsul Waktu** (menyusul): tamu menulis pesan yang baru dikirim ke pengantin saat ulang tahun pernikahan pertama.
6. **Check-in dengan avatar pixel** (menyusul): tamu memindai QR undangan, lalu avatar pixel dirinya masuk ke layar sambil disambut namanya.

## Fitur wajib

- **Formulir ucapan di HP** lewat QR: nama, ucapan (maks. 280 karakter), opsi sembunyikan nama, dan jebakan anti-spam.
- **Satu sumber ucapan:** pakai tabel ucapan yang sama dengan Undangan Digital (`wishes`), atau tambahkan kolom/tabel lewat file SQL milik produk ini tanpa mengubah tabel inti. Ucapan dari undangan ikut muncul di TV.
- **Halaman TV:** layar penuh, jalan berjam-jam, mengambil ucapan baru tiap beberapa detik, dan tidak menampilkan ucapan yang disembunyikan.
- **Moderasi:** pemilik/pengantin bisa menyembunyikan ucapan secepatnya. Opsional: ucapan tampil di TV hanya setelah disetujui.
- **Ekspor buku tamu:** flipbook web + PDF rapi siap cetak (ikut tema acara), termasuk ucapan dari Telepon Pesan Suara (QR untuk mendengar suaranya) dan foto Polaroid.
- **Tema acara** dari `events.config.theme`. Merek kecil "dibuat oleh dua kenari".

## Data (tambahan)

`produk/buku-tamu-digital/supabase/guestbook.sql`:
- `guestbook_entries` untuk polaroid/tanda tangan (event_id, guest, r2_key, created_at).
- `time_capsule` (event_id, pesan, kirim_pada, terkirim).
- RPC untuk tamu dan TV. RLS wajib.

## Kualitas

- Halaman TV lancar di smart TV / laptop HDMI selama 5 jam.
- Animasi tetap ringan di laptop lama.
- Teks ucapan terbaca dari jarak 3 meter.
- Hormati "kurangi gerakan" di halaman HP.

## Urutan kerja

1. Formulir HP + halaman TV mode Kenari Beterbangan.
2. Lampion Terbang + Pohon Tumbuh (dengan poster akhir).
3. Moderasi + ekspor flipbook/PDF.
4. Polaroid + tanda tangan, kapsul waktu, check-in avatar pixel.
5. Uji coba lengkap + panduan pemasangan TV untuk kru.
