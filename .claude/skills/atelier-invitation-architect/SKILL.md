---
name: atelier-invitation-architect
description: Wajib dibaca sebelum membuat, mengubah, atau menilai tema undangan digital Atelier Dua Kenari, jenis acara baru, atau fitur tamu (RSVP, ucapan, amplop, check-in, musik). Berisi arsitektur yang sudah berjalan, skema tema, aturan gerak 60fps, dan daftar periksa QA sebelum sebuah tema boleh disebut selesai.
---

# Atelier Invitation Architect

Satu sumber standar untuk undangan digital Atelier Dua Kenari. Baca seluruhnya sebelum menyentuh `produk/undangan-digital/`, `produk/pemilik/`, atau tema bersama.

Dokumen yang harus ikut dibaca (jangan disalin ke sini, baca aslinya):

- `brand/STANDAR-DESAIN.md`: gerbang rilis lima syarat, bahasa visual, resep lima bahan untuk adat.
- `produk/KONVENSI.md`: aturan Git, data inti, satu acara satu tema, keamanan, privasi.
- `produk/undangan-digital/RENCANA-TEMA.md`: daftar tema, status, dan gagasan tiap tema.
- `produk/undangan-digital/README.md`: kunci `config` yang dibaca engine.

## 1. Arsitektur yang berjalan (jangan diganti tanpa keputusan pemilik)

| Lapisan | Isi | Alasan |
|---|---|---|
| Hosting | GitHub Pages, repo publik `Atelierduakenari/atelierduakenari.github.io`, HTML/CSS/JS biasa tanpa build | Gratis, sudah tayang, rencana merek memakai stack hemat |
| Data | Supabase `vbeueqssgurlxbtbdxtg`: Postgres + RLS + fungsi `SECURITY DEFINER`, Auth, Storage | Tamu tidak pernah membaca tabel langsung, hanya lewat RPC |
| Berkas besar | Edge Function `r2-sign` (Cloudflare R2) | Foto/video acara |
| Engine undangan | `produk/undangan-digital/engine/` (`engine.js`, `engine.css`, `adegan.js`) | Satu engine, banyak tema |
| Tema | `produk/undangan-digital/themes/<gaya>/` berisi `theme.css`, `theme.js`, gambar | Tema = folder, bukan cabang kode |
| Dasbor | `produk/pemilik/` (`app.js`, `isi.js`) | Pemilik dan klien mengisi `events.config` |
| Tema bersama | `produk/bersama/tema.js` (`DK_TEMA`) + `tema-preset.json` | Semua layanan memakai warna dan huruf acara yang sama |

Next.js atau server sendiri **tidak dipakai**: GitHub Pages tidak menjalankan server, dan semua yang dibutuhkan (auth, RLS, realtime, storage) sudah ada di Supabase. Kalau suatu saat perlu, itu keputusan pemilik, bukan keputusan chat.

### Data

- `events` dan `guests` hanya dibuat oleh `produk/undangan-digital/supabase/schema.sql`. **Kolom tabel inti tidak diubah tanpa izin pemilik.** Data baru masuk ke `events.config.<kunci>`.
- Fitur baru yang butuh tabel: buat tabel sendiri di file SQL produknya, rujuk `events.id`/`guests.id`, RLS aktif, tamu menulis hanya lewat RPC dengan batas laju dan honeypot (pola `rsvp`/`wishes`).
- Setelah SQL berubah: commit, `python supabase/gabung.py`, `node supabase/uji.mjs` harus OK, lalu `node supabase/uji-usaha.mjs`. Database live = project Usaha, schema `kenari` (lihat `supabase/USAHA.md`): yang dijalankan `supabase/JALANKAN-DI-USAHA.sql` atau potongan SQL dengan `public.` diganti `kenari.`, lewat PUSAT setelah pemilik oke. **Jangan** suruh pemilik menjalankan `PERBARUI.sql`/`JALANKAN-PERTAMA.sql` di project Usaha: itu membuat tabel Kenari di schema `public` milik Koi.
- Jenis acara: `events.config.jenis` = `wedding | birthday | religious_family | milestone | corporate_community`. Tanpa nilai = `wedding`. Label (Mempelai, Yang berulang tahun, Penyelenggara), bagian yang tampil, dan pertanyaan RSVP mengikuti jenis ini, bukan mengikuti tema.
- Mengganti tema = mengganti `events.style` dan `config.theme`. Tamu, RSVP, ucapan, dan isi lain tidak boleh ikut hilang.

## 2. Skema tema

Setiap tema wajib punya:

1. **Satu gagasan** yang bisa diucapkan dalam satu kalimat (contoh Jawa: gunungan adalah Mahameru).
2. **Satu pembuka khas** yang tidak dipakai tema lain (contoh: gunungan terbelah, segel lilin diketuk, jarum piringan diturunkan, tiket disobek).
3. **Susunan sampul sendiri.** Dua tema tidak boleh hanya beda warna.
4. **Kunci `config.theme`**: `bg`, `fg`, `accent`, `card`, `font_display`, `font_body`, `motif`, `bingkai`. Tambahkan presetnya ke `tema-preset.json` lewat `buat-tema-preset.py`.
5. **Bahan gambar sah**: karya antik domain publik/CC0 (dicatat di `SUMBER-*.md` di folder tema), foto klien, atau gambar yang dibuat sendiri (ComfyUI lokal, dicatat sumber dan seed-nya). Tanpa placeholder, tanpa gambar undangan orang lain, tanpa tokoh, logo, atau kostum berlisensi.
6. **Bentuk pemutar musik** yang cocok dengan temanya (piringan, kaset, gong, not pixel, balon kata), jatuh ke pil sederhana kalau belum ada.

## 3. Gerak dan suara

- Animasikan hanya `transform` dan `opacity`. Jangan menganimasikan `width`, `height`, `top`, `left`, `filter` besar, atau `box-shadow` pada elemen besar.
- `will-change` hanya selama animasi berjalan, lalu dilepas.
- Gerak punya arti: pembuka menceritakan gagasan tema. Tidak ada fade-up seragam di semua bagian.
- `prefers-reduced-motion: reduce` → gerak berhenti, isi langsung tampil. Sediakan juga tombol jeda gerak.
- Masuk 300–600 ms, keluar lebih cepat dari masuk. Gerak berulang berhenti saat tab tersembunyi.
- Musik baru mulai setelah tamu mengetuk "Buka Undangan" (aturan autoplay iOS/Chrome), berhenti saat tab disembunyikan, dan selalu ada tombol bisu yang terjangkau jempol.
- Kanvas/WebGL hanya kalau gagasan tema membutuhkannya (gim Pixel). Selalu ada cadangan statis.

## 4. Antarmuka tamu

- Mulai dari HP: 360, 375/390, dan 412 px. Desktop menampilkan undangan di tengah seperti kartu, tidak melebar.
- Teks isi minimal 17 px, kontras minimal 4,5:1, tombol minimal 44 px, jarak antartombol minimal 8 px.
- Nama tuan acara adalah unsur terbesar di sampul dan pembuka.
- Huruf dan garis hanya dua warna tema; lukisan dan foto boleh berwarna penuh. Warna merek atelier (marun, emas, krem) tidak diubah.
- Tulisan dalam bahasa Indonesia yang wajar. Tanpa em dash, tanpa kata promosi kosong, tanpa statistik atau testimoni palsu.

## 4A. Lisensi gambar dan lapisan custom klien (keputusan 3 Des 2026)

Tiap undangan dibuat dari dua lapisan:

| Lapisan | Isi | Sumber yang boleh |
|---|---|---|
| **Dasar tema** (dipakai ulang semua klien) | Elemen bergerak, bingkai, hiasan, layar adat | Karya domain publik/CC0, buatan sendiri, atau elemen **Free** Canva yang labelnya bukan Branded, Education, atau Non-Commercial. **Elemen Pro Canva tidak boleh** (lisensi satu desain, dilarang dipakai terpisah atau bisa diambil sebagai file). |
| **Custom klien** (1 acara saja) | Sampul atau latar adegan diam yang disusun khusus untuk pasangan itu | Desain Canva baru per klien, diekspor sebagai **satu gambar utuh** (tidak dipecah per elemen). Pro boleh kalau akun sudah Premium. Klien menyetujui secara tertulis bahwa desain hanya untuk acaranya. Gambar disimpan di penyimpanan acara klien, tidak di repo. |

- Elemen yang bergerak sendiri-sendiri (bunga jatuh, hewan berjalan, kupu-kupu) selalu dari lapisan dasar, tidak pernah dari Pro.
- Fitur AI Canva tidak dipakai. Elemen di logo atau merek tidak boleh berasal dari Canva.
- Jalur teknis lapisan custom: `events.config.gambar_tema`. Kunci ini sudah ada untuk Komik; tema adat memakai kunci yang sama (`sampul`, lalu kunci khusus tema) dan jatuh ke lukisan bawaan kalau kosong.
- Ringkasan lisensi lengkap: memori `reference-lisensi-canva` di chat pusat. Batas "gambar utuh vs elemen lepas" adalah tafsiran; tanyakan ke Canva sebelum dijual massal.

## 5. Daftar periksa sebelum tema disebut selesai

Jalankan semuanya. Laporan tanpa bukti tidak diterima.

1. `node produk/undangan-digital/uji-hp.mjs` lulus di tiga ukuran HP: tanpa error konsol, tanpa melebar, tanpa teks terpotong.
1b. `node produk/undangan-digital/uji-tahan.mjs <slug>` lulus: sembilan cara aplikasi biasanya rusak di tangan tamu. Lihat juga potretnya.
   - **Sinyal buruk**: permintaan berhenti setelah 15 detik dengan pesan jelas; tanpa sinyal langsung dijawab; tulisan tamu tidak hilang.
   - **Teks diperbesar** (setara layar 188 px) dan **HP kecil** 320 px: tidak melebar, tidak terpotong di tepi; tombol tidak punya lebar minimum yang lebih besar dari layar.
   - **Isian hilang**: nama, ucapan, catatan hadiah, dan jawaban RSVP tersimpan sebagai draf sampai terkirim.
   - **Mode gelap paksa**: `color-scheme` dikunci ke warna tema, jangan sampai browser membalik warna undangan.
   - **Terkirim dua kali**: setiap formulir dibungkus `sekali()`; konfirmasi hadiah tetap "Sudah terkirim" sampai tamu mengubah isian.
   - **Tombol/geser kembali**: galeri foto ditutup oleh tombol kembali, tamu tetap di undangan.
   - **Nama sangat panjang**: ukuran huruf nama menyesuaikan (`pasNama`), kata tidak dipotong di tengah.
   - **HP diputar** mendatar 812x375: sampul dan isi tetap terbaca.
   - **Kode jahat di nama**: semua data tamu/klien lewat `esc()` atau `textContent`, tidak pernah langsung ke `innerHTML`.
2. Potret pembuka, sampul, acara, RSVP, dan penutup di HP 375 px. **Lihat sendiri gambarnya.** Taruh berdampingan dengan dua acuan terbaik di kelasnya; setara atau lebih baik baru lolos.
3. Alur tamu dicoba: buka undangan → interaksi khas tema → kirim RSVP → tulis ucapan → salin rekening. Data muncul di dasbor.
4. `prefers-reduced-motion` dicoba: tidak ada yang macet atau tersembunyi.
5. Sumber gambar dan lisensinya tercatat di folder tema.
6. Tema baru ditambahkan ke `RENCANA-TEMA.md`, `tema-preset.json`, halaman daftar contoh, dan contoh di `JALANKAN-PERTAMA.sql` (lewat `gabung.py`).
7. Commit dengan pathspec, `git pull --no-rebase origin main`, lalu push. Jangan commit rahasia atau kunci `service_role`.
