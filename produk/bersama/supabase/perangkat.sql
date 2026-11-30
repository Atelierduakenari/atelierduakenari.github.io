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
