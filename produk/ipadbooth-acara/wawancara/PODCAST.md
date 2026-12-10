# Mode Podcast · Wawancara Tamu

Pratinjau: buka `wawancara/?mode=podcast`. Setelah disetujui, admin menyalakannya per acara dengan paket tambahan `"podcast"` di `paket["wawancara-tamu"].tambahan`.

Asal ide: booth podcast di resepsi (`BELAJAR/Referensi Memorae WCC (10 Des 2026).md`).

Dokumen ini disusun mengikuti aturan "Pikir matang sebelum membangun" (7 hal, 10 Des 2026). Koreksi PUSAT tetap berlaku: mic dipasang di stand meja, cas tembus, tanpa cermin TV, dan cek suara 3 detik.

Yang tidak berubah: upload (antrean offline ke R2), izin pengantin wajib, izin promosi opsional, batas 60 detik.

**Keputusan bawaan PUSAT (10 Des), pemilik boleh membatalkan. Semua sudah dibangun di cabang ini:**
- Centang "Boleh diputar di TV acara". Bawaannya tidak dicentang. Klip yang dicentang ikut diputar bergantian di TV acara (tanpa suara, label "Podcast Tamu").
- Penanda mode `podcast` di database (kolom `mode`).
- Detak antrean dari iPad ke dasbor. Tanda merah muncul kalau ada klip belum terkirim lebih dari 10 menit.
- SQL `supabase/podcast.sql` disiapkan, **belum dijalankan**. PUSAT yang menjalankan setelah pemilik ketik "oke naik". Kalau kode naik sebelum SQL, klip tetap tercatat tanpa izin TV (pilihan paling aman, sudah diuji).

---

## (a) Pengalaman tamu: dari duduk sampai selesai (±2 menit per pasangan)

1. **Duduk.** Ada 2 kursi berdampingan. Di depan masing-masing ada stand mic kecil yang sudah terjepit pemancar. Tamu tidak menyentuh kabel atau baju.
2. **Tekan "Mulai podcast".** Tombolnya besar, tingginya 120 px, jadi mudah untuk lansia dan jari besar.
3. **Layar izin.** Isinya 3 kartu acak di atas dan 3 centang izin (pengantin wajib; IG dan TV boleh tidak). Tamu sendiri yang mencentang. Kru boleh mengetik nama untuk papan nama, dan boleh dikosongkan.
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

**Baru di cabang ini**
- Blok **"Perangkat kru"**: tiap iPad melapor tiap menit. Isinya jumlah menunggu dikirim, yang sempat gagal, pesan galat, dan "terakhir online". Baris jadi merah kalau ada klip tertahan lebih dari 10 menit, atau iPad diam lebih dari 10 menit padahal antreannya berisi.
- Klip podcast ditandai `mode = podcast`, dan izin TV tersimpan per klip.

**Belum ada**
- Notifikasi ke WA atau email saat ada masalah. Untuk sekarang pemilik melihat dasbor.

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

**iPad booth: iPad generasi 11 (A16)** (rencana pemilik, 10 Des 2026).
- Colokannya **USB-C**, jadi semua alat di bawah versi USB-C. Opsi Lightning dihapus.
- Kamera depannya ada di sisi panjang, pas untuk rekaman mendatar 2 tamu.
- Tata letak sudah diuji di 1180×820 (mendatar) dan 820×1180 (tegak, muncul pesan "putar iPad").

**Daftar beli final:** mic wireless dual **USB-C** + hub USB-C PD, ditambah alat lain di tabel. Hub tetap dibeli walau mic punya cas tembus. Gunanya sebagai cadangan cas, dan supaya mic dan kabel cas terpasang tanpa adaptor tambahan yang mudah longgar.

| Alat | Fungsi | Pilihan bagus | Alternatif murah |
|---|---|---|---|
| Mic wireless dual **USB-C** (2 pemancar, 1 penerima) **dengan cas tembus** | Suara jernih di resepsi ramai | ±Rp450–600 rb (merek yang ada garansi resmi, pemancar bisa dijepit) | ±Rp250–350 rb (no-brand dual mic dengan cas tembus; uji jangkauan dan desis) |
| 2 stand mic meja kecil / tripod mini + penjepit | Pemancar berdiri seperti mic podcast | ±Rp150 rb (stand mic desktop logam) | ±Rp60 rb (tripod mini + klip) |
| Hub USB-C PD (minimal 1 USB-C data + 1 PD 30 W) | iPad tetap dicas, cadangan cas tembus | ±Rp250 rb | ±Rp100 rb |
| Stand iPad meja/lantai, bisa diputar mendatar | Bingkai setinggi mata | ±Rp350 rb (lantai, kokoh) | ±Rp150 rb (meja) |
| Lampu ring 10" + klip | Wajah terang | ±Rp150 rb | ±Rp80 rb |
| Papan nama akrilik 2 buah + papan ON AIR | Properti meja dan merek | ±Rp150 rb (cetak UV) | ±Rp60 rb (stiker di akrilik polos) |
| Rol kabel 3 lubang 5 m | Listrik | ±Rp80 rb | (mungkin sudah punya) |
| **Total** | | **±Rp1,6 jt** | **±Rp700–800 rb** |
| *Opsional nanti:* Apple Pencil (USB-C) | Ide "coret-coret foto" (tamu menggambar di atas foto booth). Belum dibangun. Cocok dengan iPad gen 11 | ±Rp1,2–1,4 jt (resmi) | Stylus kapasitif ±Rp50–150 rb (tanpa tekanan, cukup untuk coretan) |

**Sudah dipastikan cocok**
- Printer thermal booth memakai Bluetooth, jadi tidak berebut colokan.
- Mic USB-C dikenali Safari di iPad sebagai mikrofon tanpa aplikasi (USB Audio Class).

**Belum dipastikan:** beberapa mic murah perlu tombol "mode iPhone/iPad" atau tidak terdeteksi di Safari. Uji di toko atau minta video ke penjual sebelum bayar.

---

## (f) Risiko

| Risiko | Pengaman |
|---|---|
| **Keamanan** | Vibesec sudah dijalankan. Nama tamu di layar dan dasbor ditulis sebagai teks (diuji dengan `<img onerror>`). `?mode=podcast` tidak bisa melewati izin (diuji). `booth_detak` hanya untuk kode perangkat yang sah, angkanya dijepit, galat dipotong 200 huruf, dan tabelnya hanya terbaca oleh pemilik acara (diuji). **Temuan yang sudah diperbaiki:** `booth_slideshow` bisa dibuka siapa saja yang tahu slug, jadi nama tamu **tidak** dikirim ke TV (diuji: nama tidak bocor). |
| **Privasi & izin wajah** | Izin pengantin wajib. Izin IG dan izin TV terpisah, bawaannya tidak. TV berhenti memutar klip yang disembunyikan atau diminta hapus (diuji). Anak dilarang. |
| **Biaya hadiah** | Tidak ada hadiah dan tidak ada HPP. Biayanya hanya alat (sekali beli) dan waktu kru. Harga jual paket diusulkan PUSAT ke pemilik, tidak ditulis di repo. |
| **Tabrakan fitur live** | Mode biasa tidak berubah (diuji). Foto booth di TV tetap sama (uji booth 10/10 dengan SQL baru). Antrean kirim: panggilan lama tetap jalan, dan status mendapat 2 data baru (`gagal`, `tertua`). **Film Serah Terima:** klip mendatar 1920×1080 masuk film utuh dengan latar blur, tidak dipotong (uji film LOLOS). Kartu pertanyaan podcast di film menampilkan 3 pertanyaan bernomor. **Urutan naik:** jalankan `podcast.sql` dulu. Kalau terbalik, klip tetap tercatat tanpa izin TV. |
| **Teknis** | Mic murah tidak terdeteksi (uji dulu). Baterai iPad habis kalau cas tembus tidak jalan (cek ikon cas saat setup). Klip hilang kalau kru menghapus data Safari sebelum terkirim (SOP: tunggu "semua terkirim"). |
| **Suara** | Ambang cek suara (RMS 0,05) baru diuji dengan mic palsu. Perlu dikalibrasi sekali dengan mic asli di ruangan ramai. |

---

## (g) Masalah & solusi: murah vs sedang tapi worth it

Harga adalah perkiraan Shopee/Tokopedia Des 2026, cek ulang sebelum beli. ★ = rekomendasi.

| # | Masalah | Siapa kena | Solusi MURAH | Solusi SEDANG TAPI WORTH IT | Rekomendasi |
|---|---|---|---|---|---|
| 1 | Suara tamu tenggelam (musik, MC, gamelan) | tamu, pengantin | Mic dual no-brand ±Rp250–350 rb + stand ±20 cm | Mic dual bergaransi dengan peredam bising ±Rp450–600 rb | ★ Sedang: suara adalah inti podcast, dan mic rusak di acara tidak bisa diulang |
| 2 | Baterai pemancar mic habis | kru | Cas penuh sebelum acara + power bank yang sudah punya (Rp0) | Mic dengan kotak cas ±+Rp100 rb, atau 1 set cadangan ±Rp250 rb | ★ Murah untuk acara ≤4 jam. Sedang kalau sering acara panjang |
| 3 | iPad tidak mengecas saat mic terpasang | kru, alat | Penerima mic yang ada cas tembus (sudah di daftar alat) | Hub USB-C PD ±Rp100–250 rb, cadangan kalau cas tembus rusak | ★ Murah + uji ikon cas saat setup |
| 4 | Listrik jauh / colokan rebutan | kru | Rol kabel 5 m ±Rp80 rb | Power bank 20.000 mAh PD ±Rp250–350 rb (iPad + lampu tanpa colokan) | ★ Sedang: meja bisa ditaruh di mana saja, tidak bergantung gedung |
| 5 | Sinyal gedung buruk | dasbor, tamu | Tidak perlu beli: klip antre di iPad, terkirim saat ada sinyal | Modem MiFi + kuota ±Rp300–400 rb | ★ Murah: sistem sudah offline-dulu. Pantau tanda merah di dasbor |
| 6 | Klip tertahan, kru lupa / menghapus data | pemilik, pengantin | SOP: bongkar hanya setelah "semua terkirim" (Rp0) | Detak ke dasbor dengan tanda merah >10 menit (sudah dibangun, Rp0) | ★ Keduanya: sudah ada |
| 7 | Wajah gelap / backlight | tamu | Taruh meja menghadap lampu gedung (Rp0) | Lampu ring 10" ±Rp80–150 rb | ★ Sedang: murah dan hasilnya jauh lebih bagus |
| 8 | Antre panjang | tamu | Kru menawarkan photobooth dulu, papan contoh kartu (Rp0) | Kursi antre + standee "Podcast Tamu" A3 ±Rp50–100 rb | ★ Murah dulu. Standee kalau antre sering lebih dari 5 pasangan |
| 9 | Tamu malu / bingung menjawab | tamu | Kartu "Ringan & cepat" + tombol Kocok (Rp0) | Kru dilatih 10 menit memancing jawaban (biaya waktu) | ★ Murah, sudah ada di aplikasi |
| 10 | Lansia kesulitan | tamu | Tombol besar, mic di stand, kru membacakan kartu (Rp0) | (tidak perlu) | ★ Murah |
| 11 | Anak ikut duduk / terekam | privasi | Kotak aturan di layar izin + kru menolak dengan sopan (Rp0) | (tidak perlu) | ★ Murah |
| 12 | Salah pencet | tamu | Batal tanpa rekaman, rekam ulang, kocok tanpa hapus izin (Rp0, sudah ada) | (tidak perlu) | ★ Sudah ada |
| 13 | Tamu menyesal setelah tayang di TV | tamu, pemilik | Pemilik menyembunyikan klip di dasbor. TV berhenti memutar dalam ±8 detik (Rp0) | (tidak perlu) | ★ Sudah ada |
| 14 | Mic murah tidak terdeteksi di Safari | alat | Minta video uji ke penjual sebelum bayar (Rp0) | Beli di toko offline/resmi yang bisa dicoba ±+Rp50–100 rb | ★ Sedang untuk pembelian pertama |
| 15 | iPad terjatuh / stand goyah | alat | Stand meja ±Rp150 rb + karet anti-selip ±Rp15 rb | Stand lantai berkaki tiga yang berat ±Rp350 rb | ★ Sedang kalau meja kecil atau sering tersenggol |
| 16 | Cuaca (acara outdoor, angin/hujan) | alat, suara | Busa penahan angin mic ±Rp20 rb + plastik penutup | Tenda/payung meja ±Rp150–300 rb (atau minta vendor dekor) | ★ Murah. Untuk outdoor, minta posisi di bawah tenda sejak deal |
| 17 | Kru sakit / tidak datang | layanan | Satu kru photobooth merangkap (meja bersebelahan), SOP 1 halaman (Rp0) | Kru cadangan dilatih (biaya per acara) | ★ Murah: alurnya memang untuk 1 kru |
| 18 | Ruangan terlalu ramai untuk cek suara | kru | "Tetap rekam" + minta tamu bicara dekat mic (Rp0) | Mic dengan peredam bising (lihat #1) | ★ Ikut #1 |
