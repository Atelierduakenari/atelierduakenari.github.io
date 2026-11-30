-- ATELIER DUA KENARI · jalankan SEKALI di SQL Editor project Supabase "dua-kenari".
-- Aman diulang: semua perintah memakai "if not exists" / "create or replace".
-- File SQL produk lain (booth, buku tamu, serah terima, telepon, digicam) dijalankan belakangan oleh chat masing-masing.

-- ===================== Undangan Digital: events, guests, rsvps, wishes + fungsi tamu (produk/undangan-digital/supabase/schema.sql)
-- Undangan Digital Atelier Dua Kenari: tabel, Row Level Security, dan fungsi RPC.
-- Jalankan sekali di Supabase (project TERPISAH dari Tjap Dua Koi): Dashboard > SQL Editor > tempel > Run.
-- Prinsip: tamu (anon) TIDAK bisa membaca/menulis tabel langsung. Tamu hanya memanggil 4 fungsi di bawah.
-- Pemilik (login Supabase Auth) mengelola acara miliknya sendiri.

create extension if not exists pgcrypto;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  style text not null check (style ~ '^[a-z0-9-]{2,30}$'),
  config jsonb not null default '{}'::jsonb,          -- names, date, schedule, theme, quote, gift, ... (sama seperti events/contoh-*.json)
  status text not null default 'draft' check (status in ('draft','live','archived')),
  owner uuid default auth.uid() references auth.users(id),          -- kosong = acara contoh, dikelola lewat SQL Editor
  created_at timestamptz not null default now()
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  code text not null check (code ~ '^[a-z0-9]{4,16}$'),
  name text not null check (char_length(name) between 1 and 80),
  grp text,
  unique (event_id, code)
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  attend boolean not null,
  people int not null default 0 check (people between 0 and 10),
  updated_at timestamptz not null default now()
);
create unique index if not exists rsvps_one_per_guest on public.rsvps(event_id, guest_id) where guest_id is not null;
create unique index if not exists rsvps_one_per_name on public.rsvps(event_id, lower(name)) where guest_id is null;

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  name text not null check (char_length(name) between 1 and 60),
  body text not null check (char_length(body) between 2 and 280),
  anon boolean not null default false,
  hidden boolean not null default false,               -- pemilik bisa menyembunyikan ucapan
  created_at timestamptz not null default now()
);
create index if not exists wishes_event_time on public.wishes(event_id, created_at desc);

-- ---------- Row Level Security ----------
alter table public.events enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps  enable row level security;
alter table public.wishes enable row level security;

revoke all on public.events, public.guests, public.rsvps, public.wishes from anon;

drop policy if exists owner_events on public.events;
create policy owner_events on public.events for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid());

drop policy if exists owner_guests on public.guests;
create policy owner_guests on public.guests for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

drop policy if exists owner_rsvps on public.rsvps;
create policy owner_rsvps on public.rsvps for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

drop policy if exists owner_wishes on public.wishes;
create policy owner_wishes on public.wishes for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

-- ---------- Fungsi untuk tamu ----------
-- Data acara (hanya yang berstatus live) + nama tamu bila kodenya cocok.
create or replace function public.get_event(p_slug text, p_code text default null)
returns jsonb language sql stable security definer set search_path = public as $$
  select e.config || jsonb_build_object(
           'style', e.style,
           'guest_name', (select g.name from guests g where g.event_id = e.id and g.code = lower(p_code)))
  from events e where e.slug = p_slug and e.status = 'live';
$$;

-- RSVP: satu jawaban per tamu (atau per nama bila tanpa kode), bisa diubah.
create or replace function public.submit_rsvp(p_slug text, p_code text, p_name text, p_attend text, p_count int)
returns void language plpgsql security definer set search_path = public as $$
declare v_event uuid; v_guest uuid; v_gname text; v_name text := btrim(coalesce(p_name, ''));
begin
  select id into v_event from events where slug = p_slug and status = 'live';
  if v_event is null then raise exception 'Undangan tidak ditemukan'; end if;
  if p_code is not null then select id, name into v_guest, v_gname from guests where event_id = v_event and code = lower(p_code); end if;
  v_name := coalesce(v_gname, v_name);
  if char_length(v_name) not between 1 and 60 then raise exception 'Nama tidak valid'; end if;
  if p_attend not in ('yes','no') then raise exception 'Pilihan tidak valid'; end if;
  if v_guest is not null then
    insert into rsvps(event_id, guest_id, name, attend, people) values (v_event, v_guest, v_name, p_attend = 'yes', greatest(0, least(coalesce(p_count,0), 10)))
    on conflict (event_id, guest_id) where guest_id is not null do update set attend = excluded.attend, people = excluded.people, updated_at = now();
  else
    insert into rsvps(event_id, name, attend, people) values (v_event, v_name, p_attend = 'yes', greatest(0, least(coalesce(p_count,0), 10)))
    on conflict (event_id, (lower(name))) where guest_id is null do update set attend = excluded.attend, people = excluded.people, updated_at = now();
  end if;
end $$;

-- Ucapan: honeypot terisi = diam-diam diabaikan; maksimal 3 ucapan per 10 menit per tamu/nama.
create or replace function public.submit_wish(p_slug text, p_code text, p_name text, p_text text, p_anon boolean, p_trap text)
returns void language plpgsql security definer set search_path = public as $$
declare v_event uuid; v_guest uuid; v_gname text; v_name text := btrim(coalesce(p_name, '')); v_recent int;
begin
  if coalesce(p_trap, '') <> '' then return; end if;
  select id into v_event from events where slug = p_slug and status = 'live';
  if v_event is null then raise exception 'Undangan tidak ditemukan'; end if;
  if p_code is not null then select id, name into v_guest, v_gname from guests where event_id = v_event and code = lower(p_code); end if;
  v_name := coalesce(v_gname, v_name);
  if char_length(v_name) not between 1 and 60 then raise exception 'Nama tidak valid'; end if;
  if char_length(btrim(p_text)) not between 2 and 280 then raise exception 'Ucapan terlalu pendek atau panjang'; end if;
  select count(*) into v_recent from wishes
   where event_id = v_event and created_at > now() - interval '10 minutes'
     and (guest_id = v_guest or (v_guest is null and lower(name) = lower(v_name)));
  if v_recent >= 3 then raise exception 'Terlalu banyak ucapan, coba lagi nanti'; end if;
  insert into wishes(event_id, guest_id, name, body, anon) values (v_event, v_guest, v_name, btrim(p_text), coalesce(p_anon, false));
end $$;

-- Daftar ucapan yang tidak disembunyikan; nama dikosongkan bila tamu memilih anonim.
create or replace function public.get_wishes(p_slug text)
returns table("name" text, "text" text, "at" timestamptz) language sql stable security definer set search_path = public as $$
  select case when w.anon then null else w.name end, w.body, w.created_at
  from wishes w join events e on e.id = w.event_id
  where e.slug = p_slug and e.status = 'live' and not w.hidden
  order by w.created_at desc limit 200;
$$;

revoke all on function public.get_event(text,text), public.submit_rsvp(text,text,text,text,int),
  public.submit_wish(text,text,text,text,boolean,text), public.get_wishes(text) from public;
grant execute on function public.get_event(text,text), public.submit_rsvp(text,text,text,text,int),
  public.submit_wish(text,text,text,text,boolean,text), public.get_wishes(text) to anon, authenticated;


-- ===================== Perangkat acara bersama (event_devices) (produk/bersama/supabase/perangkat.sql)
-- Kode perangkat acara (BERSAMA untuk semua produk Dua Kenari: buku tamu, booth, telepon, digicam).
-- KONVENSI: tablet/telepon acara masuk dengan kode perangkat per acara, bukan akun pemilik.
-- Jalankan SETELAH produk/undangan-digital/supabase/schema.sql, SEBELUM file SQL produk yang memakainya.

create extension if not exists pgcrypto;

create table if not exists public.event_devices (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  label text not null default 'Perangkat acara' check (char_length(label) between 1 and 80),
  code_hash text not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.event_devices enable row level security;
revoke all on public.event_devices from anon;
drop policy if exists owner_event_devices on public.event_devices;
-- Pemilik boleh melihat & mencabut perangkat acaranya (kolom code_hash tidak berguna tanpa kode aslinya).
create policy owner_event_devices on public.event_devices for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

-- Pemilik: buat kode perangkat baru untuk satu acara. Kode hanya tampil sekali (yang disimpan hanya hash).
create or replace function public.device_new(p_slug text, p_label text default 'Perangkat acara')
returns text language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_event uuid; v_code text;
begin
  select id into v_event from events where slug = p_slug and owner = auth.uid();
  if v_event is null then raise exception 'Acara tidak ditemukan'; end if;
  v_code := lower(substr(translate(encode(gen_random_bytes(12), 'base64'), '+/=01lIoO', ''), 1, 8));
  insert into event_devices(event_id, label, code_hash) values (v_event, coalesce(nullif(btrim(p_label), ''), 'Perangkat acara'), crypt(v_code, gen_salt('bf')));
  return v_code;
end $$;

-- Dipakai fungsi produk lain dan Edge Function r2-sign: id acara bila kode perangkat cocok & acara live.
create or replace function public.device_event(p_slug text, p_code text)
returns uuid language sql stable security definer set search_path = public, extensions as $$
  select e.id from events e join event_devices d on d.event_id = e.id
  where e.slug = p_slug and e.status = 'live' and not d.revoked
    and char_length(coalesce(p_code, '')) between 6 and 40 and d.code_hash = crypt(lower(p_code), d.code_hash)
  limit 1;
$$;

revoke all on function public.device_new(text,text), public.device_event(text,text) from public, anon, authenticated;
grant execute on function public.device_new(text,text) to authenticated;
grant execute on function public.device_event(text,text) to service_role;   -- untuk Edge Function r2-sign


-- ===================== Acara CONTOH untuk uji coba (boleh dihapus kapan saja)
insert into public.events(slug, style, config, status, owner) values ('contoh-cat-air', 'cat-air', '{"is_sample": true, "label": "Undangan Pernikahan", "names": ["Kirana", "Bayu"], "parents": "Putri dari Bapak [Nama] & Ibu [Nama]\nPutra dari Bapak [Nama] & Ibu [Nama]", "date": "2027-06-19T16:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Kami memilih merayakan di taman, di antara bunga dan orang-orang yang kami sayangi.", "source": "Kirana & Bayu"}, "schedule": [{"title": "Pemberkatan & Garden Party", "start": "2027-06-19T16:00:00+08:00", "end": "2027-06-19T20:00:00+08:00", "place": "[Nama Taman], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Kak Mega & Keluarga' from public.events where slug = 'contoh-cat-air' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-islami', 'islami', '{"is_sample": true, "label": "Walimatul ''Ursy", "names": ["Aisyah", "Fikri"], "parents": "Putri dari Bapak [Nama] & Ibu [Nama]\nPutra dari Bapak [Nama] & Ibu [Nama]", "date": "2027-10-15T08:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.", "source": "QS. Ar-Rum: 21"}, "schedule": [{"title": "Akad Nikah", "start": "2027-10-15T08:00:00+08:00", "end": "2027-10-15T09:00:00+08:00", "place": "[Nama Masjid], Samarinda", "maps_query": "Samarinda"}, {"title": "Walimah", "start": "2027-10-15T11:00:00+08:00", "end": "2027-10-15T13:30:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Bapak Rudi & Keluarga' from public.events where slug = 'contoh-islami' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-jawa', 'jawa', '{"is_sample": true, "label": "Undangan Pernikahan", "names": ["Sekar", "Wisnu"], "parents": "Putri dari Bapak [Nama] & Ibu [Nama]\nPutra dari Bapak [Nama] & Ibu [Nama]", "date": "2027-06-06T09:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya.", "source": "QS. Ar-Rum: 21"}, "schedule": [{"title": "Akad Nikah", "start": "2027-06-06T09:00:00+08:00", "end": "2027-06-06T10:00:00+08:00", "place": "[Nama Masjid], Samarinda", "maps_query": "Samarinda"}, {"title": "Panggih & Resepsi", "start": "2027-06-06T11:00:00+08:00", "end": "2027-06-06T14:00:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Bapak Rudi & Keluarga' from public.events where slug = 'contoh-jawa' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-minimal', 'minimal', '{"is_sample": true, "label": "Undangan Pernikahan", "names": ["Nadia", "Fajar"], "date": "2027-09-11T18:30:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "schedule": [{"title": "Pemberkatan & Resepsi", "start": "2027-09-11T18:30:00+08:00", "end": "2027-09-11T21:00:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}], "gift": [{"bank": "[Nama Bank]", "holder": "[Nama Pemilik Rekening]", "number": "[Nomor Rekening]"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Kak Mega' from public.events where slug = 'contoh-minimal' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-pesta', 'pesta', '{"is_sample": true, "label": "Sweet Seventeen", "names": ["Alya"], "date": "2027-07-30T19:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Satu malam, lampu disko, dan playlist yang sudah aku siapkan dari bulan lalu.", "source": "Alya"}, "schedule": [{"title": "Party", "start": "2027-07-30T19:00:00+08:00", "end": "2027-07-30T23:00:00+08:00", "place": "[Nama Tempat], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Nayla' from public.events where slug = 'contoh-pesta' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-pixel', 'pixel', '{"is_sample": true, "label": "Undangan Pernikahan", "names": ["Laras", "Bima"], "parents": "Putri dari Bapak [Nama] & Ibu [Nama]\nPutra dari Bapak [Nama] & Ibu [Nama]", "date": "2027-02-14T10:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Player 2 telah bergabung. Petualangan baru dimulai.", "source": "Laras & Bima"}, "schedule": [{"title": "Akad Nikah", "start": "2027-02-14T10:00:00+08:00", "end": "2027-02-14T11:00:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}, {"title": "Resepsi", "start": "2027-02-14T19:00:00+08:00", "end": "2027-02-14T21:30:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Ibu Sari & Keluarga' from public.events where slug = 'contoh-pixel' on conflict (event_id, code) do update set name = excluded.name;
insert into public.guests(event_id, code, name) select id, 'p4m9', 'Dimas' from public.events where slug = 'contoh-pixel' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-scrapbook', 'scrapbook', '{"is_sample": true, "label": "Undangan Pernikahan", "names": ["Nadia", "Raka"], "parents": "Putri dari Bapak [Nama] & Ibu [Nama]\nPutra dari Bapak [Nama] & Ibu [Nama]", "date": "2027-05-08T10:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Dan di antara tanda-tanda kebesaran-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang.", "source": "QS. Ar-Rum: 21"}, "schedule": [{"title": "Akad Nikah", "start": "2027-05-08T10:00:00+08:00", "end": "2027-05-08T11:00:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}, {"title": "Resepsi", "start": "2027-05-08T19:00:00+08:00", "end": "2027-05-08T21:30:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Ibu Sari & Keluarga' from public.events where slug = 'contoh-scrapbook' on conflict (event_id, code) do update set name = excluded.name;
insert into public.guests(event_id, code, name) select id, 'p4m9', 'Dimas' from public.events where slug = 'contoh-scrapbook' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-ulang-tahun-anak', 'ulang-tahun-anak', '{"is_sample": true, "label": "Ulang Tahun ke-5", "names": ["Kenzo"], "parents": "Anak dari Ayah [Nama] & Bunda [Nama]", "date": "2027-02-21T15:30:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Ayo main, makan kue, dan tiup lilin bareng Kenzo!", "source": "Kenzo"}, "schedule": [{"title": "Pesta Ulang Tahun", "start": "2027-02-21T15:30:00+08:00", "end": "2027-02-21T18:00:00+08:00", "place": "[Nama Tempat], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Rafa & Bunda' from public.events where slug = 'contoh-ulang-tahun-anak' on conflict (event_id, code) do update set name = excluded.name;
insert into public.events(slug, style, config, status, owner) values ('contoh-vinyl', 'vinyl', '{"is_sample": true, "label": "Undangan Pernikahan", "names": ["Dimas", "Ayu"], "parents": "Putra dari Bapak [Nama] & Ibu [Nama]\nPutri dari Bapak [Nama] & Ibu [Nama]", "date": "2027-08-21T19:00:00+08:00", "timezone": "Asia/Makassar", "tz_label": "WITA", "quote": {"text": "Lagu yang sama, diputar berulang-ulang, dan kami belum pernah bosan.", "source": "Dimas & Ayu"}, "schedule": [{"title": "Akad Nikah", "start": "2027-08-21T09:00:00+08:00", "end": "2027-08-21T10:00:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}, {"title": "Resepsi & Dansa", "start": "2027-08-21T19:00:00+08:00", "end": "2027-08-21T22:00:00+08:00", "place": "[Nama Gedung], Samarinda", "maps_query": "Samarinda"}], "theme": {}}'::jsonb, 'live', null) on conflict (slug) do update set style = excluded.style, config = excluded.config, status = 'live';
insert into public.guests(event_id, code, name) select id, 'k7x2', 'Mas Bayu & Partner' from public.events where slug = 'contoh-vinyl' on conflict (event_id, code) do update set name = excluded.name;
