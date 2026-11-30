# PROMPT: iPadBooth Versi Acara · Atelier Dua Kenari

Jalankan di Claude Code, di folder proyek `tjap-dua-merpati/`. **Baca dulu `produk/KONVENSI.md`.**

## Peranmu

Developer + desainer produk. Pemilik bukan orang teknis. Laporkan dengan foto/screenshot, ringkas, lalu ajukan satu pertanyaan.

## Titik awal

Aplikasi iPadBooth **sudah ada** dan dipakai Toko Teh Tjap Dua Koi: `tokotehtjapduakoi.github.io/booth/`. Fiturnya:
- 9 gaya cetak: strip, kolase, struk, Kartu Koi, poster film, tiket konser.
- Tema dan bingkai, kamera depan/belakang, video gerak berbingkai.
- QR privat 14 hari, halaman pemilik.

Minta pemilik menunjukkan lokasi kode sumbernya. **Pakai ulang sebanyak mungkin.** Jangan menulis ulang dari nol dan jangan merusak versi toko teh: buat salinan/cabang untuk versi acara di `produk/ipadbooth-acara/`.

## Yang ditambahkan untuk acara

1. **Tema per acara.** Bingkai, warna, huruf, nama pasangan, dan tanggal diambil dari `events.config.theme` dan `events.config.booth`. Pemilik membuat bingkai baru tanpa coding: unggah PNG bingkai (dengan bagian transparan) atau pilih templat lalu ganti teks/warna.
2. **Mode keliling.** Kru mendatangi tamu satu per satu, jadi tidak ada antrean. Satu ketukan untuk mulai, hitung mundur besar, hasil cepat. Bisa dioperasikan satu tangan sambil berjalan.
3. **Offline penuh.** Foto/video disimpan dulu di IndexedDB, lalu diunggah ke R2 (`r2-sign`) saat ada sinyal. QR tetap bisa diberikan langsung: QR berisi link yang aktif begitu file terunggah. Sebelum itu, halaman tujuan menampilkan "foto sedang dikirim".
4. **Galeri acara.** Semua foto masuk album acara. Pengantin/pemilik bisa menyembunyikan foto.
5. **Slideshow TV** (opsional): foto terbaru tampil bergantian di layar acara.
6. Merek kita kecil saja di bingkai: "dibuat oleh dua kenari". Kalau klien minta, bisa dihilangkan untuk paket premium.

## Data (tambahan)

`produk/ipadbooth-acara/supabase/booth.sql`: tabel `booth_photos` (event_id, r2_key, jenis foto/video, gaya, status, created_at) + RPC untuk perangkat dengan kode perangkat. RLS wajib.

## Privasi

- Papan kecil atau layar persetujuan "foto akan masuk album acara".
- Tamu bisa minta fotonya dihapus lewat link di halaman hasil.

## Kualitas

- Tes di iPad Safari dan tablet Android.
- Tes dengan cahaya gedung yang redup (pakai ring light): kamera dan bingkai tetap rapi.
- Tes offline 10 menit lalu online lagi. Semua foto harus terunggah.
- Tes baterai: 3 jam pemakaian dengan powerbank.

## Urutan kerja

1. Pelajari kode booth toko teh, lalu buat daftar apa yang bisa dipakai ulang.
2. Tema per acara + bingkai unggahan.
3. Antrean offline + R2 + tabel `booth_photos`.
4. Mode keliling + galeri + slideshow TV.
5. Uji coba lengkap + panduan untuk kru (foto langkah demi langkah).
