/* Atelier Dua Kenari · website. Statis, tanpa backend. */
(function(){
"use strict";
// Isi nomor WA (format 62812xxxx) saat pemilik memberi. Kosong = WhatsApp membuka pilihan kontak.
var WA="";
var umum="Halo Dua Kenari, saya ingin konsultasi untuk acara saya.\nTanggal acara:\nLokasi:\nLayanan yang diminati:";
function pesanPaket(p){return "Halo Dua Kenari, saya tertarik dengan paket "+p+". Boleh minta penjelasannya?\nTanggal acara:\nLokasi:"}
document.querySelectorAll("[data-wa]").forEach(function(a){
  var t=a.getAttribute("data-wa");
  a.href="https://wa.me/"+WA+"?text="+encodeURIComponent(t?pesanPaket(t):umum);
  a.target="_blank";a.rel="noopener";
});

// Menu HP
var btn=document.getElementById("menu"),nav=document.getElementById("nav");
function tutup(){document.body.classList.remove("buka");btn.setAttribute("aria-expanded","false")}
btn.addEventListener("click",function(){var b=document.body.classList.toggle("buka");btn.setAttribute("aria-expanded",String(b))});
nav.addEventListener("click",function(e){if(e.target.closest("a"))tutup()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")tutup()});

// Header berbayang setelah menggulir
var top=document.getElementById("top");
var onScroll=function(){top.classList.toggle("lekat",scrollY>12)};onScroll();
addEventListener("scroll",onScroll,{passive:true});

// Muncul lembut saat terlihat. Tanpa IntersectionObserver atau "kurangi gerakan" = langsung tampil.
var rv=document.querySelectorAll(".rv");
if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches){rv.forEach(function(el){el.classList.add("on")});return}
document.documentElement.classList.add("js-rv");
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("on");io.unobserve(e.target)}})},{rootMargin:"0px 0px -8% 0px"});
rv.forEach(function(el){io.observe(el)});
})();
