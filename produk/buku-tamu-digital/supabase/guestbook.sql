-- Buku Tamu Digital Atelier Dua Kenari: tabel tambahan, Row Level Security, dan fungsi RPC.
-- Jalankan SETELAH produk/undangan-digital/supabase/schema.sql (butuh tabel events, guests, wishes).
-- Tidak mengubah kolom tabel inti. Ucapan tetap di tabel `wishes` milik Undangan Digital.
-- Pengaturan per acara ada di events.config.guestbook = { "mode": "kenari"|"lampion"|"pohon", "approval": false }.

create extension if not exists pgcrypto;

-- Ucapan yang sudah disetujui (dipakai hanya bila config.guestbook.approval = true).
create table if not exists public.guestbook_moderation (
  wish_id uuid primary key references public.wishes(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  approved_at timestamptz not null default now()
);

-- Kode moderasi untuk pengantin/kru (disimpan sebagai hash, bukan teks asli).
create table if not exists public.guestbook_keys (
  event_id uuid primary key references public.events(id) on delete cascade,
  code_hash text not null,
  created_at timestamptz not null default now()
);

-- Polaroid + tanda tangan (tahap 4). File di R2: events/<slug>/buku-tamu-digital/<yyyy-mm-dd>/<id>.jpg
create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  guest text not null check (char_length(guest) between 1 and 60),
  r2_key text not null check (r2_key ~ '^events/[a-z0-9-]+/buku-tamu-digital/[0-9-]+/[a-z0-9-]+\.(jpg|png|webp)$'),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- Kapsul waktu (tahap 4): pesan dikirim ke pengantin pada tanggal tertentu.
create table if not exists public.time_capsule (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  guest text check (char_length(guest) between 1 and 60),
  pesan text not null check (char_length(pesan) between 2 and 1000),
  kirim_pada date not null,
  terkirim boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security: tamu (anon) tidak menyentuh tabel; pemilik hanya acaranya sendiri ----------
alter table public.guestbook_moderation enable row level security;
alter table public.guestbook_keys       enable row level security;
alter table public.guestbook_entries    enable row level security;
alter table public.time_capsule         enable row level security;
revoke all on public.guestbook_moderation, public.guestbook_keys, public.guestbook_entries, public.time_capsule from anon;

drop policy if exists owner_gb_moderation on public.guestbook_moderation;
create policy owner_gb_moderation on public.guestbook_moderation for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));
drop policy if exists owner_gb_entries on public.guestbook_entries;
create policy owner_gb_entries on public.guestbook_entries for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));
drop policy if exists owner_time_capsule on public.time_capsule;
create policy owner_time_capsule on public.time_capsule for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));
-- guestbook_keys: tidak ada policy = tidak ada yang bisa membaca hash lewat API. Kode dibuat lewat guestbook_new_key().

-- ---------- Pemilik: buat kode moderasi (kode lama otomatis tidak berlaku) ----------
create or replace function public.guestbook_new_key(p_slug text)
returns text language plpgsql volatile security definer set search_path = public, extensions as $$
declare v_event uuid; v_code text;
begin
  select id into v_event from events where slug = p_slug and owner = auth.uid();
  if v_event is null then raise exception 'Acara tidak ditemukan'; end if;
  v_code := lower(substr(translate(encode(gen_random_bytes(12), 'base64'), '+/=01lIoO', ''), 1, 10));
  insert into guestbook_keys(event_id, code_hash) values (v_event, crypt(v_code, gen_salt('bf')))
  on conflict (event_id) do update set code_hash = excluded.code_hash, created_at = now();
  return v_code;
end $$;

-- Acara dari slug + kode moderasi. Kode salah = null.
create or replace function public.gb_event_by_key(p_slug text, p_key text)
returns uuid language sql stable security definer set search_path = public, extensions as $$
  select e.id from events e join guestbook_keys k on k.event_id = e.id
  where e.slug = p_slug and e.status in ('live','archived')
    and char_length(coalesce(p_key, '')) between 6 and 40 and k.code_hash = crypt(lower(p_key), k.code_hash);
$$;

-- ---------- TV: ucapan baru sejak p_since + daftar id yang disembunyikan ----------
create or replace function public.gb_tv_feed(p_slug text, p_since timestamptz default null)
returns jsonb language sql stable security definer set search_path = public as $$
  with ev as (
    select id, coalesce((config #>> '{guestbook,approval}')::boolean, false) as approval
    from events where slug = p_slug and status = 'live'
  ), vis as (
    select w.id, case when w.anon then null else w.name end as name, w.body as text,
           greatest(w.created_at, coalesce(m.approved_at, w.created_at)) as at
    from wishes w join ev on ev.id = w.event_id
    left join guestbook_moderation m on m.wish_id = w.id
    where not w.hidden and (not ev.approval or m.wish_id is not null)
  )
  select case when not exists (select 1 from ev) then null else jsonb_build_object(
    'now', now(),
    'items', coalesce((select jsonb_agg(v order by v.at) from (select * from vis where at > coalesce(p_since, '-infinity') order by at limit 300) v), '[]'),
    'hidden', coalesce((select jsonb_agg(w.id) from (select w.id from wishes w join ev on ev.id = w.event_id where w.hidden limit 2000) w), '[]')
  ) end;
$$;

-- ---------- Moderasi (pengantin/kru dengan kode) ----------
create or replace function public.gb_mod_list(p_slug text, p_key text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_event uuid := gb_event_by_key(p_slug, p_key);
begin
  if v_event is null then raise exception 'Kode moderasi salah'; end if;
  return jsonb_build_object(
    'approval', (select coalesce((config #>> '{guestbook,approval}')::boolean, false) from events where id = v_event),
    'items', coalesce((select jsonb_agg(x order by x.at desc) from (
      select w.id, w.name, w.anon, w.body as text, w.created_at as at, w.hidden, (m.wish_id is not null) as approved
      from wishes w left join guestbook_moderation m on m.wish_id = w.id
      where w.event_id = v_event order by w.created_at desc limit 3000) x), '[]'));
end $$;

create or replace function public.gb_mod_set(p_slug text, p_key text, p_id uuid, p_action text)
returns void language plpgsql volatile security definer set search_path = public as $$
declare v_event uuid := gb_event_by_key(p_slug, p_key);
begin
  if v_event is null then raise exception 'Kode moderasi salah'; end if;
  if not exists (select 1 from wishes where id = p_id and event_id = v_event) then raise exception 'Ucapan tidak ditemukan'; end if;
  case p_action
    when 'hide' then update wishes set hidden = true where id = p_id;
    when 'show' then update wishes set hidden = false where id = p_id;
    when 'approve' then insert into guestbook_moderation(wish_id, event_id) values (p_id, v_event) on conflict do nothing;
    when 'unapprove' then delete from guestbook_moderation where wish_id = p_id;
    else raise exception 'Aksi tidak dikenal';
  end case;
end $$;

-- Hanya kunci config.guestbook.approval yang bisa diubah dengan kode moderasi.
create or replace function public.gb_mod_approval(p_slug text, p_key text, p_on boolean)
returns void language plpgsql volatile security definer set search_path = public as $$
declare v_event uuid := gb_event_by_key(p_slug, p_key);
begin
  if v_event is null then raise exception 'Kode moderasi salah'; end if;
  update events set config = jsonb_set(config, '{guestbook}', coalesce(config->'guestbook', '{}') || jsonb_build_object('approval', coalesce(p_on, false)))
  where id = v_event;
end $$;

-- ---------- Buku tamu (flipbook/PDF/poster): semua ucapan yang tidak disembunyikan, urut waktu ----------
create or replace function public.gb_book(p_slug text, p_key text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_event uuid := gb_event_by_key(p_slug, p_key);
begin
  if v_event is null then raise exception 'Kode moderasi salah'; end if;
  return (select e.config || jsonb_build_object('style', e.style)
    || jsonb_build_object('wishes', coalesce((select jsonb_agg(x order by x.at) from (
         select case when w.anon then null else w.name end as name, w.body as text, w.created_at as at
         from wishes w where w.event_id = v_event and not w.hidden) x), '[]'))
    || jsonb_build_object('entries', coalesce((select jsonb_agg(x order by x.at) from (
         select g.guest as name, g.r2_key, g.created_at as at from guestbook_entries g where g.event_id = v_event and not g.hidden) x), '[]'))
    from events e where e.id = v_event);
  -- shortcut: pesan suara (audio_messages) belum ada karena produk Telepon Pesan Suara belum dibuat; tambahkan di sini saat tabelnya ada.
end $$;

revoke all on function public.guestbook_new_key(text), public.gb_event_by_key(text,text), public.gb_tv_feed(text,timestamptz),
  public.gb_mod_list(text,text), public.gb_mod_set(text,text,uuid,text), public.gb_mod_approval(text,text,boolean), public.gb_book(text,text) from public, anon, authenticated;
-- Supabase memberi anon hak execute secara default, jadi dicabut eksplisit di atas lalu diberi lagi seperlunya.
grant execute on function public.gb_tv_feed(text,timestamptz), public.gb_mod_list(text,text), public.gb_mod_set(text,text,uuid,text),
  public.gb_mod_approval(text,text,boolean), public.gb_book(text,text) to anon, authenticated;
grant execute on function public.guestbook_new_key(text) to authenticated;
