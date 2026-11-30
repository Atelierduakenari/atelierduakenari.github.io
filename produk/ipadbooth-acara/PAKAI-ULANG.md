# iPadBooth Acara · apa yang dipakai ulang dari booth toko teh

Sumber: `WEBSITE MEMBER GACHA/website/booth/` (repo `tokotehtjapduakoi.github.io`, branch `main`, commit `20502ac`).
Versi toko teh **tidak disentuh**. Versi acara = salinan di folder ini.

## Disalin apa adanya (±70% kode)

| File toko teh | Isi | Catatan untuk acara |
|---|---|---|
| `inti.js` | layout 300 dpi (9 gaya), filter piksel, teks ID/EN, tanggal WITA, pilih format video | Pakai utuh |
| `kamera.js` | kamera depan/belakang, jepret, rekam video gerak | Pakai utuh |
| `komposisi.js` | rangkai foto + bingkai + pola + footer; struk, kartu, poster, tiket | Tambah: bingkai PNG unggahan, nama pasangan + tanggal, merek kecil "dibuat oleh dua kenari" (bisa dimatikan) |
| `m/memori.*` | halaman QR: unduh, putar ulang, bagikan | Tambah: "foto sedang dikirim" + tombol minta hapus |
| `booth.css`, `booth.js` alur | sambut → persetujuan → gaya → kamera → tinjau → QR; wake lock, timeout diam, menu kru | Tambah mode keliling (1 ketuk mulai, hitung mundur besar, satu tangan) |

## Diganti (beda sistem)

| Toko teh | Acara | Alasan |
|---|---|---|
| Supabase toko teh + login akun kru | Supabase `dua-kenari` + **kode perangkat** per acara | KONVENSI: terpisah dari toko, tanpa akun pemilik di tablet |
| Tabel `booth_*` (sesi, tema, memori) | Satu tabel `booth_photos` + RPC | Tema diambil dari `events.config.theme` / `events.config.booth` |
| Storage Supabase bucket `booth` | Cloudflare R2 lewat Edge Function `r2-sign` | KONVENSI. Catatan: `r2-sign` **belum ada** di produk mana pun, harus dibuat |
| Unggah langsung (butuh sinyal) | Antrean IndexedDB + service worker (PWA) | Sinyal gedung jelek. Booth toko teh belum punya offline sama sekali |

## Dibuang

- Tiket bayar, QRIS, kasir, poin member (`bayar/`, `kasir/`) — tidak relevan untuk acara.
- Kartu Koi diundi server (rarity, serial) — tema koi milik toko teh. Gaya kartu tetap ada, isinya diganti nama pasangan.

## Baru dibuat

1. `supabase/booth.sql` — `booth_photos` + RPC + RLS.
2. Edge Function `r2-sign`.
3. Antrean offline (IndexedDB) + service worker.
4. Galeri acara (sembunyikan foto) + slideshow TV.
5. Editor bingkai tanpa coding di halaman pemilik.
