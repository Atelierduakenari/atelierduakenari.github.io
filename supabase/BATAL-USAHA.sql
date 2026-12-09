-- BATALKAN gabung Kenari di project "Usaha Koi & Kenari". Tabel Tjap Dua Koi tidak disentuh.
-- Data asli Kenari tetap aman di project lama "dua-kenari" (karena itu project lama disimpan minimal 2 minggu).
-- URUTAN WAJIB: hapus dulu "kenari" dari Settings > Data API > Exposed schemas, BARU jalankan file ini.
-- (Schema yang masih terdaftar tetapi sudah dihapus bisa membuat API seluruh project, termasuk Koi, galat.)
drop function if exists public.kenari_terima_impor(text, text, jsonb);
do $$
begin
  if to_regclass('storage.objects') is not null then
    drop policy if exists undangan_pemilik_lihat on storage.objects;
    drop policy if exists undangan_pemilik_tulis on storage.objects;
    drop policy if exists undangan_pemilik_ubah on storage.objects;
    drop policy if exists undangan_pemilik_hapus on storage.objects;
    drop policy if exists kenari_cb_unggah on storage.objects;
    drop policy if exists kenari_cb_lihat on storage.objects;
    begin
      delete from storage.buckets b where b.id in ('undangan', 'kenari-cek-barang')
        and not exists (select 1 from storage.objects o where o.bucket_id = b.id);
    exception when others then
      raise notice 'Bucket undangan / kenari-cek-barang dihapus lewat menu Storage saja: %', sqlerrm;
    end;
  end if;
end $$;
drop schema if exists kenari cascade;
