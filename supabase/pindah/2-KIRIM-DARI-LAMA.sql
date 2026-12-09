-- PINDAH DATA KENARI · langkah 2 dari 4 · jalankan di SQL Editor project LAMA "dua-kenari" (vbeueqssgurlxbtbdxtg), lalu Run.
-- Hanya MEMBACA data lama lalu mengirim salinannya ke project "Usaha Koi & Kenari". Tidak ada data lama yang diubah atau dihapus.
-- Tanpa kata sandi: kunci di bawah hanya untuk pindahan ini dan mati sendiri setelah beberapa hari.
-- __URL__, __KEY__ (kunci publik project Usaha), dan __KUNCI__ diisi Claude saat memberikan file ini; versi di GitHub sengaja kosong.
create extension if not exists http with schema extensions;

-- [bagian] Isi setiap tabel public, akun (id + email saja, tanpa kata sandi), dan daftar isi database untuk dicocokkan.
create or replace function pg_temp.kenari_bagian() returns table (bagian text, isi jsonb) language plpgsql as $f$
declare t record;
begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind in ('r', 'p') order by 1 loop
    bagian := 'tabel:' || t.relname;
    execute format('select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x', t.relname) into isi;
    return next;
  end loop;
  bagian := 'auth';
  select coalesce(jsonb_agg(jsonb_build_object('id', u.id, 'email', lower(u.email))), '[]'::jsonb) into isi from auth.users u;
  return next;
  bagian := 'inventaris';
  isi := jsonb_build_object(
    'kolom', (select jsonb_object_agg(k.table_name, k.c) from (select table_name, jsonb_agg(column_name::text order by ordinal_position) c
              from information_schema.columns where table_schema = 'public' group by table_name) k),
    'policy', (select jsonb_agg(schemaname || '.' || tablename || '.' || policyname) from pg_policies where schemaname in ('public', 'storage')),
    'trigger', (select jsonb_agg(tgrelid::regclass::text || '.' || tgname) from pg_trigger where not tgisinternal),
    'bucket', (select jsonb_agg(id) from storage.buckets),
    'file_storage', (select count(*) from storage.objects),
    'ekstensi', (select jsonb_agg(extname) from pg_extension));
  return next;
  bagian := 'fungsi_def';
  select coalesce(jsonb_object_agg(p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')', pg_get_functiondef(p.oid)), '{}'::jsonb)
    into isi from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind in ('f', 'p');
  return next;
end $f$;

-- [kirim]
do $$
declare b record; r extensions.http_response; n int := 0;
begin
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT', '120');
  for b in select * from pg_temp.kenari_bagian() loop
    r := extensions.http(('POST', '__URL__/rest/v1/rpc/kenari_terima_impor', array[extensions.http_header('apikey', '__KEY__')],
           'application/json', jsonb_build_object('p_kunci', '__KUNCI__', 'p_bagian', b.bagian, 'p_isi', b.isi)::text)::extensions.http_request);
    if r.status <> 200 or r.content <> '"ok"' then
      raise exception 'Gagal mengirim % (status %): %', b.bagian, r.status, left(r.content, 300);
    end if;
    n := n + 1;
  end loop;
  raise notice 'Terkirim % bagian', n;
end $$;
select 'Selesai: salinan data Kenari sudah terkirim ke project Usaha Koi & Kenari. Kabari Claude.' as hasil;
