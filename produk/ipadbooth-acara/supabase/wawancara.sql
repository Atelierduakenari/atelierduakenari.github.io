-- Wawancara Tamu · Atelier Dua Kenari (layanan 'wawancara-tamu', dibangun di atas iPadBooth Acara)
-- Urutan: undangan-digital/supabase/schema.sql → bersama/supabase/perangkat.sql → ipadbooth-acara/supabase/booth.sql → file ini.
-- Aman dijalankan ulang.
-- Kru merekam video jawaban tamu atas kartu pertanyaan. File di R2 lewat r2-sign (product 'ipadbooth-acara').
-- UU PDP: izin_pengantin wajib true untuk menyimpan; izin_promosi terpisah, bawaan false.
-- Tamu/anon tidak bisa membaca apa pun; pemilik membaca lewat RLS (events.owner).

create table if not exists public.booth_interviews (
  id uuid primary key,                  -- dibuat perangkat (offline)
  event_id uuid not null references public.events(id) on delete cascade,
  device_id uuid references public.event_devices(id) on delete set null,
  r2_key text not null unique,
  pertanyaan text not null check (char_length(pertanyaan) between 1 and 300),
  nama_tamu text check (char_length(nama_tamu) <= 80),
  hubungan text check (hubungan in ('keluarga','teman','kantor','lainnya')),
  durasi numeric(5,1) check (durasi between 0 and 120),   -- detik
  izin_pengantin boolean not null check (izin_pengantin),  -- tanpa izin ini tidak boleh direkam
  izin_promosi boolean not null default false,             -- boleh dipakai Atelier Dua Kenari di IG/TikTok
  status text not null default 'tampil' check (status in ('tampil','disembunyikan')),
  delete_requested_at timestamptz,      -- tamu minta dihapus (dicatat pemilik); file dibersihkan skrip serah terima
  taken_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists booth_interviews_event_time on public.booth_interviews(event_id, created_at desc);

alter table public.booth_interviews enable row level security;
revoke all on public.booth_interviews from anon;
drop policy if exists owner_booth_interviews on public.booth_interviews;
create policy owner_booth_interviews on public.booth_interviews for all to authenticated
  using (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()))
  with check (exists (select 1 from public.events e where e.id = event_id and e.owner = auth.uid()));

-- Catat klip setelah filenya masuk R2. Hanya untuk acara yang paketnya berisi 'wawancara-tamu'. Idempoten per id.
create or replace function public.wawancara_add(p_slug text, p_code text, p_id uuid, p_r2_key text, p_pertanyaan text,
  p_nama text, p_hubungan text, p_durasi numeric, p_izin_pengantin boolean, p_izin_promosi boolean, p_taken_at timestamptz)
returns boolean language plpgsql security definer set search_path = public as $$
declare x record;
begin
  select * into x from booth__device(p_slug, p_code);
  if x.device_id is null then raise exception 'Kode perangkat salah'; end if;
  if not exists (select 1 from events e where e.id = x.event_id and e.config->'paket' ? 'wawancara-tamu') then
    raise exception 'Wawancara Tamu tidak termasuk paket acara ini'; end if;
  if p_izin_pengantin is not true then raise exception 'Izin tamu belum diberikan'; end if;
  if p_r2_key !~ ('^events/' || p_slug || '/ipadbooth-acara/[0-9]{4}-[0-9]{2}-[0-9]{2}/[A-Za-z0-9-]{8,64}\.(webm|mp4)$') then
    raise exception 'Lokasi file tidak valid'; end if;
  insert into booth_interviews(id, event_id, device_id, r2_key, pertanyaan, nama_tamu, hubungan, durasi,
                               izin_pengantin, izin_promosi, taken_at)
  values (p_id, x.event_id, x.device_id, p_r2_key, left(p_pertanyaan, 300), nullif(left(trim(p_nama), 80), ''),
          nullif(p_hubungan, ''), least(greatest(coalesce(p_durasi, 0), 0), 120), true, coalesce(p_izin_promosi, false),
          least(coalesce(p_taken_at, now()), now()))
  on conflict (id) do nothing;
  return true;
end $$;

-- Statistik untuk layar kru: jumlah klip acara ini (semua perangkat) dan yang boleh untuk promosi.
create or replace function public.wawancara_jumlah(p_slug text, p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('klip', count(i.id), 'promosi', count(i.id) filter (where i.izin_promosi))
  from booth__device(p_slug, p_code) x left join booth_interviews i on i.event_id = x.event_id and i.status = 'tampil'
  having count(x.device_id) > 0;
$$;

revoke all on function public.wawancara_add(text,text,uuid,text,text,text,text,numeric,boolean,boolean,timestamptz),
  public.wawancara_jumlah(text,text) from public;
grant execute on function public.wawancara_add(text,text,uuid,text,text,text,text,numeric,boolean,boolean,timestamptz),
  public.wawancara_jumlah(text,text) to anon, authenticated;
