# 200 fitur tahap 2: yang belum ada di ekosistem Atelier Dua Kenari

Daftar dari chat utama, 30 Nov 2026. Tujuan pemilik: **naikkan kualitas produk dulu, baru promosi.**

Semua fitur di bawah **belum terpasang**. Fitur yang sudah ada (daftar `FITUR-200.md` tahap 1, dasbor pemilik + Pantau, paket The Welcome Table, foto penelepon) tidak diulang. Meja penerima tamu dan dokumentasi hadiah juga tidak masuk daftar karena sedang dikerjakan chat Buku Tamu.

- **Tingkat:** D = Dasar · M = Menengah · L = Lanjut
- **Untuk:** P = Pemilik · K = Kru · C = Klien (pengantin) · T = Tamu

## Status

- **Selesai 30 Nov 2026 (dasbor v2, commit a7eec57 + 5c349ef):** A1, A2, A3, A4, A5, A6, A7, A8, A11, A12, A18, A19, A21, A22 (acara uji diarsipkan, tidak dihapus), A24, A27, A28, dan H193 sebagian (tombol keluar dari semua perangkat). Sudah diuji di layar HP 375 px dengan data tiruan; belum dengan akun asli.
- **Selesai 30 Nov 2026 (tab Isi undangan, 51819a8):** B31, B32, B33, B35, B36, B37, B38, B39, B40, dan B34 sebagian (unggah lagu, belum potong bagian lagu). Foto dan lagu disimpan di Supabase Storage publik `undangan/<slug>/`.
- **Selesai 30 Nov 2026 (tab Tamu, 5ab9139):** C56, C57, C58, C59, C61, C63, dan C60 sebagian (tanda "sudah dikirim"; "sudah dibuka" belum). Juga: balasan ucapan dan konfirmasi kirim hadiah di Pantau.

## Urutan yang disarankan (kualitas dulu)

1. **Dasbor mudah dinavigasi** (A1–A8, A18–A24): menu tetap, beranda "hari ini", cari dan saring acara, login tidak keluar sendiri.
2. **Isi undangan bisa diatur dari dasbor** (B31–B40): tanpa mengedit file, semua dari HP.
3. **Daftar tamu dan kirim undangan** (C56–C63): inti pekerjaan klien.
4. **Alat uji untuk pemilik** (A21–A22, H181–H184): coba semua produk tanpa mengotori data asli.
5. **Hari acara dan kru** (D81–D87): supaya acara pertama berjalan mulus.
6. Bisnis (E), portal klien (F), lalu siap promosi (I).

## A. Dasbor pemilik: navigasi dan kemudahan

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 1 | Menu tetap di bawah layar HP: Beranda, Acara, Klien, Jadwal, Lainnya | D | P |
| 2 | Beranda "hari ini": acara hari ini dan 7 hari ke depan, plus hal yang perlu ditindaklanjuti | D | P |
| 3 | Cari acara dari nama pengantin, tanggal, atau alamat link | D | P |
| 4 | Saring acara (draf, live, selesai, arsip) dan urutkan berdasarkan tanggal acara | D | P |
| 5 | Kartu acara menampilkan hitung mundur ("H-12") dan status pembayaran | D | P |
| 6 | Penunjuk posisi (Acara › Sekar & Wisnu › Pantau) dan tombol kembali yang selalu di tempat sama | D | P |
| 7 | Login tetap tersimpan (perpanjang sesi otomatis), tidak keluar sendiri setiap 1 jam | D | P |
| 8 | Dasbor bisa dipasang di layar utama HP seperti aplikasi, dengan ikon "dk" | D | P |
| 9 | Mode gelap dasbor untuk dipakai di gedung acara yang redup | M | P |
| 10 | Lonceng notifikasi: RSVP baru, tamu minta hapus foto, unggahan gagal | M | P |
| 11 | Tombol "Bagikan semua link" per acara: satu pesan WA berisi semua link layanan | D | P |
| 12 | QR besar untuk setiap link, siap dicetak untuk meja, langsung dari dasbor | D | P |
| 13 | Satu baris status per layanan di setiap acara: siap, belum diatur, atau ada masalah | M | P |
| 14 | Pengaturan acara bertahap (data → tema → paket → tamu → kode) untuk acara baru | M | P |
| 15 | Pratinjau undangan di bingkai HP langsung saat tema diubah | M | P |
| 16 | Simpan otomatis saat mengetik di formulir acara | M | P |
| 17 | Riwayat perubahan acara dan tombol batalkan perubahan terakhir | L | P |
| 18 | Duplikat acara: salin tema, paket, dan pengaturan dari acara lain | D | P |
| 19 | Hapus acara dengan konfirmasi, dan arsipkan acara yang sudah lewat | D | P |
| 20 | Bantuan singkat "apa ini?" di setiap layar dasbor | D | P |
| 21 | Tombol "Uji coba sekarang": buat acara tes + kode perangkat + semua link dalam satu ketukan | D | P |
| 22 | Tombol "Bersihkan data uji" untuk acara contoh | D | P |
| 23 | Pantau: sembunyikan atau tampilkan foto, ucapan, dan suara langsung dari dasbor | M | P |
| 24 | Pantau: foto dan video dibuka layar penuh, bisa digeser kiri-kanan | D | P |
| 25 | Pantau: unduh semua foto dan suara satu acara sekaligus (ZIP) | M | P |
| 26 | Pantau: gambar kecil (thumbnail) supaya cepat di sinyal lemah | M | P |
| 27 | Pantau: saring per layanan (booth, digicam, polaroid, suara) dan per jam | D | P |
| 28 | Pantau: tanda "baru" untuk kiriman sejak terakhir dibuka | D | P |
| 29 | Pengaturan umum: WA bisnis, masa simpan bawaan, kredit bawaan | D | P |
| 30 | Semua istilah teknis di dasbor diganti kata sehari-hari (slug, RLS, r2, dan sejenisnya) | D | P |

## B. Isi undangan diatur dari dasbor

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 31 | Editor jadwal acara (akad, resepsi, ngunduh mantu): tambah, ubah, urutkan | D | P |
| 32 | Unggah foto pasangan dan galeri dari dasbor, otomatis dikecilkan | D | P |
| 33 | Editor nama lengkap, gelar, dan nama orang tua kedua mempelai | D | P |
| 34 | Unggah musik dan pilih bagian lagu yang diputar | M | P |
| 35 | Editor kutipan atau ayat, dengan pilihan siap pakai per agama | D | P |
| 36 | Editor cerita cinta (timeline) | D | P |
| 37 | Editor amplop digital (rekening, e-wallet), tampil hanya kalau diaktifkan | D | P |
| 38 | Editor dress code dan contoh warna | D | P |
| 39 | Editor aturan acara dan petunjuk parkir | D | P |
| 40 | Editor siaran langsung (link YouTube atau IG Live) | D | P |
| 41 | Unggah gambar adegan AI per gaya (latar, depan, pintu, dan lainnya) dengan pratinjau | M | P |
| 42 | Pilih huruf judul dari daftar yang cocok untuk gaya itu | M | P |
| 43 | Simpan desain sebagai template untuk klien berikutnya | M | P |
| 44 | Mode "Save the Date": versi singkat sebelum undangan lengkap | M | P, T |
| 45 | Mode "Terima kasih" setelah acara: undangan berubah jadi halaman terima kasih + sorotan foto | M | T |
| 46 | Undangan dua bahasa (Indonesia + Inggris/daerah) dengan tombol ganti | M | T |
| 47 | Kunci undangan dengan PIN untuk acara privat | M | P |
| 48 | Jadwal tayang: undangan baru bisa dibuka mulai tanggal tertentu | M | P |
| 49 | Link pendek yang mudah diketik untuk tamu tua | L | P |
| 50 | Kartu undangan versi gambar (PNG/PDF) untuk tamu yang tidak memakai HP pintar | M | P |
| 51 | Versi cetak dengan QR personal per tamu | M | P |
| 52 | Pratinjau link WhatsApp per acara memakai foto pasangan | L | P |
| 53 | Pemeriksa sebelum terbit: nama kosong, tanggal lewat, peta kosong, foto belum ada | D | P |
| 54 | Sampul menampilkan jumlah kursi tamu ("untuk 2 orang") | D | T |
| 55 | Pengingat acara H-1 dan hari H dalam bentuk pesan WA siap kirim | M | P |

## C. Tamu dan hadiah

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 56 | Daftar tamu di dasbor: tambah, ubah, hapus, grup, dan batas orang | D | P |
| 57 | Impor daftar tamu dari Excel/CSV atau kontak HP | D | P |
| 58 | Buat link personal untuk semua tamu sekaligus | D | P |
| 59 | Kirim undangan lewat WA satu per satu dengan pesan personal siap kirim | D | P |
| 60 | Tanda "sudah dikirim" dan "sudah dibuka" untuk setiap tamu | M | P |
| 61 | Rekap RSVP: hadir, tidak hadir, belum menjawab, dan total kursi | D | P |
| 62 | Kirim ulang ke tamu yang belum menjawab RSVP | M | P |
| 63 | Ekspor daftar tamu + RSVP ke Excel | D | P |
| 64 | Nomor meja atau kursi per tamu, tampil di undangan dan saat check-in | M | P, T |
| 65 | Denah meja sederhana: geser nama tamu ke meja | L | P |
| 66 | Cocokkan hadiah yang tercatat dengan transfer amplop digital | L | P, C |
| 67 | Total hadiah per jenis (amplop, kado, transfer) untuk pengantin | M | C |
| 68 | Label nomor kado dicetak di meja supaya kado tidak tertukar | M | K |
| 69 | Tanda "kado sudah diterima pengantin" saat serah terima kado fisik | M | C |
| 70 | Daftar ucapan terima kasih per tamu, siap dikirim lewat WA | M | C |
| 71 | Grafik kedatangan tamu per jam | L | P |
| 72 | Notifikasi ke kru saat tamu VIP check-in | L | K |
| 73 | Saat QR tamu dipindai, tampil juga foto booth tamu itu | L | T |
| 74 | Halaman tamu acara (satu QR di meja): undangan, tulis ucapan, digicam, lihat foto | M | T |
| 75 | Tamu mengunduh semua fotonya dari semua layanan lewat satu link | L | T |
| 76 | Pengingat "isi buku tamu" muncul di undangan pada hari H | M | T |
| 77 | Pilihan menu dan alergi makanan di RSVP | M | T |
| 78 | Kuota undangan per pihak (keluarga pria, keluarga wanita) dengan rekap | M | P |
| 79 | Tanda pihak tamu (pria, wanita, kantor) di semua laporan | D | P |
| 80 | Tamu bisa memperbaiki ucapannya dalam 5 menit setelah dikirim | D | T |

## D. Hari acara dan kru

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 81 | Akun kru terpisah dari akun pemilik, dengan izin terbatas | M | P, K |
| 82 | Daftar tugas kru per acara: pasang, uji, jalan, bongkar | D | K |
| 83 | Rundown acara (jam akad, resepsi, sesi foto) di HP kru, lengkap dengan pengingat | M | K |
| 84 | Ruang kendali hari H: semua perangkat, sinyal, baterai, dan antrean unggah dalam satu layar | L | P, K |
| 85 | Perangkat melapor ke server tiap menit, dan dasbor menandai perangkat yang mati | M | P |
| 86 | Peringatan kalau antrean unggah macet lebih dari 10 menit | M | K |
| 87 | Uji semua perangkat sebelum acara dalam satu ketukan (kamera, mikrofon, internet, unggah) | M | K |
| 88 | Daftar barang bawaan (iPad, charger, tripod, ring light, printer, kabel) | D | K |
| 89 | Inventaris alat: iPad, HP, printer, dan TV mana dipakai di acara mana | M | P |
| 90 | Jadwal alat dan kru supaya tidak bentrok antar acara | M | P |
| 91 | Catatan kejadian di acara (masalah, permintaan klien) | D | K |
| 92 | Foto hasil pemasangan untuk kontrol mutu dan portofolio | D | K |
| 93 | Layar TV gabungan: foto booth, digicam, dan ucapan dalam satu tayangan | M | T |
| 94 | Pengumuman ke layar TV dari HP kru ("Sesi foto keluarga dimulai") | M | K |
| 95 | Pesan WA ke kru saat baterai perangkat di bawah 20% | M | K |
| 96 | Waktu terakhir setiap perangkat aktif | M | P |
| 97 | Tablet kembali otomatis ke layar acara kalau restart di tengah acara | M | K |
| 98 | Konfirmasi "semua sudah terkirim" sebelum alat dibongkar | D | K |
| 99 | Laporan acara otomatis setelah selesai (tamu, foto, suara, masalah) | M | P |
| 100 | Catatan evaluasi internal setelah acara | L | P |
| 101 | Panduan pemasangan bergambar per layanan | D | K |
| 102 | Langkah darurat kalau internet mati, plus kontak darurat | D | K |
| 103 | Petunjuk memakai HP kru sebagai hotspot cadangan | D | K |
| 104 | Kesalahan di perangkat tercatat otomatis ke server supaya bisa diperbaiki | M | P |
| 105 | Penghitung booth keliling: berapa tamu sudah difoto per jam | L | K |

## E. Bisnis: calon klien, penawaran, pembayaran

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 106 | Kotak masuk calon klien dari website dan WA (nama, tanggal, layanan yang diminati) | D | P |
| 107 | Cek tanggal kosong sebelum menjawab calon klien | D | P |
| 108 | Kalkulator harga: paket + tambahan + jam = total | D | P |
| 109 | Penawaran harga PDF berlogo Dua Kenari, siap kirim lewat WA | D | P |
| 110 | Status pesanan: calon, DP, lunas, selesai, batal | D | P |
| 111 | Pembayaran QRIS: klien unggah bukti, pemilik menyetujui | D | P, C |
| 112 | Pengingat pelunasan H-14 | M | P |
| 113 | Invoice dan kuitansi PDF bernomor | D | P |
| 114 | Syarat & ketentuan layanan yang disetujui klien, lengkap dengan waktunya | D | P, C |
| 115 | Kontrak sederhana dengan tanda tangan digital klien | M | C |
| 116 | Kebijakan ganti jadwal dan pembatalan yang tertulis | D | P |
| 117 | Daftar harga diubah dari dasbor, tanpa coding | M | P |
| 118 | Diskon dan kode promo (untuk masa promosi nanti) | L | P |
| 119 | Catatan biaya per acara (transport, cetak, kru) | M | P |
| 120 | Laba per acara dan per bulan | M | P |
| 121 | Laporan bulanan: jumlah acara, pendapatan, layanan terlaris | M | P |
| 122 | Data klien: kontak, acara, riwayat (klien yang kembali lagi) | D | P |
| 123 | Catatan permintaan khusus klien per acara | D | P |
| 124 | Pengingat tindak lanjut calon klien yang belum menjawab | M | P |
| 125 | Ulasan dari halaman serah terima terkumpul di satu daftar di dasbor | M | P |
| 126 | Program rekomendasi: klien lama merekomendasikan, mendapat potongan | L | P |
| 127 | Paket untuk acara selain pernikahan: ulang tahun, aqiqah, khitanan, wisuda, korporat | M | P |
| 128 | Kalender bisnis: acara, survei lokasi, rapat klien | D | P |
| 129 | Sinkronisasi ke Google Calendar | L | P |
| 130 | Ekspor pembukuan untuk akuntan | L | P |
| 131 | Bundling dengan Toko Teh Tjap Dua Koi (suvenir teh untuk tamu) | L | P |
| 132 | Berkas referensi klien per acara: foto contoh, palet, moodboard | M | P, C |
| 133 | Pengingat ulang tahun pernikahan klien (tawarkan layanan anniversary) | L | P |
| 134 | Catatan komunikasi per klien | M | P |
| 135 | Target bulanan dan pencapaiannya di beranda dasbor | L | P |

## F. Portal klien (pengantin)

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 136 | Pengantin masuk dengan kode/PIN, tanpa perlu membuat akun | D | C |
| 137 | Pengantin mengisi data undangan sendiri (nama, jadwal, foto), lalu pemilik menyetujui | M | C |
| 138 | Pengantin mengelola daftar tamu sendiri | M | C |
| 139 | Pengantin melihat RSVP dan ucapan secara langsung | D | C |
| 140 | Pengantin memilih gaya dan warna dari pilihan yang dibeli | M | C |
| 141 | Revisi undangan: pengantin memberi komentar, pemilik menyetujui | M | C, P |
| 142 | Status pengerjaan: data diterima, desain, revisi, siap | D | C |
| 143 | Daftar periksa pengantin sebelum hari H (foto, musik, daftar tamu) | D | C |
| 144 | Bayar dan unggah bukti transfer dari portal | D | C |
| 145 | Unduh invoice dan kontrak dari portal | D | C |
| 146 | Kolom komentar per acara antara pengantin dan pemilik | L | C, P |
| 147 | Pengantin memberi akses lihat-saja ke keluarga | M | C |
| 148 | Satu halaman untuk semua kode pengantin (moderasi buku tamu, digicam, kotak suara) | D | C |
| 149 | Ringkasan RSVP harian untuk pengantin lewat WA | L | C |
| 150 | Pengantin menyetujui undangan sebelum dikirim ke tamu | D | C |
| 151 | Pratinjau semua layanan dengan tema acara sebelum hari H | M | C |
| 152 | Formulir preferensi: lagu, warna, ayat | D | C |
| 153 | Pengingat tenggat untuk pengantin (data masuk paling lambat H-30) | M | C |
| 154 | Portal dua bahasa untuk klien dari luar negeri | L | C |
| 155 | Tombol hubungi Dua Kenari (WA) di setiap halaman portal | D | C |

## G. Peningkatan per layanan

| No | Fitur | Layanan | Tingkat | Untuk |
|---|---|---|---|---|
| 156 | Video pendek prewedding di galeri | Undangan | M | T |
| 157 | Peta dengan rute dan perkiraan waktu dari lokasi tamu | Undangan | L | T |
| 158 | Tombol "Tambah ke Google Calendar" selain file kalender | Undangan | D | T |
| 159 | Cepat di sinyal 3G: gambar muncul bertahap, ada warna pengganti sambil memuat | Undangan | M | T |
| 160 | Pengantin merekam sapaan telepon langsung dari portal | Telepon | M | C |
| 161 | Pengantin menandai pesan suara favorit untuk film atau album | Telepon | M | C |
| 162 | Sapaan berbeda untuk tamu VIP atau keluarga (dikenali dari QR undangan) | Telepon | L | T |
| 163 | Pemilik mengunggah bingkai PNG dari dasbor (fitur 103 yang menunggu) | Booth | D | P |
| 164 | Bingkai bergambar per gaya (15 gaya), dibuat dengan AI | Booth | M | P |
| 165 | Nomor antrean tamu di layar booth stand | Booth | M | T |
| 166 | Cetak dua lembar sekaligus: untuk tamu dan untuk album pengantin | Booth | M | T |
| 167 | Jumlah jepretan diatur dari dasbor (24, 36, atau tak terbatas) | Digicam | D | P |
| 168 | Bingkai digicam mengikuti gaya undangan sepenuhnya, bukan hanya motif | Digicam | M | T |
| 169 | Misi berhadiah: tamu dengan foto misi terbaik mendapat hadiah kecil | Digicam | L | T |
| 170 | Layar TV sesekali memutar pesan suara pilihan | Buku tamu | M | T |
| 171 | Mode TV untuk gaya adat baru (Bali, Minang, dan lainnya) | Buku tamu | M | T |
| 172 | Pesan buku tamu cetak hardcover lewat mitra cetak, dari dasbor | Buku tamu | L | C |
| 173 | Serah terima bertahap: H+1 sorotan, H+7 lengkap | Serah terima | M | C |
| 174 | Pengantin diberi tahu sebelum data dihapus dari cloud | Serah terima | M | C |
| 175 | Serah terima dalam flashdisk: semua file + halaman yang bisa dibuka tanpa internet | Serah terima | M | C |
| 176 | Gaya adat baru: Sunda, Betawi, Bali, Minang, Batak, Aceh, Palembang, Toraja, Dayak | Semua | M | P |
| 177 | "Mode acara": semua perangkat terkunci ke acara hari itu | Semua | M | K |
| 178 | Kredit "dibuat oleh dua kenari" menautkan ke website dan mencatat dari mana tamu datang | Semua | L | P |
| 179 | Foto pasangan diunggah sekali, lalu dipakai semua layanan | Semua | M | P |
| 180 | Nama tamu dari check-in otomatis terisi di telepon, booth, dan digicam | Semua | L | T |

## H. Kualitas, keamanan, dan keandalan

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 181 | Project Supabase khusus uji (staging), supaya tes tidak mengotori data asli | D | P |
| 182 | Tes otomatis setiap ada perubahan (GitHub Actions): SQL, r2-sign, halaman utama | M | P |
| 183 | Uji di HP sungguhan sebelum rilis (Android murah + iPhone) dengan daftar periksa | D | P |
| 184 | Pemeriksaan tampilan otomatis untuk 15 gaya di 3 ukuran layar | M | P |
| 185 | Catatan rilis ("apa yang baru") di dasbor | D | P |
| 186 | Cadangan database mingguan otomatis | M | P |
| 187 | Cadangan file R2 ke Google Drive pemilik setiap acara selesai | M | P |
| 188 | Masa simpan otomatis: data disembunyikan lalu dihapus sesuai jadwal per acara | M | P |
| 189 | Pusat permintaan hapus data tamu dari semua layanan, di dasbor | D | P |
| 190 | Kebijakan Privasi dan Syarat Layanan (UU PDP) di website dan di setiap layar izin | D | P, T |
| 191 | Catatan persetujuan tamu: kapan, dan untuk apa | M | P |
| 192 | Verifikasi dua langkah (kode dari aplikasi) untuk akun pemilik | M | P |
| 193 | Keluar dari semua perangkat dan daftar perangkat yang sedang login | L | P |
| 194 | Pemantauan error dan situs (peringatan kalau situs atau fungsi mati) | M | P |
| 195 | Domain sendiri (misalnya atelierduakenari.id) + email bisnis untuk login dan notifikasi | D | P |

## I. Siap promosi (setelah kualitas tercapai)

| No | Fitur | Tingkat | Untuk |
|---|---|---|---|
| 196 | Halaman portofolio otomatis dari acara yang sudah memberi izin | M | P |
| 197 | Demo interaktif untuk calon klien: coba semua layanan dalam 2 menit | M | P |
| 198 | Formulir pemesanan di website yang langsung masuk ke kotak masuk dasbor | D | P |
| 199 | Halaman harga dan paket di website, otomatis dari daftar harga di dasbor | M | P |
| 200 | Pencatatan sumber klien (IG, WA, rekomendasi) untuk mengukur promosi | L | P |

## Siapa mengerjakan

- **Chat utama:** A, B, C56–C63, D81–D90, E, F, H, I (dasbor, portal, bisnis, keamanan).
- **Chat produk:** G sesuai layanan masing-masing. Untuk C64–C80 dan D91–D105, chat utama yang membagi tugasnya.
