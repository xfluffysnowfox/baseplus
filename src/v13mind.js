/* ===================== MIND (v50, his "Build") =====================
   Four tabs: Today, Study, Social, Room. Only the open tab is built. Same data, same data-attributes and handlers as
   before (v3.js, v6social.js, v9flow.js); new markup only (v13.css, section "Mind"). */
let mPrev=null;
function x13Fold(id,title,inner){return `<details class="x-fold" id="${id}" ${openDet.has(id)?'open':''}><summary>${title}</summary><div>${inner}</div></details>`}
function renderMind(){const C=pc(),body=$('#mind-body');if(!C){body.innerHTML='<p class="x-soft">Mind is loading. Pull to sync.</p>';return}
  pHero('mind');const t=todayKey(),M2=C.mind;if(socD())socNow();wfEnsure(t); /* today's Social pick and flow-run days are saved from every tab */
  /* a half-filled 'How did it go?' form keeps its answers when something else redraws the page */
  const pick=body.querySelector('[data-socur] [data-sost][aria-pressed="true"]'),form=pick&&pick.closest('[data-socur]');
  const ae=document.activeElement,aid=ae&&/^w16-/.test(ae.id||'')&&body.contains(ae)?ae.id:'',mv=aid==='w16-m'?ae.value:null,sel=aid==='w16-n'?ae.selectionStart:null;
  body.innerHTML=x13tab==='study'?(mqOn()?w16Board(M2):x13Study(M2)):x13tab==='social'?(winOn()?(winHTML()||socAssignHTML())+winSkillsHTML()+x13Fold('w-tree','Skill tree and ratings',dosHTML()):socAssignHTML()+dosHTML()):x13tab==='room'?wrHTML():x13MindDay();if(form){const n=[...body.querySelectorAll('[data-socur]')].find(x=>x.dataset.socur===form.dataset.socur);if(n)n.replaceWith(form)}if(aid){const n=$('#'+aid);if(n){if(mv!=null)n.value=mv;n.focus({preventScroll:true});if(sel!=null)n.setSelectionRange(sel,sel)}}pHydrate(body);
  const v=(logOf(t).lv||{}).mind||0;if(mPrev&&mPrev.d===t&&v>mPrev.v)SFX.play(v===1?'base':'hit');mPrev={d:t,v};x14Seal(Math.min(3,v));
  socNotice();ambScroll();w16Watch(body)}

/* the seal on the cover: a light walks it once each time Mind opens, and each finished rung lights a third of it. Study and Social say which room they belong to */
let x14sl=false;
function x14Seal(n){const l=$('#mtour .lit');if(l)requestAnimationFrame(()=>l.style.setProperty('--k',n/3));$('#crumb').textContent=x13tab==='study'?'Mind':x13tab==='social'?'White Room':'';
  if(x13tab!=='today'){x14sl=false;return}if(x14sl||PCALM())return;x14sl=true;let k=0;const iv=setInterval(()=>{if(OP&&++k<60)return;clearInterval(iv);if(view!=='mind')return;try{$('#mtour animateMotion').beginElement()}catch(e){}},250)}
function x14Fin(m){const d=new Date(Date.now()+m*6e4);return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')}

/* ---- Today: the first open rung is the job, the rest are lines ---- */
function x13Job(tr,o){const{k,t,P,i,L,ed}=o,pt=P.tracks[tr.id]||{},v=i.lv[tr.id]||0,ix=i.sk[tr.id]?-1:LV.findIndex((lk,j)=>pt[lk]&&!pt[lk].rest&&j>=v&&!(L.rough&&j>0));if(ix<0)return{ix,html:''};
  const lk=LV[ix],lv=pt[lk],[ti,more]=qnSplit(lv.t),d=lv.d||[],id='det-'+tr.id+lk,open=openDet.has(id),run=k===t&&ed&&(tr.id==='mind'||(tr.id==='body'&&ix>0)),dis=ed?'':'disabled';
  return{ix,html:`<article class="x-task"><div class="m"><span>${tr.id==='mind'?'<i class="d18st"></i>':''}${LN[ix]}, ${mqXpOf(tr.id,k,lv,ix)} XP</span>${lv.min?`<span>about ${qnFmt(lv.min)}</span>`:''}</div><h3>${esc(ti).replace(/(\d)–(\d)/g,'$1\u2060–\u2060$2')}</h3>${more?`<p class="x-soft">${esc(more)}</p>`:''}${run&&tr.id==='body'&&sessionBlocks(d).blocks.length?`<p class="x-soft">${sessionBlocks(d).blocks.length} blocks. No typing until the end.</p>`:''}${ix===0&&lv.in&&lv.in!=='doses'?x13In(tr.id,lv,L,ed,'in-'+tr.id):''}
   <div class="x-btns">${run?`<button class="x-btn runb" data-run="${tr.id}|${lk}|${ix}"${tr.id==='mind'&&lv.min?' data-fin="1"':''}>${tr.id==='body'?'Enter the gate':lv.min?`<span>Start focus<span class="fin">Now, and done by ${x14Fin(lv.min)}</span></span>`:'Start focus'}</button>`:''}<button class="x-btn rung${run?' q':''}" data-t="${tr.id}" data-l="${ix+1}" ${dis}>Tick it</button></div>${ptLink(tr.id,lk,lv,ix,k)}
   ${d.length?`<button type="button" class="x-link" data-x13det="${id}" aria-expanded="${open}" aria-controls="${id}">${d.length} step${d.length===1?'':'s'}</button><div class="x-steps" id="${id}"${open?'':' hidden'}><ol>${d.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:''}</article>`}}
/* nothing left to tick: say so, and what tomorrow opens with */
function x13Calm(tr,o){const{t,i,L}=o,v=i.lv[tr.id]||0,nx=planFor(add(t,1)).tracks[tr.id]||{},f=(tr.id==='mind'&&(L.next||'').trim())||(nx.b&&!nx.b.rest?qnTitle(nx.b.t):'');
  return `<article class="x-task calm"><h3>${i.sk[tr.id]?'Skipped today':v>=3?'All three rungs are in':v>0?'Done for today':'Rest day'}</h3><p class="x-soft">${f?'Tomorrow starts with: '+esc(f):'Nothing left here today.'}</p></article>`}
function x13Pz(id){const pz=rPZone().filter(x=>x===id);if(!pz.length)return '';rTone('pz'+id[0],'pzone');return `<div class="x-ban pz pen" role="alert">[ Penalty Zone ] ${esc(rPZText(pz))}</div>`}
function x13Day(){const k=todayKey(),i=info(k);return{k,t:k,P:planFor(k),i,L:i.L,c:cfg(),ed:editable(k)}}
function x13MindDay(){const o=x13Day();if(mqOn()&&mqGoals(o.k))return mqDay(o);const tr=T.find(x=>x.id==='mind'),pt=o.P.tracks.mind||{},J=x13Job(tr,o);
  return x13Pz('mind')+(J.html||x13Calm(tr,o))+d18Drone()+`<div class="x-rows">${LV.map((lk,ix)=>ix===J.ix?'':x13Row(tr,lk,ix,o)).join('')}${w16Rows()}${x13SocRow()}</div>${pt.fb?'<p class="x-soft">+1 and +2 are not loaded for this day.</p>':''}${x13Skip('mind',o)}${tipFor('mind').replace('class="tip"','class="x-soft"')}${focusHTML()}${o.c.cue.mind?`<p class="x-soft x-cue">${esc(o.c.cue.mind)}</p>`:''}`}
function x13SocRow(){if(!socD())return'';const t=todayKey(),N=socNow(),c=N.cur;let a='Social',b=N.paper?'Paper day, no challenge':'No challenge open today';
  if(c){const late=pDays(c.d,t),due=socDue(c.d,SOC());a=(socSk()[c.sk]||{}).n||'Social';b=late>0?(due===t?'Social challenge, last day to log it':'Social challenge, log it by '+fmtDM(due)):"Today's Social challenge"}
  return `<a class="x-row x-go" href="#mind/social"><span class="lv">${x13ic('social')}</span><span class="tx">${esc(a)}<small>${esc(b)}</small></span><span class="x-soft">Open</span></a>`}
function focusHTML(){const t=todayKey(),ws=monday(t);let fm=0,wk=0;for(let d=ws;d<=t;d=add(d,1))for(const r of((S.runs||{})[d]||{}).runs||[])if(r.t==='mind'){wk+=+r.min||0;if(d===t)fm+=+r.min||0}
  return `<section class="x-sec"><h2 class="x-h">Focus <span>${fm} of 120 min today</span></h2><div class="x-meter" style="--p:${Math.min(100,fm/1.2).toFixed(1)}%"><i></i></div><p class="x-soft x-under">${wk>=60?(wk/60).toFixed(1)+' h':wk+' min'} this week. Minutes from Start focus land here.</p></section>`}

/* ---- Study ---- */
function x13Study(M2){return `<div class="x-hero slim">${pImg(M2.photo,'','50% 42%')}</div>${examHTML()}<section class="x-sec"><h2 class="x-h">Study record <span>12 weeks</span></h2>${heatHTML()}</section>`}
function examHTML(){const C=pc(),t=todayKey(),A=C.mind.exams||[],E=A.filter(e=>e.d>=t),P=A.filter(e=>e.d<t&&e.d>=add(t,-30)).sort((a,b)=>a.d<b.d?1:-1),R=mResults(),D=sylDone(),SY=C.mind.syllabus||[];
  const cov=e=>{const s=SY.find(x=>x.n===e.n&&x.exam===e.d)||SY.find(x=>x.n===e.n);return s&&s.exam>=t?[s.u.filter(u=>(D[s.id]||{})[u[0]]).length,s.u.length]:null},kd=e=>e.k==='compre'?'compre':e.k||'';
  let h='<section><h2 class="x-h">Next paper</h2>';
  if(E.length){const e=E[0],dl=pDays(t,e.d),c=cov(e);h+=`<div class="x-exam"><div><b>${esc(e.n)}</b><span>${esc(fmtLong(e.d))}${kd(e)?', '+esc(kd(e)):''}</span></div><em>${dl}<small>${dl===1?'day':'days'}</small></em></div><div class="d19ln" style="${d19Ln(dl)}" aria-hidden="true"></div>${c?`<div class="x-meter" style="--p:${Math.round(100*c[0]/c[1])}%"><i></i></div><p class="x-soft x-under">${c[0]} of ${c[1]} covered</p>`:''}`;
    h+=E.slice(1).map(e=>{const c=cov(e);return `<div class="x-paper" style="${d19Ln(pDays(t,e.d))}"><b>${esc(e.n)}</b><span>${esc(fmtDM(e.d))}${c?`, ${c[0]} of ${c[1]} covered`:''}</span><em class="n">${pDays(t,e.d)} days</em></div>`}).join('')}
  else h+='<p class="x-soft">No papers are scheduled. Send your exam dates in any chat and they show up here.</p>';
  h+='</section>';
  if(SY.some(s=>s.exam>=t))h+=`<section class="x-sec"><h2 class="x-h">Syllabus</h2><div id="msyl">${sylHTML()}</div></section>`;
  if(P.length){const tg=[...new Set(P.map(mTarget))],one=tg.length===1,row=e=>{const r=R.find(x=>x.n===e.n&&x.d===e.d);
      if(r){const p=Math.round(100*r.score/r.max),ok=mBeat(r);return `<div class="x-paper${ok?' won':''}" style="--s:${Math.max(0,Math.min(100,p))}%;--t:${mTarget(e)}%"><b>${esc(e.n)}</b><span>${esc(fmtDM(e.d))}, ${r.score} of ${r.max}${ok?'. Exam boss beaten':one?'':', target '+mTarget(e)+'%'}</span><em>${p}%</em></div>`}
      const id=(e.n+e.d).replace(/[^A-Za-z0-9]/g,'');return `<div class="x-paper ask"><b>${esc(e.n)}</b><span>${esc(fmtDM(e.d))}. How did it go? ${mTarget(e)}% or more beats this exam boss.</span></div><div class="x-inp x-score"><input type="number" inputmode="decimal" min="0" step="any" id="exs-${id}" placeholder="Marks" aria-label="Marks in ${esc(e.n)}"><i>of</i><input type="number" inputmode="decimal" min="1" step="any" id="exm-${id}" placeholder="Out of" aria-label="Out of"><button class="x-btn q" data-exsave="${esc(e.n)}|${esc(e.d)}|${id}">Save</button></div>`},
      ask=P.filter(e=>!R.some(x=>x.n===e.n&&x.d===e.d)),got=P.filter(e=>!ask.includes(e)),more=got.slice(3);
    h+=`<section class="x-sec" id="x-papers"><h2 class="x-h">Last papers ${one?`<span>target ${tg[0]}%</span>`:''}</h2>${ask.map(row).join('')}${got.slice(0,3).map(row).join('')}${more.length?x13Fold('x-more-papers',`${more.length} more paper${more.length===1?'':'s'}`,more.map(row).join('')):''}</section>`}
  return h}
function sylHTML(){const C=pc(),t=todayKey(),L=(C.mind.syllabus||[]).filter(s=>s.exam>=t);if(!L.length)return '<p class="x-soft">No syllabus is loaded for the next papers.</p>';
  const s=L.find(x=>x.id===sylPick)||L[0],dn=sylDone()[s.id]||{},nd=s.u.filter(u=>dn[u[0]]).length,nx=s.u.findIndex(u=>!dn[u[0]]),MM=rMem(),rem=s.u.filter(u=>dn[u[0]]&&MM[s.id+'|'+u[0]]&&MM[s.id+'|'+u[0]].st==='fresh').length;
  return `${L.length>1?`<div class="x-chips">${L.map(x=>`<button class="x-chip" data-syl="${esc(x.id)}" aria-pressed="${x.id===s.id}">${esc(x.n)}, ${esc(fmtDM(x.exam))}</button>`).join('')}</div>`:''}<p class="x-soft x-under">${nd} of ${s.u.length} covered, ${rem} remembered. ${esc(s.n)} paper ${pWhen(pDays(t,s.exam))}.</p>
   ${s.u.map((u,j)=>{const mm=MM[s.id+'|'+u[0]],ms=dn[u[0]]&&mm?mm.st:'',lab=!dn[u[0]]?(j===nx?'Next up':'Tap when covered'):ms==='fading'?'Fading, tap after you review it':ms==='faded'?'Faded, review it and then tap':'Covered and remembered';
     return `<button class="x-syl${dn[u[0]]?' done':''}${ms?' '+ms:''}${j===nx?' next':''}" data-sylu="${esc(s.id)}|${esc(u[0])}" aria-pressed="${!!dn[u[0]]}"><b>${esc(s.kind==='L'?'L'+u[0].replace('L',''):u[0])}</b><span>${esc(u[1])}<small>${lab}</small></span><span class="x-tick" aria-hidden="true"><span class="tick"></span></span></button>`}).join('')}`}
function heatHTML(){const t=todayKey(),end=add(monday(t),6),W=12,start=add(monday(t),-(W-1)*7);let cells='',n=0;
  for(let w=0;w<W;w++)for(let d=0;d<7;d++){const k=add(start,w*7+d),at=`style="grid-column:${w+1};grid-row:${d+1}"`;if(k>t||k<cfg().start){cells+=`<i class="e" ${at}></i>`;continue}
    const v=Math.min(3,((logOf(k).lv||{}).mind)||0);if(v)n++;cells+=`<i class="${v?'abc'[v-1]:''}${k===t?' now':''}" ${at} title="${fmtDM(k)}: ${v} rung${v===1?'':'s'}"></i>`}
  return `<div class="x-heat" role="img" aria-label="Mind rungs per day over 12 weeks: ${n} days with at least the Base">${cells}</div><p class="x-soft x-under">One stone a day, Monday at the top. A bigger stone means more rungs.</p>`}

/* ---- Social: today's challenge, the week, the tree ---- */
function socWeekRow(t){if(!socD())return'';const ws=monday(t),all=socChAll(),ix=socIdx().ix,SK=socSk(),L=socStrip(t),SM={};for(const x of L)SM[x.d]=x;const N=socWeekN(t);
  if(!N&&!L.some(x=>x.st!=='rest'))return'';const cells=[],op=socNow().cur;
  for(let k=0;k<7;k++){const d=add(ws,k),c=all.find(z=>z.d===d),nm=c?((SK[c.sk]||{}).n||''):'';let cls,cap;
    if(d===t&&op&&op.d<t){cls='set';cap=((SK[op.sk]||{}).n||'')+', still open'}
    else if(d>=t&&SM[d]){const x=SM[d];cls=x.st;cap=x.st==='pa'?'paper day, no challenge':x.st==='dn'?nm+', done':x.st==='sk'?nm+', skipped':x.st==='set'?nm+(d===t?', today':', set'):x.st==='lk'?(x.lab==='Short'?'likely a short one':'likely a challenge day')+', picked that morning':x.st==='bz'?(x.lab==='Moved'?'moved to a lighter day':'busy, so no challenge'):x.lab==='Week done'?'this week’s challenges are done':'rest day'}
    else if(socExam(d)==='paper'){cls='pa';cap='paper day'}
    else if(c){const r=socOut(c,t,ix);cls=r==='done'?'dn':r==='skip'?'sk':r==='open'?'set':'rest';cap=nm+', '+(r==='done'?'done':r==='skip'?'skipped':r==='open'?'still open':r==='excused'?'excused, paper day':'no chance')}
    else{cls='rest';cap='rest day'}
    cap=SODN[new Date(d+'T12:00:00').getDay()]+' '+fmtDM(d)+': '+cap;
    cells.push(`<button class="${cls}${d===t?' now':''}" data-soday="${esc(cap)}" aria-label="${esc(cap)}" aria-pressed="false"><span>${DN[parse(d).getDay()][0]}</span><i></i></button>`)}
  return `<div class="x-week"><div class="x-days">${cells.join('')}</div><p class="x-soft x-cap" aria-live="polite">${N?`${N.dn} of ${N.Q} done this week. `:''}Tap a day.</p></div>`}
function x13SocLinks(t,ed,c,sk){const M=socMode(t);return `<div class="x-links">${c?`<button class="x-link" data-sowhy="${esc(c.id)}">Why this one</button>`:''}${ed?`<button class="x-link" data-soplace>Where: ${esc(socModeN(M.mode).toLowerCase())}</button>`:''}${c&&sk&&sk.sn?`<button class="x-link" data-soseelad="${esc(c.sk)}">See on tree</button>`:''}</div>`}
function socIdleHTML(N,t,ed){const n=N.next,r=N.pick,SK=socSk(),nt=socNoneTxt(r,t),soon=t>=add(SCH().from,-7);
  let h=`<article class="x-card" id="msoa"><h3>${N.paper?'Paper day':r&&r.none==='eq'?'Emergency quest':r&&r.none==='busy'?'Moved':r&&r.none==='quota'?'Week done':'Rest day'}</h3><p>${N.paper?'No challenge today, and nothing counts as skipped.':nt?esc(nt):'Nothing today.'}</p>`;
  if(r&&r.none==='nofit')h+='<p>Nothing in your bank fits where you are today. The Saturday research adds some.</p>';
  if(n){const k=n.guess?socGuessSk(n.d):n.sk,nm=k?((SK[k]||{}).n||''):'';h+=`<p class="x-soft"><b>Next:</b> ${esc(socDayLab(t,n.d))}${nm?', '+esc(nm):''}${n.guess?' (likely)':'. '+esc(socVarNow(n,n.d).cur.v.t)}</p>`}
  else if(!soon)h+='<p class="x-soft">The Saturday research sets next week’s challenges.</p>';
  return h+(ed&&soon?x13SocLinks(t,ed):'')+socWeekRow(t)+socDoneToday()+'</article>'}
function socAssignHTML(){const o=socD();if(!o)return'<p class="x-soft">No Social data is loaded yet.</p>';const t=todayKey(),N=socNow(),SK=socSk(),pre=(pst().socPre||{}),ed=editable(t);
  if(!N.cur)return socIdleHTML(N,t,ed);
  const c=N.cur,sk=SK[c.sk]||{n:c.sk},VN=socVarNow(c,t),V=VN.cur.v,P=pre[c.id]||null,open=socOpen===c.id,lateBy=pDays(c.d,t),STR=socIsStretch(c),dl=lateBy>0?socDue(c.d,SOC()):'';
  let h=`<article class="x-card${STR?' stretch':''}" id="msoa"><div class="m"><span>${STR?'Stretch day, level ':'Level '}${Math.round(+V.diff||0)}${V.min?', '+Math.round(V.min)+' min':''}${V.fun?', a fun one':''}</span>${V.who?`<span>${V.who==='new'?'Someone you’ve met recently':'With a stranger'}</span>`:''}</div>
    <h3>${esc(sk.n)}</h3><p>${esc(V.t)}</p>${STR?'<p class="x-soft">Going through with it counts, whatever happens.</p>':''}${socExam(t)==='eve'?'<p class="x-soft">Paper tomorrow, so this is the short version.</p>':''}${VN.cur.fit?'':`<p class="x-soft">There is no ${esc(socModeN(socMode(t).mode).toLowerCase())} version this time. This is the closest one.</p>`}
    ${V.exit?`<p class="x-soft"><b>Easy exit:</b> ${esc(V.exit)}</p>`:''}${lateBy>0?`<p class="x-soft"><b>From ${esc(fmtDM(c.d))}:</b> ${dl===t?'last day to log it, after today it counts as skipped.':'log it by '+esc(fmtDM(dl))+' or it counts as skipped.'}</p>`:''}`;
  if(!ed)return h+socWeekRow(t)+'</article>';
  const sn=VN.sch?VN.sch.n:VN.O.length,sp=VN.sch?VN.sch.p:VN.p,swap=sn>1?`<button class="x-btn q" data-soswap="${esc(c.id)}" aria-label="Swap for another option, now ${sp+1} of ${sn}">Swap, ${sp+1} of ${sn}</button>`:'';
  if(!P&&!open)h+=`<div class="x-btns"><button class="x-btn" data-soplan="${esc(c.id)}">Plan it</button>${swap}</div>`;
  else{if(P)h+=`<p class="x-soft">${P.when?`When ${esc(P.when)}, you’ll do it. `:''}You predicted <b>${P.pre}</b> discomfort${P.fear?`. Your fear: ${esc(P.fear)}`:''}.</p>`;
    const sts=[['done','Done'],['skip','Skipped']];if(VN.seenAll)sts.push(['none','No chance']);
    h+=`<div class="x-form" data-socur="${esc(c.id)}"><h4>How did it go?</h4><div class="x-chips">${sts.map(s=>`<button class="x-chip" data-sost="${s[0]}" aria-pressed="false">${s[1]}</button>`).join('')}</div>
     ${VN.seenAll?'':`<p class="x-soft">Can’t do it where you are? Swap first. No chance shows up once you’ve seen every ${VN.sch?'option':'version'}.</p>`}
     <div data-sodn hidden>${(V.pts||[]).length?`<h4>Which of these did you hit?</h4>${V.pts.map((p,j)=>`<label class="x-check"><input type="checkbox" data-sohit="${j}"><span>${esc(p)}</span></label>`).join('')}`:''}
      <h4>How uncomfortable was it really?</h4><input type="range" min="0" max="100" step="5" value="${P?P.pre:50}" id="so-act" aria-label="Actual discomfort"><div class="x-ends"><span>Easy</span><span>Dread</span></div>
      ${P&&P.fear?`<h4>Did “${esc(P.fear)}” happen?</h4><div class="x-chips">${[['y','Yes'],['p','Partly'],['n','No']].map(x=>`<button class="x-chip" data-socame="${x[0]}" aria-pressed="false">${x[1]}</button>`).join('')}</div>`:''}
      <h4><label for="so-les">One lesson</label></h4><input type="text" id="so-les" maxlength="200" placeholder="${esc(c.cmp||'What would you do differently next time?')}"></div>
     <p class="x-soft" data-sonc hidden>No chance means the situation never came up. It doesn’t count either way.</p>
     <div class="x-btns"><button class="x-btn" data-sosave="${esc(c.id)}" disabled>Save</button>${swap}</div></div>`}
  return h+x13SocLinks(t,ed,c,sk)+socWeekRow(t)+socDoneToday()+'</article>'}
function socDoneToday(){const t=todayKey(),L=logOf(t).soc||{},ids=Object.keys(L);if(!ids.length)return'';const all=socChAll();
  return ids.map(id=>{const c=all.find(x=>x.id===id),o=L[id];if(!c)return'';return `<div class="x-foot"><span class="x-clip">${o.st==='done'?'Logged':o.st==='skip'?'Skipped':'No chance'}: ${esc(socTxt(c,o))}</span><button class="x-link" data-soundo="${esc(id)}">Undo</button></div>`}).join('')}
/* Up next: the five skills the scheduler wants most; one plain reason and one bar each */
function socUpHTML(){const t=todayKey();if(!(socD()||{}).bank)return'';const{sc}=socScore(t),SK=socSk(),w=SCH().w,L=Object.values(sc).filter(q=>!q.shut&&!((SK[q.k]||{}).like&&!(socD()||{}).like)).sort((a,z)=>z.P-a.P).slice(0,5);if(!L.length)return'';const mx=Math.max(...L.map(q=>q.P))||1;
  const LS=socCalc().lowSole,why=q=>{const k=['weak','due','lp','fear'].map(p=>[p,q[p]*w[p]]).sort((a,b)=>b[1]-a[1])[0][0],ar=(SK[q.k]||{}).ar||[];return k==='weak'?(ar.length>=3?'Feeds '+ar.length+' areas':LS&&ar.includes(LS.n)?'Lifts your weakest area':'Feeds your weaker areas'):k==='due'?(q.idle==null?'Not tried yet':'Overdue, '+q.idle+' days'):k==='lp'?'Rising fast':'Fear gap is big'};
  return x13Fold('x-upnext','Up next',`<p class="x-soft">The longer the bar, the likelier it is picked.</p>${L.map((q,i)=>`<button class="x-up" data-sosk="${esc(q.k)}"><b>${i+1}</b><span>${esc((SK[q.k]||{}).n||q.k)}<small>${esc(why(q))}, level ${Math.round(q.D)}</small></span><i class="x-meter" style="--p:${(q.P/mx*100).toFixed(0)}%"><i></i></i></button>`).join('')}`)}
function dosHTML(){const o=socD();if(!o)return'';const x=socCalc(),c=SOC(),SK=socSk(),v=Math.round(x.v),NX=socNextOk(x);let sc=null;try{sc=socScore(todayKey()).sc}catch(e){}
  const tree=socTreeV?socBranchHTML(socTreeV,x,o,SK,NX,sc):socTreeHTML(x,o,SK),st=(a,b)=>`<div><b>${a}</b>${b}</div>`;socTreeAnim=false;
  return `<section class="x-sec" id="mdos">${socIntHTML()}<h2 class="x-h">Skill tree <span>${v} of 100</span></h2>${tree}
    ${x.capped?`<p class="x-soft x-under">${esc(x.low.n)} is capping you at ${Math.round(x.low.v+c.cap)}. Raise your weakest skill to lift the rest.</p>`:''}
    <div class="x-stats">${st(Math.round(x.mastery),'Mastery')}${st(Math.round(x.practice),'Practice')}${st(x.gap==null?'–':(x.gap>0?'+':'')+Math.round(x.gap),'Fear gap'+(x.gapN?', '+x.gapN+(x.gapN===1?' log':' logs'):''))}${x.cameN?st(x.cameY+' of '+x.cameN,'Fears came true'):''}</div>
    ${x.gap!=null?`<p class="x-soft x-under">${x.gap>0?`On average it felt ${Math.round(x.gap)} points easier than you feared.`:x.gap<0?`On average it felt ${Math.round(-x.gap)} points harder than you expected.`:'Your predictions are spot on.'}</p>`:''}
    <div class="x-folds">${socUpHTML()}</div></section>`}
function socIntHTML(){const c=socIntPick();if(!c||!editable(todayKey()))return'';
  return `<article class="x-card x-form"><div class="m"><span>Student Council interview</span><span>${esc(fmtDM(socLog(c.id).k))}</span></div><p class="x-soft">You logged: ${esc(socTxt(c,(socLog(c.id)||{}).o))}</p><h4><label for="soi-a">${esc(c.q||'What exactly did you say first, and what did they say back?')}</label></h4>
    <textarea id="soi-a" maxlength="400" rows="3" placeholder="Answer in your own words"></textarea><div class="x-btns"><button class="x-btn" data-soint="${esc(c.id)}">Answer</button><button class="x-btn q" data-socant="${esc(c.id)}">I can’t answer</button></div><p class="x-soft x-under">If you can’t answer, the log is set aside and doesn’t count.</p></article>`}

/* ---- Room: one run, then lines and folds ---- */
const x13Cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* "Run 1: Book Ch 1: the idea" reads better as the idea, with the chapters under it */
function x13RunT(r){const s=String(r.t||'').replace(/^run\s*\d+\s*:\s*/i,''),m=s.match(/^(.{3,}?):\s+(.{8,})$/);return m?[x13Cap(m[2]),m[1]]:[x13Cap(s)||'Flow run','']}
function wrTask(id,xp,o){const d=wrDone(id),x=Math.max(1,Math.min(4,Math.round(+xp||1)));return o.btn?`<button class="x-btn${o.q?' q':''}" data-wr="${esc(id)}|${x}" aria-pressed="${!!d}" ${o.ed?'':'disabled'}>Tick it, ${x} XP</button>${d||!o.ed?'':`<button type="button" class="x-btn q" data-ptsheet="wr|${esc(id)}">Part done</button>`}`
  :`<button class="x-tick${o.note?' mini':''}" data-wr="${esc(id)}|${x}" aria-pressed="${!!d}" aria-label="${esc(o.n)}: ${d?'done, untick it':'tick it, '+x+' XP'}" ${o.ed?'':'disabled'}><span class="tick"></span></button>`}
function wrNote(c,d){if(!d||!c.id)return'';const nt=((logOf(d).wrn)||{})[c.id]||'';
  if(nt&&wrEdit!==c.id)return `<button class="x-note" data-wrne="${esc(c.id)}"><small>Outcome and feedback</small>${esc(nt)}</button>`;
  return `<div class="x-inp"><input type="text" data-wrn-in="${esc(c.id)}" maxlength="240" value="${esc(nt)}" placeholder="What happened? Who gave feedback?" aria-label="Outcome and feedback"><button class="x-btn q" data-wrn="${esc(c.id)}|${d}">Save</button></div>`}
/* runs in the order they are placed this week */
function x13Runs(t){const F=wfPlace(t),L=wfRuns();return L.slice().sort((a,b)=>(F.at[a.id]||'9')<(F.at[b.id]||'9')?-1:1).map((r,j)=>{const d=F.at[r.id],dn=!!wrDone(r.id);
  return{r,dn,n:r.kind==='theory'?L.filter(y=>y.kind==='theory'&&(y.id===r.id||(F.at[y.id]||'9')<(F.at[r.id]||'9')||(F.at[y.id]===F.at[r.id]&&y.ord<r.ord))).length:0,of:L.filter(y=>y.kind==='theory').length,when:dn?'Done':F.why[r.id]==='nofit'?'No room this week, moves to next week':!d?'':d<t?'Catch up, from '+DN[parse(d).getDay()].slice(0,3):wfDayLab(d,t),kind:r.kind==='retention'?'Retention':r.kind==='rehearsal'?'Rehearsal':r.carry?'From last week':'Piece'}})}
/* v60: the week's rehearsal: a scene played with Claude in a chat */
function rehHTML(r){return `${r.scene?`<p>${esc(r.scene)}</p>`:''}${r.mark?`<p class="x-soft"><b>What gets marked:</b> ${esc(r.mark)}</p>`:''}${r.ch1?'':'<p class="x-soft">Say “rehearsal” in a chat. It opens with a 2-minute scene from an older family.</p>'}<div class="x-links"><button class="x-link" data-wincopy="rehearsal">Copy “rehearsal”</button></div>`}
function wrHTML(){const C=pc(),M2=C.mind,t=todayKey(),op=M2.psy.opens,dl=pDays(t,op),P=S.mpsy&&(S.mpsy.book||S.mpsy.days||S.mpsy.books||S.mpsy.flow)?S.mpsy:null,ed=editable(t);
  let h=`<section id="mwr" aria-label="White Room">${c1D()&&dl<=0?c1Hero():`<div class="x-hero">${pImg(M2.psy.img,'','50% 45%')}<h2>White Room</h2></div>`}`,folds='',c1h=null;
  if(dl>0)h+=`<article class="x-card" data-sealed><div class="m"><span>Sealed</span><span>${pWhen(dl)}</span></div><h3>Opens ${esc(fmtDM(op))}</h3><p>Each week the research picks the best book and material for your traits, a little reading a day, and two or three real challenges.</p></article>`;
  else if(!P)h+=`<article class="x-card"><h3>This week’s file</h3><p>It arrives on Sunday night.</p></article>`;
  else{const D2=P.days||{},ch=(P.challenges||[]).filter(x=>x.id||x.t),books=(P.books&&P.books.length)?P.books:(P.book?[P.book]:[]),R=x13Runs(t);
    const rd=(D2[t]||[]).filter(x=>x.id).map(x=>Object.assign({s:'Today'},x)).concat(Object.keys(D2).filter(d=>d<t).sort().flatMap(d=>(D2[d]||[]).filter(x=>x.id&&!wrDone(x.id)).map(x=>Object.assign({},x,{s:'Catch up, from '+fmtDM(d)}))));
    const all=[...Object.values(D2).flat().filter(x=>x.id),...ch.filter(x=>x.id),...wfRuns()],dn=all.filter(x=>wrDone(x.id)).length,f=String(P.focus||'Social psychology').replace(/\s*\([^()]*flow runs?\)\s*$/i,''),fm=f.match(/^(.{3,30}?):\s+(.+)$/);
    const c1=c1D();if(c1)h=h.replace('<div class="x-hero c1h"','<div class="c1top"><div class="x-hero c1h"')+c1Lead()+'</div>';else h+=`<p class="x-lead">${fm?`<small>${esc(fm[1])}</small>${esc(x13Cap(fm[2]))}`:esc(f)}</p>`;
    if(c1){c1h=h;h=''}
    const nx=R.find(x=>!x.dn),n1=nx?null:rd.find(x=>!wrDone(x.id));
    if(nx&&c1&&nx.r.ch1)h+=c1Card(nx,ed);
    else if(nx){const[a,b]=x13RunT(nx.r);h+=`<article class="x-card"><div class="m"><span>${nx.kind}${nx.r.kind==='theory'?' '+nx.n+' of '+nx.of:''}, ${esc(qnFmt(nx.r.min))}</span><span>${esc(nx.when)}</span></div><h3>${esc(a)}</h3>${b?`<p class="x-soft">${esc(b)}</p>`:''}${nx.r.kind==='rehearsal'?rehHTML(nx.r):nx.r.pdf?'':'<p class="x-soft">Its PDF is still being built.</p>'}<div class="x-btns">${nx.r.pdf?`<button class="x-btn" data-wfopen="${esc(nx.r.pdf)}|${esc(nx.r.t||nx.kind)}">Open the run</button>`:''}${wrTask(nx.r.id,nx.r.xp,{btn:1,q:1,ed})}</div></article>`}
    else if(n1)h+=`<article class="x-card"><div class="m"><span>Reading</span><span>${esc(n1.s)}</span></div><h3>${esc(n1.t)}</h3><div class="x-btns">${wrTask(n1.id,n1.xp,{btn:1,ed})}</div></article>`;
    else if(all.length&&dn===all.length)h+='<article class="x-card"><h3>Done for this week</h3><p>The next file arrives on Sunday night.</p></article>';
    const xp=x=>Math.max(1,Math.min(4,Math.round(+x.xp||1)))+' XP';
    h+='<div class="x-rows">'+R.filter(x=>x!==nx).map(x=>{const[a,b]=x13RunT(x.r),s=[x.when,qnFmt(x.r.min),xp(x.r)].filter(Boolean).join(', '),tx=`${esc(a)}<small>${esc(s)}${x.r.pdf||x.r.kind==='rehearsal'?'':', PDF being built'}</small>`;
        return `<div class="x-row${x.dn?' done':''}"><span class="lv${x.r.ch1?' c1d':''}">${x.r.ch1?DN[parse(x.r.from).getDay()].slice(0,3):x.kind==='Retention'?'R':x.kind==='Rehearsal'?'P':x.n}</span>${x.r.pdf?`<button type="button" class="tx" data-wfopen="${esc(x.r.pdf)}|${esc(x.r.t||x.kind)}" aria-label="Open the run: ${esc(a)}">${tx}</button>`:`<span class="tx">${tx}</span>`}${wrTask(x.r.id,x.r.xp,{n:a,ed})}${x.dn&&ed?wrmHTML(x.r):''}</div>`}).join('')
      +rd.filter(x=>x!==n1).map(x=>`<div class="x-row${wrDone(x.id)?' done':''}"><span class="lv">${x13ic('study')}</span><span class="tx">${esc(x.t)}<small>${esc(x.s)}, ${xp(x)}</small></span>${wrTask(x.id,x.xp,{n:x.t,ed})}</div>`).join('')+'</div>';
    if(ch.length)h+=`<section class="x-sec"><h2 class="x-h">Practice <span>${ch.filter(c=>c.id&&wrDone(c.id)).length} of ${ch.length} done</span></h2>${ch.map((c,j)=>{const d=c.id?wrDone(c.id):null,tr=wrTrait(c.trait),tl=tr?Math.max(0,Math.min(5,+tr.lv||0)):0;
        return `<div class="x-row${d?' done':''}" data-wrch><span class="lv">${j+1}</span><span class="tx">${esc(c.t)}${c.ifthen?`<small>${esc(c.ifthen)}</small>`:''}<small>${[tr?tr.t+', level '+tl+(tl<5?' to '+(tl+1):''):'',c.due?'due '+fmtDM(c.due)+', '+pWhen(pDays(t,c.due)):'',c.id?xp(c):''].filter(Boolean).map(esc).join('. ')}</small></span>${c.id?wrTask(c.id,c.xp,{n:c.t,ed,note:1}):'<span></span>'}</div>${wrNote(c,d)}`}).join('')}</section>`;
    for(const b of books)folds+=x13Fold('x-book-'+books.indexOf(b),'Book notes, '+esc(b.t||''),`${b.a?`<p>${esc(b.a)}${b.finish?`, finish by ${esc(fmtLong(b.finish))}`:''}</p>`:''}${b.why?`<p>${esc(b.why)}</p>`:''}${(b.cards||[]).length?`<ol>${b.cards.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`:''}`);
    if((P.extras||[]).length)folds+=x13Fold('x-extras','Beyond the book',P.extras.map(x=>`<a class="x-ext" href="${esc(x.url||'#')}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.why?`<span>${esc(x.why)}</span>`:''}</a>`).join(''))}
  if(c1h!=null&&c1D())return c1h+c1Room(h,`<div class="x-folds">${folds}${ladHTML()}</div>`)+'</section>';
  return h+`<div class="x-folds">${folds}${ladHTML()}</div></section>`}
function ladHTML(){const L=wrLad();if(!L)return'';const t=todayKey(),lv=L.levels||[],tr=L.traits,groups=[...new Set(tr.map(x=>x.from||''))],tot=tr.reduce((a,x)=>a+Math.max(0,Math.min(5,+x.lv||0)),0);
  let h='<p>A level counts only with a feedback source. Levels move in the Saturday research, from your ticks and notes.</p>';
  for(const g of groups)h+=`${g?`<h4>${esc(g)}</h4>`:''}${tr.filter(x=>(x.from||'')===g).map(x=>{const n=Math.max(0,Math.min(5,+x.lv||0)),nx=lv[n]||null,cd=x.check?pDays(t,x.check):null,due=cd!=null&&cd<=7;
    return `<details class="x-trait" data-lad="${esc(x.id)}"${ladOpen.has(x.id)?' open':''}><summary><span>${esc(x.t)}${due?`<small>Upkeep check ${cd<0?'overdue':pWhen(cd)}</small>`:''}</span><span class="p" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'f':''}"></i>`).join('')}</span><em>L${n}</em></summary><div><p><b>Measured by:</b> ${esc(x.measure||'')}</p><p><b>Now:</b> ${esc(WR_LV[n])}${n&&x.at?', since '+esc(fmtDM(x.at)):''}</p>${nx?`<p><b>Next, ${esc(nx.n||WR_LV[n+1])}:</b> ${esc(nx.do||'')}. Pass: ${esc(nx.pass||'')}</p>`:'<p><b>Top level.</b> Upkeep checks keep it.</p>'}${x.check?`<p><b>Upkeep check:</b> ${esc(fmtDM(x.check))}, ${cd<0?'overdue':pWhen(cd)}</p>`:''}</div></details>`}).join('')}`;
  return x13Fold('x-lad',`Trait ladder, ${tot} of ${tr.length*5}`,h)}
