-- PINDAH DATA KENARI · langkah 3 dari 4 · project "Usaha Koi & Kenari", setelah kiriman langkah 2 masuk ke kenari._impor.
-- Salinan dimasukkan ke tabel schema kenari. Semua-atau-tidak-sama-sekali: kalau ada yang janggal, tidak ada yang berubah.
-- Akun lama dicocokkan lewat email dengan akun di project ini. Akun yang belum ada dibuat dulu (Authentication > Add user).
-- Isi bawaan bundel (acara contoh, draf Cek Barang) pada tabel yang punya data lama diganti oleh data lama.
do $$
declare
  peta jsonb; hilang text; yatim text; sisa text[]; urut text[] := '{}'; maju boolean;
  t text; k text; baris jsonb; kolom text; lebih text; n int; laporan text := '';
begin
  if to_regclass('kenari._impor') is null or not exists (select 1 from kenari._impor where bagian = 'auth') then
    raise exception 'Kiriman dari project lama belum masuk (langkah 2)';
  end if;
  -- Tabel lama yang berisi tetapi tidak ada di schema kenari: berhenti, supaya tidak ada data yang tertinggal diam-diam.
  select string_agg(substr(bagian, 7), ', ') into yatim from kenari._impor
   where bagian like 'tabel:%' and jsonb_array_length(isi) > 0 and to_regclass('kenari.' || quote_ident(substr(bagian, 7))) is null;
  if yatim is not null then raise exception 'Tabel lama berisi data tetapi belum ada di schema kenari: %', yatim; end if;

  -- Akun: id lama -> id di project ini, lewat email. Setiap id yang dipakai data lama wajib punya pasangan.
  select coalesce(jsonb_object_agg(a->>'id', u.id), '{}'::jsonb) into peta
    from jsonb_array_elements((select isi from kenari._impor where bagian = 'auth')) a join auth.users u on lower(u.email) = a->>'email';
  select string_agg(distinct coalesce(a->>'email', x.v), ', ') into hilang
    from (select r->>att.attname::text v
            from kenari._impor i
            join pg_constraint c on c.contype = 'f' and c.confrelid = 'auth.users'::regclass
                                and c.conrelid = to_regclass('kenari.' || quote_ident(substr(i.bagian, 7)))
            join pg_attribute att on att.attrelid = c.conrelid and att.attnum = c.conkey[1]
            cross join jsonb_array_elements(i.isi) r
           where i.bagian like 'tabel:%') x
    left join jsonb_array_elements((select isi from kenari._impor where bagian = 'auth')) a on a->>'id' = x.v
   where x.v is not null and not peta ? x.v;
  if hilang is not null then raise exception 'Akun ini belum ada di project Usaha. Buat dulu (Authentication > Add user), lalu ulangi: %', hilang; end if;

  -- Urutan: tabel induk (foreign key) lebih dulu.
  sisa := array(select substr(bagian, 7) from kenari._impor where bagian like 'tabel:%' and jsonb_array_length(isi) > 0
                 and to_regclass('kenari.' || quote_ident(substr(bagian, 7))) is not null order by 1);
  loop
    exit when cardinality(sisa) = 0;
    maju := false;
    foreach t in array sisa loop
      if not exists (select 1 from pg_constraint c where c.contype = 'f' and c.conrelid = ('kenari.' || quote_ident(t))::regclass
                      and c.confrelid <> c.conrelid and c.confrelid in (select ('kenari.' || quote_ident(s))::regclass from unnest(sisa) s)) then
        urut := urut || t; sisa := array_remove(sisa, t); maju := true;
      end if;
    end loop;
    if not maju then raise exception 'Urutan tabel melingkar: %', sisa; end if;
  end loop;

  -- Kosongkan isi bawaan dari anak ke induk, trigger produk dimatikan sementara (log, penjaga, cap waktu).
  foreach t in array coalesce((select array_agg(x order by o desc) from unnest(urut) with ordinality u(x, o)), '{}') loop
    execute format('alter table kenari.%I disable trigger user', t);
    execute format('delete from kenari.%I', t);
  end loop;

  foreach t in array urut loop
    baris := (select i.isi from kenari._impor i where i.bagian = 'tabel:' || t);
    for k in select att.attname from pg_constraint c join pg_attribute att on att.attrelid = c.conrelid and att.attnum = c.conkey[1]
              where c.contype = 'f' and c.conrelid = ('kenari.' || quote_ident(t))::regclass and c.confrelid = 'auth.users'::regclass loop
      baris := (select jsonb_agg(case when r->>k is null then r else jsonb_set(r, array[k], peta->(r->>k)) end) from jsonb_array_elements(baris) r);
    end loop;
    select string_agg(quote_ident(a.attname), ', ' order by a.attnum) into kolom
      from pg_attribute a where a.attrelid = ('kenari.' || quote_ident(t))::regclass and a.attnum > 0 and not a.attisdropped
       and a.attgenerated = '' and exists (select 1 from jsonb_array_elements(baris) r where r ? a.attname::text);
    select string_agg(distinct j.key, ', ') into lebih from jsonb_array_elements(baris) r, jsonb_object_keys(r) j(key)
     where not exists (select 1 from pg_attribute a where a.attrelid = ('kenari.' || quote_ident(t))::regclass and a.attname = j.key and not a.attisdropped);
    execute format('insert into kenari.%1$I (%2$s) overriding system value select %2$s from jsonb_populate_recordset(null::kenari.%1$I, $1)', t, kolom) using baris;
    get diagnostics n = row_count;
    if n <> jsonb_array_length(baris) then raise exception 'Jumlah baris % tidak cocok: % dari %', t, n, jsonb_array_length(baris); end if;
    execute format('alter table kenari.%I enable trigger user', t);
    laporan := laporan || format('%s %s; ', t, n) || case when lebih is null then '' else format('(kolom lama tidak dipakai: %s) ', lebih) end;
    for k in select a.attname from pg_attribute a where a.attrelid = ('kenari.' || quote_ident(t))::regclass and a.attnum > 0
              and not a.attisdropped and pg_get_serial_sequence('kenari.' || quote_ident(t), a.attname) is not null loop
      execute format('select setval(%L, coalesce((select max(%I) from kenari.%I), 0) + 1, false)',
                     pg_get_serial_sequence('kenari.' || quote_ident(t), k), k, t);
    end loop;
  end loop;

  insert into kenari._impor(bagian, isi) values ('laporan', jsonb_build_object('teks', laporan, 'akun_dipetakan', (select count(*) from jsonb_object_keys(peta))))
    on conflict (bagian) do update set isi = excluded.isi, diterima = now();
end $$;
select isi->>'teks' as laporan, isi->>'akun_dipetakan' as akun from kenari._impor where bagian = 'laporan';
