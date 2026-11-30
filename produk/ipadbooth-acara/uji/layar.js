/* Uji iPadBooth · layar (iPad atau HP). Kamera: alat ini (depan/belakang) atau HP lain lewat WebRTC (PeerJS).
   Tanpa database: hasil dirangkai di alat ini lalu disimpan. Kamera HP mengirim foto resolusi penuh saat jepret. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const A=window.BoothAcara,K=window.BoothKamera,KO=window.BoothKomposisi;
const AWALAN="dk-uji-";

/* Satu ekosistem: acara contoh diambil dari Undangan Digital (events/contoh-*.json), jadi booth memakai
   nama, tanggal, dan tema yang sama dengan undangannya. events.theme kosong = warna bawaan gaya undangan
   (disalin dari undangan-digital/themes/<gaya>/theme.css). */
const ACARA=["contoh-pixel","contoh-jawa","contoh-minimal"];
const BAWAAN_GAYA={
  pixel:{bg:"#1E2246",fg:"#F7F1E3",accent:"#FFC857",card:"#2B3063",font_display:"Pixelify Sans",font_body:"Pixelify Sans"},
  jawa:{bg:"#F4EBD6",fg:"#3A2412",accent:"#8C6420",card:"#EBDDBE",font_display:"Cormorant Garamond",font_body:"Lora"},
  minimal:{bg:"#FAFAF7",fg:"#141414",accent:"#9C3D2E",card:"#FAFAF7",font_display:"Bodoni Moda",font_body:"Jost"}
};
const TEMA={};
async function muatAcara(){
  for(const slug of ACARA){
    try{
      const ev=await (await fetch(`../../undangan-digital/events/${slug}.json`)).json();
      const d=BAWAAN_GAYA[ev.style]||{};
      TEMA[slug]={names:ev.names,date:ev.date,timezone:ev.timezone,paket:ev.paket||null,
        theme:Object.assign({motif:ev.style},d,ev.theme||{}),booth:Object.assign({},ev.booth||{})};
    }catch(e){} // contoh tidak ada = dilewati
  }
  if(!Object.keys(TEMA).length) // cadangan bila Undangan Digital tidak ikut diunggah
    TEMA.cadangan={names:["Laras","Bima"],date:"2027-02-14T10:00:00+08:00",theme:{bg:"#5E1C26",fg:"#FBF6EC",accent:"#D2A955",card:"#FBF6EC",font_display:"DM Serif Display",font_body:"Jost"}};
  const sel=$("tema");sel.textContent="";
  for(const k of Object.keys(TEMA)){const o=document.createElement("option");o.value=k;o.textContent=TEMA[k].names.join(" & ");sel.appendChild(o)}
  return Object.keys(TEMA)[0];
}
const NAMA_GAYA={single:"1 foto",strip2:"Strip 2",strip3:"Strip 3",strip4:"Strip 4",grid4:"Kolase 4",receipt:"Struk",poster:"Poster film",tiket:"Tiket konser"};

const S={tema:null,gaya:"strip3",sumber:null,mirror:false,peer:null,conn:null,kode:null,tunggu:{},sibuk:false,kunci:null,urlHasil:null};

function layar(id){for(const s of document.querySelectorAll(".layar"))s.hidden=s.id!==id;kunciLayar()}
function galat(t){const p=$("galat-awal");p.textContent=t;p.hidden=!t}

async function kunciLayar(){try{if(!S.kunci&&navigator.wakeLock)S.kunci=await navigator.wakeLock.request("screen");S.kunci.onrelease=()=>{S.kunci=null}}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")kunciLayar()});

/* ---------- Tema ---------- */
async function pakaiTema(nama){
  window.DK_TEMA.terapkan(TEMA[nama].theme); // satu acara = satu tema (produk/bersama/tema.js)
  S.tema=A.temaDariAcara(TEMA[nama]);
  terapkanPaket(TEMA[nama].paket);
  $("judul-acara").textContent=S.tema.config.title;
  const u=A.urlFont(S.tema);
  if(u&&!document.querySelector(`link[href="${u}"]`)){const l=document.createElement("link");l.rel="stylesheet";l.href=u;document.head.appendChild(l)}
  isiGaya();
}
/* Paket (events.config.paket["ipadbooth-acara"]): keliling = kru membawa iPad ke tamu (kamera belakang, 1 foto, hitung 2);
   stand = booth tetap (kamera depan atau HP di tripod, strip, hitung 3); keliling-stand = semua. null = mode uji (semua). */
const NAMA_PAKET={keliling:"Keliling",stand:"Stand","keliling-stand":"Keliling + Stand"};
const SUMBER_PAKET={keliling:["environment"],stand:["user","hp"],"keliling-stand":["user","environment","hp"]};
function terapkanPaket(semua){
  const info=$("paket-info"),pilih=document.querySelector(".pilih");
  S.paket=semua?semua["ipadbooth-acara"]||null:null;S.hitung=3;
  for(const b of document.querySelectorAll(".opsi"))b.hidden=false;
  pilih.hidden=false;$("sub-awal").hidden=false;info.hidden=true;
  if(!semua)return; // mode uji
  if(!S.paket||!SUMBER_PAKET[S.paket.pilihan]){
    pilih.hidden=true;$("sub-awal").hidden=true;info.hidden=false;
    info.textContent="iPadBooth tidak termasuk paket acara ini. Hubungi admin Dua Kenari bila ini keliru.";return}
  const m=S.paket.pilihan,boleh=SUMBER_PAKET[m];
  for(const b of document.querySelectorAll(".opsi"))b.hidden=!boleh.includes(b.dataset.sumber);
  if(m==="keliling"){S.hitung=2;S.gaya="single"}else if(m==="stand")S.gaya="strip3";
  const tambah=(S.paket.tambahan||[]).filter(t=>typeof t==="string").join(", ");
  info.textContent=`Paket ${NAMA_PAKET[m]}`+(S.paket.jam?` · ${S.paket.jam} jam`:"")+(tambah?` · tambahan: ${tambah}`:"");info.hidden=false;
}
function isiGaya(){
  const box=$("gaya");box.textContent="";
  if(!S.tema.layouts.includes(S.gaya))S.gaya=S.tema.layouts[0];
  for(const g of S.tema.layouts){const b=document.createElement("button");b.type="button";b.role="radio";b.textContent=NAMA_GAYA[g]||g;
    b.setAttribute("aria-checked",String(g===S.gaya));b.onclick=()=>{S.gaya=g;isiGaya()};box.appendChild(b)}
}
async function siapFont(){
  const f=[S.tema.ui.fontDisplay,S.tema.ui.fontBody,"DM Serif Display","Jost"].filter(Boolean);
  try{await Promise.all(f.flatMap(n=>[document.fonts.load(`400 40px "${n}"`),document.fonts.load(`600 40px "${n}"`)]))}catch(e){}
}

/* ---------- Kamera alat ini ---------- */
async function kameraSendiri(hadap){
  try{await K.buka($("vid"),hadap)}catch(e){
    galat(e.kode==="izin"?"Kamera tidak diizinkan. Buka pengaturan browser, izinkan kamera, lalu coba lagi.":
      e.kode==="tidak-ada"?"Kamera ini tidak ditemukan di alat ini.":"Kamera tidak bisa dibuka: "+e.message);return}
  S.sumber=hadap;S.mirror=hadap==="user";
  $("sumber-info").textContent=hadap==="user"?"Kamera depan alat ini":"Kamera belakang alat ini";
  masukBooth();
}

/* ---------- Kamera HP lain ---------- */
function buatKode(){const h="ABCDEFGHJKMNPQRSTUVWXYZ23456789",b=new Uint8Array(6);crypto.getRandomValues(b);return [...b].map(v=>h[v%h.length]).join("")}
function status(t){$("status-sambung").textContent=t}
function tutupPeer(){try{S.conn&&S.conn.close()}catch(e){}try{S.peer&&S.peer.destroy()}catch(e){}S.peer=S.conn=null}

function kameraHp(){
  if(typeof Peer==="undefined"){galat("Fitur kamera HP butuh internet. Sambungkan alat ini ke WiFi/hotspot lalu muat ulang.");return}
  K.tutup();tutupPeer();layar("l-sambung");
  S.kode=buatKode();$("kode").textContent=S.kode;
  const url=new URL("kamera.html?k="+S.kode,location.href).href;
  const q=qrcode(0,"M");q.addData(url);q.make();$("qr").innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});
  status("Menyiapkan sambungan…");
  const p=S.peer=new Peer(AWALAN+S.kode);
  p.on("open",()=>status("Siap. Pindai QR dengan HP kamera."));
  p.on("error",e=>{
    if(e.type==="unavailable-id")return kameraHp(); // kode bentrok, buat ulang
    status(e.type==="network"||e.type==="server-error"||e.type==="socket-error"?"Tidak tersambung ke internet. Cek WiFi/hotspot.":"Gangguan sambungan: "+e.type)});
  p.on("disconnected",()=>{if(S.peer===p&&!p.destroyed)try{p.reconnect()}catch(e){}});
  p.on("connection",c=>{
    if(S.conn&&S.conn.open)S.conn.close(); // satu HP kamera saja
    S.conn=c;
    c.on("data",terimaData);
    c.on("close",()=>{if(S.conn===c&&S.sumber==="hp"){$("sumber-info").textContent="HP kamera terputus";$("ke").textContent="HP terputus. Buka lagi halaman kamera di HP."}});
  });
  p.on("call",call=>{
    status("HP tersambung, menunggu gambar…");
    call.answer();
    call.on("stream",async st=>{
      const v=$("vid");v.srcObject=st;v.muted=true;await v.play().catch(()=>{});
      S.sumber="hp";$("sumber-info").textContent="Kamera HP · kode "+S.kode;$("ke").textContent="";
      masukBooth();
    });
  });
}
function terimaData(d){
  if(!d||typeof d!=="object")return;
  if(d.t==="info"){S.mirror=!!d.depan;$("l-booth").querySelector(".cermin").classList.toggle("balik",S.mirror)}
  if(d.t==="foto"&&S.tunggu[d.id]){S.tunggu[d.id](d.buf);delete S.tunggu[d.id]}
}
// Minta foto resolusi penuh dari HP; bila tidak datang 8 detik, ambil bingkai video yang diterima.
async function jepretHp(){
  const v=$("vid");
  if(!S.conn||!S.conn.open)return K.jepret(v);
  const id=Math.random().toString(36).slice(2);
  const buf=await new Promise(ok=>{S.tunggu[id]=ok;S.conn.send({t:"jepret",id});setTimeout(()=>{if(S.tunggu[id]){delete S.tunggu[id];ok(null)}},8000)});
  if(!buf)return K.jepret(v);
  try{return await createImageBitmap(new Blob([buf],{type:"image/jpeg"}))}catch(e){return K.jepret(v)}
}

/* ---------- Booth ---------- */
function masukBooth(){galat("");$("l-booth").querySelector(".cermin").classList.toggle("balik",S.mirror);layar("l-booth")}
const tidur=ms=>new Promise(r=>setTimeout(r,ms));
async function hitungMundur(n){const h=$("hitung");for(let i=n;i>0;i--){h.textContent=i;await tidur(900)}h.textContent=""}
function kilat(){const k=$("kilat");k.classList.add("on");requestAnimationFrame(()=>requestAnimationFrame(()=>k.classList.remove("on")))}

async function mulai(){
  if(S.sibuk)return;S.sibuk=true;$("mulai").disabled=true;
  try{
    const n=window.BoothInti.LAYOUT[S.gaya].shots,shots=[];
    for(let i=0;i<n;i++){
      $("ke").textContent=n>1?`Foto ${i+1} dari ${n}`:"";
      await hitungMundur(S.hitung||3);kilat();
      shots.push(S.sumber==="hp"?await jepretHp():K.jepret($("vid")));
      if(i<n-1)await tidur(500);
    }
    $("ke").textContent="Merangkai…";
    await siapFont();
    const cv=KO.rangkai({layout:S.gaya,shots,config:S.tema.config,mirror:S.mirror,tanggal:true,lang:"id",waktu:new Date()});
    const blob=await KO.keJpeg(cv,0.9);
    if(S.urlHasil)URL.revokeObjectURL(S.urlHasil);
    S.urlHasil=URL.createObjectURL(blob);
    $("hasil-img").src=S.urlHasil;$("unduh").href=S.urlHasil;
    await simpanFoto({id:crypto.randomUUID(),acara:$("tema").value,gaya:S.gaya,t:Date.now(),blob,sembunyi:false});
    if(ACR.pasang){ // mode acara: antre unggah ke R2, QR tamu langsung (aktif begitu foto terkirim)
      const {id,share}=await KR.tambah({slug:ACR.pasang.slug,code:ACR.pasang.code,blob,kind:"foto",layout:S.gaya,ext:"jpg"});
      const url=new URL((CFG.hasilUrl||"../m/")+`?f=${id}&s=${encodeURIComponent(share)}`,location.href).href;
      const q=qrcode(0,"M");q.addData(url);q.make();$("qr-hasil").innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});
    }
    $("ke").textContent="";layar("l-hasil");
  }catch(e){$("ke").textContent="Gagal: "+(e.message||e)}
  finally{S.sibuk=false;$("mulai").disabled=false}
}

/* ---------- Galeri acara di alat ini (IndexedDB) ----------
   shortcut: galeri hanya di alat ini; versi acara mengambil dari booth_gallery() + R2 supaya TV lain ikut. */
const DB={buka:null};
function db(){return DB.buka||(DB.buka=new Promise((ok,gagal)=>{const r=indexedDB.open("dk-uji-booth",1);
  r.onupgradeneeded=()=>r.result.createObjectStore("foto",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>gagal(r.error)}))}
async function simpanFoto(rec){try{const d=await db();await new Promise((ok,gagal)=>{const t=d.transaction("foto","readwrite");t.objectStore("foto").put(rec);t.oncomplete=ok;t.onerror=()=>gagal(t.error)})}catch(e){}}
async function semuaFoto(){try{const d=await db();return await new Promise((ok,gagal)=>{const r=d.transaction("foto").objectStore("foto").getAll();r.onsuccess=()=>ok(r.result.sort((a,b)=>b.t-a.t));r.onerror=()=>gagal(r.error)})}catch(e){return []}}
const urlGaleri=[];
function lepasUrl(){while(urlGaleri.length)URL.revokeObjectURL(urlGaleri.pop())}
async function bukaGaleri(){
  lepasUrl();const kisi=$("kisi");kisi.textContent="";
  const semua=(await semuaFoto()).filter(f=>f.acara===$("tema").value);
  const tampil=semua.filter(f=>!f.sembunyi).length;
  $("galeri-info").textContent=semua.length?`${semua.length} foto · ${tampil} tampil di slideshow`:"Belum ada foto untuk acara ini. Ambil foto dulu di booth.";
  for(const f of semua){
    const fig=document.createElement("figure");fig.className=f.sembunyi?"sembunyi":"";
    const im=document.createElement("img");const u=URL.createObjectURL(f.blob);urlGaleri.push(u);im.src=u;im.alt="Foto booth";
    const b=document.createElement("button");b.type="button";b.textContent=f.sembunyi?"Tampilkan":"Sembunyikan";
    b.onclick=async()=>{f.sembunyi=!f.sembunyi;await simpanFoto(f);bukaGaleri()};
    fig.append(im,b);kisi.appendChild(fig);
  }
  $("mulai-slide").disabled=!tampil;
  layar("l-galeri");
}
const SL={timer:null,i:0,daftar:[],url:null};
async function mulaiSlide(){
  SL.daftar=(await semuaFoto()).filter(f=>f.acara===$("tema").value&&!f.sembunyi);if(!SL.daftar.length)return;
  SL.i=0;$("slide-nama").textContent=S.tema.config.title;layar("");$("l-slide").hidden=false;
  try{await document.documentElement.requestFullscreen()}catch(e){}
  const ganti=()=>{const im=$("slide-img"),f=SL.daftar[SL.i++%SL.daftar.length];im.classList.add("pudar");
    setTimeout(()=>{if(SL.url)URL.revokeObjectURL(SL.url);SL.url=URL.createObjectURL(f.blob);im.src=SL.url;im.classList.remove("pudar")},400)};
  ganti();SL.timer=setInterval(ganti,5000);
}
function tutupSlide(){clearInterval(SL.timer);SL.timer=null;$("l-slide").hidden=true;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});bukaGaleri()}

/* ---------- Mode acara (database dua-kenari + R2) ----------
   Aktif bila config.js terisi dan perangkat dipasang dengan slug + kode perangkat bersama (event_devices).
   Kode disimpan di alat supaya kru tidak mengetik ulang; "Lepas dari acara" menghapusnya. */
const CFG=window.BOOTH_CONFIG||{},KR=window.BoothKirim,ACR={pasang:null};
const KUNCI_PASANG="dk.booth.pasang";
function bacaPasang(){try{return JSON.parse(localStorage.getItem(KUNCI_PASANG)||"null")}catch(e){return null}}
async function pasangAcara(slug,code){
  const ev=await KR.rpc("booth_event",{p_slug:slug,p_code:code});
  if(!ev)throw new Error("Alamat acara atau kode perangkat salah, atau acara belum aktif.");
  const c=ev.config||{},d=BAWAAN_GAYA[ev.style]||{};
  TEMA[slug]={names:c.names,date:c.date,timezone:c.timezone,paket:c.paket||{},theme:Object.assign({motif:ev.style},d,c.theme||{}),booth:Object.assign({},c.booth||{})};
  const sel=$("tema");sel.textContent="";const o=document.createElement("option");o.value=slug;o.textContent=(c.names||[slug]).join(" & ");sel.appendChild(o);sel.disabled=true;
  ACR.pasang={slug,code};try{localStorage.setItem(KUNCI_PASANG,JSON.stringify(ACR.pasang))}catch(e){}
  $("pita").textContent="ACARA · "+o.textContent;$("p-lepas").hidden=false;$("qr-tamu").hidden=false;$("catatan-uji").hidden=true;
  await pakaiTema(slug);
}
async function siapAcara(){
  if(!KR.aktif(CFG))return false;
  KR.mulai(CFG);$("f-pasang").hidden=false;
  KR.dengar(s=>{$("antrean").textContent=s.menunggu?`${s.menunggu} foto menunggu sinyal untuk dikirim`+(s.galat?` (terakhir: ${s.galat})`:""):`Semua foto terkirim (${s.terkirim})`});
  const p=bacaPasang();
  if(p)try{await pasangAcara(p.slug,p.code);return true}catch(e){galat("Belum bisa membuka acara "+p.slug+": "+e.message+" Foto tetap bisa diambil; coba pasang ulang saat ada sinyal.")}
  return false;
}
$("f-pasang").onsubmit=async e=>{e.preventDefault();galat("");
  const slug=$("p-slug").value.trim().toLowerCase(),code=$("p-kode").value.trim().toLowerCase();
  try{await pasangAcara(slug,code)}catch(x){galat(x.message)}};
$("p-lepas").onclick=()=>{try{localStorage.removeItem(KUNCI_PASANG)}catch(e){}location.reload()};

/* ---------- Sambungan tombol ---------- */
$("ke-galeri").onclick=bukaGaleri;
$("tutup-galeri").onclick=()=>{lepasUrl();layar("l-awal")};
$("mulai-slide").onclick=mulaiSlide;
$("tutup-slide").onclick=tutupSlide;
for(const b of document.querySelectorAll(".opsi"))b.onclick=()=>{galat("");const s=b.dataset.sumber;s==="hp"?kameraHp():kameraSendiri(s)};
$("tema").onchange=e=>pakaiTema(e.target.value);
$("mulai").onclick=mulai;
$("lagi").onclick=()=>layar("l-booth");
$("ganti").onclick=()=>{K.tutup();tutupPeer();S.sumber=null;layar("l-awal")};
$("batal-sambung").onclick=()=>{tutupPeer();layar("l-awal")};
muatAcara().then(async awal=>{if(!(await siapAcara()))await pakaiTema(awal)});
})();
