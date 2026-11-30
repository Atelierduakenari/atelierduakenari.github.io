# r2-sign (dipakai bersama semua produk)

Status: **draf, belum di-deploy.** Butuh project Supabase `dua-kenari` dan bucket R2 `dua-kenari-media`.

Cara kerja singkat:
1. Alat acara (booth, telepon, digicam) minta izin unggah: kirim `aksi: "unggah"`, nama produk, kredensialnya (token perangkat), dan path file.
2. Fungsi bertanya ke database lewat RPC milik produk itu: `<produk>_boleh_unggah` atau `<produk>_boleh_lihat`. Database yang memutuskan boleh atau tidak.
3. Kalau boleh, fungsi mengembalikan link unggah/lihat R2 yang berlaku 5 menit (unggah) atau 1 jam (lihat).

Produk yang sudah punya RPC: **booth** (`produk/ipadbooth-acara/supabase/booth.sql`).
Produk lain cukup menambah 2 RPC dengan pola yang sama, lalu menambah namanya di `PRODUK` dalam `index.ts`.

Yang perlu disiapkan pemilik nanti (sekali):
- Cloudflare: buat bucket `dua-kenari-media`, buat API token R2 (Object Read & Write) untuk bucket itu, dan atur CORS bucket agar mengizinkan `PUT`/`GET` dari domain website.
- Supabase: isi 4 secrets `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`.
