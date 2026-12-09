-- iPadBooth Acara · Atelier Dua Kenari
-- Urutan (produk/LAPORAN-EKOSISTEM.md): undangan-digital/supabase/schema.sql → bersama/supabase/perangkat.sql → file ini.
-- Aman dijalankan ulang.
-- Prinsip (KONVENSI.md):
--  * Perangkat booth masuk dengan KODE PERANGKAT bersama (public.event_devices, dibuat pemilik lewat device_new()).
--  * Offline dulu: perangkat membuat sendiri id foto + kode bagikan, jadi QR bisa langsung diberikan sebelum
--    foto terunggah. Halaman hasil menampilkan "sedang dikirim" sampai baris fotonya ada.
--  * Tamu (anon) tidak menyentuh tabel; hanya fungsi di bawah. File ada di R2 lewat Edge Function bersama r2-sign
--    (folder events/<slug>/ipadbooth-acara/...).

create extension if not exists pgcrypto with schema extensions;

-- Versi lama file ini punya tabel sendiri booth_devices; sekarang memakai event_devices bersama.
drop function if exists public.booth_new_device(text,text), public.booth_pair(text,text), public.booth_event(text),
  public.booth_photo_add(text,uuid,text,text,text,text,timestamptz), public.booth_gallery(text,timestamptz),
  public.booth_boleh_unggah(text,text), public.booth_boleh_lihat(text,text), public.booth__device(text);

create table if not exists public.booth_photos (
  id uuid primary key,                  -- dibuat perangkat (offline)
  event_id uuid not null references public.events(id) on delete cascade,
  device_id uuid references public.event_devices(id) on delete set null,
  r2_key text not null unique,
  kind text not null check (kind in ('foto','video')),
  layout text not null check (layout ~ '^[a-z0-9]{2,20}$'),
  share_hash text not null,             -- sha256 kode bagikan di QR tamu
  status text not null default 'tampil' check (status in ('tampil','disembunyikan','dihapus')),
  delete_requested_at timestamptz,      -- tamu minta hapus lewat halaman hasil
  taken_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists booth_photos_event_time on public.booth_photos(event_id, created_at desc);
drop table if exists public.booth_devices cascade;  -- cascade: lepas FK lama dari booth_photos

-- ---------- Row Level Security ----------
alter table public.booth_photos enable row level security;
revoke all on public.booth_photos from anon;
drop policy if exists owner_booth_photos on public.booth_photos;
create policy owner_booth_photos on public.booth_photos for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

-- ---------- Bantuan internal ----------
create or replace function public.booth__sha(p text) returns text language sql immutable
set search_path = public, extensions as $$ select encode(digest(coalesce(p, ''), 'sha256'), 'hex') $$;

-- Perangkat aktif dari kode perangkat bersama (aturan sama dengan device_event, plus id perangkatnya).
create or replace function public.booth__device(p_slug text, p_code text)
returns table(device_id uuid, event_id uuid) language sql stable security definer set search_path = public, extensions as $$
  select d.id, e.id from events e join event_devices d on d.event_id = e.id
  where e.slug = p_slug and e.status = 'live' and not d.revoked
    and (d.produk is null or d.produk = 'ipadbooth-acara')
    and char_length(coalesce(p_code, '')) between 6 and 40 and d.code_hash = crypt(lower(p_code), d.code_hash)
  limit 1;
$$;

-- ---------- Perangkat booth ----------
-- Data acara untuk perangkat: tema dan pengaturan booth ikut events.config (sama dengan undangan).
create or replace function public.booth_event(p_slug text, p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('slug', e.slug, 'style', e.style, 'config', e.config)
  from booth__device(p_slug, p_code) x join events e on e.id = x.event_id;
$$;

-- Catat foto setelah filenya masuk R2 (p_r2_key = key dari r2-sign). Idempoten: antrean offline boleh mengirim ulang.
create or replace function public.booth_photo_add(p_slug text, p_code text, p_id uuid, p_share text, p_r2_key text,
  p_kind text, p_layout text, p_taken_at timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
declare x record;
begin
  select * into x from booth__device(p_slug, p_code);
  if x.device_id is null then raise exception 'Kode perangkat salah'; end if;
  if char_length(coalesce(p_share, '')) not between 16 and 64 then raise exception 'Kode bagikan tidak valid'; end if;
  if p_r2_key !~ ('^events/' || p_slug || '/ipadbooth-acara/[0-9]{4}-[0-9]{2}-[0-9]{2}/[A-Za-z0-9-]{8,64}\.(jpg|webm|mp4)$') then
    raise exception 'Lokasi file tidak valid'; end if;
  insert into booth_photos(id, event_id, device_id, r2_key, kind, layout, share_hash, taken_at)
  values (p_id, x.event_id, x.device_id, p_r2_key, p_kind, p_layout, booth__sha(p_share),
          least(coalesce(p_taken_at, now()), now()))
  on conflict (id) do nothing;
  return true;
end $$;

-- Slideshow TV / galeri perangkat: foto terbaru yang tidak disembunyikan.
create or replace function public.booth_gallery(p_slug text, p_code text, p_since timestamptz default null)
returns table(id uuid, r2_key text, kind text, layout text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.r2_key, p.kind, p.layout, p.created_at
  from booth__device(p_slug, p_code) x join booth_photos p on p.event_id = x.event_id
  where p.status = 'tampil' and (p_since is null or p.created_at > p_since)
  order by p.created_at desc limit 200;
$$;

-- ---------- TV acara (EKOSISTEM v3: hardware dulu) ----------
-- Foto booth & keliling terbaru untuk slideshow TV, bentuk sama dengan get_slideshow Digicam supaya TV bisa
-- mencampur keduanya. Tanpa kode: TV publik di acara. TV memanggil ulang dengan p_since = nilai "now" sebelumnya;
-- "hidden" = id foto yang disembunyikan/dihapus, supaya TV membuangnya dari antrean. null bila acara tidak live
-- atau tidak membeli paket ipadbooth-acara. Isi file tetap butuh r2-sign (kode perangkat booth / kode QR acara Digicam).
create or replace function public.booth_slideshow(p_slug text, p_since timestamptz default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with ev as (select id from events where slug = p_slug and status = 'live' and config #> '{paket,ipadbooth-acara}' is not null)
  select case when not exists (select 1 from ev) then null else jsonb_build_object(
    'now', now(),
    'total', (select count(*) from booth_photos p join ev on ev.id = p.event_id where p.status = 'tampil' and p.kind = 'foto'),
    'items', coalesce((select jsonb_agg(x order by x.at) from (
       select p.id, p.r2_key, p.layout, p.created_at as at from booth_photos p join ev on ev.id = p.event_id
       where p.status = 'tampil' and p.kind = 'foto' and p.created_at > coalesce(p_since, '-infinity')
       order by p.created_at desc limit 200) x), '[]'),
    'hidden', coalesce((select jsonb_agg(h.id) from (
       select p.id from booth_photos p join ev on ev.id = p.event_id
       where p.status <> 'tampil' order by p.created_at desc limit 2000) h), '[]')
  ) end;
$$;

-- ---------- Tamu (halaman hasil dari QR) ----------
-- 'dikirim' = belum terunggah (atau kode salah; sengaja tidak dibedakan).
create or replace function public.booth_photo_get(p_id uuid, p_share text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case when p.status = 'tampil'
              then jsonb_build_object('status', 'ada', 'slug', e.slug, 'r2_key', p.r2_key, 'kind', p.kind, 'layout', p.layout,
                                      'names', e.config->'names', 'theme', coalesce(e.config->'theme', '{}'::jsonb),
                                      'kredit', coalesce(e.config->'kredit', 'true'::jsonb) <> 'false'::jsonb)
              else jsonb_build_object('status', 'dihapus') end
     from booth_photos p join events e on e.id = p.event_id
     where p.id = p_id and p.share_hash = booth__sha(p_share)),
    jsonb_build_object('status', 'dikirim'));
$$;

-- Tamu minta fotonya dihapus: langsung disembunyikan; file dihapus dari R2 oleh pembersihan pemilik.
create or replace function public.booth_photo_delete(p_id uuid, p_share text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update booth_photos set status = 'dihapus', delete_requested_at = now()
   where id = p_id and share_hash = booth__sha(p_share) and status <> 'dihapus';
  return found;
end $$;

-- ---------- Pemeriksa untuk r2-sign mode GET (dipanggil dengan service_role) ----------
-- true hanya bila SEMUA file di p_files adalah foto acara p_slug yang masih tampil, dan p_key adalah:
--  * kode bagikan foto itu (tamu dari QR), atau
--  * kode perangkat aktif acara itu (slideshow semua tablet, FITUR 107/111), atau
--  * kode QR acara Digicam (TV acara yang memutar foto booth bersama foto Digicam; fotonya memang tampil publik di TV).
create or replace function public.booth_boleh_lihat(p_slug text, p_key text, p_files text[])
returns boolean language sql stable security definer set search_path = public as $$
  with f as (select distinct x from unnest(p_files) x),
       perangkat as (select exists (select 1 from booth__device(p_slug, p_key)) or device_event(p_slug, p_key, 'qr-digicam') is not null as ok)
  select coalesce(array_length(p_files, 1), 0) between 1 and 200
     and not exists (select 1 from f where x not like 'events/' || p_slug || '/ipadbooth-acara/%' or x like '%..%')
     and (select count(distinct p.r2_key) from booth_photos p join events e on e.id = p.event_id, perangkat
          where e.slug = p_slug and p.status = 'tampil' and p.r2_key in (select x from f)
            and (perangkat.ok or p.share_hash = booth__sha(p_key))) = (select count(*) from f);
$$;

revoke all on function public.booth__sha(text), public.booth__device(text,text) from public, anon, authenticated;
revoke all on function public.booth_boleh_lihat(text,text,text[]) from public, anon, authenticated;
grant execute on function public.booth_boleh_lihat(text,text,text[]) to service_role;
revoke all on function public.booth_event(text,text),
  public.booth_photo_add(text,text,uuid,text,text,text,text,timestamptz), public.booth_gallery(text,text,timestamptz),
  public.booth_photo_get(uuid,text), public.booth_photo_delete(uuid,text), public.booth_slideshow(text,timestamptz) from public;
grant execute on function public.booth_event(text,text),
  public.booth_photo_add(text,text,uuid,text,text,text,text,timestamptz), public.booth_gallery(text,text,timestamptz),
  public.booth_photo_get(uuid,text), public.booth_photo_delete(uuid,text), public.booth_slideshow(text,timestamptz) to anon, authenticated;
