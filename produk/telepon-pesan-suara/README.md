# Telepon Pesan Suara · Atelier Dua Kenari

Status: **mockup langkah 1**. Bisa merekam, menyimpan di tablet (IndexedDB), dan memutar ulang. Belum ada server, belum diunggah, dan belum live.

## Coba di laptop

Klik dua kali `BUKA-MOCKUP.bat`. Browser terbuka di `http://localhost:8085/telepon-pesan-suara/?e=contoh-minimal`.

Ganti `e=` untuk mencoba gaya undangan lain: `contoh-minimal` (Nadia & Fajar), `contoh-jawa` (Sekar & Wisnu), `contoh-pixel` (Laras & Bima).

## Satu ekosistem

- **Data acara** diambil dari `../undangan-digital/events/<slug>.json`, yaitu sumber yang sama dengan Buku Tamu, QR Digicam, dan iPadBooth. Saat live (langkah 2), data ini diambil dari tabel `events` lewat `get_event`.
- **Tampilan**: satu acara = satu tema. Tampilan hanya diatur lewat `../bersama/tema.js` (`DK_TEMA.terapkan`). Warnanya `--tema-aksen` untuk badan telepon dan tombol, `--tema-bg` untuk pelat, dan `--tema-fg` untuk tulisan, gagang, dan piringan. Ornamen dipilih per `data-motif` (motif = gaya undangan): `jawa`, `banjar`, dan `kutai-dayak` memakai pelat nama kuningan; `minimal` dan `pixel` memakai sudut tegas; motif lain tampil polos.
- **Paket**: `config.paket['telepon-pesan-suara']`. Pilihan `satu` menampilkan "Sentuh untuk menelepon". Pilihan `gagang` menampilkan "Angkat gagang telepon". Tambahan `film-suara` menambah kalimat persetujuan bahwa pesan bisa diputar di film. Acara tanpa paket ini menampilkan "Telepon belum aktif". Acara CONTOH tanpa paket dianggap `satu`; tambahkan `&paket=gagang` di alamat untuk mencoba pilihan gagang.
- **Pengaturan produk** disimpan di `config.audio_guestbook`: `max_seconds`, `greeting` (file sapaan), `greeting_text`, `dial_tone`, dan `text`. Kalau kosong, dipakai nilai bawaan. Sapaan bawaan dibacakan suara mesin dari nama pengantin.
- **Merek** hanya muncul kecil sebagai "dibuat oleh dua kenari" + logo mini dk.
- Kolom pesan di tablet (`event_slug`, `guest_name`, `duration`, `mime`, `peaks`) sudah disiapkan untuk tabel `audio_messages`. Nantinya Buku Tamu (`gb_book`) dan Serah Terima ikut membaca tabel itu.

## Format rekaman

Utamakan `audio/webm;codecs=opus`. Kalau tidak didukung (Safari/iPad), pakai `audio/mp4`. Untuk menguji format tertentu, tambahkan `&mime=mp4` atau `&mime=webm` di alamat.
