/* Salin MESIN BERSAMA iPadBooth (sumber: folder ini) ke booth toko Tjap Dua Koi.
   Pakai: node produk/ipadbooth-acara/salin-mesin.mjs "<folder repo website Koi>"
   Lalu di repo Koi: jalankan uji (_uji/test_booth_inti.mjs, test_booth.py), commit, dan push lewat cabang seperti biasa. */
import fs from "node:fs";import path from "node:path";import {fileURLToPath} from "node:url";
const sini=path.dirname(fileURLToPath(import.meta.url)),koi=process.argv[2];
if(!koi||!fs.existsSync(path.join(koi,"booth","booth.js"))){console.error("Beri folder repo website Koi (yang berisi booth/booth.js).");process.exit(1)}
for(const f of ["inti.js","kamera.js","komposisi.js","cetak.js"]){
  const isi=fs.readFileSync(path.join(sini,f),"utf8").replace(/\r/g,"");
  fs.writeFileSync(path.join(koi,"booth",f),isi);console.log("disalin",f);
}
