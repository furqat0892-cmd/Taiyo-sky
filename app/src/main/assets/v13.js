/* v13.0: kirish menyusi birlashtirildi (tayyor loyiha -> shakl -> o'lcham), ilova tayyor signali. */
(function(){
"use strict";
const MH=window.MH;
if(!MH)return;
const $=MH.$,tr=MH.tr||(s=>s);
const NAMES={sa_tree:"Saudiya: soyabon",sa_sidra:"Saudiya: daraxt-barg (Sidra)",sa_stad:"Saudiya: stadion",jp_arch:"Yaponiya: sport zali",uz_hypar:"O'zbekiston: pavilyon"};

function mark(){
  const S=MH.S,box=$("#presets2"),note=$("#proj-sel");
  if(!box||!note)return;
  const k=S.v13proj&&NAMES[S.v13proj]?S.v13proj:null;
  box.querySelectorAll("button[data-p2]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.p2===k)));
  if(k){
    const sh=MH.SHAPES&&MH.SHAPES[S.shape];
    note.hidden=false;
    note.textContent=tr("Tanlangan loyiha")+": "+tr(NAMES[k])+" → "+(sh?tr(sh.n):S.shape);
  }else note.hidden=true;
}
const box=$("#presets2");
if(box)box.addEventListener("click",e=>{
  const b=e.target.closest("button[data-p2]");if(!b)return;
  setTimeout(()=>{MH.S.v13proj=b.dataset.p2;try{MH.save();}catch(err){}mark();},0);
});
/* shakl o'zgarganda yoki til almashganda belgini yangilash */
document.addEventListener("click",e=>{if(e.target.closest("[data-seg=shape],#lang"))setTimeout(mark,30);});
mark();

/* keng jadvallar ekranga sig'masa, kartaning o'zida surilsin (sahifa butunlay yonga ketmasin) */
function wrapTables(){
  document.querySelectorAll("table:not([data-w])").forEach(t=>{
    t.dataset.w="1";
    if(t.parentElement&&t.parentElement.classList.contains("tscroll"))return;
    const w=document.createElement("div");w.className="tscroll";
    t.parentNode.insertBefore(w,t);w.appendChild(t);
  });
}
let q=0;
const host=document.querySelector("main")||document.body;
new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;wrapTables();});}).observe(host,{childList:true,subtree:true});
wrapTables();

/* ilova tayyor: ikki kadrdan keyin Kotlin'ga xabar (intro shundan keyin ochiladi) */
function ready(){
  try{if(window.AndroidApp&&window.AndroidApp.appReady)window.AndroidApp.appReady();}catch(e){}
}
requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(ready,150)));
})();
