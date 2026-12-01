# Rencana tema undangan (perintah pemilik, 1 Des 2026)

Pemilik: minimal 15 tema, masing-masing unik. Ada yang interaktif, yang seni, yang adat, yang pahlawan super, dan yang untuk acara selain pernikahan. Semua punya pemutar musik yang bisa diatur klien. Standar: `brand/STANDAR-DESAIN.md`. Acuan mutu: gaya Jawa (lukisan asli, pintu gunungan, sampul poster).

Tiap tema wajib punya **satu gagasan**, **satu pembuka yang hanya dimiliki tema itu**, dan **bahan gambar yang sah** (karya antik domain publik/CC0, foto klien, atau gambar yang dibuat khusus). Dua tema tidak boleh memakai pembuka atau susunan sampul yang sama.

## Daftar tema

| No | Tema | Jenis | Gagasan | Pembuka khas | Bahan gambar | Status |
|---|---|---|---|---|---|---|
| 1 | Jawa | adat | Gunungan adalah Mahameru | Gunungan wayang terbelah | Cetakan 1869, buku wayang 1923 | **acuan, hampir selesai** |
| 2 | Jawa Keraton | adat | Pusaka keraton | Tirai beludru dan lampu gantung | Foto keraton karya Cephas (CC0) | perlu lukisan |
| 3 | Bugis-Makassar | adat | Berlayar bersama | Layar pinisi terkembang | Cetakan kapal dan pesisir Sulawesi abad ke-19 | perlu lukisan |
| 4 | Banjar | adat | Pasar terapung, sungai kehidupan | Jukung membelah air | Cetakan Sungai Barito/Martapura abad ke-19 | perlu lukisan |
| 5 | Kutai & Dayak | adat | Mahakam dan hutan | Daun hutan tersibak | Cetakan Mahakam (Bock, 1881) | perlu lukisan |
| 6 | Peranakan | adat | Rumah ubin dan pintu kayu | Pintu berdaun dua terbuka | Ubin dan porselen antik | perlu lukisan |
| 7 | Islami | adat/agama | Cahaya di serambi | Lengkung mihrab menyala | Ornamen geometris dan kaligrafi domain publik | perlu lukisan |
| 8 | Taman Cat Air | seni | Kebun botani | Halaman buku botani terbuka | Pelat botani 1800-an | perlu lukisan |
| 9 | Surat & Perangko | seni | Surat cinta lewat pos | Amplop disobek, cap pos | Perangko dan kartu pos lama | sampul khas ada |
| 10 | Scrapbook Polaroid | seni | Album tempel | Foto polaroid jatuh satu per satu | Foto klien | sampul khas ada |
| 11 | Pixel Kenangan | interaktif | Gim 8-bit: bantu pengantin bertemu | Tekan START, gim kecil | Pixel art buatan sendiri | ada |
| 12 | Tiket Bioskop | interaktif | Kisah kita tayang perdana | Tiket disobek, hitung mundur film | Foto klien sebagai poster film | sampul khas ada |
| 13 | Vinyl & Kaset | interaktif | Lagu kita | Jarum piringan diturunkan, musik mulai | Sampul album dari foto klien | sampul khas ada |
| 14 | Modern Minimal | modern | Hanya huruf dan foto | Garis tipis menggambar nama | Foto klien | ada |
| 15 | Komik Pahlawan | pahlawan super | Si kecil jadi pahlawan hari ini | Panel komik meledak "BOOM!" | Gambar komik buatan sendiri, **tanpa tokoh berlisensi** | **baru** |
| 16 | Ulang Tahun Anak | acara lain | Pesta balon | Balon dipecahkan dengan ketukan | Ilustrasi buatan sendiri | ada |
| 17 | Pesta & Sweet Seventeen | acara lain | Malam lampu disko | Bola disko menyala | Foto klien | ada |
| 18 | Syukuran (aqiqah, khitanan, wisuda, peresmian) | acara lain | Undangan resmi serbaguna | Pita dipotong | Label kertas dan lencana | **baru** |

Urutan kerja: selesaikan Jawa, lalu satu per satu ke bawah. Tema adat memakai resep lima bahan di `brand/STANDAR-DESAIN.md`; lukisannya disiapkan chat utama dengan `alat-lukisan/`.

Aturan pahlawan super: gaya komik buatan sendiri (panel, titik halftone, balon kata). Dilarang memakai nama, kostum, logo, atau warna khas tokoh milik pihak lain.

## Pemutar musik (semua tema)

Sekarang hanya ada satu tombol nyala/mati untuk satu lagu. Yang diminta pemilik: klien bisa mengatur musiknya.

- **Klien mengatur di dasbor** (`events.config.musik`): daftar 1–3 lagu (unggah MP3/M4A atau tempel tautan berkas), judul dan penyanyi tiap lagu, detik mulai, lagu mana yang pertama, volume awal, dan putar otomatis setelah undangan dibuka (ya/tidak). `ev.music` lama tetap jalan sebagai satu lagu.
- **Tamu melihat pemutar kecil**: tombol putar/jeda, judul lagu berjalan, garis waktu, tombol lagu berikutnya kalau lagunya lebih dari satu. Bisa dilipat jadi satu tombol bulat. Musik baru mulai setelah tamu mengetuk "Buka Undangan" (aturan browser), dan berhenti saat tab disembunyikan.
- **Bentuk mengikuti tema**: piringan berputar (Vinyl), gulungan kaset, gong kecil (Jawa), not pixel (Pixel), balon kata (Komik). Bawaan: pil sederhana dua warna tema.
- Aksesibel: label tombol jelas, bisa dipakai papan ketik, menghormati "kurangi gerakan".
