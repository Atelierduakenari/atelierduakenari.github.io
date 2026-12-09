# Ekosistem Dua Kenari: banyak pintu, satu halaman tamu

Versi 2, 10 Des 2026. Dasarnya cerita pemilik sebagai calon tamu:
> "aku pasti mau masuk aja dulu terus foto dengan pengantin salaman ... baru dah ngasih pesan rekaman suaraku baru dah photobooth ... pas ada orang yang photo pertama ngasih liat di layar baru aku paling ikutan ... segala halnya itu by chance"

## Prinsip
1. **Alur nyata, tidak dipaksa urut.** Masuk dan check-in, lalu salaman dan foto dengan pengantin, lalu pesan suara, lalu photobooth. Setelah melihat foto orang lain di TV, barulah tamu ikut memindai. Banyak tamu tidak memindai di awal, dan sebagian tidak pernah memindai sama sekali.
2. **Setiap titik di acara adalah pintu sendiri.** Semua pintu menuju halaman tamu yang sama: **Kenangan saya** (`produk/tamu/?e=<slug>`).
3. **Dikenali tanpa mengetik ulang.** HP yang pernah check-in atau memindai menyimpan ingatan tamu di `dk-tamu:<slug>` (`produk/bersama/tamu.js`). Semua produk ada di satu alamat (kenari.dkandco.id), jadi ingatan ini bisa dibaca bersama.
4. **TV adalah pemicu terbesar.** QR di TV dibuat besar, dengan ajakan "Foto kamu bisa muncul di sini".
5. **Tamu yang tidak pernah memindai tetap punya kenangan.** Foto booth, foto Digicam, dan pesan suaranya tetap masuk Serah Terima untuk pengantin.

## Pintu → yang tamu lihat → ke mana datanya

| Pintu | Yang tamu lihat | Data masuk ke | Ingatan HP (`dk-tamu`) | Status | Chat pemilik |
|---|---|---|---|---|---|
| Undangan + RSVP (link WA) | Undangan pribadi `?e&u` + QR pribadi | `guests`, `rsvp`, `wishes` | harus mencatat `u`, `nama` | belum mencatat; belum ada tautan ke Kenangan saya | Undangan (local_b48fd499) |
| Meja tamu / check-in | Petugas memindai QR undangan atau mencari nama | `guestbook_checkins` | – (tablet petugas, bukan HP tamu) | tersambung ke undangan | Buku Tamu (local_52c63528) |
| Kartu di meja makan | QR kamera (`qr-digicam/?e&k&meja`) | `digicam_photos` | mencatat `dc`, `foto` | **sudah** (cabang ini) | Digicam (chat ini) |
| Salaman + foto pengantin | Fotografer, belum digital | – | – | di luar sistem | – |
| Telepon pesan suara | Setelah merekam muncul QR dengar ulang (`dengar/?e&t`) | `audio_messages` | mencatat `suara` (token), `nama` | **sudah** (cabang ini) | Telepon (chat ini) |
| Photobooth | Hasil foto dengan QR unduh dan bagikan | file booth di R2 | harus mencatat `booth` | belum mencatat; belum ada tautan ke Kenangan saya | iPadBooth (local_27ab580d) |
| TV acara | Foto bergantian, dinding "Baru tiba", QR besar "Foto kamu bisa muncul di sini" | – (membaca `digicam_photos`) | lewat pintu kamera | **sudah** (cabang ini) | Digicam (chat ini) |
| TV Buku Tamu | Ucapan bergantian + QR formulir | `wishes` | – | QR menuju `tulis/`, belum ke Kenangan saya | Buku Tamu (local_52c63528) |
| Formulir ucapan (`tulis/`) | Tulis ucapan, kartu bisa dibagikan | `wishes` | harus mencatat `ucapan`; isi nama dari `dk-tamu` | belum | Buku Tamu (local_52c63528) |
| Lagu Acara | Pemutar lagu acara | `vinyl_tracks` | – | tidak perlu jadi pintu tamu | Lagu Acara (local_57e97386) |

## Halaman "Kenangan saya" (`produk/tamu/`, sudah dibuat di cabang ini)
- Menampilkan nama acara, sapaan "Halo, <nama>" bila nama sudah dikenal, lalu kartu-kartu sesuai paket acara:
  - **Kamera acara:** jumlah foto, plus tombol "Buka kamera & rol film saya". Bila belum memindai, ada petunjuk ke QR meja atau TV.
  - **Pesan suara:** tombol dengar ulang untuk tiap pesan.
  - **Photobooth:** jumlah sesi, plus petunjuk memindai QR di hasil foto. Daftar tautannya menunggu chat iPadBooth.
  - **Ucapan:** tombol "Tulis ucapan" (membawa `u` bila diketahui). Kalau ucapan sudah terkirim, yang tampil "sudah terkirim".
- Halaman ini hanya membaca dan tidak menulis ke server. Token dan kode diperiksa formatnya, dan semua teks dipasang sebagai teks, bukan HTML.
- Batasannya: hanya mengenal tamu di HP yang sama. Penggabungan lintas HP lewat kode tamu di server adalah tahap 2.

## Sambungan yang belum ada (per chat)
**Undangan (local_b48fd499)**
1. Halaman undangan `?e&u` memanggil `DK_TAMU.catat(slug, { u, nama })`. Muat `../../bersama/tamu.js`.
2. Tambah tombol "Kenangan saya di acara ini" (`DK_TAMU.halaman(slug, '../../')`). Tampilkan di hari H atau setelah acara.
3. Tambah ajakan "Pakai di acara Anda" (`?dari=undangan`), disembunyikan bila `kredit === false`.

**Buku Tamu (local_52c63528)**
1. `tulis/` mengisi nama dari `DK_TAMU.baca(slug).nama` dan meneruskan `?u=`, supaya tamu tidak perlu mengetik nama lagi.
2. Setelah ucapan terkirim, panggil `DK_TAMU.catat(slug, { ucapan: Date.now(), nama })`.
3. TV Buku Tamu: QR boleh tetap ke `tulis/`, dengan tambahan tautan Kenangan saya setelah ucapan terkirim.
4. Sambungan foto Digicam ↔ ucapan sudah disepakati: `?e&dc&foto` dengan tabel sambungan kecil. Masih menunggu keputusan pemilik soal "satu QR".

**iPadBooth (local_27ab580d)**
1. Halaman hasil booth (`m/`) memanggil `DK_TAMU.catat(slug, { booth: <id sesi> })`. Id hanya boleh berisi `[A-Za-z0-9_-]`.
2. Tambah tombol "Kenangan saya di acara ini" di halaman hasil.
3. Beri tahu format tautan hasil supaya halaman Kenangan saya bisa menampilkan daftar foto booth.
4. Pastikan foto booth tamu yang tidak pernah memindai tetap masuk Serah Terima.

**Lagu Acara (local_57e97386)**
1. Untuk sisi tamu, tidak ada yang perlu dibuat.
2. Serah Terima: RPC `vinyl_handover_list` dibuat bila pemilik setuju lagu ikut masuk album. Aturannya: `hidden=false`, tanpa `personal_private`, urut `position`, dan label "untuk kenangan pribadi".

**Chat ini (Digicam, Telepon, Serah Terima, dasbor)**
- Sudah di cabang ini: `bersama/tamu.js`, halaman `tamu/`, pencatatan di kamera dan dengar ulang, tautan Kenangan saya, QR TV besar dengan ajakan baru.
- Berikutnya:
  - Dasbor menampilkan QR "Kenangan saya" untuk dicetak di kartu meja.
  - Serah Terima memastikan foto Digicam dan suara tamu yang tidak pernah memindai ikut masuk (sudah ada untuk booth, Digicam, dan suara; perlu dicek ulang di acara sungguhan).
  - Lagu di album menunggu pemilik.

## Yang sudah live (main 5b6e0ce)
- Digicam:
  - polaroid bisa disimpan dan dibagikan, dengan tanda kenari.dkandco.id
  - ajakan "Mau kamera seperti ini?"
  - TV dengan dinding "Baru tiba" dan QR
  - tautan ke ucapan Buku Tamu
- Dasbor: tautan Lagu Acara per acara.
- Telepon dari jauh dan Serah Terima: tautan ke website.
- Login pemilik tanpa tombol Daftar.

## Catatan
- Parameter belum seragam:
  - Lagu Acara memakai `?acara=`. Di cabang Lagu Acara sudah menerima `?e=`.
  - Serah Terima tamu memakai `?d=<token>`.
  - Buku Tamu memakai `k` sebagai kode moderasi, sedangkan Digicam memakai `k` sebagai kode kamera.
- `LAPORAN-EKOSISTEM.md` sudah usang.
