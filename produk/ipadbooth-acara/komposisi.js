/* iPadBooth · perangkai hasil akhir di kanvas (layout + filter + bingkai tema + merek).
   Satu fungsi untuk pratinjau (skala kecil) dan ekspor cetak 300 dpi (skala 1) supaya hasilnya sama persis. */
(function(g){
"use strict";
const I=g.BoothInti;

function kanvas(w,h){const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}

function rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`}

/* ---------- Pola (geometris, tipis, di area tepi/footer) ---------- */
function polaFret(x,c,y0,lebar,s){ // meander/key-fret satu baris
  x.save();x.strokeStyle=rgba(c.accent,0.75);x.lineWidth=Math.max(1.5,s*0.09);x.lineJoin="miter";x.beginPath();
  for(let px=0;px+s<=lebar;px+=s){const X=px,Y=y0;
    x.moveTo(X,Y+s);x.lineTo(X,Y);x.lineTo(X+s*0.8,Y);x.lineTo(X+s*0.8,Y+s*0.6);x.lineTo(X+s*0.3,Y+s*0.6);
    x.lineTo(X+s*0.3,Y+s*0.3);x.lineTo(X+s*0.55,Y+s*0.3);x.moveTo(X,Y+s);x.lineTo(X+s,Y+s)}
  x.stroke();x.restore();
}
function polaSeigaiha(x,c,area,r){
  x.save();x.beginPath();x.rect(area.x,area.y,area.w,area.h);x.clip();
  x.strokeStyle=rgba(c.accent,0.22);x.lineWidth=Math.max(1,r*0.06);
  for(let row=0,y=area.y+r;y<area.y+area.h+r;row++,y+=r*0.5)
    for(let xx=area.x+(row%2?r:0)-r;xx<area.x+area.w+r;xx+=r*2)
      for(const k of [1,0.72,0.44]){x.beginPath();x.arc(xx,y,r*k,Math.PI,2*Math.PI);x.stroke()}
  x.restore();
}
function polaGelombang(x,c,area,s){
  x.save();x.beginPath();x.rect(area.x,area.y,area.w,area.h);x.clip();
  x.strokeStyle=rgba(c.accent,0.3);x.lineWidth=Math.max(1,s*0.08);
  for(let y=area.y+s;y<area.y+area.h;y+=s*1.2){x.beginPath();
    for(let xx=area.x;xx<=area.x+area.w;xx+=4)x.lineTo(xx,y+Math.sin(xx/s*Math.PI)*s*0.25);x.stroke()}
  x.restore();
}
function polaTitik(x,c,L,s){
  x.save();x.fillStyle=rgba(c.accent,0.55);const m=L.margin;
  for(let xx=m/2;xx<L.w;xx+=s){x.beginPath();x.arc(xx,m/2,s*0.12,0,7);x.fill()}
  for(let yy=m/2+s;yy<L.footer.y;yy+=s){for(const xx of [m/2,L.w-m/2]){x.beginPath();x.arc(xx,yy,s*0.12,0,7);x.fill()}}
  x.restore();
}

/* ---------- Templat acara: garis ganda & sudut deco (warna aksen tema) ---------- */
const fJudul=c=>c.fontDisplay||I.FONT[c.font]||I.FONT.serif;
function polaGaris(x,c,L){const m=L.margin,a=m*0.3,b=m*0.55;
  x.save();x.strokeStyle=c.accent;x.lineWidth=Math.max(2,m*0.06);x.strokeRect(a,a,L.w-2*a,L.h-2*a);
  x.lineWidth=Math.max(1,m*0.025);x.strokeRect(b,b,L.w-2*b,L.h-2*b);x.restore()}
function polaSudut(x,c,L){const m=L.margin,s=m*1.6,p=m*0.3;
  x.save();x.strokeStyle=c.accent;x.lineWidth=Math.max(2,m*0.05);
  for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const X=sx>0?p:L.w-p,Y=sy>0?p:L.h-p;
    x.beginPath();x.moveTo(X,Y+sy*s);x.lineTo(X,Y);x.lineTo(X+sx*s,Y);x.stroke(); // siku luar
    x.beginPath();x.moveTo(X+sx*m*0.25,Y+sy*s*0.6);x.lineTo(X+sx*m*0.25,Y+sy*m*0.25);x.lineTo(X+sx*s*0.6,Y+sy*m*0.25);x.stroke();
    x.beginPath();x.arc(X+sx*m*0.25,Y+sy*m*0.25,Math.max(2,m*0.07),0,7);x.fillStyle=c.accent;x.fill()}
  x.restore()}

/* Merek kecil Dua Kenari: tile "dk" + "dibuat oleh dua kenari", pojok kanan bawah. Paket premium: c.merek===false. */
function merekKecil(x,L,warna){
  const t=Math.round(Math.max(16,L.w*0.022)),y=L.h-Math.round(t*0.7),kanan=L.w-Math.round(Math.max(L.margin||0,t)*0.9);
  x.save();x.font=`500 ${Math.round(t*0.62)}px Jost,"Inter",system-ui,sans-serif`;x.textBaseline="middle";x.textAlign="right";
  const teks="dibuat oleh dua kenari",tw=x.measureText(teks).width;
  x.globalAlpha=0.7;x.fillStyle=warna;x.fillText(teks,kanan,y);x.globalAlpha=1;
  const X=kanan-tw-t*0.35-t,Y=y-t/2,r=t*0.24; // tile marun membulat
  x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+t,Y,X+t,Y+t,r);x.arcTo(X+t,Y+t,X,Y+t,r);x.arcTo(X,Y+t,X,Y,r);x.arcTo(X,Y,X+t,Y,r);x.closePath();
  x.fillStyle="#5E1C26";x.fill();
  x.fillStyle="#F4F0E2";x.textAlign="center";x.font=`400 ${Math.round(t*0.56)}px "DM Serif Display",Georgia,serif`;x.fillText("dk",X+t/2,y+t*0.03);
  x.fillStyle="#D2A955";x.beginPath();x.arc(X+t*0.8,Y+t*0.2,t*0.1,0,7);x.fill();
  x.restore()}

/* ---------- Footer merek ---------- */
function footer(x,c,L,o){
  const F=L.footer,strip=L.w===600,font=fJudul(c),turun=c.merek===false?0:22; // tanggal naik sedikit memberi ruang merek kecil
  if(c.pattern==="seigaiha")polaSeigaiha(x,c,F,strip?34:46);
  if(c.pattern==="wave")polaGelombang(x,c,F,strip?26:34);
  if(c.pattern==="fret")polaFret(x,c,F.y+6,L.w,strip?22:28);
  x.save();x.textBaseline="alphabetic";x.fillStyle=c.ink;
  const logo=c.showLogo&&o.logo;
  const tanggal=o.tanggal?I.tglWita(o.waktu||new Date(),o.lang):"";
  const pesan=(o.teks||"").trim();
  if(strip){ // tengah, bertumpuk
    let y=F.y+(c.pattern==="fret"?48:30);
    if(logo){const s=96;x.drawImage(o.logo,(L.w-s)/2,y,s,s);y+=s+14}
    x.textAlign="center";
    x.font=`600 40px ${font}`;y+=36;x.fillText(c.title||"",L.w/2,y,L.w-60);
    if(c.subtitle){x.font=`400 20px ${font}`;x.fillStyle=rgba(c.ink,0.8);y+=28;x.fillText(c.subtitle,L.w/2,y,L.w-60)}
    x.fillStyle=c.ink;
    if(pesan){x.font=`italic 400 22px ${font}`;y+=30;x.fillText(pesan,L.w/2,Math.min(y,F.y+F.h-34),L.w-60)}
    if(tanggal){x.font=`500 16px ${I.FONT.mono}`;x.fillStyle=rgba(c.ink,0.75);x.fillText(tanggal.toUpperCase(),L.w/2,F.y+F.h-18-turun)}
  }else{ // logo kiri, teks kanan
    const top=F.y+(c.pattern==="fret"?54:34),s=logo?190:0,kiri=L.margin+(logo?s+36:0);
    if(logo)x.drawImage(o.logo,L.margin,top,s,s);
    x.textAlign="left";
    x.font=`600 64px ${font}`;x.fillText(c.title||"",kiri,top+70,L.w-kiri-L.margin);
    let y=top+70;
    if(c.subtitle){x.font=`400 30px ${font}`;x.fillStyle=rgba(c.ink,0.8);y+=46;x.fillText(c.subtitle,kiri,y,L.w-kiri-L.margin)}
    x.fillStyle=c.ink;
    if(pesan){x.font=`italic 400 34px ${font}`;y+=50;x.fillText(pesan,kiri,y,L.w-kiri-L.margin)}
    if(tanggal){x.font=`500 22px ${I.FONT.mono}`;x.fillStyle=rgba(c.ink,0.75);x.textAlign="right";
      x.fillText(tanggal.toUpperCase(),L.w-L.margin,F.y+F.h-28-turun)}
  }
  x.restore();
}

/* Foto ke slot: cover-crop, cermin per foto, filter piksel. */
function gambarSlot(x,o,c,s,i,sk){
  const src=o.shots[i],sw=Math.round(s.w*sk),sh=Math.round(s.h*sk);
  const tmp=kanvas(sw,sh),tx=tmp.getContext("2d");
  if(src){const W=src.videoWidth||src.width,H=src.videoHeight||src.height,p=I.potongCover(W,H,sw,sh);
    if(Array.isArray(o.mirror)?o.mirror[i]:o.mirror){tx.translate(sw,0);tx.scale(-1,1)}
    tx.drawImage(src,p.sx,p.sy,p.sw,p.sh,0,0,sw,sh);tx.setTransform(1,0,0,1,0,0);
    const atur=Object.assign({filter:c.filter},o.atur||{});
    if(atur.rapi!==false)I.rapikan(tx,sw,sh,kanvas); // rapikan otomatis sebelum warna (foto saja; video tidak lewat sini)
    const d=tx.getImageData(0,0,sw,sh);I.filterPiksel(d.data,atur);tx.putImageData(d,0,0);I.efekKanvas(tx,sw,sh,atur.filter,kanvas);
  }else{tx.fillStyle="rgba(0,0,0,.08)";tx.fillRect(0,0,sw,sh)}
  x.drawImage(tmp,s.x,s.y,s.w,s.h);
}
function garisPutus(x,y,w,warna){x.save();x.strokeStyle=warna;x.lineWidth=2;x.setLineDash([8,6]);x.beginPath();x.moveTo(36,y);x.lineTo(w-36,y);x.stroke();x.restore()}

/* Receipt Studio: struk thermal kenangan. Selalu bertanda BUKAN BUKTI PEMBAYARAN. */
function struk(o){
  const L=I.tataLetak("receipt"),sk=o.skala||1,lang=o.lang==="en"?"en":"id",T=I.STRUK[(o.struk&&o.struk.jenis)]||I.STRUK.klasik,c=I.temaCfg(o.config);
  const cv=kanvas(L.w*sk,L.h*sk),x=cv.getContext("2d");x.scale(sk,sk);
  const kertas="#FBFAF6",tinta="#1F1F1C",mono=I.FONT.mono;
  x.fillStyle="#FFFFFF";x.fillRect(0,0,L.w,L.h); // di luar gerigi: putih, bukan hitam di JPEG
  x.fillStyle=kertas;x.beginPath();x.moveTo(0,10); // tepi bergerigi atas & bawah
  for(let i=0;i<=L.w;i+=20)x.lineTo(i,i%40?0:10);
  for(let i=L.w;i>=0;i-=20)x.lineTo(i,L.h-(i%40?0:10));x.closePath();x.fill();
  x.fillStyle=tinta;x.textAlign="center";
  if(o.logo){x.globalAlpha=0.9;x.drawImage(o.logo,(L.w-96)/2,26,96,96);x.globalAlpha=1}
  x.font=`700 26px ${mono}`;x.fillText((c.title||"").toUpperCase(),L.w/2,150,L.w-60);
  x.font=`500 20px ${mono}`;x.fillText(T[lang].toUpperCase(),L.w/2,182);
  const w=o.waktu||new Date();
  x.font=`500 17px ${mono}`;x.fillText(I.tglWita(w,lang).toUpperCase()+"  "+w.toLocaleTimeString("id-ID",{timeZone:"Asia/Makassar",hour:"2-digit",minute:"2-digit"}),L.w/2,212);
  garisPutus(x,232,L.w,tinta);
  gambarSlot(x,o,{filter:"mono"},L.slots[0],0,sk);
  garisPutus(x,758,L.w,tinta);
  x.textAlign="left";x.font=`500 22px ${mono}`;let y=800;
  for(const it of T.item[lang]){x.fillText("1x "+it,48,y,400);x.textAlign="right";x.fillText("∞",L.w-48,y);x.textAlign="left";y+=40}
  garisPutus(x,y-6,L.w,tinta);y+=34;
  x.font=`700 26px ${mono}`;x.fillText(lang==="en"?"TOTAL MEMORY":"TOTAL KENANGAN",48,y);x.textAlign="right";x.fillText("∞",L.w-48,y);x.textAlign="center";
  const pesan=(o.teks||"").trim();y+=60;
  if(pesan){x.font=`italic 500 24px ${mono}`;x.fillText("“"+pesan+"”",L.w/2,y,L.w-72);y+=50}
  x.font=`700 20px ${mono}`;x.fillText("*** "+I.t(lang,"bukanBayar")+" ***",L.w/2,L.h-110,L.w-60);
  x.font=`500 18px ${mono}`;x.fillText(lang==="en"?"Thank you for the memory":"Terima kasih untuk kenangannya",L.w/2,L.h-74,L.w-60);
  // "barcode" hias (bukan kode transaksi)
  for(let i=0,bx=150;bx<450;i++){const bw=1+((i*7)%4);x.fillRect(bx,L.h-80,bw,30);bx+=bw+2+((i*3)%3)}
  return cv;
}

/* Kartu Koi (TCG original Koi Universe): bingkai warna rarity, foto, nama, elemen, kekuatan, serial dari server. */
function kartu(o){
  const L=I.tataLetak("card"),sk=o.skala||1,lang=o.lang==="en"?"en":"id",k=o.kartu||{},c=I.temaCfg(o.config);
  const el=I.ELEMEN[k.elemen]||I.ELEMEN.air,warnaR=I.RARITY_WARNA[k.rarity]||"#8f9993",judul=I.FONT.serif,mono=I.FONT.mono;
  const cv=kanvas(L.w*sk,L.h*sk),x=cv.getContext("2d");x.scale(sk,sk);
  const bulat=(X,Y,W,H,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()};
  // bingkai luar warna rarity (Legendary/Secret: gradasi)
  let bingkai=warnaR;
  if(k.rarity==="Legendary"||k.rarity==="Secret Rare"){const g=x.createLinearGradient(0,0,L.w,L.h);
    (k.rarity==="Legendary"?["#8a6d2c","#f3d98a","#C9A24B","#fff1c4","#8a6d2c"]:["#b9c7d6","#f6d6e8","#d4f0e4","#efe6b8","#c9c2e8"])
      .forEach((w,i,a)=>g.addColorStop(i/(a.length-1),w));bingkai=g}
  x.fillStyle=bingkai;x.fillRect(0,0,L.w,L.h); // bingkai penuh sampai sudut (JPEG tanpa transparansi: tidak ada sudut putih)
  bulat(22,22,L.w-44,L.h-44,24);x.fillStyle=c.paper;x.fill();
  // kepala: nama + elemen
  x.fillStyle=c.ink;x.textAlign="left";x.font=`600 40px ${judul}`;x.fillText((k.nama||"Koi").slice(0,20),58,90,470);
  bulat(L.w-212,52,154,48,24);x.fillStyle=el.warna;x.fill();
  x.fillStyle="#fff";x.textAlign="center";x.font=`600 20px ${I.FONT.sans}`;x.fillText(el[lang].toUpperCase(),L.w-135,83);
  gambarSlot(x,o,c,L.slots[0],0,sk);
  const s=L.slots[0];x.strokeStyle=warnaR;x.lineWidth=5;x.strokeRect(s.x,s.y,s.w,s.h);
  // rarity + kekuatan
  x.textAlign="left";x.fillStyle=c.ink;x.font=`600 24px ${mono}`;x.fillText((k.rarity||"").toUpperCase(),58,676);
  x.textAlign="right";x.fillText("ATK "+(k.power??"—")+"  DEF "+(k.defense??"—"),L.w-58,676);
  x.textAlign="left";x.font=`400 24px ${I.FONT.sans}`;
  const teks=el.kekuatan[lang];let baris="",yy=726;
  for(const kata of teks.split(" ")){const uji=baris?baris+" "+kata:kata;
    if(x.measureText(uji).width>L.w-116){x.fillText(baris,58,yy);yy+=34;baris=kata}else baris=uji}
  if(baris)x.fillText(baris,58,yy);
  const pesan=(o.teks||"").trim();
  if(pesan){x.font=`italic 400 22px ${judul}`;x.fillStyle=c.ink;x.globalAlpha=0.8;x.fillText("“"+pesan+"”",58,yy+48,L.w-116);x.globalAlpha=1}
  // kaki: logo + koleksi + serial
  if(o.logo)x.drawImage(o.logo,58,L.h-120,64,64);
  x.fillStyle=c.ink;x.font=`600 18px ${mono}`;x.fillText(I.t(lang,"kenangan"),138,L.h-90,L.w-196); // opsi A: suvenir, bukan aset bernilai
  x.font=`500 18px ${mono}`;x.fillText(k.serial||"",138,L.h-62);
  x.textAlign="right";x.fillText(I.tglWita(o.waktu||new Date(),lang).toUpperCase(),L.w-58,L.h-62);
  return cv;
}

// Bungkus teks ke maksimal n baris dalam lebar w; kembalikan daftar baris.
function bungkus(x,teks,w,n){const out=[];let b="";
  for(const kata of String(teks).split(/\s+/).filter(Boolean)){const u=b?b+" "+kata:kata;
    if(x.measureText(u).width>w&&b){out.push(b);b=kata}else b=u}
  if(b)out.push(b);return out.slice(0,n)}

/* Koi Scene Memory: poster film original (tanpa logo studio/film asli). */
function poster(o){
  const L=I.tataLetak("poster"),sk=o.skala||1,lang=o.lang==="en"?"en":"id",c=I.temaCfg(o.config),a=o.adegan||{};
  const cv=kanvas(L.w*sk,L.h*sk),x=cv.getContext("2d");x.scale(sk,sk);
  x.fillStyle="#0b0f0d";x.fillRect(0,0,L.w,L.h);
  gambarSlot(x,o,c,L.slots[0],0,sk);
  const g=x.createLinearGradient(0,900,0,L.h);g.addColorStop(0,"rgba(5,8,6,0)");g.addColorStop(0.45,"rgba(5,8,6,.82)");g.addColorStop(1,"rgba(5,8,6,.96)");
  x.fillStyle=g;x.fillRect(0,900,L.w,900);
  const atas=x.createLinearGradient(0,0,0,220);atas.addColorStop(0,"rgba(5,8,6,.7)");atas.addColorStop(1,"rgba(5,8,6,0)");x.fillStyle=atas;x.fillRect(0,0,L.w,220);
  x.textAlign="center";x.fillStyle="#F6EFDF";
  const judulAcara=(c.title||"").toUpperCase();
  x.font=`500 26px ${I.FONT.mono}`;x.fillText(judulAcara+(lang==="en"?" PRESENTS":" MEMPERSEMBAHKAN"),L.w/2,90,L.w-120);
  const pemeran=(a.pemeran||"").trim();
  if(pemeran){x.font=`500 34px ${I.FONT.sans}`;x.fillText(pemeran.toUpperCase(),L.w/2,1240,L.w-120)}
  x.font=`600 120px ${fJudul(c)}`;const baris=bungkus(x,(a.judul||"Kenangan Kita").trim(),L.w-140,2);
  let y=1400;for(const b of baris){x.fillText(b,L.w/2,y,L.w-120);y+=128}
  const pesan=(o.teks||"").trim();
  if(pesan){x.font=`italic 400 36px ${fJudul(c)}`;x.fillStyle=c.accent;x.fillText(pesan,L.w/2,y+10,L.w-160);x.fillStyle="#F6EFDF";y+=60}
  x.font=`500 22px ${I.FONT.mono}`;x.globalAlpha=0.75;
  x.fillText((lang==="en"?"A MEMORY FROM ":"SEBUAH KENANGAN DARI ")+judulAcara+(c.subtitle?" · "+c.subtitle.toUpperCase():""),L.w/2,L.h-150,L.w-120);
  x.globalAlpha=1;x.font=`600 30px ${I.FONT.mono}`;x.fillStyle=c.accent;
  x.fillText((lang==="en"?"NOW SHOWING · ":"TAYANG · ")+I.tglWita(o.waktu||new Date(),lang).toUpperCase(),L.w/2,L.h-100);
  if(o.logo)x.drawImage(o.logo,L.w-150,L.h-190,100,100);
  return cv;
}

/* Koi Music Memory: tiket konser original. Info lagu hanya teks (tanpa memutar lagu berhak cipta). */
function tiket(o){
  const L=I.tataLetak("tiket"),sk=o.skala||1,lang=o.lang==="en"?"en":"id",c=I.temaCfg(o.config),m=o.musik||{};
  const cv=kanvas(L.w*sk,L.h*sk),x=cv.getContext("2d");x.scale(sk,sk);
  x.fillStyle=c.paper;x.fillRect(0,0,L.w,L.h);
  x.strokeStyle=c.accent;x.lineWidth=6;x.strokeRect(14,14,L.w-28,L.h-28);
  gambarSlot(x,o,c,L.slots[0],0,sk);
  const potong=1440;x.save();x.strokeStyle=c.ink;x.globalAlpha=0.5;x.lineWidth=3;x.setLineDash([10,10]);
  x.beginPath();x.moveTo(potong,30);x.lineTo(potong,L.h-30);x.stroke();x.restore();
  for(const yy of [0,L.h]){x.fillStyle="#FFFFFF";x.beginPath();x.arc(potong,yy,34,0,7);x.fill()} // takik sobek
  const w=o.waktu||new Date(),kiri=650,lebar=potong-kiri-50;
  x.fillStyle=c.ink;x.textAlign="left";
  x.font=`500 24px ${I.FONT.mono}`;x.fillText("MUSIC MEMORY · LIVE",kiri,110);
  x.font=`600 96px ${fJudul(c)}`;const art=bungkus(x,(m.artis||c.title||"").trim(),lebar,2);
  let y=220;for(const b of art){x.fillText(b,kiri,y,lebar);y+=100}
  const lagu=(m.lagu||"").trim();
  if(lagu){x.font=`italic 400 44px ${fJudul(c)}`;x.fillStyle=c.accent;x.fillText("“"+lagu+"”",kiri,y+10,lebar)}
  x.fillStyle=c.ink;x.font=`500 26px ${I.FONT.mono}`;
  x.fillText([c.title,c.subtitle].filter(Boolean).join(" · ").toUpperCase(),kiri,L.h-140,lebar);
  x.fillText(I.tglWita(w,lang).toUpperCase()+" · "+w.toLocaleTimeString("id-ID",{timeZone:"Asia/Makassar",hour:"2-digit",minute:"2-digit"}),kiri,L.h-100,lebar);
  const pesan=(o.teks||"").trim();if(pesan){x.font=`italic 400 28px ${I.FONT.serif}`;x.fillText(pesan,kiri,L.h-190,lebar)}
  // potongan tiket: kursi dari waktu (hiasan, bukan tiket sah)
  const kursi=`${"ABCDEFGH"[w.getMinutes()%8]}${(w.getSeconds()%20)+1}`;
  x.textAlign="center";x.font=`600 34px ${I.FONT.mono}`;x.fillText(lang==="en"?"ADMIT ONE":"MASUK 1",(potong+L.w)/2,150);
  x.font=`600 80px ${I.FONT.serif}`;x.fillText(kursi,(potong+L.w)/2,300);
  x.font=`500 22px ${I.FONT.mono}`;x.fillText(lang==="en"?"SEAT":"KURSI",(potong+L.w)/2,340);
  if(o.logo)x.drawImage(o.logo,(potong+L.w)/2-60,L.h-200,120,120);
  x.font=`500 16px ${I.FONT.mono}`;x.globalAlpha=0.7;x.fillText(lang==="en"?"SOUVENIR · NOT A VALID TICKET":"SUVENIR · BUKAN TIKET SAH",(potong+L.w)/2,L.h-64,L.w-potong-40);x.globalAlpha=1;
  return cv;
}

/* o: {layout, shots:[CanvasImageSource], config, overlay?:Image, logo?:Image, atur:{filter,brightness,contrast,saturation},
       mirror, teks, tanggal, lang, waktu, skala, struk:{jenis}, kartu:{nama,elemen,rarity,serial,power,defense}} -> HTMLCanvasElement */
/* Bingkai PNG unggahan (o.overlay) lalu merek kecil, untuk semua gaya. */
function rangkai(o){
  const khusus={receipt:struk,poster,tiket,card:kartu}[o.layout];
  const cv=khusus?khusus(o):biasa(o),L=I.tataLetak(o.layout),c=I.temaCfg(o.config),sk=o.skala||1,x=cv.getContext("2d");
  x.setTransform(sk,0,0,sk,0,0);
  if(o.overlay)x.drawImage(o.overlay,0,0,L.w,L.h);
  if(c.merek!==false)merekKecil(x,L,o.layout==="poster"?"#F6EFDF":o.layout==="receipt"?"#1F1F1C":c.ink);
  return cv;
}
function biasa(o){
  const L=I.tataLetak(o.layout),c=I.temaCfg(o.config),sk=o.skala||1;
  const cv=kanvas(L.w*sk,L.h*sk),x=cv.getContext("2d");x.scale(sk,sk);
  x.fillStyle=c.paper;x.fillRect(0,0,L.w,L.h);
  if(c.pattern==="dots")polaTitik(x,c,L,L.w===600?24:32);
  if(c.pattern==="fret"){polaFret(x,c,L.margin*0.25,L.w,L.margin*0.5)}
  if(c.pattern==="garis")polaGaris(x,c,L);
  if(c.pattern==="sudut")polaSudut(x,c,L);
  if(o.monogram){const tw=o.monogram.width*2,th=o.monogram.height*2; // ubin monogram, terlihat di tepi & kaki bingkai
    for(let yy=0;yy<L.h;yy+=th)for(let xx=0;xx<L.w;xx+=tw)x.drawImage(o.monogram,xx,yy,tw,th)}
  L.slots.forEach((s,i)=>{
    const src=o.shots[i];
    const sw=Math.round(s.w*sk),sh=Math.round(s.h*sk);
    const tmp=kanvas(sw,sh),tx=tmp.getContext("2d");
    if(src){const W=src.videoWidth||src.width,H=src.videoHeight||src.height,p=I.potongCover(W,H,sw,sh);
      if(Array.isArray(o.mirror)?o.mirror[i]:o.mirror){tx.translate(sw,0);tx.scale(-1,1)} // per foto: depan dicermin, belakang tidak
      tx.drawImage(src,p.sx,p.sy,p.sw,p.sh,0,0,sw,sh);
      tx.setTransform(1,0,0,1,0,0);
      const atur=Object.assign({filter:c.filter},o.atur||{});
      if(atur.rapi!==false)I.rapikan(tx,sw,sh,kanvas); // rapikan otomatis sebelum warna (foto saja; video tidak lewat sini)
    const d=tx.getImageData(0,0,sw,sh);I.filterPiksel(d.data,atur);tx.putImageData(d,0,0);I.efekKanvas(tx,sw,sh,atur.filter,kanvas);
    }else{tx.fillStyle=rgba(c.ink,0.08);tx.fillRect(0,0,sw,sh)}
    x.drawImage(tmp,s.x,s.y,s.w,s.h);
    x.strokeStyle=rgba(c.accent,0.9);x.lineWidth=L.w===600?2:3;x.strokeRect(s.x+0.5,s.y+0.5,s.w-1,s.h-1);
  });
  footer(x,c,L,o);
  return cv;
}

const keJpeg=(cv,q)=>new Promise((ok,gagal)=>cv.toBlob(b=>b?ok(b):gagal(new Error("Gagal membuat JPEG")),"image/jpeg",q||0.9));
function muatGambar(src){return new Promise((ok,gagal)=>{const im=new Image();im.crossOrigin="anonymous";
  im.onload=()=>ok(im);im.onerror=()=>gagal(new Error("Gambar gagal dimuat: "+src));im.src=src})}

g.BoothKomposisi={rangkai,keJpeg,muatGambar,kanvas};
})(window);
