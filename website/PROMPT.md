# PROMPT: Website Atelier Dua Kenari

Jalankan di Claude Code, di folder proyek `tjap-dua-merpati/`. **Baca dulu `produk/KONVENSI.md`.**

## Peranmu

Creative agency + developer front-end. Pemilik bukan orang teknis. Laporkan dengan foto/screenshot di HP dan desktop, ringkas, lalu ajukan satu pertanyaan.

## Tujuan

Website resmi **Atelier Dua Kenari**: *Every Moment, Kept Forever.* Ini satu-satunya tempat merek kita tampil penuh. Calon klien biasanya datang dari Instagram lewat HP, jadi **HP adalah prioritas utama**. Satu-satunya aksi utama: **konsultasi lewat WhatsApp**.

## Identitas (sudah final, jangan diubah)

- Logo "dk" dengan kenari emas, lockup *atelier* + **dua kenari**. Aset ada di `mockups/produk.html` dan `brand/logo-exploration/modern.html` (opsi 20).
- Warna: marun `#5E1C26`, emas `#D2A955`, krem `#F4F0E2`/`#FBF6EC`.
- Huruf: DM Serif Display (judul), Jost (teks), Cormorant Garamond miring (aksen "atelier").
- Karakter: hangat, personal, elegan, sedikit jadul tahun 1950-an, tapi modern. Bukan template wedding pasaran dan bukan gaya startup.

## Halaman

1. **Beranda:** judul "Some moments deserve to be kept forever.", subjudul tentang atelier kenangan, tombol "Konsultasi lewat WhatsApp" dan "Lihat layanan".
2. **Layanan:** 5 layanan, masing-masing dengan visual produk (bukan sekadar ikon):
   - Undangan Digital
   - Telepon Pesan Suara
   - iPadBooth
   - QR Digicam
   - Buku Tamu Digital
3. **Gaya undangan:** tautan ke katalog `produk/undangan-digital/` supaya calon klien bisa mencoba langsung.
4. **Paket** (harga indikatif, bisa disesuaikan):
   - The Keepsake Rp1.250.000–Rp1.750.000
   - The Love Story Rp3.500.000–Rp4.750.000
   - The Heritage Collection Rp6.000.000–Rp8.500.000
   Isi tiap paket dirancang bersama pemilik. Tanyakan dulu, jangan mengarang.
5. **Cara kerja:** Konsultasi → Pilih layanan → Personalisasi → Hari acara → Kenangan diserahkan.
6. **Contoh gaya:** konsep contoh yang **jelas diberi label CONTOH**. Jangan mengaku sebagai proyek klien sungguhan, dan jangan buat testimoni palsu.
7. **FAQ:** pemesanan, DP, durasi layanan, pengiriman hasil, penyimpanan file (60–90 hari lalu arsip Drive), kebutuhan internet di lokasi, privasi tamu.
8. **Kontak:** tombol WhatsApp (`[Nomor WhatsApp]`, placeholder sampai pemilik memberi nomor), Instagram `@atelierduakenari`, Samarinda.
9. Footer kecil: "dari keluarga Tjap Dua Koi".

## Aturan

- Foto: belum ada foto acara sungguhan. Pakai mockup produk (lihat `mockups/produk/*.png`) atau foto stok yang **ditandai sebagai pengganti** dan didaftar di laporan supaya bisa diganti nanti.
- Jangan ada angka statistik, klien, atau ulasan karangan.
- Teknologi: GitHub Pages, HTML/CSS/JS statis. Tanpa backend.
- Animasi lembut dan secukupnya. Hormati "kurangi gerakan".
- SEO dasar: judul, deskripsi, gambar bagikan (og:image) dengan logo, favicon "dk".

## Kualitas

- HP 360–430px tanpa geser ke samping. Tombol minimal 44px. Kontras AA.
- Semua link berfungsi. Tombol WhatsApp membuka chat dengan pesan awal yang sudah terisi.
- Cepat dibuka dari Instagram (in-app browser): gambar dikompres, halaman awal ringan.

## Urutan kerja

1. Struktur + teks semua halaman. Kirim teksnya ke pemilik dulu untuk disetujui.
2. Desain beranda di HP (3 alternatif bagian atas), lalu pemilik memilih.
3. Semua halaman.
4. Uji coba HP/desktop + perbaikan.
5. Deploy GitHub Pages + panduan menghubungkan domain (misalnya duakenari.id).
