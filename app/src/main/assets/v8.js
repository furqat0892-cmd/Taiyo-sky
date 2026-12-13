/* ===== v8.1 core: sozlamalar, valyuta, shaharlar, umumiy yordamchilar ===== */
(function(){
"use strict";
const MH=window.MH;
if(!MH){return;}
const M8=window.MH8={};
const $=MH.$,$$=MH.$$,clamp=MH.clamp;
M8.esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
M8.cv2d=cv=>{
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return null;
  const d=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  const c=cv.getContext("2d");c.setTransform(d,0,0,d,0,0);return {c:c,w:w,h:h};
};
M8.tok=n=>{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||"#888";};

/* ---------- Ilova sozlamalari (loyihadan tashqari) ---------- */
const KEY="mh8-settings";
const RATES0={USD:1,JPY:159.7,SAR:3.75,UZS:11973,EUR:0.9015};
const DATE0="2026-11-13";
M8.st={cur:"USD",rates:Object.assign({},RATES0),ratesDate:DATE0,aiKey:"",aiModel:"gemini-flash-latest",theme:"auto",chat:[]};
try{const o=JSON.parse(localStorage.getItem(KEY)||"null");if(o){
  Object.assign(M8.st,o);M8.st.rates=Object.assign({},RATES0,o.rates||{});
  if(!M8.st.chat||!Array.isArray(M8.st.chat))M8.st.chat=[];}}catch(e){}
M8.saveSt=()=>{try{localStorage.setItem(KEY,JSON.stringify(M8.st));}catch(e){}};
M8.RATES0=RATES0;M8.DATE0=DATE0;
M8.CURS=["USD","JPY","SAR","UZS","EUR"];

/* valyuta: asosiy hisob AQSH dollarida, ko'rsatish tanlangan valyutada */
M8.setCur=(code,noRefresh)=>{
  if(M8.CURS.indexOf(code)<0)code="USD";
  M8.st.cur=code;M8.st.rates=Object.assign({},RATES0,M8.st.rates);
  const C=window.MH_CUR;C.code=code;C.rates=M8.st.rates;
  M8.saveSt();
  if(!noRefresh)MH.refresh("cur");
};
M8.applyTheme=()=>{
  const t=M8.st.theme,h=document.documentElement;
  if(t==="light"||t==="dark")h.setAttribute("data-theme",t);else h.removeAttribute("data-theme");
};

/* ---------- Shaharlar (taxminiy iqlim ko'rsatkichlari) ---------- */
/* tmax: eng issiq oyning o'rtacha kunduzgi harorati; tdes: hisobiy yozgi harorat; ghi: yillik o'rtacha, kWh/m2 kuniga;
   cs: sovutish mavsumining ulushi; f: xususiyatlar */
M8.CITIES={
  riyadh:{n:"Riyoz",c:"sa",lat:24.7,tmax:43,tdes:45,ghi:6.0,cs:0.65,f:{dust:1}},
  jeddah:{n:"Jidda",c:"sa",lat:21.5,tmax:38,tdes:42,ghi:5.8,cs:0.85,f:{dust:1,coast:1}},
  dammam:{n:"Dammam",c:"sa",lat:26.4,tmax:44,tdes:46,ghi:5.6,cs:0.7,f:{dust:1,coast:1}},
  tabuk:{n:"Tabuk (NEOM hududi)",c:"sa",lat:28.4,tmax:39,tdes:42,ghi:6.1,cs:0.5,f:{dust:1}},
  tokyo:{n:"Tokio",c:"jp",lat:35.7,tmax:31,tdes:34,ghi:3.7,cs:0.3,f:{coast:1,quake:1,snow:1}},
  osaka:{n:"Osaka",c:"jp",lat:34.7,tmax:33,tdes:35,ghi:3.9,cs:0.35,f:{coast:1,quake:1}},
  tashkent:{n:"Toshkent",c:"uz",lat:41.3,tmax:36,tdes:39,ghi:4.6,cs:0.35,f:{cold:1,quake:1}},
  samarkand:{n:"Samarqand",c:"uz",lat:39.7,tmax:35,tdes:38,ghi:4.8,cs:0.35,f:{cold:1,quake:1}},
  jizzakh:{n:"Jizzax",c:"uz",lat:40.1,tmax:37,tdes:40,ghi:4.9,cs:0.4,f:{cold:1,dust:1,quake:1}}
};
M8.DEFCITY={sa:"riyadh",jp:"osaka",uz:"tashkent"};
M8.KWH={sa:0.055,jp:0.19,uz:0.075};
M8.MAT={
  PVC:{tau:10,co2:6,life:20,U:5.5},
  PTFE:{tau:13,co2:10,life:40,U:5.0},
  ETFE:{tau:50,co2:9,life:35,U:2.9}
};

/* loyiha bilan birga saqlanadigan v8 maydonlari */
M8.V=()=>{
  const S=MH.S;if(!S.v8||typeof S.v8!=="object")S.v8={};
  const v=S.v8;
  if(v.cr!==S.region||!M8.CITIES[v.city]){
    if(!M8.CITIES[v.city]||v.cr!==S.region)v.city=M8.DEFCITY[S.region]||"riyadh";
    v.cr=S.region;
  }
  if(v.tauFor!==S.mtype||typeof v.tau!=="number"){v.tau=M8.MAT[S.mtype].tau;v.tauFor=S.mtype;}
  if(!v.space)v.space="semi";
  if(typeof v.cop!=="number")v.cop=3;
  if(typeof v.kwh!=="number"||v.kwhFor!==S.region){v.kwh=M8.KWH[S.region]||0.08;v.kwhFor=S.region;}
  if(typeof v.orient!=="number")v.orient=0;
  if(typeof v.hour!=="number")v.hour=12;
  if(typeof v.day!=="number")v.day=172;
  if(!v.cmp||typeof v.cmp!=="object")v.cmp={};
  return v;
};
M8.city=()=>M8.CITIES[M8.V().city];

/* ---------- Bo'lim ro'yxati va render kancalari ---------- */
M8.renderers={};
M8.reg=(tab,fn)=>{M8.renderers[tab]=fn;};
window.MH_show=t=>{const f=M8.renderers[t];if(f){try{f();}catch(e){console.error(e);}}};
let hdrKey="";
window.MH_refresh=()=>{
  M8.V();
  const f=M8.renderers[MH.cur];if(f&&hdrKey!==MH.cur+"x"){/* hozirgi bo'lim yangilanadi */}
  if(f){try{f();}catch(e){console.error(e);}}
};

/* ---------- Matn yordamchilari ---------- */
M8.t=s=>MH.tr(s);
M8.kv=(host,items)=>{host.innerHTML=items.map(i=>'<div><b'+(i[2]?' class="'+i[2]+'"':'')+'>'+i[1]+'</b><span>'+M8.esc(i[0])+'</span></div>').join("");};
M8.chk=(host,items)=>{host.innerHTML=items.map(c=>'<div class="ck '+(c[0]?"ok":"wn")+'"><i></i><span>'+M8.esc(c[1])+'</span><b>'+M8.esc(c[2]||"")+'</b></div>').join("");};
M8.fillSelect=(sel,opts,val)=>{
  const h=opts.map(o=>'<option value="'+M8.esc(o[0])+'">'+M8.esc(o[1])+'</option>').join("");
  if(sel.__h!==h){sel.innerHTML=h;sel.__h=h;}
  sel.value=val;
};
M8.toast=(host,msg)=>{host.hidden=false;host.textContent=msg;};

M8.init=()=>{
  M8.applyTheme();
  M8.setCur(M8.st.cur,true);
  try{if(MH.cur&&M8.renderers[MH.cur])M8.renderers[MH.cur]();}catch(e){}
  MH.refresh("v8");
};
})();

/* ===== v8.1 modullar: iqlim, solishtirish, quyosh, hisobot, saqlash, AI, sozlamalar ===== */
(function(){
"use strict";
const MH=window.MH,M8=window.MH8;if(!MH||!M8)return;
const $=MH.$,$$=MH.$$,esc=M8.esc,fmt=MH.fmt,fmt1=MH.fmt1,usd=MH.usd,usdK=MH.usdK,t=M8.t;
const num=(el,fn)=>el.addEventListener("input",()=>{const v=parseFloat(String(el.value).replace(",","."));if(isFinite(v)){fn(v);MH.save();MH.refresh("v8");}});
const D2R=Math.PI/180;

/* ---------- HISOBOT ---------- */
function reportHTML(){
  const S=MH.S,R=MH.R,g=R.g,b=S.bim||{},c=R.chk;
  const title=b.title||MH.SHAPES[S.shape].n,au=b.author||"";
  const P=MH.PAL_PR;let svg1="",svg2="";
  try{const a=MH.drawView("plan",g,{pal:P,cut:0}),e=MH.drawView("elev",g,{pal:P,cut:0});
    svg1='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+a.vb+'" width="100%">'+a.b+'</svg>';
    svg2='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+e.vb+'" width="100%">'+e.b+'</svg>';}catch(e){}
  const m=S.sfMode==="partial"?c.partial:c.global;
  const row=(a,b2)=>'<tr><td>'+esc(a)+'</td><td class="r">'+b2+'</td></tr>';
  const T=R.T;
  let det={};try{if(window.MH11)det=window.MH11.blocks();}catch(e){}
  const sec=(k,h2)=>det[k]?'<h2>'+t(h2)+'</h2>'+det[k]:'';
  const dt=new Date().toLocaleDateString();
  return '<!doctype html><html><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>'
  +'@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:12px/1.45 Arial,Helvetica,sans-serif;color:#0D1830;margin:0;padding:14px}'
  +'.hd{background:#0A1B40;color:#fff;padding:16px 18px;border-radius:8px;border-bottom:4px solid #E8B65C}.hd h1{margin:0;font-size:20px}.hd p{margin:4px 0 0;color:#C9D4EE;font-size:11px}'
  +'h2{font-size:13px;margin:16px 0 6px;color:#1B58C9;border-bottom:1px solid #D5DCEB;padding-bottom:3px;break-after:avoid}table{width:100%;border-collapse:collapse}td,th{padding:4px 6px;border-bottom:1px solid #E6EAF3;text-align:left;font-size:11px}.r{text-align:right;font-weight:600}tr.cur td{background:#EEF3FF}'
  +'.kv,.k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.kv div,.k div{border:1px solid #D5DCEB;border-radius:6px;padding:8px}.kv b,.k b{display:block;font-size:14px}.kv span,.k span{font-size:10px;color:#5B6785}'
  +'.note{margin:6px 0;padding:6px 8px;border-left:3px solid #9AA8C7;background:#F4F6FB;font-size:11px}.note.warn{border-color:#E8B65C}.note.bad{border-color:#D14343}'
  +'.dr{display:grid;grid-template-columns:1fr 1fr;gap:10px}.dr svg{border:1px solid #D5DCEB;border-radius:6px}.f{margin-top:18px;font-size:10px;color:#5B6785;border-top:1px solid #D5DCEB;padding-top:6px}</style></head><body>'
  +'<div class="hd"><h1>'+esc(title)+'</h1><p>'+esc(t("Membrana hisobchisi"))+' · '+esc(au)+' · '+esc(dt)+'</p></div>'
  +'<h2>'+t("Asosiy ko'rsatkichlar")+'</h2><div class="k">'
  +'<div><b>'+fmt(R.gross)+' m²</b><span>'+t("Membrana")+'</span></div><div><b>'+fmt(g.plan)+' m²</b><span>'+t("Reja maydoni")+'</span></div><div><b>'+fmt1(g.maxY,1)+' m</b><span>'+t("Balandlik")+'</span></div>'
  +'<div><b>'+fmt1(m.nmax,1)+' kN/m</b><span>'+t("Maks. kuchlanish")+'</span></div><div><b>'+fmt(m.eta*100)+'%</b><span>'+t("Kuchlanish ishlatilishi")+'</span></div><div><b>'+fmt(g.sup.length)+'</b><span>'+t("Tayanch soni")+'</span></div></div>'
  +'<h2>'+t("Chizmalar")+'</h2><div class="dr"><div>'+svg1+'</div><div>'+svg2+'</div></div>'
  +'<h2>'+t("Material va yuklar")+'</h2><table>'
  +row(t("Material"),esc(T.name))+row(t("Mato uzilish mustahkamligi"),fmt1(T.uts,0)+" kN/m")+row(t("Oldindan tarang p₀"),fmt1(T.p0,1)+" kN/m")
  +row(t("Samarali egrilik radiusi"),fmt1(c.Reff,1)+" m")+row(t("Tezlik bosimi q_p"),fmt1(c.q,2)+" kN/m²")+row(t("Qor yuki"),fmt1(c.Sn,2)+" kN/m²")+'</table>'
  +sec('comb',"Yuk kombinatsiyalari")+(det.combNote||'')
  +sec('seam',"Chok tekshiruvi")+sec('clamp',"Qisqich (clamp)")
  +sec('react',"Tayanch reaksiyalari")+sec('tens',"Tarang berish bosqichlari")+sec('pond',"Suv to'planishi")
  +'<h2>'+t("Miqdorlar")+'</h2><table>'
  +row(t("Membrana sof sirti"),fmt(R.net)+" m²")+row(t("Chekka kabel uzunligi"),fmt(g.edge)+" m")+row(t("Po'lat konstruksiya"),fmt1(R.steelKg/1000,1)+" t")+'</table>'
  +'<div class="f">'+t("Bu taxminiy konsept hisob. Yakuniy o'lcham va kuchlanish muhandis hisobi hamda ta'minotchi ma'lumotlari bilan tasdiqlanishi shart.")+'</div></body></html>';
}
function reportText(){
  const S=MH.S,R=MH.R,m=S.sfMode==="partial"?R.chk.partial:R.chk.global,b=S.bim||{};
  return (b.title||"Membrana loyihasi")+"\n"+S.shape+" "+S.L+"x"+S.W+" m, "+S.mtype+"\nMembrana: "+fmt(R.gross)+" m2\nMaks. kuchlanish: "+fmt1(m.nmax,1)+" kN/m\nKuchlanish: "+fmt(m.eta*100)+"%\n(Membrana hisobchisi)";
}
function renderReport(){
  if(!MH.R)return;const b=MH.S.bim||(MH.S.bim={title:"",author:"",no:"A-101"});
  const a=$("#rp-title"),c=$("#rp-author");if(document.activeElement!==a)a.value=b.title||"";if(document.activeElement!==c)c.value=b.author||"";
  $("#rp-prev").srcdoc=reportHTML();
}
M8.reg("report",renderReport);
["title","author"].forEach(k=>$("#rp-"+k).addEventListener("input",e=>{(MH.S.bim||(MH.S.bim={title:"",author:"",no:"A-101"}))[k]=e.target.value;MH.save();clearTimeout(renderReport.tm);renderReport.tm=setTimeout(()=>{$("#rp-prev").srcdoc=reportHTML();},400);}));
$("#rp-pdf").addEventListener("click",()=>{
  const n=$("#rp-note"),h=reportHTML();n.hidden=false;
  try{if(window.AndroidApp&&window.AndroidApp.printHtml){window.AndroidApp.printHtml((MH.S.bim&&MH.S.bim.title)||"Hisobot",h);n.textContent=t("Chop etish oynasida «PDF sifatida saqlash» ni tanlang.");return;}}catch(e){}
  try{const f=$("#rp-prev");f.contentWindow.focus();f.contentWindow.print();n.textContent=t("Chop etish oynasida «PDF sifatida saqlash» ni tanlang.");}catch(e){MH.exportFile("hisobot.html","text/html",h,"#rp-note");}
});
$("#rp-share").addEventListener("click",()=>share("Hisobot",reportText(),"#rp-note"));
function share(title,text,sel){
  const n=$(sel);n.hidden=false;
  try{if(window.AndroidApp&&window.AndroidApp.shareText){window.AndroidApp.shareText(title,text);n.textContent="";n.hidden=true;return;}}catch(e){}
  try{if(navigator.share){navigator.share({title:title,text:text});return;}}catch(e){}
  try{navigator.clipboard.writeText(text).then(()=>{n.textContent=t("Matn nusxalandi.");},()=>{n.textContent=text;});}catch(e){n.textContent=text;}
}

/* ---------- SAQLASH, KOD VA QR ---------- */
function isObj(o){return o&&typeof o==="object"&&!Array.isArray(o);}
function diff(a,b){
  if(isObj(a)&&isObj(b)){const o={};let any=false;Object.keys(b).forEach(k=>{const d=diff(a[k],b[k]);if(d!==undefined){o[k]=d;any=true;}});return any?o:undefined;}
  return JSON.stringify(a)===JSON.stringify(b)?undefined:b;
}
function merge(a,d){
  if(isObj(a)&&isObj(d)){const o=Object.assign({},a);Object.keys(d).forEach(k=>{o[k]=merge(a[k],d[k]);});return o;}
  return d;
}
const b64=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const unb64=s=>decodeURIComponent(escape(atob(s.replace(/-/g,"+").replace(/_/g,"/"))));
function makeCode(){const d=diff(MH.DEF(),MH.S)||{};return "MH1:"+b64(JSON.stringify(d));}
function readCode(txt){
  const m=String(txt).trim().match(/MH1:[A-Za-z0-9_-]+/);if(!m)throw new Error("kod");
  const d=JSON.parse(unb64(m[0].slice(4)));return merge(MH.DEF(),d);
}
let lastCode="";
function renderSave(){
  if(!MH.R)return;const code=makeCode();
  if(code===lastCode)return;lastCode=code;
  $("#sv-code").value=code;
  const q=$("#sv-qr");q.innerHTML="";
  try{if(code.length>2300)throw 0;const qr=window.qrcode(0,"L");qr.addData(code);qr.make();q.innerHTML=qr.createSvgTag(4,2);}
  catch(e){q.textContent=t("Kod QR uchun juda uzun. Kodni nusxalab yuboring.");}
}
M8.reg("save",renderSave);
$("#sv-share").addEventListener("click",()=>share("Membrana loyihasi",(MH.S.bim&&MH.S.bim.title?MH.S.bim.title+"\n":"")+$("#sv-code").value,"#sv-note"));
$("#sv-copy").addEventListener("click",()=>{const n=$("#sv-note");n.hidden=false;try{navigator.clipboard.writeText($("#sv-code").value).then(()=>{n.textContent=t("Kod nusxalandi.");},()=>{$("#sv-code").select();n.textContent=t("Kodni belgilab nusxalang.");});}catch(e){$("#sv-code").select();n.textContent=t("Kodni belgilab nusxalang.");}});
$("#sv-paste").addEventListener("click",()=>{try{navigator.clipboard.readText().then(x=>{$("#sv-in").value=x;});}catch(e){}});
$("#sv-open").addEventListener("click",()=>{const n=$("#sv-note2");n.hidden=false;
  try{const o=readCode($("#sv-in").value);MH.applyState(o);n.textContent=t("Loyiha ochildi.");lastCode="";}catch(e){n.textContent=t("Kod noto'g'ri. Qaytadan nusxalab ko'ring.");}});

/* ---------- SOZLAMALAR ---------- */
const CN={USD:"$ Dollar",JPY:"¥ Iyena",SAR:"﷼ Riyal",UZS:"So'm",EUR:"€ Yevro"};
function renderSet(){
  const th=$("#set-theme");th.innerHTML=[["auto","Avtomatik"],["light","Yorug'"],["dark","Qorong'i"]].map(a=>'<button type="button" data-t="'+a[0]+'" aria-pressed="'+(M8.st.theme===a[0])+'">'+esc(a[1])+'</button>').join("");
}
M8.reg("set",renderSet);
$("#set-theme").addEventListener("click",e=>{const b=e.target.closest("button");if(b){M8.st.theme=b.dataset.t;M8.saveSt();M8.applyTheme();renderSet();}});

/* tayyor namunalar */
M8.PRE={
  sa_tree:{shape:"umb",region:"sa",mtype:"PTFE",L:28,W:28,Hb:5,Hr:3.5,months:6,V:28,sk:0},
  sa_sidra:{shape:"tree",region:"sa",mtype:"PTFE",L:34,W:34,Hb:7,Hr:12,months:14,V:28,sk:0},
  sa_stad:{shape:"stad",region:"sa",mtype:"PTFE",L:200,W:160,Hb:24,Hr:15,ri:0.6,months:20,V:28,sk:0},
  jp_arch:{shape:"arch",region:"jp",mtype:"PTFE",L:60,W:36,Hb:9,Hr:8,months:12,V:35,sk:0.6},
  uz_hypar:{shape:"hypar",region:"uz",mtype:"PVC",L:30,W:22,Hb:4.5,Hr:6.5,months:7,V:25,sk:0.5}
};
$("#presets2").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const p=M8.PRE[b.dataset.p2];if(!p)return;
  const S=MH.S;Object.assign(S,p);if(p._free){S.free=JSON.parse(JSON.stringify(p._free));delete S._free;}S.v8=null;MH.syncFields();MH.refresh("preset");MH.show("proj");});
M8.init();
})();

