// ---- Claude summary (page capability "sample")
async function ask(lang){
 ai={busy:1};render();
 try{const s=window.claude&&await claude.use("sample");if(!s)throw{code:"na"};
  const c=calc(),cr=crypto(),by={};exp().forEach(t=>by[t.cat]=(by[t.cat]||0)+t.amt);
  const snap={usdIls:{rate:R,date:DATA.fx.date},netWorthILS:Math.round(netWorth()),cashAccountsILS:cashIL(),
   brokerage:{marketValueWithCashUSD:c.stV+c.cash,marketValueWithoutCashUSD:c.stV,freeCashUSD:c.cash,depositedUSD:c.dep,totalGainLossUSD:c.stV+c.cash-c.dep,realizedUSD:c.real,unrealizedUSD:c.unr,dividendsUSD:c.div,taxChargedUSD:c.tax,feesUSD:c.fee,costILS:c.costIL,worthNowILS:(c.stV+c.cash)*R,pricesAsOf:DATA.PDATE,holdings:c.hold.map(h=>({t:h.t,valueUSD:+h.v.toFixed(2),gainLossPct:+(h.pl/h.cost*100).toFixed(1)}))},
   crypto:{valueUSD:sum(cr.map(x=>x.v)),depositedILS:sum(DATA.cryptoDepositsILS),note:"coin prices manual and undated"},
   spendingThisMonthILS:{total:sum(exp().map(t=>t.amt)),byCategory:by},budget:bud.limit?{limitILS:bud.limit}:null,watchlist:wl.map(w=>w.t)};
  const r=await s(`You are a concise personal-finance assistant for one person. Write in ${lang}. Using only this JSON, write under 170 words: one line on the overall picture, 3-4 bullets on what stands out (use ₪ and $ as in the data, round sensibly), and one line on what data is missing or stale. No buy/sell advice. Data: ${JSON.stringify(snap)}`);
  ai={t:r.text}}catch(x){ai={e:x&&x.code==="not_granted"?"Permission was declined.":"The Claude summary isn’t available in this view."}}
 render()}
const aiCard=()=>!window.claude?"":`<section class="card" style="padding:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span class="mu" style="display:flex;align-items:center;gap:7px">${orbi(ai.busy?"load":"calm",20)}Claude summary</span><span><button class="btn s" data-ai="English" ${ai.busy?"disabled":""} style="display:inline-flex;align-items:center;gap:6px">${ai.busy?orbi("load",18)+"Thinking…":"Summarize"}</button> <button class="btn s" data-ai="Hebrew" ${ai.busy?"disabled":""}>עברית</button></span></div>${ai.busy?'':ai.t?`<div class="pre sm" dir="auto">${esc(ai.t)}</div>`:ai.e?`<p class="mu">${esc(ai.e)}</p>`:""}</section>`;
const emptyS=t=>`<div class="empty">${orbi("calm",84)}<p class="mu">${t}</p></div>`;
const CAT={"Food":["#8CC7EE","M4 9h16l-2 11H6zM8 9l3-6M16 9l-3-6"],"Eating out":["#B792DC","M7 3v18M4 3v5q0 3 3 3t3-3V3M17 21V3q-4 2-4 10h4"],"Transport":["#FFD25E","M3 17v-5l3-6h12l3 6v5zM3 12h18M6 17v3M18 17v3"],"Personal care":["#F0A8C4","M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"],"Subscriptions":["#C9B8F2","M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"],"Shopping":["#6DBE97","M5 8h14v13H5zM9 8V6q0-3 3-3t3 3v2"],"Salary":["#6DBE97","M12 19V5M5 12l7-7 7 7"],"Other income":["#9ED8BC","M12 5v14M5 12h14"],"Investment deposit":["#D6D2DD","M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"],"_":["#D6D2DD","M12 12h.01"]};
const catCol=c=>(CAT[c]||CAT._)[0];
const catBadge=c=>{const k=CAT[c]||CAT._;return `<div class="cb" style="--c:${k[0]}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${k[1]}"/></svg></div>`};
const catIcon=c=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${(CAT[c]||CAT._)[1]}"/></svg>`;
const badgeFor=(name,cat)=>logoFor(name)||catBadge(cat);
const tick=t=>logoFor(t)||`<div class="badge">${esc(t.slice(0,4))}</div>`;
const months6=()=>{const y=+CUR.slice(0,4),m=+CUR.slice(5,7)-1,a=[];for(let n=5;n>=0;n--){const d=new Date(y,m-n,1),k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");a.push({k,l:d.toLocaleDateString("en-GB",{month:"short"}),cur:k===CUR})}return a};
const monthT=(k,ty)=>sum(all().filter(t=>t.type===ty&&t.date.slice(0,7)===k).map(t=>t.amt));
const SI=n=>`<span class="${n<0?"neg":"pos"}">${sg(n,il)}</span>`;
function sixChart(){const M=months6().map(m=>({...m,i:monthT(m.k,"income"),e:monthT(m.k,"expense")})),mx=Math.max(1,...M.flatMap(m=>[m.i,m.e])),n=M.filter(m=>m.i||m.e).length;
 return `<section class="card"><h2>Last 6 months</h2><div class="leg2"><span><i style="background:var(--inc)"></i>Income</span><span><i style="background:var(--bill)"></i>Expenses</span></div>
 <div class="mc">${M.map(m=>`<button type="button" class="mcol" data-month="${m.k}" aria-label="${m.l}: income ${il(m.i,0)}, expenses ${il(m.e,0)}"><span class="mbars"><i class="b1" style="height:${m.i/mx*100}%;opacity:${m.i?1:.25}"></i><i class="b2" style="height:${m.e/mx*100}%;opacity:${m.e?1:.25}"></i></span><span class="ml${m.cur?" on":""}">${m.l}</span></button>`).join("")}</div>
 <p class="mu" style="margin:8px 0 0">${n<=1?"Older months fill in when you add or import them.":"Tap a month for details."}</p>
 <details><summary>Show as table</summary><div class="wrap"><table><tr><th>Month</th><th>Income</th><th>Expenses</th><th>Net</th></tr>${M.map(m=>`<tr><td>${m.k}</td><td>${il(m.i,0)}</td><td>${il(m.e,0)}</td><td>${SI(m.i-m.e)}</td></tr>`).join("")}</table></div></details></section>`}
function monthSheet(k){const T=all().filter(t=>t.date.slice(0,7)===k),i=monthT(k,"income"),e=monthT(k,"expense"),by={};T.filter(t=>t.type==="expense").forEach(t=>by[t.cat]=(by[t.cat]||0)+t.amt);
 const lab=new Date(k+"-01T00:00").toLocaleDateString("en-GB",{month:"long",year:"numeric"}),cs=Object.entries(by).sort((a,b)=>b[1]-a[1]);
 modal(esc(lab),(k===CUR?'<p class="mu">This month is still in progress.</p>':"")+`<div class="tiles">${tile("Income",il(i,0))}${tile("Expenses",il(e,0))}${tile("Net cash flow",SI(i-e))}${tile("Entries",T.filter(t=>t.type!=="transfer").length)}</div>`+(cs.length?`<h2 style="margin:14px 0 0">Where it went</h2>`+cs.map(c=>`<div class="row">${catBadge(c[0])}<div class="grow t">${esc(c[0])}</div><div class="amt">${il(c[1],0)}</div></div>`).join(""):'<p class="mu" style="margin-top:12px">No records for this month yet.</p>')+ac('<button class="btn p" id="ms" type="button">See transactions</button>'));
 $("#ms").onclick=()=>{closeM();mf=k;filter="all";q="";go("activity")}}
const statText=()=>!sync.url||!sync.token?"":stat.s==="load"?"Updating":stat.s==="off"?"Offline":stat.s==="ask"?"Needs a choice":stat.s==="err"?"Not updated":stat.s==="ok"?"Updated "+stat.t:"";
const MENU='<button class="ib menu" type="button" data-go="more" aria-label="More"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 8.500h16M4 15.500h16"/></svg></button>';
// The status line is quiet at the bottom of Home when all is well, and at the top when something needs attention
const statBtn=top=>(stat.s!=="ok")===top?`<button type="button" class="stat ${stat.s}" id="stat" data-stat="1">${statText()}</button>`:"";
// Title row: back button on pages outside the bottom bar, the menu on the others, and one optional action
const head=(t,act,back)=>`<div class="ph">${back?`<button type="button" class="ib bk" data-go="${back}" aria-label="Back"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>`:""}<h1>${t}</h1>${act||""}${back?"":MENU}</div>`;
const tile=(l,v,s)=>`<div class="tile"><div class="mu">${l}</div><div class="v">${v}</div>${s?`<div class="mu">${s}</div>`:""}</div>`;
const trow=(l,v)=>`<tr><td>${l}</td><td>${v}</td></tr>`;
