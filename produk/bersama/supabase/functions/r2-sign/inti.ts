// Logika r2-sign tanpa ketergantungan Deno, supaya bisa dites dengan Node (lihat ../../tes/).
// PUT: perangkat acara (kode perangkat) minta URL unggah sementara. GET: pengantin (kode moderasi) minta URL lihat sementara.

export const PRODUCTS = ['buku-tamu-digital', 'ipadbooth-acara', 'qr-digicam', 'telepon-pesan-suara', 'vinyl-player'] as const;
export const TYPES: Record<string, { mime: string; max: number }> = {
  jpg: { mime: 'image/jpeg', max: 15e6 }, png: { mime: 'image/png', max: 15e6 }, webp: { mime: 'image/webp', max: 15e6 },
  webm: { mime: 'video/webm', max: 200e6 }, mp4: { mime: 'video/mp4', max: 200e6 }, mov: { mime: 'video/quicktime', max: 200e6 },
  m4a: { mime: 'audio/mp4', max: 30e6 }, mp3: { mime: 'audio/mpeg', max: 30e6 }, ogg: { mime: 'audio/ogg', max: 30e6 },
  weba: { mime: 'audio/webm', max: 30e6 },
};

// GET checkers per product (SQL functions, service_role only). `files: true` means the checker also receives the
// requested file list, so a guest's token can only open its own files, not other guests' files in the same event.
export const VIEWERS: Record<string, { fn: string; files?: boolean }> = {
  'buku-tamu-digital': { fn: 'gb_event_by_key' },
  'telepon-pesan-suara': { fn: 'audio_boleh_lihat', files: true },
  'ipadbooth-acara': { fn: 'booth_boleh_lihat', files: true },
  'qr-digicam': { fn: 'digicam_boleh_lihat', files: true },
  'vinyl-player': { fn: 'vinyl_boleh_lihat', files: true },  // kunci dengar tamu atau kode perangkat pemutar
};
export function viewerCall(r: GetReq): { fn: string; args: Record<string, unknown> } | null {
  const v = VIEWERS[r.product];
  if (!v) return null;
  return { fn: v.fn, args: v.files ? { p_slug: r.slug, p_key: r.key, p_files: r.files } : { p_slug: r.slug, p_key: r.key } };
}
const SLUG = /^[a-z0-9-]{3,60}$/;

// code = event device code; guest = invitation guest code (only for a remote voice message, Telepon 'pesan-jauh').
export type PutReq = { mode: 'put'; slug: string; code?: string; guest?: string; product: string; ext: string; size: number };
export type GetReq = { mode: 'get'; slug: string; key: string; product: string; files: string[] };

export function validate(b: any): PutReq | GetReq {
  if (!b || typeof b !== 'object') throw new Error('BAD_REQUEST');
  if (!SLUG.test(b.slug || '')) throw new Error('BAD_SLUG');
  if (!PRODUCTS.includes(b.product)) throw new Error('BAD_PRODUCT');
  if (b.mode === 'put') {
    const t = TYPES[String(b.ext || '').toLowerCase()];
    if (!t) throw new Error('BAD_TYPE');
    if (!Number.isInteger(b.size) || b.size <= 0 || b.size > t.max) throw new Error('BAD_SIZE');
    const ext = b.ext.toLowerCase();
    if (b.guest !== undefined) { // remote voice message from the invitation: narrower than a device upload
      if (b.product !== 'telepon-pesan-suara' || !['weba', 'm4a'].includes(ext)) throw new Error('BAD_TYPE');
      if (b.size > 10e6) throw new Error('BAD_SIZE');
      if (typeof b.guest !== 'string' || !/^[a-z0-9]{3,16}$/.test(b.guest)) throw new Error('BAD_CODE');
      return { mode: 'put', slug: b.slug, guest: b.guest, product: b.product, ext, size: b.size };
    }
    if (typeof b.code !== 'string' || b.code.length < 6 || b.code.length > 40) throw new Error('BAD_CODE');
    return { mode: 'put', slug: b.slug, code: b.code, product: b.product, ext, size: b.size };
  }
  if (b.mode === 'get') {
    const files = Array.isArray(b.files) ? b.files.slice(0, 200) : [];
    // Hanya file acara itu sendiri, di folder produk itu, tanpa "..".
    const prefix = `events/${b.slug}/${b.product}/`;
    if (!files.length || files.some((f: unknown) => typeof f !== 'string' || !f.startsWith(prefix) || f.includes('..') || !/^[a-z0-9/._-]+$/.test(f))) throw new Error('BAD_FILES');
    if (typeof b.key !== 'string' || b.key.length < 6 || b.key.length > 40) throw new Error('BAD_CODE');
    return { mode: 'get', slug: b.slug, key: b.key, product: b.product, files };
  }
  throw new Error('BAD_MODE');
}

// Owner dashboard: any file of one event (all products), checked against the logged-in owner in index.ts.
export type OwnerReq = { mode: 'pemilik'; slug: string; files: string[] };
export function validateOwner(b: any): OwnerReq {
  if (!b || !SLUG.test(b.slug || '')) throw new Error('BAD_SLUG');
  const files = Array.isArray(b.files) ? b.files.slice(0, 200) : [];
  const prefix = `events/${b.slug}/`;
  if (!files.length || files.some((f: unknown) => typeof f !== 'string' || !f.startsWith(prefix) || f.includes('..') || !/^[a-z0-9/._-]+$/.test(f))) throw new Error('BAD_FILES');
  return { mode: 'pemilik', slug: b.slug, files };
}

// Owner's personal music shelf (vinyl-player/pribadi): R2 folder pribadi/<owner user id>/, owner login only, never public.
// File name = base64url of the display name ("Artis - Judul") + extension, so the key stays URL-safe.
export const PRIBADI_EXT = ['mp3', 'm4a', 'jpg', 'png', 'webp'];
export type PribadiReq = { op: 'list' } | { op: 'put'; name: string; ext: string; size: number } | { op: 'get' | 'hapus'; files: string[] };
export function validatePribadi(b: any): PribadiReq {
  const op = b?.op;
  if (op === 'list') return { op };
  if (op === 'put') {
    const ext = String(b.ext || '').toLowerCase(), t = TYPES[ext];
    if (!PRIBADI_EXT.includes(ext) || !t) throw new Error('BAD_TYPE');
    if (!Number.isInteger(b.size) || b.size <= 0 || b.size > t.max) throw new Error('BAD_SIZE');
    if (typeof b.name !== 'string' || !/^[A-Za-z0-9_-]{1,160}$/.test(b.name)) throw new Error('BAD_NAME');
    return { op, name: b.name, ext, size: b.size };
  }
  if (op === 'get' || op === 'hapus') {
    const files = Array.isArray(b.files) ? b.files.slice(0, 200) : [];
    if (!files.length || files.some((f: unknown) => typeof f !== 'string' || !/^[A-Za-z0-9_-]{1,160}\.(mp3|m4a|jpg|png|webp)$/.test(f))) throw new Error('BAD_FILES');
    return { op, files };
  }
  throw new Error('BAD_MODE');
}
// files are bare names; the folder always comes from the verified login, so one owner can never reach another's folder.
export const kunciPribadi = (uid: string, file: string) => `pribadi/${uid}/${file}`;

// First owner sign-up without e-mail (only while no owner exists; checked in index.ts).
export function validateDaftar(b: any): { email: string; password: string } {
  const email = String(b?.email || '').trim().toLowerCase();
  const password = String(b?.password || '');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 120) throw new Error('BAD_EMAIL');
  if (password.length < 8 || password.length > 72) throw new Error('BAD_PASSWORD');
  return { email, password };
}

// KONVENSI: events/<slug>/<produk>/<tahun-bulan-tanggal>/<id>.<ext>
export function objectKey(r: PutReq, now: Date, id: string): string {
  const day = new Date(now.getTime() + 8 * 3600e3).toISOString().slice(0, 10); // tanggal WITA
  return `events/${r.slug}/${r.product}/${day}/${id}.${r.ext}`;
}

type Signer = { sign: (req: Request, opts: any) => Promise<Request> };
export async function presign(aws: Signer, cfg: { account: string; bucket: string }, key: string, method: 'PUT' | 'GET', seconds: number, headers: Record<string, string> = {}) {
  const url = new URL(`https://${cfg.account}.r2.cloudflarestorage.com/${cfg.bucket}/${key}`);
  url.searchParams.set('X-Amz-Expires', String(seconds));
  // allHeaders: content-type & content-length ikut ditandatangani, jadi ukuran/tipe tidak bisa dipalsukan saat PUT.
  const signed = await aws.sign(new Request(url, { method, headers }), { aws: { signQuery: true, allHeaders: true } });
  return signed.url;
}
