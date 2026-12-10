/* iPadBooth Acara · antrean unggah offline (KONVENSI: simpan dulu di perangkat, kirim begitu ada sinyal).
   Alur per foto: IndexedDB → Edge Function bersama r2-sign (mode put, produk "ipadbooth-acara") → PUT ke R2
   (bucket dua-kenari-media) → RPC booth_photo_add. Tiap langkah aman diulang: r2-sign memberi key baru,
   booth_photo_add idempoten per id foto. Tanpa supabase-js: cukup fetch ke REST RPC. */
(function(g){
"use strict";
const DBN="dk-booth-antrean",ST="antrean";
let cfg=null,jalan=false,tunda=0,dengar=[];

function db(){return new Promise((ok,gagal)=>{const r=indexedDB.open(DBN,1);
  r.onupgradeneeded=()=>r.result.createObjectStore(ST,{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>gagal(r.error)})}
async function tx(mode,f){const d=await db();return new Promise((ok,gagal)=>{const t=d.transaction(ST,mode),s=t.objectStore(ST);let hasil;
  Promise.resolve(f(s)).then(v=>{hasil=v});t.oncomplete=()=>ok(hasil);t.onerror=()=>gagal(t.error)})}
const semua=()=>tx("readonly",s=>new Promise(ok=>{const r=s.getAll();r.onsuccess=()=>ok(r.result)}));
const taruh=rec=>tx("readwrite",s=>{s.put(rec)});

async function rpc(fn,args){
  const r=await fetch(`${cfg.supabaseUrl.replace(/\/+$/,"")}/rest/v1/rpc/${fn}`,{method:"POST",
    headers:{...cfg.skema,apikey:cfg.supabaseKey,Authorization:"Bearer "+cfg.supabaseKey,"Content-Type":"application/json"},body:JSON.stringify(args)});
  if(!r.ok){let m="";try{m=(await r.json()).message}catch(e){}throw new Error(m||("RPC "+r.status))}
  return r.json();
}

async function kirimSatu(rec){
  if(!rec.r2_key){ // 1-2: minta izin lalu unggah file
    const s=await fetch(cfg.r2SignUrl,{method:"POST",headers:{"Content-Type":"application/json",apikey:cfg.supabaseKey,Authorization:"Bearer "+cfg.supabaseKey},
      body:JSON.stringify({mode:"put",slug:rec.slug,code:rec.code,product:"ipadbooth-acara",ext:rec.ext,size:rec.blob.size})});
    if(!s.ok)throw new Error("r2-sign "+s.status);
    const {key,url,headers}=await s.json();
    const h=Object.assign({},headers);delete h["content-length"]; // browser mengisi sendiri
    const p=await fetch(url,{method:"PUT",headers:h,body:rec.blob});
    if(!p.ok)throw new Error("R2 "+p.status);
    rec.r2_key=key;await taruh(rec); // file sudah di R2; jangan unggah ulang bila langkah 3 gagal
  }
  // 3: catat di database. rec.catat = RPC lain (mis. wawancara_add) dengan argumen tambahan rec.args.
  if(rec.catat){const a=Object.assign({p_slug:rec.slug,p_code:rec.code,p_id:rec.id,p_r2_key:rec.r2_key,p_taken_at:rec.taken_at},rec.args);
    try{await rpc(rec.catat,a)}
    catch(e){ // database versi lama belum kenal argumen baru: catat tanpa argumen opsional (bawaannya selalu pilihan yang paling aman)
      if(!(rec.argsOpsional||[]).length||!/could not find the function|PGRST202/i.test(e.message))throw e;
      for(const k of rec.argsOpsional)delete a[k];await rpc(rec.catat,a)}}
  else await rpc("booth_photo_add",{p_slug:rec.slug,p_code:rec.code,p_id:rec.id,p_share:rec.share,p_r2_key:rec.r2_key,
    p_kind:rec.kind,p_layout:rec.layout,p_taken_at:rec.taken_at});
  rec.terkirim=Date.now();delete rec.blob;await taruh(rec); // blob dilepas supaya penyimpanan tablet tidak penuh
}

async function putar(){
  if(jalan||!cfg)return;jalan=true;
  try{
    for(const rec of (await semua()).filter(r=>!r.terkirim).sort((a,b)=>a.t-b.t)){
      if(!navigator.onLine)break;
      try{await kirimSatu(rec);tunda=0}
      catch(e){rec.coba=(rec.coba||0)+1;rec.galat=String(e.message||e);await taruh(rec);tunda=Math.min(60000,(tunda||2000)*2);break}
    }
  }finally{jalan=false;kabar()}
  const sisa=(await semua()).some(r=>!r.terkirim);
  if(sisa)setTimeout(putar,tunda||5000);
}
async function status(){const a=await semua(),b=a.filter(r=>!r.terkirim);return {menunggu:b.length,terkirim:a.length-b.length,
  galat:(b.find(r=>r.galat)||{}).galat||null,gagal:b.filter(r=>r.galat).length,tertua:b.length?Math.min(...b.map(r=>r.t)):null}}
async function kabar(){const s=await status();for(const f of dengar)try{f(s)}catch(e){}}

/* Kode bagikan untuk QR tamu: 24 karakter acak (url-safe). */
function kodeBagikan(){const b=new Uint8Array(18);crypto.getRandomValues(b);return btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_")}

g.BoothKirim={
  aktif:c=>!!(c&&c.supabaseUrl&&c.supabaseKey&&c.r2SignUrl),
  mulai(c){cfg=c;addEventListener("online",putar);putar()},
  /* rec: {slug, code, blob, kind:"foto"|"video", layout, ext:"jpg"} → {id, share} untuk QR, langsung (tanpa menunggu sinyal) */
  async tambah(rec){
    const id=crypto.randomUUID(),share=kodeBagikan();
    await taruh(Object.assign({id,share,t:Date.now(),taken_at:new Date().toISOString()},rec));
    kabar();setTimeout(putar,0);return {id,share};
  },
  status,dengar(f){dengar.push(f)},rpc:(fn,a)=>rpc(fn,a),atur(c){cfg=c}
};
})(window);
