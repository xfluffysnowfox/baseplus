/* ===================== v69 (his "Build", Dec 28, 2026): the White Room is Chapter 1, "The Mask" =====================
   Ayanokoji wears his real mask. It lifts, softly and in one smooth edge, from the chin up as points come in, and at 1,200 his face is bare.
   His rule: nothing cracked, broken or dotted that isn't in the original art.
   Everything comes from `c1` in mind/psych.json (scripts/ch1.py in the data repo). Without `c1` the old Room is drawn. It celebrates seeing through tricks, never using them. */
const c1D=()=>{const c=(S.mpsy||{}).c1;return c&&Array.isArray(c.tricks)&&c.tricks.length===12?c:null};
/* the same picture twice, with the mask and without it; the one with the mask fades out below --l. 36% is under the chin, 88% over the hairline */
const c1Lv=T=>(36+52*Math.min(1,T.reduce((a,t)=>a+(+t.p||0),0)/1200)).toFixed(2)+'%';
const c1Pic=(T,cls)=>`<div class="c1w ${cls||''}" style="--to:${c1Lv(T)}">${pImg('panels/img/whiteroom-face.webp','c1img')}${pImg('panels/img/whiteroom-mask.webp','c1img m')}</div>`;
function c1Hero(){const T=c1D().tricks,n=T.filter(t=>t.p>=100).length;
  return `<div class="x-hero c1h" role="img" aria-label="Ayanokoji. His mask lifts as you learn. ${n} of 12 tricks mastered.">${c1Pic(T)}<h2>White Room</h2></div>`}
function c1Lead(){const T=c1D().tricks,n=T.filter(t=>t.p>=100).length,s=T.reduce((a,t)=>a+(+t.p||0),0);
  return `<p class="x-lead"><small>Chapter 1</small>Manipulation mastery</p><p class="c1n"><b>${n}</b> of 12 tricks mastered<span>${s.toLocaleString('en-IN')} of 1,200 points</span></p>`}
/* the day's session: one main button */
function c1Card(nx,ed){const r=nx.r,[a,b]=x13RunT(r),chat=r.kind==='rehearsal';
  return `<article class="x-card c1now"><div class="m"><span>${chat?'In a chat':'A PDF'}, ${esc(qnFmt(r.min))}</span><span>${esc(nx.when)}</span></div><h3>${esc(a)}</h3>${b?`<p class="x-soft">${esc(b)}</p>`:''}${chat&&r.scene?`<p>${esc(r.scene)}</p>`:''}${!chat&&!r.pdf?'<p class="x-soft">Its PDF is still being built.</p>':''}<div class="x-btns">${chat?'<button type="button" class="x-btn" data-c1copy>Copy “rehearsal”</button>':r.pdf?`<button class="x-btn" data-wfopen="${esc(r.pdf)}|${esc(r.t||'White Room')}">Open the PDF</button>`:''}${wrTask(r.id,r.xp,{btn:1,q:1,ed})}</div></article>`}
const c1Hold=t=>(t.hold[0]?10:0)+(t.hold[1]?15:0),c1Keep=t=>(t.keep[0]?12:0)+(t.keep[1]?8:0);
const c1Bar=(v,red)=>`<span class="c1b${red?' r':''}" style="--v:${v}%" aria-hidden="true"></span>`;
const c1Show=new Set();
function c1File(t){const id='c1-'+t.id,op=openDet.has(id),L=(n,s,p,g)=>`<li class="${g>=p?'on':''}"><b>${n}</b><span>${s}</span><em>${g} of ${p}</em></li>`;
  const cover=(k,lab,q)=>c1Show.has(t.id+k)?`<div class="c1c on"><small>${lab}</small>${Array.isArray(t[k])?`<ul>${t[k].map((x,i)=>`<li style="--i:${i}">${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(t[k])}</p>`}</div>`:`<button type="button" class="c1c" data-c1show="${esc(t.id+'|'+k)}"><small>${lab}</small><span>${q}</span></button>`;
  const st=t.p>=100?'Mastered':t.lost?'Spot lost, second look coming':t.open?`${t.p} points`:t.d?'Starts '+fmtDM(t.d):'Waiting';
  return `<details class="c1f${t.open?'':' shut'}${t.p>=100?' won':''}${t.lost?' lost':''}" id="${esc(id)}"${op?' open':''}><summary><span class="n">${String(t.n).padStart(2,'0')}</span><span class="t">${esc(t.t)}<small>${esc(st)}</small></span>${c1Bar(Math.min(100,t.p),t.lost)}</summary><div>
    ${t.open?`<p class="x-soft">Say each one first. Then tap to check.</p>${cover('sign','Warning sign','What gives it away?')}${cover('look','Honest lookalike','Who looks the same and means no harm?')}${cover('counter','Your move','What do you do?')}${(t.also||[]).length?cover('also','Smaller parts','Which '+t.also.length+' smaller tricks hide inside it?'):''}`:'<p class="x-soft">Its warning sign and smaller parts stay sealed until you start it. That keeps the mixed tests fair.</p>'}
    ${c1Links('Caught by',(t.with||[]).map(i=>c1D().obs.find(o=>o.id===i)).filter(Boolean))}<ol class="c1l">${L('Know','Explain it from memory',10,t.know?10:0)}${L('Spot','Catch it in two tests',25,t.spot?25:0)}${L('Hold',t.hold[0]&&!t.hold[1]?'Named, done. Next: not named':t.hold[1]&&!t.hold[0]?'Not named, done. Next: named':'Stay steady while Claude tries it on you',25,c1Hold(t))}${L('Use',`Notice it in real life, ${t.use} of 3`,20,t.used?20:0)}${L('Keep',t.keep[0]&&t.keep[1]?'Still there after 3 months':t.keep[0]?'A month, done. Next: three months':'Still have it after 1 and 3 months',20,c1Keep(t))}</ol></div></details>`}
/* two numbers: tricks caught, honest people flagged */
function c1Eye(){const c=c1D(),P=c.pass||{caught:.8,false:.2},row=(lab,k,goal,up)=>{const v=(e)=>e&&e[k+1]?Math.round(e[k]/e[k+1]*100):null,a=v(c.start),b=v(c.now),x=b!=null?b:a,ok=x!=null&&(up?x>=goal:x<=goal);
    return `<div class="c1y${!up&&x!=null&&!ok?' bad':''}"><div><span>${lab}</span><b>${x==null?'–':x+'%'}</b></div><i class="c1m" style="--v:${x||0}%;--g:${goal}%">${a!=null&&b!=null?`<u style="left:${a}%"></u>`:''}</i><small>${up?'Goal: '+goal+'% or more':'Goal: '+goal+'% or less'}${a!=null&&b!=null?`. You started at ${a}%`:''}</small></div>`};
  return `<section class="x-sec c1s"><div class="c1pic">${pImg(pc().mind.psy.img,'','50% 45%')}</div><h2 class="x-h">His eye</h2>${c.start||c.now?'':'<p class="x-soft">Your first numbers arrive with the starting test.</p>'}${row('Tricks caught',0,Math.round(P.caught*100),true)}${row('Honest people flagged',2,Math.round(P.false*100),false)}</section>`}
const c1Links=(lab,L)=>L.length?`<div class="c1k"><small>${lab}</small>${L.map(x=>`<button type="button" data-c1go="${esc(x.id)}">${esc(x.t)}</button>`).join('')}</div>`:'';
const c1Catch=id=>c1D().tricks.filter(t=>(t.with||[]).includes(id));
function c1Obs(){const O=c1D().obs||[],n=O.filter(o=>o.n>=3).length;if(!O.length)return'';
  return `<section class="x-sec c1s"><h2 class="x-h">What he notices <span>${n} of ${O.length}</span></h2><p class="x-soft">A skill lights up once you show it in three different tricks.</p><div class="c1o">${O.map(o=>{const id='c1-'+o.id;
    return `<details class="c1ob${o.n>=3?' on':''}" id="${esc(id)}"${openDet.has(id)?' open':''}><summary><span>${esc(o.t)}<small>${esc(o.what||o.m)}</small></span><em>${o.n} of 3</em>${c1Bar(Math.round(o.n/3*100))}</summary><div>${o.train?`<p><small>Train it</small>${esc(o.train)}</p>`:''}<p><small>What counts as showing it</small>${esc(o.m)}</p>${c1Links('Catches',c1Catch(o.id))}</div></details>`}).join('')}</div></section>`}
/* the tricks in the order a manipulator works; without stages they stay in one list */
function c1Files(){const c=c1D(),G=(c.stages||[]).map(s=>[s,c.tricks.filter(t=>t.stage===s.id)]).filter(g=>g[1].length),all=G.reduce((a,g)=>a+g[1].length,0)===12;
  return `<section class="x-sec c1s"><h2 class="x-h">12 tricks</h2>${all?G.map(([s,L])=>`<div class="c1g"><h3>${esc(s.t)}</h3><p class="x-soft">${esc(s.m)}</p><div class="c1fs">${L.map(c1File).join('')}</div></div>`).join(''):`<div class="c1fs">${c.tricks.map(c1File).join('')}</div>`}</section>`}
/* the map: tap one side and light runs to the other. Only the lines of the chosen skill are drawn */
let c1Sel=null,c1Was='';
function c1Map(){const c=c1D(),O=c.obs||[];if(!O.length||!c.tricks.every(t=>(t.with||[]).length)||!(c.stages||[]).length)return'';
  if(!c1Sel)c1Sel=(c.tricks.find(t=>t.p<100)||c.tricks[0]).id;const T=c.tricks.find(t=>t.id===c1Sel),ob=O.find(o=>o.id===c1Sel),lit=new Set(T?T.with:c1Catch(c1Sel).map(t=>t.id));
  const b=x=>`<button type="button" data-c1sel="${esc(x.id)}" aria-pressed="${x.id===c1Sel}" class="${x.id===c1Sel?'on':lit.has(x.id)?'lit':''}">${esc(x.t)}</button>`;
  return `<section class="x-sec c1s"><h2 class="x-h">What catches what</h2><p class="x-soft">Tap a trick or a skill.</p><p class="c1cap" aria-live="polite"><b>${esc((T||ob||{}).t||'')}</b>${T?'is caught by '+esc(c1And(T.with.map(i=>(O.find(o=>o.id===i)||{}).t))):'catches '+esc(c1And(c1Catch(c1Sel).map(t=>t.t)))}.</p><div class="c1mp"><svg aria-hidden="true"></svg><div class="l">${c.stages.map(s=>`<small>${esc(s.t)}</small>${c.tricks.filter(t=>t.stage===s.id).map(b).join('')}`).join('')}</div><div class="r"><small>He notices</small>${O.map(b).join('')}</div></div></section>`}
const c1And=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];
function c1Draw(){const m=document.querySelector('#mwr .c1mp');if(!m)return;const g=m.querySelector('svg'),R=m.getBoundingClientRect(),on=m.querySelector('.on');if(!on||!R.width)return;const left=!!on.closest('.l'),go=c1Was!==c1Sel&&!PCALM();c1Was=c1Sel;
  g.setAttribute('viewBox',`0 0 ${R.width} ${R.height}`);g.classList.toggle('go',go);
  g.innerHTML=[...m.querySelectorAll('.lit')].map((e,i)=>{const a=on.getBoundingClientRect(),b=e.getBoundingClientRect(),x1=(left?a.right:a.left)-R.left,x2=(left?b.left:b.right)-R.left,y1=a.top+a.height/2-R.top,y2=b.top+b.height/2-R.top,h=(x1+x2)/2,d=`M${x1},${y1}C${h},${y1} ${h},${y2} ${x2},${y2}`;return `<path class="gl" style="--i:${i}" pathLength="1" d="${d}"/><path style="--i:${i}" pathLength="1" d="${d}"/>`}).join('')}
addEventListener('resize',()=>{if(view==='mind'&&x13tab==='room')c1Draw()});
/* once per trick: the pass of Spot lights his picture, mastery lifts the mask. What he has seen is kept in panels/state.json `c1` */
let c1Busy=false;
function c1After(){if(view==='mind'&&x13tab==='room'&&c1D())c1Draw();const c=c1D();if(!c||view!=='mind'||x13tab!=='room'||c1Busy||!d19Ready())return;const ps=pst(),seen=ps.c1||{},now={};let fall=-1,hit=-1,ch=false;
  c.tricks.forEach((t,i)=>{const o=seen[t.id]||[0,0],n=[t.spot?1:0,t.p>=100?1:0];if(n[0]!==o[0]||n[1]!==o[1])ch=true;if(n[1]&&!o[1])fall=i;else if(n[0]&&!o[0])hit=i;now[t.id]=n});
  if(!ch)return;ps.c1=now;put('panels/state',ps);const T=c.tricks;
  if(fall>=0){const t=T[fall],n=T.filter(x=>x.p>=100).length;c1Busy=true;
    if(PCALM()){toast(`Trick ${t.n} mastered. ${n} of 12.`);c1Busy=false;return}
    setTimeout(()=>{if(view!=='mind'){c1Busy=false;return}shScene('c1x',`<div class="axc">${c1Pic(T,'lift')}</div><h2>${n===12?'No mask left':'You see it now'}</h2><p>${esc(t.t)}</p><small>${n} of 12 tricks mastered</small>`);pHydrate($('#ax'));c1Busy=false},900)}
  else if(hit>=0){const e=document.querySelector('#mwr .c1w');if(e&&!PCALM()){e.classList.add('hit');scrollTo({top:0,behavior:'smooth'});setTimeout(()=>e.classList.remove('hit'),2000)}try{SFX.play('cut',4)}catch(x){}toast(`You can spot trick ${T[hit].n} now: ${esc(T[hit].t)}`)}}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q('[data-c1show]')){const[t,k]=b.dataset.c1show.split('|'),id='c1-'+t;c1Show.add(t+k);render();const n=document.getElementById(id);if(n){const c=[...n.querySelectorAll('.c1c')][['sign','look','counter','also'].indexOf(k)];if(c){c.tabIndex=-1;c.focus({preventScroll:true})}}return}
  if(b=q('[data-c1sel]')){const id=b.dataset.c1sel;if(id!==c1Sel){c1Sel=id;render()}const n=document.querySelector(`#mwr [data-c1sel="${CSS.escape(id)}"]`);if(n)n.focus({preventScroll:true});return}
  if(b=q('[data-c1go]')){const id='c1-'+b.dataset.c1go;openDet.add(id);render();const n=document.getElementById(id);if(n){n.querySelector('summary').focus({preventScroll:true});scrollTo({top:n.getBoundingClientRect().top+scrollY-innerHeight*.22,behavior:PCALM()?'auto':'smooth'});n.classList.add('hot');setTimeout(()=>n.classList.remove('hot'),1800)}return}
  if(q('[data-c1copy]')){try{navigator.clipboard.writeText('rehearsal').then(()=>toast('Copied. Paste it in a new Claude chat.'),()=>toast('Couldn’t copy. Type “rehearsal” in a new Claude chat.'))}catch(x){toast('Couldn’t copy. Type “rehearsal” in a new Claude chat.')}}});
