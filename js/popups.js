// ---- Backup and export
function dl(name,text,type){try{const u=URL.createObjectURL(new Blob([text],{type}));const a=document.createElement("a");a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);toast("Downloaded "+name)}catch(e){toast("The download did not start. Try again in Safari.","down")}}
const KEYS=["flux_tx","flux_del","flux_assets","flux_actdel","flux_px","flux_wl","flux_bud","flux_fut","flux_wish","flux_snap","flux_theme","flux_acc","flux_prof","flux_cats","flux_sec","flux_base"];
function doBackup(){const o={app:"flux",saved:TODAY()};KEYS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null)o[k]=JSON.parse(v)}catch(e){}});dl("flux-backup-"+TODAY()+".json",JSON.stringify(o,null,1),"application/json")}
function doCsv(){const q=v=>'"'+String(v==null?"":v).replace(/"/g,'""')+'"';const rows=[["id","date","type","amount_ILS","category","description","account"]].concat(all().map(t=>[t.id,t.date,t.type,t.amt,t.cat,t.desc,accName(t.acc)]));dl("flux-transactions-"+TODAY()+".csv","\ufeff"+rows.map(r=>r.map(q).join(",")).join("\n"),"text/csv")}
function restoreFile(e){const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const o=JSON.parse(r.result);if(o.app!=="flux")throw 0;KEYS.forEach(k=>{if(k in o)sv(k,o[k])});theme=ld("flux_theme","light");reloadAll();applyTheme();render();toast("Backup restored")}catch(x){toast("That is not a Flux backup. Choose the file named flux-backup, ending in .json.","down")}};r.readAsText(f)}
// ---- Popups: every one has an X
const cancel='<button class="btn cx" type="button">Cancel</button>',ac=b=>`<div class="ac">${cancel}${b}</div>`;
function closeM(){try{if($("#dlg").open)$("#dlg").close()}catch(e){}}
// Orbi's messages. f: "up" success, "down" problem, "calm" information, "load" working on it.
// A long text is split after its first sentence: the first becomes the title, the rest the explanation.
// Problems and choices ("down" or o.stay) take the whole screen and wait; the rest is a small card that leaves by itself.
// o.d: explanation, o.act: [button label, function], o.stay: keep it until it is closed
let tt;
function hideMsg(){const t=$("#toast");clearTimeout(tt);if(!t.classList.contains("on"))return;t.classList.add("out");tt=setTimeout(()=>{t.className="";try{t.hidePopover()}catch(e){}},220)}
function toast(m,f,o){f=f||"up";o=o||{};const t=$("#toast"),dl=$("#dlg");clearTimeout(tt);
 let h=String(m),d=o.d||"";const k=h.search(/[.!?] /);if(!d&&k>0){d=h.slice(k+2);h=h.slice(0,k)}h=h.replace(/\.$/,"");
 try{t.hidePopover()}catch(e){}
 (dl.open?dl:document.body).appendChild(t);
 t.setAttribute("role",f==="down"?"alert":"status");
 const full=f==="down"||o.stay,X='<button type="button" class="x" aria-label="Close">×</button>';t.className="";
 t.innerHTML=full?`${X}<span class="grow bb"><b></b><span class="md"></span></span><span class="ostage">${orbiFull(f)}</span><span class="tb"></span>`:`<span class="mo">${orbi(f,58)}</span><span class="grow"><b></b><span class="md"></span></span>${X}`;
 t.querySelector("b").textContent=h;const e=t.querySelector(".md");if(d)e.textContent=d;else e.remove();
 if(o.act){const a=document.createElement("button");a.type="button";a.className="btn p";a.textContent=o.act[0];a.onclick=()=>{hideMsg();o.act[1]()};t.querySelector(full?".tb":".grow").appendChild(a)}
 if(full){const a=document.createElement("button");a.type="button";a.className="btn"+(o.act?"":" p");a.textContent=o.act?"Later":"Got it";a.onclick=hideMsg;t.querySelector(".tb").appendChild(a)}
 t.querySelector(".x").onclick=hideMsg;
 void t.offsetWidth;t.className="on "+f+(full?" full":"");try{t.showPopover()}catch(e){}
 if(f!=="load"&&!full)tt=setTimeout(hideMsg,Math.max(2800,(h+d).length*60))}
// Problem inside a popup: Orbi says it just above the buttons
function werr(m){let w=$("#f .werr");if(!w){w=document.createElement("div");w.className="werr";w.setAttribute("role","alert");const a=$("#sv")||$("#f .ac");a?a.before(w):$("#f").appendChild(w)}
 w.innerHTML=orbi("down",40)+"<span></span>";w.lastChild.textContent=m;w.style.animation="none";void w.offsetWidth;w.style.animation="";w.scrollIntoView({block:"nearest"})}
function fin(m,f){closeM();try{render()}catch(e){}toast(m||"Saved",f)}
$("#f").addEventListener("input",()=>{const w=$("#f .werr");if(w)w.remove()});
$("#f").onsubmit=e=>e.preventDefault();
$("#dlg").addEventListener("click",e=>{if(e.target===$("#dlg"))closeM()});
