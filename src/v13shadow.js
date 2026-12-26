/* ===================== SHADOW (v51, his "Build") =====================
   Four tabs: Fight, Look, Status, Army. Only the open tab is built. Same data, same data-attributes and handlers as before
   (v3.js, v5rust.js); new markup only (v13.css, section "Shadow"). The session screen is v13session.js. */
function x13Win(title,inner,cls){return `<section class="x-win${cls?' '+cls:''}"><header>[ ${title} ]</header><div>${inner}</div></section>`}
function renderShadow(){const C=pc(),body=$('#shadow-body');if(!C){body.innerHTML='<p class="x-soft">Shadow is loading. Pull to sync.</p>';return}
  pHero('shadow');const Sh=C.shadow,st=shS(),t=todayKey(),f=shHud()||shFight();
  body.innerHTML=x13tab==='look'?x13Look(Sh):x13tab==='status'?x13Status(Sh,st):x13tab==='army'?x13Army(Sh,st):x13Fight(Sh,st,f);pHydrate(body);
  shFX(f);if(shPen()&&v3Once('pen-'+t))setTimeout(()=>{if(view==='shadow')SFX.play('alarm')},OP?2700:600);
  setTimeout(shCheck,OP?2600:400);ambScroll()}
$('#v-shadow').addEventListener('click',e=>{if(e.target.closest('[data-rt-open]')){SFX.play('sys');rtOpen()}});

/* ---- Fight ---- */
/* the fighting-game bar on the cover: his week, the time left today, the gate */
function shHud(){const box=$('#hero-shadow');if(!box||view!=='shadow')return;const f=shFight(),pen=shPen();let h=box.querySelector('.x-hud');
  if(!h){h=document.createElement('div');h.className='x-hud';h.innerHTML='<div class="you"><span></span><div class="hp"><i></i></div></div><div class="mid"><time></time><div class="pips"></div></div><div class="foe"><span></span><div class="hp"><i></i></div></div>';box.appendChild(h)}
  const q=s=>h.querySelector(s);h.classList.toggle('pen',pen);h.classList.toggle('won',f.won);
  q('.you span').textContent=f.combo>1?f.combo+'-day combo':'You';q('.foe span').textContent=f.won?(f.perfect?'Perfect':'K.O.'):f.gate;
  q('.you i').style.setProperty('--p',Math.round(f.hp*100)+'%');q('.foe i').style.setProperty('--p',gateHP(f)+'%');
  const tm=q('time');tm.textContent=v3Left();tm.setAttribute('aria-label',v3Left()+' left today');
  q('.pips').innerHTML=f.pips.map((p,j)=>`<i class="${p}" title="${DN[(j+1)%7]}"></i>`).join('');return f}
function x13Bans(only){const P=rPZone().filter(x=>only?x===only:x!=='mind');if(P.length)rTone('pzs','pzone');
  return (P.length?`<div class="x-ban pz pen" role="alert">[ Penalty Zone ] ${esc(rPZText(P))} Clear it ${new Date().getHours()<12?'this morning, before phone or food':'now'}.</div>`:'')+rSickBan().map(x=>`<div class="x-ban ${x[0]}">${esc(x[1])}</div>`).join('')+rSickFix()}
function x13Fight(Sh,st,f){const o=x13Day(),t=o.t,tr=T.find(x=>x.id==='body'),pt=o.P.tracks.body||{},J=x13Job(tr,o),streak=bodyStreak(),rc=rtCfg();
  let h=x13Bans()+x13Win('DAILY QUEST',J.html||x13Calm(tr,o),J.html?'':'won')+`<div class="x-rows">${LV.map((lk,ix)=>ix===J.ix?'':x13Row(tr,lk,ix,o)).join('')}</div>${pt.fb?'<p class="x-soft">+1 and +2 are not loaded for this day.</p>':''}${x13Skip('body',o)}`;
  for(const g of (Sh.gates||[]).filter(x=>x.to>=t).slice(0,2)){const on=g.from<=t,tot=pDays(g.from,g.to)+1,dn=on?Math.min(tot,pDays(g.from,t)+1):0,fl=g.floors?+(((st.gates||{})[g.id]||{}).floor||0):null;
    h+=`<section class="x-sec x-gate"${g.id==='red'?' style="--xa:var(--miss)"':''}><div class="pic">${pImg(g.img)}</div><div><h2 class="x-h">${esc(g.name)}</h2><p class="x-soft">${esc(g.line)}</p>${on?`<p class="x-soft"><b>${fl!=null?`Floor ${fl} of ${g.floors}`:`Day ${dn} of ${tot}`}</b>, ends ${esc(fmtDM(g.to))}</p><div class="x-meter" style="--p:${Math.max(2,Math.round(100*(fl!=null?fl/g.floors:dn/tot)))}%"><i></i></div>`:`<p class="x-soft"><b>Opens ${esc(fmtDM(g.from))}</b>, ${pWhen(pDays(t,g.from))}</p>`}</div></section>`}
  const TT=Sh.titles||[],pv=TT.filter(x=>streak>=x[0]).pop(),nt=TT.find(x=>streak<x[0]),from=pv?pv[0]:0;
  if(nt)h+=`<section class="x-sec"><h2 class="x-h">Next title <span>${streak-from} of ${nt[0]-from} days</span></h2><div class="x-meter" style="--p:${Math.round(100*(streak-from)/(nt[0]-from))}%"><i></i></div><p class="x-soft x-under"><b>${esc(nt[1])}</b>, ${nt[0]-streak} more day${nt[0]-streak===1?'':'s'} in a row for ${nt[2]} chapters.${pv?' You hold '+esc(pv[1])+'.':''}</p></section>`;
  h+=`<div class="x-rows x-sec"><button type="button" class="x-row x-go" data-rt-open><span class="lv">${x13ic('timer')}</span><span class="tx">Round timer<small>${rc.r} rounds, ${rtFmt(rc.w)} work, ${rtFmt(rc.b)} rest</small></span><span class="x-soft">Open</span></button></div>`;
  return h+(o.c.cue.body?`<p class="x-soft x-cue">${esc(o.c.cue.body)}</p>`:'')}

/* ---- Look: the doses, then the rungs ---- */
function x13Look(Sh){const o=x13Day(),tr=T.find(x=>x.id==='look'),pt=o.P.tracks.look||{},b=pt.b||{},dz=((o.L.dose||{}).look)||[],isD=b.in==='doses'&&!o.i.sk.look;let h=`<div class="x-hero slim">${pImg((Sh.art||{}).manga||Sh.photo,'','50% 22%')}</div>${x13Pz('look')}`;
  if(isD){const D=(b.doses||[]).map((n,j)=>[n,j,(b.doseAt||[])[j]]),ord=x=>/morning/i.test(x[0])?0:/night/i.test(x[0])?2:1;D.sort((a,c)=>ord(a)-ord(c)||a[1]-c[1]);
    h+=`<section class="x-win"><header>[ DAILY DOSES ]</header><p class="x-tk">${D.filter(x=>dz[x[1]]).length} of ${D.length} taken</p><div class="x-doses" role="group" aria-label="Doses">${D.map(x=>x13Dose('look',x[1],/,/.test(x[0])?x[0]:x[0]+', once a day',!!dz[x[1]],o.ed)).join('')}</div></section>`}
  const J=isD?{ix:-1,html:''}:x13Job(tr,o);if(!isD)h+=J.html||x13Calm(tr,o);
  return h+`<div class="x-rows">${LV.map((lk,ix)=>ix===J.ix?'':x13Row(tr,lk,ix,Object.assign({dosed:isD},o))).join('')}</div>${pt.fb?'<p class="x-soft">+1 and +2 are not loaded for this day.</p>':''}${x13Skip('look',o)}${rLookHTML()}${o.c.cue.look?`<p class="x-soft x-cue">${esc(o.c.cue.look)}</p>`:''}`}
function rLookHTML(){const X=rust(),t=todayKey(),m=t.slice(0,7),sun=X.rows.filter(z=>z.sunC&&z.k.slice(0,7)===m).length,p=n=>Math.round(rRet(n)*100),c=(v,n,bad)=>`<div${bad?' class="low"':''}><b>${v}</b>${n}</div>`;
  let n=0,k=add(t,-1);while(k>=RC().start&&((logOf(k).lv||{}).look||0)<2&&n<30){n++;k=add(k,-1)}
  return `<section class="x-sec" id="x-hold"><h2 class="x-h">How it's holding</h2><div class="x-stats four">${c(p('skin')+'%','Skin',p('skin')<100)+c(sun,'Sun marks',sun>0)+c(p('face')+'%','Face',p('face')<100)+c(p('hair')+'%','Hair',p('hair')<100)}</div><p class="x-soft x-under">${n?`Skin: ${n} night${n===1?'':'s'} missed. `:'Night routine on track. '}Face follows your yoga, hair your doses. Sun marks are this month's, and they stay for good.</p></section>`}

/* ---- Status ---- */
function rStatCell(k,earned,desc){const sh=rStatShown(k,earned),rc=sh<earned-.04,gl=earned>10?rGraceLeft(k):null;
  return `<div${rc?' class="low"':''}><b>${rc?sh.toFixed(1):sh}</b>${esc(desc)}${rc?`<small>peak ${earned}</small>`:gl?`<small>safe ${gl} more day${gl===1?'':'s'}</small>`:''}</div>`}
function rLicTxt(){const h=hunterLic(),R=RC().lic;
  return h.st==='valid'?(h.idle>=R.lapsing-3?`Valid, ${h.left} day${h.left===1?'':'s'} to a Body +1 or +2 before it starts lapsing`:'Valid'):
    h.st==='lapsing'?`Lapsing: lapses in ${h.left} day${h.left===1?'':'s'} without a Body +1 or +2`:
    h.st==='lapsed'?`Lapsed: counts as ${h.gate} in rank gates. STR and AGI back to ${Math.round(R.restore*100)}% and ${R.sessions} Body +1 or +2 sessions in 7 days restore it`:
    `Dropped ${h.raw} → ${h.eff}: retake the Rank ${h.raw} test whenever you’re ready`}
/* a fever and a ticked workout on the same day: ask which one is wrong */
function rSickFix(){const L=logOf(todayKey());return (L.sick||{}).k==='fever'&&((L.lv||{}).body||0)>=2?'<div class="x-ban pz"><p>You declared a fever but ticked a Body +1. Training with a fever is the real risk. Which one is wrong?</p><div class="x-btns"><button class="x-btn q" data-sickfix="untick">Untick the workout</button><button class="x-btn q" data-sickfix="undo">Undo the sick day</button></div></div>':''}
function rSickHTML(){const s=(logOf(todayKey()).sick||{}).k,R=RC().sick;return `<p>${rSickDays()} of ${R.per56} sick days used in the last 8 weeks.</p><button class="x-btn q" data-sick>${s?'Sick day logged, change it':'Not well or injured?'}</button>`}
function x13Kept(id){const o=rKept(id);return `${o.k}<small> of ${o.e}</small>`}
function x13Status(Sh,st){const t=todayKey(),streak=bodyStreak(),ri=HRANK.indexOf(st.rank||'E'),hi=HRANK.indexOf(st.hunter||st.rank||'E'),RK2=Sh.ranks||[],next=RK2.find(x=>HRANK.indexOf(x.r)>hi&&x.d&&x.d>=t),due=RK2.find(x=>HRANK.indexOf(x.r)===hi+1),miss=due&&due.d&&due.d<t?due:null,pv=(Sh.titles||[]).filter(x=>streak>=x[0]).pop();
  const keys=Object.keys(Sh.stats||{}),se=keys.map(k=>+((st.stats||{})[k])||10),sv=keys.map((k,j)=>rStatShown(k,se[j])),pow=Math.round(sv.reduce((a,b)=>a+b,0)*10)/10,lic=hunterLic(),lt=rLicTxt(),stat=(b,n)=>`<div><b>${b}</b>${n}</div>`;
  let h=`<div class="x-hero slim">${pImg(Sh.photo,'','50% 38%')}</div>${lic.st==='valid'?'':`<div class="x-ban lic pz">Licence. ${esc(lt)}</div>`}`;
  h+=x13Win('STATUS',`${radar(keys,sv,Math.max(30,...se))}<div class="x-stats three" id="x-stat">${keys.map((k,i)=>rStatCell(k,se[i],Sh.stats[k])).join('')}</div>`,'flat');
  h+=`<p class="x-soft x-under">As of ${esc(fmtDM(st.asOf||t))}. Your training chat updates these after each session. A stat you stop training rusts after its grace period and comes back twice as fast.</p>
   <div class="x-stats three" id="x-kept">${stat(pow,'Shadow Power')+stat(x13Kept('body'),'Body XP kept')+stat(x13Kept('look'),'Look XP kept')+stat(streak,pv?esc(pv[1]):'Day streak')+stat(+st.elixirs||0,'Elixirs')+stat(+st.chapters||0,'Chapters')}</div>`;
  h+=`<section class="x-sec" id="x-rank"><h2 class="x-h">Hunter Rank <span>${next?'next test '+esc(fmtDM(next.d)):''}</span></h2><div class="x-ranks">${RK2.map(x=>{const xi=HRANK.indexOf(x.r),s=xi<ri?'done':xi===ri?'cur':x.d&&x.d<t?'missed':'';return `<div class="${s}">${x.r}<small>${s==='cur'?'now':s||(x.d?esc(fmtDM(x.d)):'open')}</small></div>`}).join('')}</div>
   ${mrI(st.mindR)<mrI(st.hunter)?`<p class="x-soft x-under held"><b>Hunter test passed at ${esc(st.hunter)}</b>, held at ${esc(st.rank)} by your Mind rank.</p>`:''}${miss?`<p class="x-soft x-under held">Rank ${esc(miss.r)} test missed on ${esc(fmtDM(miss.d))}. Set a new date in a training chat, or climb more than one rank at the next test.</p>`:''}${next?`<p class="x-soft x-under"><b>Rank ${esc(next.r)}, ${pWhen(pDays(t,next.d))}:</b> ${esc(next.pass)}${next.job?`. Job Change: ${esc(next.job)}`:''}</p>`:''}<p class="x-soft x-under">Class: ${esc(st.job||'none yet')}</p></section>`;
  const bl=bodyLoad(),sk=Object.keys(S.sun||{}).filter(k=>S.sun[k]&&(S.sun[k].w||S.sun[k].waist)).sort(),ls=sk.length?S.sun[sk[sk.length-1]]:null,ps=sk.length>1?S.sun[sk[sk.length-2]]:null,g=Sh.goal||{},sun=parse(t).getDay()===0;
  const dl=(a,b)=>a!=null&&b!=null&&a!==''&&b!==''?` <small class="${+a<=+b?'dn':'up'}">${(+a-+b>0?'+':'')+(+a-+b).toFixed(1)}</small>`:'',v=x=>x?esc(x):'–';
  h+=`<section class="x-sec"><h2 class="x-h">Trained this week</h2>${bodyMap(bl.sum)}${bl.days.length?bl.days.map(d=>`<div class="x-day"><span>${DN[parse(d[0]).getDay()]}</span>${esc(d[1])}</div>`).join(''):'<p class="x-soft x-under">No +1 session logged in the last 7 days. Each one lights up what it trained.</p>'}</section>`;
  h+=`<section class="x-sec"><h2 class="x-h">Physique <span>${esc(g.t||'Goal')}, ${g.d?pDays(t,g.d)+' days left':'no date'}</span></h2><div class="x-stats three">${stat(v(ls&&ls.w)+(ps?dl(ls.w,ps.w):''),'kg')+stat(v(ls&&ls.waist)+(ps?dl(ls.waist,ps.waist):''),'waist, cm')+stat(ls&&ls.waist&&ls.chest?(ls.waist/ls.chest).toFixed(2):'–','V-taper')}</div><div class="x-btns"><a class="x-btn${sun?'':' q'}" href="#sunday/check">${sun?'Sunday check is due today':'Sunday check'}</a></div></section>`;
  return h+rSickFix()+`<div class="x-sec">${x13Fold('x-lic','Licence and sick days',`<p>Licence. ${esc(lt)}.</p>${rSickHTML()}`)}</div>`}

/* ---- Army ---- */
const X13SIL='<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M30 8c6 0 10 5 10 11s-4 11-10 11-10-5-10-11 4-11 10-11zm-17 66c1-16 7-26 17-26s16 10 17 26z"/></svg>';
function x13Army(Sh,st){const up=st.arise||{},art=(Sh.art||{}).shadows||{},A=Sh.army||[],nm=a=>a.sh||(st.names||{})[a.n]||'',n=A.filter(a=>up[a.n]).length,nx=A.find(a=>!up[a.n]),nw=Object.entries(up).sort((a,b)=>a[1]<b[1]?1:-1)[0],na=nw&&A.find(a=>String(a.n)===String(nw[0])),vol=new Set((st.vols||[]).map(Number)),w=(S.hwhy&&S.hwhy.letter)||'';
  return `<div class="x-hero">${pImg((Sh.art||{}).army||Sh.photo,'','50% 50%')}</div><section class="x-win army"><header>[ SHADOW ARMY ]</header>
   <p class="x-soft">${n} of ${A.length} risen. Master a skill and its shadow rises.${na?` Newest: ${esc(nm(na)||'unnamed')}, ${esc(fmtDM(nw[1]))}.`:''}${nx?` Next: <b>${esc(nx.sh||'unknown')}</b>, for ${esc(nx.m.charAt(0).toLowerCase()+nx.m.slice(1))}. ${esc(nx.p)}. It adds 3 ${esc(nx.s)}.`:''}</p>
   <div class="x-army">${A.map(a=>{const u=up[a.n],pic=u&&art[nm(a).toLowerCase()];return `<div class="${u?'up':a===nx?'nxt':''}" title="${esc(a.m)}">${pic?pImg(pic):X13SIL}<span>${esc(u?nm(a)||'Unnamed':a.sh||'Unknown')}</span></div>`}).join('')}</div></section>
   <div class="x-sec">${x13Fold('sh-vols',`Sealed Artifacts, ${+st.chapters||0} chapters banked`,`<p>Lord of the Mysteries. Volume numbers only, no spoilers.</p>${(Sh.volumes||[]).map(v=>`<div class="x-vol${vol.has(v.v)?' open':''}"><b>Volume ${v.v}</b><span>${vol.has(v.v)?'Unsealed':'Opens at: '+esc(v.by)}</span></div>`).join('')}`)}
   ${x13Fold('sh-why','Why you train in the shadows',`<p>${(Sh.motives||[]).map(esc).join(' ')}</p>${w?`<p class="let">${esc(w)}</p>`:'<p>Your letter appears here once it is written (Sunday page, Edits).</p>'}`)}</div>`}
