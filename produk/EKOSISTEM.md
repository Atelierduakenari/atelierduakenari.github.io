# Ekosistem Dua Kenari: perjalanan tamu & pengantin

Diperiksa 10 Des 2026 dari kode (cabang `claude/digicam-ekosistem`). Status "tersambung" berdasarkan isi kode, belum diuji di acara sungguhan.

## Yang sudah sama di semua produk
- Semua produk memakai acara yang sama: `?e=<slug>` lalu `get_event` (tabel `events`, tema `events.config.theme`, paket `events.config.paket`, kredit `events.config.kredit`).
- Kode tamu dari undangan (`?u=`) dipakai ulang hanya oleh check-in Buku Tamu dan Telepon dari jauh.
- Pengecualian: Lagu Acara memakai `?acara=`, Serah Terima tamu memakai `?d=<token>`.

## Perjalanan tamu

| Perpindahan | Status | Tamu harus… | Yang putus | Pemilik perbaikan |
|---|---|---|---|---|
| Undangan → check-in Buku Tamu | tersambung | tunjukkan QR pribadi (`?e&u`) | Kamera scan hanya jalan di browser yang punya BarcodeDetector; di iPad petugas mencari nama | Buku Tamu |
| Undangan → ucapan Buku Tamu (`tulis/`) | putus | mengetik nama lagi | `tulis/` mengirim `p_code: null`; undangan tidak menautkan ke `tulis/` | Buku Tamu (teruskan `u`) |
| Check-in → QR Digicam | putus | scan QR meja lain | Tidak ada tautan dari check-in/meja/TV Buku Tamu ke kamera | Buku Tamu (tautan) |
| Undangan → QR Digicam | putus | scan QR meja | Tidak ada tautan di undangan | Undangan |
| QR Digicam → ucapan Buku Tamu | **diperbaiki** | ketuk "Tulis ucapan" di rol film | (dulu tidak ada tautan) | Digicam ✓ |
| QR Digicam → simpan/bagikan | **diperbaiki** | ketuk foto → "Simpan & bagikan polaroid" | (dulu tidak bisa) | Digicam ✓ |
| QR Digicam → Telepon | putus | jalan ke meja telepon | Tidak perlu tautan (telepon fisik di lokasi) | – |
| Undangan → Telepon dari jauh | tersambung (bersyarat) | – | Hanya bila paket berisi `pesan-jauh` dan tamu punya kode | – |
| Telepon tablet di lokasi | sebagian | mengetik nama | Scan QR undangan disembunyikan di mode sederhana & iPad | Telepon (chat ini, tahap berikut) |
| Telepon → Lagu Acara | putus | – | Lagu Acara memakai `?acara=` bukan `?e=` | Lagu Acara |
| Semua produk → kembali ke undangan | putus | – | Tidak ada tautan "kembali ke undangan" | Undangan (sediakan alamat), lalu tiap produk |

## Perjalanan pengantin & pemilik

| Perpindahan | Status | Yang putus | Pemilik perbaikan |
|---|---|---|---|
| Dasbor → semua produk acara | **diperbaiki** | Lagu Acara (`vinyl-player/kelola/?acara=`) dulu tidak ada di daftar tautan acara | Dasbor ✓ |
| Buku Tamu → kotak suara pengantin | tersambung | – | – |
| Lagu Acara → Serah Terima | putus | Album serah terima hanya booth/digicam/suara; tanpa lagu & buku tamu | Serah Terima (chat ini, perlu SQL) + Lagu Acara + Buku Tamu |
| Buku Tamu → Serah Terima | sebagian | Hanya di halaman demo | Buku Tamu |
| Link tamu Serah Terima (`?d=`) | sebagian | Tidak dibuat dari dasbor, hanya halaman pemilik | Dasbor (chat ini, tahap berikut) |

## Ajakan "Pakai di acara Anda" (menuju website)
- Buku Tamu: ada (`tulis/`).
- QR Digicam: **baru** (rol film + saat rol habis) + tanda kenari.dkandco.id di polaroid.
- Telepon dari jauh: **baru** (tulisan "dua kenari" jadi tautan).
- Serah Terima: **baru** (kenari.dkandco.id di kalimat penutup).
- Undangan & Lagu Acara: belum → Undangan, Lagu Acara.
- Semua ajakan ikut hilang bila `kredit === false` (paket premium), kecuali Serah Terima (kado untuk pengantin).

## Satu QR, satu alur (disepakati dengan chat Buku Tamu, menunggu pilihan pemilik)
- Halaman tulis Buku Tamu dibuka dari Digicam: `?e=<slug>&dc=<kode digicam>&foto=<id foto>` (bukan `k`, itu kode moderasi Buku Tamu).
- Rujukan foto ↔ ucapan di tabel sambungan kecil milik Buku Tamu, bukan kolom baru di `wishes`.
- TV Digicam menarik ucapan dari `gb_tv_feed(p_slug, p_since)`.

## Catatan
- `LAPORAN-EKOSISTEM.md` sudah usang (menyebut SQL telepon & digicam belum ada).
- Kode perangkat belum seragam: Buku Tamu & Telepon memakai `kode.dev`, Digicam memakai `digidev` (sengaja: QR meja digicam dibagikan ke tamu).

## Rencana: Lagu Acara masuk album Serah Terima (dari chat Lagu Acara, 10 Des; belum dikerjakan)
- Sumber: `vinyl_tracks` (event_id, title, artist, duration_ms, mime, bytes, r2_key, cover_key, rights_class, hidden, position); file di R2, dibaca lewat r2-sign product `vinyl-player`.
- Aturan: hanya `hidden=false`; urut `position, created_at`; `personal_private` tidak ikut; `private_event`/`commercial_licensed` ikut dengan label "untuk kenangan pribadi". File tersembunyi dihapus saat serah terima.
- Chat Lagu Acara siap membuat RPC `vinyl_handover_list` bila diminta. Lagu Acara sudah menerima `?e=` di cabang `lagu-acara-ekosistem` (be92b8d).
