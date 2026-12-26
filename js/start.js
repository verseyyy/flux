// ---- Start
try{buildNav();render(1)}catch(x){dbg("Flux could not start: "+x.message)}
refresh();
// iPhone keeps the app open in the background, so also refresh when it comes back after 3 minutes
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")return;if(CUR!==thisMonth()){CUR=thisMonth();softRender()}if(Date.now()-lastRun>180000)refresh()});
addEventListener("online",()=>{if(stat.s==="off")refresh()});
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
