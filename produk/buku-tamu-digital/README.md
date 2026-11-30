# Buku Tamu Digital · Atelier Dua Kenari

Ini layanan yang dijual Dua Kenari ke klien. Tim Dua Kenari yang menjalankan semuanya: klien (pengantin) tidak punya akun, cukup menerima link dan kode moderasi.

Status: **tahap 1–4 selesai sebagai mockup**:
- formulir HP + kapsul waktu;
- layar TV dengan 3 mode + sambutan check-in;
- moderasi;
- buku tamu + PDF;
- poster;
- tablet polaroid + tanda tangan;
- tablet check-in avatar pixel.

Belum tersambung ke Supabase/R2 sungguhan, dan belum diuji di perangkat acara asli.

## Coba di laptop (MOCKUP, belum website sungguhan)

**Cara termudah:** klik dua kali `BUKA-MOCKUP.bat`. Browser akan membuka halaman **Simulasi acara**: layar TV dan HP tamu tampil berdampingan, sudah terisi 26 ucapan CONTOH, dan ucapan contoh baru masuk sendiri tiap ±15 detik. Tulis ucapan di HP mockup, lalu lihat ucapan itu muncul di TV. Kalau sudah selesai, tutup jendela kecil "Server mockup".

**Sejak 30 Nov 2026 `config.js` sudah tersambung ke Supabase live.**
- Halaman biasa sekarang memakai data sungguhan.
- Halaman mockup (Simulasi acara dan halaman contoh) memakai `?demo=1`, jadi tetap memakai data contoh di browser dan tidak menulis ke server.
- Pengecualian: di Simulasi acara, tab HP *Undangan digital* adalah undangan live. Ucapan yang ditulis di sana masuk ke server, bukan ke TV mockup.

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
| `tulis/?e=<slug>` | Tamu (HP, dari QR) | Isi nama + ucapan (maks. 280 huruf), pilihan sembunyikan nama, jebakan anti-spam. Kalau sinyal putus, ucapan disimpan di HP (IndexedDB) lalu terkirim sendiri. Tab **Kapsul waktu**: pesan (maks. 1000 huruf) yang baru dibuka setahun lagi. |
| `tulis/?e=<slug>&kiosk=1` | Tablet di meja tamu | Sama, tapi nama tidak diingat dan formulir kosong lagi setelah 6 detik. |
| `tv/?e=<slug>&mode=kenari` | Layar TV | Layar penuh, mengambil ucapan baru tiap 5 detik, ada QR ke formulir. Mode: `kenari`, `lampion`, `pohon`. |
| `moderasi/?e=<slug>&k=<kode>` | Pengantin / kru | Menyembunyikan ucapan, mengaktifkan "tampil setelah disetujui", dan link ke TV/buku/poster. |
| `buku/?e=<slug>&k=<kode>` | Pengantin | Flipbook + tombol Unduh PDF (A5, ikut tema acara). |
| `poster/?e=<slug>&k=<kode>` | Pengantin | Poster Pohon Tumbuh berisi semua nama: PNG A4 300 dpi, atau dicetak. |
| `kapsul/?e=<slug>&k=<kode>` | Pengantin | Kapsul waktu: terkunci (jumlah pesan + hitung mundur) sampai ulang tahun pernikahan pertama, lalu terbuka. Server yang menjaga tanggalnya. |
| `polaroid/?e=<slug>&d=<kode perangkat>` | Tablet di acara | Izin → foto (hitung mundur 3 detik) → nama + tanda tangan jari → polaroid jadi masuk buku tamu. Tanpa sinyal: disimpan di tablet lalu diunggah otomatis. |
| `meja/?e=<slug>&d=<kode perangkat>` | Meja Penerima Tamu (paket The Welcome Table) | Cari nama / kode / QR undangan, atau tambah tamu tanpa undangan (nama + asal). Catat jumlah orang dan hadiah: amplop/kado/transfer/lainnya, foto (kamera tablet), catatan, nominal (hanya bila klien mau). Tersimpan dulu di tablet, terkirim otomatis saat ada sinyal. |
| `rekap/?e=<slug>&k=<kode moderasi>` | Pengantin | Rekap tamu hadir + hadiah: urut waktu/nama, cari nama, foto hadiah, Unduh CSV, Cetak/PDF berupa daftar centang ucapan terima kasih. |
| `checkin/?e=<slug>&d=<kode perangkat>` | Tablet penerima tamu | Cari nama tamu undangan, ketik kode undangan, atau pindai QR undangan (Chrome Android). Avatar pixel tamu lalu berjalan masuk di TV dengan namanya. |

Kode moderasi dan kode perangkat untuk DEMO sama-sama `demo`.

## Status FITUR-200 (Buku Tamu)

**Sudah ada:**
- **A (lintas layanan):**
  - No. 1–8, 10–20 dan 25.
  - No. 2: kredit disembunyikan bila `config.kredit === false`.
  - No. 8: halaman `hapus/`, permintaan masuk ke moderasi.
  - No. 11: penanda offline.
  - No. 13: TV ikut "kurangi gerakan".
  - No. 17: mode kios, keluar dengan menekan lama pojok kiri atas lalu mengetik kode perangkat.
  - No. 18: PWA, berisi `manifest.webmanifest` + `sw.js`.
  - No. 19: bahasa ID/EN lewat `config.guestbook.bahasa = "en"` atau `"id+en"`.
  - No. 20: log aktivitas di moderasi.
- **F (Buku Tamu):**
  - No. 153–170, 172, 173, 177, 178, 179.
  - No. 165: filter kata kasar. Ucapan berkata kasar ditahan dari TV sampai disetujui.
  - No. 170: pesan suara di buku. QR-nya ke kotak suara pengantin milik Telepon (`produk/telepon-pesan-suara/pengantin/?e=<slug>&k=<kunci>`). Isi `config.guestbook.kunci_suara` dengan kunci dari `audio_new_listen_key`, atau isi link lengkapnya di `config.guestbook.link_suara`.
  - No. 172: penghitung tamu hadir.
  - No. 173: ★ sorotan pengantin.
  - No. 177: musik latar, memakai lagu undangan atau musik gaya undangan.
  - No. 178: `?hemat=1`.

**Belum, dengan alasan:**
- **No. 9** masa simpan: diurus skrip Serah Terima. Catatan: data kapsul waktu harus disimpan sampai ulang tahun pertama.
- **No. 21–24:** dasbor, cek kesehatan, laporan, dan cadangan lintas layanan adalah milik chat utama.
- **No. 171** mode TV khusus motif (wayang, pinisi): butuh aset ilustrasi; perlu arahan pemilik.
- **No. 174** terjemahan otomatis: butuh layanan berbayar.
- **No. 175** hardcover: bisa dibuat dari PDF A5 yang sudah ada; ini layanan cetak, bukan kode.
- **No. 176** gambar tangan/stiker dari HP tamu: butuh unggahan tamu tanpa kode perangkat; perlu keputusan keamanan.
- **No. 180** arsip per tahun: bersama Serah Terima.

## Tema & paket (aturan pemilik)

- **Satu acara = satu tema.** Warna dan huruf diambil dari gaya undangan klien, ditimpa `events.config.theme`, lalu diterapkan lewat `produk/bersama/tema.js` (`--tema-*` dan `data-motif`). Formulir, TV, moderasi, buku/PDF, poster, kapsul, dan tablet semuanya senada dengan undangan. Ornamen kecil sudah ada untuk motif `jawa`, `pixel`, dan `minimal`; motif lain memakai garis polos.
- **Paket.** Fitur menyala sesuai `events.config.paket['buku-tamu-digital']`:

  | Isi paket | Yang menyala |
  |---|---|
  | `pilihan: "tv"` | formulir HP, layar TV (satu mode), moderasi, buku/PDF, poster |
  | `pilihan: "polaroid"` | semua isi "tv" + tablet polaroid & tanda tangan |
  | `tambahan: "kapsul"` | tab Kapsul waktu di HP + halaman kapsul |
  | `tambahan: "cetak-buku"` | catatan di moderasi; buku dicetak oleh tim |
  | `pilihan: "meja-tamu"` | semua isi "tv" + Meja Penerima Tamu (`meja/`) + rekap pengantin (`rekap/`). Polaroid tetap pilihan terpisah. Nominal amplop hanya bila `events.config.guestbook.catat_nominal = true`. |
  | `tambahan: "checkin"` | tablet check-in + sambutan avatar di TV |

  Tanpa paket Buku Tamu, layanan tidak aktif. Ini dijaga juga di database: TV, polaroid, kapsul, dan check-in ditolak server. Pengecualiannya acara CONTOH, yang menyalakan semua fitur untuk mockup.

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
| **Serah Terima** | Menerima hasil Buku Tamu lewat folder `tambahan\` milik skrip Serah Terima: `buku-tamu.pdf`, `halaman-001.jpg`, dst., dan `poster-pohon.png`. Alat `alat/paket-serah-terima.py` membuat gambar halaman dari PDF langsung ke folder itu (lihat di bawah). Polaroid di R2 (`events/<slug>/buku-tamu-digital/…`) ikut masuk album oleh skrip Serah Terima. |
| **Telepon Pesan Suara** | Pesan suara akan masuk ke buku sebagai QR "pindai untuk mendengar" setelah tabel `audio_messages` dibuat. Buku sudah siap (`voices`). |
| **iPadBooth / QR Digicam / Telepon** | Kode perangkat (`produk/bersama/supabase/perangkat.sql`) dan Edge Function `r2-sign` (`produk/bersama/supabase/functions/r2-sign/`) dibuat untuk dipakai bersama semua layanan. Buku Tamu yang pertama memakainya. Folder `produk/bersama/` sekarang dikelola chat utama. |

Di mockup **Simulasi acara**, HP tamu bisa dipindah antara *QR buku tamu* dan *Undangan digital*. Ada juga tombol ke hasil akhir di Serah Terima (contoh Sekar & Wisnu, PIN 123456).

## Menyambungkan Supabase (sekali, setelah Undangan Digital)

1. Pastikan `undangan-digital/supabase/schema.sql` sudah dijalankan.
2. Jalankan `produk/bersama/supabase/perangkat.sql` (kode perangkat bersama).
3. Di SQL Editor, jalankan `supabase/guestbook.sql`.
3. Untuk setiap acara, login sebagai pemilik lalu jalankan:
   ```sql
   select guestbook_new_key('<slug-acara>');
   ```
   Hasilnya adalah **kode moderasi** untuk pengantin. Simpan baik-baik: yang tersimpan di database hanya hash-nya, jadi kode ini tidak bisa dilihat lagi. Kalau hilang, jalankan perintah yang sama untuk membuat kode baru; kode lama otomatis tidak berlaku.
4. Untuk setiap tablet (polaroid, check-in), buat kode perangkat:
   ```sql
   select device_new('<slug-acara>', 'Tablet polaroid');
   ```
   Kode ini hanya tampil sekali. Tablet dibuka dengan `polaroid/?e=<slug>&d=<kode>`.
5. Pasang Edge Function `r2-sign` untuk unggah foto ke R2. Langkah dan secrets-nya ada di bagian atas file `produk/bersama/supabase/functions/r2-sign/index.ts`. Kunci R2 hanya disimpan di secrets Supabase.
6. Acara harus berstatus `live` supaya formulir dan TV jalan.

## Kapsul waktu: dikirim lewat WhatsApp oleh tim

Pilihan ini dibuat karena tidak butuh layanan email berbayar, dan bisa diganti kapan saja. Caranya:
1. Setiap minggu, login sebagai pemilik di SQL Editor, lalu jalankan `select * from gb_capsules_due(14);`. Hasilnya: acara yang kapsulnya jatuh tempo dalam 14 hari.
2. Pada tanggalnya, buka moderasi acara itu → **Siapkan pesan WhatsApp**. Teks dan link kapsul sudah terisi, tinggal kirim ke pengantin.
3. Tandai sudah dikirim: `select gb_capsule_mark_sent('<slug>');`.

## Setelah acara: paket untuk Serah Terima

1. Buka **Buku tamu & PDF**, lalu tekan **Unduh PDF**. Filenya bernama `buku-tamu.pdf`.
2. Sekali pasang: `pip install pymupdf`. Lalu jalankan:
   ```powershell
   python "produk/buku-tamu-digital/alat/paket-serah-terima.py" "<Downloads>/buku-tamu.pdf" "<folder acara serah terima>/tambahan"
   ```
3. Salin `poster-pohon.png` (dari halaman Poster) ke folder `tambahan` yang sama.

## Keamanan (sudah dites)

Tes database ada di `supabase/tes/`. Cara menjalankannya:

```powershell
cd "tjap-dua-merpati/produk/buku-tamu-digital/supabase/tes"
npm install
npm test
```

Hasil 30 Nov 2026: **19/19 lolos** (termasuk tes paket, sorotan, kata kasar, log, dan permintaan hapus). Yang dites:
- tamu tidak bisa membaca tabel;
- kode moderasi yang salah atau dari acara lain ditolak;
- ucapan yang disembunyikan hilang dari TV;
- mode persetujuan jalan;
- kode lama tidak berlaku lagi;
- fungsi khusus pemilik tidak bisa dipanggil tamu;
- polaroid butuh kode perangkat, dan file harus berada di folder acara itu sendiri (tidak bisa memakai `../`);
- kapsul waktu terkunci sampai tanggalnya, dan hanya pemilik yang melihat jadwal kirim;
- check-in: kode tamu dicek, setiap tamu disambut sekali, pencarian nama butuh kode perangkat.

Tes `r2-sign` ada di `produk/bersama/supabase/tes/` dan lolos **3/3**:
- path file mengikuti KONVENSI;
- file acara lain, `..`, dan tipe/ukuran aneh ditolak;
- ukuran dan tipe file ikut ditandatangani.

Saat tes ditemukan satu celah dan sudah diperbaiki. Supabase memberi tamu (anon) izin menjalankan semua fungsi secara bawaan, jadi `guestbook.sql` kini mencabut izin itu secara eksplisit.

## Belum ada / perlu diuji

| Hal | Keterangan |
|---|---|
| Uji dengan Supabase + R2 sungguhan | Belum ada project `dua-kenari` dan kunci R2. Unggah polaroid dan link foto baru dites logikanya, belum dites ke R2 asli. |
| Uji di perangkat acara | iPad/tablet Android untuk polaroid (kamera + tanda tangan), Chrome Android untuk pindai QR check-in, dan TV 5 jam. |
| QR di undangan untuk check-in | Undangan belum menampilkan QR tamu. Untuk sementara penerima tamu mencari nama atau mengetik kode undangan. Permintaan ke Undangan Digital dikirim lewat chat utama. |
| Pesan suara di buku | Menunggu tabel `audio_messages` dari Telepon Pesan Suara. Buku sudah siap (`voices`). |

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
