/* ===================== CODING AND DRONE (v61) =====================
   Two rows on Mind, Today and two views on the Board (Studies, Coding, Drone). Coding reads mind/coding.json (written by the data repo's
   scripts/coding_plan.py: week, log, topics, level, status.gate as [goal, now, what]). Drone reads mind/drone.json (Claude-owned).
   He logs with a tap: log/<day>.json `cod` [{s, id, how:'s'|'h'|'x', min, at}] and `dr` {ms, min, note, at}. Both sit beside the rungs: they
   never tick a rung and never count toward the 23 questions. They pay craft XP and count for the Mind rank from B up (see CRAFT below).
   One visual word, the stone: full = alone, ring = with help, small = solved but not said, cross = stuck, red point = next. */
let w16sub='study',w16open=null,w16how=null,w16pick=null;
const W16S=[['study','Studies'],['code','Coding'],['drone','Drone']],W16N={lc:'LeetCode',cf:'Codeforces'},W16H={s:'Alone',h:'With help',x:'Stuck',u:'Solved',t:'Tried'};
const cod=()=>S.cod&&Array.isArray(S.cod.week)?S.cod:null,dro=()=>S.dro&&Array.isArray(S.dro.ms)?S.dro:null;
/* Motion: each move is played once and only for something he did. The page is rebuilt on every redraw, so a move is a start time:
   a redraw in the middle carries on from where it was (negative delay) and one after the end draws the still picture. */
const w16fx={},w16On=(k,ms)=>{const f=w16fx[k];if(f&&f.hold)f.at=Date.now();return f&&!PCALM()&&Date.now()-f.at<ms?f:null},w16Dl=(f,d=0)=>`--dl:${Math.round(d-(Date.now()-f.at))}ms`;
/* what the board and the drawing showed last time, on this phone: only what is new since then moves */
function w16New(k,n){let v=null;try{v=localStorage.getItem('w16.seen.'+k);localStorage.setItem('w16.seen.'+k,n)}catch(e){}if(v!=null&&n>+v){const f=w16fx[k]={at:Date.now(),from:+v},op=()=>document.body.classList.contains('v8op');
  /* v62: behind Mind's opening the move is held at its first frame (v16.css) and starts when the opening clears */
  if(op()){f.hold=1;const iv=setInterval(()=>{if(op())return;clearInterval(iv);f.at=Date.now();f.hold=0},40)}}}
/* the same for things further down the page: they wait, and move when he scrolls to them. n is what is true now, v what he last saw here */
function w16Due(k,n,ms){const f=w16On(k,ms);if(f)return{from:f.from,at:` data-on style="${w16Dl(f,250)}"`};let v=null;try{v=localStorage.getItem('w16.seen.'+k);if(v==null||PCALM())localStorage.setItem('w16.seen.'+k,n)}catch(e){}return v==null||PCALM()||+v===n?{from:n,at:''}:{from:+v,at:` data-see="${k}" data-n="${n}" data-f="${+v}"`}}
function w16Watch(b){if(w16io)w16io.disconnect();const L=b.querySelectorAll('[data-see]');if(!L.length)return;const go=el=>{if(!el.isConnected||!el.dataset.see)return;if(OP){setTimeout(()=>go(el),300);return}const k=el.dataset.see;w16fx[k]={at:Date.now(),from:+el.dataset.f};try{localStorage.setItem('w16.seen.'+k,el.dataset.n)}catch(e){}delete el.dataset.see;el.dataset.on='';el.style.setProperty('--dl','250ms')};
  w16io=new IntersectionObserver(E=>{for(const e of E)if(e.isIntersecting){w16io.unobserve(e.target);go(e.target)}},{rootMargin:'0px 0px -14% 0px',threshold:.6});L.forEach(x=>w16io.observe(x))}
let w16io=null;
const w16Quiet=()=>x14Still(1); /* the app's own switch: a tap inside a row never fades the list in again */
const w16E=s=>{const a=[...document.querySelectorAll(s)];return a.find(e=>e.offsetParent)||null};
let w16dr=null; /* the drone form while he fills it, so a sync in the middle loses nothing */
const w16St=(h,c,s)=>`<i class="c-st ${h||'o'}${c?' '+c:''}"${s?` style="${s}"`:''} aria-hidden="true"></i>`,w16Nm=x=>/^\d/.test(x.id)?`${W16N[x.s]} ${x.id}`:W16N[x.s];
/* ---- what he did: the nightly file, plus anything tapped since ---- */
function codTap(k){const L=logOf(k).cod;return Array.isArray(L)?L:[]}
function codOf(k,x){return codTap(k).find(c=>c.s===x.s&&String(c.id)===String(x.id))||null}
function codLog(){const c=cod();if(!c)return[];const L=(c.log||[]).map(e=>({...e})),has=new Set(L.map(e=>e.d+e.s+e.id));
  for(const k of Object.keys(S.log||{}).sort())if(k>=((c.start||{}).d||''))for(const e of codTap(k)){const o=L.find(x=>x.s===e.s&&String(x.id)===String(e.id)&&(x.d===k||x.how==='u'&&x.d<k&&x.d>=add(k,-2)));if(o){o.how=e.how;if(e.min)o.min=e.min}else if(!has.has(k+e.s+e.id))L.push({d:k,s:e.s,id:String(e.id),how:e.how,min:e.min,t:e.t,f:e.f,now:1})}
  return L.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
function codDays(n){const f=add(todayKey(),1-n);return new Set(codLog().filter(e=>e.d>=f).map(e=>e.d)).size}
/* each problem once: the first time it was solved */
function codSolved(){const seen=new Set(),o=[];for(const e of codLog()){const k=e.s+e.id;if('shu'.includes(e.how)&&!seen.has(k)){seen.add(k);o.push(e)}}return o}
/* solves the site knows about and the log doesn't: they stand with the earlier ones, so the board never shows fewer than the gate counts */
function codBase(){const c=cod(),g=(((c.status||{}).gate||{}).lc||[]).find(x=>x[2]==='solved'),st=+(c.start||{}).solved||0,seen=new Set((c.log||[]).filter(e=>'shu'.includes(e.how)).map(e=>e.s+e.id));return Math.max(st,g?g[1]-seen.size:0)}
function codDay(k){const c=cod();return c?(c.week||[]).find(w=>w.d===k)||null:null}
/* the day's problems; what he already logged stays on the card after the night run has replanned */
function codItems(k){const w=codDay(k);return w?w.items||[]:[]}
/* a coding block that is the day's own rung keeps its tick there; the rows only name the problems */
function codIsRung(k){const m=planFor(k).tracks.mind||{};return LV.some(l=>/^coding\b/i.test((m[l]||{}).t||''))}

/* ===================== CRAFT: what coding and the drone are worth =====================
   1. XP, from the first day. Only ever added, so skipping both leaves every date and rank as it was.
      problem = w[how] x (1 - P), P = 1 / (1 + 10^((r - l) / 400)): his chance of solving a problem rated r at level l.
      A tap stores r and l, so an old day never changes when his level does.
      coding day = min(day, sum), or contest = 2 + solved / 2 (max big) when that is more. Drone day = min(day, minutes / ses) + 1 per new milestone (max big).
      What the day's own rungs already paid into Code or Build comes off first, so nothing is paid twice. The rest is capped, rounded, at least 1.
   2. The rank, from B up. Coding and the drone each have 5 steps; bar[rank] = [steps in total, least in each]. E, D and C ask for nothing.
   Numbers can be tuned in meta/settings.json `craft`. */
const CRDEF={from:'2026-12-24',w:{s:3,h:1.5,x:.75},back:.5,day:3,big:4,ses:45,bar:{B:[3,0],A:[6,2],S:[8,3]},r4:1950,idle:30,again:3},CRC=()=>Object.assign({},CRDEF,(cfg().craft)||{});
const CRN={code:['Not started','Restart','Foundations','Interview ready','Rating 1950','Guardian'],drone:['On the ground','First flight','Hovers hands-free','Phase 1 Boss','Phase 2 Boss','Phase 3 Boss']};
function craPts(e){const C=CRC();if(e.b||e.again)return e.how==='x'||e.how==='t'?0:C.back;const w=e.how==='s'?C.w.s:e.how==='h'||e.how==='u'?C.w.h:C.w.x,g=e.r&&e.l?(+e.r)-(+e.l):0;return w*(1-1/(1+Math.pow(10,g/400)))}
/* the day's tries: his taps, plus what a chat or the profile added; a solve the profile doesn't show, once it was read, counts as a try */
function craTries(k,L){const c=cod(),N=c?(c.log||[]).filter(e=>e.d===k):[],o={};for(const e of N)o[e.s+e.id]=Object.assign({},e);
  for(const e of (Array.isArray((L||{}).cod)?L.cod:[])){const n=o[e.s+e.id],ok=((((c||{}).feed||{})[e.s])||{}).ok||'';o[e.s+e.id]=Object.assign({},n||{},e,ok>k&&!(n&&n.ac)&&'sh'.includes(e.how)?{how:'x'}:{})}
  return Object.values(o)}
function craMsBefore(k){const d=dro();if(!d)return 0;let n=0;for(const m of d.ms)if(m.d&&m.d<k)n=Math.max(n,m.n);for(const j in S.log||{})if(j<k&&j>=droFrom()){const r=(S.log[j]||{}).dr;if(r&&+r.ms>n)n=+r.ms}return n}
/* paid = {code, build}: what this day's rungs already credited to those two pools */
function craDay(k,L,paid){const C=CRC(),z={code:0,build:0,xp:0};if(L&&L.cx)return L.cx;if(k<C.from)return z;paid=paid||{};const c=cod(),T1=craTries(k,L);let a=Math.min(C.day,T1.reduce((x,e)=>x+craPts(e),0)),big=false;
  const con=c?[].concat((c.contests||{}).log||[],(c.codeforces||{}).rounds||[]).find(x=>x.d===k&&x.solved!=null):null;if(con){a=Math.max(a,Math.min(C.big,2+(+con.solved||0)/2));big=true}
  let b=0;const r=(L||{}).dr||((dro()||{}).log||[]).find(x=>x.d===k);if(r){const nw=Math.max(0,(+r.ms||0)-craMsBefore(k));b=Math.min(C.big,Math.min(C.day,(+r.min||0)/C.ses)+nw);if(nw)big=true}
  a=Math.max(0,a-(paid.code||0));b=Math.max(0,b-(paid.build||0));const s=a+b;if(s<.2)return z;const xp=Math.max(1,Math.round(Math.min(big?C.big:C.day,s)));return{code:xp*a/s,build:xp*b/s,xp}}
/* steps. Coding: the roadmap level he has passed (gates, live contests); step 4 is his contest rating. No solve for `idle` days: one step lower until he codes on `again` days. Built things stay built. */
function craIdle(){const C=CRC(),D=[...new Set(codLog().map(e=>e.d))].sort(),t=todayKey();if(!D.length)return false;if(pDays(D[D.length-1],t)>C.idle)return true;for(let i=D.length-1;i>0;i--)if(pDays(D[i-1],D[i])>C.idle)return D.length-i<C.again;return false}
function craft(){const C=CRC(),c=cod(),d=dro();let a=0,b=0;
  if(c){const st=+c.stage||0,R=(c.rating||{}).lc||[],r=R.length>=3?+R[R.length-1].r:0;a=st>=5?5:st>=4&&r>=C.r4?4:Math.max(0,Math.min(3,st-1))}
  if(d){const p=+((d.phase||{}).n)||1,n=droMs();b=p>1?Math.min(5,1+p+(n>=d.ms.length?1:0)):n>=d.ms.length?3:n>=9?2:n>=5?1:0}
  const idle=a>0&&craIdle();return{code:idle?a-1:a,drone:b,raw:a,idle,sum:(idle?a-1:a)+b}}
function craNeed(rk){const B=CRC().bar[rk],x=craft();if(!B)return[true,'Coding and drone: none needed until rank B'];const lo=Math.min(x.code,x.drone);
  return[x.sum>=B[0]&&lo>=B[1],`Coding and drone: ${Math.min(x.sum,B[0])} of ${B[0]} steps${B[1]?`, at least ${B[1]} in each`:''} (coding ${x.code}, drone ${x.drone})`]}
function craToday(){const d=rust().days;return(d[d.length-1]||{}).craft||0}
function craWeek(){const x=rust(),m=monday(todayKey());return x.days.filter(d=>d.k>=m).reduce((a,d)=>a+(d.craft||0),0)}
function craSec(first){const x=craft(),B=CRC().bar,j=mrI(mindRank().r),nx=['B','A','S'].find(r=>mrI(r)>j)||'S',b=B[nx],w=craWeek(),ok=craNeed(nx)[0];
  const row=(n,k,v)=>{const m=w16Due('step.'+k,v,1500);return `<div class="c-cr"${m.at}><b>${n}</b><span role="img" aria-label="${v} of 5 steps">${[1,2,3,4,5].map(i=>i<=v?w16St('s',i>m.from?'mv':'',i>m.from?`--k:${i-m.from-1}`:''):i===x.raw&&x.idle&&k==='code'?w16St('s','z'):w16St(i===v+1?'n':'o')).join('')}</span><small>${esc(CRN[k][v])}${v<5?`<br>Next: ${esc(CRN[k][v+1])}`:''}</small></div>`};
  return `<section class="x-sec c-craft"><h2 class="x-h">For your rank <span>${w?`+${w} XP this week`:'no XP yet this week'}</span></h2>
   <p class="x-soft">${ok?`Rank ${nx} is covered here.`:`Rank ${nx} needs ${b[0]} steps in total${b[1]?`, at least ${b[1]} in each`:', from either one'}. You have ${x.sum}.`}${nx==='B'?' Ranks D and C need none.':''}</p>
   ${first==='drone'?row('Drone','drone',x.drone)+row('Coding','code',x.code):row('Coding','code',x.code)+row('Drone','drone',x.drone)}${x.idle?`<p class="x-soft c-low">No solve for ${CRC().idle} days, so coding counts one step lower. Code on ${CRC().again} days and it is back.</p>`:''}</section>`}
/* ---- the clock: opening a problem stamps the time on this phone only ---- */
const w16Key=x=>'w16.'+x.s+x.id;
function codMin(x){try{const v=+localStorage.getItem(w16Key(x));const m=v?Math.round((Date.now()-v)/6e4):0;return m>0&&m<181?m:0}catch(e){return 0}}

/* ---- Today ---- */
/* the XP a tap just paid rises in its row */
function w16Up(id){const f=w16On('row',1900);if(!f||f.id!==id)return'';const g=craToday()-(f.x0||0);return g>0?`<b class="c-xp" style="${w16Dl(f,320)}" aria-hidden="true">+${g} XP</b>`:''}
function codRows(ed){const t=todayKey(),W=codDay(t),c=cod();let h='';
  if(!W)return c&&c.week.length&&c.week[c.week.length-1].d<t?`<div class="x-row x-go c-row"><span class="lv">${w16St('o')}</span><span class="tx">Coding isn’t loaded<small>Say “coding” in any chat and the next 8 days come back</small></span></div>`:'';
  if(W.contest||W.round)h+=`<div class="x-row x-go c-row"><span class="lv">${w16St('n')}</span><span class="tx">${esc(W.contest?'LeetCode Weekly Contest':W.round.split(',')[0])}<small>${esc(W.contest?'8:00 to 9:30 am, live, no help':W.round.split(',').slice(1).join(',').trim()+', no help')}</small></span></div>`;
  W.items.forEach((x,j)=>{const id='c-'+x.s+x.id,e=codOf(t,x),op=w16open===id&&!e,m=codMin(x),nx=!e&&W.items.slice(0,j).every(y=>codOf(t,y));
    h+=`<div class="x-row x-go c-row${e?' done':''}" id="${id}"><span class="lv">${(()=>{const f=e&&w16On('row',1900);return f&&f.id===id?w16St(e.how,'land',w16Dl(f)):w16St(e?e.how:nx?'n':'o')})()}</span><button type="button" class="tx" data-w16="${id}" aria-expanded="${op}" ${e?'disabled':''}>${esc(x.t)}<small>${esc(w16Nm(x))}, ${e?W16H[e.how].toLowerCase()+(e.min?', '+e.min+' min':''):x.k==='back'?'from memory, '+x.min+' min':x.min+' min'}</small></button>${e?w16Up(id)+(ed?`<button type="button" class="x-soft c-un" data-w16un="${id}">Undo</button>`:''):`<span class="x-soft">${op?'Close':'Open'}</span>`}
     ${op?codPan(x,id,m):''}</div>`});
  return h}
const w16Pan=()=>{const f=w16On('pan',350);return f?` data-in style="${w16Dl(f)}"`:''};
function codPan(x,id,m){const f=w16how!=null;
  return `<div class="c-pan"${w16Pan()}><p class="x-soft">Why this one: ${esc(x.why)}.</p>
    <p class="c-clk${m>=25&&x.k!=='back'?' up':''}">${x.k==='back'?m?`Opened ${m} min ago. Write it from memory.`:`From memory, about ${x.min} min. No notes, no old code.`:m?m<25?`Opened ${m} min ago. ${25-m} min left on your own.`:'25 minutes are up. One hint is fine now, never the full solution.':'25 minutes on your own, then one hint.'}</p>
    ${f?codForm(x,id,m):`<div class="x-btns"><a class="x-btn" href="${esc(x.u)}" target="_blank" rel="noopener" data-w16go="${id}">Open the problem</a><button type="button" class="x-btn q" data-w16log="${id}">Log it</button></div>`}</div>`}
function codForm(x,id,m){return `<div class="c-form" role="group" aria-label="How did it go?"><div class="c-how">${[['s','Alone'],['h','With help'],['x','Stuck']].map(([k,n])=>`<button type="button" data-w16how="${k}" aria-pressed="${w16how===k}">${w16St(k)}${n}</button>`).join('')}</div>
    <div class="s-step"><button type="button" class="x-btn q" data-w16add="-5" aria-label="5 minutes less">−</button><label class="sr" for="w16-m">Minutes</label><input type="number" inputmode="numeric" id="w16-m" min="1" max="180" value="${Math.min(180,m||x.min)}"><span class="c-u">min</span><button type="button" class="x-btn q" data-w16add="5" aria-label="5 minutes more">+</button></div>
    <button type="button" class="x-btn c-save" data-w16save="${id}" ${w16how&&'shx'.includes(w16how)?'':'disabled'}>Save</button></div>`}
/* the drone shows only on the days it has work */
function droDay(k){const d=dro();return d&&!droWait()?(d.days||[]).find(x=>x.d===k)||null:null}
/* parts on their way: no drone day, on Today or in the queue, until a chat clears `wait` */
function droWait(){const d=dro();return d&&d.wait&&d.wait.t&&!droMs()?d.wait:null}
/* every phase counts its milestones from 1 again, so days before a later phase began don't count for it */
const droFrom=()=>{const p=(dro()||{}).phase||{};return+p.n>1?p.from||'':''};
function droMs(){const d=dro();if(!d)return 0;let n=0;for(const m of d.ms)if(m.d)n=Math.max(n,m.n);for(const k of Object.keys(S.log||{}))if(k>=droFrom()){const r=logOf(k).dr;if(r&&+r.ms>n)n=+r.ms}return Math.min(n,d.ms.length)}
const w16Nb=m=>qnFmt(m).replace(/ /g,'\u00a0');
function droRow(ed){const t=todayKey(),D=droDay(t),d=dro();if(!D)return'';const r=logOf(t).dr,op=w16open==='dr'&&!r,j=d.days.indexOf(D)+1,f=w16dr||{},n=f.ms!=null?f.ms:droMs();
  return `<div class="x-row x-go c-row${r?' done':''}" id="dr"><span class="lv">${x13ic('drone')}</span><button type="button" class="tx" data-w16="dr" aria-expanded="${op}" ${r?'disabled':''}>${esc(D.t)}<small>Drone day ${j} of ${d.days.length}, ${r?`milestone ${r.ms}`+(r.min?', '+w16Nb(r.min):''):w16Nb(D.min)}</small></button>${r?w16Up('dr')+(ed?'<button type="button" class="x-soft c-un" data-w16un="dr">Undo</button>':''):`<span class="x-soft">${op?'Close':'Open'}</span>`}
   ${op?`<div class="c-pan"${w16Pan()}><ol class="c-ses">${D.s.map(s=>`<li>${esc((d.ses[s]||{}).t||'Session '+s)}<span>${(d.ses[s]||{}).min||''} min</span></li>`).join('')}</ol>
    ${w16how!=null?droForm()
    :`<div class="x-btns"><button type="button" class="x-btn" data-wincopy="${esc(`Drone day ${j}, sessions ${D.s.join(', ')}. Give me the first one in full, then wait for my report.`)}">Copy for Claude</button><button type="button" class="x-btn q" data-w16log="dr">Log it</button></div>`}</div>`:''}</div>`}
/* v63: which session is finished, which is half done. drone.json `st` {session:'y'|'p'|'n'} is what the planner knows; the log's dr.ses wins, day by day */
const DROV={y:1,p:.5,n:0};
function droSt(k){const d=dro();if(!d)return{};const o=Object.assign({},d.st);for(const j of Object.keys(S.log||{}).sort())if(j>=droFrom()&&(!k||j<k))Object.assign(o,(logOf(j).dr||{}).ses);return o}
/* what he can log on day k: sessions left open before it, then the day's own */
function droOpen(k,nums){const d=dro();if(!d)return[];const st=droSt(k),D=droDay(k),own=(D?D.s:[]).concat(nums||[]).map(String),ses=Object.keys((logOf(k).dr||{}).ses||{}),past=[];for(const x of d.days||[])if(x.d<k)for(const s of x.s)past.push(String(s));
  const carry=Object.keys(d.ses||{}).filter(s=>(st[s]==='p'||st[s]==='n')&&(past.includes(s)||st[s]==='p'));return[...new Set(carry.concat(own,ses))].filter(s=>d.ses[s]&&(st[s]!=='y'||ses.includes(s)))}
function droForm(k,nums){k=k||todayKey();const d=dro();if(!d)return'';const D=droDay(k)||{min:90,s:nums||[]},r=logOf(k).dr||{},f=w16dr||{},n=f.ms!=null?f.ms:r.ms!=null?+r.ms:droMs(),se=Object.assign({},r.ses,f.ses),Q=droOpen(k,nums);
  return `<div class="c-form"><h4>How far did you get?</h4><div class="c-sx">${Q.map(s=>`<div role="group" aria-label="${esc(d.ses[s].t)}"><p>${esc(d.ses[s].t)}<small>Session ${s}, ${w16Nb(d.ses[s].min)}</small></p><span>${[['y','Done'],['p','Part'],['n','Not yet']].map(x=>`<button type="button" data-w16ses="${s}|${x[0]}" aria-pressed="${se[s]===x[0]}">${x[1]}</button>`).join('')}</span></div>`).join('')}</div>
      <h4><label for="w16-ms">Last milestone that passed its test</label></h4><div class="s-step"><button type="button" class="x-btn q" data-w16ms="-1" aria-label="One less">−</button><input type="number" inputmode="numeric" id="w16-ms" min="0" max="${d.ms.length}" value="${n}"><button type="button" class="x-btn q" data-w16ms="1" aria-label="One more">+</button></div><p class="x-soft" id="w16-mt">${esc(droMt(n))}</p>
      <h4><label for="w16-m">Minutes</label></h4><div class="s-step"><button type="button" class="x-btn q" data-w16add="-15" aria-label="15 minutes less">−</button><input type="number" inputmode="numeric" id="w16-m" min="5" max="600" value="${f.min!=null?f.min:r.min||D.min}"><button type="button" class="x-btn q" data-w16add="15" aria-label="15 minutes more">+</button></div>
      <input type="text" id="w16-n" maxlength="140" placeholder="What broke, and what’s next?" aria-label="What broke, and what’s next?" value="${esc(f.note!=null?f.note:r.note||'')}"><button type="button" class="x-btn c-save" data-w16save="dr" data-k="${k}">Save</button></div>`}
/* the drone day ticks the rungs that name its sessions: finished work first fills the Base, then the next one. The planned minutes put in count as the whole Base; a part pays its share */
function droPay(k,L){const d=dro(),r=L.dr,M0=planFor(k).tracks.mind||{};if(!r||!r.ses)return;let c=0;for(const s in r.ses)if(d.ses[s])c+=d.ses[s].min*DROV[r.ses[s]];let v=(L.lv||{}).mind||0,from=v;const keys=[];
  LV.forEach((l,ix)=>{const n=droNums(M0[l]);if(!n.length)return;const need=n.reduce((a,s)=>a+((d.ses[s]||{}).min||45),0),key=ix?'mind.'+l:'mind';let f=Math.min(1,c/need);const full=ix===0&&f<1&&f>0&&r.min>=need;c=Math.max(0,c-need);if(v>ix)return;
    if((f>=.995||full)&&v===ix)v=ix+1;if(f>0&&(f<.995||v<=ix)){L.pt=L.pt||{};L.pt[key]={f:Math.min(.99,Math.round(100*f)/100),at:r.at,dr:1};if(full)L.pt[key].full=1;keys.push(key)}});
  if(v>from){L.lv=L.lv||{};L.lv.mind=v;r.up=[from,v]}if(keys.length)r.pt=keys}
function droUn(L){const r=L.dr;if(!r)return;if(r.up&&((L.lv||{}).mind||0)===r.up[1]){if(r.up[0])L.lv.mind=r.up[0];else delete L.lv.mind}for(const q of r.pt||[])if(((L.pt||{})[q]||{}).dr)delete L.pt[q];if(L.pt&&!Object.keys(L.pt).length)delete L.pt;delete L.dr}
const droMt=n=>{const d=dro();return n?d.ms[n-1].t:'None yet'};
function w16Rows(){const o=x13Day();return codRows(o.ed)+droRow(o.ed)}

/* ---- the Board: three views under one title ---- */
function w16Seg(){const f=w16On('seg',360),i=W16S.findIndex(x=>x[0]===w16sub);return `<div class="c-seg" role="tablist" aria-label="Board"><i class="c-bar${f?' go':''}" style="--i:${i};--f:${f?f.from:i}${f?';'+w16Dl(f):''}"></i>${W16S.map(([k,n])=>`<button type="button" role="tab" id="w16t-${k}" data-w16sub="${k}" aria-selected="${w16sub===k}" tabindex="${w16sub===k?0:-1}">${n}</button>`).join('')}</div>`}
function w16Board(M2){const h=brdHTML(M2),i=h.indexOf('</div>')+6; /* the hero comes first, then the switch, then the view */
  return h.slice(0,i)+w16Seg()+`<div role="tabpanel" aria-labelledby="w16t-${w16sub}">${w16sub==='code'?codBoard():w16sub==='drone'?droBoard():h.slice(i)}</div>`}
/* the gate as a Go board: one point per problem, a stone per solve */
const w16Cols=n=>n<=35?7:n<=60?10:n<=110?11:n<=200?15:19;
function codGoban(goal,G,base){const c=w16Cols(goal),r=Math.ceil(goal/c),u=380/c,H=r*u,fx=w16On('go',5200),won=fx&&base+G.length>=goal&&fx.from<goal,p=i=>[(i%c+.5)*u,(Math.floor(i/c)+.5)*u],R=Math.min(15,u*.36),n=base+G.length;let s='';
  for(let i=0;i<c;i++)s+=`<path style="--k:${i}" d="M${((i+.5)*u).toFixed(1)} 0V${H.toFixed(1)}"/>`;for(let j=0;j<r;j++)s+=`<path style="--k:${j}" d="M0 ${((j+.5)*u).toFixed(1)}H380"/>`;
  let o='';for(let i=0;i<Math.min(goal,n);i++){const[x,y]=p(i),e=G[i-base];o+=i<base?`<circle class="b" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(R*.42).toFixed(1)}"/>`:`<g class="${e.how}${w16pick===i?' on':''}${fx&&i>=fx.from?` land" style="${w16Dl(fx,500+110*Math.min(12,i-fx.from))}`:''}" data-w16st="${i}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(e.how==='u'?R*.66:R).toFixed(1)}"/></g>`}
  if(n<goal){const[x,y]=p(n);o+=`<circle class="n" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`}const[gx,gy]=p(goal-1);if(n<goal-1)o+=`<circle class="g" cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${(R*.8).toFixed(1)}"/>`;
  return `<svg class="c-go" id="w16go" viewBox="0 0 380 ${H.toFixed(1)}" data-c="${c}" data-b="${base}" data-n="${n}" role="img" aria-label="${n} of ${goal} problems solved. The full list is under Every solve."><defs><radialGradient id="w16g" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#d9d3c7"/><stop offset="1" stop-color="#8e887d"/></radialGradient></defs><g class="l${won?' won" style="'+w16Dl(fx,1000+110*Math.min(12,n-1-fx.from)):''}">${s}</g>${o}</svg>`}
function w16Rul(v,g,t){const p=g?Math.min(100,100*v/g):0;return `<div class="x-paper c-gate${v>=g?' won':''}" style="--s:${p.toFixed(1)}%;--t:100%"><b>${v>=1000?v.toLocaleString('en-IN'):v}</b><span>${esc(t)}</span><em>${g>=1000?g.toLocaleString('en-IN'):g}</em></div>`}
function codBoard(){const c=cod();if(!c)return'<p class="x-soft">The coding plan hasn’t synced yet. Pull to sync.</p>';const t=todayKey(),G=codSolved(),base=codBase(),st=(c.stages||[]).find(s=>s.n===c.stage)||{},gt=((c.status||{}).gate||{}).lc||[],sv=gt.find(g=>g[2]==='solved'),goal=sv?sv[0]:0,n=base+G.length,V=(c.level||{}).lc||0,RK=c.rank_at_rating||{};
  w16New('go',n);let h=`<section><h2 class="x-h">${esc(st.t||'Coding')} <span>${st.to?'gate by '+esc(fmtDM(st.to)):''}</span></h2><p class="x-soft">${goal?`${n} of ${goal} problems. ${n>=goal?'This part of the gate is open.':`${goal-n} to go before the next level opens.`}`:'This gate is about your contest rating, not a count.'}</p>${goal?codGoban(goal,G,base):''}
   <p class="x-soft c-cap" id="w16cap" aria-live="polite">${w16Cap(G,base)}</p><div class="c-key"><span>${w16St('s')}Alone</span><span>${w16St('h')}With help</span><span>${w16St('u')}Not said</span></div>
   ${gt.filter(g=>g[2]!=='solved').map(g=>w16Rul(/^coding days/.test(g[2])?Math.max(g[1],codDays(18)):g[1],g[0],g[2])).join('')}</section>`;
  /* level: where he stands on the way to the top 100. The red point slides there from where he last saw it */
  const lm=w16Due('lv',V,1500);
  const lo=1200,hi=3100,at=x=>(100*(Math.max(lo,Math.min(hi,x))-lo)/(hi-lo)).toFixed(1),rat=((c.rating||{}).lc||[]),marks=Object.keys(RK).filter(k=>/^\d+$/.test(k)).map(k=>[+k,RK[k]]).filter(x=>[10000,1000,100].includes(x[1]));
  h+=`<section class="x-sec"><h2 class="x-h">Level <span>LeetCode</span></h2><div class="c-lv"><b>${V}</b><p>${rat.length>=3?`Contest rating ${rat[rat.length-1].r}. Your level blends it with your last problems.`:'An estimate from the problems you solve. After 3 contests it follows your real rating.'}</p></div>
   <div class="c-rul"${lm.at} role="img" aria-label="Level ${V}. ${marks.map(m=>`Top ${m[1].toLocaleString('en-IN')} is ${m[0]}`).join('. ')}"><i class="mv" style="--x:${at(V)}%;--f:${at(lm.from)}%"></i>${marks.map(m=>`<b style="--x:${at(m[0])}%"><span>${m[0]}<small>top ${m[1].toLocaleString('en-IN')}</small></span></b>`).join('')}</div>${rat.length>=3?codLine(rat,(gt.find(g=>g[2]==='contest rating')||[])[0]):''}</section>`;
  h+=craSec()+codTopics(c)+codCon(c)+codNext(c,t)+codCf(c,t)+codSoon(c,t);
  const L=codLog().slice().reverse();if(L.length)h+=x13Fold('c-all',`Every solve and try, ${L.length}`,`<div class="w-rows">${L.slice(0,60).map(w16Line).join('')}</div>`);
  return h+`<div class="x-links c-docs">${c.roadmap?`<a class="x-link" href="${esc(c.roadmap)}" target="_blank" rel="noopener">LeetCode roadmap</a>`:''}${(c.codeforces||{}).roadmap?`<a class="x-link" href="${esc(c.codeforces.roadmap)}" target="_blank" rel="noopener">Codeforces roadmap</a>`:''}</div>`}
const w16Line=e=>`<div class="w-row"><span class="tx">${esc(e.t||'Problem '+e.id)}<small>${esc(w16Nm(e))}, ${esc(fmtDM(e.d))}, ${W16H[e.how].toLowerCase()}${e.min?', '+e.min+' min':''}</small></span>${w16St(e.how)}</div>`;
function w16Cap(G,base){if(w16pick==null)return G.length?'Tap a stone to see the problem.':'The small stones are the problems you had before this plan.';const e=G[w16pick-base];return e?`${esc(e.t||e.id)}, ${esc(fmtDM(e.d))}, ${W16H[e.how].toLowerCase()}${e.min?', '+e.min+' min':''}`:'Solved before this plan.'}
/* rating after each contest, with the gate as a red line */
function codLine(R,g){const L=R.slice(-20),v=L.map(x=>x.r).concat(g||[]),a=Math.min(...v)-30,b=Math.max(...v)+30,X=i=>6+368*i/Math.max(1,L.length-1),Y=r=>100-90*(r-a)/(b-a)-4,m=w16Due('rt',R.length,1900),o=Math.max(1,L.length-Math.max(0,R.length-m.from)),P=(i,j)=>'M'+L.slice(i,j).map((x,q)=>X(i+q).toFixed(1)+' '+Y(x.r).toFixed(1)).join('L');
  return `<svg class="c-line"${m.at} viewBox="0 0 380 104" role="img" aria-label="Contest rating, from ${L[0].r} to ${L[L.length-1].r} over ${L.length} contests">${g?`<path class="g" d="M0 ${Y(g).toFixed(1)}H380"/>`:''}<path d="${P(0,o)}"/>${o<L.length?`<path class="mv" pathLength="1" d="${P(o-1,L.length)}"/>`:''}<circle${o<L.length?' class="mv"':''} cx="${X(L.length-1).toFixed(1)}" cy="${Y(L[L.length-1].r).toFixed(1)}" r="5"/></svg>${g?`<p class="x-soft">Last ${L.length} contests. The red line is the gate, ${g}.</p>`:''}`}
const W16T={shaky:'Shaky',rusty:'Rusty',learning:'Learning',ok:'Fair',solid:'Solid'},W16TN={shaky:'You needed help on most of these. You get extra ones until it holds.',rusty:'You were good at this, but it has been over 30 days. A mixed problem will bring it back.',learning:'Fewer than 3 tries so far.',ok:'Mostly alone. Not automatic yet.',solid:'Alone, again and again. You skip to the hardest ones.'};
function codTopics(c){const T0=c.topics||{},o=['shaky','rusty','learning','ok','solid'],K=Object.keys(T0).sort((a,b)=>o.indexOf(T0[a].st)-o.indexOf(T0[b].st)||T0[a].score-T0[b].score);if(!K.length)return'';
  const L=codLog().slice().reverse(),row=k=>{const x=T0[k],E=L.filter(e=>e.f===k).slice(0,5);return x13Fold('ct-'+k.replace(/\W+/g,''),`<span class="brd-top c-top t-${x.st}"><b>${esc(k)}</b><i class="s-m" style="--p:${Math.round(100*x.score)}%"></i><em>${W16T[x.st]||''}</em></span>`,`<p class="x-soft">${W16TN[x.st]||''}</p><div class="w-rows">${E.map(w16Line).join('')}</div>`).replace('x-fold','s-fold')};
  return `<section class="x-sec"><h2 class="x-h">Topics <span>${K.filter(k=>T0[k].st==='solid').length} solid, ${K.length} met</span></h2><p class="x-soft">Weakest first. The bar is how often you solve them alone.</p>${K.slice(0,6).map(row).join('')}${K.length>6?x13Fold('ct-more',`${K.length-6} more topics`,K.slice(6).map(row).join('')):''}</section>`}
function codCon(c){const L=((c.contests||{}).log||[]).filter(x=>x.solved!=null).slice(-3).reverse(),f=(c.contests||{}).first;if(!L.length)return'';
  return `<section class="x-sec"><h2 class="x-h">Contests <span>${((c.contests||{}).log||[]).length} so far</span></h2>${L.map(x=>`<div class="x-paper c-con"><b>${esc(fmtDM(x.d))}</b><span>${[1,2,3,4].map(i=>w16St(i<=x.solved?'s':'o')).join('')}</span><em>${x.rating||''}</em></div>`).join('')}</section>`}
function codNext(c,t){const L=(c.week||[]).filter(w=>w.d>t).slice(0,7);if(!L.length)return'';const wd=k=>new Date(k+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric'});
  return `<section class="x-sec"><h2 class="x-h">Coming up <span>redone every night</span></h2><div class="c-days">${L.map(w=>`<div class="${w.lock&&!w.items.length?'off':''}"><b>${esc(wd(w.d))}</b><p>${w.contest?w16St('n')+'LeetCode contest, 8:00 am':w.items.length?w.items.map(x=>esc(x.t)).join('<br>'):esc(w.lock?w.lock[0].toUpperCase()+w.lock.slice(1):'Nothing planned')}${w.round?'<br>'+w16St('n')+esc(w.round):''}</p><span>${w.min?w.min+' min':''}</span></div>`).join('')}</div></section>`}
function codCf(c,t){const f=c.codeforces||{},V=(c.level||{}).cf||0,g=((c.status||{}).gate||{}).cf||[],l=(f.levels||[]).find(x=>x.n===f.level)||{};if(t<(f.start||'9'))return'';
  return `<section class="x-sec"><h2 class="x-h">Codeforces <span>${esc(l.t||'')}, level ${V}</span></h2>${g.map(x=>w16Rul(x[1],x[0],x[2])).join('')}</section>`}

function codSoon(c,t){const o=[],K=c.contests||{},f=c.codeforces||{};if(!Object.keys(c.topics||{}).length)o.push('Topics after your first solve');if(!(K.log||[]).some(x=>x.solved!=null)&&K.first)o.push('contests from '+fmtDM(K.first));if(f.start&&t<f.start)o.push('Codeforces from '+fmtDM(f.start));if(!o.length)return'';
  const s=o.join(', ');return `<p class="x-soft c-soon">Still to open: ${esc(s[0].toLowerCase()+s.slice(1)).replace(/^codeforces/,'Codeforces')}.</p>`}

/* ---- the drone, drawn in 12 strokes: each milestone lights the part it earns ---- */
function droFig(n){const on=i=>i<=n?'on':i===n+1?'nx':'',fx=w16On('ms',9000),g=(i,s)=>{const nw=fx&&i>fx.from&&i<=n;return `<g class="${on(i)}${nw?' draw':''}"${nw?` style="--d:${Math.round(600+650*(i-fx.from-1)-(Date.now()-fx.at))}ms"`:''}>${nw?s.replace(/<(path|circle|rect) (?!class)/g,'<$1 pathLength="1" '):s}</g>`},A=[[98,98],[222,98],[98,222],[222,222]];
  return `<svg class="c-dr" viewBox="0 0 320 320" role="img" aria-label="Drawing of the drone. ${n} of 12 parts are lit."><g class="ax"><path d="M160 8V312M8 160H312"/></g>
   ${g(12,'<circle cx="160" cy="160" r="150"/>')}
   ${g(8,'<path d="M160 20V60M160 260V300M20 160H60M260 160H300M154 26l6-8 6 8M294 154l8 6-8 6"/>')}
   ${g(7,'<path d="M14 306l10-24 16 16zM306 306l-10-24-16 16zM30 290L112 208M290 290L208 208"/>')}
   ${g(9,'<path d="M52 72V52H72M248 52H268V72M268 248V268H248M72 268H52V248"/>')}
   ${g(5,A.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="34"/>`).join(''))}
   ${g(4,'<path d="M136 136L98 98M184 136L222 98M136 184L98 222M184 184L222 222"/>')}
   ${g(3,A.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7"/>`).join('')+'<path d="M134 142a8 8 0 018-8h36a8 8 0 018 8v36a8 8 0 01-8 8h-36a8 8 0 01-8-8z"/>')}
   ${g(1,'<rect x="147" y="147" width="26" height="26"/><path d="M152 147v-5M160 147v-5M168 147v-5M152 178v-5M160 178v-5M168 178v-5"/>')}
   ${g(2,'<circle cx="160" cy="160" r="6"/><path d="M160 151v-1M169 160h1M160 169v1M151 160h-1"/>')}
   ${g(6,'<path d="M160 134C160 112 150 106 160 88S172 62 160 44"/>')}
   ${g(10,'<circle cx="262" cy="160" r="5"/><path class="d" d="M186 160H254"/>')}
   ${g(11,'<path d="M262 178v22M254 186h16M262 200l-7 14M262 200l7 14"/>')}${n>=3?`<g class="pr">${A.map(([x,y])=>`<path d="M${x-26} ${y}H${x+26}"/>`).join('')}</g>`:''}</svg>`}
function droBoard(){const d=dro();if(!d)return'<p class="x-soft">The drone plan hasn’t synced yet. Pull to sync.</p>';const t=todayKey(),n=droMs(),N=d.ms.length,P=d.phase||{},hold=droWait();w16New('ms',n);const nx=(d.days||[]).find(x=>x.d>=t&&!logOf(x.d).dr),W=d.wait;
  let h=`<section><h2 class="x-h">${esc(P.t)} <span>Phase ${P.n}, ${esc(fmtDM(P.from))} to ${esc(fmtDM(P.to))}</span></h2><p class="x-soft">${n} of ${N} milestones. Each one lights a part of the drone.</p>${droFig(n)}<p class="c-ml"><small>${n>=N?'Phase done':'Next, milestone '+(n+1)}</small>${esc(n>=N?P.boss:d.ms[n].t)}</p>
   ${hold?`<p class="s-load"><b>Waiting on: ${esc(W.t.replace(/^The /,'the '))}</b>${W.by?(W.by>=t?'Due by '+esc(fmtDM(W.by))+'. Tell a chat when it lands and the drone days start.':'It was due '+esc(fmtDM(W.by))+'. Chase it, then tell a chat the new date.'):''}</p>`:''}</section>`;
  if(nx&&n<N)h+=`<section class="x-sec"><h2 class="x-h">Next session <span>${hold?'when the box lands':esc(fmtLong(nx.d))}</span></h2><p class="c-nt">${esc(nx.t)}</p><ol class="c-ses">${nx.s.map(s=>`<li>${esc((d.ses[s]||{}).t||'Session '+s)}<span>${(d.ses[s]||{}).min||''} min</span></li>`).join('')}</ol></section>`;
  h+=craSec('drone');
  h+=x13Fold('c-ms',`All ${N} milestones`,`<div class="w-rows c-ms">${d.ms.map(m=>`<div class="w-row${m.n<=n?' got':''}"><span class="tx">${esc(m.t)}${m.d?`<small>${esc(fmtDM(m.d))}</small>`:''}</span>${w16St(m.n<=n?'s':m.n===n+1?'n':'o')}</div>`).join('')}</div>`);
  const L=Object.keys(S.log||{}).filter(k=>logOf(k).dr).sort().reverse().map(k=>({d:k,...logOf(k).dr}));if(L.length)h+=`<section class="x-sec"><h2 class="x-h">Build log</h2><div class="w-rows">${L.slice(0,5).map(e=>`<div class="w-row"><span class="tx">${esc(e.note||'No note')}<small>${esc(fmtDM(e.d))}, milestone ${e.ms}${e.min?', '+qnFmt(e.min):''}</small></span></div>`).join('')}</div></section>`;
  return h+`<section class="x-sec"><h2 class="x-h">The way to the swarm</h2><ol class="c-way">${(d.skills||[]).map((s,i)=>`<li class="${i<d.skill?'got':i===d.skill?'now':''}">${esc(s)}</li>`).join('')}</ol></section>`}

/* ---- Main: coding and the drone take their own turn in the Next queue ---- */
function w16Q(t,L){const o=[];const W=codDay(t);
  if(W&&!codIsRung(t)){W.items.forEach(x=>{const e=codOf(t,x);o.push({id:'c-'+x.s+'-'+x.id,kind:'cod',track:'cod',slot:'day',pr:1,min:x.min,title:x.t,sub:`${w16Nm(x)}. ${x.k==='back'?'From memory':'25 min on your own, then one hint'}.`,done:!!e,x})});
    if(W.contest&&new Date().getHours()<10)o.push({id:'c-contest',kind:'codc',track:'cod',slot:'morning',pr:1,min:90,title:'LeetCode Weekly Contest',sub:'8:00 to 9:30 am, live. No help until it ends.',done:false})}
  const D=droDay(t);if(D)o.push({id:'c-drone',kind:'drone',track:'drone',slot:'day',pr:1,min:D.min,title:D.t,sub:`Drone day ${dro().days.indexOf(D)+1} of ${dro().days.length}.`,done:!!L.dr});
  return o}
function w16QAct(x){return x.kind==='cod'?`<a class="x-btn" href="${esc(x.x.u)}" target="_blank" rel="noopener" data-w16go="c-${x.x.s}${esc(x.x.id)}">Open problem</a><button class="x-btn q" data-w16main="c-${x.x.s}${esc(x.x.id)}">Log it</button>`:x.kind==='codc'?'<a class="x-btn" href="https://leetcode.com/contest/" target="_blank" rel="noopener">Open contest</a>':'<button class="x-btn" data-w16main="dr">Open the session</button>'}

/* ---- taps ---- */
function w16Item(id){return codItems(todayKey()).find(x=>'c-'+x.s+x.id===id)||null}
function w16To(k){w16fx.seg={at:Date.now(),from:W16S.findIndex(x=>x[0]===w16sub)};w16sub=k;w16pick=null;history.replaceState(x13st,'','#mind/study'+(k==='study'?'':'/'+k));render()}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q('[data-w16sub]')){if(b.dataset.w16sub!==w16sub){SFX.play('hit');const go=()=>{w16To(b.dataset.w16sub);const n=$('#w16t-'+w16sub);if(n)n.focus({preventScroll:true})};go()}return}
  if(b=q('[data-w16]')){const id=b.dataset.w16;w16open=w16open===id?null:id;w16how=null;w16dr=null;w16Quiet();if(w16open)w16fx.pan={at:Date.now()};SFX.play('hit');render();return}
  if(b=q('[data-w16go]')){const x=w16Item(b.dataset.w16go);if(x&&!codMin(x))try{localStorage.setItem(w16Key(x),Date.now())}catch(z){}w16open=b.dataset.w16go;setTimeout(render,400);return}
  if(b=q('[data-w16log]')){w16open=b.dataset.w16log;w16how='';w16Quiet();render();return}
  if(b=q('[data-w16how]')){const i=w16E('#w16-m'),v=i&&i.value;w16how=b.dataset.w16how;w16Quiet();SFX.play('hit');render();const n=w16E('#w16-m');if(n&&v)n.value=v;const p=$(`[data-w16how="${w16how}"]`);if(p)p.focus({preventScroll:true});return}
  if(b=q('[data-w16add]')){const i=w16E('#w16-m');if(i)i.value=Math.max(+i.min,Math.min(+i.max,(+i.value||0)+(+b.dataset.w16add)));w16Keep();SFX.play('hit');return}
  if(b=q('[data-w16ses]')){const[n,v]=b.dataset.w16ses.split('|');w16Keep();w16dr=w16dr||{};w16dr.ses=Object.assign({},w16dr.ses,{[n]:v});b.parentElement.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));SFX.play(v==='y'?'xp':'hit',3);return}
  if(b=q('[data-w16ms]')){const i=w16E('#w16-ms');if(i){i.value=Math.max(0,Math.min(+i.max,(+i.value||0)+(+b.dataset.w16ms)));w16E('#w16-mt').textContent=droMt(+i.value);w16Keep()}SFX.play('hit');return}
  if(b=q('[data-w16save]')){const id=b.dataset.w16save,t=todayKey(),i=w16E('#w16-m'),m=Math.round(+((i||{}).value));if(!(m>=1&&m<=600)){toast('Enter the minutes');return}
    if(id==='dr'){const dk=b.dataset.k||t,ses=Object.assign({},(logOf(dk).dr||{}).ses,(w16dr||{}).ses),ms=Math.max(0,Math.min(dro().ms.length,Math.round(+(w16E('#w16-ms')||{}).value)||0)),note=(w16E('#w16-n')||{}).value.trim(),was=droMs(),x0=craToday();w16open=w16how=w16dr=null;d17pt=null;ptClose();w16Quiet();w16fx.row={at:Date.now(),id,x0};setLog(dk,L=>{droUn(L);L.dr={ms,min:m,at:new Date().toISOString()};if(note)L.dr.note=note;if(Object.keys(ses).length){L.dr.ses=ses;droPay(dk,L)}});SFX.play(ms>was?'base':'sys');const gx=craToday()-x0;toast((ms>was?`Milestone ${ms} lit.`:'Drone day logged.')+(gx>0?` +${gx} XP`:''));return}
    const x=w16Item(id),h=w16how;if(!x||!h)return;const x0=craToday();w16open=w16how=null;w16Quiet();w16fx.row={at:Date.now(),id,x0};try{localStorage.removeItem(w16Key(x))}catch(z){}
    setLog(t,L=>{L.cod=(Array.isArray(L.cod)?L.cod:[]).filter(c=>!(c.s===x.s&&String(c.id)===String(x.id)));const e={s:x.s,id:String(x.id),how:h,min:m,t:x.t,f:x.f,at:new Date().toISOString()},l=+(((cod()||{}).level)||{})[x.s];if(x.r)e.r=x.r;if(l)e.l=l;if(x.k==='back')e.b=1;L.cod.push(e)});const gx=craToday()-x0;
    SFX.play(h==='s'?'base':'sys');toast((h==='s'?'Alone. A full stone.':h==='h'?'Logged. It comes back in 3 days.':'Logged. An easier one comes first.')+(gx>0?` +${gx} XP`:''));return}
  if(b=q('[data-w16un]')){const id=b.dataset.w16un;w16Quiet();setLog(todayKey(),L=>{if(id==='dr')droUn(L);else{L.cod=(L.cod||[]).filter(c=>'c-'+c.s+c.id!==id);if(!L.cod.length)delete L.cod}});SFX.play('hit');return}
  if(b=q('[data-w16main]')){const id=b.dataset.w16main;w16open=id;w16how=id==='dr'?null:'';x13Go('mind/today');let n=0;const iv=setInterval(()=>{const el=document.getElementById(id);if(el&&el.offsetParent&&!OP){el.scrollIntoView({block:'center',behavior:PCALM()?'auto':'smooth'});clearInterval(iv)}if(++n>60)clearInterval(iv)},150);return}
  if(b=q('#w16go')){const r=b.getBoundingClientRect(),c=+b.dataset.c,u=r.width/c,i=Math.floor((e.clientY-r.top)/u)*c+Math.floor((e.clientX-r.left)/u);w16pick=i<+b.dataset.n&&i!==w16pick?i:null;w16Quiet();SFX.play('hit');render();return}});
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('[data-w16sub]');if(!b||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const i=W16S.findIndex(x=>x[0]===w16sub),k=W16S[(i+(e.key==='ArrowRight'?1:2))%3][0];w16To(k);$('#w16t-'+k).focus({preventScroll:true})});
function w16Keep(){const v=s=>{const i=$(s);return i?i.value:null};if(w16E('#w16-ms'))w16dr={ses:(w16dr||{}).ses,ms:+v('#w16-ms')||0,min:v('#w16-m'),note:v('#w16-n')}}
document.addEventListener('input',e=>{if(/^w16-/.test(e.target.id||''))w16Keep()});
/* coming back from LeetCode refreshes the clock line */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&w16open&&view==='mind'&&w16how==null)render()});
/* for src/tests/test_v61.py */
window.w16Debug=()=>{const t=todayKey(),L=logOf(t);return{sub:w16sub,ms:droMs(),items:codItems(t).map(x=>({s:x.s,id:x.id,t:x.t})),base:+(((cod()||{}).start)||{}).solved||0,log:{lv:L.lv,cod:L.cod,dr:L.dr},craft:craft(),cx:craToday(),need:['D','C','B','A','S'].map(craNeed),life:rust().life,xp:JSON.stringify([rust().rx,trackXP(t,'mind',((L.lv||{}).mind)||0)])}};
window.w16Fn={rust,rRun,craft,craNeed,craDay,craPts,monday,add,craMsBefore,codLog,render:()=>render(),get S(){return S}};
