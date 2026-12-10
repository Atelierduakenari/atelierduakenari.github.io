-- Wawancara Tamu · mode Podcast + izin TV + detak perangkat. Atelier Dua Kenari.
-- Urutan: ... → booth.sql → wawancara.sql → file ini. Aman dijalankan ulang.
-- JALANKAN DULU sebelum kode cabang claude/wawancara-podcast naik ke main. Panggilan lama (11 argumen) tetap jalan.
-- UU PDP: izin_tv terpisah, bawaan false. Hanya klip berizin TV, tampil, dan tidak diminta hapus yang diputar di TV acara.

alter table public.booth_interviews add column if not exists izin_tv boolean not null default false;
alter table public.booth_interviews add column if not exists mode text not null default 'biasa';
alter table public.booth_interviews drop constraint if exists booth_interviews_mode_check;
alter table public.booth_interviews add constraint booth_interviews_mode_check check (mode in ('biasa', 'podcast'));

-- Ganti fungsi lama dengan versi berargumen tambahan (berbawaan), supaya antrean offline lama tetap bisa dicatat.
drop function if exists public.wawancara_add(text,text,uuid,text,text,text,text,numeric,boolean,boolean,timestamptz);
create or replace function public.wawancara_add(p_slug text, p_code text, p_id uuid, p_r2_key text, p_pertanyaan text,
  p_nama text, p_hubungan text, p_durasi numeric, p_izin_pengantin boolean, p_izin_promosi boolean, p_taken_at timestamptz,
  p_izin_tv boolean default false, p_mode text default 'biasa')
returns boolean language plpgsql security definer set search_path = public as $$
declare x record;
begin
  select * into x from booth__device(p_slug, p_code);
  if x.device_id is null then raise exception 'Kode perangkat salah'; end if;
  if not exists (select 1 from events e where e.id = x.event_id and e.config->'paket' ? 'wawancara-tamu') then
    raise exception 'Wawancara Tamu tidak termasuk paket acara ini'; end if;
  if p_izin_pengantin is not true then raise exception 'Izin tamu belum diberikan'; end if;
  if coalesce(p_mode, 'biasa') not in ('biasa', 'podcast') then raise exception 'mode tidak dikenal'; end if;
  if p_r2_key !~ ('^events/' || p_slug || '/ipadbooth-acara/[0-9]{4}-[0-9]{2}-[0-9]{2}/[A-Za-z0-9-]{8,64}\.(webm|mp4)$') then
    raise exception 'Lokasi file tidak valid'; end if;
  insert into booth_interviews(id, event_id, device_id, r2_key, pertanyaan, nama_tamu, hubungan, durasi,
                               izin_pengantin, izin_promosi, izin_tv, mode, taken_at)
  values (p_id, x.event_id, x.device_id, p_r2_key, left(p_pertanyaan, 300), nullif(left(trim(p_nama), 80), ''),
          nullif(p_hubungan, ''), least(greatest(coalesce(p_durasi, 0), 0), 120), true, coalesce(p_izin_promosi, false),
          coalesce(p_izin_tv, false), coalesce(p_mode, 'biasa'), least(coalesce(p_taken_at, now()), now()))
  on conflict (id) do nothing;
  return true;
end $$;

-- TV acara: foto booth (seperti sebelumnya) + video wawancara/podcast yang tamunya mengizinkan TV.
-- Video punya kind 'video' dan layout = mode ('podcast'/'biasa'). Nama tamu SENGAJA tidak dikirim: fungsi ini terbuka
-- untuk siapa saja yang tahu slug acara (tanpa kode), jadi tidak boleh membocorkan data pribadi tamu.
create or replace function public.booth_slideshow(p_slug text, p_since timestamptz default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with ev as (select id from events where slug = p_slug and status = 'live' and config #> '{paket,ipadbooth-acara}' is not null),
  v as (select i.* from booth_interviews i join ev on ev.id = i.event_id),
  vok as (select * from v where izin_tv and status = 'tampil' and delete_requested_at is null)
  select case when not exists (select 1 from ev) then null else jsonb_build_object(
    'now', now(),
    'total', (select count(*) from booth_photos p join ev on ev.id = p.event_id where p.status = 'tampil' and p.kind = 'foto')
             + (select count(*) from vok),
    'items', coalesce((select jsonb_agg(x order by x.at) from (
       (select p.id, p.r2_key, p.layout, 'foto' as kind, p.created_at as at from booth_photos p join ev on ev.id = p.event_id
        where p.status = 'tampil' and p.kind = 'foto' and p.created_at > coalesce(p_since, '-infinity')
        order by p.created_at desc limit 200)
       union all
       (select id, r2_key, mode, 'video', created_at from vok
        where created_at > coalesce(p_since, '-infinity') order by created_at desc limit 60)) x), '[]'),
    'hidden', coalesce((select jsonb_agg(h.id) from (
       (select p.id from booth_photos p join ev on ev.id = p.event_id where p.status <> 'tampil' order by p.created_at desc limit 2000)
       union all
       (select id from v where not izin_tv or status <> 'tampil' or delete_requested_at is not null order by created_at desc limit 2000)) h), '[]')
  ) end;
$$;

-- ---------- Detak perangkat → dasbor pemilik ----------
-- iPad kru melapor isi antrean kirim tiap menit, supaya pemilik tahu bila ada klip tertahan (tanpa membuka iPad).
create table if not exists public.booth_device_status (
  device_id uuid primary key references public.event_devices(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  alat text not null default 'wawancara' check (alat ~ '^[a-z-]{2,20}$'),
  menunggu int not null default 0 check (menunggu between 0 and 10000),
  gagal int not null default 0 check (gagal between 0 and 10000),
  galat text check (char_length(galat) <= 200),
  tertua_at timestamptz,               -- klip tertua yang belum terkirim (null = antrean kosong)
  seen_at timestamptz not null default now()
);
alter table public.booth_device_status enable row level security;
revoke all on public.booth_device_status from anon;
drop policy if exists owner_booth_device_status on public.booth_device_status;
create policy owner_booth_device_status on public.booth_device_status for select to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

create or replace function public.booth_detak(p_slug text, p_code text, p_alat text, p_menunggu int, p_gagal int,
  p_galat text, p_tertua timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
declare x record;
begin
  select * into x from booth__device(p_slug, p_code);
  if x.device_id is null then return false; end if;
  insert into booth_device_status(device_id, event_id, alat, menunggu, gagal, galat, tertua_at, seen_at)
  values (x.device_id, x.event_id, case when p_alat ~ '^[a-z-]{2,20}$' then p_alat else 'wawancara' end,
          least(greatest(coalesce(p_menunggu, 0), 0), 10000), least(greatest(coalesce(p_gagal, 0), 0), 10000),
          left(nullif(p_galat, ''), 200), least(p_tertua, now()), now())
  on conflict (device_id) do update set alat = excluded.alat, menunggu = excluded.menunggu, gagal = excluded.gagal,
    galat = excluded.galat, tertua_at = excluded.tertua_at, seen_at = excluded.seen_at;
  return true;
end $$;

revoke all on function public.wawancara_add(text,text,uuid,text,text,text,text,numeric,boolean,boolean,timestamptz,boolean,text),
  public.booth_detak(text,text,text,int,int,text,timestamptz) from public;
grant execute on function public.wawancara_add(text,text,uuid,text,text,text,text,numeric,boolean,boolean,timestamptz,boolean,text),
  public.booth_detak(text,text,text,int,int,text,timestamptz), public.booth_slideshow(text,timestamptz) to anon, authenticated;
