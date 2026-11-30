# Telepon Pesan Suara · Atelier Dua Kenari

Status: **FITUR-200 tingkat Dasar + Menengah selesai**. Tablet merekam, menyimpan di IndexedDB, lalu mengirim ke R2 + `audio_messages` saat ada sinyal. Tamu mendapat QR dengar ulang. Mode live aktif setelah `undangan-digital/config.js` diisi; selama kosong, berjalan sebagai mockup (pesan hanya di tablet).

## Alur live

1. Pemilik membuat kode perangkat (`device_new`), lalu kru memasukkannya di layar "Pasang telepon". Kode dicek dengan `audio_device_ok`.
2. Rekaman disimpan dulu di tablet. Antrean mengirim: `r2-sign` (PUT, ekstensi `weba`/`m4a`) → unggah ke R2 → `register_audio`. Antrean mencoba lagi saat sinyal kembali dan setiap 30 detik. Status antrean tampil di sudut kiri bawah.
3. QR di layar terima kasih membuka `dengar/?e=<slug>&t=<token>`: `get_my_message` → `r2-sign` GET (hanya file milik token itu) → pemutar. Tamu bisa menghapus pesannya sendiri (`delete_my_message`).
4. Data acara disimpan di tablet, jadi telepon tetap bisa dibuka tanpa sinyal setelah dimuat sekali.
5. Kredit "dibuat oleh dua kenari" disembunyikan bila `events.config.kredit === false`.
6. Masa simpan dan arsip ke Drive ditangani skrip Serah Terima (membaca `audio_messages`).

Tes database: `cd supabase/tes && node --test uji.mjs`.

## Coba di laptop

Klik dua kali `BUKA-MOCKUP.bat`. Browser terbuka di `http://localhost:8085/telepon-pesan-suara/?e=contoh-minimal`.

Ganti `e=` untuk mencoba gaya undangan lain: `contoh-minimal` (Nadia & Fajar), `contoh-jawa` (Sekar & Wisnu), `contoh-pixel` (Laras & Bima).

## Halaman

| Alamat | Untuk |
|---|---|
| `./?e=<slug>` | Tablet telepon (kios). Tanpa `?e`, membuka acara terakhir (dari layar utama/PWA). `&lang=id+en` untuk mencoba dua bahasa. |
| `dengar/?e=<slug>&t=<token>` | Tamu (dari QR): dengar ulang, simpan kartu gelombang suara (PNG), hapus pesan sendiri. |
| `pengantin/?e=<slug>&k=<kunci>` | Pengantin: kotak surat suara, putar semua. Kunci dibuat pemilik dengan `audio_new_listen_key`. Acara CONTOH tanpa `k` menampilkan pesan dari tablet yang sama. |

## Tingkat Menengah (sudah ada)

- Tinjau sebelum mengirim: dengar dulu, rekam ulang (langsung ke bunyi tuut), atau kirim. Kalau tamu pergi, pesan terkirim otomatis setelah 30 detik. Rekaman sunyi diberi peringatan.
- Nama dari QR undangan: tombol "Pindai QR undangan" muncul di browser yang mendukung BarcodeDetector (Chrome Android). Nama resmi diambil dari tabel `guests` lewat `get_event`.
- Sapaan menurut waktu: `config.audio_guestbook.sapaan_waktu = { pagi|siang|sore|malam: { greeting, greeting_text } }`. Tanpa pengaturan ini, suara mesin mengucapkan "Selamat pagi/siang/sore/malam".
- Menu kru (ketuk status di kiri bawah; mode live meminta kode perangkat): pilih sumber suara (gagang 3,5 mm/USB-C), uji mikrofon 3 detik, baterai dan penyimpanan, keluar mode kios, ganti kode.
- Mode kios: layar penuh, layar tidak mati (Wake Lock), klik kanan dimatikan.
- PWA: `manifest.webmanifest` + `sw.js` (ikon dk), tetap terbuka tanpa sinyal.
- Dua bahasa: `config.audio_guestbook.bahasa = "en"` atau `"id+en"` (pola sama dengan Buku Tamu).
- Server: maksimal 10 pesan per menit rekaman per acara dan 3.000 per acara. Jejak aktivitas `audio_log` (dibuat, dikirim, didengar tamu, kotak dibuka, disembunyikan, dihapus) hanya bisa dibaca pemilik.
- Acara CONTOH di server live: layar "Pasang telepon" punya tombol "Coba sebagai CONTOH". Rekaman hanya disimpan di tablet.

## Satu ekosistem

- **Data acara** diambil dari `../undangan-digital/events/<slug>.json`, yaitu sumber yang sama dengan Buku Tamu, QR Digicam, dan iPadBooth. Saat live (langkah 2), data ini diambil dari tabel `events` lewat `get_event`.
- **Tampilan**: satu acara = satu tema. Tampilan hanya diatur lewat `../bersama/tema.js` (`DK_TEMA.terapkan`). Warnanya `--tema-aksen` untuk badan telepon dan tombol, `--tema-bg` untuk pelat, dan `--tema-fg` untuk tulisan, gagang, dan piringan. Ornamen dipilih per `data-motif` (motif = gaya undangan): `jawa`, `banjar`, dan `kutai-dayak` memakai pelat nama kuningan; `minimal` dan `pixel` memakai sudut tegas; motif lain tampil polos.
- **Paket**: `config.paket['telepon-pesan-suara']`. Pilihan `satu` menampilkan "Sentuh untuk menelepon". Pilihan `gagang` menampilkan "Angkat gagang telepon". Tambahan `film-suara` menambah kalimat persetujuan bahwa pesan bisa diputar di film. Acara tanpa paket ini menampilkan "Telepon belum aktif". Acara CONTOH tanpa paket dianggap `satu`; tambahkan `&paket=gagang` di alamat untuk mencoba pilihan gagang.
- **Pengaturan produk** disimpan di `config.audio_guestbook`: `max_seconds`, `greeting` (file sapaan), `greeting_text`, `dial_tone`, dan `text`. Kalau kosong, dipakai nilai bawaan. Sapaan bawaan dibacakan suara mesin dari nama pengantin.
- **Merek** hanya muncul kecil sebagai "dibuat oleh dua kenari" + logo mini dk.
- Kolom pesan di tablet (`event_slug`, `guest_name`, `duration`, `mime`, `peaks`) sudah disiapkan untuk tabel `audio_messages`. Nantinya Buku Tamu (`gb_book`) dan Serah Terima ikut membaca tabel itu.

## Format rekaman

Utamakan `audio/webm;codecs=opus`. Kalau tidak didukung (Safari/iPad), pakai `audio/mp4`. Untuk menguji format tertentu, tambahkan `&mime=mp4` atau `&mime=webm` di alamat.
