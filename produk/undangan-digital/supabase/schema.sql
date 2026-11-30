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
-- Batas orang per undangan (null = bawaan 10). Ditambah 30 Nov 2026, aman diulang.
alter table public.guests add column if not exists max_pax smallint check (max_pax between 1 and 20);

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

-- Pemilik (admin) Dua Kenari. Akun PERTAMA yang mendaftar otomatis jadi pemilik; akun lain tidak bisa membuat acara.
-- Tambah pemilik lain lewat SQL Editor: insert into public.pemilik(user_id) select id from auth.users where email = '...';
create table if not exists public.pemilik (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.pemilik enable row level security;
drop policy if exists pemilik_diri on public.pemilik;
create policy pemilik_diri on public.pemilik for select to authenticated using (user_id = auth.uid());
create or replace function public.is_pemilik() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from pemilik where user_id = auth.uid());
$$;
create or replace function public.pemilik_pertama() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from pemilik) then
    insert into pemilik(user_id) values (new.id);
    update events set owner = new.id where owner is null;  -- the sample events, so the owner can watch and test them
  end if;
  return new;
end $$;
drop trigger if exists dk_pemilik_pertama on auth.users;
create trigger dk_pemilik_pertama after insert on auth.users for each row execute function public.pemilik_pertama();
-- Samples seeded later (owner kosong) are taken over by a pemilik from the dashboard.
create or replace function public.klaim_acara_contoh() returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_pemilik() then raise exception 'Hanya pemilik'; end if;
  update events set owner = auth.uid() where owner is null;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.klaim_acara_contoh() from public, anon;
grant execute on function public.klaim_acara_contoh() to authenticated;

drop policy if exists owner_events on public.events;
create policy owner_events on public.events for all to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid() and public.is_pemilik());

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
           'guest_name', g.name, 'guest_group', g.grp, 'guest_max', coalesce(g.max_pax, 10))
  from events e left join guests g on g.event_id = e.id and g.code = lower(p_code) where e.slug = p_slug and e.status = 'live';
$$;

-- RSVP: satu jawaban per tamu (atau per nama bila tanpa kode), bisa diubah.
create or replace function public.submit_rsvp(p_slug text, p_code text, p_name text, p_attend text, p_count int)
returns void language plpgsql security definer set search_path = public as $$
declare v_event uuid; v_guest uuid; v_gname text; v_max int := 10; v_name text := btrim(coalesce(p_name, ''));
begin
  select id into v_event from events where slug = p_slug and status = 'live';
  if v_event is null then raise exception 'Undangan tidak ditemukan'; end if;
  if p_code is not null then select id, name, coalesce(max_pax, 10) into v_guest, v_gname, v_max from guests where event_id = v_event and code = lower(p_code); end if;
  v_name := coalesce(v_gname, v_name);
  if char_length(v_name) not between 1 and 60 then raise exception 'Nama tidak valid'; end if;
  if p_attend not in ('yes','no') then raise exception 'Pilihan tidak valid'; end if;
  if v_guest is not null then
    insert into rsvps(event_id, guest_id, name, attend, people) values (v_event, v_guest, v_name, p_attend = 'yes', greatest(0, least(coalesce(p_count,0), v_max)))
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
