/* v11.0: Detal va montaj (design engineer uchun).
   1) Yuk kombinatsiyalari jadvali (ULS / SLS)
   2) Chok va qisqich (clamp) tekshiruvi
   3) Tayanch reaksiyalari (ustun, poydevor, kabel)
   4) Tarang berish bosqichlari
   5) Suv to'planishi (qiyalik) tekshiruvi
   Hammasi konsept darajasida: modeldagi raqamlardan olinadi, yakuniy qiymatni muhandis hisobi tasdiqlaydi. */
(function(){
"use strict";
const MH=window.MH;
if(!MH||!MH.adv||!MH.incs)return;
const $=MH.$,fmt=MH.fmt,fmt1=MH.fmt1;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

const DEFD={seamEff:0.8,bolt:"M12",mu:0.3,minSlope:10,stage1:30,stage2:60};
/* tortishdagi kesim yuzasi As, mm2 (EN ISO 898-1) */
const BOLT={M10:58,M12:84.3,M16:157,M20:245};
const FUB=800;   /* 8.8 sinf: fub, N/mm2 */
const GM2=1.25;  /* EN 1993-1-8: gamma_M2 */
const GC=24;     /* temir-beton hajmiy og'irligi, kN/m3 */
const GFAV=0.9;  /* qulay doimiy yuk koeffitsienti (EN 1990, EQU) */

function D(){
  const S=MH.S;
  if(!S.det||typeof S.det!=="object")S.det={};
  for(const k in DEFD)if(S.det[k]===undefined)S.det[k]=DEFD[k];
  return S.det;
}

/* ---------------- hisob ---------------- */
function calc(){
  const S=MH.S,R=MH.R,c=R.chk,T=R.T,g=R.g,d=D(),A=MH.adv();
  const p0=T.p0,G=c.G,Wu=c.Wu,Wd=c.Wd,Sn=c.Sn;
  const kp=S.kT*S.kL*S.kA*S.kB*S.kS;
  const RdP=T.uts*kp/S.gM,RdG=T.uts/S.sfGlobal;
  const mk=(id,kind,f,qd,qu,Rd)=>{
    const ii=MH.incs(c.r,qd,qu),nmax=p0+Math.max.apply(null,ii),nmin=p0+Math.min.apply(null,ii);
    return {id:id,kind:kind,f:f,q:Math.max(qd,qu),nmax:nmax,nmin:nmin,Rd:Rd,eta:nmax/Rd};
  };
  const comb=[
    mk("K1","ULS","1.35 G + 1.5 S + 0.9 W↓",1.35*G+1.5*Sn+0.9*Wd,0,RdP),
    mk("K2","ULS","1.35 G + 1.5 W↓ + 0.75 S",1.35*G+1.5*Wd+0.75*Sn,0,RdP),
    mk("K3","ULS","1.5 W↑ − G",0,Math.max(0,1.5*Wu-G),RdP),
    mk("S1","SLS","G + S + 0.6 W↓",G+Sn+0.6*Wd,0,RdG),
    mk("S2","SLS","G + W↓ + 0.5 S",G+Wd+0.5*Sn,0,RdG),
    mk("S3","SLS","W↑ − G",0,Math.max(0,Wu-G),RdG)
  ];
  let gov=comb[0];comb.forEach(x=>{if(x.eta>gov.eta)gov=x;});
  const uls=comb.filter(x=>x.kind==="ULS");
  const nU=Math.max.apply(null,uls.map(x=>x.nmax));
  const nMin=Math.min.apply(null,comb.map(x=>x.nmin));

  /* chok va qisqich */
  const seamAllow=RdP*d.seamEff,seamEta=nU/seamAllow;
  const As=BOLT[d.bolt]||BOLT.M12,Ft=0.9*FUB*As/GM2/1000;
  const sMax=nU>0?Ft*d.mu/nU*1000:Infinity;
  const sRec=isFinite(sMax)?Math.floor(sMax/10)*10:0;
  const nBolt=sRec>0?Math.ceil(g.edge*1000/sRec):0;

  /* reaksiyalar */
  const ms=A.ms,masts=ms.masts,Hh=A.sq.Vw/masts,Mb=Hh*ms.H/2;
  const Fup=ms.trib*Math.max(0,1.5*Wu-G),Vc=Fup/(GFAV*GC);
  const nSup=Math.max(1,g.sup.length),Fedge=p0*g.edge,Fper=Fedge/nSup;

  /* tarang berish */
  const cp=R.pat.c,ct=A.ct;
  const stages=[d.stage1,d.stage2,100].map(pc=>{
    const ro=pc/100;
    return {pc:pc,n:ro*p0,st:ro*cp/100*ct.maxL*1000,jack:ro*p0*ct.sw};
  });

  /* suv to'planishi: uchburchaklarning qiyaligi */
  const P=g.pos,I=g.idx,tris=[];let tot=0;
  for(let i=0;i<I.length;i+=3){
    const a=I[i]*3,b=I[i+1]*3,e=I[i+2]*3;
    const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[e]-P[a],vy=P[e+1]-P[a+1],vz=P[e+2]-P[a+2];
    const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,L=Math.sqrt(nx*nx+ny*ny+nz*nz);
    if(L<1e-9)continue;
    const ar=L/2,sl=Math.acos(Math.min(1,Math.abs(ny)/L))*180/Math.PI;
    tris.push([sl,ar]);tot+=ar;
  }
  tris.sort((x,y)=>x[0]-y[0]);
  let acc=0,p5=0,below=0;
  tris.forEach(t=>{acc+=t[1];if(p5===0&&acc>=0.05*tot)p5=t[0];if(t[0]<d.minSlope)below+=t[1];});
  const pond={p5:p5,share:tot>0?below/tot*100:0,area:below,tot:tot};

  return {d:d,c:c,T:T,g:g,A:A,comb:comb,gov:gov,nU:nU,nMin:nMin,
    seam:{allow:seamAllow,eta:seamEta,RdP:RdP},
    clamp:{bolt:d.bolt,As:As,Ft:Ft,sMax:sMax,sRec:sRec,nBolt:nBolt,edge:g.edge},
    react:{masts:masts,N:ms.N,H:ms.H,Hh:Hh,Mb:Mb,Fup:Fup,Vc:Vc,Fedge:Fedge,Fper:Fper,nSup:nSup,Tc:A.cb.Tc,dc:A.cb.dc},
    tens:{stages:stages,cp:cp,maxL:ct.maxL,sw:ct.sw,M:ct.M},pond:pond};
}

/* ---------------- HTML bloklar ---------------- */
const tbl=(head,rows)=>'<div class="tw"><table class="vt"><tr>'+head.map(h=>'<th>'+esc(h)+'</th>').join("")+'</tr>'+
  rows.map(r=>'<tr'+(r.cls?' class="'+r.cls+'"':'')+'>'+r.c.map((x,i)=>'<td>'+(i===0?'<b>'+x+'</b>':x)+'</td>').join("")+'</tr>').join("")+'</table></div>';
const note=(cls,txt)=>'<div class="note '+cls+'">'+txt+'</div>';
const kvh=items=>'<div class="kv">'+items.map(i=>'<div><b'+(i[2]?' class="'+i[2]+'"':'')+'>'+i[1]+'</b><span>'+esc(i[0])+'</span></div>').join("")+'</div>';

function blocks(){
  const r=calc(),c=r.c,T=r.T;
  const out={};

  /* 1. kombinatsiyalar */
  out.loads=kvh([
    ["Shamol tezligi bosimi q_p",fmt1(c.q,2)+" kN/m²"],
    ["G: o'z og'irligi",fmt1(c.G,2)+" kN/m²"],
    ["S: qor yuki",fmt1(c.Sn,2)+" kN/m²"],
    ["W↓: shamol bosimi",fmt1(c.Wd,2)+" kN/m²"],
    ["W↑: shamol so'rishi",fmt1(c.Wu,2)+" kN/m²"],
    ["Oldindan tarang p₀",fmt1(T.p0,1)+" kN/m"]
  ]);
  out.comb=tbl(["Kombinatsiya","Formula","q, kN/m²","n_max, kN/m","n_min, kN/m","Zaxira η"],
    r.comb.map(x=>({cls:x===r.gov?"cur":"",c:[x.id+" "+x.kind,esc(x.f),fmt1(x.q,2),fmt1(x.nmax,1),fmt1(x.nmin,1)+(x.nmin<=0?" ⚠":""),fmt(x.eta*100)+"%"]})));
  out.combNote=
    note(r.gov.eta>1?"bad":(r.gov.eta>0.8?"warn":""),"Hal qiluvchi kombinatsiya: "+r.gov.id+" ("+esc(r.gov.f)+"), foydalanish "+fmt(r.gov.eta*100)+"%.")+
    (r.nMin<=0?note("bad","Ba'zi kombinatsiyada tarang yo'qoladi (n_min ≤ 0): burishish va shamolda tebranish xavfi. Oldindan tarangni yoki egrilikni oshiring."):"");

  /* 2. chok va qisqich */
  out.seam=kvh([
    ["Hisobiy chekka kuchi (ULS)",fmt1(r.nU,1)+" kN/m"],
    ["Mato ruxsat etilgan kuchi R_d",fmt1(r.seam.RdP,1)+" kN/m"],
    ["Chok ruxsat etilgan kuchi",fmt1(r.seam.allow,1)+" kN/m"],
    ["Chok bo'yicha foydalanish",fmt(r.seam.eta*100)+"%",r.seam.eta>1?"neg":(r.seam.eta>0.8?"warnc":"pos")]
  ])+(r.seam.eta>1?note("bad","Chok mustahkamligi yetmaydi. Kengroq chok, mustahkamroq mato yoki ta'minotchi sinov natijasidagi yuqoriroq chok koeffitsienti kerak."):"");
  out.clamp=kvh([
    ["Bolt "+r.clamp.bolt+" (8.8): tortish qarshiligi F_t,Rd",fmt1(r.clamp.Ft,1)+" kN"],
    ["Bolt oralig'i, hisobiy (maks.)",isFinite(r.clamp.sMax)?fmt(r.clamp.sMax)+" mm":"cheksiz"],
    ["Bolt oralig'i, tavsiya",r.clamp.sRec>0?fmt(r.clamp.sRec)+" mm":"—"],
    ["Chekka bo'ylab bolt soni ("+fmt(r.clamp.edge)+" m)",r.clamp.nBolt>0?fmt(r.clamp.nBolt)+" dona":"—"]
  ])+(r.clamp.sRec>0&&r.clamp.sRec<60?note("warn","Oraliq juda kichik (60 mm dan kam). Kattaroq bolt, ikki qator bolt yoki kengroq qisqich plastinasi kerak."):"")
   +note("","Qisqichda kuch ishqalanish orqali uzatiladi deb olingan: s ≤ F_t,Rd · μ / n. F_t,Rd = 0,9 f_ub A_s / γ_M2 (EN 1993-1-8, γ_M2 = 1,25). Ishqalanish koeffitsienti μ va chok koeffitsienti mato ta'minotchisi sinovidan olinadi.");

  /* 3. reaksiyalar */
  out.react=kvh([
    ["Asosiy ustunlar soni",fmt(r.react.masts)],
    ["Ustun ustidagi vertikal kuch N (ULS)",fmt(r.react.N)+" kN"],
    ["Ustun balandligi",fmt1(r.react.H,1)+" m"],
    ["Gorizontal kuch H (shamol), bitta ustunga",fmt1(r.react.Hh,1)+" kN"],
    ["Ustun poydevoridagi moment",fmt1(r.react.Mb,1)+" kN·m"],
    ["Ko'tarish kuchi (so'rish), bitta ustunga",fmt(r.react.Fup)+" kN"],
    ["Ko'tarishga qarshi beton hajmi",fmt1(r.react.Vc,1)+" m³"],
    ["Oldindan tarang kuchi, chekka bo'ylab",fmt(r.react.Fedge)+" kN"],
    ["Bitta tayanch nuqtasiga",fmt1(r.react.Fper,1)+" kN"],
    ["Chekka kabel kuchi",fmt(r.react.Tc)+" kN (Ø "+fmt(r.react.dc)+" mm)"]
  ])+note("","Bu qiymatlar tayanch konstruksiyasi va poydevorni dastlabki o'lchash uchun. Moment N·H/2 deb olingan. Beton hajmi: V = F_up / (0,9 · 24 kN/m³). Aniq reaksiyalar uchun «Yuklama tahlili» (Elementlar bo'limi) va to'liq FEM ishlating.");

  /* 4. tarang berish */
  out.tens=tbl(["Bosqich","p₀ ulushi","Kuchlanish, kN/m","Cho'zish (eng uzun tasma), mm","Domkrat kuchi (tasma uchiga), kN"],
    r.tens.stages.map((s,i)=>({c:["T"+(i+1),fmt(s.pc)+"%",fmt1(s.n,1),fmt(s.st),fmt1(s.jack,1)]})))+
    note("","Kompensatsiya "+fmt1(r.tens.cp,2)+"%, eng uzun tasma kesimi "+fmt1(r.tens.maxL,1)+" m, tasma eni "+fmt1(r.tens.sw,2)+" m, tasmalar soni "+fmt(r.tens.M)+". Bosqichlar o'rtasida membrana tinchlanishi uchun to'xtang, nuqtalarni simmetrik ketma-ketlikda tortib boring va oxirida kuchlanishni o'lchab tekshiring. Qayta tarang berish muddati ta'minotchi ko'rsatmasiga ko'ra.");

  /* 5. suv to'planishi */
  const pk=r.pond.share>10?"bad":(r.pond.share>2?"warn":"");
  out.pond=kvh([
    ["Eng kichik qiyalik (yuzaning 5% qismi)",fmt1(r.pond.p5,1)+"°"],
    ["Chegara qiyaligi",fmt1(r.d.minSlope,0)+"°"],
    ["Chegaradan yassi yuza",fmt1(r.pond.area,0)+" m² ("+fmt1(r.pond.share,1)+"%)",pk==="bad"?"neg":(pk==="warn"?"warnc":"pos")]
  ])+(pk?note(pk,"Tomning "+fmt1(r.pond.share,1)+"% qismi chegaradan yassi. Bu joylarda suv va qor to'planishi mumkin: ko'tarilishni oshiring yoki drenaj nuqtasini qo'shing."):note("","Yassi joylar kam. Drenaj nuqtalari va tushirish yo'llarini alohida loyihalang."));
  return out;
}

/* ---------------- bo'lim ---------------- */
const ICON=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+n+'"/></svg>';
let built=false;

function skeleton(){
  const d=D();
  const boltOpts=Object.keys(BOLT).map(b=>'<option value="'+b+'"'+(b===d.bolt?" selected":"")+'>'+b+' (8.8)</option>').join("");
  $("#det-host").innerHTML=
   '<details class="mod" open><summary>'+ICON("adv")+'1. Yuk kombinatsiyalari</summary>'+
     '<p class="hint">Chegaraviy holat (ULS) va ishlash holati (SLS) kombinatsiyalari. G: o\'z og\'irligi, S: qor, W↓: shamol bosimi, W↑: shamol so\'rishi. Kuchlanish qatordagi eng katta yuk bo\'yicha, Laplas formulasi bilan.</p>'+
     '<div id="d-loads"></div><div id="d-comb"></div><div id="d-combnote"></div></details>'+
   '<details class="mod" open><summary>'+ICON("cab")+'2. Chok va qisqich (clamp)</summary>'+
     '<p class="hint">Payvand chok va chekka qisqich plastinasi bolt oralig\'ini tekshiradi.</p>'+
     '<div class="grid">'+
     '<div class="fld"><label for="d-se">Chok koeffitsienti (chok / mato mustahkamligi)</label><input type="number" id="d-se" min="0.3" max="1" step="0.05" inputmode="decimal" value="'+d.seamEff+'"></div>'+
     '<div class="fld"><label for="d-bolt">Qisqich bolti</label><select id="d-bolt">'+boltOpts+'</select></div>'+
     '<div class="fld"><label for="d-mu">Ishqalanish koeffitsienti μ</label><input type="number" id="d-mu" min="0.05" max="1" step="0.05" inputmode="decimal" value="'+d.mu+'"></div>'+
     '</div><h3>Chok</h3><div id="d-seam"></div><h3>Qisqich</h3><div id="d-clamp"></div></details>'+
   '<details class="mod" open><summary>'+ICON("eq")+'3. Tayanch reaksiyalari</summary>'+
     '<p class="hint">Ustun, poydevor va kabelga tushadigan kuchlar.</p><div id="d-react"></div></details>'+
   '<details class="mod" open><summary>'+ICON("bi")+'4. Tarang berish bosqichlari</summary>'+
     '<p class="hint">Montajda membrana oldindan tarangga bosqichma-bosqich keltiriladi.</p>'+
     '<div class="grid">'+
     '<div class="fld"><label for="d-s1">1-bosqich, p₀ ulushi, %</label><input type="number" id="d-s1" min="5" max="95" step="5" inputmode="decimal" value="'+d.stage1+'"></div>'+
     '<div class="fld"><label for="d-s2">2-bosqich, p₀ ulushi, %</label><input type="number" id="d-s2" min="10" max="99" step="5" inputmode="decimal" value="'+d.stage2+'"></div>'+
     '</div><div id="d-tens"></div></details>'+
   '<details class="mod" open><summary>'+ICON("cut")+'5. Suv to\'planishi</summary>'+
     '<p class="hint">Membrana yuzasining qiyaligi: yassi joylarda suv va qor to\'planadi.</p>'+
     '<div class="grid"><div class="fld"><label for="d-ms">Eng kichik qiyalik, daraja</label><input type="number" id="d-ms" min="1" max="45" step="1" inputmode="decimal" value="'+d.minSlope+'"></div></div>'+
     '<div id="d-pond"></div></details>';
  const bind=(id,key,min,max)=>{
    const el=$(id);
    el.addEventListener("input",()=>{
      const v=key==="bolt"?el.value:parseFloat(String(el.value).replace(",","."));
      if(key==="bolt"){D()[key]=v;}
      else if(isFinite(v)){D()[key]=Math.min(max,Math.max(min,v));}
      else return;
      MH.save();results();
    });
  };
  bind("#d-se","seamEff",0.3,1);bind("#d-bolt","bolt");bind("#d-mu","mu",0.05,1);
  bind("#d-s1","stage1",5,95);bind("#d-s2","stage2",10,99);bind("#d-ms","minSlope",1,45);
  built=true;
}

function results(){
  if(!MH.R||!$("#d-loads"))return;
  let b;
  try{b=blocks();}catch(e){console.error(e);return;}
  $("#d-loads").innerHTML=b.loads;$("#d-comb").innerHTML=b.comb;$("#d-combnote").innerHTML=b.combNote;
  $("#d-seam").innerHTML=b.seam;$("#d-clamp").innerHTML=b.clamp;
  $("#d-react").innerHTML=b.react;$("#d-tens").innerHTML=b.tens;$("#d-pond").innerHTML=b.pond;
}

function render(){
  if(!$("#det-host"))return;
  skeleton();
  results();
}

window.MH11={render:render,blocks:blocks,calc:calc};
if(MH.cur==="det")render();
})();
