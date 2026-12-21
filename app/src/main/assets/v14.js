/* v14.0: Mashhur loyihalar kutubxonasi. Ochiq manbalardagi haqiqiy loyihalar bitta bosish bilan kiritiladi.
   "Ma'lum" = e'lon qilingan raqam, "Taxmin" = men qo'ygan qiymat. Ilova hisobi ma'lum maydon bilan taqqoslanadi. */
(function(){
"use strict";
const MH=window.MH;
if(!MH)return;
const $=MH.$;
const lang=()=>{const l=document.documentElement.lang;return l==="en"||l==="ja"?l:"uz";};
const P=(u,e,j)=>({uz:u,en:e,ja:j});
const t=o=>o[lang()]||o.uz;

const LIB=[
 {id:"nehru",
  name:P("Jawaharlal Nehru stadioni, Dehli","Jawaharlal Nehru Stadium, Delhi","ジャワハルラール・ネルー・スタジアム(デリー)"),
  sub:P("Taiyo Membrane Corp. · PTFE · 54 000 m²","Taiyo Membrane Corp. · PTFE · 54,000 m²","Taiyo Membrane Corp.・PTFE・54,000 m²"),
  p:{shape:"stad",region:"sa",mtype:"PTFE",L:300,W:240,Hb:25,Hr:12,ri:0.374,V:33,sk:0},
  target:54000,
  known:[
   P("Tom maydoni 54 000 m²","Roof area 54,000 m²","屋根面積 54,000 m²"),
   P("Oraliq 240 m dan ortiq","Span over 240 m","スパン 240 m 超"),
   P("88 ta PTFE panel","88 PTFE panels","PTFEパネル 88枚"),
   P("Po'lat halqa tribunaga 71 m chiqadi","Steel ring extends 71 m into the stands","鋼製リングが客席側へ 71 m 張り出す")],
  guess:P("Uzunlik 300 m, balandliklar, shamol 33 m/s, qor 0. Ichki teshik nisbati (0,374) maydonni 54 000 m² ga moslash uchun hisoblangan.","Length 300 m, heights, wind 33 m/s, snow 0. The opening ratio (0.374) was solved to match 54,000 m².","長さ 300 m、高さ、風速 33 m/s、雪 0。開口比(0.374)は面積 54,000 m² に合わせて算出。"),
  src:"Birdair (2010)"},
 {id:"velodrome",
  name:P("Stade Vélodrome, Marsel","Stade Vélodrome, Marseille","スタッド・ヴェロドローム(マルセイユ)"),
  sub:P("Taiyo Europe · PTFE · ~65 000 m²","Taiyo Europe · PTFE · ~65,000 m²","Taiyo Europe・PTFE・約65,000 m²"),
  p:{shape:"stad",region:"jp",mtype:"PTFE",L:300,W:260,Hb:30,Hr:20,ri:0.232,V:30,sk:0.3},
  target:65000,
  known:[
   P("Tom PTFE qoplangan shisha tolali membrana, yoylar bilan ushlangan","PTFE-coated glass-fibre roof, arch-supported","PTFEガラス繊維膜屋根、アーチ支持"),
   P("Tom maydoni manbalarda 60 000 dan 70 000 m² gacha (65 000 m² olindi)","Roof area 60,000 to 70,000 m² in different sources (65,000 used)","屋根面積は資料により 60,000〜70,000 m²(65,000 を採用)"),
   P("67 000 o'rin","67,000 seats","67,000席"),
   P("Chekkada 25 m chuqur shamoldan to'suvchi etak","25 m deep wind-break skirt at the edge","縁に深さ 25 m の防風スカート")],
  guess:P("Tashqi o'lchamlar (300×260 m), balandliklar va shamol noma'lum. Ichki teshik nisbati (0,232) maydonni 65 000 m² ga moslash uchun hisoblangan.","Outer dimensions (300×260 m), heights and wind are unknown. The opening ratio (0.232) was solved to match 65,000 m².","外形(300×260 m)、高さ、風速は不明。開口比(0.232)は面積 65,000 m² に合わせて算出。"),
  src:"Taiyo Europe, Batiweb, Maffeis, Dezeen"},
 {id:"denver",
  name:P("Denver aeroporti, Jeppesen terminali","Denver Airport, Jeppesen Terminal","デンバー空港ジェプセン・ターミナル"),
  sub:P("Birdair · PTFE · 34 800 m²","Birdair · PTFE · 34,800 m²","Birdair・PTFE・34,800 m²"),
  p:{shape:"arch",region:"jp",mtype:"PTFE",L:366,W:73,Hb:12,Hr:20.75,V:30,sk:0.6},
  target:34848,
  known:[
   P("Membrana 375 000 kv. fut (≈ 34 800 m²)","375,000 sq ft of membrane (≈ 34,800 m²)","膜面積 375,000 sq ft(約 34,800 m²)"),
   P("Reja 1 200 × 240 fut (≈ 366 × 73 m)","Plan 1,200 × 240 ft (≈ 366 × 73 m)","平面 1,200 × 240 ft(約 366 × 73 m)"),
   P("Ikki qavatli PTFE, ustunlarga tayangan","Double-layer PTFE, mast-supported","二重PTFE、マスト支持"),
   P("Balandligi 39 m","Height 39 m","高さ 39 m")],
  guess:P("Ko'p cho'qqili tom bitta egri sirt (yoy) bilan almashtirilgan. Balandliklar, shamol va qor taxminiy; ko'tarilish maydonni moslash uchun hisoblangan. Kuchlanish natijasi bu soddalashtirilgan shaklga tegishli, haqiqiy tomga emas.","The multi-peak roof is replaced by one curved surface (arch). Heights, wind and snow are assumed; the rise was solved to match the area. The stress result applies to this simplified shape, not the real roof.","多峰屋根を1つの曲面(アーチ)で置換。高さ・風・雪は仮定、立ち上がりは面積に合わせて算出。応力結果はこの簡略形状のもので、実際の屋根ではありません。"),
  src:"Birdair, Structurae"},
 {id:"haj",
  name:P("Haj terminali, chodir moduli (Jidda)","Hajj Terminal, one tent unit (Jeddah)","ハッジ・ターミナル 1テント(ジェッダ)"),
  sub:P("SOM · PTFE · 45,75 × 45,75 m","SOM · PTFE · 45.75 × 45.75 m","SOM・PTFE・45.75 × 45.75 m"),
  p:{shape:"cone",region:"sa",mtype:"PTFE",L:45.75,W:45.75,Hb:18,Hr:27,V:28,sk:0},
  target:0,
  known:[
   P("Bitta chodir rejada 45,75 × 45,75 m","One tent unit 45.75 × 45.75 m in plan","1ユニットの平面 45.75 × 45.75 m"),
   P("210 ta chodir, 1981 yilda tugagan","210 tent units, completed 1981","テント 210基、1981年完成"),
   P("Teflon qoplangan shisha tolali mato, to'rt burchakda 45 m ustun","Teflon-coated glass-fibre fabric, 45 m pylons at the corners","テフロン被覆ガラス繊維布、四隅に高さ 45 m のパイロン")],
  guess:P("Chodirning pastki va yuqori balandligi (18 va 27 m), shamol 28 m/s taxminiy. Membrana maydoni e'lon qilinmagan, shuning uchun taqqoslash yo'q.","The low and high heights (18 and 27 m) and wind 28 m/s are assumed. Membrane area is not published, so there is no comparison.","低点・高点(18 m と 27 m)と風速 28 m/s は仮定。膜面積は非公開のため比較なし。"),
  src:"Tensinet, SOM, NASA"}
];

const H={
 title:P("Mashhur loyihalar (ochiq manbalar)","Famous projects (public sources)","有名プロジェクト(公開資料)"),
 hint:P("Bitta bosish bilan o'lchamlar kiradi. \"Ma'lum\" raqamlar e'londan, \"Taxmin\" raqamlar mendan.","One tap fills in the dimensions. \"Known\" numbers come from public releases, \"Assumed\" ones are estimates.","1タップで寸法が入ります。「公表」は公開情報、「仮定」は推定値です。"),
 known:P("Ma'lum","Known","公表"),
 guess:P("Taxmin","Assumed","仮定"),
 cmp:P("Tom maydoni","Roof area","屋根面積"),
 app:P("Ilova hisobi","App result","アプリ計算"),
 diff:P("Farq","Difference","差"),
 stress:P("Maks. kuchlanish","Max. stress","最大応力"),
 use:P("Foydalanish","Utilization","利用率"),
 plan:P("Reja","Plan","平面"),
 elev:P("Fasad","Elevation","立面"),
 src:P("Manba","Source","出典"),
 warn:P("Bu kutubxona ilovani sinash uchun. Haqiqiy loyiha hisobi emas. Haqiqiy fotosuratlar ilovada yo'q: ular mualliflik huquqi bilan himoyalangan.","This library is for testing the app. It is not the real project's calculation. Real photos are not included because they are copyrighted.","このライブラリはアプリの検証用で、実プロジェクトの計算ではありません。実際の写真は著作権のため含まれません。")
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

let wrap=null;
function build(){
  const anchor=$("#presets2");
  if(!anchor)return;
  if(!wrap){wrap=document.createElement("div");wrap.id="lib-wrap";anchor.insertAdjacentElement("afterend",wrap);
    wrap.addEventListener("click",e=>{const b=e.target.closest("button[data-lib]");if(b)pick(b.dataset.lib);});}
  const S=MH.S;
  wrap.innerHTML='<div class="lib-h">'+esc(t(H.title))+'</div><div class="hint">'+esc(t(H.hint))+'</div>'+
   '<div class="lib-list">'+LIB.map(x=>'<button type="button" data-lib="'+x.id+'" aria-pressed="'+(S.v14lib===x.id)+'"><b>'+esc(t(x.name))+'</b><span>'+esc(t(x.sub))+'</span></button>').join("")+'</div>'+
   '<div class="note" id="lib-note"'+(S.v14lib?'':' hidden')+'></div>';
  note();
}
function note(){
  const n=$("#lib-note"),S=MH.S,x=LIB.find(y=>y.id===S.v14lib);
  if(!n)return;
  if(!x){n.hidden=true;return;}
  const R=MH.R,g=R&&R.gross,c=R&&R.chk&&R.chk.partial;
  let h='<b>'+esc(t(x.name))+'</b>';
  if(x.target&&g){const d=(g-x.target)/x.target*100;
    h+='<table class="vt"><tr><td>'+esc(t(H.cmp))+'</td><td>'+MH.fmt(x.target)+' m²</td></tr><tr><td>'+esc(t(H.app))+'</td><td>'+MH.fmt(g)+' m²</td></tr><tr><td>'+esc(t(H.diff))+'</td><td>'+(d>=0?"+":"")+d.toFixed(1)+'%</td></tr></table>';}
  if(c)h+='<div class="hint">'+esc(t(H.stress))+': '+MH.fmt1(c.nmax,1)+' kN/m · '+esc(t(H.use))+': '+MH.fmt(c.eta*100)+'%</div>';
  try{
    const g=R.g,pv=MH.drawView("plan",g,{pal:MH.PAL_PR,cut:0}),ev=MH.drawView("elev",g,{pal:MH.PAL_PR,cut:0});
    const sv=(v,l)=>'<figure><svg viewBox="'+v.vb.map(z=>Math.round(z*100)/100).join(" ")+'" role="img" aria-label="'+esc(l)+'">'+v.b+'</svg><figcaption>'+esc(l)+'</figcaption></figure>';
    h+='<div class="lib-fig">'+sv(pv,t(H.plan))+sv(ev,t(H.elev))+'</div>';
  }catch(e){}
  h+='<div class="lib-k"><span class="tag ok">'+esc(t(H.known))+'</span><ul>'+x.known.map(k=>'<li>'+esc(t(k))+'</li>').join("")+'</ul></div>';
  h+='<div class="lib-k"><span class="tag gs">'+esc(t(H.guess))+'</span><p>'+esc(t(x.guess))+'</p></div>';
  h+='<div class="hint">'+esc(t(H.src))+': '+esc(x.src)+'. '+esc(t(H.warn))+'</div>';
  n.hidden=false;n.innerHTML=h;
}
function pick(id){
  const x=LIB.find(y=>y.id===id);if(!x)return;
  const S=MH.S;
  Object.assign(S,x.p);S.rk={};S.v8=null;S.v13proj=null;S.v14lib=id;
  if(x.p.shape==="free")S.free=S.free||null;
  MH.syncFields();MH.refresh("preset");
  try{MH.save();}catch(e){}
  build();
}
/* boshqa tanlov (shakl, mamlakat loyihasi) kutubxona belgisini o'chiradi */
document.addEventListener("click",e=>{
  if(e.target.closest("[data-seg=shape],#presets2")){const S=MH.S;if(S.v14lib){S.v14lib=null;setTimeout(build,40);}}
  if(e.target.closest("[data-lang]"))setTimeout(build,80);
});
build();
})();
