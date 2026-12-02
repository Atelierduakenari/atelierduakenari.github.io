# iPadBooth Acara · status (30 Nov 2026)

Aplikasi: `uji/` (satu aplikasi untuk mode uji & mode acara). `index.html` membuka `uji/`.

## FITUR-200: yang sudah ada
- A1 tema lewat `bersama/tema.js` (+ fallback `tema-preset.json`) · A2/120 kredit & watermark "dk" mati bila `events.config.kredit === false`
- A3 paket `events.config.paket['ipadbooth-acara']` (keliling / stand / keliling-stand, jam, tambahan video & cetak; tanpa paket = nonaktif)
- A4–6 RLS + RPC, r2-sign, `event_devices` (booth.sql, 8/8 tes PGlite) · A7/100 kalimat izin di layar · A8/108 tamu minta hapus (m/)
- A10/98 antrean offline IndexedDB → r2-sign → R2 → booth_photo_add · A11 status sinyal, antrean, sisa sewa, baterai di pojok kamera
- A15 label CONTOH · A17 menu kru dikunci kode perangkat (mode acara), Wake Lock, layar penuh · A18 PWA (manifest, ikon dk, service worker)
- 93 keliling (kamera belakang, 1 foto, hitung 2, ketuk layar untuk mulai) · 94 stand · 95 bingkai ikut tema + motif → pola
- 96 hitung mundur besar · 97 QR tamu · 99 kamera depan/belakang + kamera HP lain · 101 8 gaya cetak
- 102 video gerak berbingkai · 103 bingkai PNG pemilik dari `events.config.booth.frames` (kiosk) · 104 satu tangan · 105 tinjau & ulangi
- 106 galeri + sembunyikan · 107/111 slideshow TV: mode acara = foto semua tablet dari server (booth_gallery + r2-sign get dengan kode perangkat), tanpa sinyal = foto alat ini · 109 cahaya redup (cerahkan otomatis + layar jadi lampu untuk selfie)
- 110 penghitung jam sewa · 113 cetak 4x6 (AirPrint) · 114 kirim link ke WhatsApp tamu · 121 statistik di galeri
- 122 JPEG 0,86 · 123 pengingat baterai (bila browser memberi data) · 125 poster kenangan otomatis

## Belum
- 103 MENUNGGU: unggah bingkai PNG pemilik (r2-sign dengan login pemilik, dikerjakan chat utama setelah Supabase live). Kiosk sudah membaca `booth.frames`.
- 112 stiker per motif · 115 kulit lembut · 116 ganti latar · 117 mode grup · 118 tag nama dari QR undangan · 119 penanda momen · 124 bingkai VIP
- A19 dua bahasa · A20–24 (log, dasbor, cek kesehatan, ekspor, cadangan) milik halaman pemilik bersama

## Diuji (laptop, kamera palsu, server tiruan)
HP→iPad strip 3 · kamera depan · galeri/slideshow · video berbingkai · cetak/WA · mode acara + sinyal putus 2x · halaman tamu (dikirim/unduh/hapus).
Belum diuji di iPad/HP sungguhan dan di Supabase/R2 sungguhan.

## Wawancara Tamu (layanan 'wawancara-tamu', 2026-11-30)
- **DITUNDA 2026-11-30:** pemilik memutuskan layanan ini tanpa aplikasi (kru pakai kamera HP biasa). Kode + wawancara.sql dibiarkan untuk dipakai lagi; wawancara.sql tidak ada di SQL gabungan.
- Halaman kru: `wawancara/?e=<slug>` (masuk dengan kode perangkat; data acara disimpan untuk offline).
- Kartu: bank 20 pertanyaan bawaan (`wawancara/pertanyaan.js`, dari konten/segmen-wawancara-tamu.md) + `config.wawancara.pertanyaan` bila tambahan 'pertanyaan-khusus'. Pertanyaan tampil besar sebagai teleprompter.
- Izin: centang pengantin wajib, centang IG/TikTok bawaan kosong; pengingat anak tidak boleh tampil.
- Rekam: video tegak + suara, kamera belakang (tombol tukar), maks 60 dtk, tinjau/ulang/simpan. Antrean kirim.js → r2-sign PUT → `wawancara_add`.
- Database: `supabase/wawancara.sql` (tabel `booth_interviews`, RPC `wawancara_add`, `wawancara_jumlah`), tes `supabase/tes/uji-wawancara.mjs` (3 lulus).
- Gating: `config.paket['wawancara-tamu']`; penghitung sewa dari `jam`; statistik klip HP ini / acara / boleh IG.
- Belum: uji di HP sungguhan; SQL belum dijalankan di Supabase.

## Warna gaya galeri (2026-12-01, referensi IG pemilik)
- `inti.js` FILTER: Hangat Galeri (bawaan), Marun Malam, Hitam Putih, Kabut Cahaya, Film Krem, Asli. Mesin: titik hitam matte, roll-off sorot, rona bayang/sorot, merah dikuatkan + hijau dikalemkan; efek kanvas glow/vinyet/grain (`efekKanvas`, tanpa ctx.filter).
- Booth: pilihan warna di bawah gaya (pratinjau CSS di kamera + vinyet), diingat per acara; bisa diganti di layar tinjau tanpa foto ulang. Bawaan acara: `events.config.booth.filter`.
- Video gerak: warna lewat ctx.filter (Chrome); Safari tanpa warna.
- Acara contoh tanpa paket booth tetap memakai paket contoh supaya bisa dicoba.
- Pola monogram inisial pengantin (DK_TEMA.pola, sama dengan undangan) samar di latar bingkai cetak; `config.booth.monogram === false` mematikan.

## Gerak & umpan balik (3 Des 2026)
- Kit bersama `produk/bersama/gerak.css` + `gerak.js` (window.DKGerak), warna ikut tema acara. Bisa dipakai layanan lain.
- Setiap ketukan: riak emas di titik sentuh + getar 10 ms. Tombol ditekan mengecil. Pilihan gaya/warna berdenyut.
- Hitung mundur: angka jatuh + cincin emas menyusut. Tombol Mulai "bernapas" saat siap.
- Pakai foto: spinner, lalu segel lilin berinisial pengantin (S&W) + serpih emas. Gagal = pesan merah, bisa diulang.
- Salah isi (kode kru, form pasang, nomor WA, kode di HP kamera): goyang + garis merah + getar.
- Halaman tamu (m/): spinner di Hapus/Bagikan/Coba lagi, pesan sukses. Kurangi gerak dihormati. SW dk-booth-v2.
- Keterbacaan: label "Foto 1 dari 3" kini putih; pesan galat di kotak merah (dulu merah muda di atas krem).
- Tombol "Pakai foto ini" dipindah di atas pilihan warna (dulu di bawah lipatan layar HP).
- Bukti: `screenshot-gerak-sebelum-sesudah.png`.
