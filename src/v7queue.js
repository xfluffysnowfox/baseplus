/* ===================== NEXT QUEUE (v36, Dec 20, 2026, his "Build") =====================
   Main shows one task at a time, in order, from everything he has today: Mind, Body and Look rungs (Base, +1, +2),
   the Look doses, today's Social challenge and active quest levels. The White Room (readings, practice with its if-then) is weekly and has its own tile beside Quests (v37).
   Order: time-of-day slot (rung `at`, else a cue in the text, else a default), then Bases, anything due today,
   big blocks before quick ones, White Room, quests. Later pushes a card to the end of its slot; any task can be picked
   from the full list. Nothing is ticked here that isn't the panels' own tick: rungs use .rung, doses [data-dose],
   quests [data-qlog], White Room the same wr log, Social opens its own card. State: log/<day>.json `qn` {lat, st, pin}. */
const QN_SLOTS=[['morning','Morning'],['breakfast','After breakfast'],['day','Day'],['evening','Evening'],['night','Night']];
const QN_SI=Object.fromEntries(QN_SLOTS.map((s,i)=>[s[0],i]));
const QN_DEF={mind:{b:'breakfast',p1:'day',p2:'day'},body:{b:'morning',p1:'evening',p2:'evening'},look:{b:'night',p1:'night',p2:'all'}};
const QN_TN={mind:'Mind',body:'Body',look:'Look',soc:'Social',wr:'White Room',quest:'Quest',eq:'Emergency'};
let qnOpen=false;
function qnSlot(at,txt,def){if(at&&(QN_SI[at]!=null||at==='all'))return at;const s=String(txt||'').trim();
  if(/^(morning|before breakfast|on waking|right after waking)\b/i.test(s))return 'morning';if(/^(after breakfast)\b/i.test(s))return 'breakfast';
  if(/^(evening)\b/i.test(s))return 'evening';if(/^(night|before bed|at night)\b/i.test(s))return 'night';return def}
function qnMin(x,def,parse){if(x&&+x.min>0)return Math.round(+x.min);if(parse===false)return def;const t=String((x&&x.t)||'');
  const m=[...t.matchAll(/(\d{1,3})\s*min\b/gi)].reduce((a,r)=>a+(+r[1]),0)+[...t.matchAll(/(\d(?:\.\d)?)\s*(?:h|hours?)\b/gi)].reduce((a,r)=>a+60*(+r[1]),0);return m>=5?m:def}
const QN_CUE=/^(morning|night|evening|after breakfast|before breakfast|at night)\s*:\s*/i;
function qnSplit(t){t=String(t||'').replace(QN_CUE,'');if(t.length<=140)return[t,''];const c=t.indexOf(': ');if(c>=8&&c<70)return[t.slice(0,c),t.slice(c+2)];const d=t.search(/[.;]\s/);if(d>=20&&d<120)return[t.slice(0,d),t.slice(d+2)];return[t.slice(0,105).replace(/\s+\S*$/,'')+'…',t]}
function qnTitle(t){return qnSplit(t)[0]}
function qnRest(t){return qnSplit(t)[1]}
function qnFmt(m){m=Math.round(m);if(m<60)return m+' min';const h=Math.floor(m/60),r=m%60;return h+' h'+(r?' '+r+' m':'')}
function qnLogQ(){return logOf(todayKey()).qn||{}}
/* every task today, in queue order */
function qnItems(P,i,L){const t=todayKey(),out=[],strip=[];let ord=0;const qa=o=>{o.ord=ord++;out.push(o)};
  for(const tr of T){const pt=P.tracks[tr.id]||{},v=i.lv[tr.id]||0,sk=i.sk[tr.id];
    LV.forEach((lk,ix)=>{const lv=pt[lk];if(!lv||(L.rough&&ix>0))return;
      const id='r-'+tr.id+'-'+lk,def=QN_DEF[tr.id][lk];let at=qnSlot(lv.at,lv.t,def);
      const p2plus=ix===2&&pt.p1&&/^\+1,?\s*plus\s+/i.test(lv.t||'');let title=p2plus?'Also: '+lv.t.replace(/^\+1,?\s*plus\s+/i,''):lv.t;
      if(at==='all'){strip.push({id,track:tr.id,t:title,done:v>2});at=QN_DEF[tr.id].p1==='night'?'night':'evening'}
      /* the doses are their own cards: morning ones in the morning, night ones at night; the Base tick comes after the last */
      if(ix===0&&lv.in==='doses'){const dz=((L.dose||{})[tr.id])||[];(lv.doses||[]).forEach((n,j)=>{const ds=(lv.doseAt||[])[j];
          qa({id:'d-'+tr.id+'-'+j,kind:'dose',track:tr.id,slot:qnSlot(ds,n,/night/i.test(n)?'night':'morning'),pr:0,min:1,title:n,sub:'Tick it as you take it',done:!!dz[j],skip:!!sk,dose:j})});
        title=tr.n+' Base: tick once every dose above is in';at=qnSlot(lv.at,'','night')}
      qa({id,kind:'rung',track:tr.id,lk,ix,lv,slot:at,pr:ix===0?0:2,min:qnMin(lv,ix===0?(tr.id==='look'?5:10):ix===1?(tr.id==='look'?15:45):30,ix>0),
        title:qnTitle(title),more:qnRest(title),done:v>ix||(ix===0&&covered(tr.id,t,i)&&!sk),skip:!!sk,rest:!!lv.rest,wait:ix>0&&v<ix,steps:Array.isArray(lv.d)?lv.d:[]})})}
  /* Social: today's open challenge, or the one logged today */
  try{const N=socNow(),SK=socSk(),c=N.cur,lg=logOf(t).soc||{};
    if(c&&c.d<=t){const B=socBankMap?socBankMap():{},b=B[c.bid]||{};qa({id:'s-'+c.id,kind:'soc',track:'soc',slot:qnSlot(c.at||b.at,'', 'day'),pr:1,min:+c.min||+b.min||10,title:(SK[c.sk]||{}).n||'Social challenge',sub:c.t||b.t||'',done:false})}
    else{const k=Object.keys(lg)[0];if(k){const cc=socChAll().find(z=>z.id===k)||{};qa({id:'s-'+k,kind:'soc',track:'soc',slot:'day',pr:1,min:0,title:(SK[cc.sk]||{}).n||'Social challenge',sub:'Logged today',done:true})}}}catch(e){}
  /* v40: emergency quests from last night's diary (eq/<date>.json); live ones go to the front */
  try{for(const q of eqItems(t,L))if(!q.live)qa(q)}catch(e){}
  /* v41: scouted contests he accepted: registration deadline and round days only */
  try{for(const q of scoItems(t))qa(q)}catch(e){}
  /* the White Room is weekly work: it lives in its own tile on Main (wrTile), not in the daily queue */
  /* quests: every running level of an active line */
  try{if(qOn()&&qc())for(const n of qActiveLines()){const Ln=qLine(n);Ln.levels.forEach((lv,ix)=>{const st=qStatus(n,ix);if(st!=='go'&&st!=='due'&&st!=='re')return;
      const v=qVw(n,ix),p=qProg(n,ix),today=(v.pl||[]).some(z=>z.k===t&&z.d>0);
      qa({id:'q-'+n+'-'+ix,kind:'quest',track:'quest',n,ix,st,slot:qnSlot(lv.at,'', 'day'),pr:4,min:+lv.min||10,title:'Line '+n+' · '+(lv.id==='Boss'?'Boss':lv.id)+' · '+lv.name,
        sub:st==='go'?p+' / '+lv.u.n+' '+lv.u.l:st==='due'?'Retention check: redo the Pass, cold':'Reopened: pass it again before the Boss',plus:st==='go'&&!lv.fc,done:st==='go'?today:false})})}}catch(e){}
  const Q=qnLogQ(),lat=Q.lat||{};for(const x of out){const n=lat[x.id]||0;if(n){x.moved=true;x.slot=QN_SLOTS[Math.min(4,QN_SI[x.slot]+n)][0]}}
  out.sort((a,b)=>(QN_SI[a.slot]-QN_SI[b.slot])||((a.moved?1:0)-(b.moved?1:0))||(a.pr-b.pr)||(a.kind==='rung'&&b.kind==='rung'&&a.track===b.track?a.ix-b.ix:0)||(a.pr===2&&b.pr===2?b.min-a.min:0)||(a.ord-b.ord));
  return{items:out,strip}}
function qnNext(items){const Q=qnLogQ(),open=items.filter(x=>!x.done&&!x.skip&&!x.rest&&!x.wait);if(Q.pin){const p=open.find(x=>x.id===Q.pin);if(p)return p}return open[0]||null}
function qnBadge(x){return `<span class="qnch t-${x.track}">${esc(QN_TN[x.track]||'')}${x.kind==='rung'?' · '+(['Base','+1','+2'][x.ix]):''}</span>`}
function qnCard(x,ed,L){const Q=qnLogQ(),sd=(Q.st||{})[x.id]||0,steps=x.steps||[],stepsLeft=steps.length&&sd<steps.length;
  let body='',act='',open='';
  if(x.kind==='rung'){const lv=x.lv;
    if(x.ix===0&&lv.in&&lv.in!=='doses')body+=lv.in==='pct'?`<div class="inp"><input type="number" inputmode="decimal" min="0" max="100" data-kind="pct" data-t="${x.track}" value="${esc((L.pct||{})[x.track]??'')}" placeholder="%" ${ed?'':'disabled'}><span>% ${esc(lv.inl||'blank sheet')}, any number counts</span></div>`
      :`<div class="inp"><input type="text" data-kind="txt" data-t="${x.track}" value="${esc((L.txt||{})[x.track]??'')}" placeholder="${esc(lv.inl||'Notes')}" ${ed?'':'disabled'}></div>`;
    if(steps.length)body+=`<div class="qnst"><div class="qnsh"><span>Step ${Math.min(sd+1,steps.length)} of ${steps.length}</span><i style="--p:${(100*sd/steps.length).toFixed(0)}%"></i></div>${stepsLeft?`<p>${esc(steps[sd])}</p>`:'<p class="ok">All steps done. Tick it.</p>'}${sd>0?`<details class="qnsd"><summary>Done so far (${sd})</summary><ol>${steps.slice(0,sd).map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>`:''}</div>`;
    const done=`<button class="rung qnb${stepsLeft?' ghost':''}" data-t="${x.track}" data-l="${x.ix+1}" ${ed?'':'disabled'}><span class="txt">${stepsLeft?'Done, all of it':'Done'}</span></button>`;
    act=(stepsLeft?`<button class="qnb" data-qnstep="${esc(x.id)}|${sd+1}">Next step</button>`:'')+done;
    open=`<button class="qno" data-qnjump="${x.track==='mind'?'mind':'shadow'}|.card.${x.track}">Open in ${x.track==='mind'?'Mind':'Shadow'} ›</button>`}
  else if(x.kind==='dose')act=`<button class="qnb" data-dose="${x.track}|${x.dose}" aria-pressed="false" ${ed?'':'disabled'}>Taken</button>`;
  else if(x.kind==='soc'){if(x.sub)body+=`<p class="qnsub2">${esc(x.sub)}</p>`;act=`<button class="qnb" data-qnjump="mind|#msoa">Open the challenge ›</button>`}
  else if(x.kind==='wr'){if(x.ifthen)body+=`<p class="qnif"><small>If… then</small>${esc(x.ifthen)}</p>`;const xp=Math.max(1,Math.min(4,Math.round(+x.x.xp||1)));
    act=`<button class="qnb" data-qnwr="${esc(x.x.id)}|${xp}" ${ed?'':'disabled'}>Done · ${xp} XP</button>`;open=`<button class="qno" data-qnjump="mind|#mwr">Open the White Room ›</button>`}
  else if(x.kind==='eq'){body+=eqBody(x,L);act=eqAct(x)}
  else if(x.kind==='sco'){if(x.sub)body+=`<p class="qnsub2">${esc(x.sub)}</p>`;act=scoQAct(x)}
  else if(x.kind==='quest'){act=x.plus?`<button class="qnb" data-qlog="${x.n}|${x.ix}">+1 today</button>`:`<a class="qnb" href="#quests/${x.n}/${x.ix}">Open the level ›</a>`;open=x.plus?`<a class="qno" href="#quests/${x.n}/${x.ix}">Open in Quests ›</a>`:''}
  const more=x.more?`<details class="qnmore"><summary>Full task</summary><p>${esc(x.more)}</p></details>`:'';
  return `<article class="qnc t-${x.track}" data-qnid="${esc(x.id)}"><div class="qnh"><span class="qnsl">${esc(x.slotLab||(QN_SLOTS.find(s=>s[0]===x.slot)||['', ''])[1])}</span>${qnBadge(x)}${x.min?`<span class="qnm">${qnFmt(x.min)}</span>`:''}</div>
    <h3>${esc(x.title)}</h3>${x.sub&&x.kind!=='soc'?`<p class="qnsub">${esc(x.sub)}</p>`:''}${more}${body}
    <div class="qna">${act}<button class="qnl" data-qnlater="${esc(x.id)}" aria-label="Later: move it to the next part of the day">Later</button></div>${open}</article>`}
function qnHTML(P,i,L,c){try{const t=todayKey(),ed=editable(t),{items,strip}=qnItems(P,i,L),cnt=items.filter(x=>!x.skip&&!x.rest),dn=cnt.filter(x=>x.done).length,left=cnt.filter(x=>!x.done&&!x.wait).reduce((a,x)=>a+(x.min||0),0)+cnt.filter(x=>x.wait).reduce((a,x)=>a+(x.min||0),0),nx=qnNext(items);
    let h=`<section class="qn" aria-label="Next task"><div class="qnhd"><b>NEXT</b><span>${dn} of ${cnt.length} done${left&&nx?' · about '+qnFmt(left)+' left':''}</span><i class="qnbar"><u style="--p:${cnt.length?(100*dn/cnt.length).toFixed(1):0}%"></u></i></div>`;
    if(nx){h+=qnCard(nx,ed,L);const rest=items.filter(x=>x!==nx&&!x.done&&!x.skip&&!x.rest).slice(0,2);
      if(rest.length)h+=`<div class="qnthen"><small>Then</small>${rest.map(x=>`<button data-qnpin="${esc(x.id)}">${qnBadge(x)}<span>${esc(x.title)}</span>${x.wait?'<em>'+esc(x.waitTxt||'after the rung before')+'</em>':''}</button>`).join('')}</div>`}
    else h+=`<div class="qndone"><b>${cnt.length?'Everything for today is done.':'Nothing loaded for today.'}</b><span>${cnt.length?'Rest, or get ahead on tomorrow’s first step.':'Ask Claude to load the week.'}</span></div>`;
    if(strip.length)h+=`<div class="qnstrip">${strip.map(s=>`<span class="${s.done?'on':''}"><small>All day · ${esc(QN_TN[s.track])}</small>${esc(s.t)}</span>`).join('')}</div>`;
    h+=`<button class="qnall" data-qnall aria-expanded="${qnOpen}">${qnOpen?'Hide the list':'All '+cnt.length+' tasks ›'}</button>`;
    if(qnOpen){h+='<div class="qnlist">';for(const[s,lab]of QN_SLOTS){const xs=items.filter(x=>x.slot===s);if(!xs.length)continue;
        h+=`<small>${esc(lab)}</small>`+xs.map(x=>`<button class="qnr${x.done?' on':''}${x===nx?' cur':''}${x.skip||x.rest?' off':''}" data-qnpin="${esc(x.id)}" ${x.done||x.skip||x.rest?'disabled':''}><i></i>${qnBadge(x)}<span>${esc(x.title)}${x.wait?' <em>'+esc(x.waitTxt||'after the rung before')+'</em>':''}${x.missed?' <em>missed the drop</em>':x.skip?' <em>skipped</em>':''}${x.rest?' <em>rest</em>':''}</span><b>${x.min?qnFmt(x.min):''}</b></button>`).join('')}
      h+='</div>'}
    return h+'</section>'}catch(e){console.error(e);return ''}}
function qnSet(fn){const t=todayKey();setLog(t,L=>{L.qn=L.qn||{};fn(L.qn);for(const k of ['lat','st'])if(L.qn[k]&&!Object.keys(L.qn[k]).length)delete L.qn[k];if(!L.qn.pin)delete L.qn.pin;if(!Object.keys(L.qn).length)delete L.qn})}
function qnJump(view,sel){location.hash='#'+view;let n=0;const iv=setInterval(()=>{const V=$('#v-'+view),el=V&&V.querySelector(sel);if(el&&!V.hidden&&el.offsetParent){el.scrollIntoView({block:'start',behavior:'smooth'});clearInterval(iv)}if(++n>60)clearInterval(iv)},150)}
$('#v-today').addEventListener('click',e=>{
  const a=e.target.closest('[data-qnall]');if(a){qnOpen=!qnOpen;render();return}
  const l=e.target.closest('[data-qnlater]');if(l){const id=l.dataset.qnlater;qnSet(q=>{q.lat=q.lat||{};q.lat[id]=(q.lat[id]||0)+1;if(q.pin===id)delete q.pin});try{SFX.play('hit')}catch(x){}return}
  const p=e.target.closest('[data-qnpin]');if(p&&!p.disabled){const id=p.dataset.qnpin;qnSet(q=>{q.pin=id});scrollTo({top:($('.qn')||{offsetTop:0}).offsetTop-60,behavior:'smooth'});return}
  const s=e.target.closest('[data-qnstep]');if(s){const[id,n]=s.dataset.qnstep.split('|');qnSet(q=>{q.st=q.st||{};q.st[id]=+n});try{SFX.play('hit')}catch(x){}return}
  const j=e.target.closest('[data-qnjump]');if(j){const[v,sel]=j.dataset.qnjump.split('|');qnJump(v,sel);return}
  const w=e.target.closest('[data-qnwr]');if(w&&!w.disabled){const[id,xp]=w.dataset.qnwr.split('|');if(wrDone(id))return;setLog(todayKey(),L=>{L.wr=L.wr||{};L.wr[id]=Math.max(1,Math.min(4,+xp||1));if(L.qn&&L.qn.pin==='w-'+id)delete L.qn.pin});try{SFX.play('base')}catch(x){}return}
});
window.qnDebug=()=>{const t=todayKey(),P=planFor(t),i=info(t),L=logOf(t);return qnItems(P,i,L).items.map(x=>[x.slot,x.track,x.kind,x.done?'D':x.wait?'W':x.skip?'S':'-',x.min,String(x.title).slice(0,60),x.id])};
window.qnLogNow=()=>{const L=logOf(todayKey());return{qn:L.qn,lv:L.lv,dose:L.dose,wr:L.wr}};

/* v37 White Room tile on Main, beside Quests: the week's readings and practice, oldest open first, tickable */
function wrWeekItems(){const P=S.mpsy,t=todayKey();if(!P||!(P.days||P.challenges||(Array.isArray(P.flow)&&P.flow.length)))return null;const ws=P.week||monday(t);if(t>add(ws,6))return null;/* v39.4: a new week's file shows as soon as it arrives */
  const D2=P.days||{},out=[];
  for(const d of Object.keys(D2).sort())for(const x of (D2[d]||[]))if(x.id)out.push({x,d,ch:false});
  for(const x of (P.challenges||[]))if(x.id)out.push({x,d:x.due||add(ws,6),ch:true});
  if(typeof wfRuns==='function'){const F=wfPlace(t);for(const r of wfRuns())out.push({x:{id:r.id,t:r.t,xp:r.xp,min:r.min},d:F.at[r.id]||r.to,ch:false,flow:r})}
  for(const o of out)o.done=!!wrDone(o.x.id);
  return{ws,end:add(ws,6),items:out}}
function wrTile(half){const W=wrWeekItems(),C=(typeof v3C==='function'&&v3C())||pc()||{},img=(C.mind&&C.mind.psy&&C.mind.psy.img)||'',t=todayKey();
  const head=`<a class="thd" href="#mind" data-qnjump="mind|#mwr"><b>White Room</b><span>Ayanokoji · this week</span><i class="go" aria-hidden="true">›</i></a>`;
  if(!W)return `<div class="ptile twr${half?' half':''}"><div class="tbg">${img?pImg(img):''}</div>${head}<div class="tqr"><a href="#mind" data-qnjump="mind|#mwr"><b>Next file</b><span>Arrives Sunday night</span></a></div></div>`;
  const all=W.items,dn=all.filter(o=>o.done).length,open=all.filter(o=>!o.done),left=pDays(t,W.end);
  const rank=o=>o.ch?(o.d<=t?1:2):(o.d<=t?0:3);open.sort((p,q)=>rank(p)-rank(q)||(p.d<q.d?-1:p.d>q.d?1:0));
  const u=open.length?Math.min(1,Math.max(0,(6-left)/6)):0;
  let body;
  if(!open.length)body=`<div class="tqr"><a href="#mind" data-qnjump="mind|#mwr"><b>Week cleared</b><span>Every reading and practice is done</span><div class="qbar"><i style="--w:100%"></i></div><small>${dn} / ${all.length} this week</small></a></div>`;
  else{const o=open[0],x=o.x,xp=Math.max(1,Math.min(4,Math.round(+x.xp||1))),min=qnMin(x,o.ch?10:15),when=o.ch?(o.d<t?'Was due '+fmtDM(o.d):o.d===t?'Due today':'Due '+DN[parse(o.d).getDay()].slice(0,3)):o.d<t?'From '+DN[parse(o.d).getDay()].slice(0,3):o.d===t?'Today':DN[parse(o.d).getDay()].slice(0,3)+' · ahead';
    body=`<div class="tqr"><a href="#mind" data-qnjump="mind|#mwr"><b>${esc(o.ch?'Practice':o.flow?(o.flow.kind==='retention'?'Retention':'Flow run'):'Reading')} · ${esc(when)}</b><span>${esc(qnTitle(x.t))}${min?' · '+qnFmt(min):''}</span><div class="qbar"><i style="--w:${all.length?Math.round(100*dn/all.length):0}%"></i></div><small>${dn} / ${all.length} this week · ${left>0?left+' day'+(left===1?'':'s')+' left':'last day'}${open.length>1?' · +'+(open.length-1)+' more':''}</small></a><button class="qplus wrok" data-qnwr="${esc(x.id)}|${xp}" aria-label="Done: ${esc(qnTitle(x.t))}">✓</button></div>`}
  return `<div class="ptile twr${half?' half':''}${open.length?' miss':''}${open.length&&left<=1?' late':''}" style="--u:${u.toFixed(2)}"><div class="tbg">${img?pImg(img):''}</div>${head}${body}</div>`}
