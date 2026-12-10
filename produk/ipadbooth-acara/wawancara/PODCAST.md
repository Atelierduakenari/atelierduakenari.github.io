# Mode Podcast · Wawancara Tamu

Pratinjau: buka `wawancara/?mode=podcast`. Setelah disetujui, admin menyalakannya per acara dengan paket tambahan `"podcast"` di `paket["wawancara-tamu"].tambahan`.

Asal ide: booth podcast di resepsi (`BELAJAR/Referensi Memorae WCC (10 Des 2026).md`).

Dokumen ini disusun mengikuti aturan "Pikir matang sebelum membangun" (6 hal, 10 Des 2026). Koreksi PUSAT tetap berlaku: mic dipasang di stand meja, cas tembus, tanpa cermin TV, dan cek suara 3 detik.

Yang tidak berubah: upload (antrean offline ke R2), izin pengantin wajib, izin promosi opsional, batas 60 detik.

---

## (a) Pengalaman tamu: dari duduk sampai selesai (±2 menit per pasangan)

1. **Duduk.** Ada 2 kursi berdampingan. Di depan masing-masing ada stand mic kecil yang sudah terjepit pemancar. Tamu tidak menyentuh kabel atau baju.
2. **Tekan "Mulai podcast".** Tombolnya besar, tingginya 120 px, jadi mudah untuk lansia dan jari besar.
3. **Layar izin.** Isinya 3 kartu acak di atas dan 2 centang izin. Tamu sendiri yang mencentang. Kru boleh mengetik nama untuk papan nama, dan boleh dikosongkan.
4. **Buka kamera.** Kamera depan, posisi mendatar. Tamu melihat dirinya sendiri, kartu pertanyaan, dan papan nama.
5. **Cek suara 3 detik.** Tamu diminta bilang "halo" bergantian, sambil melihat meteran naik.
6. **Hitung mundur 3-2-1**, lalu lampu ON AIR menyala.
   - Kartu 1, 2, 3 berganti otomatis tiap 20 detik, atau saat kartu diketuk.
   - Batasnya 60 detik. Bisa berhenti lebih cepat.
7. **Tinjau.** Rekam ulang boleh. Tekan "Simpan" dan selesai. Klip langsung masuk antrean kirim.

**Lansia**
- Tombol dan teks besar.
- Mic sudah di stand, jadi tidak perlu dijepit ke baju.
- Kru boleh membacakan kartu dengan suara keras.

**Anak**
- Kotak "Sebelum merekam" tetap tampil: jangan mewawancarai anak, dan anak tidak boleh tampil di latar.
- Kalau ada anak di kursi, kru menolak dengan sopan dan mengarahkannya ke photobooth.
- Aturan ini berlaku juga di mode biasa.

**Salah pencet**

| Kejadian | Akibat |
|---|---|
| "Mulai" tertekan tanpa sengaja | Hanya membuka layar izin. Belum ada yang terekam. |
| "Kocok kartu" | Kartu berganti, centang izin tetap. |
| ✕ saat cek suara atau hitung mundur | Batal tanpa rekaman. |
| Rekam ditekan 2x saat hitung mundur | Diabaikan (sudah diuji). |
| Terlanjur merekam | Bisa "Rekam ulang" di layar tinjau. Klip yang belum disimpan tidak terkirim. |
| Tamu menyesal setelah simpan | Bisa minta hapus lewat kru atau admin. Klip bertanda "tamu minta hapus" di dasbor. |

**Antre / ramai**
- Satu pasangan sekitar 2 menit, jadi sekitar 25–30 pasangan per jam.
- Tamu yang menunggu duduk di 2 kursi antre di samping meja, dan boleh membaca papan "3 pertanyaan" (contoh kartu).
- Kalau antre lebih dari 5 pasangan, kru menawarkan photobooth dulu.

**Sinyal buruk:** rekaman tetap tersimpan di iPad dan dikirim otomatis saat ada sinyal. Status "X menunggu dikirim" tampil di atas layar.

---

## (b) SOP 1 kru

**Saat acara (per pasangan)**
1. Sapa tamu: "Mau jadi podcaster 1 menit untuk pengantin?"
2. Tekan Mulai. Arahkan tamu mencentang izin sendiri. Ketik nama kalau tamu mau.
3. Tekan Buka kamera. Minta tamu bilang "halo" saat cek suara.
4. Selama merekam, kru berdiri di belakang iPad dan tidak ikut bicara.
5. Simpan, ucapkan terima kasih, lalu persilakan pasangan berikutnya.

**Kalau ada masalah**

| Masalah | Tanda | Tindakan |
|---|---|---|
| Mic mati / suara pelan | Cek suara memberi peringatan | 1. Cek lampu pemancar dan penerima. 2. Tekan tombol nyala atau pasangkan ulang (lihat manual mic). 3. Dekatkan stand ±20 cm. 4. Tekan "Cek lagi". Kalau masih gagal: lepas penerima, lalu pakai mic bawaan iPad dengan "Tetap rekam", minta tamu bicara lebih dekat, dan catat di grup kru. |
| Baterai mic habis | Lampu pemancar merah atau mati | Ganti dengan pemancar cadangan, atau cas dengan power bank (pemancar umumnya tahan 5–8 jam). |
| iPad tidak mengecas | Ikon baterai tanpa petir | 1. Cek kabel ke penerima atau hub. 2. Kalau baterai di bawah 30%, lepas mic sebentar lalu cas langsung, sambil wawancara memakai mic bawaan. |
| Sinyal hilang | "Offline · X menunggu dikirim" | Lanjut saja, klip aman di iPad. **Jangan keluar dari acara dan jangan hapus data Safari** sebelum tertulis "semua terkirim". |
| Kamera / mic ditolak | Pesan "Izinkan kamera dan mikrofon" | Pengaturan > Safari > Kamera/Mikrofon > Izinkan, lalu muat ulang halaman. |
| Layar tegak | Pesan "Putar iPad mendatar" | Putar iPad di stand. Matikan kunci rotasi di Pusat Kontrol. |

---

## (c) Pantauan pemilik (dasbor `produk/pemilik`)

**Sudah ada sekarang**
- Daftar klip wawancara per acara, bisa diputar.
- Label "boleh untuk IG" atau "hanya untuk pengantin".
- Label "tamu minta hapus" dan "disembunyikan".
- Jumlah klip dan jumlah izin promosi (`wawancara_jumlah`), juga tampil di layar kru.

**Belum ada (usul, perlu keputusan)**
1. **Gagal upload.** Klip yang belum terkirim hanya terlihat di iPad kru ("X menunggu dikirim"). Dasbor tidak tahu. Usul: iPad mengirim "detak" berisi jumlah antrean tiap 1 menit, dan dasbor menampilkan peringatan kalau ada klip tertahan lebih dari 30 menit.
2. **Penanda Podcast.** Klip podcast belum dibedakan dari wawancara biasa. Usul: `layout` diisi "podcast". Ini perubahan kecil di upload, jadi butuh oke.
3. **Notifikasi masalah ke WA atau email**, misalnya saat mic gagal cek suara 3 kali berturut-turut. Belum ada.

---

## (d) Setup & bongkar

**Tata letak**
- Meja kecil ±80×50 cm di sebelah photobooth, latar dinding polos atau backdrop acara.
- 2 kursi menghadap iPad.
- iPad di stand mendatar setinggi mata, jarak ±1,2 m, supaya 2 tamu muat sebingkai.
- Lampu ring di belakang iPad, sedikit di atas.
- 2 stand mic di meja, masing-masing ±20 cm di depan mulut tamu.
- Papan nama akrilik dan papan ON AIR di meja.

**Listrik:** 1 colokan (rol kabel 3 lubang) untuk iPad (lewat cas tembus) dan lampu ring. Pemancar mic dicas penuh sebelum berangkat.

**Waktu**
- Pasang ±20 menit, termasuk uji.
- Bongkar ±10 menit, **sesudah** status menunjukkan "semua terkirim".

**Uji sebelum acara (wajib, ±5 menit)**
1. Masuk mode Podcast dengan kode perangkat acara.
2. Cek suara di ruangan dengan musik menyala. Meteran harus naik jelas saat bicara di mic, dan hampir diam saat mic dimatikan.
3. Rekam 10 detik, putar ulang, dengarkan pakai earphone.
4. Pastikan ikon cas menyala, lalu hapus atau sembunyikan klip uji dari dasbor.

**Simpan alat:** satu tas atau kotak khusus podcast: mic + penerima, 2 stand, hub/kabel, lampu, akrilik dalam sleeve. Cas semua alat sehari sebelum acara.

---

## (e) Alat (perkiraan harga Shopee/Tokopedia, Des 2026; cek ulang sebelum beli)

**Colokan iPad kita belum tercatat di dokumen mana pun.** Cek dulu di Pengaturan > Umum > Mengenai:
- iPad generasi 10 ke atas, iPad Air 4+, iPad Pro 2018+, dan iPad mini 6+ memakai **USB-C**.
- iPad generasi 9 ke bawah memakai **Lightning**.
- Beli penerima mic yang sesuai colokan itu. Jangan pakai adaptor tambahan, karena mudah longgar.

| Alat | Fungsi | Pilihan bagus | Alternatif murah |
|---|---|---|---|
| Mic wireless dual (2 pemancar, 1 penerima) **dengan cas tembus** | Suara jernih di resepsi ramai | ±Rp450–600 rb (merek yang ada garansi resmi, pemancar bisa dijepit) | ±Rp250–350 rb (no-brand dual mic dengan cas tembus; uji jangkauan dan desis) |
| 2 stand mic meja kecil / tripod mini + penjepit | Pemancar berdiri seperti mic podcast | ±Rp150 rb (stand mic desktop logam) | ±Rp60 rb (tripod mini + klip) |
| Hub USB-C PD (hanya kalau mic tanpa cas tembus) | iPad tetap dicas | ±Rp250 rb | ±Rp100 rb |
| Stand iPad meja/lantai, bisa diputar mendatar | Bingkai setinggi mata | ±Rp350 rb (lantai, kokoh) | ±Rp150 rb (meja) |
| Lampu ring 10" + klip | Wajah terang | ±Rp150 rb | ±Rp80 rb |
| Papan nama akrilik 2 buah + papan ON AIR | Properti meja dan merek | ±Rp150 rb (cetak UV) | ±Rp60 rb (stiker di akrilik polos) |
| Rol kabel 3 lubang 5 m | Listrik | ±Rp80 rb | (mungkin sudah punya) |
| **Total** | | **±Rp1,6 jt** | **±Rp600–750 rb** |

**Sudah dipastikan cocok**
- Printer thermal booth memakai Bluetooth, jadi tidak berebut colokan.
- Mic USB-C/Lightning dikenali Safari sebagai mikrofon tanpa aplikasi.

**Belum dipastikan:** beberapa mic murah perlu tombol "mode iPhone/iPad" atau tidak terdeteksi di Safari. Uji di toko atau minta video ke penjual sebelum bayar.

---

## (f) Risiko

| Risiko | Pengaman |
|---|---|
| **Keamanan** | Vibesec sudah dijalankan. Nama tamu ditulis sebagai teks, bukan HTML (sudah diuji dengan `<img onerror>`). Parameter `?mode=podcast` hanya mengubah tampilan dan tidak bisa melewati izin (diuji). Upload dan RPC tidak berubah. |
| **Privasi & izin wajah** | Izin pengantin tetap wajib. Izin IG terpisah dengan bawaan tidak. Tamu bisa minta hapus. Anak dilarang. **Belum ada izin "putar di TV acara"**, jadi klip podcast TIDAK masuk loop TV sampai centang izin itu dibuat dan disetujui pemilik. |
| **Biaya hadiah** | Tidak ada hadiah dan tidak ada HPP. Biayanya hanya alat (sekali beli) dan waktu kru. Harga jual tambahan paket podcast belum ditentukan (usul: lihat skill pricing saat menyusun paket). |
| **Tabrakan fitur live** | Mode biasa tidak berubah (diuji). Booth foto, TV, dan antrean kirim tidak disentuh. **Risiko:** sejauh ini video wawancara selalu tegak. Podcast merekam mendatar. Serah Terima memutar video lewat Google Drive (aman untuk mendatar), tetapi gambar sampul 1080×1350 dan film gabungan perlu dicek dengan video mendatar sebelum mode ini dipakai di acara asli. |
| **Teknis** | Mic murah tidak terdeteksi (uji dulu). Baterai iPad habis kalau cas tembus tidak jalan (cek ikon cas saat setup). Klip hilang kalau kru menghapus data Safari sebelum terkirim (SOP: tunggu "semua terkirim"). |
| **Suara** | Ambang cek suara (RMS 0,05) baru diuji dengan mic palsu. Perlu dikalibrasi sekali dengan mic asli di ruangan ramai. |
