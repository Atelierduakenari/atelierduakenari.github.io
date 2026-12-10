# Mode Podcast · Wawancara Tamu

Pratinjau: buka `wawancara/?mode=podcast`. Setelah disetujui, admin menyalakan mode ini per acara lewat paket tambahan `"podcast"` di `paket["wawancara-tamu"].tambahan`.

Asal ide: booth podcast di resepsi (`BELAJAR/Referensi Memorae WCC (10 Des 2026).md`). Koreksi pemakaian nyata dari PUSAT, 10 Des.

## Alur (1 kru, meja di sebelah photobooth, ±2 menit per pasangan)

1. Tamu duduk berdua. Kru atau tamu menekan **satu tombol besar "Mulai podcast"**.
2. **Layar izin.** Izin untuk pengantin wajib, izin promosi boleh tidak dicentang. Isi juga nama tamu kiri dan kanan untuk papan nama. Di atas layar ini tampil **3 kartu acak**. Tombol "Kocok kartu" mengganti kartu tanpa menghapus centang izin.
3. Kamera depan terbuka **mendatar** (1920×1080), supaya 2 tamu masuk satu bingkai. Kalau iPad tegak, muncul pesan "Putar iPad mendatar".
4. Tekan rekam. Lalu **cek suara 3 detik** ("bilang halo") dengan meteran level:
   - Suara cukup → hitung mundur langsung jalan.
   - Terlalu pelan → muncul peringatan cek mic, dengan pilihan "Cek lagi" atau "Tetap rekam".
5. **Hitung mundur 3-2-1**, lalu lampu **ON AIR** menyala. Papan nama tampil di layar. Kartu pindah kalau diketuk, atau otomatis tiap 20 detik.
6. Maksimal 60 detik, lalu tinjau dan simpan. Upload tidak berubah: antrean offline ke R2.

Tidak berubah: upload, izin pengantin, izin promosi, batas 60 detik.

Catatan:
- Papan nama hanya tampil di layar. Video yang tersimpan adalah video kamera saja.
- Nama 2 tamu disimpan berupa "A & B" di kolom nama yang sudah ada.

## Cermin ke TV: dibatalkan

Ganti rencananya: klip yang sudah selesai dan sudah diizinkan masuk ke loop TV acara yang sudah ada. Jadi tidak perlu TV atau kabel kedua.

**Belum dibuat, dan butuh keputusan pemilik:**
- Izin yang ada sekarang hanya "untuk pengantin" dan "untuk IG/TikTok". Belum ada izin "boleh diputar di layar TV acara".
- Perlu centang izin baru (bawaan: tidak), ditambah perubahan `wawancara_add` dan `booth_slideshow` supaya bisa memutar video.
- Juga perlu dipastikan video lanskap tidak merusak film Serah Terima. Sejauh ini wawancara selalu direkam tegak.

## Daftar alat (perkiraan harga Shopee/Tokopedia, Des 2026; cek ulang sebelum beli)

| Alat | Fungsi | Perkiraan |
|---|---|---|
| Mic wireless dual (2 pemancar, 1 penerima USB-C/Lightning) **dengan colokan cas tembus (pass-through)** | suara 2 tamu jernih walau ada musik, MC, dan gamelan | Rp250–600 rb |
| 2 stand mic meja kecil (penjepit pemancar) | pemancar dijepit di stand ±20 cm di depan tiap tamu. Tampak seperti mic podcast, tamu tidak perlu menjepit mic ke baju (mudah untuk lansia) | Rp60–150 rb |
| Hub USB-C PD (hanya kalau penerima mic tidak punya cas tembus) | iPad tetap dicas sepanjang acara | Rp100–250 rb |
| Stand iPad meja/lantai yang bisa diputar mendatar | iPad setinggi mata 2 tamu yang duduk | Rp150–350 rb |
| Papan nama akrilik 2 buah + papan "ON AIR" (cetak custom) | properti meja untuk foto, bermerek Dua Kenari | Rp60–150 rb |
| Lampu ring kecil 10" + klip | wajah terang tanpa bergantung lampu gedung | Rp80–150 rb |
| **Total** | | **±Rp600 rb – 1,6 jt** |

Tes sebelum acara:
- Pasang penerima mic, buka mode Podcast, lalu jalankan cek suara di ruangan yang ramai.
- Pastikan meteran naik saat bicara di mic, dan hampir diam saat mic dimatikan.
