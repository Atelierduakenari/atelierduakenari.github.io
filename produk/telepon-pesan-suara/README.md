# Telepon Pesan Suara · Atelier Dua Kenari

Status: **mockup langkah 1**. Bisa merekam, menyimpan di tablet (IndexedDB), dan memutar ulang. Belum ada server, belum diunggah, dan belum live.

## Coba di laptop

Klik dua kali `BUKA-MOCKUP.bat`. Browser terbuka di `http://localhost:8085/telepon-pesan-suara/?e=contoh-minimal`.

Ganti `e=` untuk mencoba gaya undangan lain: `contoh-minimal` (Nadia & Fajar), `contoh-jawa` (Sekar & Wisnu), `contoh-pixel` (Laras & Bima).

## Satu ekosistem

- **Data acara** diambil dari `../undangan-digital/events/<slug>.json`, yaitu sumber yang sama dengan Buku Tamu, QR Digicam, dan iPadBooth. Saat live (langkah 2), data ini diambil dari tabel `events` lewat `get_event`.
- **Tampilan** mengikuti gaya undangan acara (`themes/<gaya>/theme.css`), lalu `config.theme` milik klien. Warna aksen dipakai untuk badan telepon dan tombol, `bg` untuk pelat, dan `fg` untuk tulisan, gagang, serta piringan.
- **Pengaturan produk** disimpan di `config.audio_guestbook`: `max_seconds`, `greeting` (file sapaan), `greeting_text`, `dial_tone`, dan `text`. Kalau kosong, dipakai nilai bawaan. Sapaan bawaan dibacakan suara mesin dari nama pengantin.
- **Merek** hanya muncul kecil sebagai "dibuat oleh dua kenari" + logo mini dk.
- Kolom pesan di tablet (`event_slug`, `guest_name`, `duration`, `mime`, `peaks`) sudah disiapkan untuk tabel `audio_messages`. Nantinya Buku Tamu (`gb_book`) dan Serah Terima ikut membaca tabel itu.

## Format rekaman

Utamakan `audio/webm;codecs=opus`. Kalau tidak didukung (Safari/iPad), pakai `audio/mp4`. Untuk menguji format tertentu, tambahkan `&mime=mp4` atau `&mime=webm` di alamat.
