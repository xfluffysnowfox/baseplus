/* ===================== v69 (his "Build", Dec 28, 2026): the White Room is Chapter 1, "The Mask" =====================
   Ayanokoji wears a mask of 12 pieces, one per manipulation trick. A piece cracks with that trick's points and falls at 100, so his face shows.
   Everything comes from `c1` in mind/psych.json (scripts/ch1.py in the data repo). Without `c1` the old Room is drawn. It celebrates seeing through tricks, never using them. */
const c1D=()=>{const c=(S.mpsy||{}).c1;return c&&Array.isArray(c.tricks)&&c.tricks.length===12?c:null};
/* the pieces in the order the tricks come, in the pixels of panels/vid/q-ayanokoji.webp (960 × 540): the edges go first, his eyes last. k = where its crack runs */
const C1M=[
  {p:'362,130 400,70 424,158 358,176',k:'360,166 378,157 392,165 418,146'},
  {p:'596,300 556,352 486,402 484,304 536,324',k:'486,352 512,346 522,366 545,338 577,325'},
  {p:'566,70 606,130 610,170 540,150',k:'543,139 566,151 583,145 610,163'},
  {p:'374,300 436,326 484,304 486,402 416,354',k:'398,330 424,340 436,362 460,350 485,372'},
  {p:'400,70 480,58 478,128 424,158',k:'425,139 445,127 461,135 479,107'},
  {p:'606,256 596,300 536,324 484,304 520,262',k:'502,283 536,290 552,278 576,292 601,278'},
  {p:'480,58 566,70 540,150 478,128',k:'479,104 500,115 516,106 548,129'},
  {p:'364,258 452,262 484,304 436,326 374,300',k:'369,280 398,276 416,292 440,280 468,283'},
  {p:'478,128 540,150 486,196 424,158',k:'452,143 470,152 484,146 512,174'},
  {p:'486,196 520,262 484,304 452,262',k:'470,228 484,240 480,262 502,283'},
  {p:'358,176 424,158 486,196 452,262 364,258 356,220',k:'371,172 384,186 400,176 M438,211 454,218 470,228'},
  {p:'540,150 610,170 612,220 606,256 520,262 486,196',k:'513,173 524,190 534,186 M580,212 592,206 611,214'}];
const C1E={10:[414,211],11:[556,210]};
function c1Shape(i){const e=C1E[i];return 'M'+C1M[i].p.replace(/ /g,'L')+'Z'+(e?`M${e[0]-24},${e[1]}q24,-30 48,-3q-20,24 -48,3Z`:'')}
const c1Crack=i=>C1M[i].k.split(' M').map(s=>'M'+s.replace(/^M/,'').replace(/ /g,'L')).join('');
/* o: {fall: piece that falls now, hit: piece that cracks now} */
function c1Mask(T,o){o=o||{};const u=o.id||'c1';
  return `<svg class="c1svg" viewBox="0 0 960 540" aria-hidden="true"><defs><radialGradient id="${u}g" gradientUnits="userSpaceOnUse" cx="462" cy="196" r="230"><stop offset="0" stop-color="#fbfbfc"/><stop offset=".42" stop-color="#d3d3d8"/><stop offset=".72" stop-color="#85858c"/><stop offset="1" stop-color="#3a3a40"/></radialGradient>${C1M.map((m,i)=>`<clipPath id="${u}p${i}"><path d="${c1Shape(i)}" clip-rule="evenodd"/></clipPath>`).join('')}</defs>
  ${T.map((t,i)=>{if(t.p>=100&&o.fall!==i)return'';const e=C1E[i],p=Math.max(0,Math.min(100,+t.p||0));
    return `<g class="c1p${o.fall===i?' fall':''}${o.hit===i?' hit':''}${t.lost?' lost':''}" style="--p:${p};--i:${i}"><path class="f" d="${c1Shape(i)}" fill-rule="evenodd" fill="url(#${u}g)"/><path class="d" style="--d:${[.1,.16,.2,.04,0,.24,.1,.06,.02,.09,0,.12][i]}" d="${c1Shape(i)}" fill-rule="evenodd"/><g clip-path="url(#${u}p${i})">${i===1||i===3?'<path class="sm" d="M428,330Q484,366 542,328"/>':''}${i===11?'<path class="sc" d="M558,150L556,190L553,190ZM553,226L558,226L551,262Z"/>':''}<path class="k" pathLength="1" d="${c1Crack(i)}"/></g></g>`}).join('')}<path class="h" d="M352,52L614,52L616,176L604,122L590,160L575,108L561,148L546,102L534,150L520,92L505,80L470,79L444,94L431,152L413,102L399,160L386,110L373,168L364,130L352,176Z"/></svg>`}
const c1Face=()=>pImg('panels/vid/q-ayanokoji.webp','c1img');
function c1Hero(){const T=c1D().tricks,n=T.filter(t=>t.p>=100).length;
  return `<div class="x-hero c1h" role="img" aria-label="Ayanokoji’s mask. ${n} of 12 pieces have fallen."><div class="c1w">${c1Face()}${c1Mask(T)}</div><h2>White Room</h2></div>`}
function c1Lead(){const T=c1D().tricks,n=T.filter(t=>t.p>=100).length,s=T.reduce((a,t)=>a+(+t.p||0),0);
  return `<p class="x-lead"><small>Chapter 1</small>Manipulation mastery</p><p class="c1n"><b>${n}</b> of 12 pieces fallen<span>${s.toLocaleString('en-IN')} of 1,200 points</span></p>`}
/* the day's session: one main button */
function c1Card(nx,ed){const r=nx.r,[a,b]=x13RunT(r),chat=r.kind==='rehearsal';
  return `<article class="x-card c1now"><div class="m"><span>${chat?'In a chat':'A PDF'}, ${esc(qnFmt(r.min))}</span><span>${esc(nx.when)}</span></div><h3>${esc(a)}</h3>${b?`<p class="x-soft">${esc(b)}</p>`:''}${chat&&r.scene?`<p>${esc(r.scene)}</p>`:''}${!chat&&!r.pdf?'<p class="x-soft">Its PDF is still being built.</p>':''}<div class="x-btns">${chat?'<button type="button" class="x-btn" data-c1copy>Copy “rehearsal”</button>':r.pdf?`<button class="x-btn" data-wfopen="${esc(r.pdf)}|${esc(r.t||'White Room')}">Open the PDF</button>`:''}${wrTask(r.id,r.xp,{btn:1,q:1,ed})}</div></article>`}
/* the levels, as wide as their points */
const C1L=[['Know',10,t=>t.know?10:0],['Spot',25,t=>t.spot?25:0],['Hold',25,t=>(t.hold[0]?10:0)+(t.hold[1]?15:0)],['Use',20,t=>t.used?20:0],['Keep',20,t=>(t.keep[0]?12:0)+(t.keep[1]?8:0)]];
const c1Bar=t=>`<span class="c1b" aria-hidden="true">${C1L.map(([n,w,f])=>`<i style="--w:${w};--f:${(f(t)/w*100).toFixed(0)}%"${n==='Spot'&&t.lost?' class="r"':''}></i>`).join('')}</span>`;
const c1Show=new Set();
function c1File(t){const id='c1-'+t.id,op=openDet.has(id),L=(n,s,p,g)=>`<li class="${g>=p?'on':''}"><b>${n}</b><span>${s}</span><em>${g} of ${p}</em></li>`;
  const cover=(k,lab,q)=>c1Show.has(t.id+k)?`<div class="c1c on"><small>${lab}</small><p>${esc(t[k])}</p></div>`:`<button type="button" class="c1c" data-c1show="${esc(t.id+'|'+k)}"><small>${lab}</small><span>${q}</span></button>`;
  const st=t.p>=100?'Mastered':t.lost?'Spot lost, second look coming':t.open?`${t.p} points`:t.d?'Starts '+fmtDM(t.d):'Waiting';
  return `<details class="c1f${t.open?'':' shut'}${t.p>=100?' won':''}${t.lost?' lost':''}" id="${esc(id)}"${op?' open':''}><summary><span class="n">${String(t.n).padStart(2,'0')}</span><span class="t">${esc(t.t)}<small>${esc(st)}</small></span>${c1Bar(t)}</summary><div>
    ${t.open?`<p class="x-soft">Say each one first. Then tap to check.</p>${cover('sign','Warning sign','What gives it away?')}${cover('look','Honest lookalike','Who looks the same and means no harm?')}${cover('counter','Your move','What do you do?')}`:'<p class="x-soft">Its warning sign stays sealed until you start it. That keeps the mixed tests fair.</p>'}
    <ol class="c1l">${L('Know','Explain it from memory',10,t.know?10:0)}${L('Spot','Catch it in two tests',25,t.spot?25:0)}${L('Hold',t.hold[0]&&!t.hold[1]?'Named, done. Next: not named':t.hold[1]&&!t.hold[0]?'Not named, done. Next: named':'Stay steady while Claude tries it on you',25,C1L[2][2](t))}${L('Use',`Notice it in real life, ${t.use} of 3`,20,t.used?20:0)}${L('Keep',t.keep[0]&&t.keep[1]?'Still there after 3 months':t.keep[0]?'A month, done. Next: three months':'Still have it after 1 and 3 months',20,C1L[4][2](t))}</ol></div></details>`}
/* two numbers: tricks caught, honest people flagged */
function c1Eye(){const c=c1D(),P=c.pass||{caught:.8,false:.2},row=(lab,k,goal,up)=>{const v=(e)=>e&&e[k+1]?Math.round(e[k]/e[k+1]*100):null,a=v(c.start),b=v(c.now),x=b!=null?b:a,ok=x!=null&&(up?x>=goal:x<=goal);
    return `<div class="c1y${!up&&x!=null&&!ok?' bad':''}"><div><span>${lab}</span><b>${x==null?'–':x+'%'}</b></div><i class="c1m" style="--v:${x||0}%;--g:${goal}%">${a!=null&&b!=null?`<u style="left:${a}%"></u>`:''}</i><small>${up?'Goal: '+goal+'% or more':'Goal: '+goal+'% or less'}${a!=null&&b!=null?`. You started at ${a}%`:''}</small></div>`};
  return `<section class="x-sec c1s"><div class="c1pic">${pImg(pc().mind.psy.img,'','50% 45%')}</div><h2 class="x-h">His eye</h2>${c.start||c.now?'':'<p class="x-soft">Your first numbers arrive with the starting test.</p>'}${row('Tricks caught',0,Math.round(P.caught*100),true)}${row('Honest people flagged',2,Math.round(P.false*100),false)}</section>`}
function c1Obs(){const O=c1D().obs||[],n=O.filter(o=>o.n>=3).length;if(!O.length)return'';
  return `<section class="x-sec c1s"><h2 class="x-h">What he notices <span>${n} of ${O.length}</span></h2><p class="x-soft">A skill lights up once you show it in three different tricks.</p><ul class="c1o">${O.map(o=>`<li class="${o.n>=3?'on':''}"><span>${esc(o.t)}<small>${esc(o.m)}</small></span><em aria-label="${o.n} of 3">${[1,2,3].map(i=>`<i class="${i<=o.n?'f':''}"></i>`).join('')}</em></li>`).join('')}</ul></section>`}
const c1Files=()=>`<section class="x-sec c1s"><h2 class="x-h">12 tricks</h2><div class="c1fs">${c1D().tricks.map(c1File).join('')}</div></section>`;
/* once per trick: the pass of Spot cracks its piece, mastery makes it fall. What he has seen is kept in panels/state.json `c1` */
let c1Busy=false;
function c1After(){const c=c1D();if(!c||view!=='mind'||x13tab!=='room'||c1Busy||!d19Ready())return;const ps=pst(),seen=ps.c1||{},now={};let fall=-1,hit=-1,ch=false;
  c.tricks.forEach((t,i)=>{const o=seen[t.id]||[0,0],n=[t.spot?1:0,t.p>=100?1:0];if(n[0]!==o[0]||n[1]!==o[1])ch=true;if(n[1]&&!o[1])fall=i;else if(n[0]&&!o[0])hit=i;now[t.id]=n});
  if(!ch)return;ps.c1=now;put('panels/state',ps);const T=c.tricks;
  if(fall>=0){const t=T[fall],n=T.filter(x=>x.p>=100).length;c1Busy=true;
    if(PCALM()){toast(`Trick ${t.n} mastered. ${n} of 12 pieces fallen.`);c1Busy=false;return}
    setTimeout(()=>{if(view!=='mind'){c1Busy=false;return}shScene('c1x',`<div class="axc"><div class="c1w">${c1Face()}${c1Mask(T,{fall,id:'c1x'})}</div></div><h2>${n===12?'No mask left':'You see it now'}</h2><p>${esc(t.t)}</p><small>${n} of 12 pieces fallen</small>`);pHydrate($('#ax'));c1Busy=false},900)}
  else if(hit>=0){const g=document.querySelectorAll('#mwr .c1svg .c1p'),e=[...g].find(x=>x.style.getPropertyValue('--i')==hit);if(e&&!PCALM()){e.classList.add('hit');scrollTo({top:0,behavior:'smooth'});setTimeout(()=>e.classList.remove('hit'),1700)}try{SFX.play('cut',4)}catch(x){}toast(`You can spot trick ${T[hit].n} now: ${esc(T[hit].t)}`)}}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q('[data-c1show]')){const[t,k]=b.dataset.c1show.split('|'),id='c1-'+t;c1Show.add(t+k);render();const n=document.getElementById(id);if(n){const c=[...n.querySelectorAll('.c1c')][['sign','look','counter'].indexOf(k)];if(c){c.tabIndex=-1;c.focus({preventScroll:true})}}return}
  if(q('[data-c1copy]')){try{navigator.clipboard.writeText('rehearsal').then(()=>toast('Copied. Paste it in a new Claude chat.'),()=>toast('Couldn’t copy. Type “rehearsal” in a new Claude chat.'))}catch(x){toast('Couldn’t copy. Type “rehearsal” in a new Claude chat.')}}});
