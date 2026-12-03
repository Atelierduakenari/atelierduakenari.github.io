# Foto dan musik undangan pindah ke Cloudflare R2

Supabase Storage gratis hanya 1 GB. R2 gratis 10 GB dan tidak menagih biaya unduhan.

## Cara kerjanya

- **Bucket:** isi undangan memakai bucket R2 **publik** tersendiri bernama `dua-kenari-undangan`. Tamu dan pratinjau link WhatsApp bisa membuka file tanpa login. Bucket `dua-kenari-media` (foto tamu dan suara) tetap privat dan tidak berubah.
- **Unggah dari dasbor:** dasbor meminta izin unggah ke `r2-sign` mode `undangan`. Hanya akun pemilik acara itu yang diberi izin. File disimpan di `undangan/<slug>/`.
- **Sebelum siap:** selama langkah 1–4 di bawah belum selesai, dasbor tetap mengunggah ke Supabase Storage seperti biasa. Jadi tidak ada yang rusak.
- **Tombol pindah:** acara yang masih punya file lama menampilkan tombol **Pindahkan ke R2** di tab Isi undangan. Tombol itu:
  1. menyalin file lama ke R2,
  2. mengganti alamat file di undangan,
  3. membiarkan file lama tetap ada di Supabase.
  
  Kalau ada satu file yang gagal disalin, undangan tidak diubah sama sekali.

## Langkah pemilik (sekali saja, sekitar 15 menit)

### 1. Buat bucket di Cloudflare

Buka **R2**, pilih **Create bucket**, lalu beri nama `dua-kenari-undangan`.

### 2. Buka akses publik

Di bucket itu, buka **Settings**, lalu **Public access**, lalu **R2.dev subdomain**, dan pilih **Allow**.

Salin alamat yang muncul, misalnya `https://pub-xxxx.r2.dev`.

**Penting (dicek 4 Des 2026):** alamat `*.r2.dev` diblokir provider internet di Indonesia, jadi tamu tidak bisa melihat fotonya. Wajib pakai **Custom domain** (domain sendiri yang dikelola di Cloudflare), misalnya `media.domainmu.com`. Selama itu belum ada, dasbor sengaja tetap mengunggah ke Supabase dan tombol pindah disembunyikan (`R2_DOMAIN_SENDIRI` di `produk/pemilik/isi.js`).

### 3. Atur CORS

Di bucket yang sama, buka **Settings**, lalu **CORS policy**, dan tempel ini:

```json
[{ "AllowedOrigins": ["https://atelierduakenari.github.io"], "AllowedMethods": ["GET", "PUT"], "AllowedHeaders": ["content-type"], "MaxAgeSeconds": 3600 }]
```

### 4. Periksa token API R2

Kalau token yang dipakai `r2-sign` hanya diizinkan untuk `dua-kenari-media`, tambahkan juga `dua-kenari-undangan` ke token itu. Caranya: buka **R2**, lalu **Manage API tokens**, lalu edit token tersebut.

### 5. Tambah dua secret di Supabase

Buka **Edge Functions**, lalu **Secrets**, dan tambahkan:

- `R2_PUBLIC_BUCKET` = `dua-kenari-undangan`
- `R2_PUBLIC_URL` = alamat dari langkah 2, tanpa garis miring di akhir

### 6. Pasang ulang r2-sign

Buka **Edge Functions**, lalu **r2-sign**, lalu **index.ts**. Ganti semua isinya dengan isi file `TEMPEL-r2-sign.ts`, lalu tekan **Deploy**. Biarkan Verify JWT tetap mati.

### 7. Pindahkan file lama

Buka dasbor, pilih tiap acara, buka tab **Isi undangan**, lalu tekan **Pindahkan ke R2**. Setelah itu buka undangannya dan pastikan foto serta musik tampil.

Setelah semua acara selesai dan dicek, file lama di Supabase Storage bucket `undangan` boleh dihapus.
