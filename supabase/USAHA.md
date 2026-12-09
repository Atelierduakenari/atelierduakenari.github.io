# Database Kenari di project bersama "Usaha Koi & Kenari"

Sejak Desember 2026 database Kenari pindah ke project Supabase **Usaha Koi & Kenari** (`trqjrhgtvvfviwcdhccp`), di schema **`kenari`**. Schema `public` di project itu milik Tjap Dua Koi: Kasir, Kolam, Booth, Cek Barang, dan Mahjong. Project lama `dua-kenari` (`vbeueqssgurlxbtbdxtg`) disimpan sebagai cadangan dan tidak dihapus sebelum pemilik sendiri bilang.

## Kenapa schema terpisah, bukan awalan nama tabel

Cek Barang Kenari memakai nama yang sama persis dengan Cek Barang Koi. Tabelnya bentrok (`cb_tas`, `cb_barang`, `cb_cek`, `cb_cek_baris`, `cb_jadwal`), fungsinya juga (`cb_data`, `cb_mulai`, `cb_kirim`, `cb_ringkas`). Bucket `cek-barang` dan policy `cb_unggah`/`cb_lihat` pun sama. Dengan schema terpisah, satu header di setiap panggilan sudah cukup. Dengan awalan nama, ±130 fungsi dan ±100 alamat REST harus diganti. Membatalkannya juga bersih: `drop schema kenari`.

## Aturan untuk chat Kenari

- **Menulis SQL produk:** tetap seperti biasa (`public.nama`). `python supabase/gabung.py` menerjemahkannya ke `kenari.` di `JALANKAN-DI-USAHA.sql`. Bundel ditolak kalau ada yang menyentuh milik Koi: `auth`, policy atau bucket Storage tanpa awalan `kenari_`, atau hak bawaan di luar schema kenari.
- **Menguji:**
  - `node supabase/uji-usaha.mjs`: bundel kenari dijalankan dua kali di atas tiruan Koi. Milik Koi harus tidak berubah, setiap tabel wajib RLS, member Kolam dan anon harus melihat 0 baris, lalu seluruh `uji.mjs` diulang di schema kenari.
  - `node supabase/pindah/uji-pindah.mjs`: pindahan data diuji ujung ke ujung.
- **Memperbarui database:** jalankan `supabase/JALANKAN-DI-USAHA.sql` di project Usaha setelah pemilik oke, lewat MCP Supabase atau ditempel di SQL Editor. `JALANKAN-PERTAMA.sql` dan `PERBARUI.sql` hanya untuk project lama; keduanya menolak berjalan di project Usaha.
- **Memanggil `/rest/v1` dari aplikasi:** setiap panggilan wajib membawa `...C.SKEMA`, yaitu header `Accept-Profile` dan `Content-Profile` bernilai `kenari`, dari `undangan-digital/config.js` (di booth namanya `skema`). Tanpa header ini, permintaan jatuh ke schema Koi. Panggilan ke r2-sign dan Storage tidak memakai header ini.
- **Akun bersama:** member Kolam juga punya akun di project ini, jadi tidak ada lagi "akun pertama otomatis jadi pemilik". Trigger dan klaimnya sudah dimatikan, dan mode daftar di r2-sign menjawab `SUDAH_ADA`. Cara menambah pemilik baru:
  1. Buat akun di Authentication > Add user.
  2. Masuk ke Dasbor Pemilik.
  3. Tempel SQL dari halaman izin di SQL Editor project Usaha.
- **Bucket Storage Kenari:** `undangan` dan `kenari-cek-barang`. Bucket `cek-barang` milik Koi.
- **Edge Function `r2-sign`** di project Usaha membaca secret `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_BUCKET`, dan `R2_PUBLIC_URL`. Semuanya diisi pemilik sendiri di Edge Functions > Secrets.
- **Skrip serah terima (laptop pemilik):** di `rahasia.env`, isi `SUPABASE_URL` dan `SUPABASE_SERVICE_KEY` dengan nilai project Usaha. Schema `kenari` dipakai otomatis; ganti lewat `SUPABASE_SKEMA` kalau perlu.

## Pindahan data (sekali saja)

Urutannya:

1. `pindah/1-PENERIMA.sql` di project Usaha.
2. `pindah/2-KIRIM-DARI-LAMA.sql` di project lama, dijalankan pemilik. Skrip ini hanya membaca, lalu mengirim salinan dengan kunci sekali pakai.
3. `pindah/3-TERAPKAN.sql` di project Usaha. Akun dicocokkan lewat email; prosesnya semua atau tidak sama sekali.
4. `pindah/4-BERSIHKAN.sql` di project Usaha.

**Membatalkan:** hapus dulu `kenari` dari Settings > Data API > Exposed schemas, baru jalankan `BATAL-USAHA.sql`. Urutan ini wajib, karena schema yang masih terdaftar tetapi sudah dihapus bisa membuat API seluruh project galat, termasuk Koi.
