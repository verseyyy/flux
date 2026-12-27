// ---- Google Sheet connection (Apps Script web app; see FLUX_Sync_Code.gs)
// Accounts and history count as present only if there is something in them, so an empty copy never replaces a full one
const hasBase=b=>!!(b&&((b.accounts||[]).length||(b.ACT||[]).length||(b.tx||[]).length));
const SKEYS=()=>KEYS.filter(k=>k!=="flux_theme");
async function sx(action,extra){if(!sync.url||!sync.token)throw new Error("Add the link and secret first.");
 let r;try{r=await fetch(sync.url,{method:"POST",body:JSON.stringify(Object.assign({token:sync.token,action},extra||{})),redirect:"follow"})}catch(e){throw new Error("Could not reach the sheet. Check your internet connection and the link.")}
 let j;try{j=await r.json()}catch(e){throw new Error("The link did not answer like the FLUX script. Check the deployment is set to Anyone.")}
 if(!j.ok)throw new Error(j.error==="unauthorized"?"The secret does not match the script.":j.error||"Failed");return j}
function setSync(o){Object.assign(sync,o);try{localStorage.setItem("flux_sync",JSON.stringify(sync))}catch(e){}}
// Where the last background update stands; shown at the top of every page
let stat={s:"",t:""},busy=0,asked="",lastRun=0;
const clock=()=>new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});
function showStat(){const b=$("#stat");if(!b)return;b.className="stat "+stat.s;b.textContent=statText();const p=$(stat.s==="ok"?"#sb":"#st");if(p)p.appendChild(b)}
function setStat(s){stat={s,t:clock()};showStat()}
const isNewer=u=>!!u&&(!sync.last||u>sync.last);
// Returns 1 when the sheet has everything this device has
async function pushNow(silent,force){try{
 if(!silent)toast("Saving to your sheet","load");
 if(!force){const s=await sx("ping");if(isNewer(s.updated)){
  if(silent){conflict(s.updated);return 0}
  hideMsg();askConflict();return 0}}
 const mark=edits,st={app:"flux",t:new Date().toISOString()};SKEYS().forEach(k=>{st[k]=ld(k,null)});st.flux_base=Object.assign({},DATA,{accounts:DATA.a0||DATA.accounts,a0:undefined});if(!hasBase(st.flux_base))st.flux_base=null;
 const j=await sx("push",{state:st});setSync({last:j.updated,at:Date.now()});syncErr="";if(edits===mark)setDirty(0);setStat("ok");
 if(!silent){render();toast("Saved to your Google Sheet")}else if(cur==="settings")softRender();return 1
 }catch(e){syncErr=e.message;if(!silent)toast(e.message,"down");setStat(navigator.onLine===false?"off":"err");return 0}}
function reloadAll(){DATA=ld("flux_base",null)||SEED;extra=ld("flux_tx",[]);del=ld("flux_del",[]);xa=ld("flux_assets",[]);adel=ld("flux_actdel",[]);px=ld("flux_px",{});R=fx().rate;wl=ld("flux_wl",[]);bud=ld("flux_bud",{limit:0,cats:{}});fut=ld("flux_fut",[]);wish=ld("flux_wish",[]);snaps=ld("flux_snap",[]);accx=ld("flux_acc",{add:[],ov:{}});prof=ld("flux_prof",{name:"",rem:1});ccats=ld("flux_cats",[]);sec=ld("flux_sec",{});ccats.forEach(c=>{if(!CATS.includes(c))CATS.push(c)});applyAcc()}
// The copy in the sheet, checked before anything on this device is replaced
async function readSheet(){const j=await sx("pull"),st=j.state||{};if(st.app!=="flux")throw new Error("The sheet has no Flux data yet. Press Save to sheet now on the device that has your data.");
 if(!hasBase(st.flux_base)){if(!hasBase(DATA))throw new Error("The copy in your sheet has no accounts or history. Press Save to sheet now on the device that has your data.");delete st.flux_base}
 return{st,updated:j.updated}}
function applySheet(c){SKEYS().forEach(k=>{if(k in c.st){try{if(c.st[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(c.st[k]))}catch(e){}}});reloadAll();setDirty(0);setSync({last:c.updated});syncErr=""}
async function pullNow(){try{toast("Loading from your sheet","load");const c=await readSheet();hideMsg();
  confirmDoPlain("Replace this device with the sheet?","This replaces what is on this device with the copy in your Google Sheet from "+esc((c.updated||"").slice(0,16).replace("T"," "))+" (UTC). Anything newer here that was not saved to the sheet is lost.","Replace",()=>{clearTimeout(tp);applySheet(c);closeM();render();setStat("ok");toast("Loaded from your Google Sheet")})}catch(e){toast(e.message,"down")}}
// Both this device and the sheet changed: only the user can say which one is right
function conflict(u){setStat("ask");if(asked===u)return;asked=u;toast("Your sheet has a newer copy. This device also has changes that are not in the sheet, so choose which one to keep.","calm",{stay:1,act:["Choose",askConflict]})}
function askConflict(){modal("Which copy do you want to keep?",'<p class="mu">Your Google Sheet was saved from another device, and this device has changes the sheet does not have. The copy you do not keep is replaced.</p><div class="stack"><button type="button" class="btn p" id="kS">Use the copy in the sheet</button><button type="button" class="btn" id="kD">Keep what is on this device</button><button type="button" class="btn cx">Decide later</button></div>');
 $("#kS").onclick=async()=>{closeM();toast("Loading from your sheet","load");try{const c=await readSheet();clearTimeout(tp);applySheet(c);render();setStat("ok");toast("Loaded from your Google Sheet")}catch(e){toast(e.message,"down")}};
 $("#kD").onclick=()=>{closeM();pushNow(0,1)};$("#f .cx").onclick=closeM;$("#f .stack .cx").onclick=closeM}
// Wait until no popup is open, so data never changes under a form that is being filled.
// Adding a new expense or income is safe and does not wait.
const idle=()=>new Promise(r=>{const d=$("#dlg"),f=()=>{if(!d.open||d.dataset.safe)r();else d.addEventListener("close",()=>setTimeout(f,50),{once:true})};f()});
// Runs when Flux opens and when it comes back to the screen: newest data first, then prices
async function refresh(byHand){if(!sync.url||!sync.token||busy)return;busy=1;lastRun=Date.now();setStat("load");
 try{const j=await sx("ping"),empty=!hasBase(DATA)&&!extra.length&&!xa.length;let ask=0;
  if(isNewer(j.updated)){
   if(dirty===0||empty){const c=await readSheet();await idle();if(dirty===0||empty&&!extra.length&&!xa.length){applySheet(c);softRender()}else ask=j.updated}
   else ask=j.updated}
  else if(dirty!==0&&sync.auto)await pushNow(1);
  let priceErr="";try{await loadPrices()}catch(e){priceErr=e.message}
  if(ask){if(byHand)asked="";conflict(ask)}else{setStat(priceErr?"err":"ok");softRender();if(byHand)priceErr?toast("Prices were not updated. "+priceErr,"down"):toast("Everything is up to date")}
 }catch(e){setStat(navigator.onLine===false||/reach/.test(e.message)?"off":"err");if(byHand)toast(e.message,"down")}
 finally{busy=0}}
function confirmDoPlain(t,m,l,fn){modal(t,`<p class="mu">${m}</p>${ac(`<button class="btn p" id="dy" type="button">${l}</button>`)}`);$("#dy").onclick=fn}
// Prices are saved on this device without counting as a change, so refreshing them never causes a conflict
async function loadPrices(){const j=await sx("prices");let n=0;await idle();
 [[calc().hold,j.stocks],[crypto(),j.crypto]].forEach(([L,P])=>L.forEach(x=>{if(P&&P[x.t]>0){px[x.t]={p:P[x.t],d:TODAY(),s:1};n++}}));
 const usd=j.crypto&&j.crypto.USDILS;if(usd>1&&usd<10){px.USDILS={p:+usd.toFixed(4),d:TODAY(),s:1};R=fx().rate;n++}
 if(n)try{localStorage.setItem("flux_px",JSON.stringify(px))}catch(e){}return n}
async function pricesNow(){toast("Getting prices","load");try{const n=await loadPrices();render();n?toast(n+" prices updated from your sheet"):toast("No matching prices found in the sheet","calm")}catch(e){toast(e.message,"down")}}
function readSyncFields(){const u=($("#su").value||"").trim(),t=($("#sk").value||"").trim();if(u&&!/^https:\/\/script\.google\.com\//.test(u)){toast("Check the link. It should start with https://script.google.com/","down");return false}setSync({url:u,token:t,auto:$("#sa").checked?1:0});return true}
