// Supabase Edge Function r2-sign (BERSAMA semua produk Dua Kenari).
// Membuat presigned URL Cloudflare R2 yang berlaku beberapa menit. Kunci R2 hanya ada di secrets fungsi ini.
// Deploy: supabase functions deploy r2-sign --no-verify-jwt   (perangkat acara tidak login; keamanan = kode perangkat/moderasi)
// Secrets: supabase secrets set R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_BUCKET=dua-kenari-media
import { AwsClient } from 'npm:aws4fetch@1.0.20';
import { objectKey, presign, TYPES, validate } from './inti.ts';

const env = (k: string) => Deno.env.get(k) ?? '';
const aws = new AwsClient({ accessKeyId: env('R2_ACCESS_KEY_ID'), secretAccessKey: env('R2_SECRET_ACCESS_KEY'), service: 's3', region: 'auto' });
const cfg = { account: env('R2_ACCOUNT_ID'), bucket: env('R2_BUCKET') || 'dua-kenari-media' };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Fungsi SQL dipanggil dengan service role (device_event & gb_event_by_key tidak terbuka untuk tamu).
async function rpc(fn: string, args: unknown) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: env('SUPABASE_SERVICE_ROLE_KEY'), Authorization: `Bearer ${env('SUPABASE_SERVICE_ROLE_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error('DB');
  return r.json();
}
// Kode moderasi per produk (GET). Produk lain menambah pemeriksanya sendiri di sini.
const VIEWERS: Record<string, string> = { 'buku-tamu-digital': 'gb_event_by_key' };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ error: 'METHOD' }, 405);
  let r;
  try { r = validate(await req.json()); } catch (e) { return json({ error: (e as Error).message }, 400); }
  try {
    if (r.mode === 'put') {
      if (!(await rpc('device_event', { p_slug: r.slug, p_code: r.code }))) return json({ error: 'BAD_CODE' }, 403);
      const key = objectKey(r, new Date(), crypto.randomUUID());
      const headers = { 'content-type': TYPES[r.ext].mime, 'content-length': String(r.size) };
      return json({ key, url: await presign(aws, cfg, key, 'PUT', 300, headers), headers });
    }
    const fn = VIEWERS[r.product];
    if (!fn || !(await rpc(fn, { p_slug: r.slug, p_key: r.key }))) return json({ error: 'BAD_CODE' }, 403);
    const urls: Record<string, string> = {};
    for (const f of r.files) urls[f] = await presign(aws, cfg, f, 'GET', 3600);
    return json({ urls });
  } catch {
    return json({ error: 'SERVER' }, 500); // detail error tidak dibocorkan ke perangkat
  }
});
