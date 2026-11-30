-- Perbarui database dua-kenari ke versi terbaru di GitHub. Tempel di SQL Editor Supabase lalu Run. Aman diulang.
create extension if not exists http with schema extensions;
do $$
declare r extensions.http_response;
begin
  r := extensions.http_get('https://raw.githubusercontent.com/Atelierduakenari/atelierduakenari.github.io/main/supabase/JALANKAN-PERTAMA.sql');
  if r.status <> 200 then raise exception 'Gagal ambil file: %', r.status; end if;
  execute r.content;
end $$;
