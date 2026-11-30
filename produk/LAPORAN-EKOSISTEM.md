# Laporan Ekosistem · 30 Nov 2026, 15:45

Pemeriksaan baca-saja terhadap `KONVENSI.md`. Tidak ada file produk yang diubah. Pesan di bawah bisa ditempel ke chat masing-masing produk.

## Ringkas

| Produk | Pakai events/guests bersama | Tema dari acara | Unggah lewat r2-sign | Kredit "dibuat oleh dua kenari" | Izin tamu | Offline |
|---|---|---|---|---|---|---|
| Undangan Digital | pemilik tabel | ya | (tidak perlu) | ya | ya | (tidak perlu) |
| Telepon Pesan Suara | **belum** (belum ada SQL) | ya | ya | ya | ya | ya |
| iPadBooth Acara | ya | ya | ya | ya | ya | ya |
| QR Digicam | **belum** (belum ada SQL) | ya | ya | ya | ya | ya |
| Buku Tamu Digital | ya (pakai `wishes`) | ya | ya | ya | ya | **belum** |
| Serah Terima | ya | ya | (skrip laptop) | ya | ya | (tidak perlu) |

Tidak ditemukan kunci rahasia (service_role / secret) di kode website mana pun.

## Yang perlu diperbaiki

### 1. iPadBooth: dua tabel perangkat yang dobel (penting)
Ada tabel bersama `event_devices` di `produk/bersama/supabase/perangkat.sql`, tapi iPadBooth membuat tabel sendiri `booth_devices`. Akibatnya, kru harus mendaftarkan tablet dua kali di sistem yang berbeda.

> Pesan untuk chat iPadBooth: "Pakai tabel bersama `public.event_devices` dari `produk/bersama/supabase/perangkat.sql`, bukan `booth_devices`. Ganti `booth_photos.device_id` supaya merujuk ke `event_devices(id)`, lalu hapus `booth_devices` dari `booth.sql`."

### 2. Telepon Pesan Suara: belum tersambung ke data acara
Belum ada file SQL, jadi belum ada tabel `audio_messages` yang merujuk ke `events`/`guests`.

> Pesan untuk chat Telepon Pesan Suara: "Buat `produk/telepon-pesan-suara/supabase/audio.sql` sesuai PROMPT. Tabel `audio_messages` harus merujuk ke `public.events(id)` dan `public.guests(id)`, dan perangkat memakai `public.event_devices` dari `produk/bersama/supabase/perangkat.sql`."

### 3. QR Digicam: belum tersambung ke data acara
Sama seperti nomor 2, belum ada `digicam_photos`.

> Pesan untuk chat QR Digicam: "Buat `produk/qr-digicam/supabase/digicam.sql`. Tabel `digicam_photos` harus merujuk ke `public.events(id)`, dengan RPC `register_photo` dan `get_slideshow`, dan RLS wajib."

### 4. Buku Tamu Digital: formulir ucapan belum tahan sinyal putus
Ucapan yang dikirim saat sinyal hilang di gedung akan gagal.

> Pesan untuk chat Buku Tamu Digital: "Simpan ucapan yang gagal terkirim di IndexedDB dan kirim ulang otomatis saat online, seperti di KONVENSI bagian Hari acara."

## Urutan menjalankan SQL nanti (satu project Supabase `dua-kenari`)

1. `produk/undangan-digital/supabase/schema.sql` (events, guests, rsvps, wishes)
2. `produk/bersama/supabase/perangkat.sql` (event_devices)
3. `produk/ipadbooth-acara/supabase/booth.sql`
4. `produk/buku-tamu-digital/supabase/guestbook.sql`
5. `produk/serah-terima/supabase/delivery.sql`
6. (menyusul) `telepon-pesan-suara/supabase/audio.sql`, `qr-digicam/supabase/digicam.sql`

## Catatan Supabase

Project `dua-kenari` **belum bisa dibuat**: akun Supabase sudah memakai 2 project gratis (Kolam-koi dan aplikasi keuangan dengan 67 transaksi), dan keduanya sedang dipakai sehingga tidak disentuh. Pilihan ada di laporan akhir ke pemilik.
