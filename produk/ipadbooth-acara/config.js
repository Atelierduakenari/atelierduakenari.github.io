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
  supabaseUrl: "https://vbeueqssgurlxbtbdxtg.supabase.co",
  supabaseKey: "sb_publishable_TnKLnhGmMRoltpwcptwmCQ_mC6z4WhG",
  r2SignUrl: "https://vbeueqssgurlxbtbdxtg.supabase.co/functions/v1/r2-sign",
  hasilUrl: "",
  merek: "dk" // mesin bersama: "dk" = tampilan acara Dua Kenari (tanpa ini mesin memakai tampilan toko Tjap Dua Koi)
};
