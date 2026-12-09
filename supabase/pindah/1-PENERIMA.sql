-- PINDAH DATA KENARI · langkah 1 dari 4 · project "Usaha Koi & Kenari" (trqjrhgtvvfviwcdhccp), SETELAH JALANKAN-DI-USAHA.sql.
-- Membuat penerima sementara: project lama mengirim salinan datanya ke sini lewat satu fungsi berkunci.
-- __HASH__ = sha256 dari kunci sekali pakai, __SAMPAI__ = batas waktu. Keduanya diisi saat dijalankan; kunci aslinya tidak pernah masuk repo.
-- Dihapus lagi di langkah 4 (4-BERSIHKAN.sql).
create table if not exists kenari._impor (
  bagian text primary key,             -- 'tabel:<nama>', 'auth', 'inventaris', 'fungsi_def', 'laporan'
  isi jsonb not null,
  diterima timestamptz not null default now()
);
alter table kenari._impor enable row level security;  -- tanpa policy: hanya fungsi di bawah dan pemilik database yang bisa menyentuhnya
revoke all on kenari._impor from anon, authenticated;

create or replace function public.kenari_terima_impor(p_kunci text, p_bagian text, p_isi jsonb) returns text
language plpgsql security definer set search_path = kenari, extensions as $$
begin
  if now() > timestamptz '__SAMPAI__' then return 'kedaluwarsa'; end if;
  if encode(extensions.digest(coalesce(p_kunci, ''), 'sha256'), 'hex') <> '__HASH__' then return 'kunci salah'; end if;
  if p_bagian !~ '^[a-z0-9_:]{1,80}$' or p_bagian = 'laporan' then return 'bagian salah'; end if;
  insert into _impor(bagian, isi) values (p_bagian, coalesce(p_isi, 'null'::jsonb))
    on conflict (bagian) do update set isi = excluded.isi, diterima = now();
  return 'ok';
end $$;
revoke all on function public.kenari_terima_impor(text, text, jsonb) from public;
grant execute on function public.kenari_terima_impor(text, text, jsonb) to anon;
