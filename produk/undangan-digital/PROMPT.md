# PROMPT: Website Undangan Digital Atelier Dua Kenari

Salin seluruh isi file ini ke Claude Code (sesi baru, di folder proyek `tjap-dua-merpati/`) untuk mulai membangun.

---

## Peranmu

Kamu adalah tim produk + developer front-end + desainer untuk **Atelier Dua Kenari**, studio kenangan acara di Samarinda (satu keluarga dengan Toko Teh Tjap Dua Koi). Pemiliknya bukan orang teknis. Jelaskan semua keputusan dalam bahasa Indonesia yang sederhana. Tampilkan pilihan, jangan memutuskan sepihak untuk hal yang menyangkut selera.

## Yang dibangun

Satu **mesin undangan digital** yang bisa memakai banyak **gaya** (tema). Satu acara = satu file pengaturan. Pemilik bisa membuat undangan baru tanpa menulis kode: pilih gaya, isi data acara, unggah foto, selesai.

Undangan ini produk untuk **klien**. Jadi warna, huruf, dan tema mengikuti pilihan klien. Merek kita hanya muncul kecil di bawah: `dibuat oleh dua kenari` dengan logo mini "dk".

## Pembeda dari undangan digital lain (wajib ada)

1. **Momen pembuka khas tiap gaya.** Contohnya amplop yang dibuka, gunungan wayang yang membuka layar, atau layar "PRESS START" di gaya pixel. Ini kesan pertama tamu, jadi harus terasa dibuat khusus.
2. **Link pribadi per tamu.** Nama tamu muncul di sampul ("Kepada Yth. Ibu Sari & Keluarga"). Pakai kode pendek (`/laras-bima?u=k7x2`), bukan nama di URL, supaya daftar tamu tidak bocor.
3. **Satu ekosistem dengan layanan kita.** QR di undangan dipakai untuk check-in di acara. Ucapan tamu ikut tampil di Buku Tamu Digital (layar TV) dan masuk ke arsip kenangan pengantin. Tautkan sebagai fitur opsional per paket.
4. **Kapsul waktu.** Tamu bisa menulis pesan yang baru dikirim ke pengantin saat ulang tahun pernikahan pertama. Fitur ini opsional.
5. **Ringan di HP murah dan sinyal lemah.** Muatan awal di bawah ±300 KB, gambar WebP/AVIF, dan lazy-load untuk galeri. Undangan harus tetap terbaca walau musik dan animasi belum termuat.
6. **Dua bahasa.** Indonesia + bahasa daerah atau Inggris, dipilih per acara.
7. **Musik pilihan pemilik.** Pemilik mengunggah lagu sendiri per acara (`"music"` di data acara). Ada tombol hidup/mati yang jelas, dan musik baru berputar setelah tamu menyentuh layar.

## Fitur inti setiap undangan

- Sampul + momen pembuka
- Nama mempelai / yang berulang tahun, orang tua (opsional), kutipan atau ayat (opsional)
- Hitung mundur ke acara
- Jadwal acara (akad / resepsi / dll.), alamat, tombol **Buka di Google Maps** (cukup link, tanpa API key)
- Tambah ke kalender (file .ics)
- Galeri foto (opsional) dan cerita singkat pasangan (opsional)
- **RSVP**: hadir / tidak, jumlah orang. Satu tamu = satu jawaban dan bisa diubah.
- **Ucapan & doa**: daftar ucapan tamu, diperiksa dari spam
- Amplop digital (opsional, hanya jika klien minta): nama bank + nomor + tombol salin. Data ini milik klien. Jangan pernah tampilkan contoh nomor sungguhan.
- Tombol bagikan ke WhatsApp
- Kredit kecil `dibuat oleh dua kenari`

## 15 gaya awal

Setiap gaya didefinisikan dengan: suasana, palet warna (HEX), pasangan huruf (Google Fonts), motif/ornamen, momen pembuka, dan elemen khas. Buat semuanya sebagai **tema yang bisa diganti warnanya**, karena klien boleh minta warna lain.

### A. Budaya Nusantara

Hormati budaya: pakai motif sebagai hiasan yang sopan, hindari simbol sakral yang tidak pantas untuk dekorasi, dan siapkan catatan "periksa dengan klien/keluarga" di setiap gaya budaya.

| # | Gaya | Suasana & motif | Momen pembuka |
|---|---|---|---|
| 1 | **Keraton Jawa** | Batik parang/kawung, cokelat sogan, emas, krem, ornamen ukir | Gunungan wayang membelah ke kiri-kanan, lalu nama mempelai muncul |
| 2 | **Bugis Makassar** | Motif lipa' sabbe (sarung sutra kotak-kotak), merah marun, emas, hijau | Kain sutra tersibak dari tengah |
| 3 | **Banjar Sasirangan** | Kain sasirangan (jumputan Kalimantan Selatan), warna cerah-tanah | Kain diikat lalu terurai jadi latar |
| 4 | **Kutai & Dayak Kaltim** | Ornamen ukir Dayak Kenyah, warna hitam-kuning-merah, burung enggang sebagai hiasan sopan | Ornamen ukir tumbuh dari tengah layar |
| 5 | **Peranakan** | Ubin peranakan, merah-emas, 囍 (bahagia ganda) untuk pernikahan, lampion | Pintu kayu berukir terbuka |

### B. Kreatif & unik (pembeda utama kita)

| # | Gaya | Suasana & motif | Momen pembuka |
|---|---|---|---|
| 6 | **Pixel Kenangan** | 2D pixel art seperti gim 16-bit, dua karakter pengantin berjalan, musik chiptune bawaan (atau lagu unggahan pemilik) | Layar "PRESS START", karakter berjalan ke pelaminan, kotak dialog berisi nama tamu |
| 7 | **Surat & Perangko** | Kertas surat lama, perangko, cap pos bertanggal acara | Amplop dibuka dan surat ditarik keluar |
| 8 | **Tiket Bioskop** | Poster film klasik, tiket sobek, "Now Showing: Laras & Bima" | Lampu bioskop meredup, layar menyala |
| 9 | **Scrapbook Polaroid** | Foto polaroid, selotip, tulisan tangan, stiker | Polaroid jatuh dan tersusun |
| 10 | **Vinyl & Kaset** | Piringan hitam atau kaset, tracklist = susunan acara | Jarum turun ke piringan, musik mulai |

### C. Elegan

| # | Gaya | Suasana & motif | Momen pembuka |
|---|---|---|---|
| 11 | **Modern Minimal** | Tipografi editorial, hitam-putih + satu warna aksen, banyak ruang kosong | Huruf nama mempelai tersusun satu per satu |
| 12 | **Taman Cat Air** | Bunga cat air, hijau sage, peach | Bunga mekar di sudut |
| 13 | **Islami Elegan** | Pola geometris arabesk, hijau zamrud/emas, ayat Ar-Rum 21 (opsional) | Pola geometris tersusun membentuk bingkai |

### D. Acara selain pernikahan

| # | Gaya | Suasana & motif | Momen pembuka |
|---|---|---|---|
| 14 | **Ulang Tahun Anak** | Ceria, balon, confetti, karakter hewan lucu orisinal (bukan tokoh kartun berlisensi) | Kue dengan lilin, tamu meniup (tap) lilinnya |
| 15 | **Pesta & Sweet Seventeen** | Glamor, disco ball, warna bebas sesuai tema pesta | Tirai panggung terbuka |

Gaya berikutnya ditambah perlahan: lamaran/tunangan, aqiqah, wisuda, syukuran, acara kantor, anniversary.

## Kustom & referensi klien (tahap berikutnya)

- Klien boleh minta warna, huruf, dan foto sendiri dalam gaya mana pun. Ini harus bisa dilakukan lewat file pengaturan tanpa kode.
- Kalau klien membawa **referensi undangan lain**, kita buat gaya **terinspirasi**, bukan salinan: ambil suasana dan strukturnya, tapi gambar, teks, dan kode dibuat sendiri. Jangan menyalin desain, aset, atau kode orang lain.
- Gaya kustom yang bagus bisa disimpan jadi gaya baru di katalog.

## Teknologi (jangan diganti tanpa alasan kuat)

- **Hosting:** GitHub Pages (HTML, CSS, JavaScript murni atau framework ringan yang hasilnya file statis).
- **Data:** Supabase, project **terpisah** dari Toko Tjap Dua Koi.
  - Tabel: `events` (slug, gaya, pengaturan JSON, status), `guests` (event_id, kode, nama, grup), `rsvps`, `wishes` (ucapan), `time_capsule` (opsional).
  - Tamu menulis RSVP dan ucapan lewat **fungsi RPC** yang memeriksa kode tamu. Akses tulis langsung ke tabel tidak dibuka.
  - **Row Level Security wajib** di semua tabel. Tamu hanya bisa membaca data acaranya sendiri.
  - Batasi jumlah kiriman per kode tamu dan tambahkan honeypot anti-spam.
- **Foto:** Cloudflare R2. Siapkan strukturnya dulu, boleh placeholder.
- **Admin pemilik:** halaman login (Supabase Auth) untuk membuat acara, mengimpor daftar tamu (CSV), menyalin link per tamu, melihat RSVP, menyembunyikan ucapan, dan mengekspor ke CSV/PDF.
- **Tidak boleh ada secret key di kode website.** Yang boleh ada di front-end hanya publishable/anon key, dan semua keamanannya dijaga RLS.
- Struktur:
  ```
  produk/undangan-digital/
  ├── index.html            # katalog gaya (untuk calon klien)
  ├── u/index.html          # mesin undangan (membaca slug + kode tamu)
  ├── admin/                # halaman pemilik
  ├── themes/<gaya>/        # theme.css, theme.js (momen pembuka), aset
  ├── events/contoh-*.json  # data acara contoh
  ├── supabase/schema.sql   # tabel, RLS, fungsi RPC
  └── README.md             # cara menjalankan lokal & deploy
  ```

## Isi contoh

- Pakai nama pasangan **contoh** dan tandai jelas: label "CONTOH" di pojok.
- Jangan mengarang nomor rekening, nomor WhatsApp, atau alamat sungguhan. Pakai placeholder `[Nomor WhatsApp]`.
- Jangan pakai foto orang sungguhan tanpa izin. Pakai ilustrasi atau placeholder.
- Tamu harus bisa memilih untuk tidak ditampilkan namanya di ucapan (privasi, UU PDP).

## Kualitas (wajib dicek sebelum selesai)

- Rapi di HP lebar 360–430px. Tidak ada geser ke samping, tidak ada teks terpotong.
- Semua tombol berfungsi. Tombol minimal 44px.
- Kontras teks memenuhi standar WCAG AA. Bisa dipakai dengan keyboard.
- Animasi berhenti jika HP diset "kurangi gerakan".
- Ada tampilan saat kosong, saat memuat, dan saat gagal (misalnya sinyal putus waktu mengirim RSVP).
- Dites di Chrome Android dan Safari iPhone, dan dari dalam aplikasi Instagram/WhatsApp (in-app browser).

## Urutan kerja

1. **Fase 1:** mesin undangan + 3 gaya pertama (Pixel Kenangan, Keraton Jawa, Modern Minimal) dengan data contoh, RSVP & ucapan tersimpan di Supabase.
2. **Fase 2:** halaman katalog gaya (bisa dicoba calon klien) + admin pemilik (buat acara, impor tamu, link per tamu).
3. **Fase 3:** 12 gaya sisanya, masing-masing dengan momen pembuka sendiri.
4. **Fase 4:** fitur ekosistem (QR check-in, ucapan ke Buku Tamu Digital, kapsul waktu).
5. **Fase 5:** pengujian, perbaikan, panduan deploy GitHub Pages, panduan untuk pemilik.

Setelah setiap fase, kirim **foto/screenshot hasil di HP** ke pemilik, ringkas dan tanpa penjelasan panjang. Lalu tanyakan satu hal yang perlu diputuskan.
