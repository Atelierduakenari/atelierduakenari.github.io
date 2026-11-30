/* Wawancara Tamu (khusus kru): kartu pertanyaan → data tamu + izin → rekam video tegak (maks 60 dtk) → tinjau → simpan.
   Mode acara: antrean offline kirim.js → r2-sign PUT → RPC wawancara_add (supabase/wawancara.sql).
   Mode uji (config.js belum lengkap): video hanya di alat ini, bisa diunduh. */
(function(){
"use strict";
const $=id=>document.getElementById(id),CFG=window.BOOTH_CONFIG||{},KR=window.BoothKirim;
const AKTIF=KR.aktif(CFG),KUNCI="dk.wawancara.pasang",BATAS=60;
const q=new URLSearchParams(location.search);
const S={pasang:null,config:null,tanya:"",hadap:"environment",stream:null,rec:null,potong:[],mulai:0,blob:null,ext:"webm",durasi:0,url:null,detak:null};
const baca=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const tulis=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

function layar(id){for(const s of document.querySelectorAll("body>section"))s.hidden=s.id!==id;scrollTo(0,0)}
function pesan(t){const p=$("pesan");p.textContent=t;p.hidden=false;clearTimeout(pesan.t);pesan.t=setTimeout(()=>p.hidden=true,3500)}
const mmss=d=>`${Math.floor(d/60)}:${String(Math.floor(d%60)).padStart(2,"0")}`;

/* ---------- Masuk ---------- */
async function masuk(slug,code){
  if(!AKTIF){S.pasang={slug:slug||"mode-uji",code:""};
    S.config={names:["Acara contoh"],paket:{"wawancara-tamu":{pilihan:"keliling",jam:2,tambahan:[]}}};return}
  const ev=await KR.rpc("booth_event",{p_slug:slug,p_code:code});
  if(!ev)throw new Error("Alamat acara atau kode perangkat salah, atau acara belum aktif.");
  S.pasang={slug,code};S.config=ev.config||{};tulis(KUNCI,{slug,code,config:S.config}); // config disimpan untuk dipakai saat offline
}
const paket=()=>(S.config&&S.config.paket||{})["wawancara-tamu"]||null;

function siap(){
  const n=S.config.names;$("acara").textContent=(AKTIF?"":"MODE UJI · ")+(Array.isArray(n)?n.join(" & "):S.pasang.slug);
  if(!paket()){layar("s-masuk");
    return galatMasuk("Wawancara Tamu tidak termasuk paket acara ini. Hubungi admin Dua Kenari bila ini keliru.")}
  if(!baca(kunciSewa()))tulis(kunciSewa(),Date.now()); // sewa mulai saat kru pertama kali masuk
  isiKartu();layar("s-kartu");segarkan();
}
function galatMasuk(t){const g=$("galat-masuk");g.textContent=t;g.hidden=false}

/* ---------- Kartu pertanyaan ---------- */
function isiKartu(){
  const wadah=$("kartu");wadah.textContent="";
  const p=paket(),khusus=((S.config.wawancara||{}).pertanyaan||[]).filter(t=>typeof t==="string"&&t.trim());
  const grup=[...window.WAWANCARA_BANK];
  if((p.tambahan||[]).includes("pertanyaan-khusus")&&khusus.length)grup.unshift({grup:"Dari pengantin",saran:"pertanyaan khusus",isi:khusus});
  for(const g of grup){
    const d=document.createElement("details");d.open=g===grup[0];
    const s=document.createElement("summary");s.innerHTML=`<b></b><span></span>`;s.firstChild.textContent=g.grup;s.lastChild.textContent=g.saran;d.append(s);
    for(const t of g.isi){const b=document.createElement("button");b.type="button";b.className="kartu";b.textContent=t;b.onclick=()=>pilih(t);d.append(b)}
    wadah.append(d);
  }
}
function pilih(t){
  S.tanya=t.slice(0,300);$("tanya-izin").textContent=S.tanya;
  $("f-izin").reset();$("ke-rekam").disabled=true;layar("s-izin");
}
$("izin-pengantin").onchange=e=>$("ke-rekam").disabled=!e.target.checked;
$("kembali-kartu").onclick=()=>layar("s-kartu");

/* ---------- Rekam ---------- */
function mime(){
  if(typeof MediaRecorder==="undefined")return null;
  for(const m of["video/mp4;codecs=avc1,mp4a","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"])
    if(MediaRecorder.isTypeSupported(m))return m;
  return "";
}
function tutupKamera(){if(S.stream){for(const t of S.stream.getTracks())t.stop();S.stream=null}}
async function bukaKamera(){
  tutupKamera();$("galat-rekam").hidden=true;
  try{S.stream=await navigator.mediaDevices.getUserMedia({
      video:{facingMode:{ideal:S.hadap},width:{ideal:1080},height:{ideal:1920},frameRate:{ideal:30}},
      audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){const g=$("galat-rekam");g.hidden=false;
    g.textContent=e&&e.name==="NotAllowedError"?"Izinkan kamera dan mikrofon di pengaturan browser, lalu coba lagi.":"Kamera tidak bisa dibuka: "+(e.message||e);return}
  const v=$("kamera");v.srcObject=S.stream;v.classList.toggle("cermin",S.hadap==="user");v.play().catch(()=>{});
}
$("f-izin").onsubmit=async e=>{
  e.preventDefault();if(!$("izin-pengantin").checked)return;
  if(mime()===null){pesan("Browser ini tidak bisa merekam video. Pakai Safari (iPhone) atau Chrome terbaru.");return}
  $("prompter").textContent=S.tanya;$("waktu").textContent="0:00 / 1:00";layar("s-rekam");await bukaKamera();
};
$("tukar").onclick=()=>{if(S.rec)return;S.hadap=S.hadap==="user"?"environment":"user";bukaKamera()};
$("batal-rekam").onclick=()=>{berhenti(true);tutupKamera();layar("s-izin")};
$("rekam").onclick=()=>S.rec?berhenti(false):mulaiRekam();

function mulaiRekam(){
  if(!S.stream)return;
  const m=mime();S.potong=[];
  try{S.rec=new MediaRecorder(S.stream,m?{mimeType:m,videoBitsPerSecond:5e6}:undefined)}catch(e){S.rec=new MediaRecorder(S.stream)}
  S.ext=/mp4/.test(S.rec.mimeType||m)?"mp4":"webm";
  S.rec.ondataavailable=e=>{if(e.data&&e.data.size)S.potong.push(e.data)};
  S.rec.onstop=selesaiRekam;S.rec.start(1000);S.mulai=performance.now();
  $("rekam").classList.add("jalan");$("rekam").setAttribute("aria-label","Berhenti merekam");$("tukar").disabled=true;
  S.detak=setInterval(()=>{const d=(performance.now()-S.mulai)/1000;$("waktu").textContent=`${mmss(d)} / 1:00`;
    $("waktu").classList.toggle("hampir",d>=BATAS-10);if(d>=BATAS)berhenti(false)},250);
}
function berhenti(buang){
  clearInterval(S.detak);$("rekam").classList.remove("jalan");$("rekam").setAttribute("aria-label","Mulai merekam");$("tukar").disabled=false;
  if(!S.rec)return;S.durasi=Math.min(BATAS,(performance.now()-S.mulai)/1000);S.buang=buang;
  if(S.rec.state!=="inactive")S.rec.stop();
}
function selesaiRekam(){
  const r=S.rec;S.rec=null;if(S.buang)return;
  S.blob=new Blob(S.potong,{type:r.mimeType||("video/"+S.ext)});tutupKamera();
  if(S.url)URL.revokeObjectURL(S.url);S.url=URL.createObjectURL(S.blob);
  $("hasil").src=S.url;$("tanya-tinjau").textContent=S.tanya;
  const u=$("unduh-uji");u.hidden=AKTIF;u.href=S.url;u.download=`wawancara-${Date.now()}.${S.ext}`;
  layar("s-tinjau");
}
$("ulang").onclick=async()=>{$("hasil").pause();layar("s-rekam");$("waktu").textContent="0:00 / 1:00";await bukaKamera()};

/* ---------- Simpan ---------- */
$("simpan").onclick=async()=>{
  if(!S.blob)return;$("simpan").disabled=true;$("hasil").pause();
  try{
    const hub=(document.querySelector('[name="hub"]:checked')||{}).value||"";
    if(AKTIF)await KR.tambah({slug:S.pasang.slug,code:S.pasang.code,blob:S.blob,kind:"video",layout:"wawancara",ext:S.ext,catat:"wawancara_add",
      args:{p_pertanyaan:S.tanya,p_nama:$("t-nama").value.trim(),p_hubungan:hub,p_durasi:Math.round(S.durasi*10)/10,
            p_izin_pengantin:true,p_izin_promosi:$("izin-promosi").checked}});
    const k=kunciKlip();tulis(k,(baca(k)||0)+1);
    S.blob=null;pesan(AKTIF?"Tersimpan. Video dikirim otomatis saat ada sinyal.":"Tersimpan (mode uji, hanya di alat ini).");
    layar("s-kartu");segarkan();
  }catch(e){pesan("Gagal menyimpan: "+(e.message||e))}
  finally{$("simpan").disabled=false}
};

/* ---------- Status: sinyal, antrean, sewa, statistik klip ---------- */
const kunciSewa=()=>"dk.wawancara.sewa."+S.pasang.slug,kunciKlip=()=>"dk.wawancara.klip."+S.pasang.slug;
let antre={menunggu:0,galat:null},server=null;
function sisaSewa(){const j=Number((paket()||{}).jam)||0,t0=Number(baca(kunciSewa()))||0;return j&&t0?j*3600e3-(Date.now()-t0):null}
function jam(ms){const m=Math.round(Math.abs(ms)/60000);return `${Math.floor(m/60)}j ${String(m%60).padStart(2,"0")}m`}
function tampilStatus(){
  if(!S.pasang)return;
  const b=[navigator.onLine?"● Online":"○ Offline"];
  if(AKTIF)b.push(antre.menunggu?`${antre.menunggu} menunggu dikirim`:"semua terkirim");
  const s=sisaSewa();if(s!=null)b.push(s>0?`sisa sewa ${jam(s)}`:`lewat ${jam(s)} dari paket`);
  $("status").textContent=b.join(" · ");$("status").classList.toggle("lewat",s!=null&&s<=0);
  const a=[`<b>${baca(kunciKlip())||0}</b> klip di HP ini`];
  if(server)a.push(`<b>${server.klip}</b> klip acara ini`,`<b>${server.promosi}</b> boleh untuk IG`);
  $("angka").innerHTML=a.map(x=>`<span>${x}</span>`).join("");
}
async function segarkan(){
  if(AKTIF&&navigator.onLine)try{server=await KR.rpc("wawancara_jumlah",{p_slug:S.pasang.slug,p_code:S.pasang.code})}catch(e){}
  tampilStatus();
}
KR.dengar(s=>{antre=s;tampilStatus()});
addEventListener("online",segarkan);addEventListener("offline",tampilStatus);
setInterval(tampilStatus,30000);setInterval(segarkan,60000);

$("keluar").onclick=()=>{if(!confirm("Keluar dari acara ini? Video yang belum terkirim tetap dikirim dari HP ini."))return;
  try{localStorage.removeItem(KUNCI)}catch(e){}location.href=location.pathname+(S.pasang?"?e="+encodeURIComponent(S.pasang.slug):"")};
$("f-masuk").onsubmit=async e=>{
  e.preventDefault();$("galat-masuk").hidden=true;
  try{await masuk($("m-slug").value.trim().toLowerCase(),$("m-kode").value.trim());siap()}catch(x){galatMasuk(x.message)}
};

(async()=>{
  if(AKTIF)KR.mulai(CFG);
  const e=(q.get("e")||"").trim().toLowerCase(),p=baca(KUNCI);
  if(!AKTIF){await masuk(e);return siap()}
  if(p&&(!e||e===p.slug))try{await masuk(p.slug,p.code);return siap()}
    catch(x){if(p.config&&!/salah/.test(x.message)){S.pasang={slug:p.slug,code:p.code};S.config=p.config;return siap()} // offline: pakai data terakhir
      galatMasuk("Belum bisa membuka acara: "+x.message)}
  $("m-slug").value=e||(p&&p.slug)||"";layar("s-masuk");($("m-slug").value?$("m-kode"):$("m-slug")).focus();
})();
})();
