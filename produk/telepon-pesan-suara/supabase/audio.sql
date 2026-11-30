-- Telepon Pesan Suara · Atelier Dua Kenari
-- Urutan jalan: undangan-digital/supabase/schema.sql → bersama/supabase/perangkat.sql → file ini. Aman dijalankan ulang.
-- Prinsip (KONVENSI.md):
--  * Tablet telepon masuk dengan KODE PERANGKAT bersama (public.event_devices / device_event), bukan akun pemilik.
--  * Offline dulu: tablet membuat sendiri id pesan + token dengar ulang, jadi QR bisa langsung diberikan.
--    Halaman dengar ulang menampilkan "sedang dikirim" sampai filenya terunggah.
--  * Tamu (anon) tidak menyentuh tabel; hanya fungsi di bawah. File ada di R2 lewat Edge Function r2-sign.
--  * Tamu hanya bisa membuka pesannya sendiri (token per pesan). Pengantin membuka semua lewat kunci dengar rahasia.

create extension if not exists pgcrypto;

create table if not exists public.audio_messages (
  id uuid primary key,                  -- dibuat tablet (offline)
  event_id uuid not null references public.events(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,   -- terisi bila tamu memindai QR undangan
  guest_name text check (guest_name is null or char_length(guest_name) between 1 and 60),
  r2_key text unique,                   -- null = metadata sudah masuk, file belum terunggah
  duration numeric(5,1) not null check (duration > 0 and duration <= 600),
  mime text not null check (mime ~ '^audio/(webm|mp4|ogg|mpeg)(;.*)?$'),
  share_hash text not null unique,      -- sha256 token dengar ulang di QR tamu
  status text not null default 'pending' check (status in ('pending','ready','hidden')),
  delete_requested_at timestamptz,      -- tamu minta pesannya dihapus
  recorded_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists audio_messages_event_time on public.audio_messages(event_id, recorded_at);
-- Tingkat Lanjut: beberapa telepon per acara (no. 84) dan kotak terpisah untuk orang tua mempelai (no. 87).
alter table public.audio_messages add column if not exists phone text check (phone is null or char_length(phone) between 1 and 40);
alter table public.audio_messages add column if not exists untuk text not null default 'pengantin' check (untuk in ('pengantin','orangtua'));
-- Tambahan berbayar 'foto-penelepon': kamera depan tablet memotret tamu saat mulai merekam (izin di layar tamu).
alter table public.audio_messages add column if not exists photo_r2_key text unique;

-- Kunci dengar pengantin (link rahasia "kotak surat suara"). Hanya hash yang disimpan.
create table if not exists public.audio_listen_keys (
  event_id uuid primary key references public.events(id) on delete cascade,
  key_hash text not null unique,
  created_at timestamptz not null default now()
);

-- Jejak aktivitas: kapan pesan dibuat, terkirim, didengar, disembunyikan, dihapus, dan oleh siapa (FITUR-200 no. 20 & 92).
create table if not exists public.audio_log (
  id bigint generated always as identity primary key,
  event_id uuid not null references public.events(id) on delete cascade,
  message_id uuid,                      -- tanpa FK: baris log tetap ada setelah pesannya dihapus
  action text not null check (action in ('dibuat','dikirim','didengar_tamu','kotak_dibuka','disembunyikan','ditampilkan','dihapus_tamu','dihapus_pemilik')),
  actor uuid,                           -- akun pemilik; null = tamu / perangkat / pengantin
  at timestamptz not null default now()
);
create index if not exists audio_log_event_time on public.audio_log(event_id, at desc);

-- ---------- Row Level Security ----------
alter table public.audio_messages    enable row level security;
alter table public.audio_listen_keys enable row level security;
alter table public.audio_log         enable row level security;
revoke all on public.audio_messages, public.audio_listen_keys, public.audio_log from anon;

-- Pemilik acara: dengarkan, sembunyikan (status = 'hidden'), atau hapus pesan acaranya sendiri.
drop policy if exists owner_audio_messages on public.audio_messages;
create policy owner_audio_messages on public.audio_messages for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));
drop policy if exists owner_audio_listen_keys on public.audio_listen_keys;
create policy owner_audio_listen_keys on public.audio_listen_keys for select to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

drop policy if exists owner_audio_log on public.audio_log;
create policy owner_audio_log on public.audio_log for select to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));
revoke insert, update, delete on public.audio_log from authenticated;  -- log hanya ditulis fungsi di bawah
-- Pesan tidak pernah dihapus permanen dari browser (file R2 tidak ikut terhapus): pemilik memberi tanda hapus
-- (status 'hidden' + delete_requested_at); skrip Serah Terima yang membersihkan baris dan filenya.
revoke delete on public.audio_messages from authenticated;

-- ---------- Bantuan internal ----------
create or replace function public.audio__sha(p text) returns text language sql immutable
set search_path = public, extensions as $$ select encode(digest(coalesce(p, ''), 'sha256'), 'hex') $$;

create or replace function public.audio__key_ok(p_slug text, p_key text) returns boolean
language sql immutable as $$
  -- KONVENSI: events/<slug>/<produk>/<tahun-bulan-tanggal>/<id>.<ext> (id dibuat r2-sign, bukan id pesan)
  select p_key ~ ('^events/' || p_slug || '/telepon-pesan-suara/[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.(weba|webm|m4a|mp4|ogg|mp3)$')
$$;

create or replace function public.audio__photo_key_ok(p_slug text, p_key text) returns boolean
language sql immutable as $$
  select p_key ~ ('^events/' || p_slug || '/telepon-pesan-suara/[0-9]{4}-[0-9]{2}-[0-9]{2}/[0-9a-f-]{36}\.jpg$')
$$;

create or replace function public.audio__log_trg() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    insert into audio_log(event_id, message_id, action, actor) values (new.event_id, new.id, case when new.status = 'ready' then 'dikirim' else 'dibuat' end, auth.uid());
  elsif tg_op = 'UPDATE' and (old.status is distinct from new.status or (old.delete_requested_at is null and new.delete_requested_at is not null)) then
    insert into audio_log(event_id, message_id, action, actor) values (new.event_id, new.id,
      -- Tanda hapus: tamu (RPC, tanpa akun) atau pemilik (login). File R2-nya dihapus skrip Serah Terima.
      case when old.delete_requested_at is null and new.delete_requested_at is not null then (case when auth.uid() is null then 'dihapus_tamu' else 'dihapus_pemilik' end)
           when new.status = 'ready' and old.status = 'pending' then 'dikirim'
           when new.status = 'hidden' then 'disembunyikan'
           else 'ditampilkan' end, auth.uid());
  elsif tg_op = 'DELETE' then
    insert into audio_log(event_id, message_id, action, actor) select old.event_id, old.id, 'dihapus_pemilik', auth.uid()
    where exists (select 1 from events where id = old.event_id);  -- acara ikut terhapus: tidak perlu dicatat
  end if;
  return null;
end $$;
drop trigger if exists audio_messages_log on public.audio_messages;
create trigger audio_messages_log after insert or update or delete on public.audio_messages
  for each row execute function public.audio__log_trg();

-- ---------- Tablet telepon ----------
-- Cek kode perangkat saat kru memasang tablet (supaya salah ketik ketahuan sebelum tamu merekam).
create or replace function public.audio_device_ok(p_slug text, p_device_code text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select device_event(p_slug, p_device_code) is not null;
$$;

-- Catat pesan. Boleh dipanggil dua kali oleh antrean offline:
--   1) tanpa r2_key  → status 'pending' (QR sudah berlaku, halaman tamu: "sedang dikirim")
--   2) dengan r2_key → status 'ready'
-- Idempoten: mengirim ulang data yang sama tidak membuat baris ganda.
drop function if exists public.register_audio(text,text,uuid,text,text,numeric,text,text,text,timestamptz);  -- versi lama (10 parameter)
create or replace function public.register_audio(
  p_slug text, p_device_code text, p_id uuid, p_token text, p_r2_key text,
  p_duration numeric, p_mime text, p_guest_code text default null, p_guest_name text default null,
  p_recorded_at timestamptz default null, p_phone text default null, p_untuk text default 'pengantin')
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_event uuid; v_guest uuid; v_gname text; v_name text; v_status text;
begin
  v_event := device_event(p_slug, p_device_code);
  if v_event is null then raise exception 'Kode perangkat salah atau acara belum live'; end if;
  if char_length(coalesce(p_token, '')) not between 16 and 40 then raise exception 'Token dengar ulang tidak valid'; end if;
  if p_r2_key is not null and not audio__key_ok(p_slug, p_r2_key) then raise exception 'Lokasi file tidak valid'; end if;
  if p_guest_code is not null then
    select id, name into v_guest, v_gname from guests where event_id = v_event and code = lower(p_guest_code);
  end if;
  v_name := left(nullif(btrim(coalesce(v_gname, p_guest_name, '')), ''), 60);

  -- Batas kiriman (FITUR-200 no. 16): satu telepon wajar ≤ 1 pesan/menit (nada sambung + sapaan + rekam).
  -- Dihitung per menit REKAMAN, bukan per menit kirim, supaya antrean yang tertahan offline boleh dikirim sekaligus.
  if not exists (select 1 from audio_messages where id = p_id) then
    if (select count(*) from audio_messages where event_id = v_event
          and date_trunc('minute', recorded_at) = date_trunc('minute', least(coalesce(p_recorded_at, now()), now()))) >= 10
       or (select count(*) from audio_messages where event_id = v_event) >= 3000 then
      raise exception 'Terlalu banyak pesan';
    end if;
  end if;

  insert into audio_messages(id, event_id, guest_id, guest_name, r2_key, duration, mime, share_hash, status, recorded_at, phone, untuk)
  values (p_id, v_event, v_guest, v_name, p_r2_key, round(p_duration, 1), p_mime, audio__sha(p_token),
          case when p_r2_key is null then 'pending' else 'ready' end,
          least(coalesce(p_recorded_at, now()), now()),
          left(nullif(btrim(coalesce(p_phone, '')), ''), 40),
          case when p_untuk = 'orangtua' then 'orangtua' else 'pengantin' end)
  on conflict (id) do update
    set r2_key = coalesce(audio_messages.r2_key, excluded.r2_key),
        status = case when audio_messages.status = 'pending' and excluded.r2_key is not null then 'ready' else audio_messages.status end
    where audio_messages.event_id = excluded.event_id and audio_messages.share_hash = excluded.share_hash
  returning status into v_status;
  if v_status is null then raise exception 'Id pesan sudah dipakai'; end if;
  return v_status;
end $$;

-- Foto penelepon: diunggah sesudah suaranya tercatat. Hanya tablet acara itu (kode perangkat) dan hanya untuk pesan
-- yang tokennya cocok. Sekali terisi tidak bisa ditimpa (kirim ulang antrean aman).
create or replace function public.register_audio_photo(p_slug text, p_device_code text, p_id uuid, p_token text, p_photo_r2_key text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_event uuid := device_event(p_slug, p_device_code);
begin
  if v_event is null then raise exception 'Kode perangkat salah atau acara belum live'; end if;
  if not coalesce(audio__photo_key_ok(p_slug, p_photo_r2_key), false) then raise exception 'Lokasi foto tidak valid'; end if;
  update audio_messages set photo_r2_key = coalesce(photo_r2_key, p_photo_r2_key)
   where id = p_id and event_id = v_event and share_hash = audio__sha(p_token);
  if not found then raise exception 'Pesan tidak ditemukan'; end if;
  return true;
end $$;

-- ---------- Tamu: halaman dengar ulang (dari QR) ----------
-- 'dikirim' = belum terunggah (atau token salah; sengaja tidak dibedakan). Hanya pesan milik token itu.
create or replace function public.get_my_message(p_token text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare m audio_messages; e events;
begin
  if char_length(coalesce(p_token, '')) between 16 and 40 then
    select * into m from audio_messages where share_hash = audio__sha(p_token);
  end if;
  if m.id is null then return jsonb_build_object('status', 'dikirim'); end if;
  select * into e from events where id = m.event_id;
  if m.status = 'hidden' then return jsonb_build_object('status', 'dihapus'); end if;
  if m.status = 'pending' then
    return jsonb_build_object('status', 'dikirim', 'names', e.config->'names', 'style', e.style, 'theme', coalesce(e.config->'theme', '{}'::jsonb), 'kredit', e.config->'kredit');
  end if;
  insert into audio_log(event_id, message_id, action) values (m.event_id, m.id, 'didengar_tamu');
  return jsonb_build_object('status', 'ada', 'slug', e.slug, 'r2_key', m.r2_key, 'mime', m.mime, 'duration', m.duration,
    'guest_name', m.guest_name, 'recorded_at', m.recorded_at,
    'names', e.config->'names', 'style', e.style, 'theme', coalesce(e.config->'theme', '{}'::jsonb), 'kredit', e.config->'kredit');
end $$;

-- Tamu minta pesannya dihapus: langsung disembunyikan; file dihapus dari R2 oleh pembersihan pemilik.
create or replace function public.delete_my_message(p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update audio_messages set status = 'hidden', delete_requested_at = now()
   where char_length(coalesce(p_token, '')) between 16 and 40 and share_hash = audio__sha(p_token) and status <> 'hidden';
  return found;
end $$;

-- ---------- Pemilik ----------
-- Buat (atau ganti) kunci dengar pengantin. Kunci asli hanya tampil sekali; kunci lama langsung tidak berlaku.
create or replace function public.audio_new_listen_key(p_slug text)
returns text language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_event uuid; v_key text;
begin
  select id into v_event from events where slug = p_slug and owner = auth.uid();
  if v_event is null then raise exception 'Acara tidak ditemukan'; end if;
  v_key := encode(gen_random_bytes(16), 'hex');   -- 32 karakter: muat di batas kode r2-sign (6–40)
  insert into audio_listen_keys(event_id, key_hash) values (v_event, audio__sha(v_key))
  on conflict (event_id) do update set key_hash = excluded.key_hash, created_at = now();
  return v_key;
end $$;

-- ---------- Pengantin: kotak surat suara (link rahasia) ----------
create or replace function public.audio__event_by_key(p_slug text, p_key text)
returns uuid language sql stable security definer set search_path = public as $$
  select e.id from events e join audio_listen_keys k on k.event_id = e.id
  where e.slug = p_slug and char_length(coalesce(p_key, '')) between 6 and 40 and k.key_hash = audio__sha(p_key);
$$;

create or replace function public.audio_inbox(p_slug text, p_key text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare v_event uuid := audio__event_by_key(p_slug, p_key);
begin
  if v_event is null then raise exception 'Link dengar salah'; end if;
  insert into audio_log(event_id, action) values (v_event, 'kotak_dibuka');
  return (select jsonb_build_object('names', e.config->'names', 'style', e.style, 'theme', coalesce(e.config->'theme', '{}'::jsonb), 'kredit', e.config->'kredit',
           'messages', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'guest_name', m.guest_name, 'r2_key', m.r2_key,
                                   'mime', m.mime, 'duration', m.duration, 'recorded_at', m.recorded_at,
                                   'phone', m.phone, 'untuk', m.untuk, 'photo_r2_key', m.photo_r2_key) order by m.recorded_at)
                                 from audio_messages m where m.event_id = v_event and m.status = 'ready'), '[]'::jsonb))
          from events e where e.id = v_event);
end $$;

-- ---------- Izin lihat untuk Edge Function r2-sign (dipanggil dengan service role) ----------
-- p_key = kunci dengar pengantin (semua pesan 'ready' acara itu) ATAU token dengar ulang tamu (hanya file pesannya sendiri).
-- p_files wajib dicek di sini: token tamu tidak boleh membuka file tamu lain di folder acara yang sama.
create or replace function public.audio_boleh_lihat(p_slug text, p_key text, p_files text[])
returns boolean language sql stable security definer set search_path = public as $$
  with k as (select audio__event_by_key(p_slug, p_key) as ev)
  select cardinality(coalesce(p_files, '{}')) > 0 and (
    -- pengantin: setiap file harus pesan 'ready' di acara itu
    ((select ev from k) is not null and not exists (
       select 1 from unnest(p_files) f
       where not exists (select 1 from audio_messages m where m.event_id = (select ev from k) and f in (m.r2_key, m.photo_r2_key) and m.status = 'ready')))
    or
    -- tamu: tepat satu file (suara atau fotonya), milik token itu
    (cardinality(p_files) = 1 and exists (
       select 1 from audio_messages m join events e on e.id = m.event_id
       where e.slug = p_slug and p_files[1] in (m.r2_key, m.photo_r2_key) and m.status = 'ready'
         and char_length(coalesce(p_key, '')) between 16 and 40 and m.share_hash = audio__sha(p_key))));
$$;

-- ---------- Hak akses fungsi ----------
revoke all on function public.audio__sha(text), public.audio__key_ok(text,text), public.audio__photo_key_ok(text,text),
  public.register_audio_photo(text,text,uuid,text,text),
  public.audio__event_by_key(text,text), public.audio_boleh_lihat(text,text,text[]),
  public.audio_new_listen_key(text),
  public.register_audio(text,text,uuid,text,text,numeric,text,text,text,timestamptz,text,text),
  public.get_my_message(text), public.delete_my_message(text), public.audio_inbox(text,text),
  public.audio_device_ok(text,text)
  from public, anon, authenticated;
grant execute on function public.register_audio(text,text,uuid,text,text,numeric,text,text,text,timestamptz,text,text),
  public.register_audio_photo(text,text,uuid,text,text),
  public.get_my_message(text), public.delete_my_message(text), public.audio_inbox(text,text),
  public.audio_device_ok(text,text) to anon, authenticated;
grant execute on function public.audio_new_listen_key(text) to authenticated;
grant execute on function public.audio_boleh_lihat(text,text,text[]) to service_role;   -- hanya r2-sign
