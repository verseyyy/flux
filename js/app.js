// ---- Routing
const PAGES={home,trends,activity,accounts,investments,budget,wishlist,snapshot,more,settings};
let cur="home",ptab="open",mf="";
const go=p=>{cur=p;render(1);try{window.scrollTo(0,0)}catch(e){}};
function dbg(m){try{toast("Something went wrong","down",{d:m+". Send this text to Claude."})}catch(e){}}
function buildNav(){const n=$("#nav");
 n.innerHTML='<span class="pillbg"></span>'+[["home","Home"],["accounts","Accounts"],["add"],["activity","Activity"],["investments","Investments"]].map(x=>x[0]==="add"?'<button type="button" class="add" id="add" aria-label="Add">+</button>':`<button type="button" data-go="${x[0]}">${ico(x[0])}${x[1]}</button>`).join("");
 n.querySelectorAll("button[data-go]").forEach(b=>b.onclick=()=>{try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}if(b.dataset.go==="activity")mf="";go(b.dataset.go)});
 $("#add").onclick=()=>{try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}openAdd()};
 const p=n.querySelector(".pillbg");p.style.transition="none";updNav(cur);void p.offsetWidth;p.style.transition="";addEventListener("resize",()=>updNav(cur))}
function updNav(pg){const n=$("#nav");if(!n)return;n.querySelectorAll("button[data-go]").forEach(b=>{if(b.dataset.go===pg)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 const a=n.querySelector("[aria-current=page]"),p=n.querySelector(".pillbg");if(!p)return;if(a){p.style.opacity=1;p.style.width=a.offsetWidth+"px";p.style.transform="translateX("+a.offsetLeft+"px)"}else p.style.opacity=0}
function render(anim){
 const pg=PAGES[cur]?cur:"home";
 const was=anim===1?[]:[...document.querySelectorAll("#app details")].map(d=>d.open);
 $("#app").innerHTML=PAGES[pg]();
 if(was.length){const D=document.querySelectorAll("#app details");if(D.length===was.length)D.forEach((d,n)=>d.open=was[n])}
 if(anim===1){const a=$("#app");a.classList.remove("pg");void a.offsetWidth;a.classList.add("pg")}
 updNav(pg);

 document.querySelectorAll("#app button").forEach(b=>{b.onclick=function(){try{onClick(this)}catch(x){dbg(x&&x.message||"Unknown error")}}});
 if(anim===1&&!matchMedia("(prefers-reduced-motion:reduce)").matches)document.querySelectorAll("[data-n]").forEach(el=>{const n=+el.dataset.n,t0=performance.now(),f=t=>{const k=Math.min(1,(t-t0)/750);el.textContent=il(n*(1-Math.pow(1-k,3)),0);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)});
 const s=$("#q");if(s)s.oninput=e=>{q=e.target.value;const pos=e.target.selectionStart;render();const n=$("#q");n.focus();n.setSelectionRange(pos,pos)};
 const w=$("#ws");if(w)w.onchange=e=>{wsort=e.target.value;render()};
 const rf=$("#rf");if(rf)rf.onchange=restoreFile;
 document.querySelectorAll("[data-flt]").forEach(el=>el.onchange=()=>{const k=el.dataset.flt,v=el.value;if(k==="cat")fcat=v;else if(k==="acc")facc=v;else if(k==="sort")fsort=v;else if(k==="min")fmin=v;else fmax=v;render()});
}
// Refresh after a background update. Never touches a page while something is being typed on it.
function softRender(){const f=document.activeElement;if(cur==="settings"||(f&&f.closest&&f.closest("#app")&&/^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName))){showStat();return}render()}
function onClick(el){
 const g=(s)=>el.closest(s),H=(s,f)=>{const b=g(s);if(b){f(b);return 1}};
 if(H("[data-edit]",b=>editTx(b.dataset.edit)))return;
 if(H("[data-stat]",()=>stat.s==="ask"?askConflict():refresh(true)))return;
 if(H("[data-flow]",b=>flowSheet(b.dataset.flow)))return;
 if(H("[data-futs]",b=>futSheet(b.dataset.futs)))return;
 if(H("[data-wsheet]",b=>wishSheet(b.dataset.wsheet)))return;
 if(H("[data-accadd]",()=>accForm()))return;
 if(H("[data-sync]",b=>{const a=b.dataset.sync;if(!readSyncFields())return;if(a==="test"){toast("Checking the connection","load");sx("ping").then(j=>{render();if(j.updated&&!sync.last)return pullNow();toast("Connected to your sheet")}).catch(e=>toast(e.message,"down"))}else if(a==="push")pushNow();else if(a==="pull")pullNow();else pricesNow()}))return;
 if(H("[data-ccy]",b=>{ccy=b.dataset.ccy;render()}))return;
 if(H("[data-per]",b=>{per=b.dataset.per;render()}))return;
 if(H("[data-fclr]",()=>{fcat="all";facc="all";fsort="new";fmin="";fmax="";render()}))return;
 if(H("[data-trf]",()=>trForm()))return;
 if(H("[data-fpost]",b=>postForm(b.dataset.fpost)))return;
 if(H("[data-fcan]",b=>{const f=fut.find(x=>x.id===b.dataset.fcan);if(f){f.st="cancelled";sv("flux_fut",fut);render();toast("Cancelled","calm")}}))return;
 if(H("[data-wfil]",b=>{wf=b.dataset.wfil;render()}))return;
 if(H("[data-cadd]",()=>{const v=($("#nc").value||"").trim();if(v&&!CATS.includes(v)){ccats.push(v);CATS.push(v);sv("flux_cats",ccats);render()}}))return;
 if(H("[data-crm]",b=>{ccats=ccats.filter(c=>c!==b.dataset.crm);const i=CATS.indexOf(b.dataset.crm);if(i>5)CATS.splice(i,1);sv("flux_cats",ccats);render()}))return;
 if(H("[data-psave]",()=>{prof.name=($("#pn").value||"").trim();prof.rem=$("#pr").checked?1:0;sv("flux_prof",prof);render();toast("Saved")}))return;
 if(H("[data-import]",b=>openImport(b.dataset.import)))return;
 if(H("[data-acc]",b=>accForm(b.dataset.acc)))return;
 if(H("[data-del],[data-rm]",b=>askDel(b.dataset.del||b.dataset.rm)))return;
 if(H("[data-ai]",b=>ask(b.dataset.ai)))return;
 if(H("[data-asset]",b=>openAsset({k:b.dataset.asset})))return;
 if(H("[data-hold]",b=>holdModal(b.dataset.hold)))return;
 if(H("[data-wl]",b=>wlForm(b.dataset.wl)))return;
 if(H("[data-buy]",b=>{const w=wl.find(x=>x.id===b.dataset.buy);openAsset({k:"S",t:w.t,p:w.p})}))return;
 if(H("[data-bud]",budForm))return;
 if(H("[data-budrm]",()=>confirmDo("Remove budget?","Your monthly limit and category budgets will be cleared. Your expenses stay as they are.","Remove",()=>{bud={limit:0,cats:{}};sv("flux_bud",bud)})))return;
 if(H("[data-q]",b=>quick(b.dataset.q)))return;
 if(H("[data-month]",b=>monthSheet(b.dataset.month)))return;
 if(H("[data-mfclear]",()=>{mf="";render()}))return;
 if(H("[data-fut]",futForm))return;
 if(H("[data-pay]",b=>payModal(b.dataset.pay)))return;
 if(H("[data-futrm]",b=>confirmDo("Remove expected expense?","It will be removed from this device.","Remove",()=>{fut=fut.filter(f=>f.id!==b.dataset.futrm);sv("flux_fut",fut)})))return;
 if(H("[data-wish]",b=>wishForm()))return;
 if(H("[data-wbuy]",b=>wbuyModal(b.dataset.wbuy)))return;
 if(H("[data-wrm]",b=>confirmDo("Remove wishlist item?","It will be removed from this device.","Remove",()=>{wish=wish.filter(w=>w.id!==b.dataset.wrm);sv("flux_wish",wish)})))return;
 if(H("[data-snap]",snapForm))return;
 if(H("[data-snaprm]",b=>confirmDo("Remove snapshot?","This permanent record will be removed from this device.","Remove",()=>{snaps=snaps.filter(s=>s.id!==b.dataset.snaprm);sv("flux_snap",snaps)})))return;
 if(H("[data-backup]",doBackup))return;
 if(H("[data-csv]",doCsv))return;
 if(H("[data-restorefile]",()=>$("#rf").click()))return;
 if(H("button[data-theme]",b=>{theme=b.dataset.theme;sv("flux_theme",theme);applyTheme();render()}))return;
 if(H("[data-reset]",()=>confirmDo("Reset everything added in the app?","This removes added transactions, trades, watchlist, budget, wishlist, snapshots and price updates from this device. The workbook is not touched.","Reset",()=>{["flux_tx","flux_del","flux_assets","flux_px","flux_wl","flux_bud","flux_fut","flux_wish","flux_snap","flux_actdel","flux_acc","flux_prof","flux_cats","flux_sec"].forEach(k=>{try{localStorage.removeItem(k)}catch(x){}});setDirty(0);clearTimeout(tp);prof={name:"",rem:1};ccats=[];sec={};accx={add:[],ov:{}};applyAcc();extra=[];del=[];xa=[];adel=[];px={};wl=[];bud={limit:0,cats:{}};fut=[];wish=[];snaps=[]})))return;
 if(g("[data-restoreact]")){adel=[];sv("flux_actdel",adel);return fin("Brought back")}
 if(g("[data-restore]")){del=[];sv("flux_del",del);return render()}
 const b=g("[data-go],[data-f],[data-inv],[data-ptab]");if(!b)return;
 if(b.dataset.ptab)ptab=b.dataset.ptab;if(b.dataset.f){filter=b.dataset.f;mf=""}if(b.dataset.inv)inv=b.dataset.inv;
 if(b.dataset.go)go(b.dataset.go);else render(1);
}

addEventListener("error",ev=>dbg(ev.message||"Unknown error"));
