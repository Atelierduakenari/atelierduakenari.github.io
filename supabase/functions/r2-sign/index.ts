// r2-sign · Edge Function bersama semua produk Atelier Dua Kenari (KONVENSI.md).
// Membuat presigned URL Cloudflare R2 yang berlaku beberapa menit. Kunci R2 hanya ada di secrets fungsi ini.
//
// Permintaan (POST JSON):
//   { "aksi": "unggah" | "lihat", "produk": "booth" | ..., "cred": "<kredensial produk>", "key": "events/<slug>/<produk>/<yyyy-mm-dd>/<id>.<ext>",
//     "contentType": "image/jpeg" (wajib untuk unggah) }
// Izin TIDAK diputuskan di sini: fungsi memanggil RPC milik produk, <produk>_boleh_unggah(p_cred, p_key)
// atau <produk>_boleh_lihat(p_cred, p_key), yang memeriksa kode perangkat / kode tamu di database.
// Produk baru cukup menambah dua RPC itu di SQL-nya lalu namanya di PRODUK di bawah.
//
// Secrets (Supabase Dashboard > Edge Functions > Secrets): R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
// R2_BUCKET (dua-kenari-media). SUPABASE_URL dan SUPABASE_ANON_KEY sudah disediakan Supabase.
// Deploy: supabase functions deploy r2-sign --no-verify-jwt   (tamu/perangkat tidak login; izin lewat RPC)
import { AwsClient } from "npm:aws4fetch@1.0.20";

const PRODUK = new Set(["booth"]); // tambah: "audio", "digicam", ...
const BERLAKU = { unggah: 300, lihat: 3600 }; // detik
const JENIS = /^(image\/(jpeg|png|webp)|video\/(webm|mp4)|audio\/(webm|mp4|mpeg|ogg))$/;
const KEY = /^events\/[a-z0-9-]{3,60}\/[a-z0-9-]{2,30}\/\d{4}-\d{2}-\d{2}\/[0-9a-zA-Z-]{8,64}\.[a-z0-9]{2,5}$/;

const env = (k: string) => {
  const v = Deno.env.get(k);
  if (!v) throw new Error(`Secret ${k} belum diisi`);
  return v;
};
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type, authorization, apikey, x-client-info",
  "access-control-allow-methods": "POST, OPTIONS",
};
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });

async function boleh(produk: string, aksi: string, cred: string, key: string): Promise<boolean> {
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${produk}_boleh_${aksi}`, {
    method: "POST",
    headers: { apikey: env("SUPABASE_ANON_KEY"), authorization: `Bearer ${env("SUPABASE_ANON_KEY")}`, "content-type": "application/json" },
    body: JSON.stringify({ p_cred: cred, p_key: key }),
  });
  return r.ok && (await r.json()) === true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return json(405, { error: "Pakai POST" });
  let b: { aksi?: string; produk?: string; cred?: string; key?: string; contentType?: string };
  try { b = await req.json(); } catch { return json(400, { error: "Body bukan JSON" }); }
  const { aksi = "", produk = "", cred = "", key = "", contentType = "" } = b;

  if (aksi !== "unggah" && aksi !== "lihat") return json(400, { error: "aksi harus unggah atau lihat" });
  if (!PRODUK.has(produk)) return json(400, { error: "produk tidak dikenal" });
  if (!KEY.test(key) || key.includes("..")) return json(400, { error: "key tidak valid" });
  if (aksi === "unggah" && !JENIS.test(contentType)) return json(400, { error: "contentType tidak diizinkan" });
  if (typeof cred !== "string" || cred.length < 16 || cred.length > 200) return json(403, { error: "Tidak diizinkan" });

  try {
    if (!(await boleh(produk, aksi, cred, key))) return json(403, { error: "Tidak diizinkan" });
    const r2 = new AwsClient({ accessKeyId: env("R2_ACCESS_KEY_ID"), secretAccessKey: env("R2_SECRET_ACCESS_KEY"), service: "s3", region: "auto" });
    const url = new URL(`https://${env("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com/${env("R2_BUCKET")}/${key}`);
    url.searchParams.set("X-Amz-Expires", String(BERLAKU[aksi]));
    const signed = await r2.sign(new Request(url, {
      method: aksi === "unggah" ? "PUT" : "GET",
      headers: aksi === "unggah" ? { "content-type": contentType } : {},
    }), { aws: { signQuery: true } });
    return json(200, { url: signed.url, method: signed.method, berlaku: BERLAKU[aksi],
      headers: aksi === "unggah" ? { "content-type": contentType } : {} });
  } catch (e) {
    return json(500, { error: String((e as Error).message || e) });
  }
});
