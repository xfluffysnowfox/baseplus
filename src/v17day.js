/* ===================== THE DAY LIST (v63, Dec 26, 2026, his "Build") =====================
   Main shows the whole day at once: level, what he earned today out of what the day holds, then every task as one row with its XP and minutes,
   split into Must do (the Bases and emergency quests) and Bonus. A row is the Next queue's own item (qnItems), so ticks, runs, Later and logs are the
   same as before; a tap on its text opens the same card in the voice of its app (qnCard). Each task stands here once: doses sit inside their Base,
   a drone or coding rung stands for its sessions or problems, and White Room runs join on the day they are due.
   Part done: "How far did you get?" (d17Form) writes log `pt` (rules in v15study.js) or, for a drone day, `dr.ses` {session: 'y'|'p'|'n'} (v16work.js).
   Motion: a tick cuts the row, then each XP flies into the bar. Nothing here changes a rule. Test: src/tests/test_v63.py */
let d17shut=null,d17open=null,d17pt=null,d17was=null,d17q=[],d17busy=0;
const D17C={mind:'var(--dm)',body:'var(--db)',look:'var(--dl)',wr:'var(--dw)',soc:'var(--dw)',quest:'var(--dq)',eq:'var(--de)',cod:'var(--dm)',drone:'var(--dm)'},
  D17N=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'],d17n=x=>String(Math.round(10*x)/10);
/* which drone sessions a rung stands for: "Drone: Build the body (session 7, 90 min)" */
const droNums=lv=>/^(?:also:\s*)?drone\b/i.test((lv&&lv.t)||'')?[...String(lv.t).matchAll(/\bsession\s+(\d+)/gi)].map(m=>m[1]):[];
function droRungs(k){const m=planFor(k).tracks.mind||{};return LV.map(l=>droNums(m[l]))}
/* a short name for a row; what it leaves out goes under it */
function d17T(x){let t=String(x.title||'').replace(/ · /g,', '),s='';let m=t.match(/^Coding, \d+ min: (.+)$/i);if(m){const n=(m[1].match(/\d+/g)||[]).length;if(n>1)return[`${D17N[n]||n} LeetCode problems`,'']}
  m=t.match(/^(.{6,}?)\s*\(([^()]{3,40})\)\s*$/);if(m){t=m[1];s=m[2].replace(/,?\s*\d+\s*min\b/i,'');s=s.charAt(0).toUpperCase()+s.slice(1)}
  return[t,s]}
/* ---- today's tasks, once each ---- */
function d17List(P,i,L){const t=todayKey(),{items,strip}=qnItems(P,i,L),must=[],bonus=[],dose={},droR=droRungs(t).some(a=>a.length),yd=mqMissed(add(t,-1));let cap=null;
  for(const x of items)if(x.kind==='dose')(dose[x.track]=dose[x.track]||[]).push(x);
  for(const x of items){if(x.kind==='dose'||x.rest||(x.kind==='drone'&&droR))continue;x.xp=0;
    if(x.kind==='rung'){x.xp=mqXpOf(x.track,t,x.lv,x.ix)+(x.track==='mind'&&x.ix===0&&yd?1:0);x.key=x.ix?x.track+'.'+x.lk:x.track;x.nums=x.track==='mind'?droNums(x.lv):[];if(x.ix===0&&dose[x.track]){x.doses=dose[x.track];x.title=x.track==='look'?'Skin and hair':T.find(z=>z.id===x.track).n+' Base'}}
    else if(x.kind==='eq')x.xp=Math.max(1,Math.min(4,Math.round(+(x.q||{}).xp||2)));
    else if(x.kind==='drone')x.xp=Math.max(1,Math.round(Math.min(CRC().day,x.min/CRC().ses)));
    else if(x.kind==='cod'&&!x.done){if(cap==null)cap=Math.max(0,CRC().day-craToday());const p=Math.min(cap,craPts({how:'s',r:x.x.r,l:+(((cod()||{}).level)||{})[x.x.s]||0,b:x.x.k==='back'}));cap-=p;x.xp=p>.15?Math.max(1,Math.round(p)):0}
    (x.kind==='eq'||(x.kind==='rung'&&x.ix===0)?must:bonus).push(x)}
  /* White Room: what is due today or late, and what he finished today */
  try{const W=wrWeekItems();if(W&&!L.rough)for(const o of c1Due(W.items,t)){const dn=o.done&&wrDone(o.x.id)===t;if(o.done?!dn:o.d>t)continue;const[a,b]=x13RunT(o.x);bonus.push({id:'w-'+o.x.id,kind:'wr',track:'wr',key:o.x.id,title:a,book:b,min:+o.x.min||15,done:dn,due:o.d,ch:o.ch,pdf:(o.flow||o.x).pdf||'',o,wx:Math.max(1,Math.min(4,Math.round(+o.x.xp||1))),xp:Math.max(1,Math.min(4,Math.round(+o.x.xp||1)))*(1-ptBefore(t,o.x.id))})}}catch(e){}
  for(const x of must.concat(bonus))x.pt=x.key&&!x.done?ptOf(L,x.key):0;
  return{must,bonus,items,strip}}
/* one row can stand for several queue items */
const d17Own=(x,id)=>x.id===id||(x.doses||[]).some(d=>d.id===id);
/* what a missed Base would cost: 2, 4, 6 in a week */
function d17Cost(id){const X=rust(),n=(X.wk||{})[monday(todayKey())+'|'+id]||0;return RC().miss[n]||0}
function d17Sub(x,P,i,L,op){const mn=x.min?qnFmt(x.min):'',a=[],[,ex]=d17T(x);
  if(op&&x.kind==='rung'&&x.ix===0)a.push(x13Who(x));if(x.missed)return'Missed';if(x.skip)return'Skipped today';
  if(x.pt){const p=(L.pt||{})[x.key]||{};a.push(p.pg?`At page ${p.pg}${p.of?' of '+p.of:''}`:Math.round(100*x.pt)+'% done')}
  if(x.doses){const n=x.doses.filter(d=>d.done).length;if(!x.done)a.push(n?`${n} of ${x.doses.length} taken`:'');a.push(mn)}
  else if(x.kind==='wr')a.push(x.done&&x.o.flow&&wrmRead(wrmNote(x.key))?'Took '+qnFmt(wrmRead(wrmNote(x.key))):mn,'White Room',x.done?'':x.due<todayKey()?'catch up':'due today');
  else if(x.kind==='rung')a.push(op?'':ex,mn,x.ix?T.find(z=>z.id===x.track).n+' '+LN[x.ix]:'');
  else if(x.kind==='quest')a.push('Quest',x.sub);
  else if(x.kind==='soc')a.push(mn,'Social');
  else if(x.kind==='cod')a.push(mn,'Coding');else if(x.kind==='drone')a.push(mn,'Drone');
  else if(x.kind==='eq')a.push('Emergency quest',x.waitTxt);
  else a.push(mn);
  if(x.kind==='rung'&&x.ix===0&&!x.done){const c=d17Cost(x.track)*(1-(x.pt||0));if(c)a.push(`−${d17n(c)} XP if missed`)}
  if(x.wait&&x.kind==='rung')a.push('after '+LN[x.ix-1]);
  return a.filter(Boolean).join(', ')}
/* the mark on the left finishes the task, with the same tap the panels use */
function d17Mark(x,ed){const tk='<span class="tick"></span>',nm=esc(d17T(x)[0]),dis=ed?'':'disabled',B=(at,c)=>`<button type="button" class="mk${c?' '+c:''}" ${at}>${tk}</button>`;
  if(x.kind==='rung'){if(x.skip)return B(`data-unskip="${x.track}" aria-label="Undo the skip: ${nm}" ${dis}`);if(x.nums&&x.nums.length&&!x.done)return B(`data-d17log="${esc(x.id)}" aria-label="Log ${nm}" ${ed&&!x.wait?'':'disabled'}`);
    return B(`data-t="${x.track}" data-l="${x.ix+1}" aria-pressed="${!!x.done}" aria-label="${nm}: ${x.done?'done, undo it':'finish it'}" ${ed&&!x.wait?'':'disabled'}`,'rung')}
  if(x.kind==='wr')return x.done?B(`data-d17unwr="${esc(x.key)}" aria-pressed="true" aria-label="${nm}: done, undo it" ${dis}`):B(`data-qnwr="${esc(x.key)}|${x.wx}" aria-pressed="false" aria-label="${nm}: finish it" ${dis}`);
  if(x.done||x.skip||x.wait)return B('disabled aria-hidden="true"');
  if(x.kind==='quest'&&x.plus)return B(`data-qlog="${x.n}|${x.ix}" aria-label="Log today: ${nm}" ${dis}`);
  if(x.kind==='cod')return B(`data-w16main="c-${x.x.s}${esc(x.x.id)}" aria-label="Log ${nm}"`);if(x.kind==='drone')return B('data-d17log="c-drone" aria-label="Log the drone day"');
  if(x.kind==='soc')return B(`data-qnjump="mind|#msoa" aria-label="Open ${nm}"`);
  return B(`data-d17="${esc(x.id)}" aria-label="Open ${nm}"`)}
/* the card a row opens: the Next card, plus White Room runs */
function d17Card(x,ed,L,only){const part=ed&&!x.done&&!x.skip&&!x.wait&&((x.kind==='rung'&&!x.doses&&(+x.min||0)>=15&&!(x.track==='mind'&&+x.lv.q&&mqOn()))||x.kind==='wr'),
    pb=part?`<button type="button" class="x-btn q" data-d17log="${esc(x.id)}" aria-expanded="${d17pt===x.id}">${x.nums&&x.nums.length?'Log it':x.pt?'Change':'Part done'}</button>`:'',lat=id=>`<button class="x-btn q" data-qnlater="${esc(id)}" aria-label="Later: move it to the next part of the day">Later</button>`;
  if(x.kind==='wr'){const a=(x.pdf?`<button class="x-btn" data-wfopen="${esc(x.pdf)}|${esc(x.o.x.t||'Flow run')}">${(x.o.flow||{}).ch1?'Open the PDF':'Open the run'}</button>`:(x.o.flow||{}).ch1&&x.o.flow.kind==='rehearsal'&&!x.done?'<button type="button" class="x-btn" data-c1copy>Copy “rehearsal”</button>':`<a class="x-btn" href="#mind/room">Open</a>`)+(x.done||!ed?'':`<button class="x-btn q" data-qnwr="${esc(x.key)}|${x.wx}">Done</button>`)+pb;
    return only?a:`<div class="x-one v-room"><div class="x-who">White Room, about ${qnFmt(x.min)}</div><h2>${esc(x.title)}</h2>${x.book?`<p class="x-soft">${esc(x.book)}</p>`:''}<div class="qna x-btns">${a}</div>${(x.o.flow||{}).ch1&&x.o.flow.scene?`<p class="x-soft">${esc(x.o.flow.scene)}</p>`:''}</div>`}
  if(x.doses){const D=x.doses.map(d=>x13Dose(x.track,d.dose,d.title,d.done,ed)).join('');if(only)return'';
    return `<div class="x-one v-shadow"><div class="x-who">${T.find(z=>z.id===x.track).n} Base</div><h2>${esc(x.title)}</h2>${x.more||x.lv.t?`<p class="x-soft">${esc(x.lv.t)}</p>`:''}<div class="x-doses" role="group" aria-label="Doses">${D}</div>${x.steps.length?`<details class="x-fold" id="qnm-${esc(x.id)}" ${openDet.has('qnm-'+x.id)?'open':''}><summary>${x.steps.length} notes</summary><ol class="d17st">${x.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>`:''}</div>`}
  if(x.done||x.skip||(x.wait&&x.kind!=='eq')){return only?'':`<div class="x-one v-${x14V(x)}"><div class="x-who">${esc(x13Who(x))}</div><h2>${esc(x.title)}</h2>${x.sub||x.more?`<p class="x-soft">${esc(x.more||x.sub)}</p>`:''}${(x.steps||[]).length?`<ol class="d17st">${x.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`:''}</div>`}
  if(only){const a=qnCard(x,ed,L,1);return a?a+pb+lat(x.id):''}
  return qnCard(x,ed,L).replace('<button class="x-btn q" data-qnlater',pb+'<button class="x-btn q" data-qnlater')}
function d17Row(x,o){const{P,i,L,ed,nx}=o,fm=d17pt===x.id,is=nx&&d17Own(x,nx.id)&&!x.done,op=!fm&&(d17open===x.id||(is&&!d17open&&d17shut!==x.id)),[tt]=d17T(x),sh=x.track==='body'||x.track==='look'?' k-d':x.track==='wr'||x.track==='soc'?' k-s':x.track==='quest'?' k-b':'',
    paid=x.done?x.xp:0,xp=x.done&&!x.xp?'':x.xp?`<span class="xp">+${d17n(x.xp)}<small>XP</small></span>`:`<span class="xp s">${x.kind==='quest'?'Quest':x.kind==='soc'?'Social':''}</span>`;
  const ds=x.doses&&!op&&!x.done&&!x.skip?`<div class="dz">${x.doses.map(d=>{const[a]=String(d.title).split(/,\s*/);return `<button type="button" data-dose="${x.track}|${d.dose}" aria-pressed="${d.done}" ${ed?'':'disabled'}><i></i>${esc(a)}</button>`}).join('')}</div>`:'',
    ac=is&&!op&&!fm?d17Card(x,ed,L,1):'',tm=x.kind==='wr'&&x.done&&ed&&x.o.flow&&(op||wrmEdit===x.key||!wrmRead(wrmNote(x.key)))?wrmHTML(x.o.flow):'';
  return `<div class="d17r${sh}${is?' nx':''}${x.done?' dn':''}${x.skip?' sk':''}${x.wait?' wt':''}${op||fm?' op':''}${x.kind==='eq'?' eq':''}" data-d17id="${esc(x.id)}" style="--c:${D17C[x.track]||'#fff'}${x.pt?';--pf:'+Math.round(100*x.pt)+'%':''}">${d17Mark(x,ed)}
   <button type="button" class="tb" data-d17="${esc(x.id)}" aria-expanded="${op}"><span class="tt">${esc(tt).replace(/(\d)–(\d)/g,'$1\u2060–\u2060$2')}</span><span class="sb">${esc(d17Sub(x,P,i,L,op))}</span></button>${xp}<span class="ct" aria-hidden="true"></span>${x.pt?'<span class="pf" aria-hidden="true"></span>':''}
   ${ds}${tm}${ac?`<div class="ac qna">${ac}</div>`:''}${op?`<div class="pn">${d17Card(x,ed,L)}</div>`:''}${fm?d17Form(x):''}</div>`}
/* ---- the strip: level, the day's XP piece by piece, and what the day opens ---- */
function d17Pot(D){const X=rust(),d=X.days[X.days.length-1]||{xt:{mind:0,body:0,look:0},earn:0,cr:{}},w=wrXpDay(todayKey(),D.L),left=[];let sum=0;
  for(const x of D.must.concat(D.bonus)){if(x.done||x.skip||!x.xp)continue;const v=Math.max(0,x.xp-(x.pt?(x.kind==='wr'?x.wx*Math.max(0,ptC(x.pt)-ptBefore(todayKey(),x.key)):ptR(x.xp*ptC(x.pt))):0));sum+=v;for(let j=0;j<Math.round(v);j++)left.push(x.track)}
  const got=[];for(const[k,v]of[['mind',d.xt.mind-w],['wr',w],['body',d.xt.body],['look',d.xt.look]]){const n=Math.floor(v+1e-6);for(let j=0;j<n;j++)got.push(k)}
  const e=ptR(d.earn||0);while(got.length>Math.floor(e+1e-6))got.pop();while(got.length<Math.floor(e+1e-6))got.push('mind');
  return{e,tot:ptR(e+sum),got,left,part:e-Math.floor(e+1e-6)}}
function d17Rew(D,c,st,i){const o=[],q=T.filter(tr=>!covered(tr.id,todayKey(),i)).length,b=q?`${q} Base${q>1?'s':''} to go`:'',X=rust(),L=levelOf(Math.round(X.rx)),y=X.rows[X.rows.length-2],was=y?levelOf(Math.round(y.rx)).l:L.l,up=T.some(tr=>(i.lv[tr.id]||0)>=2),tr=String(c.treat||''),ts=/chapter/i.test(tr)&&/episode/i.test(tr)?'One chapter or episode':tr.split(/[,(]/)[0].slice(0,26);
  o.push(st.miss===1&&ts?[ts,!q,q?b:'Unlocked',100*(3-q)/3]:['Chain, day '+(st.run+(q?1:0)),!q,q?b:'Kept',100*(3-q)/3]);
  if(hLib().on)o.push(['An edit',up,up?'Unlocked':'Any +1',0]);
  o.push(L.l>was?['Level '+L.l,true,'Reached',100]:['Level '+(L.l+1),false,Math.max(1,Math.ceil(L.next-X.rx-1e-6))+' XP to go',pctIn(X.rx,L)]);
  return `<div class="tr" style="--n:${o.length}">${o.map(x=>`<div class="${x[1]?'got':''}" style="--f:${Math.round(x[3])}%"><b>${esc(x[0])}</b><span>${esc(x[2])}</span></div>`).join('')}</div>`}
function d17HTML(P,i,L,c){try{const t=todayKey(),ed=editable(t),D=d17List(P,i,L);D.L=L;const nx=qnNext(D.items.filter(x=>!(x.kind==='drone'&&!D.bonus.includes(x)))),X=rust(),lv=levelOf(Math.round(X.rx)),st=stats(),pot=d17Pot(D),
      cnt=D.must.concat(D.bonus).filter(x=>!x.skip),dn=cnt.filter(x=>x.done).length,q=D.must.filter(x=>!x.done&&!x.skip&&!x.wait).length,h=new Date().getHours()+new Date().getMinutes()/60,heat=q?Math.max(0,Math.min(1,(h-15)/7)):0,o={P,i,L,ed,nx},
      B=c1D()?D.bonus.filter(x=>x.kind!=='wr'):D.bonus,off=B.filter(x=>!x.done&&!x.skip).reduce((a,x)=>a+x.xp-(x.pt?ptR(x.xp*ptC(x.pt)):0),0),segs=pot.got.map((k,j)=>`<i class="on" style="--c:${D17C[k]}" data-j="${j}"></i>`).concat(pot.left.map((k,j)=>`<i style="--c:${D17C[k]}${j===0&&pot.part>.05?`;--p:${Math.round(100*pot.part)}%" class="pt`:''}"></i>`));
    d17now={L:L,lit:pot.got.length,e:pot.e,all:info(t).all,lv:lv.l,done:new Set(D.must.concat(D.bonus).filter(x=>x.done).map(x=>x.id)),pt:Object.fromEntries(cnt.filter(x=>x.pt).map(x=>[x.id,x.pt]))};
    const rows=a=>a.map(x=>d17Row(x,o)).join(''),pz=rPZone();
    let b=`<section class="d17" style="--heat:${heat.toFixed(3)}" aria-label="Today"><div class="x-lvl"><b>Level ${lv.l}</b><em>rank ${esc(RANKS[X.rank][0])}</em><span>${Math.max(1,Math.ceil(lv.next-X.rx-1e-6))} XP to Level ${lv.l+1}</span></div><div class="lb"><i style="--p:${pctIn(X.rx,lv).toFixed(1)}%"></i></div>
     <div class="er"><b>Earned today</b><span aria-live="polite"><em>${d17n(pot.e)}</em> of ${d17n(pot.tot)} XP</span></div>${segs.length?`<div class="sgs" aria-hidden="true">${segs.join('')}</div>`:''}${d17Rew(D,c,st,i)}</section>`;
    let m='';const ask=mqAskHTML();
    if(!D.items.length)m+=ask+`<section class="d17 qn"><div class="d17e"><h2>Nothing is loaded for today</h2><p class="x-soft">Ask Claude to load the week.</p></div></section>`;
    else{m+=`<section class="d17 qn" style="--heat:${heat.toFixed(3)}" aria-label="Today's tasks">${D.must.length?`<div class="must${pz.length?' pz':''}">${d18Emb(heat)}<div class="gh"><b>Must do</b><span>${q?`${q} left, day ends in ${d17Left()}`:'All in'}</span></div>${rows(D.must)}</div>`:''}${ask}
      ${c1Main(D,rows)}${B.length?`<div class="bon"><div class="gh"><b>Bonus</b><span>${off>.05?d17n(Math.round(off*10)/10)+' XP on offer':B.every(x=>x.done||x.skip)?'All done':'Extra practice'}</span></div>${rows(B)}</div>`:''}
      <button class="x-all" data-qnall aria-expanded="${qnOpen}">${qnOpen?'Hide the day by hours':'The day by hours'}<span>${dn} of ${cnt.length} done</span></button>`;
      if(qnOpen){m+='<div class="x-then">';for(const[s,lab]of QN_SLOTS){const xs=D.items.filter(x=>x.slot===s),w=s==='evening'?c1Hours(D):'';if(xs.length||w)m+=`<h3>${esc(lab)}</h3>`+xs.map(x=>x13Then(x,(x.done?' done':'')+(x===nx?' cur':'')+(x.skip||x.rest?' off':''))).join('')+w}
        if(D.strip.length)m+='<h3>All day</h3>'+D.strip.map(s=>`<p class="x-soft${s.done?' done':''}">${esc(s.t)}</p>`).join('');m+='</div>'}
      if(!nx&&dn){const tm=planFor(add(t,1)).tracks.mind||{},f=(L.next||'').trim()||(tm.b&&!tm.b.rest?qnTitle(tm.b.t):'');m+=`<div class="d17e"><h2>Everything for today is done</h2><p class="x-soft">${f?'Rest. Tomorrow starts with: '+esc(f):'Rest.'}</p></div>`}
      m+='</section>'}
    return b+m}catch(e){console.error(e);return qnHTML(P,i,L,c)}}
let d17now=null;
function d17Left(){const d=new Date(),m=24*60-(d.getHours()*60+d.getMinutes());return m<60?m+' min':m<180?Math.floor(m/60)+' h '+(m%60?m%60+' min':''):Math.round(m/60)+' h'}

/* ---- how far did you get? ---- */
const D17P=[[.25,'A quarter'],[.5,'Half'],[.75,'Three quarters'],[.9,'Nearly all']];
function d17Meta(x){const lv=x.lv||{};return{pdf:!!(lv.pdf||lv.pages),of:+lv.pages||0,full:x.kind==='rung'&&x.ix===0&&x.track==='mind'&&(+lv.min||0)>=20?+lv.min:0,xp:x.kind==='wr'?x.xp:x.xp}}
let d17f=null; /* what he has set in the open form, so a sync in the middle loses nothing */
function d17Form(x){if(x.nums&&x.nums.length||x.kind==='drone')return `<div class="pn d17f">${droForm(x.k,x.nums)}</div>`;const M0=d17Meta(x),p=(logOf(x.k||todayKey()).pt||{})[x.key]||{},F=d17f&&d17f.id===x.id?d17f:(d17f={id:x.id,f:+p.f||0,pg:p.pg||'',of:p.of||M0.of||'',full:!!p.full});
  return `<div class="pn d17f" role="group" aria-label="How far did you get?"><h4>How far did you get?</h4>
   ${M0.pdf?`<div class="pgs"><label>Page you reached<input type="number" inputmode="numeric" id="d17pg" min="0" max="999" value="${esc(F.pg)}" placeholder="0"></label><label>of<input type="number" inputmode="numeric" id="d17of" min="1" max="999" value="${esc(F.of)}" placeholder="pages"></label></div>`
    :`<div class="ps" style="--k:${D17P.filter(a=>F.f>=a[0]-.01).length}">${D17P.map(a=>`<button type="button" data-d17f="${a[0]}" class="${F.f>=a[0]-.01?'on':''}" aria-pressed="${Math.abs(F.f-a[0])<.01}"><i></i>${a[1]}</button>`).join('')}</div>`}
   ${M0.full?`<label class="x-check"><input type="checkbox" id="d17full" ${F.full?'checked':''}><span>I put in the full ${qnFmt(M0.full)}. The Base counts, and the plan still carries on from here.</span></label>`:''}
   <p class="py" aria-live="polite">${d17Pay(x)}</p><div class="fb"><button type="button" class="fbb" data-d17save="${esc(x.id)}" ${F.f>0?'':'disabled'}>Save</button><button type="button" class="fbb q" data-d17log="${esc(x.id)}">Close</button>${p.f?`<button type="button" class="fbb q" data-d17clr="${esc(x.id)}">Clear</button>`:''}</div></div>`}
function d17Pay(x){const F=d17f||{},v=F.full?x.xp:ptR(x.xp*ptC(F.f||0));return F.f>0?`<b>+${d17n(v)} XP</b> ${F.full?'and the Base is in.':`for ${Math.round(100*F.f)}% of the work.${x.kind==='wr'?' The rest pays when you finish.':x.kind==='rung'&&x.ix===0?' The Base is still open.':''}`}`:'Half the work pays 30% of the XP.'}
function d17Find(id){if(ptS&&ptS.id===id)return ptS;const t=todayKey(),D=d17List(planFor(t),info(t),logOf(t));return D.must.concat(D.bonus).find(x=>x.id===id)||null}
function d17Up(x){const n=document.querySelector('.d17f');if(!n)return;const p=n.querySelector('.py');if(p)p.innerHTML=d17Pay(x);const s=n.querySelector('[data-d17save]');if(s)s.disabled=!(d17f.f>0);n.querySelectorAll('[data-d17f]').forEach(b=>{const v=+b.dataset.d17f;b.classList.toggle('on',d17f.f>=v-.01);b.setAttribute('aria-pressed',Math.abs(d17f.f-v)<.01)})}
document.addEventListener('input',e=>{const el=e.target;if(!d17f||!/^d17(pg|of|full)$/.test(el.id||''))return;if(el.id==='d17full')d17f.full=el.checked;else{d17f[el.id==='d17pg'?'pg':'of']=el.value;const a=+d17f.pg,b=+d17f.of;d17f.f=a>0&&b>0?Math.max(.01,Math.min(.99,a/b)):0}const x=d17Find(d17f.id);if(x)d17Up(x)});
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q('[data-ptsheet]')){const[a,c,k]=b.dataset.ptsheet.split('|');ptOpen(a,c,k);return}
  if(b=q('#ptsh [data-d17log]')||(e.target.id==='ptsh'?e.target:null)){ptClose();SFX.play('hit');return}
  if(b=q('[data-d17log]')){const id=b.dataset.d17log;if(d17pt===id){d17pt=null;d17f=null}else{d17pt=id;d17f=null;w16dr=null;const x=d17Find(id);if(x&&(x.nums&&x.nums.length||x.kind==='drone')){w16open='dr';w16how='';if(x.nums&&x.nums.length&&b.classList.contains('mk'))w16dr={ses:Object.fromEntries(x.nums.map(n=>[n,'y']))}}}SFX.play('hit');render();if(d17pt)setTimeout(()=>{const n=document.querySelector('.d17f');if(n){const r=n.getBoundingClientRect();if(r.bottom>innerHeight-90)scrollBy({top:Math.min(r.top-120,r.bottom-innerHeight+100),behavior:PCALM()?'auto':'smooth'})}},60);return}
  if(b=q('[data-d17f]')){const v=+b.dataset.d17f;d17f.f=Math.abs((d17f.f||0)-v)<.01?0:v;SFX.play('xp',Math.round(v*4));const x=d17Find(d17f.id);if(x)d17Up(x);return}
  if(b=q('[data-d17save]')){const x=d17Find(b.dataset.d17save),F=d17f;if(!x||!F||!(F.f>0))return;const k=x.k||todayKey();d17pt=null;d17f=null;ptClose();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
    setLog(k,L=>{L.pt=L.pt||{};const p={f:Math.round(100*F.f)/100,at:new Date().toISOString()};if(+F.pg){p.pg=+F.pg;if(+F.of)p.of=+F.of}if(F.full)p.full=1;if(x.kind==='wr')p.xp=x.wx;L.pt[x.key]=p;if(F.full&&x.kind==='rung'&&x.ix===0){L.lv=L.lv||{};L.lv[x.track]=Math.max(1,L.lv[x.track]||0)}});SFX.play(F.full?'base':'sys');return}
  if(b=q('[data-d17clr]')){const x=d17Find(b.dataset.d17clr);if(!x)return;d17pt=null;d17f=null;ptClose();setLog(x.k||todayKey(),L=>{if(L.pt){delete L.pt[x.key];if(!Object.keys(L.pt).length)delete L.pt}});SFX.play('hit');return}
  if(b=q('[data-d17unwr]')){const id=b.dataset.d17unwr;setLog(todayKey(),L=>{if(L.wr){delete L.wr[id];if(!Object.keys(L.wr).length)delete L.wr}if(L.wrn){delete L.wrn[id];if(!Object.keys(L.wrn).length)delete L.wrn}});SFX.play('hit');return}
  if(b=q('[data-d17]')){const id=b.dataset.d17,on=b.getAttribute('aria-expanded')==='true';if(on){d17shut=id;if(d17open===id)d17open=null}else{d17open=id;if(d17shut===id)d17shut=null}d17pt=null;d17f=null;SFX.play('hit');render();return}});

/* the same form as a sheet, for Mind, Shadow, the White Room, the end of a session and the morning question: ptOpen('mind','b','2026-12-25'), ptOpen('wr',runId) */
let ptS=null;
function ptOpen(a,c,k){k=k||todayKey();let x;if(a==='wr'){const o=((wrWeekItems()||{}).items||[]).find(y=>y.x.id===c);if(!o)return;const w=Math.max(1,Math.min(4,Math.round(+o.x.xp||1)));x={id:'s-'+c,k,kind:'wr',track:'wr',key:c,title:x13RunT(o.x)[0],wx:w,xp:ptR(w*(1-ptBefore(k,c)))}}
  else{const lv=(planFor(k).tracks[a]||{})[c],ix=LV.indexOf(c);if(!lv)return;x={id:'s-'+a+c,k,kind:'rung',track:a,lk:c,ix,lv,key:ix?a+'.'+c:a,title:qnTitle(lv.t),xp:mqXpOf(a,k,lv,ix),nums:a==='mind'?droNums(lv):[]}}
  ptClose();ptS=x;d17f=null;w16dr=null;const s=document.createElement('div');s.id='ptsh';s.innerHTML=`<div class="d17r op" role="dialog" aria-modal="true" aria-label="How far did you get?" style="--c:${D17C[x.track]}"><p class="x-soft">${k===todayKey()?'':esc(fmtLong(k))+', '}${esc(d17T(x)[0])}</p>${d17Form(x)}${x.nums&&x.nums.length?`<button type="button" class="x-link" data-d17log="${esc(x.id)}">Close</button>`:''}</div>`;document.body.append(s);document.body.classList.add('noscroll');SFX.play('hit')}
function ptClose(){const s=$('#ptsh');if(s)s.remove();if(ptS){ptS=null;d17f=null;document.body.classList.toggle('noscroll',!!R)}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ptS)ptClose()});
/* "Part done" on a rung's own page; question days count their questions instead */
const ptLink=(a,lk,lv,ix,k)=>k!==todayKey()||!editable(k)||(+lv.min||0)<15||lv.in==='doses'||(a==='mind'&&+lv.q&&mqOn())?'':`<button type="button" class="x-link d17pl" data-ptsheet="${a}|${lk}">${droNums(lv).length&&a==='mind'?'Log how far you got':'Part done?'}${ptOf(logOf(k),ix?a+'.'+lk:a)?`, ${Math.round(100*ptOf(logOf(k),ix?a+'.'+lk:a))}% so far`:''}</button>`;
/* the end of a session: "Part of it" */
$('#run').addEventListener('click',e=>{const pf=R&&e.target.closest('[data-pf]');if(pf){R.pf=pf.dataset.pf;saveR();drawRun();return}const b=e.target.closest('#r-save');if(!b||!R||R.fin!=='p')return;const k=todayKey(),lv=(planFor(k).tracks[R.t]||{})[R.lk||LV[R.ix||0]]||{},ix=R.ix||0,f=+R.pf||0,key=ix?R.t+'.'+LV[ix]:R.t;if(droNums(lv).length&&R.t==='mind'){setTimeout(()=>ptOpen('mind',LV[ix],k),500);return}if(f)setLog(k,L=>{L.pt=L.pt||{};L.pt[key]={f,at:new Date().toISOString()}})},true);

/* ---- after each render of Main: the cut through the row, then the XP flies ---- */
let d17tap=null,d17ta=0; /* only his own tap sets anything flying: a sync or a reload never does */
for(const e of ['pointerdown','keydown'])document.addEventListener(e,()=>{d17ta=Date.now()},true);
document.addEventListener('pointerdown',e=>{const r=e.target.closest&&e.target.closest('.d17r');d17tap=r?{id:r.dataset.d17id,at:Date.now(),y:e.clientY}:null},true);
function d17After(){const n=d17now,w=d17was,t=todayKey();d17now=null;if(!n)return;d17was={t,lit:n.lit,e:n.e,done:n.done,all:n.all,lv:n.lv,pt:n.pt};if(!w||w.t!==t||Date.now()-d17ta>8000)return;const V=$('#v-today');
  const fresh=[...n.done].filter(id=>!w.done.has(id)),part=Object.keys(n.pt).filter(id=>(n.pt[id]||0)>(w.pt[id]||0));
  for(const id of fresh){const r=V.querySelector(`.d17r[data-d17id="${CSS.escape(id)}"]`);if(r)r.classList.add('go')}
  const gain=n.lit-w.lit;if(n.e>w.e+.04)d17Fly(fresh[0]||part[0]||(d17tap||{}).id,w.lit,gain,w.e,n.e);
  if(n.all&&!w.all&&v3Once('dayclear.'+t))d17q.push(['clr',{xp:n.e,lv:n.lv}]);
  if(d17q.length)setTimeout(d17Next,PCALM()?200:900+Math.max(0,gain)*110)}
function d17Fly(id,from,n,e0,e1){const V=$('#v-today'),box=V.querySelector('.sgs'),em=V.querySelector('.er em'),calm=PCALM();if(!box||!em)return;const R=id&&V.querySelector(`.d17r[data-d17id="${CSS.escape(id)}"] .xp`),br=box.getBoundingClientRect(),seen=br.top>60&&br.bottom<innerHeight-80;
  if(!seen)d17Hud(e0,e1);if(calm||n<1){if(n<1&&!calm){em.classList.add('jmp')}return}
  const a=R?R.getBoundingClientRect():{left:innerWidth/2,top:(d17tap||{}).y||innerHeight/2,width:20},SG=[...box.children],ar=$('#arena');em.textContent=d17n(e0);
  if(ar&&!ar.hidden){ar.classList.add('hit');setTimeout(()=>ar.classList.remove('hit'),190)}
  /* the new pieces are the ones whose colour he just earned: mark the last n lit of that colour */
  const col=R?getComputedStyle(R).color:'#fff',lit=SG.filter(x=>x.classList.contains('on')),mine=lit.filter(x=>x.style.getPropertyValue('--c')===(R?R.closest('.d17r').style.getPropertyValue('--c'):'')),N=(mine.length>=n?mine:lit).slice(-n);N.forEach(x=>x.classList.add('wt'));
  N.forEach((s,i)=>{const f=document.createElement('span');f.className='d17x';f.style.background=col;f.style.color=col;document.body.append(f);const r=s.getBoundingClientRect(),x0=a.left+i*7,y0=a.top+4,x1=seen?r.left+r.width/2-11:innerWidth/2-11,y1=seen?r.top+2:70;
    f.animate([{transform:`translate(${x0}px,${y0}px) skewX(-16deg) scale(.6)`,opacity:0},{transform:`translate(${x0-26-i*12}px,${y0+18}px) skewX(-16deg) scale(1.25)`,opacity:1,offset:.28,easing:'cubic-bezier(.6,0,.9,.4)'},{transform:`translate(${x1}px,${y1}px) skewX(-16deg) scale(1)`,opacity:1}],{duration:560,delay:120+i*110,fill:'both'}).finished.then(()=>{f.remove();s.classList.remove('wt');s.classList.add('nw');SFX.play('xp',from+i);try{navigator.vibrate&&navigator.vibrate(12)}catch(z){}
      const m=$('#v-today .er em');if(m){m.textContent=d17n(i===n-1?e1:Math.min(e1,Math.floor(e0)+i+1));m.classList.remove('jmp');void m.offsetWidth;m.classList.add('jmp')}},()=>f.remove())})}
/* when the bar is off screen, a small copy drops in from the top */
let d17ht=0;function d17Hud(a,b){let h=$('#d17hud');if(!h){h=document.createElement('div');h.id='d17hud';h.setAttribute('aria-hidden','true');document.body.append(h)}const tot=$('#v-today .er span'),m=tot&&/of ([\d.]+)/.exec(tot.textContent);h.innerHTML=`<b>+${d17n(b-a)} XP</b><span>${d17n(b)}${m?' of '+m[1]:''} today</span><i style="--p:${m?Math.min(100,100*b/m[1]).toFixed(0):0}%"></i>`;h.classList.remove('on');void h.offsetWidth;h.classList.add('on');clearTimeout(d17ht);d17ht=setTimeout(()=>h.classList.remove('on'),2300)}

/* ---- Day clear and Level up, full screen, cut in two along the slash ---- */
function d17Free(){return !OP&&!R&&document.body.dataset.d17ov!=='1'&&$('#sheet').hidden&&$('#promo').hidden&&!document.querySelector('#hype:not([hidden]),#d17ov')}
function d17Next(){if(!d17q.length)return;if(document.hidden||!d17Free()){setTimeout(d17Next,700);return}const[k,d]=d17q.shift();d17Show(k,d)}
function d17Show(k,d){const C=pc();if(!C)return;const o=document.createElement('button');o.type='button';o.id='d17ov';o.className=k;const imgs=k==='clr'?((C.mind||{}).opening||[])[0]+'.webp':(C.shadow||{}).photo,L=d.L||levelOf(Math.round(rust().rx)),nr=RANKS[rust().rank+1],st=stats(),c=cfg(),tr=String(c.treat||'');
  const pic=n=>`<span class="pic t${n}">${pImg(imgs,'',k==='clr'?'50% 12%':'50% 8%')}</span>`;
  o.innerHTML=k==='clr'?`${pic(1)}${pic(2)}<span class="sl"></span><span class="tx"><b>Day clear</b><span><span>${d17n(d.xp)} XP earned today</span><span>Level ${d.lv}</span></span><u>${st.status[add(todayKey(),-1)]==='rep'&&/chapter|episode/i.test(tr)?'One chapter or episode, unlocked':`Chain, day ${st.run}`}</u></span>`
    :`${pic(1)}${pic(2)}<span class="was w1">${L.l-1}</span><span class="was w2">${L.l-1}</span><span class="big">${L.l}</span><span class="sl"></span><span class="tx"><b>Level up</b><span><span>${Math.max(1,Math.ceil(L.next-rust().rx-1e-6))} XP to Level ${L.l+1}</span><span>${nr?`Rank ${nr[0]} at Level ${nr[1]}`:'Top rank'}</span></span><u>Continue</u></span>`;
  o.setAttribute('aria-label',k==='clr'?`Day clear. ${d17n(d.xp)} XP earned today. Tap to close`:`Level up. Level ${L.l}. Tap to close`);document.body.append(o);pHydrate(o);document.body.dataset.d17ov='1';document.body.classList.add('noscroll');o.classList.add('in');SFX.play(k==='clr'?'perfect':'rank');try{(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&navigator.vibrate&&navigator.vibrate([20,40,60])}catch(e){}
  const t0=Date.now(),end=()=>{if(Date.now()-t0<450)return;o.onclick=null;delete document.body.dataset.d17ov;document.body.classList.toggle('noscroll',!!R);const f=()=>{o.remove();setTimeout(d17Next,160)};PCALM()?f():o.animate([{opacity:1},{opacity:0,transform:'scale(1.04)'}],{duration:240,easing:'ease-out',fill:'forwards'}).finished.then(f,f)};
  o.onclick=end;o.onkeydown=e=>{if(e.key==='Escape')end()};setTimeout(()=>o.focus({preventScroll:true}),60)}
/* for src/tests/test_v63.py */
window.d17Debug=()=>{const t=todayKey(),P=planFor(t),i=info(t),L=logOf(t),D=d17List(P,i,L),f=x=>({id:x.id,k:x.kind,t:d17T(x)[0],xp:x.xp,pt:x.pt,d:!!x.done,w:!!x.wait,s:!!x.skip});D.L=L;const p=d17Pot(D);return{must:D.must.map(f),bonus:D.bonus.map(f),earned:p.e,total:p.tot,lit:p.got.length,log:{lv:L.lv,pt:L.pt,dr:L.dr,wr:L.wr,dose:L.dose},rx:rust().rx,life:rust().life,open:d17open}};
window.d17Fn={trackXP,mqState,ptC,wrXpDay,rDay:k=>rDay(k,new Set()),rust,setLog,monday,add,info,show:d17Show,levelOf,craDay};
