# Alat lukisan adegan

Alat yang dipakai chat utama untuk membuat lukisan gaya Jawa dari karya antik bebas hak cipta (1 Des 2026). Dipakai lagi saat menurunkan resep ke adat lain (lihat `brand/STANDAR-DESAIN.md`).

Butuh Python 3 dengan Pillow, numpy, dan scipy. Jalankan Python dengan `-I`, dan taruh hasil unduhan di folder baru yang kosong, terpisah dari folder ini.

| Alat | Guna |
|---|---|
| `cari_commons.py <folder> <kata kunci>...` | Mencari kandidat di Wikimedia Commons dan membuat lembar contoh (`lembar.jpg`) dengan lisensinya. Awali `cat:` untuk satu kategori. |
| `unduh.py <folder> <lebar> <index.json> <nomor>...` | Mengunduh kandidat terpilih dan mencatat sumbernya (`sumber.json`). |
| `olah.py latar\|pintu <sumber> <folder>` | Latar (potong tegak, tambah langit) dan pintu (gunungan sebagai bayangan di kelir). Angka potongnya khusus gaya Jawa. |
| `bunga.py <folder flora> <folder hasil>` | Memotong bunga dari pelat botani berlatar putih. |
| `lain.py sepia\|warna\|hiasan ...` | Adegan bagian (satu tinta atau berwarna) dan hiasan kertas transparan. |
| `jajar.py <hasil.jpg> <tinggi> <gambar>...` | Menjajarkan gambar untuk dilihat. |
| `potret-buka.mjs <slug> <folder> [lebar] [tinggi]` | Memotret sampul dan urutan pembuka di ukuran HP (butuh server lokal 127.0.0.1:8790). |

Hanya pakai karya berlisensi domain publik atau CC0. Hindari CC BY-SA. Catat setiap sumber di `themes/<gaya>/SUMBER-LUKISAN.md`.
