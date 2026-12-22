function renderQuests(){const o=$('#v-quests');
  if(!qc()){o.innerHTML=`<div class="qban">The quests load from your data repo. ${G.token?'Syncing…':'Connect it in Sunday → Sync first.'}</div>`;return}
  const s=qs(),[a,b]=qPath,fresh=!s.chars.length&&!s.hall.length&&!Object.keys(s.lines).some(n=>(s.lines[n].st||'new')!=='new');
  let mode='board';
  if(x13tab==='cast'||(!a&&fresh&&x13tab!=='titles')){o.innerHTML=qPickHTML();mode='pick'}
  else if(a&&qLine(a)&&b!=null&&qLine(a).levels[+b]){o.innerHTML=qLevelHTML(+a,+b);mode='level'}
  else if(a&&qLine(a)){o.innerHTML=qLineHTML(+a);mode='line'}
  else o.innerHTML=x13tab==='titles'?x13Titles():x13tab==='lines'?qBoardHTML()+scoutLowHTML():qBoardHTML()+scoutHTML();
  o.dataset.mode=mode;qHydrate(o);pHydrate(o);qMount(o);
  const act=qActive(),lc=a&&qLine(a)?qChar(qLine(a).owner):act.length?qChar(act[0]):null,amb=$('#amb');if(amb&&lc)amb.style.setProperty('--qcol',lc.c);
  if(qDraw){qDraw=false;o.classList.remove('qdraw');void o.offsetWidth;o.classList.add('qdraw');setTimeout(()=>o.classList.remove('qdraw'),1600)}
  const tr=o.querySelector('.qtree');if(tr){const lit=[...tr.querySelectorAll('.qnode.done')].pop(),rail=tr.querySelector('.qrail');
    const h=lit?lit.offsetTop+lit.offsetHeight/2-22:0;requestAnimationFrame(()=>requestAnimationFrame(()=>rail.style.setProperty('--h',Math.max(0,h)+'px')))}
  if(qCanEdit())loadYT().catch(()=>{});
  if(a&&b!=null&&qLine(a)&&qIsBoss(+a,+b)&&qV(+a,+b).entry==='pending'&&qCanEdit()&&!QP)setTimeout(()=>qEntry(+a,+b,null),60)}
function qPickHTML(){const C=qc(),s=qs(),act=qActive(),slots=qSlots('charSlots'),full=act.length>=slots,sug=(C.rules.suggest||{}).char,sun=parse(todayKey()).getDay()===0;
  const feat=act[0]||sug||(C.chars[0]||{}).id;
  let h=`<div class="qrh">${act.length||s.hall.length?'<a class="qback" href="#quests">‹ Quests</a>':''}<small>Quests</small><h2>${act.length?'Characters':'Choose your character'}</h2><p>${act.length?act.length+' of '+slots+' slot'+(slots>1?'s':'')+' in use · ':'Each character opens their own quest lines · '}${slots<2?'Rank D opens a second slot':'Master a character to free their slot'}</p></div><div class="qros">`;
  const order=[...C.chars].sort((x,y)=>(y.id===feat)-(x.id===feat));
  for(const c of order){const on=act.includes(c.id),mast=qInHall(c.id),sy=qSync(c.id),loop=qLoop(c.id),isF=c.id===feat;let cls='',tag='',sub='';
    if(mast){cls='mast';tag='<span class="qtag">MASTERED</span>'}
    else if(on){cls='on';tag='<span class="qtag">ACTIVE</span>'}
    else if(full){cls='lock';sub=`<span class="qlr">${esc(qLockWhy(act,slots))}</span>`}
    else if(c.id===sug&&!act.length)tag='<span class="qtag sug">START HERE</span>';
    const pic=c.mastery&&mast?qPic(c.mastery,'',c.pos,.65):loop?`<div class="qpo">${pImg(loop+'.webp')}</div>`:qPic(c.img,'',c.pos,.65);
    h+=`<button class="qrc ${cls}${isF?' feat':''}" data-qchar="${esc(c.id)}" style="--qc:${c.c}" aria-label="${esc(c.name+', '+c.title+(cls==='lock'?', locked':''))}">${pic}${isF&&loop&&cls!=='lock'?`<video data-qv="${esc(c.id)}" aria-hidden="true"></video>`:''}<span class="qsh" aria-hidden="true"></span>${tag}${cls==='lock'?QLOCK:''}<span class="qci"><span class="qcn">${esc(c.name)}</span><span class="qct">${esc(c.title)}</span><span class="qbar"><i style="--w:${sy.pct}%"></i></span><span class="qbt"><span>Sync</span><b>${sy.pct}%</b></span>${sub}</span></button>`}
  h+='</div>';
  if(sun&&act.length)h+=`<div class="qsec"><h3>Release (Sundays only)</h3><p class="qmd">Only if a path has become impossible, such as no real event to run a Boss on. Progress and Sync are kept, and lines nobody else opens are parked.</p><div class="row">${act.map(id=>`<button class="btn ghost" data-qrel="${esc(id)}">Release ${esc(qChar(id).name)}</button>`).join('')}</div></div>`;
  return h}
function qBoardHTML(){const C=qc(),s=qs(),act=qActive(),ls=qSlots('lineSlots'),used=qActiveLines().length,sugL=(C.rules.suggest||{}).line;
  let h='';const all=x13tab==='lines';
  if(!all){if(act.length){h+=qHeroHTML(act[0]);
    if(act.length>1)h+=`<div class="qchars" style="--n:${act.length-1}">${act.slice(1).map(id=>{const c=qChar(id),sy=qSync(id);return `<a class="qmini" href="#quests/pick" style="--qc:${c.c}">${qPic(c.img,'',c.pos,.8)}<div><b>${esc(c.name)}</b><small>${esc(c.title)}</small><div class="qbar"><i style="--w:${sy.pct}%"></i></div><div class="qbt"><span>Sync</span><b>${sy.pct}%</b></div></div></a>`}).join('')}</div>`}
  if(act.length<qSlots('charSlots'))h+=`<a class="qback qadd" href="#quests/pick">+ Choose ${act.length?'a second':'a'} character</a>`;
  const due=[];for(const n of qActiveLines())qLine(n).levels.forEach((lv,i)=>{const st=qStatus(n,i);if(st==='due')due.push(`<div class="qban due" style="--qc:${qChar(qLine(n).owner).c}"><a href="#quests/${n}/${i}">${qV(n,i).redo?'Redo the Pass':'Retention check due'}: Line ${n} · ${esc(lv.id)} · ${esc(lv.name)} ›</a></div>`)});
  h+=due.join('')}
  const avail=C.lines.filter(L=>qAvail(L.n)),g={active:[],ready:[],parked:[],done:[]};
  for(const L of avail){const st=(qL(L.n)||{}).st;g[st==='active'?'active':st==='parked'?'parked':st==='done'?'done':'ready'].push(L)}
  g.ready.sort((x,y)=>(y.n===sugL)-(x.n===sugL)||x.n-y.n);
  const none=!Object.keys(s.lines).some(n=>(s.lines[n].st||'new')!=='new');
  h+=`<h2 class="qh2">${all?'Quest lines':'Running'}<small>${used} of ${ls} slot${ls>1?'s':''} in use</small></h2>`;
  if(!avail.length)h+='<div class="qban">Choose a character to open their quest lines.</div>';
  else if(!g.active.length)h+=`<div class="qban">${none&&g.ready.some(L=>L.n===sugL)?'Start with Line '+sugL+', '+esc(qLine(sugL).name)+'. It feeds straight into your exams.':'No line running. Pick one below.'}${ls<3?' Rank '+(ls<2?'D':'C')+' opens another line slot.':''}</div>`;
  let j=0;h+=g.active.map(L=>qLineCard(L,j++)).join('');
  if(!all)return h+(g.ready.length?`<a class="qback qadd" href="#quests/lines">All quest lines</a>`:'');
  if(g.ready.length)h+=`<h2 class="qh2">Ready to start<small>${used>=ls?'Slots full':'Starting one uses a slot'}</small></h2>`+g.ready.map(L=>qLineCard(L,j++,none&&L.n===sugL)).join('');
  if(g.parked.length)h+='<h2 class="qh2">Parked<small>Progress kept</small></h2>'+g.parked.map(L=>qLineCard(L,j++)).join('');
  if(g.done.length)h+='<h2 class="qh2">Cleared</h2>'+g.done.map(L=>qLineCard(L,j++)).join('');
  return h}
function qLineHTML(n){const L=qLine(n),c=qChar(L.owner),st=(qL(n)||{}).st||'new',via=qVia(n),boss=L.levels.length-1,done=L.levels.filter((_,i)=>qV(n,i).ok).length;
  let h=`<div class="qlh" style="--qc:${c.c}"><div class="qlg" aria-hidden="true"></div><div class="qhero">${qPic(L.img,'',null,2)}</div><a class="qback qfl" href="#quests/lines">‹ Quest lines</a><div class="qht"><span>Line ${n} · ${esc(c.name)}${via!==L.owner&&st!=='done'?' · through '+esc(qChar(via).name):''}</span><h2>${esc(L.name)}</h2><div class="qlp"><b>${done} of ${L.levels.length}</b> cleared${st==='active'?' · active':st==='parked'?' · parked':st==='done'?' · line cleared':''}</div></div></div>`;
  h+=`<p class="qmd"><b>Trains:</b> ${esc(L.trains)}</p><details class="qwhy" id="qd-ab-${n}" ${openDet.has('qd-ab-'+n)?'open':''}><summary>End state and score</summary><p><b>End state:</b> ${esc(L.end)}</p><p><b>Score:</b> ${esc(L.score)}</p></details>`;
  h+=`<div class="qtree qpath" style="--qc:${c.c}"><i class="qrail"></i>${L.levels.map((lv,i)=>qNode(n,i)).join('')}</div>`;
  if(!qAvail(n))h+=`<div class="qban lock">${esc(qOpensWhen(n,0))}.</div>`;
  if(st==='active'&&L.levels.some((_,i)=>qV(n,i).ok)&&!qV(n,boss).ok)h+=`<div class="row"><button class="btn ghost" data-qpark="${n}">Park this line</button></div><p class="qmute">Parking frees its slot. When you come back, you redo the last Pass first.</p>`;
  if(st==='parked')h+=`<div class="row"><button class="btn" data-qresume="${n}">Resume this line</button></div><p class="qmute">Uses a slot (${qActiveLines().length} of ${qSlots('lineSlots')} in use). You redo the last Pass first.</p>`;
  return h}
function qNode(n,i){const L=qLine(n),lv=L.levels[i],st=qStatus(n,i),v=qV(n,i),boss=lv.id==='Boss',isCur=!v.ok&&st!=='lk'&&qCur(n)===i;
  const S2={ok:['ok','Passed'],due:['due',v.redo?'Redo':'Check due'],re:['re','Reopened'],go:['go',qProg(n,i)+' / '+lv.u.n],ready:['go','Ready'],lk:['','Locked']}[st];
  if(boss)return `<a class="qnode qboss${st==='lk'?' lk':''}${v.ok?' done':''}${isCur?' cur':''}" href="#quests/${n}/${i}">${v.ok?qPic(lv.img,'qbi',null,2.4):'<div class="qveil" aria-hidden="true"><b>?</b></div>'}<span class="qbt2"><small>Boss · rank ${esc(lv.r)}</small><b>${esc(lv.name)}</b><em>${esc(v.ok?'Title earned: '+lv.title:'A real event · picture revealed when cleared')}</em></span><span class="qs ${S2[0]}">${esc(S2[1])}</span></a>`;
  return `<a class="qnode${st==='lk'?' lk':''}${v.ok?' done':''}${isCur?' cur':''}" href="#quests/${n}/${i}">${qBadge(lv.r,st==='lk'?'dim':v.ok?'lit':'')}<span><b>${esc(lv.id+' · '+lv.name)}</b><small>${esc(lv.time||'')}${lv.stars?' · '+'★'.repeat(lv.stars):''}</small></span><span class="qs ${S2[0]}">${esc(S2[1])}</span></a>`}
