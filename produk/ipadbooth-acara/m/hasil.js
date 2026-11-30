/* Halaman hasil tamu (dari QR booth): ?f=<id foto>&s=<kode bagikan>.
   booth_photo_get → 'dikirim' (cek ulang tiap 15 dtk) | 'dihapus' | 'ada' → r2-sign mode get → tampilkan + unduh. */
(function(){
"use strict";
const $=id=>document.getElementById(id),CFG=window.BOOTH_CONFIG||{};
const q=new URLSearchParams(location.search),F=q.get("f")||"",SH=q.get("s")||"";
let urlBlob=null,timer=null;

function tampil(id){for(const s of document.querySelectorAll("main section"))s.hidden=s.id!==id}
function galat(t){$("galat").textContent=t;tampil("s-galat")}
const hdr={"Content-Type":"application/json",apikey:CFG.supabaseKey,Authorization:"Bearer "+CFG.supabaseKey};
async function rpc(fn,a){const r=await fetch(CFG.supabaseUrl.replace(/\/+$/,"")+"/rest/v1/rpc/"+fn,{method:"POST",headers:hdr,body:JSON.stringify(a)});
  if(!r.ok)throw new Error("Server "+r.status);return r.json()}

function pakaiTema(d){
  const t=d.theme||{},R=document.documentElement.style,hex=v=>/^#[0-9a-fA-F]{6}$/.test(v||"");
  if(hex(t.bg))R.setProperty("--bg",t.bg);if(hex(t.fg))R.setProperty("--fg",t.fg);if(hex(t.accent))R.setProperty("--ac",t.accent);
  const nama=/^[A-Za-z0-9 ]{2,40}$/;
  if(nama.test(t.font_display||"")){R.setProperty("--fd",`"${t.font_display}",Georgia,serif`);
    const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family="+t.font_display.replace(/ /g,"+")+"&display=swap";document.head.appendChild(l)}
  if(Array.isArray(d.names))$("judul").textContent=d.names.join(" & ");
}

async function muat(){
  clearTimeout(timer);
  if(!CFG.supabaseUrl||!CFG.r2SignUrl)return galat("Halaman ini belum disambungkan ke server (mode uji).");
  if(!/^[0-9a-f-]{36}$/.test(F)||SH.length<16)return galat("Link tidak lengkap. Pindai ulang QR dari booth.");
  try{
    const d=await rpc("booth_photo_get",{p_id:F,p_share:SH});
    if(d.status==="dikirim"){tampil("s-kirim");timer=setTimeout(muat,15000);return}
    if(d.status==="dihapus")return tampil("s-hapus");
    pakaiTema(d);
    const s=await fetch(CFG.r2SignUrl,{method:"POST",headers:hdr,body:JSON.stringify({mode:"get",slug:d.slug,product:"ipadbooth-acara",key:SH,files:[d.r2_key]})});
    if(!s.ok)throw new Error("Link foto "+s.status);
    const url=(await s.json()).urls[d.r2_key];
    const b=await (await fetch(url)).blob(); // blob: unduhan bernama file, tidak membuka tab R2
    if(urlBlob)URL.revokeObjectURL(urlBlob);urlBlob=URL.createObjectURL(b);
    $("foto").src=urlBlob;$("unduh").href=urlBlob;
    const file=new File([b],"foto-booth.jpg",{type:b.type||"image/jpeg"});
    if(navigator.canShare&&navigator.canShare({files:[file]})){$("bagikan").hidden=false;$("bagikan").onclick=()=>navigator.share({files:[file]}).catch(()=>{})}
    tampil("s-ada");
  }catch(e){galat("Periksa sinyal HP lalu coba lagi. ("+(e.message||e)+")")}
}
$("coba").onclick=muat;
$("hapus").onclick=async()=>{
  $("hapus").disabled=true;
  try{await rpc("booth_photo_delete",{p_id:F,p_share:SH});tampil("s-hapus")}catch(e){galat("Gagal menghapus. Coba lagi. ("+e.message+")")}
  finally{$("hapus").disabled=false}
};
muat();
})();
