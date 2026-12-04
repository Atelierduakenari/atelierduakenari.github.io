-- Membatalkan Cek Barang (Dua Kenari) TANPA menghapus data: fitur dimatikan, tabel & foto tetap tersimpan.
-- Hidupkan lagi: jalankan ulang cek-barang.sql.
drop policy if exists cb_unggah on storage.objects;
drop policy if exists cb_lihat on storage.objects;
revoke execute on function public.cb_data(text), public.cb_mulai(text), public.cb_kirim(text, jsonb), public.cb_kru_baru(text), public.cb_ringkas(date), public.cb__folder_ok(text) from anon, authenticated;
revoke all on public.cb_tas, public.cb_barang, public.cb_jadwal, public.cb_kru, public.cb_unggah, public.cb_cek, public.cb_cek_baris from anon, authenticated;
