/* v12.0: Montaj detal chizmalari (design engineer uchun).
   Hisob natijalaridan (v11) 5 ta parametrik detal chiziladi: qisqich kesimi, qisqich rejasi,
   burchak plastinasi (kabel), ustun poydevori, payvand chok.
   Chiqish: SVG (ko'rish) va DXF (Rhino, AutoCAD, BricsCAD). Birlik: mm, 1:1.
   Konsept daraja: o'lchamlar tavsiya, yakuniy detalni muhandis tasdiqlaydi. */
(function(){
"use strict";
const MH=window.MH,M11=window.MH11;
if(!MH||!M11||!M11.calc)return;
const $=MH.$,fmt=MH.fmt;
const up=(v,s)=>Math.ceil(v/s-1e-9)*s;
const FUB=800,GM2=1.25;
const ANCH=[["M16",157],["M20",245],["M24",353],["M30",561],["M36",817]];

/* ---------- chizma primitivlari ---------- */
function Dr(th){
  const P=[];
  const o={P:P,th:th};
  o.L=(l,x1,y1,x2,y2)=>P.push({t:"L",l:l,a:[x1,y1,x2,y2]});
  o.C=(l,x,y,r)=>P.push({t:"C",l:l,a:[x,y,r]});
  o.T=(l,x,y,s,h)=>P.push({t:"T",l:l,a:[x,y,h||th,s]});
  o.R=(l,x1,y1,x2,y2)=>{o.L(l,x1,y1,x2,y1);o.L(l,x2,y1,x2,y2);o.L(l,x2,y2,x1,y2);o.L(l,x1,y2,x1,y1);};
  o.hd=(x1,x2,y,off,s)=>{const yy=y+off,k=th*0.5;
    o.L("DIMS",x1,y,x1,yy+Math.sign(off||1)*k);o.L("DIMS",x2,y,x2,yy+Math.sign(off||1)*k);
    o.L("DIMS",x1,yy,x2,yy);o.L("DIMS",x1-k*0.6,yy-k*0.6,x1+k*0.6,yy+k*0.6);o.L("DIMS",x2-k*0.6,yy-k*0.6,x2+k*0.6,yy+k*0.6);
    o.T("DIMS",(x1+x2)/2-s.length*th*0.28,yy+th*0.4,s);};
  o.vd=(y1,y2,x,off,s)=>{const xx=x+off,k=th*0.5;
    o.L("DIMS",x,y1,xx+Math.sign(off||1)*k,y1);o.L("DIMS",x,y2,xx+Math.sign(off||1)*k,y2);
    o.L("DIMS",xx,y1,xx,y2);o.L("DIMS",xx-k*0.6,y1-k*0.6,xx+k*0.6,y1+k*0.6);o.L("DIMS",xx-k*0.6,y2-k*0.6,xx+k*0.6,y2+k*0.6);
    o.T("DIMS",xx+th*0.5,(y1+y2)/2-th*0.3,s);};
  return o;
}
function bbox(P){
  let x0=1e18,y0=1e18,x1=-1e18,y1=-1e18;
  const add=(x,y)=>{if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;};
  P.forEach(p=>{
    if(p.t==="L"){add(p.a[0],p.a[1]);add(p.a[2],p.a[3]);}
    else if(p.t==="C"){add(p.a[0]-p.a[2],p.a[1]-p.a[2]);add(p.a[0]+p.a[2],p.a[1]+p.a[2]);}
    else{add(p.a[0],p.a[1]);add(p.a[0]+p.a[3].length*p.a[2]*0.6,p.a[1]+p.a[2]);}
  });
  return {x0:x0,y0:y0,x1:x1,y1:y1,w:x1-x0,h:y1-y0};
}
const COL={OUTLINE:"currentColor",MEMBRANE:"#2E7DAF",BOLT:"#C0392B",DIMS:"#B8860B",TEXT:"currentColor",HATCH:"#8A8F98",CENTER:"#2A9D8F"};
const ACI={OUTLINE:7,MEMBRANE:5,BOLT:1,DIMS:2,TEXT:3,HATCH:8,CENTER:4};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function svgOf(P,px){
  const b=bbox(P),m=Math.max(b.w,b.h)*0.06,W=b.w+2*m,H=b.h+2*m,out=[];
  P.forEach(p=>{
    const c=COL[p.l]||"currentColor";
    if(p.t==="L")out.push('<line x1="'+(p.a[0]-b.x0+m).toFixed(1)+'" y1="'+(b.y1-p.a[1]+m).toFixed(1)+'" x2="'+(p.a[2]-b.x0+m).toFixed(1)+'" y2="'+(b.y1-p.a[3]+m).toFixed(1)+'" stroke="'+c+'" stroke-width="'+(p.l==="OUTLINE"||p.l==="MEMBRANE"?1.4:0.8)+'" vector-effect="non-scaling-stroke"'+(p.l==="CENTER"?' stroke-dasharray="6 3"':'')+'/>');
    else if(p.t==="C")out.push('<circle cx="'+(p.a[0]-b.x0+m).toFixed(1)+'" cy="'+(b.y1-p.a[1]+m).toFixed(1)+'" r="'+p.a[2].toFixed(1)+'" fill="none" stroke="'+c+'" stroke-width="1.2" vector-effect="non-scaling-stroke"/>');
    else out.push('<text x="'+(p.a[0]-b.x0+m).toFixed(1)+'" y="'+(b.y1-p.a[1]+m).toFixed(1)+'" font-size="'+Math.max(p.a[2],b.w/48).toFixed(1)+'" fill="'+c+'" font-family="sans-serif">'+esc(p.a[3])+'</text>');
  });
  return '<svg viewBox="0 0 '+W.toFixed(0)+' '+H.toFixed(0)+'" width="100%" style="max-height:'+(px||300)+'px;color:var(--ink,#14222E)" xmlns="http://www.w3.org/2000/svg">'+out.join("")+'</svg>';
}
function dxfOf(list){
  const f=n=>(Math.round(n*1000)/1000).toFixed(3),A=s=>String(s).replace(/[^\x20-\x7E]/g,"?"),L=[];
  let ox=0;
  list.forEach(d=>{
    const b=bbox(d.P),dx=ox-b.x0,dy=-b.y0;
    d.P.forEach(p=>{
      if(p.t==="L")L.push("0","LINE","8",p.l,"10",f(p.a[0]+dx),"20",f(p.a[1]+dy),"30","0.0","11",f(p.a[2]+dx),"21",f(p.a[3]+dy),"31","0.0");
      else if(p.t==="C")L.push("0","CIRCLE","8",p.l,"10",f(p.a[0]+dx),"20",f(p.a[1]+dy),"30","0.0","40",f(p.a[2]));
      else L.push("0","TEXT","8",p.l,"10",f(p.a[0]+dx),"20",f(p.a[1]+dy),"30","0.0","40",f(Math.max(p.a[2],b.w/48)),"1",A(p.a[3]));
    });
    L.push("0","TEXT","8","TEXT","10",f(ox),"20",f(b.h+d.th*3),"30","0.0","40",f(d.th*1.8),"1",A(d.title));
    ox+=b.w+Math.max(600,b.w*0.2);
  });
  const lay=Object.keys(ACI);
  const T0=["0","SECTION","2","HEADER","9","$ACADVER","1","AC1009","9","$INSUNITS","70","4","0","ENDSEC","0","SECTION","2","TABLES","0","TABLE","2","LTYPE","70","1","0","LTYPE","2","CONTINUOUS","70","0","3","Solid line","72","65","73","0","40","0.0","0","ENDTAB","0","TABLE","2","LAYER","70",String(lay.length)];
  lay.forEach(l=>T0.push("0","LAYER","2",l,"70","0","62",String(ACI[l]),"6","CONTINUOUS"));
  T0.push("0","ENDTAB","0","ENDSEC","0","SECTION","2","ENTITIES");
  return T0.concat(L,["0","ENDSEC","0","EOF"]).join("\n")+"\n";
}

/* ---------- parametrlar (hisobdan) ---------- */
function params(){
  const r=M11.calc(),d=r.d;
  const dB=parseInt(String(d.bolt).replace(/\D/g,""),10)||12;
  const tpl=dB>=20?12:(dB>=16?10:8);                       /* qisqich plastinasi qalinligi */
  const bp=up(6*dB,10);                                    /* plastina eni */
  const s=r.clamp.sRec>0?r.clamp.sRec:150;                 /* bolt oralig'i */
  const e1=2*dB;
  const Tc=Math.max(1,r.react.Tc),dc=Math.max(6,r.react.dc);
  let dp=Math.max(16,up(Math.sqrt(Tc*1000*GM2/(2*0.6*500*Math.PI/4)),2)); /* pin: ikki kesimli kesish, fup=500 */
  const dh=dp+2;
  const tc=Math.max(10,up(Tc*1000*GM2/(1.5*470*dp),2));    /* plastina: ezilish */
  const R=Math.max(40,up(1.5*dh,5));
  const D=Math.min(1000,Math.max(60,r.A.ms.D||168.3)),B=up(D+240,50);
  const nb=4,Ffl=r.react.Fup/nb;
  let an=ANCH[ANCH.length-1];
  for(let i=0;i<ANCH.length;i++){const Ft=0.9*FUB*ANCH[i][1]/GM2/1000;if(Ft>=Ffl){an=ANCH[i];break;}}
  const dan=parseInt(an[0].slice(1),10);
  const Vc=Math.max(0.5,r.react.Vc);
  const a=Math.max(1000,up(Math.cbrt(Vc)*1000,100)),h=Math.max(800,up(Vc/((a/1000)*(a/1000))*1000,100));
  const w=Math.min(200,up(50*Math.max(1,r.seam.eta),10));
  return {r:r,dB:dB,tpl:tpl,bp:bp,s:s,e1:e1,Tc:Tc,dc:dc,dp:dp,dh:dh,tc:tc,R:R,D:D,B:B,an:an[0],dan:dan,nb:nb,Fan:Ffl,Vc:Vc,a:a,h:h,w:w};
}

/* ---------- detallar ---------- */
function dClampSection(p){
  const o=Dr(10),d=p.dB,bp=p.bp,tp=p.tpl,tb=12,hw=bp/2+30,y0=0,ym=tb+1;
  o.R("OUTLINE",-hw,y0,hw,tb);                                 /* tayanch plastina */
  o.R("OUTLINE",-bp/2,tb+2,bp/2,tb+2+tp);                      /* qisqich plastinasi */
  o.L("MEMBRANE",-bp/2-70,ym,bp/2-12,ym);o.L("MEMBRANE",-bp/2-70,ym+2,bp/2-12,ym+2);
  o.C("MEMBRANE",bp/2-12,ym+1,5);                              /* keder */
  o.L("BOLT",-d/2,-0.8*d-4,-d/2,tb+2+tp+0.65*d);o.L("BOLT",d/2,-0.8*d-4,d/2,tb+2+tp+0.65*d);
  o.R("BOLT",-0.8*d,tb+2+tp,0.8*d,tb+2+tp+0.65*d);             /* kallak */
  o.R("BOLT",-0.85*d,-0.8*d,0.85*d,0);                         /* gayka */
  o.L("CENTER",0,-0.8*d-14,0,tb+2+tp+0.65*d+14);
  o.hd(-bp/2,bp/2,tb+2+tp+0.65*d+4,16,"b = "+bp);
  o.vd(tb+2,tb+2+tp,hw+0,24,"t = "+tp);
  o.vd(0,tb,-hw,-24,"12");
  o.T("TEXT",-bp/2-70,tb+2+tp+30,"EDGE CLAMP - SECTION  M"+d+" (8.8)");
  o.T("TEXT",-bp/2-70,-0.8*d-30,"Membrane + keder (D8) held between plates; base plate t=12");
  return {P:o.P,th:o.th,title:"D1 EDGE CLAMP SECTION",cap:"Chekka qisqich kesimi: bolt M"+d+" (8.8), plastina "+bp+"×"+tp+" mm, tayanch plastina t=12 mm.",pr:"1:1, mm"};
}
function dClampPlan(p){
  const o=Dr(10),d=p.dB,bp=p.bp,sr=p.s,s=Math.min(sr,300),e=p.e1,Ltot=2*s+2*e,y=0;
  o.R("OUTLINE",0,-bp/2,Ltot,bp/2);
  [0,1,2].forEach(i=>{o.C("BOLT",e+i*s,y,d/2+1);o.L("CENTER",e+i*s-d,y,e+i*s+d,y);o.L("CENTER",e+i*s,y-d,e+i*s,y+d);});
  o.L("MEMBRANE",-60,bp/2+25,Ltot+60,bp/2+25);
  o.T("MEMBRANE",0,bp/2+32,"membrane edge / keder line");
  o.hd(e,e+s,-bp/2,-26,"s = "+sr+(sr>s?" (not to scale)":""));o.hd(e+s,e+2*s,-bp/2,-26,"s = "+sr);o.hd(0,e,-bp/2,-26,"e = "+e);
  o.vd(-bp/2,bp/2,Ltot,24,"b = "+bp);
  o.T("TEXT",0,-bp/2-62,"EDGE CLAMP - PLAN  hole D"+(d+2)+", s = F_t,Rd * mu / n, n = "+fmt(p.r.nU)+" kN/m");
  return {P:o.P,th:o.th,title:"D2 EDGE CLAMP PLAN",cap:"Qisqich rejasi: bolt oralig'i s = "+s+" mm, chetdan e = "+e+" mm (hisobdan, v11).",pr:"1:1, mm"};
}
function dCorner(p){
  const o=Dr(14),R=p.R,L=220+R,dh=p.dh,hr=9;
  o.C("OUTLINE",0,0,R);o.C("OUTLINE",0,0,dh/2);o.C("BOLT",0,0,p.dp/2);
  o.L("OUTLINE",0,R,L,R);o.L("OUTLINE",0,-R,L,-R);o.L("OUTLINE",L,-R,L,R);
  [L-45,L-110].forEach(x=>[-R/2,R/2].forEach(y=>{o.C("BOLT",x,y,hr);o.L("CENTER",x-hr*1.4,y,x+hr*1.4,y);o.L("CENTER",x,y-hr*1.4,x,y+hr*1.4);}));
  o.L("CENTER",-R-280,0,L+20,0);
  const cx=-R-280;
  o.L("MEMBRANE",cx,p.dc/2,-p.dp/2-4,p.dc/2);o.L("MEMBRANE",cx,-p.dc/2,-p.dp/2-4,-p.dc/2);
  o.T("MEMBRANE",cx,p.dc/2+14,"edge cable D"+p.dc+" mm  (T = "+fmt(p.Tc)+" kN)");
  o.vd(-R,R,L,26,"W = "+(2*R));
  o.hd(L-110,L-45,-R,-30,"65");
  o.T("DIMS",-R-8,R+16,"pin D"+p.dp+" / hole D"+dh);
  o.T("TEXT",cx,-R-70,"CORNER PLATE  t = "+p.tc+" mm,  pin D"+p.dp+" (2 shear planes), 4 x M16 bolts");
  return {P:o.P,th:o.th,title:"D3 CORNER PLATE",cap:"Burchak plastinasi: kabel kuchi "+fmt(p.Tc)+" kN, pin Ø"+p.dp+", plastina t="+p.tc+" mm (ezilish bo'yicha), kabel Ø"+p.dc+" mm.",pr:"1:1, mm"};
}
function dMastBase(p){
  const o=Dr(46),a=p.a,h=p.h,B=p.B,D=p.D,tp=20,dan=p.dan,emb=Math.min(h-150,40*dan);
  o.R("OUTLINE",-a/2,-h,a/2,0);                                  /* poydevor */
  o.R("OUTLINE",-B/2,0,B/2,tp);                                  /* taglik plastina */
  o.L("OUTLINE",-D/2,tp,-D/2,tp+560);o.L("OUTLINE",D/2,tp,D/2,tp+560);
  o.L("OUTLINE",-D/2-30,tp+560,D/2+30,tp+560);
  [-1,1].forEach(sg=>{
    const x=sg*(B/2-60);
    o.L("BOLT",x-dan/2,tp+40,x-dan/2,-emb);o.L("BOLT",x+dan/2,tp+40,x+dan/2,-emb);o.L("BOLT",x-dan/2,-emb,x+dan/2,-emb);
    o.R("BOLT",x-dan,tp,x+dan,tp+dan*0.8);
    o.L("OUTLINE",sg*D/2,tp,sg*(D/2+110),tp);o.L("OUTLINE",sg*(D/2+110),tp,sg*D/2,tp+200); /* qovurg'a */
  });
  o.L("CENTER",0,-h-80,0,tp+640);
  o.hd(-a/2,a/2,-h,-110,"a = "+a);o.vd(-h,0,a/2,130,"h = "+h);
  o.hd(-B/2,B/2,tp+560,150,"B = "+B+"   (mast D"+fmt(D)+")");
  o.vd(-emb,0,-B/2+60,-380,"L = "+emb);
  o.T("TEXT",-a/2,tp+720,"MAST BASE  "+p.nb+" x "+p.an+" (8.8)  F/bolt = "+fmt(p.Fan)+" kN");
  o.T("TEXT",-a/2,-h-300,"Foundation V = "+p.Vc.toFixed(1)+" m3 (uplift), plate t = "+tp);
  return {P:o.P,th:o.th,title:"D4 MAST BASE AND FOUNDATION",cap:"Ustun poydevori: "+p.nb+"× "+p.an+" ankyor, blok "+a+"×"+a+"×"+h+" mm, taglik plastina "+B+"×"+tp+" mm.",pr:"1:10 tavsiya, mm"};
}
function dSeam(p){
  const o=Dr(8),w=p.w,L=260,t=2;
  o.R("MEMBRANE",-L,0,w,t);o.R("MEMBRANE",0,t,w+L,2*t);
  for(let x=0;x<=w;x+=Math.max(10,w/10)){o.L("HATCH",x,0,x+t*2,2*t);}
  o.hd(0,w,2*t,26,"seam width w = "+w);
  o.L("CENTER",w/2,-14,w/2,2*t+14);
  o.T("TEXT",-L,-28,"WELDED SEAM (overlap)  eta = "+fmt(p.r.seam.eta*100)+"%  allow = "+p.r.seam.allow.toFixed(1)+" kN/m");
  o.T("TEXT",-L,-46,"Thickness exaggerated; weld by hot air / HF per supplier procedure");
  return {P:o.P,th:o.th,title:"D5 WELDED SEAM",cap:"Payvand chok: ustma-ust kenglik w = "+w+" mm"+(p.r.seam.eta>1?" (chok yetmaydi: kengaytirish yoki yuqoriroq koeffitsient kerak)":"")+".",pr:"1:1 (qalinlik kattalashtirilgan)"};
}
function all(){const p=params();return [dClampSection(p),dClampPlan(p),dCorner(p),dMastBase(p),dSeam(p)];}

/* ---------- interfeys ---------- */
function build(){
  const host=$("#det-host");if(!host)return;
  let box=$("#d-dwg-wrap");
  if(!box){
    box=document.createElement("details");box.className="mod";box.id="d-dwg-wrap";box.open=true;
    host.appendChild(box);
  }
  let list;
  try{list=all();}catch(e){console.error(e);return;}
  window.__d12=list;
  box.innerHTML='<summary>Montaj detal chizmalari</summary>'+
   '<p class="hint">Hisob natijalaridan avtomatik chizilgan detallar: qisqich, burchak plastinasi, ustun poydevori va chok. DXF faylni Rhino, AutoCAD yoki BricsCAD ochadi (birlik: mm, qatlamlarga ajratilgan).</p>'+
   list.map(d=>'<div class="card" style="margin:8px 0;padding:8px"><b>'+esc(d.title)+'</b>'+svgOf(d.P,260)+'<div class="hint">'+esc(d.cap)+' · <span>'+esc(d.pr)+'</span></div></div>').join("")+
   '<div class="vrow"><button type="button" class="plain" id="d12-dxf">Rhino / AutoCAD uchun (DXF)</button><button type="button" class="plain" id="d12-svg">Hammasi (SVG)</button></div>'+
   '<div class="note" id="d12-note" hidden></div>'+
   '<p class="hint">Konsept detal: plastina qalinligi, pin va ankyor o\'lchamlari tavsiya. Yakuniy chizmani muhandis tasdiqlaydi.</p>';
  $("#d12-dxf").addEventListener("click",()=>MH.exportFile("details-"+MH.S.shape+".dxf","application/dxf",dxfOf(all()),"#d12-note"));
  $("#d12-svg").addEventListener("click",()=>{
    const l=all(),parts=l.map(d=>svgOf(d.P,400).replace('width="100%" style="max-height:400px;color:var(--ink,#14222E)"','width="800"').replace("<svg ",'<svg style="color:#14222E" '));
    MH.exportFile("details-"+MH.S.shape+".svg","image/svg+xml",'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="'+(l.length*520)+'">'+parts.map((s,i)=>'<g transform="translate(0,'+(i*520)+')">'+s.replace("<svg ",'<svg height="500" ')+'</g>').join("")+'</svg>',"#d12-note");
  });
}

const old=M11.render;
M11.render=function(){old();build();};
/* natijalar o'zgarganda (kiritish maydonlari) chizmalarni yangilash */
document.addEventListener("input",e=>{
  if(e.target&&/^d-(se|bolt|mu|s1|s2|ms)$/.test(e.target.id||""))setTimeout(build,0);
});
if(MH.cur==="det")M11.render();
})();
