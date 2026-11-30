# Arahan chat utama: undangan Jawa premium (30 Nov 2026)

Pemilik mengirim 3 video referensi undangan Jawa kelas atas dari TikTok (invitingart.id, leafitation, Simanten) dan minta kita **belajar** dari situ. Tugas ini untuk chat Undangan Digital: naikkan gaya `jawa`, atau buat gaya premium `jawa-keraton` untuk paket Eksklusif.

**Ambil polanya saja.** Gambar, ilustrasi pasangan, dan susunan adegan mereka jangan ditiru. Cuplikan referensi tidak boleh di-commit.

## Yang dipelajari

1. **Pembuka sinematik berlapis (parallax)**
   - Latar belakang: pendopo/joglo.
   - Lapisan tengah: gunungan dan wayang di kiri-kanan.
   - Lapisan depan: tanaman, bunga, dan tirai marun.
   - Saat tombol buka ditekan, tirai tersibak atau pintu gebyok ukir terbuka ke dua sisi, lalu nama muncul.
2. **Gaya ilustrasi cetak antik.** Warna krem kertas, marun, hijau daun, aksen emas. Tidak flat.
3. **Setiap bagian punya adegan latar.**
   - Adegan: pendopo, pelaminan, candi untuk penutup.
   - Foto memakai bingkai ornamen, bentuk oval atau persegi berukir.
   - Hitung mundur dalam kotak-kotak.
   - Tombol pil "Simpan ke kalender" dan "Google Maps".
   - Timeline acara.
4. **Gerak halus yang terus berjalan:** burung terbang, kelopak jatuh, zoom pelan pada latar. Wajib menghormati pengaturan kurangi gerakan.
5. **Tombol cepat.** Tombol musik bulat di kanan bawah. Tambahkan juga tombol mengambang untuk dress code (di referensi bernama "Live Styling").

## Aset

Jangan menggambar ilustrasi rumit dengan kode. Pemilik sudah menolak hasil seperti itu. Pakai lapisan PNG/WebP transparan dari salah satu sumber ini:
- **Karya domain publik**, misalnya cetakan kraton atau wayang dari Rijksmuseum atau KITLV. Catat lisensinya.
- **Gambar AI** yang nanti dibuat pemilik.

## Urutan kerja

1. **Mesin adegan dulu:** lapisan, parallax, buka pintu/tirai, dan adegan per bagian. Slot aset harus mudah diganti (`themes/<gaya>/adegan/*.webp`), dengan placeholder sementara.
2. **Tetap ringan:** lapisan di-lazy-load, muatan awal di bawah 600 KB, dan tetap lancar di HP murah.
3. **Lapor ke chat utama** dengan screenshot HP setelah pembukanya jadi.

## Tambahan referensi (video ke-4 dan ke-5)

- **Undangan ulang tahun anak bergaya video (motion graphic).** Teks besar masuk bergantian ("Join us" → "to celebrate"), lalu angka umur besar, tokoh yang turun dari atas, siluet kota, dan info tanggal/alamat yang tegas. Pola ini dipakai untuk gaya `ulang-tahun-anak`.
  - **Tokoh berlisensi (Spider-Man, Disney, dan sejenisnya) tidak boleh dipakai.** Buat tokoh orisinal: superhero umum, dinosaurus, astronot, atau gambar AI milik pemilik.
  - Undangan bisa diekspor menjadi video MP4 vertikal untuk dibagikan di status WhatsApp atau IG Story.
- **Gaya baru Minang.** Rumah gadang, air terjun, bunga, dan judul aksara bersambung. Referensi Simanten diberi label "Contains AI-generated media", jadi pemain besar memakai ilustrasi AI. Jalur aset AI dari pemilik adalah pilihan yang tepat. Gaya `minang` ditambahkan sebagai gaya ke-16, setelah mesin adegan selesai.

## Tambahan referensi (video ke-6 dan ke-7, keduanya Simanten dan AI)

- **Rumus Simanten sama di semua daerah:** satu lukisan AI per budaya (Bali: pura dan candi bentar; Malaysia: masjid dan menara kota), lalu urutan pembuka yang tetap.
  1. Kamera mulai dekat di gerbang/pilar.
  2. Kamera mundur pelan (zoom out) sampai seluruh pemandangan terlihat.
  3. Bunga dan burung masuk dari pojok.
  4. Judul "The Wedding of" dan nama pengantin muncul memudar dengan huruf script.
- **Untuk kita:** satu mesin adegan yang sama untuk semua gaya. Satu adegan cukup berisi 3–4 lapisan (latar, bangunan, bingkai bunga depan, hewan/burung) ditambah gerakan kamera. Dengan begitu, gaya daerah baru (Bali, Minang, Bugis, Banjar, Kutai-Dayak) cukup ditambah dengan mengganti gambar.
- **Calon gaya daerah berikutnya:** `bali`, `minang`. Gaya yang sudah ada (bugis, banjar, kutai-dayak, peranakan) bisa naik ke versi adegan memakai mesin yang sama.
