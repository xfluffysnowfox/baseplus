/* ===================== QUESTS (v52, Dec 22, 2026, his "Build") =====================
   A game menu: one character on the cover and the missions that run now (Active), full-width cards for every line (Lines),
   the cast to swipe through (Cast) and the titles (Titles). Rules, saves, passes, checks and scenes are unchanged: they live
   in the index base (qStatus, qStart, qTry, qPark...). Only the open tab is built. */
/* where the subject sits in each line's picture, by line number (212 px cards, cover) */
const X13QP={1:'50% 34%',2:'50% 66%',3:'50% 25%',4:'50% 20%',5:'50% 22%',6:'50% 30%',7:'50% 12%',8:'50% 18%',9:'50% 16%',10:'50% 20%',11:'50% 30%',12:'50% 8%',13:'50% 52%',14:'50% 25%'};
/* the same pictures cut as tall cards, and where the eyes are in each character's clip */
const X14QP={1:'50% 30%',2:'46% 60%',5:'62% 30%',7:'52% 12%',8:'78% 18%',11:'50% 30%'};
const X14SL={alastor:['-50%','-25%','170%'],lelouch:['-50%','-60%','210%'],jinwoo:['-47%','-35%','210%']};
const x13QI=(name,pos,cls)=>pImg('quests/img/'+name+'.webp',cls,pos);
const x14Ro=n=>{let o='';for(const[v,r]of [[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){o+=r;n-=v}return o};
const x14Bk='<svg class="qback" viewBox="0 0 120 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#q-back"/></svg>';
let x14Was='',x14Pn={};
const x13Dots=s=>String(s).replace(/ · /g,', ');
function renderQuests(){const o=$('#v-quests');
  if(!qc()){o.innerHTML=`<div class="x-ban note">The quests load from your data repo. ${G.token?'Syncing…':'Connect it in settings first, under Sync.'}</div>`;return}
  const s=qs(),[a,b]=qPath,L=a&&qLine(a),lvl=L&&b!=null&&L.levels[+b],act=qActive(),fresh=!act.length&&!s.hall.length&&!Object.keys(s.lines).some(n=>(s.lines[n].st||'new')!=='new');
  const own=qChar(L?L.owner:act[0]);document.body.style.setProperty('--qc',own?own.c:'#6fd3ff');
  const amb=$('#amb');if(amb&&own)amb.style.setProperty('--qcol',own.c);
  const cast=x13tab==='cast'||(x13tab==='active'&&!L&&fresh),row=o.querySelector('.x-cast'),at=row?row.scrollLeft:0;
  o.innerHTML=lvl?x13Level1(+a,+b):L?x13Line(+a):cast?x13Cast():x13tab==='titles'?x13Titles():x13tab==='lines'?x13Lines()+scoutLowHTML():x13Active()+scoutHTML();
  o.querySelectorAll('.x-qslot').forEach(z=>z.replaceWith(qHeroEl(z.dataset.c)));pHydrate(o);v3Play();
  {const w=x13tab+'/'+qPath.join('/');if(w!==x14Was||view!==v8Prev.view){x14Was=w;o.querySelectorAll('.x-line,.x-cast>button,.x-ttl').forEach((e,i)=>e.style.setProperty('--i',i));o.classList.remove('x-deal');void o.offsetWidth;o.classList.add('x-deal');clearTimeout(o._d);o._d=setTimeout(()=>o.classList.remove('x-deal'),2600)}}
  o.querySelectorAll('.x-mis').forEach(m=>{const b=m.querySelector('[data-qlog]'),d=m.querySelectorAll('.x-pips .d'),k=b&&b.dataset.qlog;if(!k)return;if(x14Pn[k]!=null&&d.length>x14Pn[k])d[d.length-1].classList.add('new');x14Pn[k]=d.length});
  if(at){const r=o.querySelector('.x-cast');if(r)r.scrollLeft=at}
  if(qDraw){qDraw=false;o.classList.remove('x-draw');void o.offsetWidth;o.classList.add('x-draw');setTimeout(()=>o.classList.remove('x-draw'),1200)}
  if(qCanEdit())loadYT().catch(()=>{});
  if(lvl&&qIsBoss(+a,+b)&&qV(+a,+b).entry==='pending'&&qCanEdit()&&!QP)setTimeout(()=>qEntry(+a,+b,null),60)}

/* the cover keeps its element between renders, so his video never restarts */
const qHX={};
function qLoop(id){const Q=v3C().quests||{};return(Q.loops||{})[id]||null}
function qHeroEl(cid){const c=qChar(cid),loop=qLoop(cid);let el=qHX[cid];if(el)return el;
  el=qHX[cid]=document.createElement('div');el.className='x-qh';
  el.innerHTML=`<div class="qhg" aria-hidden="true"><video></video></div><div class="x-hero">${loop?pImg(loop+'.webp','','50% 30%'):x13QI(c.img,c.pos)}<video aria-hidden="true"></video><h2>${esc(c.name)}</h2></div>`;
  if(loop){const v=el.querySelector('.x-hero video');v3Vid(v,loop,false);v3Glow(el.querySelector('.qhg video'),loop.replace(/([^/]+)$/,'glow-$1')+'.mp4');v3Sync(v,el.querySelector('.qhg video'));v.addEventListener('playing',()=>v.classList.add('on'))}
  return el}

/* ---- Active: the cover, then one mission per level that needs him, checks first ---- */
function x13Jobs(){const o=[];for(const n of qActiveLines()){const c=qCur(n);qLine(n).levels.forEach((lv,i)=>{const st=qStatus(n,i),r={due:0,re:1,go:2,ready:3}[st];if(r<2||(r!=null&&i===c))o.push([r,+n,i])})}return o.sort((a,b)=>a[0]-b[0]||a[1]-b[1])}
function x13Active(){const act=qActive(),jobs=x13Jobs(),two=act.length<qSlots('charSlots');let h=act.length?`<div class="x-qslot" data-c="${esc(act[0])}"></div>`:'';
  h+=jobs.map(([,n,i],j)=>x13Mission(n,i,j===0,false)).join('');
  if(!jobs.length)h+=`<section class="x-mis"><h3>No line is running</h3><p class="x-soft">${act.length?'Pick one and its first level starts here.':'Choose a character to open their quest lines.'}</p><div class="x-btns"><a class="x-btn" href="#quests/${act.length?'lines':'cast'}">${act.length?'See the lines':'Choose a character'}</a></div></section>`;
  h+=jobs.map(([,n,i])=>x13Why(n,i,jobs.length>1)).join('');
  h+=act.slice(1).map(id=>{const c=qChar(id);return `<a class="x-ttl got" href="#quests/cast">${x13QI(c.img,c.pos)}<span class="tx"><b>${esc(c.name)}</b><small>${esc(c.title)}, Sync ${qSync(id).pct}%</small></span></a>`}).join('');
  if(act.length&&two)h+='<a class="x-link" href="#quests/cast">Choose a second character</a>';
  return h}
function x13Why(n,i,named){const lv=qLine(n).levels[i],a='qd-mis-'+n+'-'+i,b='qd-why-'+n+'-'+i,t=named?': '+esc(lv.name):'';
  return `<div class="x-sec"><details class="x-fold" id="${a}" ${openDet.has(a)?'open':''}><summary>Full mission${t}</summary><div><p>${esc(lv.mission)}</p></div></details><details class="x-fold" id="${b}" ${openDet.has(b)?'open':''}><summary>Why this works${t}</summary><div><p>${esc(lv.why)}</p></div></details></div>`}
/* one level as a mission card; `main` = this card holds the screen's one filled button; `full` = the level's own page */
function x13Mission(n,i,main,full){const L=qLine(n),lv=L.levels[i],c=qChar(L.owner),st=qStatus(n,i),v=qV(n,i),boss=lv.id==='Boss',ls=(qL(n)||{}).st||'new',p=qProg(n,i),N=lv.u.n,run=!!v.s&&!v.ok;
  const say={due:v.redo?'Back from parking: redo this pass once before going on.':'Retention check due: redo this pass once, cold, with no warm-up.',re:'Reopened after a retention check. Pass it again before this line’s Boss. Your Sync stays.',lk:st==='lk'?'Locked. '+x13Dots(qOpensWhen(n,i))+'.':'',
    ok:`Passed ${v.ok?fmtLong(v.ok):''}${v.ret?'. Retention check on '+fmtLong(v.ret):v.rk?'. Retention check passed '+fmtLong(v.rk):''}.`}[st];
  let h=`<section class="x-mis st-${st}" style="--xa:${c.c}"><b class="x-num">${boss?'Boss':x14Ro(i+1)}</b><p class="x-soft">${full?esc([boss?'The Boss':'Level '+(i+1)+' of '+L.levels.length,lv.time||(boss?'a real event':''),lv.stars?'★'.repeat(lv.stars)+(lv.guide?' (guide only)':''):'',qPts(lv.r)+' Sync'].filter(Boolean).join(', ')):esc(L.name)+', '+(boss?'the Boss':`level ${i+1} of ${L.levels.length}`)}</p>
   <h3>${full?`<i class="x-let" style="--rc:${QRC[lv.r]||'#8fa3bf'}">${lv.r}</i>`:''}${esc(lv.name)}</h3>${say?`<p class="x-say">${esc(say)}</p>`:''}<p class="${full?'':'x-clip'}">${esc(lv.mission)}</p>`;
  if(full)h+='<h4>To pass</h4>';
  if(full||!run)h+=`<p class="${full?'':'x-soft'}">${full?'':'To pass: '}${esc(lv.pass)}</p>`;
  if(run){h+=N<=28?`<div class="x-pips" role="img" aria-label="${p} of ${N}">${Array.from({length:N},(_,j)=>`<i${j<p?' class="d"':''}></i>`).join('')}</div>`:`<div class="x-meter x-big" style="--p:${Math.min(100,100*p/N).toFixed(1)}%"><i></i></div>`;
    const res=lv.fc?(v.fc||[]).filter(f=>f.o!=null):[];
    h+=`<p class="x-soft">${p} of ${N} ${esc(lv.u.l)}${res.length?', Brier '+qBrier(res).toFixed(2):''}.${full?'':' To pass: '+esc(lv.pass)}</p>`;
    if(lv.fc&&full)h+=x13Fc(n,i,v)}
  const B=(t,at,on)=>`<button class="x-btn${on&&main?'':' q'}" ${at}>${t}</button>`,id=n+'|'+i,ready=p>=N,add=run&&!lv.fc,day=/^days?\b/i.test(lv.u.l);let act='';
  if(st==='ready')act=B(boss?'Start the Boss':'Start',`data-qstart="${id}"`,true);
  else if(st==='due')act=B(v.redo?'Redo the pass':'Take the retention check',`data-qtry="${id}|r"`,true);
  else if(st==='go'||st==='re'){const log=add?B(day?'Log today':'Log one',`data-qlog="${id}"`,!ready):lv.fc&&!full?`<a class="x-btn${ready||!main?' q':''}" href="#quests/${n}/${i}">Forecasts</a>`:'',tr=B('Attempt pass',`data-qtry="${id}"`,ready||!log);act=ready?tr+log:log+tr}
  if(act)h+=`<div class="x-btns">${act}</div>`;
  if(add&&st!=='due')h+=`<div class="x-lks"><button class="x-link" data-qlogn="${id}">Log several</button>${v.pl&&v.pl.length?`<button class="x-link" data-qundo="${id}">Undo the last log</button>`:''}</div>`;
  if(st==='ready'&&ls!=='active')h+=`<p class="x-soft">${ls==='parked'?'Resuming':'Starting'} this line uses a slot: ${qActiveLines().length} of ${qSlots('lineSlots')} in use.</p>`;
  if(st==='go'&&full)h+='<p class="x-soft">It sits on Main until you pass. It gives no XP and changes nothing in Base, +1 or +2.</p>';
  return h+'</section>'}
/* forecasts: add one, say later whether it happened */
function x13Fc(n,i,v){const all=v.fc||[],open=all.filter(f=>f.o==null),res=all.filter(f=>f.o!=null);
  return `<div class="x-fc"><input id="qf-t" type="text" placeholder="A forecast, e.g. it rains this week" aria-label="Forecast"><input id="qf-p" type="number" inputmode="numeric" min="0" max="100" placeholder="%" aria-label="Probability"><button class="x-btn q" data-qfadd="${n}|${i}">Add</button></div>
   ${open.map(f=>`<div class="x-day x-fr"><p>${esc(f.t)}<small>${f.p}%, ${esc(fmtDM(f.k))}</small></p><button class="x-chip" data-qfr="${n}|${i}|${esc(f.id)}|1" aria-label="It happened">Yes</button><button class="x-chip" data-qfr="${n}|${i}|${esc(f.id)}|0" aria-label="It didn't happen">No</button></div>`).join('')}
   ${res.slice(-5).reverse().map(f=>`<div class="x-day x-fr"><p>${esc(f.t)}<small>${f.p}%, ${f.o?'happened':'didn’t happen'}</small></p><button class="x-link" data-qfu="${n}|${i}|${esc(f.id)}">Undo</button></div>`).join('')}`}

/* ---- Lines: running, ready, parked, cleared ---- */
function x13Path(L){return L.levels.map((x,i)=>`<i class="${qV(L.n,i).ok?'d':''}" style="--rc:${QRC[x.r]||'#8fa3bf'}">${x.r}</i>`).join('')}
function x13Lines(){const s=qs(),sug=(qc().rules.suggest||{}).line,none=!Object.keys(s.lines).some(n=>(s.lines[n].st||'new')!=='new'),ord={active:0,new:1,parked:2,done:3},L=qc().lines.filter(l=>qAvail(l.n)).map(l=>[ord[(qL(l.n)||{}).st||'new']??1,l]);
  if(!L.length)return '<section class="x-mis"><h3>No lines open yet</h3><p class="x-soft">Choose a character to open their quest lines.</p><div class="x-btns"><a class="x-btn" href="#quests/cast">Choose a character</a></div></section>';
  L.sort((a,b)=>a[0]-b[0]||(b[1].n===sug)-(a[1].n===sug)||a[1].n-b[1].n);
  return '<div class="x-deck">'+L.map(([g,l])=>{const c=qCur(l.n),lv=l.levels[c],p=qProg(l.n,c),fl=g?'':qFlags(l.n),st=g===0?(fl?x13Dots(fl):qStatus(l.n,c)==='go'?`Running, ${p} of ${lv.u.n}`:'Running'):g===2?'Parked':g===3?l.levels[l.levels.length-1].title:none&&l.n===sug?'Start here':'Ready';
    return `<a class="x-line${g===0?' on':g===3?' got':''}" href="#quests/${l.n}" style="--xa:${qChar(l.owner).c}"><span class="k">${x14Bk}</span><span class="f">${x13QI(l.img,X14QP[l.n]||X13QP[l.n])}<i class="n">${x14Ro(l.n)}</i><div><b>${esc(l.name)}</b><span class="x-path">${x13Path(l)}<span${fl?' class="hot"':''}>${esc(st)}</span></span></div></span></a>`}).join('')+'</div>'}

/* one line: its picture, what it trains, its levels */
function x13Line(n){const L=qLine(n),st=(qL(n)||{}).st||'new',via=qVia(n),boss=L.levels.length-1,done=L.levels.filter((_,i)=>qV(n,i).ok).length,id='qd-ab-'+n;
  let h=`<div class="x-hero x-lh">${x13QI(L.img,X13QP[n])}<h2>${esc(L.name)}</h2></div><p class="x-soft">${done} of ${L.levels.length} cleared${{active:', running',parked:', parked',done:', line cleared'}[st]||''}${via!==L.owner&&st!=='done'?', through '+esc(qChar(via).name):''}. Trains ${esc(L.trains)}</p>`;
  if(!qAvail(n))h+=`<div class="x-ban note">${esc(x13Dots(qOpensWhen(n,0)))}.</div>`;
  h+=`<div class="x-rows x-sec">${L.levels.map((lv,i)=>{const s=qStatus(n,i),v=qV(n,i),cur=!v.ok&&s!=='lk'&&qCur(n)===i,b=i===boss,
     say={ok:'Passed',due:v.redo?'Redo':'Check due',re:'Pass again',go:qProg(n,i)+' of '+lv.u.n,ready:'Ready',lk:'Locked'}[s];
     return `<a class="x-row x-lvr${v.ok?' done':''}${cur?' cur':''}${s==='lk'?' lk':''}" href="#quests/${n}/${i}">${b&&v.ok?x13QI(lv.img,'50% 25%','x-let'):`<i class="x-let${v.ok?' d':''}" style="--rc:${QRC[lv.r]||'#8fa3bf'}">${lv.r}</i>`}<span class="tx">${b?'Boss: ':''}${esc(lv.name)}<small>${esc(b?(v.ok?'Title earned: '+lv.title:'A real event. Its picture shows when you clear it'):[lv.time,lv.stars?'★'.repeat(lv.stars):''].filter(Boolean).join(', '))}</small></span><em${s==='due'||s==='re'?' class="hot"':''}>${esc(say)}</em></a>`}).join('')}</div>`;
  if(st==='active'&&done&&!qV(n,boss).ok)h+=`<div class="x-btns"><button class="x-btn q" data-qpark="${n}">Park this line</button></div><p class="x-soft">Parking frees its slot. When you come back, you redo the last pass first.</p>`;
  if(st==='parked')h+=`<div class="x-btns"><button class="x-btn" data-qresume="${n}">Resume this line</button></div><p class="x-soft">Uses a slot (${qActiveLines().length} of ${qSlots('lineSlots')} in use). You redo the last pass first.</p>`;
  return h+`<details class="x-fold x-sec" id="${id}" ${openDet.has(id)?'open':''}><summary>End state and score</summary><div><p>${esc(L.end)}</p><p>Score: ${esc(L.score)}</p></div></details>`}
/* one level's page */
function x13Level1(n,i){const L=qLine(n),lv=L.levels[i],v=qV(n,i),boss=qIsBoss(n,i),id='qd-why-'+n+'-'+i;
  let h=boss&&v.ok?`<div class="x-hero x-lh won">${x13QI(lv.img,'50% 25%')}<h2>${esc(lv.title)}</h2></div>`:'';
  h+=x13Mission(n,i,true,true)+`<details class="x-fold x-sec" id="${id}" ${openDet.has(id)?'open':''}><summary>Why this works</summary><div><p>${esc(lv.why)}</p></div></details>`;
  if(v.tries&&v.tries.length)h+=`<section class="x-sec"><h2 class="x-h">Attempts</h2>${v.tries.slice().reverse().slice(0,6).map(t=>`<div class="x-day x-fr"><p>${t.ok?'Passed':'Not yet'}${t.ret?' (check)':''}, ${esc(fmtLong(t.k))}<small>${esc([x13Dots(t.sum||''),t.ch?'Change: '+t.ch:''].filter(Boolean).join('. '))}</small></p></div>`).join('')}</section>`;
  return h}

/* ---- Cast: swipe through the characters ---- */
function x13Cast(){const C=qc(),s=qs(),act=qActive(),slots=qSlots('charSlots'),full=act.length>=slots,sug=(C.rules.suggest||{}).char,sun=parse(todayKey()).getDay()===0,feat=act[0]||sug;
  let h=`<p class="x-soft">${act.length?`${act.length} of ${slots} slot${slots>1?'s':''} used.`:'Each character opens their own quest lines.'} ${slots<2?'Rank D opens the second.':'Master a character to free their slot.'}</p><div class="x-cast">`;
  for(const c of [...C.chars].sort((x,y)=>act.includes(y.id)-act.includes(x.id)||(y.id===feat)-(x.id===feat))){const on=act.includes(c.id),mast=qInHall(c.id),lk=!on&&!mast&&full,sy='Sync '+qSync(c.id).pct+'%',
      sub=mast?'Mastered':lk?qLockWhy(act,slots):on?c.title+', '+sy:c.id===sug&&!act.length?c.title+'. Start here':c.title+(qSync(c.id).pct?', '+sy:'');
    h+=`<button class="${mast?'got':lk?'lk':''}" data-qchar="${esc(c.id)}" style="--xa:${c.c}" aria-label="${esc(c.name+', '+c.title+(lk?', locked':on?', active':''))}">${lk?x14Bk+`<span class="slit" style="${(e=>`--ex:${e[0]};--ey:${e[1]};--ew:${e[2]}`)(X14SL[c.id]||['0','-40%','100%'])}">${pImg(qLoop(c.id)?qLoop(c.id)+'.webp':'quests/img/'+c.img+'.webp')}</span>`+x13ic('lock'):x13QI(mast&&c.mastery||c.img,c.pos)}<i class="n">${x14Ro(C.chars.indexOf(c)+1)}</i><div><b>${esc(c.name)}</b><span class="x-soft">${esc(sub)}</span></div></button>`}
  h+='</div>';
  if(sun&&act.length)h+=`<section class="x-sec"><h2 class="x-h">Release<span>Sundays only</span></h2><p class="x-soft">Only if a path has become impossible, such as no real event to run a Boss on. Progress and Sync are kept, and lines nobody else opens are parked.</p><div class="x-btns">${act.map(id=>`<button class="x-btn q" data-qrel="${esc(id)}">Release ${esc(qChar(id).name)}</button>`).join('')}</div></section>`;
  return h}

/* ---- Titles: mastered characters, then each line's last title ---- */
function x13Titles(){const all=qc().lines||[],won=l=>!!qV(l.n,l.levels.length-1).ok,ord=l=>won(l)?0:qAvail(l.n)?1:2,L=all.slice().sort((a,b)=>ord(a)-ord(b)||a.n-b.n);
  let h=qs().hall.map(x=>{const c=qChar(x.id);return c?`<a class="x-line got" href="#quests/cast" style="--xa:${c.c}"><span class="k">${x14Bk}</span><span class="f">${x13QI(c.mastery||c.img,c.pos)}<div><b>${esc(c.name)}</b><span class="x-path"><span>Mastered ${esc(fmtLong(x.at))}</span></span></div></span></a>`:''}).join('');if(h)h=`<div class="x-deck x-hall">${h}</div>`;
  h+=qActive().map(id=>{const y=qSync(id);return `<div class="x-sync"><div class="m"><b>${esc(qChar(id).name)}</b><span>Sync ${y.pct}%, ${y.got} of ${y.tot} points</span></div><div class="x-meter" style="--p:${y.pct}%"><i></i></div></div>`}).join('');
  return h+`<p class="x-soft">Clear a line’s Boss to earn its title. ${all.filter(won).length} of ${all.length} earned.</p><div class="x-minis">${L.map(l=>`<a class="x-ttl${won(l)?' got':qAvail(l.n)?'':' far'}" href="#quests/${l.n}"><span class="c">${won(l)?x13QI(l.img,X13QP[l.n]):x14Bk}</span><span class="tx"><b>${esc(l.levels[l.levels.length-1].title||l.name)}</b><small>${qAvail(l.n)?esc(l.name):'Opens with '+esc(qChar(l.owner).name)}</small></span></a>`).join('')}</div>`}
