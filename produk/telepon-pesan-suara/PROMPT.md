# PROMPT: Telepon Pesan Suara (Audio Guestbook) · Atelier Dua Kenari

Jalankan di Claude Code, di folder proyek `tjap-dua-merpati/`. **Baca dulu `produk/KONVENSI.md`.** Isinya aturan merek, teknologi, keamanan, dan privasi bersama, dan wajib dipatuhi.

## Peranmu

Developer + desainer produk untuk Atelier Dua Kenari. Pemilik bukan orang teknis. Laporkan hasil dengan foto/screenshot, ringkas, lalu ajukan satu pertanyaan.

## Produknya

Sebuah tablet (iPad atau Android) dipasang di acara dan didandani seperti telepon jadul. Kalau ada, gagang telepon retro asli disambungkan lewat jack 3,5 mm atau USB-C. Alurnya:

1. Layar diam bertuliskan "Angkat gagang telepon". Tamu menyentuh layar (atau mengangkat gagang).
2. Terdengar **nada sambung**, lalu **sapaan suara pengantin** (rekaman yang diunggah pemilik).
3. Bunyi "tuut", lalu tamu bicara. Maksimal 60 detik, bisa diatur per acara. Hitungan waktu dan gelombang suara tampil di layar.
4. Tamu menekan **Selesai** (atau menutup gagang). Pesan disimpan, lalu muncul **QR** untuk mendengar ulang di HP tamu.
5. Ditambah **kartu bergambar gelombang suara** pesan tamu (gambar PNG, nama tamu opsional) yang bisa dibagikan ke WhatsApp/Instagram.

## Fitur wajib

- **Layar persetujuan** sebelum merekam: "Pesan Anda akan disimpan untuk pengantin." Ada tombol Setuju dan Batal.
- Tamu boleh mengisi nama (opsional) atau memindai QR undangan untuk mengisi nama otomatis (pakai tabel `guests` bersama).
- **Offline penuh.** Rekaman disimpan dulu di IndexedDB, lalu diunggah ke R2 lewat Edge Function `r2-sign` saat ada sinyal. Antrean unggah terlihat di sudut layar.
- Format audio: utamakan `audio/webm;codecs=opus`. Kalau tidak didukung (Safari/iPad), jatuh ke `audio/mp4`. Tes keduanya.
- **Mode kios:** layar penuh, layar tidak mati (Wake Lock), dan keluar dari mode ini hanya dengan PIN pemilik.
- **Pengaturan per acara** di `events.config.audio_guestbook`: durasi maksimal, file sapaan, teks layar, nada sambung bawaan atau unggahan.
- **Tema mengikuti acara** (`events.config.theme`). Gaya dasar seperti telepon umum tahun 1950-an, dengan merek kecil "dibuat oleh dua kenari".
- **Halaman pemilik:** dengarkan semua pesan, sembunyikan atau hapus, unduh semua (ZIP), dan ekspor daftar.
- **Halaman pengantin** (link rahasia): semua pesan diputar seperti kotak surat suara, termasuk tombol putar semua.
- Halaman dengar ulang untuk tamu: link bertanda tangan per pesan, tidak bisa melihat pesan orang lain.

## Data (tambahan, jangan ubah tabel inti)

`produk/telepon-pesan-suara/supabase/audio.sql`:
- Tabel `audio_messages`: event_id, guest_id (nullable), guest_name, r2_key, durasi, mime, status (`pending`/`ready`/`hidden`), created_at.
- RPC: `register_audio(device_code, ...)` dan `get_my_message(token)`. RLS wajib, tamu tidak menyentuh tabel langsung.

## Pembeda

- Momen "angkat gagang, dengar sapaan pengantin" terasa magis dan personal.
- Kartu gelombang suara yang bisa dibagikan (promosi gratis untuk kita).
- Pesan nantinya ikut masuk **film ucapan** dan **buku tamu digital** saat serah terima (produk Serah Terima).

## Kualitas

- Tes di iPad Safari, tablet Android Chrome, dan dengan headset/gagang 3,5 mm.
- Tes dengan internet dimatikan selama 10 menit, lalu dinyalakan lagi. Semua rekaman harus terunggah.
- Ada tampilan kosong, memuat, gagal, dan offline. Tombol minimal 44px dan terbaca dari jarak 1 meter.

## Urutan kerja

1. Prototipe rekam → simpan lokal → putar ulang di satu tablet (tanpa server).
2. Antrean offline + unggah ke R2 (Edge Function `r2-sign`) + tabel `audio_messages`.
3. QR dengar ulang + kartu gelombang suara.
4. Halaman pemilik & halaman pengantin.
5. Mode kios, tema per acara, uji coba lengkap. Panduan pasang untuk pemilik: cara menyiapkan tablet di acara, langkah demi langkah dengan foto.
