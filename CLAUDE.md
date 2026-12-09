# Atelier Dua Kenari

Layanan kenangan acara: undangan digital, telepon pesan suara, iPadBooth, QR digicam, buku tamu digital, dan serah terima. Pemilik bukan programmer; tulis kepadanya dalam bahasa Indonesia yang pendek dan sederhana.

## Wajib dibaca

- Sebelum menyentuh tema undangan, jenis acara, atau fitur tamu: `.claude/skills/atelier-invitation-architect/SKILL.md`.
- Aturan bersama semua produk: `produk/KONVENSI.md`.
- Standar desain dan gerbang rilis: `brand/STANDAR-DESAIN.md`.
- Database (sejak Des 2026 schema `kenari` di project bersama Usaha Koi & Kenari): `supabase/USAHA.md`.

## Aturan tetap

- Repo ini publik dan tayang di GitHub Pages. Jangan commit rahasia, `.env`, atau kunci `service_role`.
- Commit dengan pathspec, lalu `git pull --no-rebase origin main` sebelum push. Beberapa chat bekerja di repo ini bersamaan.
- Semua perubahan harus bisa dibatalkan. Kolom tabel inti (`events`, `guests`) tidak diubah tanpa izin pemilik.
- Warna merek (marun, emas, krem) tidak diubah.
- Pemilik sendiri yang mendaftar, memasukkan kata sandi, dan login ke layanan apa pun.
- Tanpa tokoh, logo, atau kostum berlisensi. Anak-anak tidak tampil di konten promosi. Foto klien dipakai untuk promosi hanya dengan izin tertulis.

## Perintah uji

- `node supabase/uji.mjs`: skema database (PGlite).
- `python supabase/gabung.py`: merakit `supabase/JALANKAN-PERTAMA.sql` (project lama) dan `supabase/JALANKAN-DI-USAHA.sql` (schema kenari) dari file SQL yang sudah di-commit.
- `node supabase/uji-usaha.mjs`: schema kenari di project bersama; milik Tjap Dua Koi tidak boleh berubah (PGlite).
- `node produk/undangan-digital/uji-hp.mjs`: undangan di ukuran HP (headless Chrome).
- `node produk/undangan-digital/uji-tahan.mjs <slug>`: sembilan kasus tahan banting (sinyal buruk, teks besar, draf hilang, mode gelap, kirim dua kali, tombol kembali, nama panjang, HP diputar, kode jahat di nama).
- `node produk/bersama/uji-tema.mjs`: tema bersama.
