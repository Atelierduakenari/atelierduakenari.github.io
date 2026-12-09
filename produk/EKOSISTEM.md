# Ekosistem Dua Kenari: hardware dulu, HP tamu cuma bonus

Versi 3, 10 Des 2026. Dasarnya dua arahan pemilik:
- Tamu nikahan berjalan dari satu hal ke hal lain secara kebetulan ("segala halnya itu by chance"). Banyak tamu tidak memindai QR apa pun.
- Tamu datang ke booth dan minta difoto, pesan suara direkam di booth fisik dengan hardware kita, dan iPadBooth keliling memotret orang. Tamu tidak perlu repot membuka HP. Paling banter tamu memindai untuk hal yang seru.

## Urutan prioritas
1. **Hardware jalan penuh tanpa satu langkah pun di HP tamu.** Hasilnya otomatis masuk album acara, TV, dan Serah Terima.
2. **Dua alasan saja tamu membuka HP:**
   - **QR Digicam**, kamera jadul. Pemicunya foto orang lain yang muncul di TV.
   - **Kuis Pengantin live** ("Kahoot versi kita"): tampil di layar, dimainkan bersama, ada hadiahnya. Ini ide baru dan baru dikerjakan setelah pemilik bilang **"jalan kuis"**.
3. **Bonus opsional:** QR di hasil cetak atau di layar, dan halaman "Kenangan saya". Keduanya tidak boleh memaksa tamu memindai dan tidak boleh menambah langkah di hardware.

## 1. Hardware: periksa "tanpa HP tamu"

| Hardware | Alur tamu | Tanpa HP? | Hasil ke album / TV / Serah Terima | Yang kurang | Chat pemilik |
|---|---|---|---|---|---|
| Booth foto (iPadBooth di tempat) | Datang, difoto, dapat cetakan | ya (QR di cetakan hanya bonus) | album ✓, Serah Terima ✓ (`ipadbooth-acara` → album), **TV belum** | Foto booth belum tampil di TV acara | iPadBooth (local_27ab580d) + Digicam (chat ini, TV) |
| iPadBooth keliling (mingle) | Kru mendekat dan memotret, tamu tidak memegang apa pun | ya | sama seperti booth | sama: belum tampil di TV | iPadBooth + Digicam |
| Booth telepon suara | Angkat gagang, nama boleh diisi di tablet, rekam, tutup | ya (nama tidak wajib; layar QR dengar ulang kembali sendiri ke awal) | Serah Terima ✓ (`voice`), album pengantin ✓, TV tidak perlu | – | Telepon (chat ini) |
| Meja tamu / check-in | Petugas memindai QR undangan atau mencari nama | ya (tablet petugas) | rekap tamu ✓, Serah Terima ✓ (`guestbook`) | – | Buku Tamu (local_52c63528) |
| Polaroid buku tamu (tablet) | Difoto di meja, menulis ucapan di tablet | ya | Buku Tamu ✓ | – | Buku Tamu |

**Satu tugas hardware terpenting:** **layar TV acara menampilkan juga foto booth dan foto iPadBooth keliling**, tidak hanya foto Digicam. TV adalah pemicu terbesar, dan saat ini hanya foto dari HP tamu yang tampil di sana. Pekerjaannya:
- iPadBooth menyediakan daftar foto terbaru per acara (RPC atau daftar file R2).
- TV Digicam (chat ini) memutarnya bersama foto Digicam, dengan label kecil "Photobooth".

## 2. Alasan membuka HP
- **QR Digicam (sudah live):** kamera jadul, polaroid yang bisa dibagikan, dinding "Baru tiba" di TV. QR di TV dibuat besar dengan ajakan "Foto kamu bisa muncul di sini" (cabang `claude/ekosistem-pintu`).
- **Kuis Pengantin live (belum, tunggu "jalan kuis"):** pertanyaan tentang pengantin tampil di layar, tamu menjawab dari HP lewat QR di layar, papan skor live, hadiah untuk pemenang. Pemegangnya ditentukan saat dimulai; kandidatnya chat ini, karena terkait TV dan Digicam.

## 3. Bonus opsional (tidak boleh menambah langkah)
- QR di cetakan booth dan QR dengar ulang di layar telepon sudah ada. Keduanya tetap opsional, dan layarnya kembali sendiri ke awal.
- Halaman "Kenangan saya" (`produk/tamu/`) hanya pelengkap bagi tamu yang memang memindai sesuatu. Tidak ada QR khusus untuk halaman ini, dan tidak ada layar yang mengarahkan tamu ke sana.

## Pekerjaan di cabang `claude/ekosistem-pintu`: tetap atau diperkecil

| Pekerjaan | Keputusan | Alasan |
|---|---|---|
| QR TV besar + "Foto kamu bisa muncul di sini" | **tetap** | TV adalah pemicu utama Digicam |
| Kamera Digicam & dengar ulang mencatat ke `bersama/tamu.js` | **tetap (kecil)** | Pasif, tanpa langkah tambahan bagi tamu |
| Halaman "Kenangan saya" | **tetap sebagai pelengkap** | Hanya diakses lewat tautan kecil di rol film Digicam & dengar ulang; tidak dipromosikan di hardware |
| Tugas ke Undangan / Buku Tamu / iPadBooth untuk mencatat ke `dk-tamu` dan menambah tombol Kenangan saya | **diperkecil, ditunda** | Bukan prioritas; jangan tambah tombol di layar hardware. Paling banyak tautan kecil di halaman HP yang memang sudah dibuka tamu |
| Kartu meja "Kenangan saya" | **dibatalkan** | Kartu meja cukup QR Digicam |

## Tugas per chat (urutan baru)
- **iPadBooth (local_27ab580d):**
  1. Daftar foto terbaru per acara supaya bisa tampil di TV.
  2. Pastikan semua foto booth dan keliling masuk Serah Terima tanpa langkah dari tamu.
- **Chat ini (Digicam/Telepon/Serah Terima):**
  1. TV memutar foto booth bersama foto Digicam, setelah daftar dari iPadBooth tersedia.
  2. Cek di acara sungguhan bahwa suara dan foto tamu yang tidak pernah memindai masuk Serah Terima.
  3. Kuis Pengantin, setelah pemilik bilang "jalan kuis".
- **Buku Tamu (local_52c63528):** tidak ada tugas baru. Rencana "satu QR" (ucapan dari Digicam) tetap menunggu keputusan pemilik.
- **Undangan (local_b48fd499):** tidak ada tugas wajib. Tautan Kenangan saya dan ajakan website boleh ditambah kapan-kapan.
- **Lagu Acara (local_57e97386):** tidak ada tugas sisi tamu. Lagu di Serah Terima menunggu pemilik.

## Yang sudah live (main 5b6e0ce)
- Digicam: polaroid bisa disimpan dan dibagikan dengan tanda kenari.dkandco.id, ajakan "Mau kamera seperti ini?", TV dengan dinding "Baru tiba" dan QR, tautan ke ucapan Buku Tamu.
- Dasbor punya tautan Lagu Acara per acara.
- Telepon dari jauh dan Serah Terima punya tautan ke website.
- Login pemilik tanpa tombol Daftar.

## Catatan teknis
- Parameter belum seragam:
  - Lagu Acara memakai `?acara=` (di cabangnya sudah menerima `?e=`).
  - Serah Terima tamu memakai `?d=<token>`.
  - `k` di Buku Tamu berarti kode moderasi, tapi di Digicam berarti kode kamera.
- Ingatan tamu: `localStorage dk-tamu:<slug>` (`bersama/tamu.js`), hanya di HP yang sama.
- `LAPORAN-EKOSISTEM.md` sudah usang.
