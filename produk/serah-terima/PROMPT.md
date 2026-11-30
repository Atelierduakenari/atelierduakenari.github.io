# PROMPT: Serah Terima Kenangan · Atelier Dua Kenari

Jalankan di Claude Code, di folder proyek `tjap-dua-merpati/`. **Baca dulu `produk/KONVENSI.md`.**

## Peranmu

Developer + desainer produk. Pemilik bukan orang teknis. Laporkan dengan foto/screenshot, ringkas, lalu ajukan satu pertanyaan.

## Produknya

Setelah acara, pengantin/klien menerima **satu halaman serah terima** yang indah. Semua kenangan dari semua layanan terkumpul di satu tempat, lalu diarsipkan ke Google Drive. Ini "kado penutup" yang membuat klien merekomendasikan kita.

Isi halaman (yang tampil hanya layanan yang dipesan):
- **Buku tamu digital:** flipbook + PDF (dari Buku Tamu Digital).
- **Film ucapan:** gabungan klip video booth dan pesan suara (dari Telepon Pesan Suara), ditambah judul, musik, dan nama-nama tamu.
- **Album foto:** booth + digicam, bisa diunduh sebagai ZIP.
- **Poster kenangan:** Pohon Tumbuh atau poster nama tamu, siap cetak.
- **Kotak surat suara:** semua pesan suara bisa diputar.

## Fitur wajib

- **Halaman serah terima** dengan link rahasia + PIN, bertema acara, dan merek "dibuat oleh dua kenari" sedikit lebih menonjol (ini momen promosi). Tetap sopan.
- **Skrip laptop pemilik** (Python atau Node, dijalankan dengan satu perintah):
  1. Unduh semua file acara dari R2.
  2. Gabungkan klip jadi **film ucapan** dengan **ffmpeg**: urutan, transisi lembut, judul pembuka/penutup sesuai tema, musik unggahan pemilik.
  3. Buat ZIP album.
  4. Unggah ke folder **Google Drive** klien (`Dua Kenari / <tanggal> <nama acara>/`).
  5. Isi link Drive ke halaman serah terima.
  Jelaskan cara pasang ffmpeg dan cara login Google Drive dengan bahasa sederhana. Jangan simpan kredensial Google di repo.
- **Masa simpan:** setelah serah terima + 60–90 hari (diatur per acara), skrip/Edge Function menghapus file acara dari R2 dan menandai acara sebagai `archived`. Sebelum menghapus, pastikan arsip Drive lengkap (cek jumlah file).
- **Pengingat:** daftar acara yang mendekati batas masa simpan muncul di halaman pemilik.
- **Ucapan terima kasih digital:** kartu terima kasih yang bisa dikirim pengantin ke tamu lewat WhatsApp (gambar + link album).

## Data (tambahan)

`produk/serah-terima/supabase/delivery.sql`: tabel `deliveries` (event_id, pin_hash, drive_url, film_url, status, ready_at, purge_after) + RPC untuk membuka halaman dengan PIN. RLS wajib.

## Kualitas

- Film ucapan dites dengan 50 klip campuran (iPhone/Android, tegak/miring) dan hasilnya rapi.
- Halaman serah terima indah di HP, karena biasanya dibuka pengantin di HP.
- Skrip aman diulang: kalau terputus di tengah, menjalankannya lagi tidak membuat file dobel.

## Urutan kerja

1. Halaman serah terima (data contoh).
2. Skrip unduh R2 + ZIP + unggah Google Drive.
3. Film ucapan dengan ffmpeg.
4. Masa simpan + pengingat + penghapusan aman.
5. Kartu terima kasih + uji coba dengan satu acara contoh lengkap.
