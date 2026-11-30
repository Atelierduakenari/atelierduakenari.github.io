# Slot gambar gaya Jawa Keraton

Mesin `engine/adegan.js` membaca gambar di folder ini. Nama lapisan mengikuti standar di `produk/PROMPT-AI-ADEGAN.md`.
Ganti gambar dengan **nama file yang sama**; kode tidak perlu diubah. Lapisan yang tidak ada akan dilewati, kecuali `latar.webp`: tanpa file itu, gaya ini kembali ke tampilan biasa.

| File | Isi | Ukuran saran | Latar | Dipakai di |
|---|---|---|---|---|
| `latar.webp` | Pendopo/joglo dan langit | 1080×1920 | penuh | sampul, pembuka, bagian pembuka undangan |
| `tengah-kiri.webp`, `tengah-kanan.webp` | Gunungan/wayang kiri dan kanan | tinggi ±900 px | transparan | sampul, pembuka |
| `depan.webp` | Tanaman, bunga, tirai marun di atas | 1080×1920 | transparan | sampul, pembuka |
| `pintu.webp` | Satu daun pintu gebyok ukir (daun kanan dicerminkan otomatis) | 540×1920 | penuh | pembuka |
| `acara.webp` | Pelaminan (latar bagian jadwal) | 1080×1920 | penuh | bagian "Waktu & tempat" |
| `penutup.webp` | Candi (latar bagian akhir) | 1080×1920 | penuh | bagian penutup |

Aturan:
- Format WebP, kualitas ±75. Usahakan tiap file di bawah 120 KB supaya muatan awal tetap di bawah 600 KB.
- Sumber yang boleh: karya **domain publik** (misalnya cetakan kraton atau wayang dari Rijksmuseum/KITLV; catat judul, link, dan lisensinya di tabel bawah) atau **gambar AI** buatan pemilik (prompt di `produk/PROMPT-AI-ADEGAN.md`).
- Jangan memakai gambar, ilustrasi pasangan, atau susunan adegan dari undangan orang lain (invitingart.id, leafitation, Simanten, dan lain-lain). Polanya boleh ditiru, gambarnya tidak.

## Asal dan lisensi aset yang ada sekarang

| File | Asal | Lisensi |
|---|---|---|
| `latar.webp`, `tengah-kiri.webp`, `tengah-kanan.webp`, `depan.webp`, `pintu.webp`, `acara.webp`, `penutup.webp` | **CONTOH ASET.** Siluet sederhana yang dibuat dengan skrip Python (Pillow) oleh chat Undangan Digital, 30 Nov 2026. Bertuliskan "CONTOH ASET"/"CONTOH". Hanya penanda posisi, bukan ilustrasi jadi. | Milik Atelier Dua Kenari. Tidak memakai karya pihak lain. |

Saat gambar asli datang, ganti baris di atas dengan sumber dan lisensi masing-masing file.
