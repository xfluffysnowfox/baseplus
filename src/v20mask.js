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
  return `<article class="x-card c1now"><div class="m"><span>${chat?'In a chat':'A PDF'}, ${esc(qnFmt(r.min))}</span><span>${esc(nx.when)}</span></div><h3>${esc(a)}</h3>${b?`<p class="x-soft">${esc(b)}</p>`:''}${!chat&&!r.pdf?'<p class="x-soft">Its PDF is still being built.</p>':''}<div class="x-btns">${chat?'<button type="button" class="x-btn" data-c1copy>Copy “rehearsal”</button>':r.pdf?`<button class="x-btn" data-wfopen="${esc(r.pdf)}|${esc(r.t||'White Room')}">Open the PDF</button>`:''}${wrTask(r.id,r.xp,{btn:1,q:1,ed})}</div>${chat&&r.scene?`<p>${esc(r.scene)}</p>`:''}</article>`}
/* ---- finding your way (Dec 29, 2026, his ask): four sections under a bar that stays on top, one page per trick. Back retraces every step ---- */
const C1T=[['now','Session'],['tricks','Tricks'],['map','Map'],['eye','Eye']];
let c1V={t:'now',o:null},c1In=false;
const c1Bar4=()=>`<nav class="c1nav" aria-label="White Room sections" style="--at:${C1T.findIndex(x=>x[0]===c1V.t)}">${C1T.map(([k,n])=>`<button type="button" data-c1tab="${k}"${c1V.t===k?' aria-current="true"':''}>${n}</button>`).join('')}<i aria-hidden="true"></i></nav>`;
/* v: {t: section, o: trick or skill id}. push: a step Back can undo */
function c1Go(v,push){const st=Object.assign({},history.state||x13st,{c1:c1V,y:scrollY});
  if(push){history.replaceState(st,'');x13st=Object.assign({},x13st,{d:x13st.d+1,f:x13st.f?x13st.f+1:0});history.pushState(Object.assign({},x13st,{c1:v}),'')}else history.replaceState(Object.assign(st,{c1:v}),'');
  c1Set(v);SFX.play('hit')}
function c1Set(v,y){c1V=v;c1In=true;if(v.o&&v.t==='eye')openDet.add('c1-'+v.o);if(v.o&&v.t==='tricks')c1Sel=v.o;render();c1In=false;
  const nav=document.querySelector('#mwr .c1nav');if(!nav)return;if(y!=null){scrollTo(0,y);return}
  const top=c1Top(),n=v.o&&v.t==='eye'?document.getElementById('c1-'+v.o):null;if(n){scrollTo(0,n.getBoundingClientRect().top+scrollY-130);n.classList.add('hot');setTimeout(()=>n.classList.remove('hot'),1800);n.querySelector('summary').focus({preventScroll:true})}
  else if(v.o||scrollY>top)scrollTo(0,top);else if(v.t!=='now')scrollTo({top,behavior:PCALM()?'auto':'smooth'});
  if(v.o&&v.t==='tricks'){const h=document.querySelector('#mwr .c1d1 h3');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}}
/* where the page has to stand for the bar to touch the top */
function c1Top(){const r=document.querySelector('#mwr .c1r');return r?Math.max(0,Math.round(r.getBoundingClientRect().top+scrollY)):0}
addEventListener('popstate',e=>{const s=e.state;if(s&&s.sosh)return;const v=s&&s.c1||{t:'now',o:null},ch=v.t!==c1V.t||v.o!==c1V.o;if(!ch)return;if(view==='mind'&&x13tab==='room'&&/^#mind\/room/.test(location.hash)&&c1D()){if(s&&s.d!=null)x13st={d:s.d,f:s.f||0,l:s.l||0,r:s.r||'today'};c1Set(v,s&&s.y||0)}else c1V=v});
/* the whole Room: picture and score, the bar, one section */
function c1Room(now,more){const p=c1V.t==='tricks'?c1Files():c1V.t==='map'?c1Map():c1V.t==='eye'?c1Eye()+c1Obs():now+more;
  return `<div class="c1r">${c1Bar4()}<div class="c1p${c1In?' in':''}">${p}</div></div>`}
const c1Hold=t=>(t.hold[0]?10:0)+(t.hold[1]?15:0),c1Keep=t=>(t.keep[0]?12:0)+(t.keep[1]?8:0);
const c1Bar=(v,red)=>`<span class="c1b${red?' r':''}" style="--v:${v}%" aria-hidden="true"></span>`;
const c1Show=new Set();
const c1St=t=>t.p>=100?'Mastered':t.lost?'Spot lost, second look coming':t.open?`${t.p} points`:t.d?'Starts '+fmtDM(t.d):'Waiting';
const c1Cls=t=>`${t.open?'':' shut'}${t.p>=100?' won':''}${t.lost?' lost':''}`;
/* a tile fills with white from the bottom with the trick's points: the room turns white as he learns */
const c1Tile=(t,nx)=>`<button type="button" class="c1f${c1Cls(t)}${t===nx?' next':''}" data-c1open="${esc(t.id)}" style="--v:${Math.min(100,t.p)}%"><i class="fl" aria-hidden="true"></i><span class="n">${String(t.n).padStart(2,'0')}</span><span class="t">${esc(t.t)}<small>${esc(t===nx&&!t.open?'Next, '+fmtDM(t.d):t.lost?'Second look coming':c1St(t))}</small></span></button>`;
function c1One(t){const c=c1D(),L=(n,s,p,g)=>`<li class="${g>=p?'on':''}"><b>${n}</b><span>${s}</span><em>${g} of ${p}</em></li>`,sg=(c.stages||[]).find(x=>x.id===t.stage),i=c.tricks.indexOf(t);
  const cover=(k,lab,q)=>c1Show.has(t.id+k)?`<div class="c1c on"><small>${lab}</small>${Array.isArray(t[k])?`<ul>${t[k].map((x,i)=>`<li style="--i:${i}">${esc(x)}</li>`).join('')}</ul>`:`<p>${esc(t[k])}</p>`}</div>`:`<button type="button" class="c1c" data-c1show="${esc(t.id+'|'+k)}"><small>${lab}</small><span>${q}</span></button>`;
  const st=(x,w)=>x?`<button type="button" class="${w}" data-c1step="${esc(x.id)}"><small>${w==='nx'?'Next':'Before'}</small>${esc(x.t)}</button>`:'<span></span>';
  return `<article class="c1d1${c1Cls(t)}" id="c1-${esc(t.id)}"><button type="button" class="c1bk" data-c1all>All 12 tricks</button><div class="tp"><span class="n" aria-hidden="true">${String(t.n).padStart(2,'0')}</span><h3>${esc(t.t)}</h3><p class="x-soft">${sg?esc(sg.t)+'. ':''}${esc(c1St(t))}</p>${c1Bar(Math.min(100,t.p),t.lost)}</div><div class="bd">
    ${t.open?`<p class="x-soft">Say each one first. Then tap to check.</p>${cover('sign','Warning sign','What gives it away?')}${cover('look','Honest lookalike','Who looks the same and means no harm?')}${cover('counter','Your move','What do you do?')}${(t.also||[]).length?cover('also','Smaller parts','Which '+t.also.length+' smaller tricks hide inside it?'):''}`:'<p class="x-soft">Its warning sign and smaller parts stay sealed until you start it. That keeps the mixed tests fair.</p>'}
    ${c1Links('Caught by',(t.with||[]).map(i=>c1D().obs.find(o=>o.id===i)).filter(Boolean))}<ol class="c1l">${L('Know','Explain it from memory',10,t.know?10:0)}${L('Spot','Catch it in two tests',25,t.spot?25:0)}${L('Hold',t.hold[0]&&!t.hold[1]?'Named, done. Next: not named':t.hold[1]&&!t.hold[0]?'Not named, done. Next: named':'Stay steady while Claude tries it on you',25,c1Hold(t))}${L('Use',`Notice it in real life, ${t.use} of 3`,20,t.used?20:0)}${L('Keep',t.keep[0]&&t.keep[1]?'Still there after 3 months':t.keep[0]?'A month, done. Next: three months':'Still have it after 1 and 3 months',20,c1Keep(t))}</ol></div><div class="c1st">${st(c.tricks[i-1],'pv')}${st(c.tricks[i+1],'nx')}</div></article>`}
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
function c1Files(){const c=c1D(),one=c.tricks.find(t=>t.id===c1V.o);if(one)return c1One(one);const nx=c.tricks.find(t=>t.p<100&&!t.lost),G=(c.stages||[]).map(s=>[s,c.tricks.filter(t=>t.stage===s.id)]).filter(g=>g[1].length),all=G.reduce((a,g)=>a+g[1].length,0)===12;
  return `<section class="x-sec c1s"><h2 class="x-h">12 tricks</h2>${nx?`<button type="button" class="c1nx" data-c1open="${esc(nx.id)}"><small>${nx.open?'Now':'Next'}</small><b>${esc(nx.t)}</b><em>${esc(c1St(nx))}</em></button>`:''}${all?G.map(([s,L])=>`<div class="c1g"><h3>${esc(s.t)}</h3><p class="x-soft">${esc(s.m)}</p><div class="c1fs">${L.map(t=>c1Tile(t,nx)).join('')}</div></div>`).join(''):`<div class="c1fs">${c.tricks.map(t=>c1Tile(t,nx)).join('')}</div>`}</section>`}
/* the map: tap one side and light runs to the other. Only the lines of the chosen skill are drawn */
let c1Sel=null,c1Was='';
function c1Map(){const c=c1D(),O=c.obs||[];if(!O.length||!c.tricks.every(t=>(t.with||[]).length)||!(c.stages||[]).length)return'';
  if(!c1Sel)c1Sel=(c.tricks.find(t=>t.p<100)||c.tricks[0]).id;const T=c.tricks.find(t=>t.id===c1Sel),ob=O.find(o=>o.id===c1Sel),lit=new Set(T?T.with:c1Catch(c1Sel).map(t=>t.id));
  const b=x=>`<button type="button" data-c1sel="${esc(x.id)}" aria-pressed="${x.id===c1Sel}" class="${x.id===c1Sel?'on':lit.has(x.id)?'lit':''}">${esc(x.t)}</button>`;
  return `<section class="x-sec c1s"><h2 class="x-h">What catches what</h2><p class="x-soft">Tap a trick or a skill.</p><p class="c1cap" aria-live="polite"><b>${esc((T||ob||{}).t||'')}</b>${T?'is caught by '+esc(c1And(T.with.map(i=>(O.find(o=>o.id===i)||{}).t))):'catches '+esc(c1And(c1Catch(c1Sel).map(t=>t.t)))}.</p><div class="c1k c1mo"><button type="button" data-c1go="${esc(c1Sel)}">Open ${esc((T||ob||{}).t||'')}</button></div><div class="c1mp"><svg aria-hidden="true"></svg><div class="l">${c.stages.map(s=>`<small>${esc(s.t)}</small>${c.tricks.filter(t=>t.stage===s.id).map(b).join('')}`).join('')}</div><div class="r"><small>He notices</small>${O.map(b).join('')}</div></div></section>`}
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
  if(b=q('[data-c1tab]')){const t=b.dataset.c1tab;if(t!==c1V.t||c1V.o)c1Go({t,o:null});const n=document.querySelector(`#mwr [data-c1tab="${t}"]`);if(n)n.focus({preventScroll:true});return}
  if(b=q('[data-c1open]')){c1Go({t:'tricks',o:b.dataset.c1open},1);return}
  if(b=q('[data-c1step]')){c1Go({t:'tricks',o:b.dataset.c1step});return}
  if(q('[data-c1all]')){c1Go({t:'tricks',o:null});return}
  if(b=q('[data-c1go]')){const id=b.dataset.c1go;c1Go({t:id[0]==='O'?'eye':'tricks',o:id},1);return}
  if(q('[data-c1copy]')){try{navigator.clipboard.writeText('rehearsal').then(()=>toast('Copied. Paste it in a new Claude chat.'),()=>toast('Couldn’t copy. Type “rehearsal” in a new Claude chat.'))}catch(x){toast('Couldn’t copy. Type “rehearsal” in a new Claude chat.')}}});

/* ---- Main (Dec 29, 2026, his ask): the White Room has its own block right after Must do. One session a day, the oldest open one; the next one is named under it ---- */
function c1Due(all,t){const W=wrWeekItems();if(!W||!c1D())return all;const dn=W.items.some(o=>o.flow&&o.flow.ch1&&wrDone(o.x.id)===t);let one=false;
  return all.filter(o=>{if(!(o.flow&&o.flow.ch1)||o.done)return true;if(dn||one)return false;return one=o.d<=t})}
function c1Main(D,rows){const c=c1D();if(!c)return'';const t=todayKey(),xs=D.bonus.filter(x=>x.kind==='wr'),W=wrWeekItems(),n=c.tricks.filter(x=>x.p>=100).length,
    nx=!D.L.rough&&W?W.items.filter(o=>!o.done&&o.flow&&o.flow.ch1&&!xs.some(x=>x.key===o.x.id)).sort((a,b)=>a.d<b.d?-1:1)[0]:null,op=xs.some(x=>!x.done);
  return `<div class="bon c1mn"><a class="c1mh" href="#mind/room"><span class="pc" aria-hidden="true">${pImg('panels/img/whiteroom-mask.webp','')}</span><b>White Room</b><span>${D.L.rough?'Rough day, no session':op?'Your session, after dinner':xs.length?'Done for today':'No session today'}</span><em>${n} of 12 tricks mastered</em></a>${rows(xs)}${nx?`<a class="c1mx" href="#mind/room"><span>${op?'Then':'Next'}</span><b>${esc(x13RunT(nx.x)[0])}</b><em>${esc(nx.d<=t?'Tomorrow':wfDayLab(nx.d,t))}</em></a>`:''}</div>`}
const c1Hours=D=>c1D()?D.bonus.filter(x=>x.kind==='wr').map(x=>`<a class="x-who c1hr${x.done?' done':''}" href="#mind/room" style="--tc:#fff"><i></i><span>${esc(x.title)}</span><em>${x.done?'done':esc(qnFmt(x.min))}</em></a>`).join(''):'';
