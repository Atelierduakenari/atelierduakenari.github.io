-- iPadBooth Acara · Atelier Dua Kenari
-- Jalankan SETELAH produk/undangan-digital/supabase/schema.sql (butuh tabel events). Aman dijalankan ulang.
-- Prinsip (KONVENSI.md):
--  * Tablet/HP booth tidak memakai akun pemilik. Pemilik membuat KODE PERANGKAT sekali pakai per acara;
--    perangkat menukarnya dengan token perangkat (hanya hash-nya yang disimpan).
--  * Offline dulu: perangkat membuat sendiri id foto + kode bagikan, jadi QR bisa langsung diberikan
--    sebelum foto terunggah. Halaman hasil menampilkan "sedang dikirim" sampai baris fotonya ada.
--  * Tamu (anon) tidak menyentuh tabel; hanya fungsi di bawah. File ada di R2 lewat Edge Function r2-sign.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.booth_devices (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  label text not null default 'Booth' check (char_length(label) between 1 and 40),
  code_hash text,                       -- bcrypt kode pasang; null setelah dipakai (sekali pakai)
  token_hash text unique,               -- sha256 token perangkat
  paired_at timestamptz,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.booth_photos (
  id uuid primary key,                  -- dibuat perangkat (offline)
  event_id uuid not null references public.events(id) on delete cascade,
  device_id uuid references public.booth_devices(id) on delete set null,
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

-- ---------- Row Level Security ----------
alter table public.booth_devices enable row level security;
alter table public.booth_photos  enable row level security;
revoke all on public.booth_devices, public.booth_photos from anon;

drop policy if exists owner_booth_devices on public.booth_devices;
create policy owner_booth_devices on public.booth_devices for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

drop policy if exists owner_booth_photos on public.booth_photos;
create policy owner_booth_photos on public.booth_photos for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

-- ---------- Bantuan internal ----------
create or replace function public.booth__sha(p text) returns text language sql immutable
set search_path = public, extensions as $$ select encode(digest(coalesce(p, ''), 'sha256'), 'hex') $$;

-- Perangkat aktif dari token (null bila salah / dicabut / acara tidak live).
create or replace function public.booth__device(p_token text)
returns table(device_id uuid, event_id uuid, slug text) language sql stable security definer set search_path = public as $$
  select d.id, e.id, e.slug from booth_devices d join events e on e.id = d.event_id
  where char_length(coalesce(p_token, '')) between 32 and 80 and d.token_hash = booth__sha(p_token)
    and not d.revoked and e.status = 'live';
$$;

-- ---------- Pemilik ----------
-- Buat kode pasang 8 karakter untuk satu perangkat. Kode asli hanya tampil sekali.
create or replace function public.booth_new_device(p_slug text, p_label text default 'Booth')
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_event uuid; v_code text;
begin
  select id into v_event from events where slug = p_slug and owner = auth.uid();
  if v_event is null then raise exception 'Acara tidak ditemukan'; end if;
  v_code := lower(substr(translate(encode(gen_random_bytes(12), 'base64'), '+/=0O1lI', ''), 1, 8));
  insert into booth_devices(event_id, label, code_hash) values (v_event, coalesce(nullif(btrim(p_label), ''), 'Booth'), crypt(v_code, gen_salt('bf')));
  return v_code;
end $$;

-- ---------- Perangkat booth ----------
-- Tukar kode pasang dengan token perangkat. Kode langsung hangus.
create or replace function public.booth_pair(p_slug text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare d booth_devices; v_token text;
begin
  if char_length(coalesce(p_code, '')) <> 8 then raise exception 'Kode perangkat salah'; end if;
  select b.* into d from booth_devices b join events e on e.id = b.event_id
   where e.slug = p_slug and e.status = 'live' and not b.revoked and b.code_hash is not null
     and b.code_hash = crypt(lower(p_code), b.code_hash)
   limit 1 for update;
  if not found then raise exception 'Kode perangkat salah atau sudah dipakai'; end if;
  v_token := encode(gen_random_bytes(24), 'hex');
  update booth_devices set token_hash = booth__sha(v_token), code_hash = null, paired_at = now() where id = d.id;
  return jsonb_build_object('token', v_token, 'label', d.label) || public.booth_event(v_token);
end $$;

-- Data acara untuk perangkat: tema dan pengaturan booth ikut events.config (sama dengan undangan).
create or replace function public.booth_event(p_token text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('slug', e.slug, 'style', e.style, 'config', e.config)
  from booth__device(p_token) x join events e on e.id = x.event_id;
$$;

-- Catat foto setelah filenya masuk R2. Idempoten: antrean offline boleh mengirim ulang.
create or replace function public.booth_photo_add(p_token text, p_id uuid, p_share text, p_r2_key text,
  p_kind text, p_layout text, p_taken_at timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
declare x record;
begin
  select * into x from booth__device(p_token);
  if x.device_id is null then raise exception 'Perangkat tidak dikenal'; end if;
  if char_length(coalesce(p_share, '')) not between 16 and 64 then raise exception 'Kode bagikan tidak valid'; end if;
  if p_r2_key !~ ('^events/' || x.slug || '/ipadbooth/[0-9]{4}-[0-9]{2}-[0-9]{2}/' || p_id::text || '\.(jpg|webm|mp4)$') then
    raise exception 'Lokasi file tidak valid'; end if;
  insert into booth_photos(id, event_id, device_id, r2_key, kind, layout, share_hash, taken_at)
  values (p_id, x.event_id, x.device_id, p_r2_key, p_kind, p_layout, booth__sha(p_share),
          least(coalesce(p_taken_at, now()), now()))
  on conflict (id) do nothing;
  return true;
end $$;

-- Slideshow TV / galeri perangkat: foto terbaru yang tidak disembunyikan.
create or replace function public.booth_gallery(p_token text, p_since timestamptz default null)
returns table(id uuid, r2_key text, kind text, layout text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.r2_key, p.kind, p.layout, p.created_at
  from booth__device(p_token) x join booth_photos p on p.event_id = x.event_id
  where p.status = 'tampil' and (p_since is null or p.created_at > p_since)
  order by p.created_at desc limit 200;
$$;

-- ---------- Tamu (halaman hasil dari QR) ----------
-- 'dikirim' = belum terunggah (atau kode salah; sengaja tidak dibedakan).
create or replace function public.booth_photo_get(p_id uuid, p_share text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(
    (select case when p.status = 'tampil'
              then jsonb_build_object('status', 'ada', 'r2_key', p.r2_key, 'kind', p.kind, 'layout', p.layout,
                                      'names', e.config->'names', 'theme', coalesce(e.config->'theme', '{}'::jsonb))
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

-- ---------- Izin untuk Edge Function r2-sign (pola bersama: <produk>_boleh_unggah / _boleh_lihat) ----------
create or replace function public.booth_boleh_unggah(p_cred text, p_key text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from booth__device(p_cred) x
                 where p_key ~ ('^events/' || x.slug || '/ipadbooth/[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.(jpg|webm|mp4)$'));
$$;
-- p_cred = token perangkat (galeri), atau "<id foto>.<kode bagikan>" (tamu).
create or replace function public.booth_boleh_lihat(p_cred text, p_key text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from booth__device(p_cred) x join booth_photos p on p.event_id = x.event_id
                 where p.r2_key = p_key and p.status = 'tampil')
      or exists (select 1 from booth_photos p
                 where p.r2_key = p_key and p.status = 'tampil' and position('.' in coalesce(p_cred, '')) > 0
                   and p.id::text = split_part(p_cred, '.', 1) and p.share_hash = booth__sha(split_part(p_cred, '.', 2)));
$$;

revoke all on function public.booth__sha(text), public.booth__device(text) from public, anon, authenticated;
revoke all on function public.booth_new_device(text,text) from public, anon;
grant execute on function public.booth_new_device(text,text) to authenticated;
revoke all on function public.booth_pair(text,text), public.booth_event(text),
  public.booth_photo_add(text,uuid,text,text,text,text,timestamptz), public.booth_gallery(text,timestamptz),
  public.booth_photo_get(uuid,text), public.booth_photo_delete(uuid,text),
  public.booth_boleh_unggah(text,text), public.booth_boleh_lihat(text,text) from public;
grant execute on function public.booth_pair(text,text), public.booth_event(text),
  public.booth_photo_add(text,uuid,text,text,text,text,timestamptz), public.booth_gallery(text,timestamptz),
  public.booth_photo_get(uuid,text), public.booth_photo_delete(uuid,text),
  public.booth_boleh_unggah(text,text), public.booth_boleh_lihat(text,text) to anon, authenticated;
