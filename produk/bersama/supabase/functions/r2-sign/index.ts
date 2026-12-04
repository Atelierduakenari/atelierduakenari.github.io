// Supabase Edge Function r2-sign (BERSAMA semua produk Dua Kenari).
// Membuat presigned URL Cloudflare R2 yang berlaku beberapa menit. Kunci R2 hanya ada di secrets fungsi ini.
// Deploy: supabase functions deploy r2-sign --no-verify-jwt   (perangkat acara tidak login; keamanan = kode perangkat/moderasi)
// Secrets: supabase secrets set R2_ACCOUNT_ID=... R2_ACCESS_KEY_ID=... R2_SECRET_ACCESS_KEY=... R2_BUCKET=dua-kenari-media
//          R2_PUBLIC_BUCKET=dua-kenari-undangan R2_PUBLIC_URL=https://pub-....r2.dev   (isi undangan; tanpa ini dasbor tetap memakai Supabase Storage)
import { AwsClient } from 'npm:aws4fetch@1.0.20';
import { gantiAlamat, kunciPribadi, kunciUndangan, objectKey, presign, PRIBADI_TYPES, TYPES, validate, validateDaftar, validateOwner, validatePribadi, validateUndangan, viewerCall } from './inti.ts';

const env = (k: string) => Deno.env.get(k) ?? '';
const aws = new AwsClient({ accessKeyId: env('R2_ACCESS_KEY_ID'), secretAccessKey: env('R2_SECRET_ACCESS_KEY'), service: 's3', region: 'auto' });
const cfg = { account: env('R2_ACCOUNT_ID'), bucket: env('R2_BUCKET') || 'dua-kenari-media' };
const pub = { account: env('R2_ACCOUNT_ID'), bucket: env('R2_PUBLIC_BUCKET'), url: env('R2_PUBLIC_URL').replace(/\/+$/, '') };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Fungsi SQL dipanggil dengan service role (device_event & gb_event_by_key tidak terbuka untuk tamu).
// New projects may only inject the new secret keys (SUPABASE_SECRET_KEYS, JSON); those go in apikey alone, not as a Bearer JWT.
const LEGACY = env('SUPABASE_SERVICE_ROLE_KEY');
const SECRET = (() => { try { return String(Object.values(JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}'))[0] ?? ''); } catch { return ''; } })();
const AUTH: Record<string, string> = LEGACY ? { apikey: LEGACY, Authorization: `Bearer ${LEGACY}` } : { apikey: SECRET };
async function rpc(fn: string, args: unknown) {
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { ...AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error('DB');
  return r.json();
}
const rest = (path: string, init: RequestInit = {}) => fetch(`${env('SUPABASE_URL')}${path}`, { ...init, headers: { ...AUTH, 'Content-Type': 'application/json', ...(init.headers || {}) } });

// Owner dashboard: the caller's login token decides; only files of an event that user owns are signed.
async function ownerFiles(req: Request, body: unknown) {
  const o = validateOwner(body);
  const who = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: req.headers.get('apikey') || '', Authorization: req.headers.get('authorization') || '' } });
  if (!who.ok) return json({ error: 'LOGIN' }, 401);
  const { id } = await who.json();
  const owned = await (await rest(`/rest/v1/events?slug=eq.${o.slug}&owner=eq.${id}&select=id`)).json();
  if (!Array.isArray(owned) || !owned.length) return json({ error: 'NOT_OWNER' }, 403);
  const urls: Record<string, string> = {};
  for (const f of o.files) urls[f] = await presign(aws, cfg, f, 'GET', 3600);
  return json({ urls });
}

// Owner's personal music shelf: logged-in user who is in the pemilik table, folder pribadi/<their id>/ only.
async function pribadi(req: Request, body: any) {
  const p = validatePribadi(body);
  const who = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: req.headers.get('apikey') || '', Authorization: req.headers.get('authorization') || '' } });
  if (!who.ok) return json({ error: 'LOGIN' }, 401);
  const { id } = await who.json();
  if (!/^[0-9a-f-]{36}$/.test(id || '')) return json({ error: 'LOGIN' }, 401);
  const pem = await (await rest(`/rest/v1/pemilik?user_id=eq.${id}&select=user_id`)).json();
  if (!Array.isArray(pem) || !pem.length) return json({ error: 'NOT_OWNER' }, 403);
  const dasar = `https://${cfg.account}.r2.cloudflarestorage.com/${cfg.bucket}`;
  if (p.op === 'list') {
    const r = await aws.fetch(`${dasar}?list-type=2&max-keys=1000&prefix=${encodeURIComponent(kunciPribadi(id, ''))}`);
    if (!r.ok) return json({ error: 'SERVER' }, 500);
    const xml = await r.text();
    const files = [...xml.matchAll(/<Contents>[\s\S]*?<Key>([^<]+)<\/Key>[\s\S]*?<Size>(\d+)<\/Size>[\s\S]*?<\/Contents>/g)]
      .map((m) => ({ file: m[1].split('/').pop(), size: Number(m[2]) }));
    return json({ files });
  }
  if (p.op === 'put') {
    const file = `${p.name}.${p.ext}`, headers = { 'content-type': PRIBADI_TYPES[p.ext].mime, 'content-length': String(p.size) };
    return json({ file, url: await presign(aws, cfg, kunciPribadi(id, file), 'PUT', 600, headers), headers });
  }
  if (p.op === 'hapus') {
    for (const f of p.files) await aws.fetch(`${dasar}/${kunciPribadi(id, f)}`, { method: 'DELETE' });
    return json({ ok: true });
  }
  const urls: Record<string, string> = {};
  for (const f of p.files) urls[f] = await presign(aws, cfg, kunciPribadi(id, f), 'GET', 6 * 3600);
  return json({ urls });
}

// Invitation photos & music in the public R2 bucket: only the logged-in owner of that event (same rule as the old Storage policy).
async function undangan(req: Request, body: any) {
  const u = validateUndangan(body);
  if (!pub.bucket || !/^https:\/\/[^/]+$/.test(pub.url)) return json({ error: 'BELUM_SIAP' }, 503);
  const who = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: req.headers.get('apikey') || '', Authorization: req.headers.get('authorization') || '' } });
  if (!who.ok) return json({ error: 'LOGIN' }, 401);
  const { id } = await who.json();
  if (!/^[0-9a-f-]{36}$/.test(id || '')) return json({ error: 'LOGIN' }, 401);
  const ev = await (await rest(`/rest/v1/events?slug=eq.${u.slug}&owner=eq.${id}&select=id,config`)).json();
  if (!Array.isArray(ev) || !ev.length) return json({ error: 'NOT_OWNER' }, 403);
  if (u.op === 'put') {
    const key = kunciUndangan(u.slug, `${u.jenis}-${crypto.randomUUID().slice(0, 8)}.${u.ext}`);
    const headers = { 'content-type': TYPES[u.ext].mime, 'content-length': String(u.size) };
    return json({ url: await presign(aws, pub, key, 'PUT', 600, headers), headers, src: `${pub.url}/${key}` });
  }
  // pindah: copy every old file of this event, then point the config at the copies. Old files stay (the owner deletes them later).
  const lama = `${env('SUPABASE_URL')}/storage/v1/object/public/undangan/${u.slug}/`;
  const daftar = await (await rest('/storage/v1/object/list/undangan', { method: 'POST', body: JSON.stringify({ prefix: u.slug, limit: 1000 }) })).json();
  if (!Array.isArray(daftar)) return json({ error: 'SERVER' }, 500);
  let disalin = 0;
  for (const f of daftar.filter((x: any) => x?.id && /^[\w.-]+$/.test(x.name || ''))) {
    const asal = await fetch(lama + f.name);
    if (!asal.ok) return json({ error: 'SALIN', file: f.name, disalin }, 502);
    const isi = await asal.arrayBuffer();
    const r = await aws.fetch(`https://${pub.account}.r2.cloudflarestorage.com/${pub.bucket}/${kunciUndangan(u.slug, f.name)}`,
      { method: 'PUT', body: isi, headers: { 'content-type': asal.headers.get('content-type') || 'application/octet-stream' } });
    if (!r.ok) return json({ error: 'SALIN', file: f.name, disalin }, 502);
    disalin++;
  }
  const g = gantiAlamat(ev[0].config, lama, `${pub.url}/undangan/${u.slug}/`);
  if (g.jumlah) {
    const w = await rest(`/rest/v1/events?id=eq.${ev[0].id}`, { method: 'PATCH', body: JSON.stringify({ config: g.config }) });
    if (!w.ok) return json({ error: 'SERVER', disalin }, 500);
  }
  return json({ disalin, diganti: g.jumlah });
}

// First owner account without e-mail confirmation; refused once any owner exists (pemilik_pertama makes this user the owner).
async function firstOwner(body: unknown) {
  const d = validateDaftar(body);
  const ada = await (await rest('/rest/v1/pemilik?select=user_id&limit=1')).json();
  if (!Array.isArray(ada)) return json({ error: 'SERVER' }, 500);
  if (ada.length) return json({ error: 'SUDAH_ADA' }, 409);
  const r = await rest('/auth/v1/admin/users', { method: 'POST', body: JSON.stringify({ ...d, email_confirm: true }) });
  if (!r.ok) return json({ error: 'DAFTAR', detail: ((await r.json().catch(() => ({}))) as { msg?: string }).msg || '' }, 400);
  return json({ ok: true });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (req.method !== 'POST') return json({ error: 'METHOD' }, 405);
  let body: any, r;
  try { body = await req.json(); } catch { return json({ error: 'BAD_REQUEST' }, 400); }
  try {
    if (body?.mode === 'pemilik') return await ownerFiles(req, body);
    if (body?.mode === 'daftar-pemilik') return await firstOwner(body);
    if (body?.mode === 'pribadi') return await pribadi(req, body);
    if (body?.mode === 'undangan') return await undangan(req, body);
  } catch (e) {
    const m = (e as Error).message;
    return /^BAD_/.test(m) ? json({ error: m }, 400) : json({ error: 'SERVER' }, 500);
  }
  try { r = validate(body); } catch (e) { return json({ error: (e as Error).message }, 400); }
  try {
    if (r.mode === 'put') {
      const key = objectKey(r, new Date(), crypto.randomUUID());
      // A guest code gets a one-file "ticket" (Telepon SQL checks the add-on, the guest, and the limits); a device needs its code.
      const ok = r.guest
        ? await rpc('audio_jauh_tiket_baru', { p_slug: r.slug, p_guest_code: r.guest, p_r2_key: key })
        : await rpc('device_event', { p_slug: r.slug, p_code: r.code, p_produk: r.product });  // kode QR digicam hanya untuk digicam
      if (!ok) return json({ error: 'BAD_CODE' }, 403);
      const headers = { 'content-type': TYPES[r.ext].mime, 'content-length': String(r.size) };
      return json({ key, url: await presign(aws, cfg, key, 'PUT', 300, headers), headers });
    }
    const v = viewerCall(r);
    if (!v || !(await rpc(v.fn, v.args))) return json({ error: 'BAD_CODE' }, 403);
    const urls: Record<string, string> = {};
    for (const f of r.files) urls[f] = await presign(aws, cfg, f, 'GET', 3600);
    return json({ urls });
  } catch {
    return json({ error: 'SERVER' }, 500); // detail error tidak dibocorkan ke perangkat
  }
});
