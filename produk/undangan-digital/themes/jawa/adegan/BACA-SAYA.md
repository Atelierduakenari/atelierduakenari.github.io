# Slot lukisan adegan gaya Jawa (unggulan)

Mesin `engine/adegan.js` langsung memakai file di folder ini begitu ada, tanpa mengubah kode. Daftar file yang dipakai ditulis di `themes/jawa/theme.js` → `adegan.lapisan` (sekarang `latar`, `pintu`, `depan`). Kalau menambah `tengah-kiri`, `tengah-kanan`, `acara`, atau `penutup`, tambahkan juga namanya ke daftar itu.

| File | Isi | Ukuran | Latar | Dipakai di |
|---|---|---|---|---|
| `latar.webp` | Lukisan pendopo/joglo dan langit, gaya cetak antik | 1080×1920 | penuh | sampul, pembuka, latar bagian pembuka undangan |
| `pintu.webp` | Satu daun pintu gebyok ukir (daun kanan dicerminkan otomatis) | 540×1920 | penuh | pembuka: pintu terbuka, kamera mundur |
| `depan.webp` | Tanaman, bunga, atau tirai di depan | 1080×1920 | **transparan** | sampul dan pembuka, bergerak paling jauh saat HP dimiringkan |

Aturan:
- WebP kualitas ±75, usahakan tiap file di bawah 120 KB.
- Satu gaya lukis untuk semua file (brand/BELAJAR-REFERENSI.md). Hasil yang terasa seperti undangan lain dibuang.
- Jangan memakai gambar dari undangan orang lain. Catat sumber dan lisensi tiap file di tabel bawah.
- Tanpa `latar.webp`, gaya Jawa memakai sampul foto lengkung (`photos.cover`, `sampul: "lengkung"`).
- Cek setelah menaruh file: `node produk/undangan-digital/uji-hp.mjs contoh-jawa` (gagal kalau ada error atau halaman melebar).

## Asal dan lisensi

| File | Asal | Lisensi |
|---|---|---|
| (belum ada) | | |
