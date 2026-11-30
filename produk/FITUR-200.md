# 200 Fitur Layanan Atelier Dua Kenari

Daftar ini dipegang chat utama. Setiap chat produk mengerjakan bagian layanannya **berurutan dari Dasar → Menengah → Lanjut**, mencentang yang sudah ada, dan melapor ke chat utama.

- **Tingkat:** D = Dasar (wajib sebelum dipakai klien pertama) · M = Menengah · L = Lanjut
- **Kategori:** Inti · Keamanan · Navigasi · Estetika · Admin

## A. Lintas layanan, berlaku di semua (1–25)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 1 | Satu tema per acara lewat `bersama/tema.js` (15 preset di `tema-preset.json`) | D | Estetika |
| 2 | Kredit kecil "dibuat oleh dua kenari" yang bisa dimatikan untuk paket premium | D | Estetika |
| 3 | Fitur menyala sesuai `events.config.paket` (yang tidak dibayar, tidak tampil) | D | Inti |
| 4 | Row Level Security di semua tabel; tamu hanya lewat RPC | D | Keamanan |
| 5 | Tidak ada secret key di front-end; unggah dan lihat file lewat `r2-sign` | D | Keamanan |
| 6 | Kode perangkat per acara (`event_devices`) yang bisa dicabut pemilik | D | Keamanan |
| 7 | Layar persetujuan sebelum merekam suara atau memotret tamu (UU PDP) | D | Keamanan |
| 8 | Tamu bisa minta datanya dihapus lewat link | D | Keamanan |
| 9 | Masa simpan 60–90 hari per acara, lalu arsip ke Drive dan hapus dari cloud | D | Keamanan |
| 10 | Tetap jalan offline: antrean IndexedDB + kirim ulang otomatis | D | Inti |
| 11 | Status antrean dan sinyal terlihat jelas di layar perangkat acara | D | Navigasi |
| 12 | Tombol minimal 44 px, kontras AA, bisa dipakai dengan keyboard | D | Navigasi |
| 13 | Hormati "kurangi gerakan" di semua animasi | D | Estetika |
| 14 | Tampilan kosong, memuat, gagal, dan offline di setiap layar | D | Navigasi |
| 15 | Label "CONTOH" otomatis di acara contoh | D | Inti |
| 16 | Batas kiriman per tamu/perangkat dan jebakan anti-spam | M | Keamanan |
| 17 | Mode kios: layar penuh, tidak mati (Wake Lock), keluar pakai PIN | M | Keamanan |
| 18 | PWA: bisa dipasang ke layar utama tablet, ikon "dk" | M | Navigasi |
| 19 | Dua bahasa per acara (Indonesia + daerah atau Inggris) | M | Inti |
| 20 | Log aktivitas pemilik (siapa menyembunyikan atau menghapus apa) | M | Admin |
| 21 | Dasbor satu acara: semua layanan dalam satu halaman pemilik | L | Admin |
| 22 | Pemeriksa kesehatan sebelum acara (perangkat, baterai, sinyal, kuota) | L | Admin |
| 23 | Ekspor laporan acara (jumlah tamu, foto, pesan) dalam PDF | L | Admin |
| 24 | Pencadangan otomatis mingguan ke Google Drive | L | Keamanan |
| 25 | Ornamen per motif yang bisa dipakai bersama semua layanan | L | Estetika |

## B. Undangan Digital (26–65)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 26 | Link pribadi per tamu dengan kode pendek, bukan nama di URL | D | Keamanan |
| 27 | Sampul + momen pembuka khas tiap gaya | D | Estetika |
| 28 | Hitung mundur, jadwal acara, tombol Google Maps | D | Inti |
| 29 | Simpan ke kalender (.ics) | D | Navigasi |
| 30 | RSVP hadir/tidak + jumlah orang, bisa diubah | D | Inti |
| 31 | Ucapan & doa dengan opsi sembunyikan nama | D | Inti |
| 32 | Tombol musik hidup/mati; musik baru berputar setelah layar disentuh | D | Navigasi |
| 33 | Bagikan ke WhatsApp | D | Navigasi |
| 34 | 15 gaya katalog dengan warna bisa diganti | D | Estetika |
| 35 | Ringan di HP murah: muatan awal di bawah 300 KB | D | Inti |
| 36 | Berfungsi di browser dalam Instagram dan WhatsApp | D | Navigasi |
| 37 | Galeri foto pasangan dengan lazy-load | M | Estetika |
| 38 | Cerita cinta (timeline) opsional | M | Estetika |
| 39 | Amplop digital dengan tombol salin, hanya kalau klien minta | M | Inti |
| 40 | QR check-in per tamu (untuk tablet di lokasi) | M | Inti |
| 41 | Menu lompat ke bagian (Acara, RSVP, Ucapan, Lokasi) | M | Navigasi |
| 42 | Pengingat H-1 lewat WhatsApp (pesan siap kirim untuk pemilik) | M | Admin |
| 43 | Impor daftar tamu dari CSV/Excel, buat link massal | M | Admin |
| 44 | Grup tamu (keluarga, kantor, VIP) dengan jadwal berbeda | M | Inti |
| 45 | Batas jumlah orang per undangan | M | Inti |
| 46 | Pratinjau link (og:image) bergambar sampul acara | M | Estetika |
| 47 | Moderasi ucapan: sembunyikan cepat | M | Keamanan |
| 48 | Livestream link (YouTube/IG Live) saat acara | M | Inti |
| 49 | Dress code dan panduan warna untuk tamu | M | Estetika |
| 50 | Protokol/aturan acara (misalnya tanpa anak, tanpa bunga papan) | M | Inti |
| 51 | Ayat/kutipan sesuai agama atau budaya, bisa dipilih | M | Estetika |
| 52 | Peta parkir dan petunjuk arah tambahan | M | Navigasi |
| 53 | Halaman admin: buat acara tanpa coding | L | Admin |
| 54 | Gaya Eksklusif dari referensi klien (terinspirasi, bukan salinan) | L | Estetika |
| 55 | Avatar pixel tamu di gaya Pixel | L | Estetika |
| 56 | Mini-game di gaya Pixel (misalnya kumpulkan hati) | L | Estetika |
| 57 | Pilihan menu makanan di RSVP | L | Inti |
| 58 | Kapsul waktu dari halaman undangan | L | Inti |
| 59 | Statistik RSVP untuk pemilik (hadir, tidak, belum jawab) | L | Admin |
| 60 | Kirim ulang link ke tamu yang belum menjawab | L | Admin |
| 61 | Link undangan kedaluwarsa otomatis setelah masa simpan | L | Keamanan |
| 62 | Kunci undangan dengan PIN untuk acara privat | L | Keamanan |
| 63 | Mode cetak: QR undangan untuk kartu fisik | L | Inti |
| 64 | Musik unggahan pemilik dengan potong otomatis ke bagian reff | L | Estetika |
| 65 | Uji A/B sampul (dua versi) untuk klien yang ragu | L | Admin |

## C. Telepon Pesan Suara (66–92)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 66 | Angkat gagang → nada sambung → sapaan pengantin → "tuut" → rekam | D | Inti |
| 67 | Batas durasi (bawaan 60 detik) dengan hitung mundur | D | Inti |
| 68 | Gelombang suara langsung saat merekam | D | Estetika |
| 69 | Tombol Selesai yang besar dan jelas | D | Navigasi |
| 70 | Simpan dulu di tablet, unggah otomatis saat ada sinyal | D | Inti |
| 71 | QR dengar ulang untuk tamu (hanya pesannya sendiri) | D | Keamanan |
| 72 | Format webm/opus dan cadangan mp4 untuk iPad | D | Inti |
| 73 | Layar persetujuan sebelum merekam | D | Keamanan |
| 74 | Uji mikrofon dan gagang sebelum acara | M | Admin |
| 75 | Isi nama tamu dari QR undangan | M | Inti |
| 76 | Tamu bisa merekam ulang sebelum mengirim | M | Navigasi |
| 77 | Tamu bisa menghapus pesannya sendiri lewat QR | M | Keamanan |
| 78 | Kartu gelombang suara yang bisa dibagikan | M | Estetika |
| 79 | Sapaan berbeda per jam (pagi/siang/malam) | M | Estetika |
| 80 | Kotak surat suara untuk pengantin (putar semua) | M | Inti |
| 81 | Penghilang bising dan penyetara volume otomatis | M | Inti |
| 82 | Indikator baterai dan penyimpanan tablet | M | Admin |
| 83 | Gagang retro lewat jack 3,5 mm atau USB-C | M | Inti |
| 84 | Mode beberapa telepon dalam satu acara | L | Inti |
| 85 | Transkrip otomatis pesan suara (opsional) | L | Inti |
| 86 | Film pesan suara: gelombang + nama + foto | L | Estetika |
| 87 | Pesan untuk orang tua mempelai (kotak terpisah) | L | Inti |
| 88 | Tombol bantuan untuk tamu lansia (panduan suara) | L | Navigasi |
| 89 | Pesan suara bisa ikut masuk buku tamu PDF lewat QR | L | Inti |
| 90 | Deteksi rekaman kosong atau sunyi, lalu minta ulang | L | Inti |
| 91 | Desain fisik meja/kotak telepon per motif | L | Estetika |
| 92 | Jejak audit: kapan pesan dibuat, didengar, dihapus | L | Admin |

## D. iPadBooth (93–125)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 93 | Mode Keliling: kru mendatangi tamu, satu ketukan mulai | D | Inti |
| 94 | Mode Stand: booth tetap dengan latar | D | Inti |
| 95 | Bingkai mengikuti tema acara | D | Estetika |
| 96 | Hitung mundur besar sebelum foto | D | Navigasi |
| 97 | QR hasil foto untuk tamu | D | Inti |
| 98 | Antrean offline + unggah R2 | D | Inti |
| 99 | Kamera depan/belakang | D | Inti |
| 100 | Papan atau layar persetujuan foto | D | Keamanan |
| 101 | 9 gaya cetak (strip, kolase, struk, poster, tiket, dll.) | D | Estetika |
| 102 | Video gerak berbingkai (boomerang/GIF) | M | Estetika |
| 103 | Bingkai unggahan pemilik (PNG transparan) tanpa coding | M | Admin |
| 104 | Bisa dipakai satu tangan untuk kru keliling | M | Navigasi |
| 105 | Pratinjau dan ulang foto sebelum disimpan | M | Navigasi |
| 106 | Galeri acara + sembunyikan foto | M | Keamanan |
| 107 | Slideshow foto booth di TV | M | Inti |
| 108 | Tamu minta hapus foto lewat link hasil | M | Keamanan |
| 109 | Mode cahaya redup (bantuan ring light, pencahayaan otomatis) | M | Estetika |
| 110 | Penghitung jam sewa (paket per jam) | M | Admin |
| 111 | Beberapa tablet dalam satu acara, semua masuk satu album | M | Inti |
| 112 | Stiker/props digital per motif | M | Estetika |
| 113 | Cetak di tempat (printer foto) | L | Inti |
| 114 | Kirim hasil ke WhatsApp tamu (dengan izin) | L | Inti |
| 115 | Filter kulit lembut yang natural (opsional) | L | Estetika |
| 116 | Ganti latar (green screen virtual) | L | Estetika |
| 117 | Mode grup otomatis: lensa lebar + penanda posisi | L | Navigasi |
| 118 | Tag nama tamu dari QR undangan | L | Inti |
| 119 | Penanda waktu momen penting (lempar bunga, potong kue) | L | Inti |
| 120 | Watermark kecil "dk" yang bisa dimatikan untuk paket premium | L | Estetika |
| 121 | Statistik booth (jumlah foto, video, tamu) | L | Admin |
| 122 | Kompresi pintar supaya hemat kuota | L | Inti |
| 123 | Pengingat baterai kru + powerbank | L | Admin |
| 124 | Mode tamu VIP (bingkai khusus) | L | Estetika |
| 125 | Kolase akhir otomatis untuk poster kenangan | L | Estetika |

## E. QR Digicam (126–152)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 126 | Kamera web tanpa instal aplikasi, depan/belakang | D | Inti |
| 127 | Efek digicam + cap tanggal oranye | D | Estetika |
| 128 | Jatah jepretan seperti rol film (bawaan 24) | D | Inti |
| 129 | QR meja memakai kode perangkat acara | D | Keamanan |
| 130 | Simpan dulu di HP, unggah saat ada sinyal | D | Inti |
| 131 | Kompres ke ±1600 px supaya hemat kuota tamu | D | Inti |
| 132 | Layar persetujuan + link minta hapus | D | Keamanan |
| 133 | Petunjuk "Buka di Chrome/Safari" kalau kamera diblokir di in-app browser | D | Navigasi |
| 134 | Album pribadi tamu | M | Inti |
| 135 | Album acara untuk pengantin | M | Inti |
| 136 | Slideshow TV otomatis (paket album-tv) | M | Inti |
| 137 | Moderasi: sembunyikan atau setujui dulu sebelum tampil | M | Keamanan |
| 138 | Flash layar untuk selfie | M | Estetika |
| 139 | Beberapa pilihan film (hangat, hitam-putih, pudar) | M | Estetika |
| 140 | Bingkai acara opsional | M | Estetika |
| 141 | Mode "foto misi": tantangan tema (misalnya foto dengan mempelai) | M | Estetika |
| 142 | Foto terungkap setelah acara (efek cuci film) | L | Estetika |
| 143 | Tamu bisa mengunduh semua fotonya (ZIP) | L | Inti |
| 144 | Like/hati di foto album | L | Estetika |
| 145 | Video pendek gaya camcorder jadul | L | Estetika |
| 146 | Penanda lokasi meja (meja 1, meja 2) | L | Admin |
| 147 | Peringkat foto terfavorit untuk serah terima | L | Admin |
| 148 | Deteksi foto gelap/buram, lalu sarankan ulang | L | Inti |
| 149 | Batas foto per acara untuk mencegah penyalahgunaan | L | Keamanan |
| 150 | Halaman TV tetap lancar 5 jam tanpa memori penuh | L | Inti |
| 151 | Hitungan foto langsung di TV ("312 kenangan hari ini") | L | Estetika |
| 152 | Ekspor album ke Drive otomatis | L | Admin |

## F. Buku Tamu Digital (153–180)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 153 | Formulir ucapan di HP lewat QR (maks. 280 karakter) | D | Inti |
| 154 | Antrean offline ucapan (IndexedDB) | D | Inti |
| 155 | Halaman TV layar penuh, ambil ucapan baru otomatis | D | Inti |
| 156 | Mode Kenari Beterbangan | D | Estetika |
| 157 | Moderasi cepat: sembunyikan ucapan | D | Keamanan |
| 158 | Jebakan anti-spam + batas kiriman | D | Keamanan |
| 159 | Teks terbaca dari jarak 3 meter | D | Navigasi |
| 160 | Mode Lampion Terbang | M | Estetika |
| 161 | Mode Pohon Tumbuh + poster nama tamu | M | Estetika |
| 162 | Ucapan dari undangan ikut muncul di TV | M | Inti |
| 163 | Ekspor flipbook web + PDF siap cetak | M | Inti |
| 164 | Persetujuan dulu sebelum tampil (opsional) | M | Keamanan |
| 165 | Filter kata kasar otomatis | M | Keamanan |
| 166 | Polaroid + tanda tangan jari di tablet | M | Estetika |
| 167 | Tablet meja tamu (mode kios) | M | Inti |
| 168 | Kapsul waktu untuk ulang tahun pernikahan pertama | L | Inti |
| 169 | Check-in tamu dengan avatar pixel dari QR undangan | L | Estetika |
| 170 | Ucapan suara dari telepon tampil sebagai QR di buku | L | Inti |
| 171 | Mode TV khusus motif (wayang, perahu pinisi, dll.) | L | Estetika |
| 172 | Penghitung tamu hadir di TV | L | Estetika |
| 173 | Sorotan ucapan pilihan pengantin | L | Estetika |
| 174 | Ucapan multi-bahasa dengan terjemahan otomatis (opsional) | L | Inti |
| 175 | Buku tamu cetak (hardcover) dari PDF | L | Inti |
| 176 | Ucapan berupa gambar tangan atau stiker | L | Estetika |
| 177 | Musik latar TV sesuai tema | L | Estetika |
| 178 | Halaman TV hemat daya untuk laptop lama | L | Inti |
| 179 | Panduan pasang TV untuk kru | L | Admin |
| 180 | Arsip ucapan per tahun (anniversary) | L | Inti |

## G. Serah Terima Kenangan (181–200)

| No | Fitur | Tingkat | Kategori |
|---|---|---|---|
| 181 | Halaman serah terima dengan link rahasia + PIN | D | Keamanan |
| 182 | Hanya layanan yang dibeli yang tampil | D | Inti |
| 183 | Buku tamu PDF + flipbook | D | Inti |
| 184 | Album foto ZIP (booth + digicam) | D | Inti |
| 185 | Kotak surat suara | D | Inti |
| 186 | Arsip ke Google Drive klien | D | Admin |
| 187 | Hapus dari R2 hanya setelah semua file terbukti ada di Drive | D | Keamanan |
| 188 | Film ucapan otomatis (ffmpeg) dengan judul bertema | M | Estetika |
| 189 | Poster kenangan siap cetak | M | Estetika |
| 190 | Pengingat masa simpan untuk pemilik | M | Admin |
| 191 | Kartu terima kasih digital untuk dikirim ke tamu | M | Inti |
| 192 | Skrip aman diulang (tidak dobel file) | M | Inti |
| 193 | Halaman indah di HP (dibuka pengantin di HP) | M | Estetika |
| 194 | Unduh per bagian (foto saja, suara saja) | M | Navigasi |
| 195 | Statistik kenangan (jumlah ucapan, foto, pesan) | L | Estetika |
| 196 | Pengingat anniversary: buka lagi kenangan tiap tahun | L | Inti |
| 197 | Bagikan sebagian album ke keluarga dengan link terpisah | L | Keamanan |
| 198 | Video highlight 60 detik untuk Instagram pengantin | L | Estetika |
| 199 | Album cetak (photobook) dari pilihan terbaik | L | Inti |
| 200 | Permintaan ulasan dan izin pakai contoh (untuk promosi Dua Kenari) | L | Admin |
