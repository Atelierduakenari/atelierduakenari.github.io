/* Wawancara Tamu (khusus kru): kartu pertanyaan → data tamu + izin → rekam video tegak (maks 60 dtk) → tinjau → simpan.
   Mode acara: antrean offline kirim.js → r2-sign PUT → RPC wawancara_add (supabase/wawancara.sql).
   Mode uji (config.js belum lengkap): video hanya di alat ini, bisa diunduh. */
(function(){
"use strict";
const $=id=>document.getElementById(id),CFG=window.BOOTH_CONFIG||{},KR=window.BoothKirim;
const AKTIF=KR.aktif(CFG),KUNCI="dk.wawancara.pasang",BATAS=60;
const q=new URLSearchParams(location.search);
const S={pasang:null,config:null,tanya:"",tiga:[],ke:0,hitung:null,suaraOk:false,hadap:"environment",stream:null,rec:null,potong:[],mulai:0,blob:null,ext:"webm",durasi:0,url:null,detak:null};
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
/* Mode Podcast: pratinjau lewat ?mode=podcast, nanti dinyalakan admin lewat paket tambahan "podcast". Hanya mengubah tampilan;
   upload, izin, dan batas 60 detik tetap sama. */
const podcast=()=>q.get("mode")==="podcast"||((paket()||{}).tambahan||[]).includes("podcast");

function siap(){
  const n=S.config.names;$("acara").textContent=(AKTIF?"":"MODE UJI · ")+(Array.isArray(n)?n.join(" & "):S.pasang.slug);
  if(!paket()){layar("s-masuk");
    return galatMasuk("Wawancara Tamu tidak termasuk paket acara ini. Hubungi admin Dua Kenari bila ini keliru.")}
  if(!baca(kunciSewa()))tulis(kunciSewa(),Date.now()); // sewa mulai saat kru pertama kali masuk
  const pod=podcast();document.body.classList.toggle("podcast",pod);
  if(pod){S.hadap="user";$("l-nama").textContent="Nama tamu kiri, untuk papan nama (boleh kosong)";$("t-nama").maxLength=40}
  isiKartu();layar("s-kartu");segarkan();detak();
}
function galatMasuk(t){const g=$("galat-masuk");g.textContent=t;g.hidden=false}

/* ---------- Kartu pertanyaan ---------- */
function isiKartu(){
  const wadah=$("kartu");wadah.textContent="";
  const p=paket(),khusus=((S.config.wawancara||{}).pertanyaan||[]).filter(t=>typeof t==="string"&&t.trim());
  const grup=[...window.WAWANCARA_BANK];
  if((p.tambahan||[]).includes("pertanyaan-khusus")&&khusus.length)grup.unshift({grup:"Dari pengantin",saran:"pertanyaan khusus",isi:khusus});
  const pod=podcast();$("podcast-kartu").hidden=!pod;wadah.hidden=pod;
  document.querySelector("#s-kartu h1").textContent=pod?"Podcast Tamu":"Pilih kartu pertanyaan";
  document.querySelector("#s-kartu .sub").textContent=pod?"Tamu duduk berdua, lalu tekan tombol. 3 kartu pertanyaan diambil acak.":"Tamu boleh memilih sendiri atau melewati pertanyaan.";
  if(pod){S.kolam=[...new Set(grup.flatMap(g=>g.isi))];return kocok()}
  for(const g of grup){
    const d=document.createElement("details");d.open=g===grup[0];
    const s=document.createElement("summary");s.innerHTML=`<b></b><span></span>`;s.firstChild.textContent=g.grup;s.lastChild.textContent=g.saran;d.append(s);
    for(const t of g.isi){const b=document.createElement("button");b.type="button";b.className="kartu";b.textContent=t;b.onclick=()=>pilih(t);d.append(b)}
    wadah.append(d);
  }
}
function kocok(){
  const k=[...S.kolam];for(let i=k.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[k[i],k[j]]=[k[j],k[i]]}
  S.tiga=k.slice(0,3);S.tanya=S.tiga.join(" | ").slice(0,300);
  $("tanya-izin").textContent=S.tiga.map((x,i)=>`${i+1}. ${x}`).join("\n");
}
$("kocok").onclick=kocok;
$("pakai-tiga").onclick=()=>{kocok();pilih(S.tanya)};
function pilih(t){
  S.tanya=t.slice(0,300);$("tanya-izin").textContent=podcast()?S.tiga.map((x,i)=>`${i+1}. ${x}`).join("\n"):S.tanya;
  $("f-izin").reset();$("ke-rekam").disabled=true;layar("s-izin");
}
$("izin-pengantin").onchange=e=>$("ke-rekam").disabled=!e.target.checked;
$("kembali-kartu").onclick=()=>layar("s-kartu");
// podcast: izin dulu, lalu 3 kartu di layar yang sama (kocok tanpa menghapus centang izin)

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
      video:{facingMode:{ideal:S.hadap},width:{ideal:podcast()?1920:1080},height:{ideal:podcast()?1080:1920},frameRate:{ideal:30}}, // podcast: lanskap, 2 tamu sebingkai
      audio:{echoCancellation:true,noiseSuppression:true}})}
  catch(e){const g=$("galat-rekam");g.hidden=false;
    g.textContent=e&&e.name==="NotAllowedError"?"Izinkan kamera dan mikrofon di pengaturan browser, lalu coba lagi.":"Kamera tidak bisa dibuka: "+(e.message||e);return}
  const v=$("kamera");v.srcObject=S.stream;v.classList.toggle("cermin",S.hadap==="user");v.play().catch(()=>{});
}
$("f-izin").onsubmit=async e=>{
  e.preventDefault();if(!$("izin-pengantin").checked)return;
  if(mime()===null){pesan("Browser ini tidak bisa merekam video. Pakai Safari (iPhone) atau Chrome terbaru.");return}
  siapPrompter();$("waktu").textContent="0:00 / 1:00";layar("s-rekam");await bukaKamera();
};
function siapPrompter(){
  S.ke=0;S.suaraOk=false;tulisKartu();
  $("papan1").textContent=$("t-nama").value.trim();$("papan2").textContent=$("t-nama2").value.trim();
}
function tulisKartu(){
  const p=$("prompter");if(!podcast()){p.textContent=S.tanya;return}
  p.textContent="";const n=document.createElement("span");n.className="nomor";n.textContent=`KARTU ${S.ke+1} DARI 3 · ketuk untuk lanjut`;
  p.append(n,document.createTextNode(S.tiga[S.ke]||""));
}
$("prompter").onclick=()=>{if(podcast()&&S.ke<S.tiga.length-1){S.ke++;tulisKartu()}};
$("tukar").onclick=()=>{if(S.rec)return;S.hadap=S.hadap==="user"?"environment":"user";bukaKamera()};
$("batal-rekam").onclick=()=>{batalCek();batalHitung();berhenti(true);tutupKamera();layar("s-izin")};
$("rekam").onclick=()=>S.rec?berhenti(false):S.hitung||S.cek?null:!podcast()?mulaiRekam():S.suaraOk?hitungMundur():cekSuara();
/* Cek suara 3 detik sebelum podcast: resepsi ramai, jadi pastikan mic wireless benar-benar terdengar. */
const AMBANG=0.05; // puncak RMS; suara bicara dekat mic jauh di atas ini, mic mati/jauh di bawahnya
function cekSuara(){
  if(!S.stream)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC){S.suaraOk=true;return hitungMundur()}
  const ctx=new AC(),an=ctx.createAnalyser();an.fftSize=1024;ctx.createMediaStreamSource(S.stream).connect(an);
  const buf=new Float32Array(an.fftSize),t0=performance.now();let puncak=0;
  S.cek={ctx};$("cek-suara").hidden=false;$("cs-aksi").hidden=true;$("cs-pesan").textContent="Mendengarkan 3 detik…";$("rekam").disabled=true;
  const m=$("meter"),mm=m.parentNode;
  (function ukur(){
    if(!S.cek)return;an.getFloatTimeDomainData(buf);let j=0;for(const v of buf)j+=v*v;const rms=Math.sqrt(j/buf.length);puncak=Math.max(puncak,rms);
    const persen=Math.min(100,Math.round(rms/0.25*100));m.style.transform=`scaleX(${persen/100})`;mm.setAttribute("aria-valuenow",persen);
    if(performance.now()-t0<3000){S.cek.raf=requestAnimationFrame(ukur);return}
    ctx.close();S.cek=null;$("rekam").disabled=false;
    if(puncak>=AMBANG){S.suaraOk=true;$("cek-suara").hidden=true;hitungMundur()}
    else{$("cs-pesan").textContent="Suara terlalu pelan. Cek mic wireless menyala dan dekatkan stand mic ±20 cm dari mulut tamu.";$("cs-aksi").hidden=false}
  })();
}
function batalCek(){if(S.cek){cancelAnimationFrame(S.cek.raf);S.cek.ctx.close();S.cek=null}$("cek-suara").hidden=true;$("rekam").disabled=false}
$("cs-ulang").onclick=cekSuara;
$("cs-lanjut").onclick=()=>{S.suaraOk=true;$("cek-suara").hidden=true;hitungMundur()};
function hitungMundur(){
  if(!S.stream)return;const h=$("hitung");let n=3;$("rekam").disabled=true;$("tukar").disabled=true;
  const tampil=()=>{h.textContent=n;h.hidden=false;h.classList.remove("tik");void h.offsetWidth;h.classList.add("tik")};
  tampil();S.hitung=setInterval(()=>{n--;if(n>0)return tampil();batalHitung();mulaiRekam()},1000);
}
function batalHitung(){clearInterval(S.hitung);S.hitung=null;$("hitung").hidden=true;$("rekam").disabled=false;$("tukar").disabled=false}

function mulaiRekam(){
  if(!S.stream)return;
  const m=mime();S.potong=[];
  try{S.rec=new MediaRecorder(S.stream,m?{mimeType:m,videoBitsPerSecond:5e6}:undefined)}catch(e){S.rec=new MediaRecorder(S.stream)}
  S.ext=/mp4/.test(S.rec.mimeType||m)?"mp4":"webm";
  S.rec.ondataavailable=e=>{if(e.data&&e.data.size)S.potong.push(e.data)};
  S.rec.onstop=selesaiRekam;S.rec.start(1000);S.mulai=performance.now();
  document.body.classList.add("mengudara");$("rekam").classList.add("jalan");$("rekam").setAttribute("aria-label","Berhenti merekam");$("tukar").disabled=true;
  S.detak=setInterval(()=>{const d=(performance.now()-S.mulai)/1000;$("waktu").textContent=`${mmss(d)} / 1:00`;
    $("waktu").classList.toggle("hampir",d>=BATAS-10);
    if(podcast()){const ke=Math.min(S.tiga.length-1,Math.floor(d/(BATAS/3)));if(ke>S.ke){S.ke=ke;tulisKartu()}} // 20 dtk per kartu bila tidak diketuk
    if(d>=BATAS)berhenti(false)},250);
}
function berhenti(buang){
  clearInterval(S.detak);document.body.classList.remove("mengudara");$("rekam").classList.remove("jalan");$("rekam").setAttribute("aria-label","Mulai merekam");$("tukar").disabled=false;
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
$("ulang").onclick=async()=>{$("hasil").pause();siapPrompter();layar("s-rekam");$("waktu").textContent="0:00 / 1:00";await bukaKamera()};

/* ---------- Simpan ---------- */
const namaTamu=()=>podcast()?[$("t-nama").value.trim(),$("t-nama2").value.trim()].filter(Boolean).join(" & ").slice(0,80):$("t-nama").value.trim();
$("simpan").onclick=async()=>{
  if(!S.blob)return;$("simpan").disabled=true;$("hasil").pause();
  try{
    const hub=(document.querySelector('[name="hub"]:checked')||{}).value||"";
    if(AKTIF)await KR.tambah({slug:S.pasang.slug,code:S.pasang.code,blob:S.blob,kind:"video",layout:"wawancara",ext:S.ext,catat:"wawancara_add",
      args:{p_pertanyaan:S.tanya,p_nama:namaTamu(),p_hubungan:hub,p_durasi:Math.round(S.durasi*10)/10,
            p_izin_pengantin:true,p_izin_promosi:$("izin-promosi").checked,p_izin_tv:$("izin-tv").checked,p_mode:podcast()?"podcast":"biasa"},
      argsOpsional:["p_izin_tv","p_mode"]}); // sebelum podcast.sql dijalankan: dicatat tanpa keduanya (izin TV = tidak, aman)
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
/* Detak ke dasbor pemilik tiap menit: isi antrean kirim, supaya klip yang tertahan terlihat tanpa membuka iPad. */
async function detak(){
  if(!AKTIF||!S.pasang||!navigator.onLine)return;
  try{const s=await KR.status();await KR.rpc("booth_detak",{p_slug:S.pasang.slug,p_code:S.pasang.code,p_alat:"wawancara",
    p_menunggu:s.menunggu,p_gagal:s.gagal||0,p_galat:s.galat,p_tertua:s.tertua?new Date(s.tertua).toISOString():null})}catch(e){} // belum ada podcast.sql: diam saja
}
setInterval(detak,60000);addEventListener("online",detak);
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
