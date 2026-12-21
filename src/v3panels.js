/* ---- Mind: study screen (red), then the White Room (black) ---- */
function focusHTML(){const t=todayKey(),ws=monday(t);let fm=0,wk=0;for(let d=ws;d<=t;d=add(d,1))for(const r of((S.runs||{})[d]||{}).runs||[])if(r.t==='mind'){wk+=+r.min||0;if(d===t)fm+=+r.min||0}
  const C2=2*Math.PI*34,fr=Math.min(1,fm/120);
  return `<div class="focus"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="tr"/><circle cx="40" cy="40" r="34" class="pr" style="stroke-dasharray:${(C2*fr).toFixed(1)} ${C2.toFixed(1)}"/></svg><div class="fct"><b>${fm}</b><span>focus min today · goal 120</span></div><div class="fcw"><b>${wk>=60?(wk/60).toFixed(1)+' h':wk+' min'}</b><span>this week</span></div><p>Tap ▶ on a rung to start a flow run; its minutes land here.</p></div>`}
function examHTML(){const C=pc(),t=todayKey(),A=C.mind.exams||[],E=A.filter(e=>e.d>=t),P=A.filter(e=>e.d<t&&e.d>=add(t,-30)).sort((a,b)=>a.d<b.d?1:-1),R=mResults(),D=sylDone();
  let h=E.length?`<div class="exb">${E.map((e,j)=>{const s=(C.mind.syllabus||[]).find(x=>x.n===e.n),dn=s?s.u.filter(u=>(D[s.id]||{})[u[0]]).length:0,tot=s?s.u.length:0,dl=pDays(t,e.d);
    return `<div class="ext${j===0?' nx':''}"><small>${esc(fmtLong(e.d))}${e.k?' · '+esc(e.k):''}</small><b>${esc(e.n)}</b><div class="exd"><em>${dl}</em><span>${dl===1?'day':'days'}</span></div>${tot?`<div class="exc"><i style="--p:${Math.round(100*dn/tot)}%"></i></div><span class="exs">${dn} of ${tot} covered</span>`:''}</div>`}).join('')}</div>`:'<p class="snote">No papers scheduled.</p>';
  if(P.length)h+=`<div class="exr">${P.map(e=>{const r=R.find(x=>x.n===e.n&&x.d===e.d),tg=mTarget(e);
    if(r){const pc2=Math.round(100*r.score/r.max),ok=mBeat(r);return `<div class="exq${ok?' won':' lost'}"><b>${esc(e.n)}<small>${esc(fmtDM(e.d))}</small></b><span>${r.score} / ${r.max} · ${pc2}%</span><em>${ok?'Exam boss beaten':'Below the '+tg+'% target'}</em></div>`}
    const id=(e.n+e.d).replace(/[^A-Za-z0-9]/g,'');return `<div class="exq in"><b>${esc(e.n)}<small>${esc(fmtDM(e.d))}</small></b><span>How did it go?</span><div class="exi"><input type="number" inputmode="decimal" min="0" step="any" id="exs-${id}" placeholder="Marks" aria-label="Marks in ${esc(e.n)}"><i>/</i><input type="number" inputmode="decimal" min="1" step="any" id="exm-${id}" placeholder="Out of" aria-label="Out of"><button class="btn" data-exsave="${esc(e.n)}|${esc(e.d)}|${id}">Save</button></div><small class="ext2">At or above ${tg}% beats this exam boss</small></div>`}).join('')}</div>`;
  return h}
let mPrev=null;
function renderMind(){const C=pc();const body=$('#mind-body');if(!C){body.innerHTML='<p class="fb">Mind panel content is loading. Pull to sync.</p>';return}
  pHero('mind');const M2=C.mind,t=todayKey(),O=oaa(),ex=(M2.exams||[]).find(e=>e.d>=t),hb=$('#hero-mind');
  let chip=hb.querySelector('.mchip');if(!chip){chip=document.createElement('div');chip.className='mchip';hb.appendChild(chip)}
  chip.hidden=!ex;chip.innerHTML=ex?`<small>Next paper</small><b>${esc(ex.n)}</b><span>${pWhen(pDays(t,ex.d))}</span>`:'';
  let h=`<div class="oaa"><div class="ph">${pImg(M2.photo)}<b>${grade(O.ov)}</b></div><div class="ot"><div class="k">OAA · Advanced Nurturing High School</div>
    <div class="on"><span>Overall ability</span><b>${grade(O.ov)}</b><em>${O.ov}</em></div>${O.rows.map((r,j)=>`<div class="or${j===3?' soc':''}"${j===3?' data-socjump role="button" tabindex="0" aria-label="Social Contribution: open the Dossier"':''}><span>${r[0]}</span><i><u style="--p:${Math.max(3,r[1])}%"></u></i><b>${grade(r[1])}</b><em>${r[1]}</em></div>`).join('')}</div></div>`+mrkHTML();
  {const pz=rPZone().filter(x=>x==='mind');if(pz.length){h+=`<div class="sys pen" role="alert"><div class="syh">[ Warning ] Penalty Zone</div><p>${esc(rPZText(pz))}</p></div>`;rTone('pzm','pzone')}}
  h+=rSkillHTML();
  h+=`<div class="psec" id="mf-today">Today</div>`+pTracks(['mind'])+socAssignHTML()+focusHTML();
  h+=`<div class="psec" id="mf-exams">Exam board</div>`+examHTML();
  h+=`<div class="psec" id="mf-syl">Syllabus</div><div id="msyl">${sylHTML()}</div>`;
  h+=`<div class="psec">Study record · 12 weeks</div>`+heatHTML();
  {const w=wrHTML(),k='</h3></div>',p=w.indexOf(k)+k.length;h+=w.slice(0,p)+dosHTML()+w.slice(p)}
  body.innerHTML=h;pHydrate(body);
  const v=(logOf(t).lv||{}).mind||0;if(mPrev&&mPrev.d===t&&v>mPrev.v)SFX.play(v===1?'base':'hit');mPrev={d:t,v};
  phudSet(`<div class="phr"><span class="mx">${ex?esc(ex.n)+' paper · '+pWhen(pDays(t,ex.d)):'No papers scheduled'}</span><span class="mr">${[0,1,2].map(j=>`<i class="${v>j?'on':''}"></i>`).join('')}</span></div>`+jumpTabs([['mf-today','Today'],['mf-exams','Exams'],['mf-syl','Syllabus'],['mdos','Social'],['mwr','Room']]));
  socNotice();
  ambScroll()}

/* ---- Shadow: fight, status, body, army ---- */
const HRANK='EDCBAS';
function shS(){const o=S.sh&&S.sh.v?S.sh:{rank:'E',stats:{},arise:{},names:{},gates:{},vols:[],chapters:0,elixirs:0},L=linkedRank();return Object.assign({},o,{hunter:L.h,mindR:L.m,rank:L.e})}
function pst(){S.ps=S.ps&&typeof S.ps==='object'?S.ps:{};return S.ps}
function bodyStreak(){const RS=RC().start,RD={};for(const d of rust().days)RD[d.k]=d;
  const cv=k=>{const d=RD[k];if(k>=RS&&d)return rCovered(d,'body');const L=logOf(k);return((L.lv||{}).body||0)>=1||!!(L.skip||{}).body};
  let n=0,k=todayKey(),prev=false;const sw={};if(!cv(k))k=add(k,-1);
  while(k>=cfg().start){if(cv(k)){n++;prev=false}else{if(k<RS||prev)break;const w=monday(k);if(sw[w])break;sw[w]=1;prev=true}k=add(k,-1)}return n}
function shWin(title,inner,cls,id){return `<div class="sys ${cls||''}"${id?` id="${id}"`:''}><div class="syh">[ ${title} ]</div>${inner}</div>`}
function renderShadow(){const C=pc();const body=$('#shadow-body');if(!C){body.innerHTML='<p class="fb">Shadow panel content is loading. Pull to sync.</p>';return}
  pHero('shadow');const Sh=C.shadow,st=shS(),t=todayKey(),by=baseTotals().by,ri=HRANK.indexOf(st.rank||'E');
  const next=(Sh.ranks||[]).find(x=>HRANK.indexOf(x.r)>HRANK.indexOf(st.hunter||st.rank||'E')&&x.d&&x.d>=t),streak=bodyStreak(),f=shHud()||shFight(),pen=shPen();
  const hi=HRANK.indexOf(st.hunter||st.rank||'E'),due=(Sh.ranks||[]).find(x=>HRANK.indexOf(x.r)===hi+1),miss=due&&due.d&&due.d<t?due:null;
  const nx=(miss?`<div class="nx held"><i></i><span>Rank ${esc(miss.r)} test missed (${esc(fmtDM(miss.d))}) · set a new date in a training chat</span></div>`:'')+(next?`<div class="nx"><i></i><span>Next test · Rank ${esc(next.r)} · ${esc(fmtDM(next.d))} · <em>${pWhen(pDays(t,next.d))}</em></span></div>`:'');
  let h=`<div class="idc"><div class="ph">${pImg(Sh.photo)}<b>${esc(st.rank||'E')}</b></div><div><div class="k">Hunter license · ${esc(st.job||'No class yet')}</div><div class="sts"><div>${rKeptHTML('body')}<span>STR kept</span></div><div>${rKeptHTML('look')}<span>CHA kept</span></div><div><b>${streak}</b><span>Streak</span></div></div>${rLicHTML()}${nx}${mrI(st.mindR)<mrI(st.hunter)?`<div class="nx held"><i></i><span>Hunter test passed at ${esc(st.hunter)} · held at ${esc(st.rank)} by your Mind rank</span></div>`:''}</div></div>`;
  {const pz=rPZone().filter(x=>x!=='mind');if(pz.length){h+=`<div class="sys pen" role="alert"><div class="syh">[ Warning ] Penalty Zone</div><p>${esc(rPZText(pz))} Clear it ${nowMin()>=5*60&&nowMin()<12*60?'this morning, before phone or food':'now'}.</p></div>`;rTone('pzs','pzone')}}
  for(const x of rSickBan())h+=`<div class="ban ${x[0]}">${esc(x[1])}</div>`;
  h+=rSickHTML();
  // FIGHT
  h+=`<div class="psec" id="sf-fight">Fight · ${esc(f.gate)}</div>`;
  h+=shWin('Daily Quest',`<div class="dqh"><span>${f.done} of ${f.avail} hits</span><span>${f.won?(f.perfect?'PERFECT':'K.O. · day won'):'Both Bases = K.O.'}</span></div>`+pTracks(['body','look']),f.won?'won':'');
  const T2=Sh.titles||[],prevT=T2.filter(x=>streak>=x[0]).pop(),nt=T2.find(x=>streak<x[0]),from=prevT?prevT[0]:0;
  if(nt){const span=nt[0]-from,got=streak-from;h+=`<div class="tmeter"><div class="tmh"><small>Next title</small><b>${esc(nt[1])}</b><span>${nt[0]-streak} more day${nt[0]-streak===1?'':'s'} in a row · +${nt[2]} chapters</span></div><div class="tmb${span>20?' cont':''}" style="--p:${Math.round(100*got/span)}%">${span<=20?Array.from({length:span},(_,j)=>`<i class="${j<got?'on':''}"></i>`).join(''):'<u></u>'}</div>${prevT?`<p class="snote">Current title: ${esc(prevT[1])}</p>`:''}</div>`}
  const rc=rtCfg();h+=`<button class="rtb" data-rt-open><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg><span><b>Round timer</b><small>${rc.r} rounds · ${rtFmt(rc.w)} work · ${rtFmt(rc.b)} rest</small></span><i>›</i></button>`;
  for(const g of (Sh.gates||[]).filter(x=>x.to>=t).slice(0,2)){const on=g.from<=t,tot=pDays(g.from,g.to)+1,done=on?Math.min(tot,pDays(g.from,t)+1):0,gc=g.id==='red'?'#ff3b4e':'#b07cff',fl=g.floors?+(((st.gates||{})[g.id]||{}).floor||0):null;
    h+=`<div class="gate ${g.id}${on?' on':''}" style="--gc:${gc}">${pImg(g.img)}<div class="gt"><small>${on?'Gate open':'Next gate'}</small><h3>${esc(g.name)}</h3><p>${esc(g.line)}</p>${on?`<div class="gb"><i style="--p:${Math.round(100*(fl!=null?fl/g.floors:done/tot))}%"></i></div><div class="gd">${fl!=null?`Floor ${fl} of ${g.floors} · `:`Day ${done} of ${tot} · `}ends ${esc(fmtDM(g.to))}</div>`:`<div class="gd">Opens ${esc(fmtDM(g.from))} · ${pWhen(pDays(t,g.from))}</div>`}
      ${g.floors?`<div class="tower" aria-label="${fl||0} of ${g.floors} floors">${Array.from({length:g.floors},(_,j)=>`<i class="${j<(fl||0)?'on':j===(fl||0)&&on?'cur':''}"></i>`).join('')}</div>`:''}</div></div>`}
  // STATUS
  const keys=Object.keys(Sh.stats||{}),se=keys.map(k=>+((st.stats||{})[k])||10),sv=keys.map((k,j)=>rStatShown(k,se[j])),pow=Math.round(sv.reduce((a,b)=>a+b,0)*10)/10,mx=Math.max(30,...se);
  h+=`<div class="psec" id="sf-status">Status</div>`;
  h+=shWin('Status',`<div class="stw">${radar(keys,sv,mx)}</div><div class="stg">${keys.map((k,i)=>rStatCell(k,se[i],Sh.stats[k])).join('')}</div>
    <div class="spow"><div><b>${pow}</b><span>Shadow Power</span></div><div><b>${streak}</b><span>Streak${prevT?' · '+esc(prevT[1]):''}</span></div><div><b>${+st.elixirs||0}</b><span>Elixirs</span></div><div><b>${+st.chapters||0}</b><span>Chapters</span></div></div>
    <p class="snote">Stats as of ${esc(fmtDM(st.asOf||t))}; your training chat updates them after each session. A stat you stop training rusts after its grace period and comes back twice as fast.</p>`);
  h+=shWin('Hunter Rank',`<div class="ladder">${(Sh.ranks||[]).map(x=>{const xi=HRANK.indexOf(x.r),state=xi<ri?'done':xi===ri?'cur':(x.d&&x.d<t?'missed':'');
      return `<div class="rg ${state}"><b>${x.r}</b><span>${x.d?esc(fmtDM(x.d)):'6 months'}</span></div>`}).join('')}</div>
    ${next?`<p class="rnext"><b>Rank ${esc(next.r)} on ${esc(fmtDM(next.d))}</b> · ${esc(next.pass)}${next.job?` · Job Change: <em>${esc(next.job)}</em>`:''}</p>`:''}
    ${(Sh.ranks||[]).some(x=>HRANK.indexOf(x.r)>ri&&x.d&&x.d<t)?'<p class="snote">A missed test holds the rank; you can climb more than one rank at the next.</p>':''}`);
  // BODY
  const bl=bodyLoad();
  h+=`<div class="psec" id="sf-body">Body</div>`;
  h+=rLookHTML();
  h+=shWin('Trained this week',`${bodyMap(bl.sum)}<div class="bses">${bl.days.length?bl.days.map(d=>`<div><span>${DN[parse(d[0]).getDay()]}</span><b>${esc(d[1])}</b></div>`).join(''):'<p class="snote">No +1 session logged in the last 7 days. Each one lights up what it trained.</p>'}</div>`);
  const sk=Object.keys(S.sun||{}).filter(k=>S.sun[k]&&(S.sun[k].w||S.sun[k].waist)).sort(),ls=sk.length?S.sun[sk[sk.length-1]]:null,ps=sk.length>1?S.sun[sk[sk.length-2]]:null,g=Sh.goal||{},isSun=parse(t).getDay()===0;
  const vt=ls&&ls.waist&&ls.chest?(ls.waist/ls.chest).toFixed(2):'–',dl=(a,b,u)=>a!=null&&b!=null&&a!==''&&b!==''?`<em class="${+a<=+b?'dn':'up'}">${(+a-+b>0?'+':'')+(+a-+b).toFixed(1)}${u}</em>`:'';
  h+=shWin('Physique',`<div class="bst"><div><b>${ls&&ls.w?esc(ls.w):'–'}</b><span>kg ${ps?dl(ls.w,ps.w,''):''}</span></div><div><b>${ls&&ls.waist?esc(ls.waist):'–'}</b><span>waist cm ${ps?dl(ls.waist,ps.waist,''):''}</span></div><div><b>${vt}</b><span>V-taper</span></div></div>
    <div class="goal"><span>${esc(g.t||'Goal')} by March 2027</span><b>${g.d?pDays(t,g.d):'–'} days</b></div>
    <a class="btn ${isSun?'':'ghost'} bchk" href="#sunday">${isSun?'Sunday check is due today':'Sunday check'}</a>`);
  // ARMY
  const risen=Object.entries(st.arise||{}).sort((a,b)=>a[1]<b[1]?1:-1),art=(Sh.art||{}).shadows||{},army=Sh.army||[];
  const nmOf=a=>a.sh||(st.names||{})[a.n]||'',artOf=a=>art[nmOf(a).toLowerCase()];
  const fa=risen.length?army.find(x=>String(x.n)===String(risen[0][0])):army[0];
  const sil='<svg class="sil" viewBox="0 0 60 80" aria-hidden="true"><path d="M30 8c6 0 10 5 10 11s-4 11-10 11-10-5-10-11 4-11 10-11zm-17 66c1-16 7-26 17-26s16 10 17 26z"/></svg>';
  h+=`<div class="psec" id="sf-army">Shadow Army · ${risen.length} of ${army.length}</div><div class="army">`;
  if(fa){const up=(st.arise||{})[fa.n];h+=`<div class="afeat${up?' up':''}"><div class="afp">${up&&artOf(fa)?pImg(artOf(fa)):sil}</div><div class="aft"><small>${up?'Newest shadow · risen '+esc(fmtDM(up)):'First shadow to raise'}</small><h3>${esc(up?(nmOf(fa)||'Unnamed'):(fa.sh||'?'))}</h3><p>${esc(fa.m)}</p><span>${up?'+3 '+esc(fa.s):esc(fa.p)+' · '+esc(fa.s)}</span></div></div>`}
  h+=`<div class="roster">${army.map(a=>{const up=(st.arise||{})[a.n],nm=nmOf(a);return `<div class="rs${up?' up':''}" title="${esc(a.m)}">${up&&artOf(a)?pImg(artOf(a)):sil}<b>${esc(up?(nm||'?'):(a.sh||'?'))}</b><span>${a.n}</span></div>`}).join('')}</div><p class="snote">Master a skill and its shadow answers: ARISE.</p></div>`;
  // Why
  const w=(S.hwhy&&S.hwhy.letter)||'';
  h+=`<details class="why" id="sh-why" ${openDet.has('sh-why')?'open':''}><summary><small>Why you train in the shadows</small><span>${(Sh.motives||[]).map(esc).join(' ')}</span></summary>${w?`<p class="let">${esc(w)}</p>`:'<p class="let">Your letter appears here once it is written (Sunday page → Edits).</p>'}</details>`;
  const vols=new Set((st.vols||[]).map(Number));
  h+=`<div class="psec">Sealed Artifacts · Lord of the Mysteries</div><div class="vols">${(Sh.volumes||[]).map(v=>`<div class="vol${vols.has(v.v)?' open':''}"><b>Vol. ${v.v}</b><span>${vols.has(v.v)?'Unsealed':esc(v.by)}</span></div>`).join('')}</div><p class="snote">${+st.chapters||0} chapters banked. Volume numbers only, no spoilers.</p>`;
  body.innerHTML=h;pHydrate(body);pPop(body);
  const ghp=gateHP(f);
  phudSet(`<div class="phr"><span class="mgn">${esc(f.won?(f.perfect?'PERFECT':'K.O.'):f.gate)}</span><span class="mg"><i style="width:${ghp}%"></i></span><span class="mt">${v3Left()}</span>${f.combo>1?`<span class="mc">×${f.combo}</span>`:''}</div>`+jumpTabs([['sf-fight','Fight'],['sf-status','Status'],['sf-body','Body'],['sf-army','Army']]));
  shFX(f);if(pen&&v3Once('pen-'+t))setTimeout(()=>{if(view==='shadow')SFX.play('alarm')},OP?2700:600);
  setTimeout(shCheck,OP?2600:400);ambScroll()}
$('#v-shadow').addEventListener('click',e=>{if(e.target.closest('[data-rt-open]')){SFX.play('sys');rtOpen()}});
