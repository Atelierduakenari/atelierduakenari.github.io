-- Cek Barang Rutin · Atelier Dua Kenari
-- Kru mengecek isi tiap tas/kotak alat (Ada / Rusak / Hilang) lalu memotret isinya; pemilik membandingkan dengan foto patokan.
-- Jalankan SETELAH produk/undangan-digital/supabase/schema.sql (butuh events + is_pemilik).
-- Supabase > SQL Editor > tempel > Run. Aman diulang. Tidak menghapus tabel atau data. Batalkan: BATAL-cek-barang.sql.
-- Daftar barang awal diisi sebagai DRAF (lihat bagian Draf di bawah); pemilik mengoreksinya di produk/cek-barang/pemilik.html.
-- Kru TIDAK punya akun: pemilik membuat kode kru (satu per orang). Nama kru disimpan di database, bukan di kode.

create extension if not exists pgcrypto with schema extensions;

-- ---------- Tabel ----------
create table if not exists public.cb_tas (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(btrim(nama)) between 1 and 60),
  tempat text not null default '' check (char_length(tempat) <= 80),        -- di mana tas disimpan
  urut int not null default 0,
  foto_patokan text check (foto_patokan ~ '^patokan/[0-9a-f-]{36}-[0-9]{1,15}\.jpg$'),
  arsip boolean not null default false,                                      -- tidak dihapus, cukup diarsipkan
  dibuat timestamptz not null default now()
);
create table if not exists public.cb_barang (
  id uuid primary key default gen_random_uuid(),
  tas_id uuid not null references public.cb_tas(id),
  nama text not null check (char_length(btrim(nama)) between 1 and 80),
  jumlah int not null default 1 check (jumlah between 1 and 999),
  catatan text not null default '' check (char_length(catatan) <= 200),
  urut int not null default 0,
  arsip boolean not null default false,
  dibuat timestamptz not null default now()
);
-- Kapan cek dilakukan. harian = wajib tiap hari; tidak harian = wajib di hari yang ada acaranya.
create table if not exists public.cb_jadwal (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(btrim(nama)) between 1 and 40),
  harian boolean not null default false,
  urut int not null default 0,
  aktif boolean not null default true
);
create table if not exists public.cb_kru (
  id uuid primary key default gen_random_uuid(),
  nama text not null check (char_length(btrim(nama)) between 1 and 40),
  kode_hash text not null,
  aktif boolean not null default true,
  dibuat timestamptz not null default now()
);
-- Folder unggah sementara untuk kru (kru tidak login, jadi izin unggah lewat token acak berumur pendek).
create table if not exists public.cb_unggah (
  token text primary key check (token ~ '^t[0-9a-f]{32}$'),
  kru_id uuid not null references public.cb_kru(id),
  sampai timestamptz not null
);
create table if not exists public.cb_cek (
  id uuid primary key,                                  -- dibuat HP: kirim ulang tidak membuat cek dobel
  tas_id uuid not null references public.cb_tas(id),
  jadwal_id uuid references public.cb_jadwal(id),
  jadwal_nama text not null default '',
  event_id uuid references public.events(id) on delete set null,
  oleh_nama text not null,
  oleh_kru uuid references public.cb_kru(id),
  oleh_user uuid,
  foto text not null unique,
  catatan text not null default '' check (char_length(catatan) <= 300),
  waktu timestamptz not null default now(),             -- jam SERVER saat cek diterima
  waktu_hp timestamptz                                  -- jam di HP saat dicek (keterangan saja; HP bisa salah jam)
);
create index if not exists cb_cek_waktu on public.cb_cek (waktu desc);
create index if not exists cb_cek_tas on public.cb_cek (tas_id, waktu desc);
create table if not exists public.cb_cek_baris (
  cek_id uuid not null references public.cb_cek(id),
  barang_id uuid not null references public.cb_barang(id),
  nama text not null,                                   -- salinan nama & jumlah saat dicek
  jumlah int not null,
  ada int not null,
  status text not null check (status in ('ada','rusak','hilang','belum')),
  catatan text not null default '' check (char_length(catatan) <= 200),
  foto text unique,
  primary key (cek_id, barang_id)
);
create index if not exists cb_cek_baris_barang on public.cb_cek_baris (barang_id);

-- Jadwal bawaan (keputusan pemilik). Hanya diisi kalau belum ada jadwal sama sekali; pemilik bisa mengubahnya.
insert into public.cb_jadwal (nama, harian, urut)
select v.nama, false, v.urut from (values ('Sebelum berangkat', 1), ('Setelah pulang acara', 2)) v(nama, urut)
where not exists (select 1 from public.cb_jadwal);

-- ---------- Draf daftar barang awal (Atelier Dua Kenari, dari FITUR-200-TAHAP-2 #88 dan alat iPadBooth / Buku Tamu / Telepon) ----------
-- Aturan pemilik (4 Des 2026, lewat chat PUSAT): Claude mengisi draf supaya pemilik tinggal mengoreksi di layar Atur.
-- Semua tas bertanda "(draf)" dan barangnya "draf, cek ulang". Hanya diisi kalau belum ada tas sama sekali.
-- Foto patokan sengaja kosong sampai ada foto asli. Yang salah: ubah atau Arsipkan di layar Atur.
do $$
declare t uuid;
begin
  if exists (select 1 from public.cb_tas) then return; end if;
    insert into public.cb_tas (nama, tempat, urut) values ('(draf) Tas iPadBooth', '', 0) returning id into t;
    insert into public.cb_barang (tas_id, nama, jumlah, catatan, urut) select t, v.n, v.j, v.c, row_number() over () from (values ('iPad',1,'draf, cek ulang'),('Charger iPad',1,'draf, cek ulang'),('Tripod / stand iPad',1,'draf, cek ulang'),('Ring light',1,'draf, cek ulang'),('Powerbank',1,'draf, cek ulang'),('Kabel roll panjang',1,'draf, cek ulang')) v(n, j, c);
    insert into public.cb_tas (nama, tempat, urut) values ('(draf) Kotak printer foto', '', 1) returning id into t;
    insert into public.cb_barang (tas_id, nama, jumlah, catatan, urut) select t, v.n, v.j, v.c, row_number() over () from (values ('Printer foto',1,'draf, cek ulang'),('Kertas foto (pak)',1,'draf, cek ulang'),('Tinta / ribbon',1,'draf, cek ulang'),('Kabel daya printer',1,'draf, cek ulang')) v(n, j, c);
    insert into public.cb_tas (nama, tempat, urut) values ('(draf) Tas layar TV', '', 2) returning id into t;
    insert into public.cb_barang (tas_id, nama, jumlah, catatan, urut) select t, v.n, v.j, v.c, row_number() over () from (values ('TV layar galeri',1,'draf, cek ulang'),('Kabel HDMI',1,'draf, cek ulang'),('Stand TV',1,'draf, cek ulang'),('Remote TV',1,'draf, cek ulang')) v(n, j, c);
    insert into public.cb_tas (nama, tempat, urut) values ('(draf) Kotak Telepon Pesan Suara', '', 3) returning id into t;
    insert into public.cb_barang (tas_id, nama, jumlah, catatan, urut) select t, v.n, v.j, v.c, row_number() over () from (values ('Gagang telepon',1,'draf, cek ulang'),('Kabel / charger telepon',1,'draf, cek ulang')) v(n, j, c);
    insert into public.cb_tas (nama, tempat, urut) values ('(draf) Kotak Buku Tamu & Digicam', '', 4) returning id into t;
    insert into public.cb_barang (tas_id, nama, jumlah, catatan, urut) select t, v.n, v.j, v.c, row_number() over () from (values ('Tablet meja tamu',1,'draf, cek ulang'),('Stand tablet',1,'draf, cek ulang'),('Papan QR meja',1,'draf, cek ulang'),('Lampu',1,'draf, cek ulang')) v(n, j, c);
end $$;

-- ---------- Hak akses ----------
alter table public.cb_tas enable row level security;
alter table public.cb_barang enable row level security;
alter table public.cb_jadwal enable row level security;
alter table public.cb_kru enable row level security;
alter table public.cb_unggah enable row level security;
alter table public.cb_cek enable row level security;
alter table public.cb_cek_baris enable row level security;
revoke all on public.cb_tas, public.cb_barang, public.cb_jadwal, public.cb_kru, public.cb_unggah, public.cb_cek, public.cb_cek_baris from public, anon, authenticated;
-- Pemilik: atur tas, barang, jadwal langsung (tanpa hak hapus: barang diarsipkan). Riwayat cek hanya dibaca.
grant select, insert, update on public.cb_tas, public.cb_barang, public.cb_jadwal to authenticated;
grant select on public.cb_cek, public.cb_cek_baris to authenticated;
grant select (id, nama, aktif, dibuat), update (nama, aktif) on public.cb_kru to authenticated;
do $$
declare t text;
begin
  foreach t in array array['cb_tas','cb_barang','cb_jadwal','cb_kru','cb_cek','cb_cek_baris'] loop
    execute format('drop policy if exists cb_pemilik on public.%I', t);
    execute format('create policy cb_pemilik on public.%I for all to authenticated using (public.is_pemilik()) with check (public.is_pemilik())', t);
  end loop;
end $$;
-- Kru (anon) tidak menyentuh tabel sama sekali: hanya lewat fungsi di bawah, yang memeriksa kode kru.

-- ---------- Internal ----------
create or replace function public.cb__kru(p_kode text) returns uuid
language sql stable security definer set search_path = public, extensions as $$
  select k.id from cb_kru k
  where k.aktif and char_length(coalesce(p_kode, '')) between 6 and 40
    and k.kode_hash = crypt(lower(btrim(p_kode)), k.kode_hash)
  limit 1
$$;
-- Folder unggah yang sah untuk pemanggil saat ini: pemilik = u-<id akun>, kru = token yang masih berlaku.
create or replace function public.cb__folder_ok(p_folder text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_folder, '') <> '' and (
    (public.is_pemilik() and p_folder = 'u-' || auth.uid()::text)
    or exists (select 1 from cb_unggah u where u.token = p_folder and u.sampai > now()))
$$;
-- Foto milik cek ini: cek/<folder pemanggil>/<id cek>-<n>.jpg, dan berkasnya benar-benar sudah terunggah.
create or replace function public.cb__foto_ok(p_path text, p_cek uuid, p_kru uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(p_path ~ ('^cek/[a-z0-9-]{8,40}/' || p_cek::text || '-[0-9]{1,3}\.jpg$'), false)
    and case when p_kru is null then split_part(p_path, '/', 2) = 'u-' || auth.uid()::text
             else exists (select 1 from cb_unggah u where u.token = split_part(p_path, '/', 2) and u.kru_id = p_kru) end
    and exists (select 1 from storage.objects o where o.bucket_id = 'cek-barang' and o.name = p_path)
$$;
revoke all on function public.cb__kru(text), public.cb__foto_ok(text, uuid, uuid) from public, anon, authenticated;
revoke all on function public.cb__folder_ok(text) from public, anon, authenticated;
grant execute on function public.cb__folder_ok(text) to anon, authenticated;   -- dipakai aturan unggah Storage

-- Siapa yang mengecek: pemilik (akun) atau kru (kode). Gagal = error yang dibaca HP sebagai "kode salah".
create or replace function public.cb__siapa(p_kode text, out kru uuid, out nama text)
language plpgsql stable security definer set search_path = public as $$
begin
  if public.is_pemilik() then nama := 'Pemilik'; return; end if;
  kru := public.cb__kru(p_kode);
  if kru is null then raise exception 'Kode kru salah atau sudah dicabut' using errcode = '28000'; end if;
  select k.nama into nama from cb_kru k where k.id = kru;
end $$;
revoke all on function public.cb__siapa(text) from public, anon, authenticated;

-- ---------- Untuk kru ----------
-- Daftar tas aktif + barangnya, jadwal, dan acara dekat (untuk dikaitkan ke cek).
create or replace function public.cb_data(p_kode text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s record;
begin
  s := public.cb__siapa(p_kode);
  return jsonb_build_object(
    'nama', s.nama, 'sekarang', now(),
    'jadwal', (select coalesce(jsonb_agg(jsonb_build_object('id', j.id, 'nama', j.nama) order by j.urut, j.nama), '[]') from cb_jadwal j where j.aktif),
    'tas', (select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'nama', t.nama, 'tempat', t.tempat,
              'terakhir', (select max(c.waktu) from cb_cek c where c.tas_id = t.id),
              'barang', (select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'nama', b.nama, 'jumlah', b.jumlah, 'catatan', b.catatan) order by b.urut, b.nama), '[]')
                           from cb_barang b where b.tas_id = t.id and not b.arsip)) order by t.urut, t.nama), '[]')
            from cb_tas t where not t.arsip),
    'acara', (select coalesce(jsonb_agg(jsonb_build_object('id', e.id,
                'nama', coalesce(nullif(array_to_string(array(select jsonb_array_elements_text(case when jsonb_typeof(e.config->'names') = 'array' then e.config->'names' else '[]' end)), ' & '), ''), e.slug),
                'tanggal', e.config->>'date') order by e.config->>'date'), '[]')
              from events e
              where e.status <> 'archived' and e.config->>'date' ~ '^\d{4}-\d{2}-\d{2}'
                and (left(e.config->>'date', 10))::date between (now() at time zone 'Asia/Makassar')::date - 2 and (now() at time zone 'Asia/Makassar')::date + 7));
end $$;

-- Izin unggah foto: folder sementara (3 jam). Pemilik memakai folder akunnya sendiri.
create or replace function public.cb_mulai(p_kode text default null) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare s record; v text;
begin
  s := public.cb__siapa(p_kode);
  if s.kru is null then return 'u-' || auth.uid()::text; end if;
  if (select count(*) from cb_unggah where kru_id = s.kru and sampai > now()) >= 20 then raise exception 'Terlalu banyak percobaan. Tunggu sebentar.'; end if;
  v := 't' || encode(gen_random_bytes(16), 'hex');
  insert into cb_unggah (token, kru_id, sampai) values (v, s.kru, now() + interval '3 hours');
  return v;
end $$;

-- Kirim satu cek. p_cek = {id, tas, jadwal, acara, foto, catatan, waktu_hp, dimuat, barang:[{id, status, ada, catatan, foto}]}.
-- Semua diperiksa di sini: barang milik tas, status, jumlah, catatan & foto barang rusak, foto benar-benar terunggah.
-- Kirim ulang id yang sama -> {status:'sudah'} tanpa membuat cek kedua.
create or replace function public.cb_kirim(p_kode text, p_cek jsonb) returns jsonb
language plpgsql volatile security definer set search_path = public as $$
declare
  s record; v_id uuid; v_tas uuid; v_jad uuid; v_jnama text := ''; v_event uuid; v_foto text; v_hp timestamptz; v_dimuat timestamptz;
  v_baris jsonb; b record; x jsonb; v_status text; v_ada int; v_cat text; v_fb text; v_waktu timestamptz;
begin
  s := public.cb__siapa(p_kode);
  if jsonb_typeof(p_cek) <> 'object' then raise exception 'Data cek tidak sah'; end if;
  v_id := (p_cek->>'id')::uuid;
  perform pg_advisory_xact_lock(hashtext('cb_kirim:' || v_id::text));
  select c.waktu into v_waktu from cb_cek c where c.id = v_id;
  if found then return jsonb_build_object('status', 'sudah', 'waktu', v_waktu); end if;

  select t.id into v_tas from cb_tas t where t.id = (p_cek->>'tas')::uuid and not t.arsip;
  if v_tas is null then raise exception 'Tas tidak ditemukan atau sudah diarsipkan'; end if;
  if nullif(p_cek->>'jadwal', '') is not null then
    select j.id, j.nama into v_jad, v_jnama from cb_jadwal j where j.id = (p_cek->>'jadwal')::uuid;
    if v_jad is null then raise exception 'Jadwal tidak ditemukan'; end if;
  end if;
  if nullif(p_cek->>'acara', '') is not null then
    select e.id into v_event from events e where e.id = (p_cek->>'acara')::uuid;
    if v_event is null then raise exception 'Acara tidak ditemukan'; end if;
  end if;
  v_foto := p_cek->>'foto';
  if not public.cb__foto_ok(v_foto, v_id, s.kru) then raise exception 'Foto isi tas belum terunggah'; end if;
  begin v_hp := (p_cek->>'waktu_hp')::timestamptz; exception when others then v_hp := null; end;
  if v_hp is not null and abs(extract(epoch from now() - v_hp)) > 30 * 86400 then v_hp := null; end if;
  begin v_dimuat := (p_cek->>'dimuat')::timestamptz; exception when others then v_dimuat := null; end;
  v_baris := coalesce(p_cek->'barang', '[]');
  if jsonb_typeof(v_baris) <> 'array' or jsonb_array_length(v_baris) > 300 then raise exception 'Daftar barang tidak sah'; end if;

  insert into cb_cek (id, tas_id, jadwal_id, jadwal_nama, event_id, oleh_nama, oleh_kru, oleh_user, foto, catatan, waktu_hp)
  values (v_id, v_tas, v_jad, coalesce(v_jnama, ''), v_event, s.nama, s.kru, case when s.kru is null then auth.uid() end,
          v_foto, left(btrim(coalesce(p_cek->>'catatan', '')), 300), v_hp)
  returning waktu into v_waktu;

  for b in select * from cb_barang where tas_id = v_tas and not arsip order by urut, nama loop
    x := (select e from jsonb_array_elements(v_baris) e where e->>'id' = b.id::text limit 1);
    if x is null then
      -- barang yang ditambahkan pemilik SETELAH kru membuka daftar: dicatat "belum dicek", cek tetap diterima
      if v_dimuat is not null and b.dibuat > v_dimuat then
        insert into cb_cek_baris (cek_id, barang_id, nama, jumlah, ada, status) values (v_id, b.id, b.nama, b.jumlah, 0, 'belum');
        continue;
      end if;
      raise exception 'Barang belum dicentang: %', b.nama;
    end if;
    v_status := x->>'status';
    if v_status is null or v_status not in ('ada', 'rusak', 'hilang') then raise exception 'Status barang tidak sah: %', b.nama; end if;
    if v_status = 'hilang' then v_ada := 0;
    else
      begin v_ada := coalesce((x->>'ada')::int, b.jumlah); exception when others then raise exception 'Jumlah tidak sah: %', b.nama; end;
      if v_ada < 0 or v_ada > b.jumlah then raise exception 'Jumlah % harus 0 sampai %', b.nama, b.jumlah; end if;
      if v_status = 'ada' and v_ada = 0 then v_status := 'hilang'; end if;
    end if;
    v_cat := left(btrim(coalesce(x->>'catatan', '')), 200);
    v_fb := null;
    if v_status = 'rusak' then
      if v_cat = '' then raise exception 'Tulis catatan untuk barang rusak: %', b.nama; end if;
      v_fb := x->>'foto';
      if not public.cb__foto_ok(v_fb, v_id, s.kru) or v_fb = v_foto then raise exception 'Foto barang rusak belum ada: %', b.nama; end if;
    end if;
    insert into cb_cek_baris (cek_id, barang_id, nama, jumlah, ada, status, catatan, foto) values (v_id, b.id, b.nama, b.jumlah, v_ada, v_status, v_cat, v_fb);
  end loop;
  return jsonb_build_object('status', 'baru', 'waktu', v_waktu);
end $$;

-- ---------- Untuk pemilik ----------
-- Kode kru baru. Kode hanya tampil sekali; yang disimpan hanya hash-nya.
create or replace function public.cb_kru_baru(p_nama text) returns text
language plpgsql volatile security definer set search_path = public, extensions as $$
declare v text;
begin
  if not public.is_pemilik() then raise exception 'Khusus pemilik'; end if;
  if char_length(btrim(coalesce(p_nama, ''))) not between 1 and 40 then raise exception 'Nama kru 1 sampai 40 huruf'; end if;
  v := lower(substr(translate(encode(gen_random_bytes(12), 'base64'), '+/=01lIoO', ''), 1, 8));
  insert into cb_kru (nama, kode_hash) values (btrim(p_nama), crypt(v, gen_salt('bf')));
  return v;
end $$;

-- Ringkasan satu hari (WITA): cek hari itu, tas yang belum dicek, barang yang bermasalah (status terakhirnya).
create or replace function public.cb_ringkas(p_tanggal date default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v_hari date := coalesce(p_tanggal, (now() at time zone 'Asia/Makassar')::date); v_ada_acara boolean;
begin
  if not public.is_pemilik() then raise exception 'Khusus pemilik'; end if;
  v_ada_acara := exists (select 1 from events e where e.status <> 'archived' and e.config->>'date' ~ '^\d{4}-\d{2}-\d{2}' and left(e.config->>'date', 10)::date = v_hari);
  return jsonb_build_object(
    'hari', v_hari,
    'cek', (select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'tas', t.nama, 'tas_id', t.id, 'jadwal', c.jadwal_nama, 'oleh', c.oleh_nama,
              'waktu', c.waktu, 'waktu_hp', c.waktu_hp, 'foto', c.foto, 'patokan', t.foto_patokan, 'catatan', c.catatan,
              'acara', (select coalesce(nullif(array_to_string(array(select jsonb_array_elements_text(case when jsonb_typeof(e.config->'names') = 'array' then e.config->'names' else '[]' end)), ' & '), ''), e.slug) from events e where e.id = c.event_id),
              'masalah', (select coalesce(jsonb_agg(jsonb_build_object('nama', r.nama, 'status', r.status, 'ada', r.ada, 'jumlah', r.jumlah, 'catatan', r.catatan, 'foto', r.foto) order by r.nama), '[]')
                          from cb_cek_baris r where r.cek_id = c.id and (r.status <> 'ada' or r.ada < r.jumlah)),
              'jml', (select count(*) from cb_cek_baris r where r.cek_id = c.id)) order by c.waktu desc), '[]')
            from cb_cek c join cb_tas t on t.id = c.tas_id
            where (c.waktu at time zone 'Asia/Makassar')::date = v_hari),
    'belum', (select coalesce(jsonb_agg(jsonb_build_object('tas', t.nama, 'jadwal', j.nama) order by j.urut, t.urut, t.nama), '[]')
              from cb_jadwal j cross join cb_tas t
              where j.aktif and not t.arsip and (j.harian or v_ada_acara)
                and not exists (select 1 from cb_cek c where c.tas_id = t.id and c.jadwal_id = j.id and (c.waktu at time zone 'Asia/Makassar')::date = v_hari)),
    'masalah', (select coalesce(jsonb_agg(m order by m->>'waktu' desc), '[]') from (
                 select jsonb_build_object('barang', b.nama, 'tas', t.nama, 'status', r.status, 'ada', r.ada, 'jumlah', r.jumlah,
                          'catatan', r.catatan, 'foto', r.foto, 'oleh', c.oleh_nama, 'waktu', c.waktu) m
                 from cb_barang b join cb_tas t on t.id = b.tas_id
                 cross join lateral (select r2.*, c2.waktu from cb_cek_baris r2 join cb_cek c2 on c2.id = r2.cek_id
                                     where r2.barang_id = b.id and r2.status <> 'belum' order by c2.waktu desc limit 1) r
                 join cb_cek c on c.id = r.cek_id
                 where not b.arsip and not t.arsip and (r.status <> 'ada' or r.ada < r.jumlah)) q));
end $$;

revoke all on function public.cb_data(text), public.cb_mulai(text), public.cb_kirim(text, jsonb), public.cb_kru_baru(text), public.cb_ringkas(date) from public, anon, authenticated;
grant execute on function public.cb_data(text), public.cb_mulai(text), public.cb_kirim(text, jsonb) to anon, authenticated;
grant execute on function public.cb_kru_baru(text), public.cb_ringkas(date) to authenticated;

-- ---------- Foto (Supabase Storage, bucket PRIVAT) ----------
-- cek/<folder>/<id cek>-<n>.jpg = foto cek (kru & pemilik). patokan/<id tas>-<waktu>.jpg = foto patokan (pemilik).
-- Hanya pemilik yang bisa melihat (lewat link bertanda tangan). Tidak ada yang bisa mengganti atau menghapus foto.
do $$
begin
  if to_regclass('storage.buckets') is null then return; end if; -- database uji tanpa Storage
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('cek-barang', 'cek-barang', false, 409600, array['image/jpeg'])
  on conflict (id) do update set public = false, file_size_limit = 409600, allowed_mime_types = array['image/jpeg'];
  execute 'drop policy if exists cb_unggah on storage.objects';
  execute $p$create policy cb_unggah on storage.objects for insert to anon, authenticated with check (bucket_id = 'cek-barang' and (
      ((storage.foldername(name))[1] = 'cek' and public.cb__folder_ok((storage.foldername(name))[2]))
      or ((storage.foldername(name))[1] = 'patokan' and public.is_pemilik())))$p$;
  execute 'drop policy if exists cb_lihat on storage.objects';
  execute $p$create policy cb_lihat on storage.objects for select to authenticated using (bucket_id = 'cek-barang' and public.is_pemilik())$p$;
end $$;
