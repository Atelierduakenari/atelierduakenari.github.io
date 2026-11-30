# Buku Tamu Digital · Atelier Dua Kenari

Ini layanan yang dijual Dua Kenari ke klien. Tim Dua Kenari yang menjalankan semuanya: klien (pengantin) tidak punya akun, cukup menerima link dan kode moderasi.

Status: **tahap 1–3 selesai**. Sudah ada formulir HP, layar TV dengan 3 mode, moderasi, buku tamu + PDF, dan poster. Tahap 4 belum dibuat (lihat bagian akhir).

## Coba di laptop (MOCKUP, belum website sungguhan)

**Cara termudah:** klik dua kali `BUKA-MOCKUP.bat`. Browser akan membuka halaman **Simulasi acara**: layar TV dan HP tamu tampil berdampingan, sudah terisi 26 ucapan CONTOH, dan ucapan contoh baru masuk sendiri tiap ±15 detik. Tulis ucapan di HP mockup, lalu lihat ucapan itu muncul di TV. Kalau sudah selesai, tutup jendela kecil "Server mockup".

Semua ucapan uji coba hanya tersimpan di browser itu. Tombol **Kosongkan ucapan uji coba** mengembalikan semuanya ke awal.

Cara manual:

```powershell
cd "tjap-dua-merpati/produk"
python -m http.server 8080
```

Buka `http://localhost:8080/buku-tamu-digital/`. Halaman ini berisi contoh berlabel CONTOH dan bisa dipakai untuk menunjukkan layanan ke calon klien.

Servernya harus dijalankan dari folder `produk/`, bukan dari folder `buku-tamu-digital/`. Alasannya, Buku Tamu memakai data acara, tema, dan `config.js` milik `undangan-digital/`.

## Halaman

| Alamat | Untuk siapa | Isi |
|---|---|---|
| `tulis/?e=<slug>` | Tamu (HP, dari QR) | Isi nama + ucapan (maks. 280 huruf), pilihan sembunyikan nama, jebakan anti-spam. Kalau sinyal putus, ucapan disimpan di HP lalu terkirim sendiri. |
| `tulis/?e=<slug>&kiosk=1` | Tablet di meja tamu | Sama, tapi nama tidak diingat dan formulir kosong lagi setelah 6 detik. |
| `tv/?e=<slug>&mode=kenari` | Layar TV | Layar penuh, mengambil ucapan baru tiap 5 detik, ada QR ke formulir. Mode: `kenari`, `lampion`, `pohon`. |
| `moderasi/?e=<slug>&k=<kode>` | Pengantin / kru | Menyembunyikan ucapan, mengaktifkan "tampil setelah disetujui", dan link ke TV/buku/poster. |
| `buku/?e=<slug>&k=<kode>` | Pengantin | Flipbook + tombol Unduh PDF (A5, ikut tema acara). |
| `poster/?e=<slug>&k=<kode>` | Pengantin | Poster Pohon Tumbuh berisi semua nama: PNG A4 300 dpi, atau dicetak. |

Kode moderasi untuk DEMO adalah `demo`.

## Satu sumber ucapan

Ucapan disimpan di tabel `wishes` milik Undangan Digital, lewat fungsi `submit_wish` yang sudah ada. Jadi ucapan yang ditulis di halaman undangan **ikut muncul di TV**, dan ucapan dari TV/QR ikut tampil di undangan.

Tema diambil dari gaya undangan (`style`) ditambah `events.config.theme`. Merek kita hanya muncul kecil: "dk dibuat oleh dua kenari".

Pengaturan per acara ada di `events.config.guestbook`:

```json
{ "guestbook": { "mode": "kenari", "approval": false } }
```

## Satu ekosistem Atelier Dua Kenari

Buku Tamu adalah salah satu layanan pernikahan Dua Kenari. Ia memakai data, tema, dan file yang sama dengan layanan lain.

| Layanan | Hubungannya dengan Buku Tamu |
|---|---|
| **Undangan Digital** | Pemilik data acara (`events`), tamu (`guests`), dan ucapan (`wishes`). Ucapan dari undangan ikut tampil di TV. Gaya dan tema undangan dipakai di semua halaman Buku Tamu, jadi satu acara terlihat seragam. Contoh acaranya juga sama: Laras & Bima, Sekar & Wisnu, Nadia & Fajar. |
| **Serah Terima** | Menerima hasil Buku Tamu setelah acara: `buku-tamu.pdf` (tombol Unduh PDF otomatis memakai nama ini) dan `poster-pohon.png`. Kedua file diunggah ke folder Drive klien `Dua Kenari / <tanggal> <nama acara>/`. Flipbook di Serah Terima butuh gambar per halaman (`halaman-001.jpg`, …), yang dibuat dari PDF oleh skrip laptop Serah Terima. |
| **Telepon Pesan Suara** | Pesan suara akan masuk ke buku sebagai QR "pindai untuk mendengar" setelah tabel `audio_messages` dibuat. Buku sudah siap (`voices`). |
| **iPadBooth / QR Digicam** | Polaroid + tanda tangan (tahap 4) memakai Edge Function `r2-sign` yang sama untuk unggah ke R2. |

Di mockup **Simulasi acara**, HP tamu bisa dipindah antara *QR buku tamu* dan *Undangan digital*. Ada juga tombol ke hasil akhir di Serah Terima (contoh Sekar & Wisnu, PIN 123456).

## Menyambungkan Supabase (sekali, setelah Undangan Digital)

1. Pastikan `undangan-digital/supabase/schema.sql` sudah dijalankan.
2. Di SQL Editor, jalankan `supabase/guestbook.sql`.
3. Untuk setiap acara, login sebagai pemilik lalu jalankan:
   ```sql
   select guestbook_new_key('<slug-acara>');
   ```
   Hasilnya adalah **kode moderasi** untuk pengantin. Simpan baik-baik: yang tersimpan di database hanya hash-nya, jadi kode ini tidak bisa dilihat lagi. Kalau hilang, jalankan perintah yang sama untuk membuat kode baru; kode lama otomatis tidak berlaku.
4. Acara harus berstatus `live` supaya formulir dan TV jalan.

## Keamanan (sudah dites)

Tes database ada di `supabase/tes/`. Cara menjalankannya:

```powershell
cd "tjap-dua-merpati/produk/buku-tamu-digital/supabase/tes"
npm install
npm test
```

Hasil 30 Nov 2026: **10/10 lolos**. Yang dites:
- tamu tidak bisa membaca tabel;
- kode moderasi yang salah atau dari acara lain ditolak;
- ucapan yang disembunyikan hilang dari TV;
- mode persetujuan jalan;
- kode lama tidak berlaku lagi;
- fungsi khusus pemilik tidak bisa dipanggil tamu.

Saat tes ditemukan satu celah dan sudah diperbaiki. Supabase memberi tamu (anon) izin menjalankan semua fungsi secara bawaan, jadi `guestbook.sql` kini mencabut izin itu secara eksplisit.

## Belum dibuat (tahap 4) dan alasannya

| Fitur | Yang dibutuhkan dulu |
|---|---|
| Polaroid + tanda tangan | Edge Function `r2-sign` untuk unggah ke R2. Fungsi ini belum ada di produk mana pun. Tabel `guestbook_entries` sudah siap, dan buku sudah menampilkan polaroid kalau datanya ada. |
| Kapsul waktu | Cara mengirim pesan di ulang tahun pernikahan (WhatsApp atau email). Tabel `time_capsule` sudah siap. **Perlu keputusan pemilik.** |
| Check-in avatar pixel | Sistem QR check-in dari Undangan Digital (Fase 4 undangan). |
| Pesan suara di buku | Tabel `audio_messages` dari produk Telepon Pesan Suara. Buku sudah bisa menampilkan QR suara (`voices`). |

## Catatan teknis

- TV dibuat untuk jalan berjam-jam:
  - maks. 1000 ucapan di memori;
  - jumlah animasi dibatasi;
  - langkah frame dibatasi;
  - tidak menggambar saat tab tersembunyi;
  - Wake Lock;
  - cache ucapan di browser untuk saat sinyal putus.
- Mode Kenari digambar di canvas setinggi 180 piksel lalu diperbesar, jadi sangat ringan.
- Hasil uji beban di laptop pengembang: menggambar ulang Pohon dengan 400 daun butuh ±1 ms. Uji 5 jam di smart TV dan laptop lama **belum dilakukan**. Lihat `PANDUAN-TV.md`.
- Ucapan yang disembunyikan lalu ditampilkan lagi baru muncul kembali di TV setelah halaman TV dimuat ulang.
- Temuan di produk lain (belum diubah karena milik sesi Undangan Digital): di `engine.js`, warna klien dari `config.theme` dipasang di `<html>`, sehingga kalah oleh warna gaya yang dipasang di `<body>`. Buku Tamu sudah memasangnya di `<body>`.
