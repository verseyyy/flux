// ---- Orbi: a planet with a dry look and a zip sweater
// Moods: "calm", "up" (good news), "down" (problem), "load" (working on it)
const INK="#23231F",OC={head:"#8CC7EE",ring:"#FFFFFF",top:"#6F42A6",collar:"#EADCF7",leg:"#2F2B3D",phone:"#FFD25E"};
const oLine=(d,w=4.2,c=INK)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const oFill=(d,f,w=4)=>`<path d="${d}" fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const oArc=(a,b)=>{let d="";for(let i=0;i<=40;i++){const t=(a+(b-a)*i/40)*2*Math.PI+Math.PI;d+=(i?"L":"M")+(110+84*Math.cos(t)).toFixed(1)+" "+(78-20*Math.sin(t)).toFixed(1)}return d};
const oRing=(a,b)=>`<g transform="rotate(-16 110 78)"><path d="${oArc(a-.012,b+.012)}" stroke="${INK}" stroke-width="16" fill="none"/><path d="${oArc(a-.03,b+.03)}" stroke="${OC.ring}" stroke-width="8.5" fill="none"/></g>`;
const RING_BACK=oRing(.5,1),RING_FRONT=oRing(0,.5);
const LIDS=`<g class="eyes"><path d="M89 48H105Q104 57 97 57Q90 57 89 48ZM120 48H136Q135 57 128 57Q121 57 120 48Z" fill="${INK}"/></g>`;
const FACES={
 calm:oLine("M87 40H104M118 37L135 31")+LIDS+oLine("M106 78Q117 80 126 74"),
 up:oLine("M87 36Q95 30 104 34M118 32Q127 25 136 29")+LIDS+oLine("M100 73Q114 84 128 71"),
 load:oLine("M87 38H104M118 36H135")+`<g class="eyes"><path d="M93 47H109Q108 56 101 56Q94 56 93 47ZM124 47H140Q139 56 132 56Q125 56 124 47Z" fill="${INK}"/></g>`+oLine("M110 77H122"),
 down:oLine("M87 39L103 33M120 33L136 39")+LIDS+oLine("M104 79Q114 72 124 77")};
const oHead=f=>`${RING_BACK}<circle cx="110" cy="66" r="50" fill="${OC.head}" stroke="${INK}" stroke-width="4"/><g class="face">${FACES[f]||FACES.calm}</g>${RING_FRONT}`;
// Head only, for small places
const orbi=(face,size)=>`<svg class="orbi" width="${size}" height="${size}" viewBox="18 -20 184 184" role="img" aria-label="Orbi">${oHead(face)}</svg>`;
const oArm=(d,x)=>oLine(d,27)+oLine(d,19,OC.top)+`<circle cx="${x}" cy="149" r="10" fill="${OC.top}"/>`;
const O_BODY=oFill("M82 214L80 334H102L110 246L118 334H140L138 214Z",OC.leg)+oFill("M80 333Q64 337 63 347H102V333ZM118 333H140Q156 337 157 347H118Z",INK,3)
 +oFill("M86 124Q110 115 134 124Q157 129 160 150L150 230Q110 236 70 230L60 150Q63 129 86 124Z",OC.top)+oLine("M71 219Q110 225 149 219",3)+oFill("M93 108H127L125 128L110 136L95 128Z",OC.top,3.8)+oFill("M104 110H116L110 150Z",OC.collar,3)+oLine("M110 150V160",3.5)
 +oArm("M66 152L53 198L78 228",76)+`<path d="M84.5 238L97 233V252H84.5Z" fill="${OC.leg}"/>`+oLine("M84 239L98 233",4)
 +oArm("M154 152L170 200L146 196",144)+`<g transform="rotate(-10 131 178)"><rect x="121" y="160" width="21" height="36" rx="4" fill="${INK}"/><rect x="124.500" y="164" width="14" height="26" rx="1.500" fill="${OC.phone}"/></g><circle cx="142" cy="190" r="8.500" fill="${OC.head}" stroke="${INK}" stroke-width="3.800"/>`;
const orbiFull=face=>`<svg class="orbif" viewBox="20 8 180 344" role="img" aria-label="Orbi">${O_BODY}<g class="ohd">${oHead(face)}</g></svg>`;

// ---- What Orbi says at the top of Home: one short line about the month so far
function orbiLine(m,fresh){
 if(fresh)return["I need your numbers first.","calm"];
 if(stat.s==="ask")return["You have two versions. Pick one.","down"];
 if(!(m.tot>0))return["Set a budget. I will watch it.","calm"];
 if(m.left<0)return["Over the budget. Slow down.","down"];
 const n=new Date(),gone=n.getDate()/new Date(n.getFullYear(),n.getMonth()+1,0).getDate(),used=(m.e+m.plan)/m.tot;
 return used<gone-.1?["Good pace. Keep it up.","up"]:used<=gone+.1?["Right on track.","calm"]:["A bit fast. Take it easy.","down"]}

// ---- Talking to Orbi: ready questions, answered from the data on this device
let oq="";
const dayName=d=>new Date(d+"T00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long"});
const ASKS={
 left:["Left to spend","How much can I still spend?",()=>{const m=month();return!(m.tot>0)?"Set a budget first, and I will keep count.":m.left<0?`Nothing. You are ${il(-m.left,0)} over this month.`:m.days>1?`${il(m.left,0)} this month. That is ${il(m.left/m.days,0)} a day.`:`${il(m.left,0)}. It is the last day of the month.`}],
 top:["Biggest spending","Where did most of it go?",()=>{const by={},E=exp();E.forEach(t=>by[t.cat]=(by[t.cat]||0)+t.amt);const a=Object.entries(by).sort((x,y)=>y[1]-x[1])[0];return a?`${a[0]}, ${il(a[1],0)}. That is ${Math.round(a[1]/tsum(E)*100)}% of this month.`:"Nowhere yet. You spent nothing this month."}],
 bills:["Next bills","Which bills are coming?",()=>{const L=fut.filter(f=>f.st==="planned").sort((a,b)=>a.due.localeCompare(b.due));return L.length?L.slice(0,2).map(f=>`${f.title}, ${il(f.amt,0)} on ${dayName(f.due)}.`).join(" ")+(L.length>2?` And ${L.length-2} more after that.`:""):"None that I know of. Add them in Budget."}],
 last:["Against last month","Am I doing better than last month?",()=>{const d=new Date().getDate(),p=tsum(all().filter(t=>t.type==="expense"&&t.date.slice(0,7)===mk(1)&&+t.date.slice(8,10)<=d)),e=tsum(exp());return!p?"I have nothing from last month to compare with.":e<=p?`Yes. You spent ${il(e,0)}. By this day last month it was ${il(p,0)}.`:`No. You spent ${il(e,0)}. By this day last month it was ${il(p,0)}.`}]};
function orbiPage(){const a=ASKS[oq];
 return `${head("Orbi","","home")}<div class="talk" aria-live="polite">${a?`<p class="bb me">${a[1]}</p><p class="bb" dir="auto">${esc(a[2]())}</p>`:'<p class="bb">What do you want to know?</p>'}</div>
 <div class="ostage">${orbiFull(a?"calm":"up")}</div><div class="asks">${Object.entries(ASKS).map(x=>`<button type="button" class="btn" data-ask="${x[0]}" aria-pressed="${oq===x[0]}">${x[1][0]}</button>`).join("")}</div>`}
