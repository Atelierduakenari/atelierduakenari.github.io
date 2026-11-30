# Arahan desain undangan (chat utama, 30 Nov 2026)

Pemilik menilai: "jujur design undangan aja masih jelek banget". Arahan ini memakai antislop (mode *during*), ui-ux-pro-max, dan taste-skill. Pemeriksaan dilakukan pada contoh-jawa di layar HP 375 px.

## Kenapa terlihat jelek (temuan)

| No | Temuan | Aturan |
|---|---|---|
| 1 | Isi undangan berupa halaman krem polos: teks kecil di tengah, kotak tipis, tanpa gambar. Hasilnya steril, bukan undangan | Sterile Default, R-20 |
| 2 | Tidak ada foto pasangan di mana pun. Padahal undangan sungguhan dipimpin oleh foto | C-3, taste "the real thing on every screen" |
| 3 | Setiap bagian memakai susunan yang sama: judul miring di tengah, garis kecil, lalu kartu krem. Gulirannya monoton | R-05 Uniform Section Rhythm |
| 4 | Hierarki lemah: nama pengantin di isi kecil, hitung mundur berupa kotak kecil, tanggal tenggelam. Tidak ada satu titik fokus per layar | Liveliness: focal point |
| 5 | Placeholder seperti "[Nama Masjid]" dan "[Cerita singkat dari klien]" tampil di contoh. Calon klien melihatnya sebagai produk setengah jadi | R-38 |
| 6 | Siluet sementara (jawa-keraton) lebih jelek daripada tanpa gambar | R-23 |
| 7 | Sampul: motif kawung cokelat di atas cokelat dengan bingkai kotak. Tanpa adegan dan tanpa kedalaman | R-20 |
| 8 | Label huruf kapital berjarak lebar ("UNDANGAN PERNIKAHAN") muncul berulang sebagai kicker di atas judul | R-06 |

## Design Read

> Undangan pernikahan adat Jawa untuk tamu yang membukanya di HP dari WhatsApp. Bahasa visual: lukisan cetak antik dan editorial majalah pernikahan. Dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

- **Motif identitas** (diulang di semua bagian): garis emas tipis berbentuk lengkung gunungan sebagai bingkai foto dan pemisah bagian. Bukan garis lurus kecil.
- **Aksen:** emas `--accent` hanya untuk nama pengantin, tombol utama, dan angka hitung mundur. Tidak dipakai di tempat lain.
- **Huruf:** judul script atau serif besar untuk nama (alasan: undangan adalah dokumen seremonial), dan serif buku untuk isi (alasan: terbaca untuk tamu tua). Ukuran isi minimal 17 px.

## Susunan baru (tiap layar punya satu fokus, susunan berganti-ganti)

1. **Sampul:** adegan penuh (gambar AI latar, atau foto pasangan full-bleed bila belum ada gambar adegan), nama besar, "Kepada Yth." + nama tamu, satu tombol. Tidak ada bingkai kotak.
2. **Pembuka isi:** **foto pasangan besar** (tinggi 70% layar) dalam bingkai lengkung gunungan, nama di bawahnya dalam ukuran besar, tanggal satu baris tebal.
3. **Ayat/kutipan:** satu layar, teks besar di atas latar gelap sogan. Kontras dengan bagian sebelumnya.
4. **Mempelai:** dua foto potret (pria dan wanita) berhadapan, nama + orang tua. Susunan kiri-kanan, bukan tumpuk tengah.
5. **Hitung mundur:** angka besar (minimal 44 px) di satu baris, latar foto atau adegan yang diredupkan.
6. **Acara:** kartu akad dan resepsi dengan adegan `acara.webp` atau foto lokasi di atasnya. Tombol peta dan kalender dibuat jelas.
7. **Galeri:** foto-foto dengan ukuran berbeda (satu besar, dua kecil), bisa digeser dan dibesarkan.
8. **RSVP + ucapan:** formulir bersih di atas kertas krem, ucapan tampil sebagai kartu tulisan tangan.
9. **Penutup:** adegan `penutup.webp` atau foto, "Terima kasih" + nama besar, lalu kredit kecil "dibuat oleh dua kenari".

Ritme: terang, gelap, terang, foto, terang, gelap. Dua bagian berturut-turut tidak boleh memakai susunan yang sama.

## Foto contoh

- Contoh undangan **wajib memakai foto pasangan** supaya terlihat seperti produk jadi. Pakai foto stand-in berlisensi bebas (Unsplash/Pexels, pasangan berbusana adat Jawa), simpan di `events/foto-contoh/`, dan catat sumber serta lisensinya. Tetap diberi label CONTOH.
- Semua placeholder "[...]" di contoh diganti teks contoh yang wajar (misalnya "Masjid Agung, Samarinda") dan tetap ditandai CONTOH. Jangan memakai data asli orang.

## Gerak (MOTION 3, wajib menghormati kurangi gerakan)

- Sampul: kamera mundur pelan + partikel (sudah ada di mesin adegan).
- Foto: muncul dengan *mask reveal* (bingkai lengkung terbuka). Jangan fade-up untuk semua elemen.
- Nama: huruf muncul berurutan sekali saja.
- Hitung mundur: angka berganti dengan efek gulir.
- Galeri: geser dengan jari, ketuk untuk membesarkan.

## Urutan kerja untuk chat Undangan

1. **Jawa dulu sebagai acuan.** Terapkan susunan baru + foto contoh + teks contoh. Kirim screenshot HP per layar ke chat utama.
2. Jadikan susunan ini **bawaan engine** untuk semua gaya. Setiap gaya cukup mengganti warna, huruf, motif bingkai, partikel, dan adegan.
3. **Hapus siluet sementara** dari jawa-keraton sampai gambar AI datang. Sementara itu pakai foto pasangan sebagai sampul.
4. Jalankan Delivery Gate antislop (PASS/FAIL) dan cek kontras, ukuran tombol 44 px, keyboard, dan kurangi gerakan.
