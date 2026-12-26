/* ===================== SETS AND THE BOARD (v60, Dec 23, 2026, his "Build") =====================
   Study counts itself. A study chat ends each set with a receipt in sets/<date>.json (Claude-owned); the app adds them up, fills the Base bar,
   ticks the rung when its number is reached (plan rung `q`: 23, 35, 45) and shows what comes next. He can also type the day's number (L.mq).
   A day with no receipt, no tick and no number is "unconfirmed": the app asks, and it costs nothing until he answers.
   mind/board.json (Claude-owned): why, day (study minutes), run {course, n, from, base, total, finish}, next, courses[{id, n, exam, topics[{id, n, w, core, types[[id, name]]}]}].
   sets/<date>.json: {sets:[{id, at, kind:'set'|'talk'|'test'|'contest', course, t, n, solo, help, miss, min, guess, mem, mix, slip, ty:[[typeId, 's'|'h'|'m', sure]], next:{t, q:[from,to]}}]}.
   Numbers: settings mind2 {from, ask, q, xp, set}. Rules: data README, "Sets, receipts and the Board". */
const MQDEF={q:[23,35,45],xp:[3,2,2],set:45,pace:12,gap:4,first:3,max:60,last:4};
var TYC=null;
function MQ(){const s=(cfg()||{}).mind2;return s&&s.from?Object.assign({},MQDEF,s):null}
function mqOn(k){const s=MQ();return !!s&&(k||todayKey())>=s.from}
function brd(){return S.mbd&&typeof S.mbd==='object'&&S.mbd.run?S.mbd:null}
function setsOf(k){const o=(S.sets||{})[k];return o&&Array.isArray(o.sets)?o.sets:[]}
/* this day's question goals from its plan, or null on a day that isn't counted in questions */
function mqGoals(k){const m=planFor(k).tracks.mind||{};return m.b&&+m.b.q>0?LV.map(l=>+((m[l]||{}).q)||0):null}
function mqN(k,Lo){const L=Lo||logOf(k),a=setsOf(k).reduce((x,s)=>x+((s.kind||'set')==='set'||s.kind==='test'?+s.n||0:0),0);return Math.max(a,L.mq&&L.mq.n!=null?+L.mq.n||0:0)}
/* v63: part-done work (his word, Dec 26, 2026: "only 30% XP should be assigned for half the work but there should be some reward").
   log/<day>.json `pt` = {key: {f, pg, of, full, xp, at}}. key = a track for its Base, track.p1 or track.p2 for a bonus rung, or a White Room run's id.
   f = the share done; a page he reached (pg of `of`) gives f; full = he put in the whole planned time, so the Base is ticked but the work is not finished.
   Half the work pays 30%: share ^ 1.737. A part-done Base still counts as missed if it stays that way; its cost shrinks by the share. */
const PTFROM='2026-12-26',PTK=/^(mind|body|look)(\.p[12])?$/,ptOf=(L,id)=>{const x=((L||{}).pt||{})[id];return x&&+x.f>0?Math.min(.99,+x.f):0},ptC=f=>f>=1?1:f>0?Math.pow(f,Math.log(.3)/Math.log(.5)):0,ptR=x=>Math.round(10*x)/10;
/* the XP of the rung he is in the middle of */
function ptRung(k,id,v){if(v>=3)return 0;const f=ptOf(logOf(k),v<1?id:id+'.'+LV[v]);if(!f)return 0;const lv=(planFor(k).tracks[id]||{})[LV[v]];return lv&&!lv.rest?ptR(mqXpOf(id,k,lv,v)*ptC(f)):0}
/* a White Room run over several days: each day pays what it added, the last one the rest */
function ptBefore(k,id){let m=0;for(let j=1;j<=13;j++)m=Math.max(m,ptC(ptOf(logOf(add(k,-j)),id)));return m}
function wrXpDay(k,L){const c=y=>Math.max(0,Math.min(4,+y||0)),W=(L||{}).wr||{},Q=(L||{}).pt||{};let a=0;for(const id in W)a+=c(W[id])*(1-ptBefore(k,id));for(const id in Q)if(!PTK.test(id)&&W[id]==null)a+=c(Q[id].xp||1)*Math.max(0,ptC(ptOf(L,id))-ptBefore(k,id));return ptR(a)}
/* f = the share of the Base done (1 = done); unc = nobody has said yet */
function mqState(k,Lo){const s=MQ();if(!s||k<s.ask)return{n:0,f:0,unc:false};const L=Lo||logOf(k),v=(L.lv||{}).mind||0,g=mqGoals(k),n=mqN(k,L),b=planFor(k).tracks.mind||{};
  if(v>=1)return{n,f:1,unc:false};const f=Math.max(ptOf(L,'mind'),g?Math.min(1,n/g[0]):L.mq&&L.mq.y?1:0);
  const known=ptOf(L,'mind')>0||!!L.mq||setsOf(k).length>0||!!(L.skip||{}).mind||!!((b.b||{}).rest)||(L.sick&&L.sick.k==='fever');return{n,f,unc:k<todayKey()&&!known}}
function mqMissed(k){const s=MQ();if(!s||k<s.ask)return false;const x=mqState(k),L=logOf(k),b=(planFor(k).tracks.mind||{}).b||{};return !x.unc&&x.f<1&&!(L.skip||{}).mind&&!b.rest&&!(L.sick&&L.sick.k==='fever')}
/* what a rung is worth: Mind pays 3, 2, 2 from v60; everything else by its stakes, as before */
function mqXpOf(id,k,lv,ix){const s=MQ();return id==='mind'&&s&&k>=s.from?s.xp[ix]:xpOfLv(lv,ix)}
function trackXP(k,id,v){const pt=planFor(k).tracks[id]||{};
  if(id==='mind'&&mqOn(k)){const s=MQ();if(v<1){const x=mqState(k);return x.f>0?ptR(s.xp[0]*(k>=PTFROM?ptC(x.f):x.f)):0}
    let x=0;for(let j=0;j<Math.min(3,v);j++)x+=s.xp[j];return x+(mqMissed(add(k,-1))?1:0)+ptRung(k,id,v)} /* +1 for the first Base after a miss */
  if(v<2)return Math.max(0,v)+ptRung(k,id,v);let x=0;for(let j=0;j<Math.min(3,v);j++)x+=xpOfLv(pt[LV[j]],j);return x+ptRung(k,id,v)}
/* receipts tick the rungs they have reached, as if he had tapped them */
function mqSync(){try{if(!(M.last||G.skip)||!MQ())return;const t=todayKey();for(let j=0;j<8;j++){const k=add(t,-j);if(k<MQ().ask)break;const g=mqGoals(k);if(!g)continue;const n=mqN(k);if(!n)continue;
      let v=0;g.forEach((q,i)=>{if(q&&n>=q&&v===i)v=i+1});const L=logOf(k);if(v>((L.lv||{}).mind||0)){const N=clone(S.log[k]);N.lv=N.lv||{};N.lv.mind=v;N.at=new Date().toISOString();S.log[k]=N;put('log/'+k,N)}}}catch(e){console.error(e)}}

/* ---- question types: three solo solves on three different days = held; each solo solve makes the next gap 4 times longer ---- */
function brdCourse(id){const b=brd();return b?(b.courses||[]).find(c=>c.id===id)||null:null}
function brdExam(c){if(!c)return null;if(c.exam)return c.exam;const t=todayKey(),e=(((pc()||{}).mind||{}).exams||[]).filter(x=>x.d>=t&&(x.n===c.tag||x.n===c.n)).map(x=>x.d).sort()[0];return e||null}
function tySt(){if(TYC)return TYC;const s=MQ()||MQDEF,t=todayKey(),o={},cf=[];
  for(const k of Object.keys(S.sets||{}).sort()){if(k>t)continue;for(const z of setsOf(k))for(const y of z.ty||[]){const[id,r,sure]=y;if(!id)continue;const x=o[id]=o[id]||{solo:[],gap:0,last:null,due:null,tries:0};x.tries++;x.last=k;
        if(r==='s'){if(!x.solo.includes(k))x.solo.push(k);x.gap=x.gap>1?Math.min(s.max,x.gap*s.gap):s.first}else x.gap=1;x.due=add(k,x.gap);if(+sure)cf.push([+sure,r==='s'?1:0])}}
  const b=brd();for(const c of(b&&b.courses)||[]){const e=brdExam(c);for(const T0 of c.topics||[])for(const y of T0.types||[]){const x=o[y[0]];if(x&&e&&e>=t&&x.due>add(e,-1)&&x.last<add(e,-s.last))x.due=add(e,-s.last)}}
  for(const id in o){const x=o[id],od=x.due?pDays(x.due,t):0;x.held=x.solo.length>=3;x.credit=x.held?(od<=0?1:Math.max(0,1-od/Math.max(1,x.gap))):0;x.isDue=!!x.due&&x.due<=t}
  return TYC={ty:o,conf:cf}}
/* a course's coverage: each topic's share of the marks x the share of its types he holds */
function brdCover(c){const Y=tySt().ty;let W=0,v=0,h=0,n=0;for(const T0 of c.topics||[]){const w=+T0.w||1,L=T0.types||[];W+=w;n+=L.length;const s=L.reduce((a,y)=>a+((Y[y[0]]||{}).credit||0),0);h+=L.filter(y=>(Y[y[0]]||{}).held).length;v+=L.length?w*s/L.length:0}return{pct:W?Math.round(100*v/W):0,held:h,n}}
/* after a paper only core types keep coming back */
function brdDue(){const b=brd();if(!b)return[];const Y=tySt().ty,t=todayKey(),L=[];for(const c of b.courses||[]){const e=brdExam(c),past=c.exam&&c.exam<t;for(const T0 of c.topics||[]){if(past&&!T0.core)continue;for(const y of T0.types||[]){const x=Y[y[0]];if(x&&x.isDue&&x.last!==t)L.push({id:y[0],n:y[1],c:c.id,due:x.due})}}}return L.sort((a,z)=>a.due<z.due?-1:1)}
function brdPace(){const t=todayKey(),L=[];for(const k of Object.keys(S.sets||{}).sort())if(k<=t)for(const z of setsOf(k))if((z.kind||'set')==='set'&&+z.n>0&&+z.min>0)L.push(z.min/z.n);const r=L.slice(-5).sort((a,b)=>a-b);return{m:r.length?r[Math.floor(r.length/2)]:(MQ()||MQDEF).pace,real:r.length}}
function brdRun(){const b=brd();if(!b)return null;const r=b.run,t=todayKey();let done=+r.base||0,last=null;for(const k of Object.keys(S.sets||{}).sort()){if(k<(r.from||'')||k>t)continue;for(const z of setsOf(k)){if(z.course!==r.course)continue;if((z.kind||'set')==='set')done+=+z.n||0;if(z.next)last=z.next}}
  /* a day he typed in by hand counts for the current run */
  for(const k of Object.keys(S.log||{}))if(k>=(r.from||'')&&k<=t&&(S.log[k]||{}).mq&&!setsOf(k).length)done+=+S.log[k].mq.n||0;
  const tot=+r.total||0,left=Math.max(0,tot-done),P=brdPace();let days=0;if(r.finish){const off=new Set(b.off||[]);for(let d=t;d<=r.finish;d=add(d,1))if(!off.has(d))days++}
  const have=days*(+b.day||240),mix=P.real?P.m:8,load=have?left*mix/have:null;return{r,done,tot,left,next:last||b.next||null,pace:P,days,load}}
function brdWhy(){const b=brd();return b&&b.why?`<p class="x-soft s-why">${esc(b.why)}</p>`:''}

/* ---- Today: the next set ---- */
function mqBar(n,g){const mx=Math.max(...g)||g[0],at=q=>(100*q/mx).toFixed(1);return `<div class="s-bar" role="img" aria-label="${n} questions today. Base at ${g[0]}${g[1]?', +1 at '+g[1]:''}${g[2]?', +2 at '+g[2]:''}"><i style="--p:${Math.min(100,100*n/mx).toFixed(1)}%"></i>${g.map((q,i)=>q?`<b class="${n>=q?'on':''}" style="--x:${at(q)}%"><span>${i?'+'+i:'Base'}<small>${q}</small></span></b>`:'').join('')}</div>`}
let mqForm=false;
function mqDay(o){const{k,L,ed}=o,g=mqGoals(k),n=mqN(k),tr=T.find(x=>x.id==='mind'),pt=o.P.tracks.mind||{},v=o.i.lv.mind||0,ix=Math.min(2,v),lk=LV[ix],lv=pt[lk]||pt.b,B=brdRun(),nx=B&&B.next,num=setsOf(k).length,to=g.find(q=>q&&n<q)||0,due=brdDue().slice(0,5),done=o.i.sk.mind||v>=3||(!to&&v>0);
  const rg=nx&&Array.isArray(nx.q)&&nx.q.length?`Questions ${nx.q[0]}${nx.q[1]&&nx.q[1]!==nx.q[0]?'–'+nx.q[1]:''}`:'',ttl=nx?nx.t:qnTitle(lv.t),mn=B?Math.max(15,Math.round((nx&&nx.q&&nx.q[1]?nx.q[1]-nx.q[0]+1:3)*B.pace.m/5)*5):45,d=lv.d||[],did='det-mind'+lk,open=openDet.has(did);
  let h=(winOn()?`<a class="w-top" href="#mind/social" aria-label="Your social skills">${winCountsHTML(winCounts())}<small>Your 18 social skills</small></a>`:'')+mqAskHTML()+x13Pz('mind');
  if(done)h+=`<article class="x-task calm" id="mset"><h3>${o.i.sk.mind?'Skipped today':'All the sets are in'}</h3>${mqBar(n,g)}<p class="x-soft">${o.i.sk.mind?'Tomorrow starts with: ':'Tomorrow starts with: '}${esc(ttl)}</p></article>`;
  else h+=`<article class="x-task" id="mset"><div class="m"><span>Set ${num+1} today</span><span>about ${qnFmt(mn)}</span></div><h3>${esc(ttl)}</h3><p class="x-soft">${esc([B?B.r.n:'',rg].filter(Boolean).join(', '))}</p>
    ${mqBar(n,g)}<p class="s-left"><b>${n}</b> done, <b>${to-n}</b> to ${to===g[0]?'the Base':to===g[1]?'+1':'+2'}</p>
    ${ed?`<div class="x-btns"><button class="x-btn runb" data-run="mind|${lk}|${ix}">Start focus</button><button class="x-btn q" data-mqform aria-expanded="${mqForm}">Log questions</button></div>
    ${mqForm?`<div class="s-log x-form"><h4><label for="mq-n">Questions tried and checked today, in total</label></h4><div class="s-step"><button class="x-btn q" data-mqadd="-1" aria-label="One less">−</button><input type="number" inputmode="numeric" id="mq-n" min="0" max="200" value="${n}"><button class="x-btn q" data-mqadd="1" aria-label="One more">+</button><button class="x-btn" data-mqsave="${k}">Save</button></div><p class="x-soft">Study chats log themselves. Use this for work on paper.</p></div>`:''}
    <div class="x-links"><button class="x-link" data-wincopy="${esc(`Next set: ${B?B.r.n+', ':''}${ttl}${rg?', '+rg.toLowerCase():''}. I’ll send my try first.`)}">Copy for Claude</button>${d.length?`<button type="button" class="x-link" data-x13det="${did}" aria-expanded="${open}" aria-controls="${did}">How today is built</button>`:''}</div>${d.length?`<div class="x-steps" id="${did}"${open?'':' hidden'}><ol>${d.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:''}`:''}</article>`;
  h+=brdWhy()+`<div class="x-rows">${w16Rows()}${due.length?`<a class="x-row x-go" href="#mind/study"><span class="lv">${x13ic('study')}</span><span class="tx">${due.length} coming back<small>${esc(due.map(x=>x.n).join(', '))}</small></span><span class="x-soft">Board</span></a>`:''}${mqRoomRow()}${x13SocRow()}${mqQuestRow()}</div>`;
  return h+x13Skip('mind',o)+focusHTML()}
function mqRoomRow(){const W=wrWeekItems();if(!W)return'';const t=todayKey(),op=W.items.filter(x=>!x.done).sort((a,b)=>a.d<b.d?-1:1),x=op[0];if(!x)return'';const[a]=x13RunT(x.x);return `<a class="x-row x-go" href="#mind/room"><span class="lv">${x13ic('room')||''}</span><span class="tx">${esc(a)}<small>White Room, ${esc(qnFmt(x.x.min||15))}, ${x.d<t?'catch up':x.d===t?'today':esc(wfDayLab(x.d,t))}</small></span><span class="x-soft">Open</span></a>`}
function mqQuestRow(){if(!qOn()||!qc())return'';for(const n of qActiveLines()){const Ln=qLine(n),j=Ln.levels.findIndex((_,j)=>['due','re','go'].includes(qStatus(n,j)));if(j>=0){const lv=Ln.levels[j];return `<a class="x-row x-go" href="#quests/${n}/${j}"><span class="lv">${n}</span><span class="tx">${esc(lv.name)}<small>Quest, ${esc(x13QLine())}</small></span><span class="x-soft">Open</span></a>`}}return''}
/* the line under a counted Mind rung in Main's Next card */
function mqSub(q){const n=mqN(todayKey()),B=brdRun(),nx=B&&B.next;return `${n} of ${q} done`+(n<q&&nx?`. Next: ${nx.t}`:'')}
/* the one morning question */
function mqAskDay(){const s=MQ();if(!s)return null;const t=todayKey();for(let j=7;j>=1;j--){const k=add(t,-j);if(k<s.ask||k<cfg().start)continue;if(mqState(k).unc)return k}return null}
function mqAskHTML(){const k=mqAskDay();if(!k)return'';const g=mqGoals(k);
  return `<article class="x-card s-ask" data-mqask="${k}"><h3>${esc(fmtLong(k))}: ${g?'how many questions did you do?':'did you finish the Mind Base?'}</h3><p class="x-soft">Nothing was logged, so it costs nothing until you answer.</p>${g?`<div class="s-step"><input type="number" inputmode="numeric" id="mqa-n" min="0" max="200" placeholder="How many?" aria-label="Questions on ${esc(fmtLong(k))}"><button class="x-btn" data-mqans="${k}">Save</button><button class="x-btn q" data-mqzero="${k}">None</button></div>`:`<div class="x-btns"><button class="x-btn" data-mqyes="${k}">Yes</button><button class="x-btn q" data-ptsheet="mind|b|${k}">Part of it</button><button class="x-btn q" data-mqzero="${k}">No</button></div>`}</article>`}
function mqSet(k,n,y){setLog(k,L=>{L.mq={n,at:new Date().toISOString()};if(y)L.mq.y=1;const g=mqGoals(k);let v=0;if(g)g.forEach((q,i)=>{if(q&&n>=q&&v===i)v=i+1});else if(y)v=1;const c=((L.lv||{}).mind)||0;if(v>c){L.lv=L.lv||{};L.lv.mind=v}},false);RUST=null;MRC=null}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q('[data-mqform]')){mqForm=!mqForm;SFX.play('hit');render();if(mqForm)setTimeout(()=>{const i=$('#mq-n');if(i)i.scrollIntoView({block:'center',behavior:'smooth'})},50);return}
  if(b=q('[data-mqadd]')){const i=$('#mq-n');if(i){i.value=Math.max(0,(+i.value||0)+(+b.dataset.mqadd));SFX.play('hit')}return}
  if(b=q('[data-mqsave]')){const i=$('#mq-n'),n=Math.round(+((i||{}).value));if(!(n>=0&&n<=200)){toast('Enter a number from 0 to 200');return}const k=b.dataset.mqsave,g=mqGoals(k),was=mqN(k);mqSet(k,n);mqForm=false;if(i)i.blur();SFX.play(g&&g.some(x=>x&&was<x&&n>=x)?'base':'sys');toast(g&&n>=g[0]&&was<g[0]?'Base done':`${n} logged`);render();return}
  if(b=q('[data-mqans]')){const i=$('#mqa-n'),n=(i||{}).value===''?NaN:Math.round(+((i||{}).value));if(!(n>=0&&n<=200)){toast('Enter a number, or tap None');return}if(i)i.blur();mqSet(b.dataset.mqans,n);SFX.play('sys');toast(`${fmtDM(b.dataset.mqans)}: ${n} logged`);render();return}
  if(b=q('[data-mqyes]')){mqSet(b.dataset.mqyes,0,true);SFX.play('base');toast('Base counted');render();return}
  if(b=q('[data-mqzero]')){mqSet(b.dataset.mqzero,0);SFX.play('hit');toast('Noted. Today’s Base pays 1 XP more.');render();return}});

/* ---- the Board ---- */
function brdDots(x){const n=x?Math.min(3,x.solo.length):0;return `<span class="w-dots" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<n?'f ':''}n"></i>`).join('')}</span>`}
function brdHTML(M2){const b=brd(),t=todayKey();let h=`<div class="x-hero slim">${pImg(M2.photo,'','50% 42%')}</div>`;if(!b)return h+examHTML()+`<section class="x-sec"><h2 class="x-h">Study record <span>12 weeks</span></h2>${heatHTML()}</section>`;
  const R=brdRun(),c=brdCourse(b.run.course),Y=tySt(),cv=c?brdCover(c):null,ld=R.load;
  h+=`<section><h2 class="x-h">${esc(b.run.n)} <span>${b.run.finish?'finish line '+esc(fmtDM(b.run.finish)):''}</span></h2><div class="x-meter" style="--p:${R.tot?Math.min(100,100*R.done/R.tot).toFixed(1):0}%"><i></i></div><p class="x-soft x-under">${R.done} of about ${R.tot} questions. ${R.pace.real?'Your pace is '+Math.round(R.pace.m)+' min a question.':'Your pace shows up after the first set.'}</p>
   ${ld!=null&&R.left?`<p class="s-load ${ld>1?'bad':ld>.8?'warn':''}"><b>${ld>1?'It won’t all fit':ld>.8?'It’s tight':'It fits'}</b>${R.left} left over ${R.days} study day${R.days===1?'':'s'} uses ${Math.round(100*ld)}% of your time.</p>`:''}</section>`;
  if(c)h+=`<section class="x-sec" id="mbrd"><h2 class="x-h">Topics <span>${cv.held} of ${cv.n} types held</span></h2><p class="x-soft">A type is held after you solve it alone on three different days.</p>${(c.topics||[]).map(T0=>{const L=T0.types||[],hd=L.filter(y=>(Y.ty[y[0]]||{}).held).length,p=L.length?L.reduce((a,y)=>a+Math.min(3,((Y.ty[y[0]]||{}).solo||[]).length)/3,0)/L.length:0;
     return x13Fold('brd-'+T0.id,`<span class="brd-top"><b>${esc(T0.n)}</b><i class="s-m" style="--p:${(100*p).toFixed(0)}%"></i><em>${hd}/${L.length}</em></span>`,`<div class="w-rows">${L.map(y=>{const x=Y.ty[y[0]];return `<div class="w-row"><span class="tx">${esc(y[1])}<small>${!x?'Not tried yet':x.isDue?'Due back now':x.held?'Held, back '+pWhen(pDays(t,x.due)):`${x.solo.length} of 3 alone, back ${pWhen(pDays(t,x.due))}`}</small></span>${brdDots(x)}</div>`}).join('')}</div>`).replace('x-fold','s-fold')}).join('')}</section>`;
  h+=brdSkills()+examHTML()+`<section class="x-sec"><h2 class="x-h">Study record <span>12 weeks</span></h2>${heatHTML()}</section>`;return h}
/* the learning skills, read from the receipts of the last 14 days */
function brdSkills(){const t=todayKey(),L=[];for(let j=0;j<14;j++)for(const z of setsOf(add(t,-j)))if((z.kind||'set')==='set')L.push(z);if(!L.length)return'';const pc1=(a,b)=>b?Math.round(100*a/b)+'%':'–',n=L.reduce((a,z)=>a+(+z.n||0),0),so=L.reduce((a,z)=>a+(+z.solo||0),0),me=L.filter(z=>z.mem).length,g=L.filter(z=>+z.guess&&+z.min),gi=g.filter(z=>z.min<=z.guess*1.05).length,sl={};for(const z of L)if(z.slip)sl[z.slip]=(sl[z.slip]||0)+1;const top=Object.keys(sl).sort((a,b)=>sl[b]-sl[a])[0],C=tySt().conf.filter(x=>x[0]>=85);
  return `<section class="x-sec" id="mskl"><h2 class="x-h">Learning skills <span>last 14 days</span></h2><div class="x-stats two"><div><b>${pc1(so,n)}</b>Solved alone</div><div><b>${pc1(me,L.length)}</b>Sets started from memory</div><div><b>${C.length>=5?pc1(C.reduce((a,x)=>a+x[1],0),C.length):'–'}</b>Right when 90% sure</div><div><b>${g.length?gi+' of '+g.length:'–'}</b>Done in the time you guessed</div></div>${top?`<p class="x-soft x-under">Most common slip: <b>${esc(top)}</b>.</p>`:''}</section>`}

/* ---- the Mind rank and the OAA read the Board ---- */
function mCover(){const b=brd(),t=todayKey();if(mqOn()&&b){const L=(b.courses||[]).filter(c=>c.id===b.run.course||(c.exam&&c.exam>=add(t,-14)&&c.exam<=add(t,30)));let W=0,v=0,h=0,n=0;for(const c of L){const x=brdCover(c);W++;v+=x.pct;h+=x.held;n+=x.n}if(W)return{pct:Math.round(v/W),dn:h,tot:n,cr:h}}return mCover0()}
function mqAcad(){const R=mResults().slice().sort((a,b)=>a.d<b.d?1:-1).slice(0,6).filter(r=>+r.max>0);const p=R.length?R.reduce((a,r)=>a+100*r.score/r.max,0)/R.length:0,c=mCover();return c.waived?p:(p+c.pct)/2}

/* ---- quests that fill from normal work: level.auto = a key below, counted from settings mind2.from ---- */
function qAuto(n,i){const s=MQ(),lv=((qLine(n)||{}).levels||[])[i];if(!s||!lv||!lv.auto)return 0;const t=todayKey(),a=lv.auto,D=Object.keys(S.sets||{}).filter(k=>k>=s.from&&k<=t),all=f=>D.reduce((x,k)=>x+setsOf(k).reduce((y,z)=>y+(+f(z)||0),0),0),days=f=>D.filter(k=>setsOf(k).some(f)).length,W=()=>winEvents(t).filter(e=>e.d>=s.from&&e.ok);
  let v=0;if(a==='mem')v=days(z=>z.mem);else if(a==='due')v=days(z=>+z.due>0);else if(a==='mix')v=all(z=>z.mix?1:0);else if(a==='miss')v=all(z=>(+z.miss||0)+(+z.help||0));else if(a==='conf')v=all(z=>(z.ty||[]).filter(y=>+y[2]).length);else if(a==='guess')v=all(z=>+z.guess&&+z.min?1:0);else if(a==='talk')v=all(z=>z.kind==='talk'?1:0);else if(a==='test')v=all(z=>z.kind==='test'?1:0);
  else if(a==='conv')v=W().filter(e=>e.k!=='ride'&&!['text','insta'].includes(e.pl)).length;else if(a==='follow')v=W().filter(e=>e.sk==='listen').length;else if(a==='deal')v=W().filter(e=>e.sk==='negotiate').length;return Math.min(v,lv.u.n)}
