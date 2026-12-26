// ---- Import: CSV or Excel file, reviewed before anything is added
async function unzip(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error("zip");
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const ent={};
 for(let i=0;i<n;i++){const nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);ent[new TextDecoder().decode(u.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),c:dv.getUint32(p+20,true),o:dv.getUint32(p+42,true)};p+=46+nl+el+cl}
 return async name=>{const f=ent[name];if(!f)return null;const l=f.o,st=l+30+dv.getUint16(l+26,true)+dv.getUint16(l+28,true),d=u.subarray(st,st+f.c);if(f.m===0)return new TextDecoder().decode(d);
  const ds=new DecompressionStream("deflate-raw"),w=ds.writable.getWriter();w.write(d);w.close();return new TextDecoder().decode(await new Response(ds.readable).arrayBuffer())}}
async function readXlsx(buf){const get=await unzip(buf),P=x=>new DOMParser().parseFromString(x,"application/xml");
 const wb=P(await get("xl/workbook.xml")),rm={};P(await get("xl/_rels/workbook.xml.rels")).querySelectorAll("Relationship").forEach(r=>rm[r.getAttribute("Id")]=r.getAttribute("Target"));
 const ss=[],sx=await get("xl/sharedStrings.xml");if(sx)P(sx).querySelectorAll("si").forEach(si=>ss.push([...si.querySelectorAll("t")].map(t=>t.textContent).join("")));
 const out=[];for(const sh of wb.querySelectorAll("sheet")){let tg=(rm[sh.getAttribute("r:id")]||"").replace(/^\//,"");if(!tg.startsWith("xl/"))tg="xl/"+tg;const xml=await get(tg);if(!xml)continue;
  const rows=[];P(xml).querySelectorAll("row").forEach(r=>{const row=[];r.querySelectorAll("c").forEach(c=>{const m=(c.getAttribute("r")||"").match(/^([A-Z]+)/);let ci=0;if(m)for(const ch of m[1])ci=ci*26+ch.charCodeAt(0)-64;ci--;
   const t=c.getAttribute("t"),v=c.querySelector("v");let val=null;if(t==="s"&&v)val=ss[+v.textContent];else if(t==="inlineStr")val=c.textContent;else if(v)val=t==="str"?v.textContent:parseFloat(v.textContent);row[ci<0?row.length:ci]=val});rows[(+r.getAttribute("r")||rows.length+1)-1]=row});
  out.push({name:sh.getAttribute("name"),rows:Array.from(rows,r=>r||[])})}return out}
function parseCSV(t){t=t.replace(/^﻿/,"");const head=t.split(/\r?\n/).slice(0,6).join("\n"),d=[",",";","\t"].map(c=>[c,head.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0],rows=[];let r=[],f="",q=0;
 for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=0}else f+=c}else if(c==='"')q=1;else if(c===d){r.push(f);f=""}else if(c==="\n"||c==="\r"){if(c==="\r"&&t[i+1]==="\n")i++;r.push(f);rows.push(r);r=[];f=""}else f+=c}
 if(f!==""||r.length){r.push(f);rows.push(r)}return rows.map(r=>r.map(x=>{const y=x.trim();return y!==""&&/^-?\d+(\.\d+)?$/.test(y)?parseFloat(y):y===""?null:y}))}
async function readFile(f){const buf=await f.arrayBuffer(),u=new Uint8Array(buf);if(u[0]===0x50&&u[1]===0x4B)return readXlsx(buf);
 let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(buf)}catch(e){t=new TextDecoder("windows-1255").decode(buf)}return[{name:"CSV",rows:parseCSV(t)}]}
const SYN={d:["תאריך","date","תאריך ערך","תאריך פעולה","תאריך עסקה"],ty:["סוג פעולה","type","action","פעולה","סוג"],sy:["שם הנייר","symbol","ticker","security","נייר"],q:["כמות","quantity","qty","units"],p:["מחיר ממוצע","מחיר","price","מחיר ביצוע","מחיר ליום הדוח"],a:["סכום הפעולה","סכום","amount","סכום חיוב","סכום עסקה"],f:["עמלה","fee","fees","commission"],ds:["תיאור","description","פרטים","שם בית עסק","בית עסק","memo","details","תיאור הפעולה"],v:["שווי","value","market value"]};
function hdr(rows,need){for(let i=0;i<Math.min(rows.length,40);i++){const r=rows[i]||[],m={};r.forEach((c,j)=>{if(c==null)return;const k=String(c).trim().toLowerCase();for(const f in SYN)if(m[f]==null&&SYN[f].includes(k))m[f]=j});if(need.every(f=>m[f]!=null))return{i,m}}return null}
function pdt(v){if(v==null||v==="")return null;if(typeof v==="number"&&v>20000&&v<80000)return new Date(Date.UTC(1899,11,30)+Math.round(v)*864e5).toISOString().slice(0,10);
 const s=String(v).trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m)return m[1]+"-"+m[2]+"-"+m[3];m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);if(m){let y=+m[3];if(y<100)y+=2000;return y+"-"+String(m[2]).padStart(2,"0")+"-"+String(m[1]).padStart(2,"0")}return null}
function stType(x){x=String(x||"").trim().toLowerCase();if(/קניי|buy|purchase/.test(x))return"B";if(/מכיר|sell|sale/.test(x))return"S";if(/הפקד|deposit/.test(x))return"D";if(/משיכ|withdraw/.test(x))return"W";if(/דיבידנד|dividend/.test(x))return"V";if(/מס|tax/.test(x)&&!/מסחר/.test(x))return"T";return null}
const r2=n=>Math.round(n*100)/100,r4=n=>Math.round(n*1e4)/1e4,skey=(d,c,t,q,a)=>[d,c,t||"",q?r4(q):"",r2(a)].join("|");
function parseStocks(sheets){const news=[],skipped=[],bal={},res={rows:[],skipped,bal,cash:null,rdate:null,found:0};
 for(const sh of sheets){const rows=sh.rows;
  for(const r of rows.slice(0,6))for(const c of r){if(typeof c==="string"){const m=c.match(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/)||c.match(/-\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/);if(m)res.rdate=m[3]+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0")}}
  const h=hdr(rows,["d","ty"]);
  if(h){res.found++;for(const r of rows.slice(h.i+1)){const d=pdt(r[h.m.d]);if(!d)continue;const raw=r[h.m.ty],c=stType(raw),g=k=>h.m[k]==null||r[h.m[k]]==null||r[h.m[k]]===""?null:r[h.m[k]];
   if(!c){skipped.push(d+"  "+String(raw||"").trim()+"  (type not supported)");continue}
   const t=g("sy")?String(g("sy")).trim().toUpperCase():null,q=g("q")!=null?Math.abs(+g("q")):null,pr=g("p")!=null?Math.abs(+g("p")):null;let a=g("a")!=null?+g("a"):null;const f=g("f")!=null?Math.abs(+g("f")):0;
   if(c==="B"||c==="S"){if(!t||!(q>0)||!(pr>0)){skipped.push(d+"  "+String(raw).trim()+" "+(t||"")+"  (missing ticker, quantity or price)");continue}if(a==null||isNaN(a))a=(c==="B"?-1:1)*q*pr;a=c==="B"?-Math.abs(a):Math.abs(a)}
   else{if(a==null||isNaN(a)){skipped.push(d+"  "+String(raw).trim()+"  (no amount)");continue}if(c==="D"||c==="V")a=Math.abs(a);if(c==="W")a=-Math.abs(a);if(c==="V"&&!t){skipped.push(d+"  dividend without a ticker");continue}}
   res.rows.push({d,c,t:c==="B"||c==="S"||c==="V"?t:null,q:c==="B"||c==="S"?q:null,p:c==="B"||c==="S"?pr:null,a,f,label:String(raw).trim()})}}
  else{const b=hdr(rows,["sy","q","p"]);if(b){for(const r of rows.slice(b.i+1)){const n=r[b.m.sy];if(n==null)continue;const nm=String(n).trim();
    if(/מזומן|cash/i.test(nm)){const v=r[b.m.v!=null?b.m.v:b.m.p];if(typeof v==="number")res.cash=v;continue}if(/סה"כ|total/i.test(nm))continue;
    if(typeof r[b.m.q]==="number")bal[nm.toUpperCase()]={q:r[b.m.q],p:typeof r[b.m.p]==="number"?r[b.m.p]:null}}}}}
 return res}
function markDup(rows){const ex={};const add=(d,c,t,q,a)=>{const k=skey(d,c,t,q,a);ex[k]=(ex[k]||0)+1};
 DATA.ACT.forEach(r=>add(r[0],r[1],r[2],r[3],r[5]));xa.filter(x=>x.k==="S").forEach(x=>add(x.d,x.c,x.t,x.q,x.imp?x.a:x.c==="B"?-x.q*x.p:x.c==="S"?x.q*x.p:x.a));
 rows.forEach(r=>{const k=skey(r.d,r.c,r.t,r.q,r.a);if(ex[k]>0){ex[k]--;r.dup=1}else r.dup=0})}
function openImport(mode){
 modal(mode==="S"?"Import stock activity":"Import transactions",'<p class="mu">'+(mode==="S"?"Choose the broker report (Excel or CSV). Nothing is added until you review it and confirm. Rows already in the app are skipped.":"Choose a CSV or Excel file with date, description and amount columns. Negative amounts are expenses, positive amounts are income. Nothing is added until you confirm.")+'</p><input id="impf" type="file" accept=".csv,.xlsx,.txt,text/csv"><div id="impr"></div>');
 $("#impf").onchange=async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;const box=$("#impr");box.innerHTML='<p class="mu">Reading file...</p>';
  try{const sh=await readFile(f);mode==="S"?previewStocks(sh,box):previewTx(sh,box)}catch(x){box.innerHTML='<p class="mu" style="color:var(--neg)">Could not read this file. Use the Excel report or a CSV file.</p>'}}}
function previewStocks(sheets,box){const R0=parseStocks(sheets);
 if(!R0.found){box.innerHTML='<p class="mu" style="color:var(--neg)">No activity table found. The file needs columns for date and action type (for example תאריך and סוג פעולה).</p>';return}
 markDup(R0.rows);const news=R0.rows.filter(r=>!r.dup),dups=R0.rows.length-news.length;
 const toX=r=>({id:uid("A-"),k:"S",c:r.c,t:r.t,q:r.q,p:r.p,a:r.a,f:r.f,d:r.d,r:0,imp:1});
 const keep=xa;xa=xa.concat(news.map(toX));const c2=calc();xa=keep;
 const mis=[];Object.keys(R0.bal).forEach(t=>{const have=(c2.hold.find(h=>h.t===t)||{q:0}).q,want=R0.bal[t].q;if(Math.abs(have-want)>0.0006)mis.push([t,have,want])});
 c2.hold.forEach(h=>{if(Object.keys(R0.bal).length&&!R0.bal[h.t])mis.push([h.t,h.q,0])});
 const cashDiff=R0.cash!=null?c2.cash-R0.cash:null;
 box.innerHTML=`<div class="card" style="margin:12px 0"><b>${news.length} new</b> · ${dups} already in the app · ${R0.skipped.length} skipped</div>
 ${news.length?`<div class="wrap" style="max-height:220px;overflow:auto"><table><tr><th>Date</th><th>Type</th><th>Ticker</th><th>Amount</th></tr>${news.map(r=>`<tr><td>${r.d}</td><td>${LB[r.c]}</td><td>${esc(r.t||"")}${r.q?" "+r4(r.q):""}</td><td>${us(r.a)}</td></tr>`).join("")}</table></div>`:'<p class="mu">Nothing new in this file. The app already has all of its rows.</p>'}
 ${R0.skipped.length?`<details><summary>Skipped (${R0.skipped.length})</summary><p class="mu">${R0.skipped.map(esc).join("<br>")}</p></details>`:""}
 ${Object.keys(R0.bal).length?`<h2 style="margin-top:12px">Check against the report</h2>${mis.length?`<p class="mu">After adding, these holdings differ from the report's balance:</p><div class="wrap"><table><tr><th>Ticker</th><th>App</th><th>Report</th></tr>${mis.map(m=>`<tr><td>${esc(m[0])}</td><td>${r4(m[1])}</td><td>${r4(m[2])}</td></tr>`).join("")}</table></div>`:'<p class="mu">All holdings match the report after adding.</p>'}${cashDiff!=null?`<p class="mu">Free cash after adding: ${us(c2.cash)}. Report: ${us(R0.cash)}${Math.abs(cashDiff)<0.02?". Matches.":". Difference "+us(cashDiff)+"."}</p>`:""}
 <label class="chk"><input type="checkbox" id="impp" checked> Update prices from the report (${R0.rdate||TODAY()})</label>`:""}
 <div class="ac"><button class="btn cx" type="button">Cancel</button><button class="btn p" id="impgo" type="button" ${news.length||Object.keys(R0.bal).length?"":"disabled"}>${news.length?"Add "+news.length+" new rows":"Update prices"}</button></div>`;
 box.querySelectorAll(".cx").forEach(x=>x.onclick=closeM);
 $("#impgo").onclick=()=>{news.forEach(r=>xa.push(toX(r)));sv("flux_assets",xa);const pp=$("#impp");if(pp&&pp.checked){Object.keys(R0.bal).forEach(t=>{if(R0.bal[t].p>0)px[t]={p:R0.bal[t].p,d:R0.rdate||TODAY()}});sv("flux_px",px)}fin(news.length?news.length+" rows added":"Prices updated")}}
function previewTx(sheets,box){let rows=null;for(const sh of sheets){const h=hdr(sh.rows,["d","a"]);if(h){rows=[];sh.rows.slice(h.i+1).forEach(r=>{const d=pdt(r[h.m.d]),a=typeof r[h.m.a]==="number"?r[h.m.a]:parseFloat(String(r[h.m.a]||"").replace(/[₪,\s]/g,""));if(!d||isNaN(a)||a===0)return;const ds=String(r[h.m.ds!=null?h.m.ds:h.m.ty]||"").trim();rows.push({d,a,ds:ds||"Imported"})});break}}
 if(!rows){box.innerHTML='<p class="mu" style="color:var(--neg)">No table found. The file needs a date column and an amount column.</p>';return}
 const ex={};all().forEach(t=>{const k=[t.date,t.type,r2(t.amt)].join("|");ex[k]=(ex[k]||0)+1});
 rows.forEach(r=>{r.type=r.a<0?"expense":"income";r.amt=Math.abs(r.a);const k=[r.d,r.type,r2(r.amt)].join("|");if(ex[k]>0){ex[k]--;r.dup=1}});
 const news=rows.filter(r=>!r.dup),dups=rows.length-news.length;
 const ac2=DATA.accounts.filter(a=>!a.arch&&a.cur==="ILS");
 box.innerHTML=`<div class="card" style="margin:12px 0"><b>${news.length} new</b> · ${dups} look like rows already in the app</div>
 ${sel("imac","Add them to account",ac2.map(a=>[a.id,a.name]),(ac2.find(a=>a.type==="Credit card")||ac2[0]||{}).id)}${sel("imct","Category for expenses",CATS,"Shopping")}
 ${news.length?`<div class="wrap" style="max-height:200px;overflow:auto"><table><tr><th>Date</th><th>Description</th><th>Amount</th></tr>${news.map(r=>`<tr><td>${r.d}</td><td>${esc(r.ds)}</td><td>${r.type==="expense"?"-":"+"}${il(r.amt)}</td></tr>`).join("")}</table></div>`:""}
 <div class="ac"><button class="btn cx" type="button">Cancel</button><button class="btn p" id="impgo" type="button" ${news.length?"":"disabled"}>Add ${news.length} rows</button></div>`;
 box.querySelectorAll(".cx").forEach(x=>x.onclick=closeM);
 $("#impgo").onclick=()=>{news.forEach(r=>extra.push({id:uid("NEW-"),date:r.d,type:r.type,amt:r.amt,cat:r.type==="income"?"Other income":val("imct"),desc:r.ds,acc:val("imac")}));sv("flux_tx",extra);fin(news.length+" rows added")}}
