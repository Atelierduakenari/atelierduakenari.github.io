-- Pemutar pribadi pemilik (produk/vinyl-player/pribadi/): lagu pribadi di Supabase Storage bucket "pribadi".
-- PRIVAT: tidak ada link publik. Hanya akun pemilik (tabel pemilik) yang bisa melihat, mengunggah, dan menghapus,
-- dan hanya di folder <user id>/ miliknya sendiri. Lagu diputar lewat signed URL 6 jam. Aman diulang.
-- Batalkan: hapus semua file di bucket "pribadi", lalu: delete from storage.buckets where id = 'pribadi';
do $$
begin
  if to_regclass('storage.buckets') is null then return; end if; -- local test database without Supabase Storage
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('pribadi', 'pribadi', false, 31457280, array['audio/mpeg', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'image/jpeg', 'image/png', 'image/webp'])
  on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

  execute 'drop policy if exists pribadi_lihat on storage.objects';
  execute $p$create policy pribadi_lihat on storage.objects for select to authenticated
    using (bucket_id = 'pribadi' and (storage.foldername(name))[1] = auth.uid()::text and public.is_pemilik())$p$;
  execute 'drop policy if exists pribadi_tulis on storage.objects';
  execute $p$create policy pribadi_tulis on storage.objects for insert to authenticated
    with check (bucket_id = 'pribadi' and (storage.foldername(name))[1] = auth.uid()::text and public.is_pemilik())$p$;
  execute 'drop policy if exists pribadi_ubah on storage.objects';
  execute $p$create policy pribadi_ubah on storage.objects for update to authenticated
    using (bucket_id = 'pribadi' and (storage.foldername(name))[1] = auth.uid()::text and public.is_pemilik())
    with check (bucket_id = 'pribadi' and (storage.foldername(name))[1] = auth.uid()::text and public.is_pemilik())$p$;
  execute 'drop policy if exists pribadi_hapus on storage.objects';
  execute $p$create policy pribadi_hapus on storage.objects for delete to authenticated
    using (bucket_id = 'pribadi' and (storage.foldername(name))[1] = auth.uid()::text and public.is_pemilik())$p$;
end $$;
