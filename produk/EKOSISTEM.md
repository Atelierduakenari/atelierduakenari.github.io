# Ekosistem Dua Kenari: hardware dulu, HP tamu cuma bonus

Versi 3, 10 Des 2026. Dasarnya dua arahan pemilik:
- Tamu nikahan berjalan dari satu hal ke hal lain secara kebetulan ("segala halnya itu by chance"). Banyak tamu tidak memindai QR apa pun.
- Tamu datang ke booth dan minta difoto, pesan suara direkam di booth fisik dengan hardware kita, dan iPadBooth keliling memotret orang. Tamu tidak perlu repot membuka HP. Paling banter tamu memindai untuk hal yang seru.

## Bab 1. Peta QR (aturan pemilik, 10 Des): QR hanya untuk 3 peran

**A. Hardware + software kita (tamu tidak memakai HP):**
- iPadBooth stand dan keliling: kru yang memotret.
- Telepon Pesan Suara: tamu merekam lewat gagang.
- Meja penerima / Buku Tamu: kru yang melakukan check-in.
- TV slideshow dan Lagu Acara: layar dan speaker kita.

**B. QR di HP tamu, hanya 3 peran:**
1. **QR check-in:** ada di undangan digital di HP tamu (dikirim lewat WA). Tamu menunjukkannya, kru yang memindai.
2. **QR seru:** di meja dan di TV, untuk QR Digicam dan Kuis Pengantin. Kuis masih menunggu "jalan kuis". Hanya ini yang membuat tamu membuka kamera HP di acara.
3. **QR bawa pulang:** kecil, tercetak di foto booth atau kartu telepon, untuk unduh foto atau dengar ulang di rumah.

**C. Setelah acara:** Serah Terima untuk pengantin, dan halaman "Kenangan saya" yang bisa dibuka lewat QR bawa pulang.

### QR yang ada sekarang → perannya

| QR yang ada | Di mana | Peran | Usulan |
|---|---|---|---|
| QR pribadi tamu di undangan (`?e&u`) | HP tamu | B1 check-in | tetap |
| Pindai QR undangan di meja / check-in (`checkin/`, `meja/`) | tablet kru | A (yang dipindai QR B1) | tetap |
| Pindai QR undangan di tablet telepon untuk mengisi nama | tablet telepon | A (memakai QR B1) | tetap, opsional; nama tidak wajib |
| QR meja Digicam (`qr-digicam/?e&k&meja`) | kartu meja | B2 seru | tetap |
| QR di TV Digicam ("Foto kamu bisa muncul di sini") | TV | B2 seru | tetap |
| QR hasil iPadBooth (`m/`) | cetakan / layar booth | B3 bawa pulang | tetap, dibuat kecil di cetakan |
| QR dengar ulang di layar tablet telepon setelah merekam | layar tablet di lokasi | seharusnya B3, tapi sekarang tampil besar di lokasi | **ubah:** jadi QR kecil di kartu cetak atau layar terima kasih, dengan tulisan "dengar lagi di rumah". Layar tetap kembali sendiri ke awal |
| **QR formulir ucapan di TV Buku Tamu** (`buku-tamu-digital/tv`) | TV | di luar 3 peran | **hapus atau gabung:** TV acara cukup satu QR seru (Digicam/Kuis). Ucapan ditulis lewat tablet polaroid atau meja tamu, atau dari undangan sebelum acara |
| QR "dengarkan semua pesan suara" di buku cetak (`buku/`) | buku kenangan pengantin | C setelah acara | tetap |
| QR di dasbor pemilik (tautan perangkat, TV, moderasi) | layar pemilik / kru | alat kru, bukan tamu | tetap |
| Halaman "Kenangan saya" | – | C | tanpa QR sendiri; dibuka dari QR bawa pulang |

**Aturan TV (default PUSAT, 10 Des):** TV acara selalu menampilkan **satu** QR seru. Kalau acara punya Digicam, QR-nya kamera Digicam. Kalau tanpa Digicam, QR ucapan Buku Tamu yang tampil, supaya paket TV-saja tetap punya pintu.

**Usulan perubahan (menunggu pemilik):**
1. **Buku Tamu:** QR di TV Buku Tamu dihapus. Kalau TV Buku Tamu dan TV Digicam dipasang bersamaan, cukup satu layar dengan satu QR seru. → chat Buku Tamu (local_52c63528).
2. **Telepon (chat ini):** QR dengar ulang dibuat kecil dengan tulisan "bawa pulang". Kalau ada printer, dicetak di kartu.
3. **iPadBooth (local_27ab580d):** QR hasil dibuat kecil di sudut cetakan, dengan tulisan "unduh di rumah".

## Bab 2. Hardware + software untuk kru awam

Prinsip pemilik:
- "Ada beberapa hal memang perlu hardware, jangan paksa semua software... bisa di-mix, jadi orang yang pakai kita nda harus expert."
- "Tamu tuh bisa bayi sampai lansia."

**Target untuk setiap alat:**
- Menyala langsung ke tugasnya (PWA atau kiosk, jalan sendiri).
- **Satu tombol** untuk mulai.
- **Tanpa setelan di lokasi**: kode perangkat sudah diisi di rumah dan diingat alatnya.
- **Mati lalu nyala lagi = kembali seperti semula.**

**Ukuran tamu (wajib diuji di setiap produk):** "bisa dipakai nenek tanpa bantuan, atau dengan 1 kalimat dari kru". Rinciannya:
- Teks besar.
- Satu aksi yang jelas.
- Petunjuk berupa gambar atau suara, bukan bacaan panjang.
- Hitung mundur besar di booth.
- Tidak ada yang mewajibkan HP tamu.

### Per produk

| Produk | Yang dilakukan kru di lokasi sekarang | Lebih mudah dengan hardware | Uji "nenek" | Chat |
|---|---|---|---|---|
| **Telepon Pesan Suara** | Pasang kode perangkat sekali (diingat tablet). Setiap acara: buka aplikasi (PWA), cek mikrofon di menu uji. **Tamu menyentuh layar untuk mulai**, juga di mode gagang. | **Gagang dengan sakelar kait**: diangkat = mulai rekam, ditutup = selesai. Sakelar dibaca sebagai tombol keyboard USB, jadi **perlu sedikit software** (belum ada pembaca tombolnya). Suara petunjuk keras lewat gagang. Stand tablet terkunci. | Angkat gagang → dengar "Silakan bicara setelah bunyi" → bicara → tutup. Tanpa membaca, nama tidak wajib. Volume keras untuk telinga lansia. | chat ini |
| **QR Digicam + TV** | TV: buka tautan TV dari dasbor, ketuk "Layar penuh" (2 ketukan). Kartu meja: **sekarang bisa dicetak dari dasbor** ("Digicam: cetak kartu meja (PDF)"). | Kartu meja cetak (A6 datar atau tenda). Stick Android TV / Smart TV yang membuka TV acara otomatis saat menyala. | Tamu yang tidak paham HP **cukup menonton TV**; tidak ada yang wajib. Bila mau ikut: kru bantu memotret dengan HP kru (1 kalimat: "Mau saya fotokan untuk tampil di TV?"). | chat ini |
| **iPadBooth stand & keliling** | Pasang acara + kode sekali; pilih bingkai; uji kamera. Kiosk gratis: "Tambah ke Layar Utama" + Akses Terpandu (Guided Access). | **Clicker presentasi Bluetooth** (PageDown/panah) atau **tombol arcade USB/BT** yang mengirim Enter/Spasi untuk jepret. Remote shutter murah (AB Shutter3) **tidak jalan di iPad/Safari**. Stand iPad yang tingginya bisa diatur (kamera ±120–130 cm, sedikit menunduk) + **bangku**. Printer foto (Selphy, AirPrint) dan printer thermal BLE lewat Bluefy. | Hitung mundur besar 3-2-1 dengan suara. Bingkai lebar untuk **keluarga atau rombongan** sebagai bawaan. Kursi untuk lansia. Kru memegang clicker. | iPadBooth (local_27ab580d), cabang claude/booth-kru-awam |
| **Buku Tamu meja / check-in** | Pasang kode perangkat (`d`). Petugas memindai QR undangan **hanya di browser yang mendukung pemindai** (iPad belum), selain itu mencari nama. | **Pemindai QR USB/Bluetooth** (bekerja seperti keyboard) supaya check-in di iPad cukup satu pindai. Stand tablet. | Tamu lansia cukup menyebut nama, kru yang mencari. | Buku Tamu (local_52c63528) |
| **Lagu Acara** | 1) Pemilik membuat kode perangkat di kelola. 2) Kru membuka link pemutar dan mengetik kode **sekali** (tersimpan). 3) Kru mengetuk "Nyalakan" (selalu diwajibkan browser). 4) Lagu dimulai dari remote WO atau tombol pemutar. Kru **tidak memilih lagu**, playlist sudah diatur pemilik. | Mode **?kru=1** "Pemutar kru (1 tombol)": satu tekan clicker atau satu ketuk langsung memutar. Space/Enter = putar/jeda, PageDown/kanan = lagu berikutnya, PageUp/kiri = sebelumnya. Setelah restart cukup 1 tekan, lagu lanjut dari posisi terakhir. **Clicker presentasi**, kabel aux ke speaker, charger/UPS. Opsional: Akses Terpandu di iPad. Tanpa tekan sama sekali hanya bisa di Android lewat aplikasi pembungkus (ALAT/piringan-tv). | Tidak ada interaksi tamu. | Lagu Acara (local_57e97386), cabang lagu-acara-kru |

**Untuk semua alat:** kartu SOP 1 halaman yang dilaminasi untuk kru (nyalakan → cek 1 hal → siap), dan powerbank atau UPS mini supaya listrik putus tidak memutus acara.

### Daftar belanja (usulan; harga **perkiraan**, belum dicek toko; pemilik yang memutuskan)

| Barang | Kisaran harga | Untuk | Alasan |
|---|---|---|---|
| Clicker presentasi Bluetooth (PageDown/panah) | Rp50–150 rb | iPadBooth, Lagu Acara | Jepret / putar lagu dengan satu tekan. Remote shutter murah (AB Shutter3) **tidak** jalan di iPad/Safari. Beli 1 dulu dan uji |
| Tombol besar Bluetooth/USB (tombol arcade) | Rp100–250 rb | iPadBooth, Telepon | Satu tombol yang jelas untuk anak dan lansia |
| Gagang telepon retro USB + sakelar kait | Rp150 rb – 1 jt | Telepon (paket "Telepon + Gagang Retro") | Diangkat = rekam, ditutup = selesai; volume keras di telinga |
| Pemindai QR USB/Bluetooth | Rp250–600 rb | Buku Tamu check-in | Check-in di iPad satu pindai; tidak bergantung browser |
| Printer foto Canon Selphy (AirPrint) + kertas 4x6 | Rp2–2,5 jt (+ Rp4–5 rb/lembar) | iPadBooth | Cetakan langsung dari iPad, dengan QR kecil "unduh di rumah" |
| Printer thermal 58 mm **BLE** (terbukti: ODI ZM03 "Printer001", lewat browser Bluefy di iPad) | Rp200–400 rb | iPadBooth, Telepon (kartu suara) | Kartu kecil "bawa pulang" |
| Stand tablet/iPad yang tingginya bisa diatur, bisa dikunci | Rp300 rb – 1,5 jt / buah | Telepon, Buku Tamu, booth | Kamera booth ±120–130 cm; aman dari anak; kiosk gratis lewat Akses Terpandu |
| Stick Android TV / streamer | Rp600 rb – 1 jt | TV acara | TV langsung membuka slideshow; tanpa laptop |
| Ring light + bangku lipat | Rp150–400 rb + Rp150–300 rb | iPadBooth | Wajah lansia terang; anak dan lansia bisa duduk |
| Kabel aux ke speaker | Rp20–50 rb | Lagu Acara | Sambungan tetap, lebih andal dari Bluetooth |
| Powerbank besar / UPS mini | Rp300–600 rb | semua | Listrik venue putus tidak menghentikan alat |
| Laminating kartu SOP | Rp5–10 rb / lembar | semua | Kru awam bisa menjalankan alat tanpa bertanya |

### Pekerjaan software yang muncul dari hardware (setelah pemilik memilih barang)
1. **Telepon (chat ini):**
   - Baca sakelar kait gagang sebagai tombol (angkat = mulai, tutup = selesai), plus tombol besar.
   - Suara petunjuk direkam.
   - Uji "nenek".
2. **iPadBooth:** dukungan remote shutter/tombol besar, bingkai keluarga atau rombongan sebagai bawaan, hitung mundur besar dengan suara.
3. **Buku Tamu:** pemindai QR USB (input keyboard) di halaman check-in.
4. **Semua:** mode kiosk dan pulih setelah restart. Telepon sudah PWA. TV Digicam perlu "pasang sekali, buka sendiri".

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

**Status 10 Des:**
- **Sudah dibuat di cabang:** `booth_slideshow` dari iPadBooth (cabang `claude/booth-acara-pintu`), dan TV Digicam yang memutar foto booth/keliling. Strip tegak ditampilkan utuh, tidak dipotong.
- **Belum:** SQL booth belum dijalankan di database asli, jadi foto booth belum bisa diuji tampil di TV.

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
