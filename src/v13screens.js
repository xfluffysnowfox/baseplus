/* ===================== SCREENS (v49 on, his "Build") =====================
   New markup for the screens inside the shell (v13shell.js). Same data and the same data-attributes as before, so every
   existing handler (ticks, doses, runs, queue, logs, sounds) keeps working. New markup uses x- classes only (v13.css). */

/* ---- shared: one rung as a line. The text opens the steps, the square ticks it ---- */
function x13Row(tr,lk,ix,o){const{k,t,P,i,L,ed}=o,pt=P.tracks[tr.id]||{},lv=pt[lk];if(!lv||(L.rough&&ix>0))return '';
  const on=(i.lv[tr.id]||0)>ix,sk=i.sk[tr.id],id='det-'+tr.id+lk,open=openDet.has(id),dose=ix===0&&lv.in==='doses',[ti,more]=dose?['Every dose below, taken','']:qnSplit(lv.t),d=lv.d||[],
    canRun=k===t&&ed&&!lv.rest&&!sk&&(tr.id==='mind'||(tr.id==='body'&&ix>0)),has=d.length||more||canRun||dose;
  let ex='';
  if(dose){const dz=((L.dose||{})[tr.id])||[];ex=`<div class="x-doses" role="group" aria-label="Doses">${(lv.doses||[]).map((n,j)=>x13Dose(tr.id,j,n,!!dz[j],ed)).join('')}</div>`}
  else if(ix===0&&lv.in)ex=x13In(tr.id,lv,L,ed,'in-'+tr.id);
  const sub=lv.rest?'Rest day':[d.length?d.length+' step'+(d.length===1?'':'s'):'',lv.min?'about '+qnFmt(lv.min):''].filter(Boolean).join(', '),tx=esc(ti)+(sub?`<small>${esc(sub)}</small>`:'');
  return `<div class="x-row${on?' done':''}"><span class="lv">${LN[ix]}<small class="rx">${xpOfLv(lv,ix)} XP</small></span>${has?`<button type="button" class="tx" data-x13det="${id}" aria-expanded="${open}" aria-controls="${id}">${tx}</button>`:`<span class="tx">${tx}</span>`}<button class="rung x-tick" data-t="${tr.id}" data-l="${ix+1}" aria-pressed="${on}" aria-label="${esc(tr.n+' '+LN[ix])}: ${on?'done, untick it':'tick it'}" ${(!ed||lv.rest||sk)?'disabled':''}><span class="tick"></span></button></div>
   ${has?`<div class="x-steps" id="${id}"${open?'':' hidden'}>${dose?`<p>${esc(lv.t)}</p>`:more?`<p>${esc(more)}</p>`:''}${d.length?`<ol>${d.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${canRun?`<button class="runb x-btn q" data-run="${tr.id}|${lk}|${ix}">Start focus</button>`:''}</div>`:''}${ex}`}
function x13Dose(id,j,n,on,ed){const m=String(n).split(/,\s*/),a=m.shift();return `<button class="x-dose" data-dose="${id}|${j}" aria-pressed="${on}" ${ed?'':'disabled'}><span class="x-tick" aria-hidden="true"><span class="tick"></span></span><span>${esc(a)}</span><small>${esc(m.join(', '))}</small></button>`}
function x13In(id,lv,L,ed,eid){return lv.in==='pct'
  ?`<div class="x-inp"><input type="number" inputmode="decimal" min="0" max="100" ${eid?`id="${eid}" `:''}data-kind="pct" data-t="${id}" value="${esc((L.pct||{})[id]??'')}" placeholder="%" ${ed?'':'disabled'}><span>% ${esc(lv.inl||'blank sheet')}, any number counts</span></div>`
  :`<div class="x-inp"><input type="text" ${eid?`id="${eid}" `:''}data-kind="txt" data-t="${id}" value="${esc((L.txt||{})[id]??'')}" placeholder="${esc(lv.inl||'Notes')}" ${ed?'':'disabled'}></div>`}
/* skip or undo, under a track */
function x13Skip(id,o){const{k,i,ed}=o,sk=i.sk[id];if(sk)return `<div class="x-foot"><span>Skipped: “${esc(sk)}”</span>${ed?`<button class="x-link" data-unskip="${id}">Undo skip</button>`:''}</div>`;
  return ed&&(i.lv[id]||0)<1?`<div class="x-foot"><button class="x-link" data-skip="${id}">Use a skip, ${skipsLeft(k)} left</button></div>`:''}
/* a whole track on another day: past days to log late, future days to read */
function x13Track(tr,o){const{k,t,P,i,c}=o,pt=P.tracks[tr.id]||{},v=i.lv[tr.id]||0,n=LV.filter((lk,ix)=>pt[lk]&&!(o.L.rough&&ix>0)).length;
  return `<section class="x-sec x-t-${tr.id}"><h2 class="x-h">${tr.n}<span>${Math.min(v,n)} of ${n} done</span></h2>${c.cue[tr.id]?`<p class="x-soft">${esc(c.cue[tr.id])}</p>`:''}<div class="x-rows">${LV.map((lk,ix)=>x13Row(tr,lk,ix,o)).join('')}</div>${pt.fb?'<p class="x-soft">+1 and +2 are not loaded for this day.</p>':''}${x13Skip(tr.id,o)}</section>`}

/* ---- MAIN ---- */
function renderToday(){
  const k=cur,t=todayKey(),c=cfg(),P=planFor(k),i=info(k),L=i.L,st=stats(),ed=editable(k),now=k===t;
  $('#dname').textContent=fmtLong(k);$('#dlabel').textContent=P.label||'';
  const ch=$('#chain');ch.textContent=st.run+' day chain'+(st.miss===1?', at risk':'');ch.classList.toggle('risk',st.miss===1);ch.title=st.miss===1?'Clear today to repair it':'Days in a row';
  $('#home').hidden=now;$('#prev').disabled=k<=c.start;$('#next').disabled=k>=add(t,7);
  const ws=monday(k);let wk='';
  for(let j=0;j<7;j++){const d=add(ws,j),ii=info(d),n=T.reduce((a,tr)=>a+Math.min(3,ii.lv[tr.id]||0),0),dis=d<c.start||d>add(t,7);
    wk+=`<button class="wd${d===k?' on':''}${d===t?' now':''}${ii.all?' full':''}" data-k="${d}" ${dis?'disabled':''} aria-label="${fmtLong(d)}${d===t?', today':''}, ${n} of 9 rungs"${d===k?' aria-current="date"':''}><small>${DN[parse(d).getDay()][0]}</small>${parse(d).getDate()}<i style="--f:${(n/9).toFixed(2)}"></i></button>`}
  $('#wkd').innerHTML=wk;
  const b=[],prev=logOf(add(k,-1));
  if(prev.next)b.push(['res','Pick up at: '+prev.next]);
  if(now){
    if(i.cov&&st.status[add(k,-1)]==='rep')b.push(['win','Chain repaired. Reward earned: '+c.treat]);
    else if(T.every(tr=>(i.lv[tr.id]||0)>=3))b.push(['win','Peak day: all nine rungs. That is as high as a day goes.']);
    else if(st.miss===1)b.push(['kind',"Yesterday's quest was missed. One slip a week barely dents a habit; a second slip this week breaks the chain. Clear today's three Bases to repair it, and then: "+c.treat]);
    else if(st.miss>=2)b.push(['kind','New chain starts today. Lifetime XP keeps every rung you earned, and anything that rusted comes back twice as fast. Just the three Bases.']);
    {const pz=rPZone();if(pz.length){b.unshift(['pz','[ Penalty Zone ] '+rPZText(pz)]);rTone('pz','pzone')}for(const x of rSickBan())b.push(x)}
  }else if(k>t)b.push(['note','Preview. Logging opens on the day.']);
  else if(!ed)b.push(['note',"Read-only. Days older than two days can't be changed."]);
  else b.push(['note','Logging '+fmtLong(k)+' after the fact.']);
  if(!P.has&&k>=c.start)b.push(['note','Only Base is loaded for this day. Ask Claude to load Base+ for the week.']);
  const ban=b.map(x=>`<div class="x-ban ${x[0]}">${esc(x[1])}</div>`).join('')+(now&&st.miss>=1&&S.hwhy&&S.hwhy.letter?'<button class="x-link" id="read-why">Read your why</button>':'');
  const o={k,t,P,i,L,c,ed};
  let h=now?qnHTML(P,i,L,c)+ban+mainTiles(P,i,L,c):ban+T.map(tr=>x13Track(tr,o)).join('');
  if(k<=t)h+=`<label class="x-check"><input type="checkbox" id="rough" ${L.rough?'checked':''} ${ed?'':'disabled'}><span>Slept under 5 h: rough day, Base only</span></label>
   <section class="x-sec"><h2 class="x-h"><label for="nx">${now?"Tomorrow's first step":"Next day's first step"}</label></h2><input id="nx" type="text" value="${esc(L.next||'')}" placeholder="Name where to restart, e.g. EMT Q7" ${ed?'':'disabled'}></section>`;
  $('#tbody').innerHTML=h;$('#eqtopw').innerHTML=now?eqTopHTML(L):'';renderArena(now);pHydrate($('#tbody'));if(now)x13Level()}
/* the level card lives in Progress now: Main still notices level-ups, and shows the XP you just earned */
let x13xp=null;
function x13Level(){const tot=Math.round(rust().rx),was=x13xp,grew=was!=null&&tot>was&&!PCALM();x13xp=tot;
  if(grew){const b=$('.x-lvl');if(b){const p=document.createElement('span');p.className='st-pop x-pop';p.textContent='+'+(tot-was)+' XP';b.appendChild(p);setTimeout(()=>p.remove(),1200)}}
  checkLevel(tot,grew?1400:250)}

/* the Next card: one job, three buttons */
const X13C={mind:'var(--mind)',body:'var(--body)',look:'var(--look)',soc:'#e9f2ff',wr:'#e9f2ff',quest:'var(--gold)',eq:'var(--miss)'};
function x13Who(x){return (QN_TN[x.track]||'')+(x.kind==='rung'?' '+LN[x.ix]:'')}
function qnCard(x,ed,L){const Q=qnLogQ(),sd=(Q.st||{})[x.id]||0,steps=x.steps||[],left=steps.length&&sd<steps.length,dis=ed?'':'disabled';
  let body='',act='',low='',sub=x.sub||'';
  if(x.kind==='rung'){const lv=x.lv,run=ed&&!lv.rest&&(x.track==='mind'||(x.track==='body'&&x.ix>0));
    if(x.ix===0&&lv.in&&lv.in!=='doses')body=x13In(x.track,lv,L,ed);
    act=(run?`<button class="x-btn runb" data-run="${x.track}|${x.lk}|${x.ix}">Start</button>`:'')+`<button class="x-btn rung${run?' q':''}" data-t="${x.track}" data-l="${x.ix+1}" ${dis}>Done</button>`;
    if(steps.length)low=`<div class="x-stp"><p><b>${left?'Step '+(sd+1)+' of '+steps.length:'All '+steps.length+' steps done'}</b>${left?esc(steps[sd]):'Tick it when you are happy with it.'}</p>${left?`<button class="x-link" data-qnstep="${esc(x.id)}|${sd+1}">Next step</button>`:''}</div>`}
  else if(x.kind==='dose'){sub='';act=`<button class="x-btn" data-dose="${x.track}|${x.dose}" aria-pressed="false" ${dis}>Taken</button>`}
  else if(x.kind==='soc')act=`<button class="x-btn" data-qnjump="mind|#msoa">Open the challenge</button>`;
  else if(x.kind==='eq'){body=eqBody(x,L);act=eqAct(x)}
  else if(x.kind==='sco')act=scoQAct(x);
  else if(x.kind==='quest')act=x.plus?`<button class="x-btn" data-qlog="${x.n}|${x.ix}">Log today</button><a class="x-btn q" href="#quests/${x.n}/${x.ix}">Open</a>`:`<a class="x-btn" href="#quests/${x.n}/${x.ix}">Open the level</a>`;
  if(x.more)low=`<details class="x-fold" id="qnm-${esc(x.id)}" ${openDet.has('qnm-'+x.id)?'open':''}><summary>Full task</summary><div>${esc(x.more)}</div></details>`+low;
  return `<div class="x-one" data-qnid="${esc(x.id)}"><div class="x-who" style="--tc:${X13C[x.track]||'var(--xa)'}"><i></i>${esc(x13Who(x))}${x.min?', about '+qnFmt(x.min):''}</div>
   <h2>${esc(x.title)}</h2>${sub?`<p class="x-soft x-clip">${esc(sub)}</p>`:''}${body}
   <div class="qna x-btns">${act}<button class="x-btn q" data-qnlater="${esc(x.id)}" aria-label="Later: move it to the next part of the day">Later</button></div>${low}</div>`}
function x13Then(x,cls){const w=x.missed?'missed':x.skip?'skipped':x.rest?'rest day':x.done?'done':x.wait?(x.waitTxt||'after the rung before'):x.min?qnFmt(x.min):'';
  return `<button class="x-who${cls||''}" data-qnpin="${esc(x.id)}" style="--tc:${X13C[x.track]||'var(--xa)'}" aria-label="${esc(x13Who(x)+': '+x.title+(w?', '+w:''))}" ${x.done||x.skip||x.rest?'disabled':''}><i></i><span>${esc(x.title)}</span><em>${esc(w)}</em></button>`}
function qnHTML(P,i,L,c){try{const t=todayKey(),ed=editable(t),{items,strip}=qnItems(P,i,L),cnt=items.filter(x=>!x.skip&&!x.rest),dn=cnt.filter(x=>x.done).length,nx=qnNext(items),X=rust(),lv=levelOf(Math.round(X.rx));
    let h=`<section class="qn x-next" aria-label="Next task"><div class="x-lvl"><b>Level ${lv.l}, rank ${esc(RANKS[X.rank][0])}</b><div class="x-meter" style="--p:${cnt.length?(100*dn/cnt.length).toFixed(1):0}%"><i></i></div><span>${dn} of ${cnt.length} done</span></div>`;
    if(nx){h+=qnCard(nx,ed,L)+'<div class="x-then">';if(!qnOpen)h+=items.filter(x=>x!==nx&&!x.done&&!x.skip&&!x.rest).slice(0,2).map(x=>x13Then(x)).join('')}
    else{const tm=planFor(add(t,1)).tracks.mind||{},f=(L.next||'').trim()||(tm.b&&!tm.b.rest?qnTitle(tm.b.t):'');
      h+=`<div class="x-one"><h2>${cnt.length?'Everything for today is done':'Nothing is loaded for today'}</h2><p class="x-soft">${cnt.length?(f?'Rest. Tomorrow starts with: '+esc(f):'Rest.'):'Ask Claude to load the week.'}</p></div><div class="x-then">`}
    if(qnOpen){for(const[s,lab]of QN_SLOTS){const xs=items.filter(x=>x.slot===s);if(xs.length)h+=`<h3>${esc(lab)}</h3>`+xs.map(x=>x13Then(x,(x.done?' done':'')+(x===nx?' cur':'')+(x.skip||x.rest?' off':''))).join('')}
      if(strip.length)h+='<h3>All day</h3>'+strip.map(s=>`<p class="x-soft${s.done?' done':''}">${esc(s.t)}</p>`).join('')}
    if(cnt.length)h+=`<button class="x-all" data-qnall aria-expanded="${qnOpen}">${qnOpen?'Hide the list':'All '+cnt.length+' tasks'}</button>`;
    return h+'</div></section>'}catch(e){console.error(e);return ''}}

/* the four app tiles: a picture, a name and one line of status */
function mainTiles(P,i,L,c){const C=v3C(),u=v3Urg(),t=todayKey(),pt=id=>P.tracks[id]||{},v=id=>i.lv[id]||0,open=id=>!covered(id,t,i),two=id=>!L.rough&&pt(id).p1;
  const line=id=>i.sk[id]?'Skipped today':(pt(id).b||{}).rest?'Rest day':v(id)>=3?'All three rungs in':v(id)===2?'+1 in, +2 open':two(id)?'Base in, +1 open':'Base in';
  const mm=open('mind'),bo=open('body'),lo=open('look');
  const tile=(href,name,sub,pic,pos,miss,uu)=>`<a class="x-tile${miss?' miss':''}" href="#${href}" style="--u:${miss?uu.toFixed(2):0}">${pic?(/<img/.test(pic)?pic:pImg(pic,'',pos)):'<span class="x-nop"></span>'}<div><b>${name}</b><span>${esc(sub)}</span></div></a>`;
  let h='<section class="x-tiles" aria-label="Your apps">';
  h+=tile('mind','Mind',mm?'Base still open':line('mind'),x13Pic('mind'),'50% 40%',mm,u);
  h+=tile('shadow','Shadow',bo&&lo?'Both Bases still open':bo?'Body Base still open':lo?'Look Base still open':v('body')>=3&&v('look')>=3?'Every rung in':'Both Bases in',x13Pic('shadow'),'50% 40%',bo||lo,u);
  if(qOn()&&qc())h+=tile('quests','Quests',x13QLine(),x13Pic('quests'),'50% 30%',false,0);
  {const W=wrWeekItems(),psy=((C.mind||{}).psy||{}).img||'';let s='Next file Sunday night',m=false;if(W){const dn=W.items.filter(o=>o.done).length,n=W.items.length,left=pDays(t,W.end);s=n?dn===n?'Done for this week':`${dn} of ${n} this week`:'Nothing this week';m=n>dn&&left<=1;if(m)s+=left?', 1 day left':', last day'}
    h+=tile('mind/room','White Room',s,psy,'50% 40%',m,.8)}
  V3.miss=(mm?1:0)+(bo?1:0)+(lo?1:0);return h+'</section>'}
/* what the running quest needs, in a few words */
function x13QLine(){for(const st of ['due','re','go'])for(const n of qActiveLines()){const Ln=qLine(n),j=Ln.levels.findIndex((_,j)=>qStatus(n,j)===st);if(j<0)continue;const lv=Ln.levels[j],p=qProg(n,j);
    return st==='due'?'Retention check due':st==='re'?'Pass it again':p>=lv.u.n?'Ready for the test':/^days?\b/i.test(lv.u.l)?`Day ${p} of ${lv.u.n}`:`${p} of ${lv.u.n} ${lv.u.l}`}
  return qActive().length?'No level running':'Choose a character'}

/* ---- the four apps, one tab at a time ----
   A page is still built whole by its render function; only the parts of the open tab stay in the DOM. `of` names the tab of a
   part: 'x' for this part alone, 'x>' for this part and what follows it, '' to follow the part before. */
function x13Keep(box,first,of){let run=first;for(const el of [...box.children]){let t=of(el);if(t.slice(-1)==='>')t=run=t.slice(0,-1);if((t||run)!==x13tab)el.remove()}}
function x13Hero(){return !X13A[view]||x13First(view,x13tab)}
function x13Tabs(){const is=(e,s)=>e.matches(s);
  for(const w of ['mind','shadow']){const on=view===w&&x13Hero();$('#hero-'+w).hidden=!on;const g=$('#v-'+w+' .hglow');if(g)g.hidden=!on}
  if(view==='mind'){const b=$('#mind-body'),d=$('#mdos');if(d&&x13tab==='social')b.appendChild(d);else if(d)d.remove();
    x13Keep(b,'me',e=>is(e,'.sys.pen')?'today':is(e,'#mf-today')?'today>':is(e,'#msoa,.soa,#mdos')?'social':is(e,'#mf-exams')?'study>':is(e,'#mwr')?'room':'')}
  else if(view==='shadow'){const b=$('#shadow-body'),off=b.querySelector(x13tab==='look'?'.card.body':'.card.look');if(off)off.remove();
    x13Keep(b,'status',e=>is(e,'.sys.pen,.ban')?'fight':is(e,'.sys')&&e.querySelector('.card')?(x13tab==='look'?'look':'fight'):is(e,'.sys')&&e.querySelector('.rlook')?'look':is(e,'#sf-fight')?'fight>':is(e,'#sf-status')?'status>':is(e,'#sf-army')?'army>':'')}
  else if(view==='progress')x13Keep($('#v-progress'),'stats',e=>is(e,'.st,.pgh,.pgroad')||is(e,'.pgrec:not(.rx2)')?'rank':is(e,'.prust,.prw,.rx2')?'rust':is(e,'.pgflow')?'flow':'stats');
  pHeroes()}
/* render() calls this just before the background and the end-of-render hooks */
function x13After(){const th=x13Theme(),b=document.body.classList;for(const c of X13TH)b.toggle(c,c===th);b.toggle('x-plain',view==='today'&&cur!==todayKey());
  const h=$('#x13bar');h.classList.toggle('over',(view==='mind'||view==='shadow')&&x13Hero());x13Bar();x13Tabs();x13Dock()}
/* Quests, Titles: each line's last title, then the Hall */
function x13Titles(){const L=qc().lines||[],got=L.filter(l=>qV(l.n,l.levels.length-1).ok);
  return `<h2 class="qh2">Titles<small>${got.length} of ${L.length} earned</small></h2><div class="x-rows">${L.map(l=>{const b=l.levels[l.levels.length-1],on=qV(l.n,l.levels.length-1).ok;return `<a class="x-ttl${on?' got':''}" href="#quests/${l.n}">${qPic(l.img,'',null,1.4)}<span class="tx"><b>${esc(b.title||l.name)}</b><small>${esc(l.name)}${on?'':', clear the Boss'}</small></span></a>`}).join('')}</div>`+qHallHTML()}
