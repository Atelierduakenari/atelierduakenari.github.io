-- PINDAH DATA KENARI · langkah 4 dari 4 · project "Usaha Koi & Kenari", setelah langkah 3 diperiksa.
-- Menghapus penerima sementara dan salinan kiriman (datanya sudah ada di tabel kenari; aslinya tetap di project lama).
drop function if exists public.kenari_terima_impor(text, text, jsonb);
drop table if exists kenari._impor;
