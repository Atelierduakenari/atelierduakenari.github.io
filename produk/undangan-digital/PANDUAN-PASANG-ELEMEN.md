# Panduan pasang elemen hiasan ke tema undangan

Untuk: pemilik. Isinya cara memasang bunga, hewan, dan bingkai yang dibeli ke tema undangan.

Ada dua jalan:

- **Jalan cepat (disarankan):** siapkan file dan catat lisensinya (langkah 1, 2, dan 6), lalu kirim kalimat di bawah ini ke chat undangan. Claude yang memasang, menguji, dan mengirim pratinjau.
- **Jalan sendiri:** ikuti langkah 1 sampai 6.

Kalimat untuk jalan cepat:

> Pasang elemen `mawar-merah-1.webp` di tema `jawa`, sebagai hiasan **diam / bergoyang / bertabur saat diketuk / jatuh / berjalan**, di bagian **sampul / mempelai / acara / RSVP / penutup**. Lisensi sudah kucatat.

---

## 1. Siapkan filenya

| Jenis | Format | Ukuran gambar | Besar file |
|---|---|---|---|
| Bunga, hewan, hiasan pojok | **WebP** berlatar transparan | sisi terpanjang maksimal **800 px** | maksimal **150 KB** |
| Kelopak kecil untuk ditabur atau dijatuhkan | WebP transparan | sisi terpanjang maksimal **200 px** | maksimal **20 KB** |
| Bingkai, garis, pembatas | **SVG** (atau WebP kalau penuh warna) | — | maksimal **50 KB** |

- PNG transparan boleh dipakai sebagai bahan, tapi ubah dulu ke WebP. Isinya sama, ukurannya 3 sampai 5 kali lebih kecil.
- JPG **tidak boleh**, karena tidak bisa transparan dan hasilnya jadi kotak putih.
- File yang besar membuat undangan lambat terbuka di HP tamu yang sinyalnya lemah.

**Cara mengecilkan file (gratis, tanpa memasang aplikasi):**

1. Buka **squoosh.app** di browser.
2. Seret file PNG ke halaman itu.
3. Di kanan, pilih **WebP**, lalu atur Quality ke **80**.
4. Buka **Resize**, lalu isi lebar **800** (untuk kelopak kecil: **200**).
5. Lihat angka KB di kanan bawah. Kalau masih di atas batas, turunkan Quality ke 70.
6. Klik **Download**.

Untuk SVG: buka **svgomg.net**, seret filenya, lalu klik Download.

## 2. Beri nama dan taruh di folder yang benar

**Aturan nama file:**
- semua huruf kecil, tanpa spasi; pakai tanda minus `-` sebagai pemisah;
- nama dalam bahasa Indonesia yang menjelaskan isinya, ditambah nomor kalau ada beberapa;
- contoh yang benar: `mawar-merah-1.webp`, `merak-kanan.webp`, `bingkai-emas.svg`;
- contoh yang salah: `Rose Red (1).png`, `IMG_2031.webp`, `bunga final FIX.webp`.

**Folder tujuan:**

| Elemen dipakai untuk | Folder |
|---|---|
| Satu tema saja (misalnya Jawa) | `produk/undangan-digital/themes/jawa/hiasan/` |
| Beberapa tema sekaligus | `produk/undangan-digital/hiasan/` |

Lihat contohnya di `themes/jawa/hiasan/`. Di sana ada `melati-1.webp`, `kenanga.webp`, `buket.webp`, dan lainnya.

## 3. Pasang sebagai hiasan diam

Hiasan diam ditempel lewat file `theme.css` milik temanya. Pola ini sudah dipakai tema Jawa: satu bunga di pojok panel, sedikit keluar dari tepi panel. Contohnya kenanga di panel mempelai:

```css
.theme-jawa .sec.couple::after{
  content:"";position:absolute;pointer-events:none;
  right:-34px;top:-52px;width:104px;aspect-ratio:359/540;
  background:url(hiasan/kenanga.webp) center/contain no-repeat}
```

Bagian yang perlu kamu ganti:
- `hiasan/kenanga.webp` → nama file kamu;
- `right` / `left` dan `top` / `bottom` → posisinya. Angka minus berarti menonjol keluar dari tepi panel;
- `width` → besarnya, cukup 90 sampai 140 px;
- `aspect-ratio` → isi dengan lebar/tinggi asli gambar. Contoh: gambar 600×800 ditulis `600/800`;
- `.sec.couple` → bagian tempat elemen dipasang. Pilihannya `.sec.couple` (mempelai), `.sec.rsvp`, `.sec.closing` (penutup), dan `.schedule .card:first-child` (kartu acara pertama).

## 4. Pasang sebagai hiasan bergerak

Semua gerakan di bawah ini otomatis berhenti kalau tamu menekan tombol "Hentikan gerak hiasan". Untuk HP yang memakai mode "kurangi gerak", tambahkan baris pengaman yang ada di bagian d.

**a. Bergoyang pelan, seperti tertiup angin.** Ini cara paling mudah. Pakai pola hiasan diam, lalu tambahkan satu baris:

```css
  animation:ad-goyang 4.5s ease-in-out infinite alternate;transform-origin:80% 10%;
```

`transform-origin` menentukan titik engselnya, yaitu dari mana bunga "tergantung".

**b. Bertabur saat layar diketuk.** Di `theme.js`, cari baris `tabur:`, lalu tambahkan nama file ke daftarnya:

```js
tabur: ['melati-1', 'kantil', 'mawar-merah-1'].map((n) => `../themes/jawa/hiasan/${n}.webp`),
```

Pakai kelopak kecil, maksimal 200 px.

**c. Hewan berjalan atau terbang melintas.** Pola ini sama dengan walet di tema Jawa: hewan berpindah dari titik A ke titik B, lalu menghilang sampai putaran berikutnya.

```css
.hias-jalan{position:fixed;left:0;top:0;width:60px;pointer-events:none;z-index:4;
  animation:hias-jalan 14s linear 2s infinite}
@keyframes hias-jalan{0%{translate:-15vw 80vh;opacity:1}60%{translate:110vw 78vh;opacity:1}60.1%,100%{opacity:0}}
```

Lalu taruh gambarnya di halaman lewat `theme.js`:

```html
<img class="hias-jalan" src="../themes/jawa/hiasan/kucing.webp" alt="" aria-hidden="true">
```

- `-15vw 80vh` adalah titik mulai: dari luar layar kiri, di 80% tinggi layar.
- `110vw 78vh` adalah titik akhir: sampai keluar layar kanan.
- Supaya hewan tidak menutupi nama atau tanggal, jalurnya harus di pinggir atau di bawah, jangan melintas di atas teks.

**d. Bunga jatuh perlahan dari atas.** Pakai pola yang sama dengan bagian c, tapi geraknya dari atas ke bawah sambil berputar:

```css
@keyframes hias-jatuh{0%{translate:20vw -10vh;rotate:0deg;opacity:1}100%{translate:30vw 110vh;rotate:240deg;opacity:1}}
```

Cukup 3 sampai 5 bunga. Kalau lebih banyak, tampilannya terlalu ramai dan HP tamu bisa berat.

Untuk semua hiasan bergerak, tambahkan juga baris pengaman ini. Dengan baris ini, HP yang memakai mode "kurangi gerak" tidak menampilkan hiasan bergerak:

```css
@media (prefers-reduced-motion:reduce){.hias-jalan,.hias-jatuh{display:none}}
```

**Aturan tetap untuk semua hiasan:**
- bunga, bukan daun atau sulur;
- tanpa tokoh, logo, atau karakter berlisensi;
- hiasan tidak boleh menutupi nama, tanggal, atau tombol.

## 5. Lihat hasilnya di HP sebelum naik

Jalankan perintah ini di folder repo. Ganti `contoh-jawa` dengan contoh tema yang kamu ubah:

```
node produk/undangan-digital/uji-hp.mjs contoh-jawa
```

- Perintah ini membuka undangan di ukuran HP, memotret setiap bagian, dan mengecek error.
- Kalau hasilnya `OK`, potretnya ada di folder yang tertulis di layar. Buka dan lihat satu per satu.
- Kalau hasilnya `GAGAL`, kirim tulisan itu ke chat undangan.

Setelah itu, kirim potret yang paling bagus ke chat undangan, lalu tulis:

> Tolong cek dan naikkan elemen baru di tema jawa.

Claude akan memeriksa ulang, menjalankan semua uji, dan mengirim pratinjau. Website baru berubah setelah kamu sendiri menulis **"oke naik"** di chat itu.

## 6. Catat lisensi (wajib, sebelum dipasang)

Setiap elemen yang dibeli dicatat di `brand/LISENSI-ELEMEN.md`. Catatan ini adalah bukti kalau suatu hari ada yang bertanya hak pakainya. Simpan juga struk atau email pembeliannya, dan bukti lisensinya dalam bentuk PDF atau tangkapan layar.

Satu baris per paket yang dibeli:

| Nama elemen / paket | File di repo | Toko (link) | Jenis lisensi | Tanggal beli | Bukti disimpan di |
|---|---|---|---|---|---|
| Mawar Cat Air Set | `themes/jawa/hiasan/mawar-merah-1.webp`, `mawar-merah-2.webp` | Creative Market (link) | Komersial, sekali bayar | 2026-12-10 | Drive: Lisensi/2026-12 |

**Yang perlu dicek di halaman lisensi sebelum membeli:**
- boleh dipakai untuk produk yang **dijual ke klien** (bukan hanya untuk pemakaian pribadi);
- boleh dipakai di **website atau undangan digital**;
- **tidak** ada larangan "end product for sale" untuk template. Ini penting karena satu tema dipakai berkali-kali oleh banyak klien;
- elemen **tidak** dipakai sebagai logo (hampir semua lisensi melarang ini).

Kalau ragu, kirim link halaman lisensinya ke chat undangan sebelum membeli.
