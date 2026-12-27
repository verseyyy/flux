const VERSION="1.1.1";
const SEED={fx:{rate:3.3259,date:"2026-12-02"},ROUND:0,rates:{},accounts:[],tx:[],ACT:[],PRICE:{},PDATE:"",crypto:[],cryptoDepositsILS:[],CBUY:[]};
let DATA=(()=>{try{return JSON.parse(localStorage.getItem("flux_base"))}catch(e){return null}})()||SEED;
// ---- Per-device storage (nothing here is written to the workbook yet)
const ld=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
let sync=ld("flux_sync",{url:"",token:"",auto:0,last:""}),tp=0,syncErr="";
// dirty: 1 = this device has changes the sheet does not have, 0 = same as the sheet, null = not known yet (first run of 1.1)
let dirty=ld("flux_dirty",null),edits=0;
const setDirty=v=>{dirty=v;try{localStorage.setItem("flux_dirty",JSON.stringify(v))}catch(e){}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}if(SKEYS().includes(k)){edits++;setDirty(1)}if(k!=="flux_sync"&&sync&&sync.auto&&sync.url){clearTimeout(tp);tp=setTimeout(()=>{pushNow(1)},4000)}};
let extra=ld("flux_tx",[]),del=ld("flux_del",[]),xa=ld("flux_assets",[]),adel=ld("flux_actdel",[]),px=ld("flux_px",{}),wl=ld("flux_wl",[]),bud=ld("flux_bud",{limit:0,cats:{}}),fut=ld("flux_fut",[]),wish=ld("flux_wish",[]),snaps=ld("flux_snap",[]),theme=ld("flux_theme","light"),accx=ld("flux_acc",{add:[],ov:{}}),prof=ld("flux_prof",{name:"",rem:1}),ccats=ld("flux_cats",[]),sec=ld("flux_sec",{}),fcat="all",facc="all",fsort="new",fmin="",fmax="",per="m",ccy="USD",wtot=0,wf="all",ai={},inv="overview",wsort="prio",filter="all",q="";
const applyTheme=()=>{const r=document.documentElement;theme==="system"?r.removeAttribute("data-theme"):r.setAttribute("data-theme",theme);const m=document.querySelector("meta[name=theme-color]");if(m)m.content=getComputedStyle(r).getPropertyValue("--bg").trim()};applyTheme();
const all=()=>DATA.tx.concat(extra).filter(t=>!del.includes(t.id));
const $=s=>document.querySelector(s),sum=a=>a.reduce((x,y)=>x+y,0);
// The dollar rate: the live one from the sheet (kept with the prices as USDILS), or the last typed one if that is newer
const fx=()=>{const l=px.USDILS;return l&&l.p>0&&l.d>=DATA.fx.date?{rate:l.p,date:l.d}:DATA.fx};
let R=fx().rate;
const us=(n,d=2)=>ccy==="ILS"&&cur==="investments"?il(n*R,d):usRaw(n,d);
const il=(n,d=2)=>"₪"+Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
// The big number of a page: small sign, heavy digits, gray decimals
const money=n=>{const p=il(Math.abs(n)).slice(1).split(".");return `<span class="mon" style="--n:${p[0].length+3}">${n<0?"−":""}<i>₪</i>${p[0]}<em>.${p[1]}</em></span>`};
const usRaw=(n,d=2)=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d});
const sg=(n,f)=>(n<0?"−":"+")+f(Math.abs(n)),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const chip=(n,f,p)=>`<span class="chip${n<0?" n":""}">${sg(n,f)}${p==null||!isFinite(p)?"":" ("+sg(p,x=>x.toFixed(1)+"%")+")"}</span>`;
const S=n=>`<span class="${n<0?"neg":"pos"}">${sg(n,us)}</span>`;
const ini=c=>c.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase(),TODAY=()=>new Date().toISOString().slice(0,10),thisMonth=()=>TODAY().slice(0,7);
let CUR=thisMonth();
const CATS=["Food","Eating out","Transport","Personal care","Subscriptions","Shopping"],INC=["Salary","Other income"];
ccats.forEach(c=>{if(!CATS.includes(c))CATS.push(c)});
const LB={W:"Withdrawal",D:"Deposit",B:"Buy",S:"Sell",V:"Dividend",T:"Tax"};
const LOGO='<svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><path d="M4 12c0-5 4-8 9-8h13c-1 3-3 5-7 5H12c-3 0-5 1-6 3z" fill="currentColor"/><path d="M3 26c0-6 4-10 10-10h9c-1 3-3 5-7 5h-3c-3 0-5 2-7 5z" fill="currentColor"/></svg>';
const IC={budget:"M4 20v-7h5v7zM9.5 20V8h5v12zM15 20V4h5v16z",home:"M3 11l9-8 9 8v10H3z",accounts:"M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h3",activity:"M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",investments:"M4 20V10M10 20V4M16 20v-8M22 20H2"};
const ico=k=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
const COL=["#8CC7EE","#B792DC","#FFD25E","#6DBE97","#F2937A","#F0A8C4","#6F42A6","#A7A2B0"];
function donut(items,f,label){const tot=sum(items.map(i=>i.v));if(!(tot>0))return"";let off=0;const C=2*Math.PI*40;
 const seg=items.map((k,n)=>{const l=k.v/tot*C,s=`<circle r="40" cx="50" cy="50" fill="none" stroke="${k.c||COL[n%8]}" stroke-width="16" stroke-dasharray="${l} ${C-l}" stroke-dashoffset="${-off}" transform="rotate(-90 50 50)"><title>${esc(k.l)}: ${f(k.v)}</title></circle>`;off+=l;return s}).join("");
 return `<div style="display:flex;gap:16px;align-items:center"><svg viewBox="0 0 100 100" width="130" height="130" role="img" aria-label="${label}">${seg}</svg><div>${items.map((k,n)=>`<div class="leg"><span class="dot" style="background:${k.c||COL[n%8]}"></span>${esc(k.l)} ${Math.round(k.v/tot*100)}%</div>`).join("")}</div></div><details><summary>Show as table</summary><div class="wrap"><table><tr><th>Name</th><th>Amount</th><th>Share</th></tr>${items.map(k=>`<tr><td>${esc(k.l)}</td><td>${f(k.v)}</td><td>${(k.v/tot*100).toFixed(1)}%</td></tr>`).join("")}</table></div></details>`}
// ---- Calculations: replayed from the activity list (average-cost method)
function calc(){
 const A=DATA.ACT.map((r,i)=>({id:"R-"+i,d:r[0],c:r[1],t:r[2],q:r[3],p:r[4],a:r[5],f:r[6]||0})).filter(r=>!adel.includes(r.id))
  .concat(xa.filter(x=>x.k==="S").map(x=>({id:x.id,d:x.d,c:x.c,t:x.t,q:x.q,p:x.p,r:x.r,a:x.imp?x.a:x.c==="B"?-x.q*x.p:x.c==="S"?x.q*x.p:x.a,f:x.f||0})));
 A.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
 const pos={},rb={},lp={},sl={},db={};let cash=DATA.ROUND,dep=0,costIL=0,div=0,tax=0,fee=0,proc=0,sc=0;
 for(const r of A){cash+=r.a-r.f;fee+=r.f;
  if(r.c==="D"||r.c==="W"){dep+=r.a;costIL+=r.a*(r.r||DATA.rates[r.d]||R)}
  else if(r.c==="V"){div+=r.a;db[r.t]=(db[r.t]||0)+r.a}else if(r.c==="T")tax+=r.a;
  else{const o=pos[r.t]||(pos[r.t]={q:0,cost:0});lp[r.t]={p:r.p,d:r.d};
   if(r.c==="B"){o.q+=r.q;o.cost-=r.a}
   else{const cc=(o.q>0?o.cost/o.q:0)*r.q;rb[r.t]=(rb[r.t]||0)+r.a-cc;const s=sl[r.t]||(sl[r.t]={proc:0});s.proc+=r.a;proc+=r.a;sc+=cc;o.cost-=cc;o.q-=r.q}}}
 const price=t=>px[t]?{p:px[t].p,s:(px[t].s?"from your sheet, ":"updated by you, ")+px[t].d}:DATA.PRICE[t]?{p:DATA.PRICE[t],s:"broker report, "+DATA.PDATE}:lp[t]?{p:lp[t].p,s:"last trade price, "+lp[t].d}:{p:0,s:"no price"};
 const hold=Object.keys(pos).filter(t=>pos[t].q>1e-6).map(t=>{const o=pos[t],z=price(t),v=o.q*z.p;return{t,v,pr:z.p,ps:z.s,q:o.q,cost:o.cost,avg:o.cost/o.q,pl:v-o.cost,div:db[t]||0,real:rb[t]||0}}).sort((a,b)=>b.v-a.v);
 const closed=Object.keys(sl).map(t=>({t,proc:sl[t].proc,real:rb[t],open:!!(pos[t]&&pos[t].q>1e-6)})).sort((a,b)=>b.real-a.real);
 const stV=sum(hold.map(h=>h.v)),cost=sum(hold.map(h=>h.cost));
 return{A,hold,closed,rb,cash,dep,costIL,div,tax,fee,proc,sc,stV,cost,real:sum(Object.values(rb)),unr:stV-cost};
}
function crypto(){const m={},sp={};DATA.crypto.forEach(c=>sp[c[0]]=c[2]);
 DATA.CBUY.forEach(r=>{const o=m[r[1]]||(m[r[1]]={q:0,cost:0,p:sp[r[1]]||r[3],s:"wallet sheet price, undated"});o.q+=r[2];o.cost+=r[4]});
 xa.filter(x=>x.k==="C").slice().sort((a,b)=>a.d<b.d?-1:1).forEach(x=>{const o=m[x.t]||(m[x.t]={q:0,cost:0,p:x.p,s:"your trade price, "+x.d});
  if(x.c==="B"){o.q+=x.q;o.cost+=x.q*x.p}else{const cc=o.q>0?o.cost/o.q*x.q:0;o.cost-=cc;o.q-=x.q}o.p=x.p;o.s="your trade price, "+x.d});
 Object.keys(m).forEach(t=>{if(px[t]){m[t].p=px[t].p;m[t].s=(px[t].s?"from your sheet, ":"updated by you, ")+px[t].d}});
 return Object.entries(m).filter(e=>e[1].q>1e-9).map(e=>{const o=e[1],v=o.q*o.p;return{t:e[0],q:o.q,pr:o.p,ps:o.s,v,cost:o.cost,avg:o.cost/o.q,pl:v-o.cost}}).sort((a,b)=>b.v-a.v)}
function cryptoActs(){return DATA.CBUY.map(r=>({d:r[0],c:"B",t:r[1],q:r[2],p:r[3],a:r[4]})).concat(xa.filter(x=>x.k==="C").map(x=>({id:x.id,d:x.d,c:x.c,t:x.t,q:x.q,p:x.p,a:x.q*x.p}))).sort((a,b)=>a.d<b.d?1:-1)}
function applyAcc(){if(!DATA.a0)DATA.a0=JSON.parse(JSON.stringify(DATA.accounts));DATA.accounts=DATA.a0.concat(accx.add).map(a=>Object.assign({},a,accx.ov[a.id]||{}))}
applyAcc();
const accBal=a=>a.id==="ACC-004"?calc().cash:a.bal==null?null:a.bal+(a.cur==="ILS"?sum(extra.filter(t=>!del.includes(t.id)).map(t=>t.type==="transfer"?(t.from===a.id?-t.amt:0)+(t.to===a.id?t.amt:0):t.acc!==a.id?0:t.type==="income"?t.amt:t.type==="expense"?-t.amt:0)):0);
const accName=id=>(DATA.accounts.find(a=>a.id===id)||{name:""}).name;
const cashIL=()=>sum(DATA.accounts.map(a=>a.cur==="ILS"&&a.bal!=null&&!a.arch?accBal(a):0));
const netWorth=()=>cashIL()+(calc().stV+calc().cash+sum(crypto().map(x=>x.v)))*R;
const monthTx=()=>all().filter(t=>t.date.slice(0,7)===CUR),exp=()=>monthTx().filter(t=>t.type==="expense"),inc=()=>monthTx().filter(t=>t.type==="income");
