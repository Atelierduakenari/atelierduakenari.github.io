/* =====================================================================
   PENGATURAN iPADBOOTH ACARA · project Supabase "dua-kenari" (KONVENSI.md)
   Isi setelah chat utama membuat project + memasang Edge Function r2-sign.
   - supabaseUrl / supabaseKey: Project URL + kunci "publishable/anon" (boleh publik; keamanan di database).
   - r2SignUrl: <supabaseUrl>/functions/v1/r2-sign
   - hasilUrl: halaman hasil tamu (QR). Kosong = folder m/ di sebelah halaman ini.
   JANGAN menaruh kunci "secret" / "service_role" di sini.
   Selama kosong, booth berjalan dalam MODE UJI (foto hanya disimpan di alat).
   ===================================================================== */
window.BOOTH_CONFIG = {
  supabaseUrl: "https://trqjrhgtvvfviwcdhccp.supabase.co",
  supabaseKey: "sb_publishable_u1ddXj_2pbs27cqPpJi9Zg_Q78So7lr",
  r2SignUrl: "https://trqjrhgtvvfviwcdhccp.supabase.co/functions/v1/r2-sign",
  skema: { "Accept-Profile": "kenari", "Content-Profile": "kenari" }, // data Kenari: schema "kenari" di project Usaha Koi & Kenari
  hasilUrl: "",
  merek: "dk" // mesin bersama: "dk" = tampilan acara Dua Kenari (tanpa ini mesin memakai tampilan toko Tjap Dua Koi)
};
