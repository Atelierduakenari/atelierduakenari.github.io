# PROMPT LANJUTAN: Buku Tamu Digital · Atelier Dua Kenari

Tempel seluruh isi file ini ke sesi Claude Code baru. Buka sesi itu di folder `tjap-dua-merpati/produk/` (path lengkap: `C:\1.SEMUA YANG DIBUKA\BUAT SOFTWARE TJAP 2 KOI\New folder\tjap-dua-merpati\produk`).

---

Lanjutkan pembangunan **Buku Tamu Digital**.

Sebelum mulai, baca tiga file ini:
1. `KONVENSI.md` (aturan bersama, wajib, jangan diubah)
2. `buku-tamu-digital/PROMPT.md` (permintaan lengkap pemilik)
3. `undangan-digital/README.md` dan `undangan-digital/supabase/schema.sql`

## Model bisnis: layanan satu merek, bukan SaaS

- Buku Tamu ini **layanan milik satu merek, Atelier Dua Kenari**, yang dijual ke klien (pengantin/keluarga). Ini bukan aplikasi swalayan seperti Lirih.
- Yang mengoperasikan hanya **tim Dua Kenari**:
  - membuat acara;
  - mengatur tema dan mode TV;
  - membuat kode moderasi;
  - memasang TV di lokasi;
  - menyerahkan buku/PDF.
- Klien tidak punya akun. Pengantin cukup menerima **link + kode moderasi** dari tim.
- **Jangan buat:** pendaftaran klien, paket/harga, pembayaran dalam aplikasi, atau dashboard multi-pelanggan. Pembayaran tetap QRIS + bukti, dicek manual (KONVENSI).
- Tampilan untuk tamu dan TV memakai **tema klien**. Merek kita hanya muncul kecil: `dk dibuat oleh dua kenari`.
- Halaman `index.html` (demo) boleh dijadikan **bahan jualan**, misalnya contoh untuk calon klien lewat WhatsApp/Instagram. Isinya wajib berlabel CONTOH.

## Cara kerja dengan pemilik

- Pemilik bukan orang teknis. Pakai bahasa Indonesia yang sederhana.
- Pemilik sudah menyetujui pilihan bawaan yang bisa dibatalkan. Jalankan sampai selesai tanpa banyak bertanya.
- Lapor dengan screenshot HP dan TV, singkat. Akhiri dengan satu pertanyaan.
- Jangan ubah file produk lain. Jangan ubah kolom tabel inti.
- Jangan isi secret key.
- Jangan membuat akun atau mengaktifkan layanan berbayar.

## STATUS TERBARU (30 Nov 2026)

Tahap 1–3 sudah dibangun dan dicek di browser:
- formulir HP;
- TV dengan 3 mode;
- moderasi;
- buku/PDF;
- poster;
- halaman contoh;
- `PANDUAN-TV.md`.

Tes database lolos 10/10. **Baca `README.md` dulu**: di sana ada daftar halaman, cara tes, dan bagian "Belum dibuat". Bagian rencana di bawah ini sudah dikerjakan dan tinggal menjadi referensi.

Update: **tahap 4 juga sudah dibuat** sebagai mockup:
- polaroid + tanda tangan;
- kapsul waktu (dikirim lewat WhatsApp oleh tim);
- check-in avatar pixel;
- `r2-sign` + kode perangkat bersama;
- alat paket Serah Terima.

Tes: DB 15/15, r2-sign 3/3. Ikuti aturan chat utama di `KONVENSI.md`: ubah hanya `produk/buku-tamu-digital/`. Langkah berikutnya: uji dengan Supabase/R2 sungguhan dan di perangkat acara.

## Yang SUDAH dibuat (rencana awal)

- `buku-tamu-digital/supabase/guestbook.sql`. **Belum pernah dijalankan atau dites.** Isinya:
  - Tabel:
    - `guestbook_moderation` (ucapan yang disetujui)
    - `guestbook_keys` (hash kode moderasi)
    - `guestbook_entries` (polaroid)
    - `time_capsule`
  - RLS di semua tabel itu. Anon di-revoke.
  - RPC:
    - `guestbook_new_key(slug)`: khusus pemilik, membuat kode moderasi 10 huruf. Yang disimpan hanya hash bcrypt.
    - `gb_tv_feed(slug, since)`: menghasilkan `{now, items:[{id,name,text,at}], hidden:[id]}`. Mengikuti `config.guestbook.approval`.
    - `gb_mod_list` dan `gb_mod_set` (aksi hide/show/approve/unapprove), plus `gb_mod_approval`. Ketiganya memakai kode moderasi.
    - `gb_book(slug, key)`: config acara + semua ucapan yang tampil + entries.
  - Pengaturan per acara ada di `events.config.guestbook = { mode: "kenari"|"lampion"|"pohon", approval: false }`.
- Ucapan baru dari HP **memakai `submit_wish` yang sudah ada** di Undangan Digital (satu tabel `wishes`, honeypot, batas 3 per 10 menit). Jangan buat RPC kirim baru.

## Langkah pertama

Tes `guestbook.sql` dengan PGlite.
- Shim Supabase bisa disalin dari `C:\1.SEMUA YANG DIBUKA\LIRIH GUESTBOOK\supabase\tests\shim.sql`. Shim itu menyediakan role anon/authenticated dan `auth.uid()` dari `request.jwt.claim.sub`.
- `@electric-sql/pglite` sudah terpasang di `LIRIH GUESTBOOK/node_modules`.
- Taruh tesnya di `buku-tamu-digital/supabase/tes/`.
- Yang wajib dites:
  - anon tidak bisa membaca tabel;
  - kode moderasi yang salah ditolak;
  - ucapan yang disembunyikan tidak muncul di TV;
  - mode approval jalan;
  - acara orang lain tidak bisa disentuh.

## Rencana yang sudah diputuskan

Semua halaman berupa HTML/JS statis tanpa build, mengikuti pola `undangan-digital`. Folder `produk/` disajikan sebagai root (`python -m http.server 8080` di `produk/`) supaya path `../../undangan-digital/...` jalan.

```
buku-tamu-digital/
  bersama/data.js    lapisan data
  bersama/dasar.css
  tulis/             formulir HP lewat QR
  tv/                index.html, tv.js, mode-kenari.js, mode-lampion.js, mode-pohon.js
  moderasi/          untuk pengantin/kru, masuk dengan kode
  buku/              flipbook + PDF
  poster/            poster akhir Pohon Tumbuh
  index.html         halaman contoh/demo
  README.md
  PANDUAN-TV.md      panduan pemasangan TV untuk kru
```

### Lapisan data (`bersama/data.js`)

- Pakai ulang `../../undangan-digital/config.js`. URL kosong berarti mode DEMO.
- Demo:
  - Data acara dari `../../undangan-digital/events/<slug>.json`.
  - Ucapan dari localStorage `gb:<slug>`, ditambah `wish:<slug>` milik undangan, ditambah `demo_wishes`. Ucapan undangan jadi ikut tampil di TV.
  - Yang disembunyikan atau disetujui disimpan di localStorage. Kode demo: `demo`.
  - Tombol "Simulasi ucapan" berlabel CONTOH.
- Tema:
  - Pasang class `theme-<style>`.
  - Muat `../../undangan-digital/engine/engine.css` dan `themes/<style>/theme.css`. Ambil URL font dari `theme.js`, yaitu `UNDANGAN_THEME.fonts`.
  - Setelah itu timpa dengan `config.theme` (bg, fg, accent, card, font_display, font_body).
  - Canvas membaca warna lewat `getComputedStyle`.
- QR: `qrcode-generator@1.4.4` dari jsdelivr.

### Formulir HP (`tulis/`)

- Isi: nama, ucapan maks. 280 karakter dengan penghitung, "Sembunyikan nama saya", honeypot.
- Kelas CSS memakai ulang `.form`, `.field`, `.choice`, `.hp`, `.btn` dari engine.css.
- Kalau offline: simpan ke antrean localStorage, lalu kirim ulang saat event `online`. Tampilkan status antrean.
- Hormati "kurangi gerakan".

### TV (`tv/`)

- Layar penuh (klik sekali), Wake Lock.
- Panggil `gb_tv_feed` tiap 5 detik dengan `since`. Simpan cache di localStorage supaya tetap jalan saat offline, dan tampilkan badge offline.
- Ucapan yang disembunyikan langsung dihapus dari layar.
- Tiap kira-kira 9 detik tampil satu kartu ucapan besar dalam DOM (teks min. ±5vh, nama 3vh). Ucapan baru didahulukan. Kalau tidak ada yang baru, putar ulang ucapan lama secara acak.
- Mode dipilih dari `config.guestbook.mode` atau `?mode=`. Antarmuka mode:
  - `TV_MODES[nama](canvas, look)` mengembalikan `{ restore(list), arrive(w), highlight(w), remove(id), frame(dt) }`
  - plus `cardSide`.
- Pojok layar: QR "Pindai untuk menulis ucapan", nama pengantin, dan `dk dibuat oleh dua kenari` dalam ukuran kecil.
- Supaya lancar 5 jam:
  - Batasi pool 1000 ucapan.
  - Tidak ada array yang tumbuh terus.
  - Langkah frame (dt) dibatasi, dan tidak menggambar saat tab tersembunyi.
  - devicePixelRatio = 1.

Tiga mode:

1. **Kenari Beterbangan**
   - Canvas resolusi rendah (tinggi 180px) diperbesar dengan `image-rendering: pixelated`.
   - Pohon pixel di sisi kanan dengan titik hinggap di dahan. Kartu ada di kiri.
   - Kenari 8×7 piksel, 2 frame sayap, warna emas `#E8B83A`, perut `#F6D77A`, paruh oranye.
   - Kenari terbang dari kiri membawa amplop putih, lalu hinggap. Saat ucapannya ditampilkan ulang (highlight), kenari mengepak dan muncul hati.
   - Kalau dahan penuh, kenari tertua terbang pergi.
2. **Lampion Terbang**
   - Sprite lampion + cahaya dirender sekali ke offscreen.
   - Maks. 30 lampion latar yang terus naik dan muncul lagi dari bawah.
   - Ucapan baru tampil sebagai lampion besar yang naik di tengah.
3. **Pohon Tumbuh**
   - Pohon fraktal dengan seed tetap. Ukurannya bertambah sesuai jumlah ucapan.
   - ±600 posisi daun diacak supaya pohon makin rimbun merata.
   - Gambar statis di-cache ke offscreen dan dibangun ulang saat ada daun baru.
   - Fungsi `drawTree(ctx, w, h, count, look)` juga dipakai untuk poster.

### Moderasi (`moderasi/`)

- Mobile-first, masuk dengan kode (`?k=` atau input).
- Daftar ucapan diperbarui tiap 5 detik, dengan tab Semua / Menunggu / Disembunyikan.
- Tombol Sembunyikan/Tampilkan/Setujui minimal 44px.
- Saklar "Tampil di TV hanya setelah disetujui".
- Link ke TV (pilihan mode), Buku, dan Poster.

### Buku (`buku/`)

- Setiap halaman berukuran tetap 148×210mm (A5) dalam satuan mm, lalu diperkecil dengan transform untuk tampilan layar. Dengan begitu pemenggalan halaman sama dengan hasil cetak.
- Ucapan diisi ke halaman sampai meluap (cek `scrollHeight`), lalu pindah ke halaman berikutnya.
- Urutan halaman: sampul, pembuka, halaman ucapan, bagian pesan suara (QR) dan polaroid bila datanya ada, penutup dengan merek kecil.
- Cara membalik: tombol, panah keyboard, geser. Animasi rotateY, dimatikan bila "kurangi gerakan".
- PDF: `window.print()` dengan `@page { size: A5; margin: 0 }`. Beri petunjuk "pilih Simpan sebagai PDF".

### Poster (`poster/`)

- Pohon penuh ditambah semua nama tamu (yang anonim tidak dicantumkan).
- Canvas 2480×3508 (A4, 300 dpi), tombol Unduh PNG.

## Urutan kerja (dari PROMPT.md)

1. Tes SQL, lalu formulir HP + TV mode Kenari Beterbangan. Kirim screenshot ke pemilik.
2. Lampion Terbang + Pohon Tumbuh + poster.
3. Moderasi + flipbook/PDF.
4. Polaroid + tanda tangan, kapsul waktu, check-in avatar pixel.
   - Butuh Edge Function `r2-sign`, yang belum ada di produk mana pun.
   - Kapsul waktu butuh cara kirim (WA/email). Tanyakan dulu ke pemilik.
5. Uji lengkap (TV jalan 5 jam, laptop lama, keterbacaan dari jarak 3 m) + `PANDUAN-TV.md`.

## Belum ada / catatan

- Pesan suara belum bisa masuk buku karena tabel `audio_messages` belum ada (produk Telepon Pesan Suara belum dibuat). Di `gb_book` sudah ada catatan `shortcut:` untuk ini.
- Folder `tjap-dua-merpati` belum menjadi repo git. Usulkan `git init` ke pemilik supaya semua perubahan bisa dibatalkan.
