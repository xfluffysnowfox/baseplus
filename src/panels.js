/* PANELS: Main Arena, Mind (Ayanokoji), Shadow (Cid with Jinwoo's System).
   Files: panels/content.json (Claude-owned), panels/img/*, panels/vid/* (Claude-owned media), panels/state.json (app-owned, later phases). */
const pURL={},pWait={};let arenaKey='',arenaPlayed=false,lastView=null,OP=null,pPre=false,pIO=null;
const PCALM=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function pc(){return S.pc&&S.pc.v?S.pc:null}
function pFile(path){if(pURL[path])return Promise.resolve(pURL[path]);if(pWait[path])return pWait[path];
  const sha=(M.img||{})[path],type=/\.mp4$/.test(path)?'video/mp4':'image/webp';
  return pWait[path]=(async()=>{try{
    let c=null;try{c=await caches.open('bp-qimg')}catch(e){}
    const k='https://baseplus.cache/'+(sha||path),kp='https://baseplus.cache/'+path;let r=c&&sha?await c.match(k):null;
    if(!r&&sha&&G.token&&navigator.onLine){
      const res=await fetch('https://api.github.com/repos/'+encodeURIComponent(G.owner)+'/'+encodeURIComponent(G.repo)+'/git/blobs/'+sha,{headers:{'Accept':'application/vnd.github.raw+json','Authorization':'Bearer '+G.token,'X-GitHub-Api-Version':'2022-11-28'}});
      if(res.ok){const b=await res.blob();r=new Response(b,{headers:{'Content-Type':type}});if(c){await c.put(k,r.clone());await c.put(kp,r.clone())}}}
    if(!r&&c)r=await c.match(kp);
    if(!r)return '';const b=await r.blob();const u=URL.createObjectURL(b.type===type?b:new Blob([b],{type}));pURL[path]=u;return u}catch(e){return ''}finally{delete pWait[path]}})()}
function pImg(path,cls,pos){const u=pURL[path];return `<img class="${cls||''}${u?' ld':''}" alt="" data-pimg="${esc(path)}"${u?` src="${u}"`:''}${pos?` style="object-position:${esc(pos)}"`:''}>`}
function pHydrate(root){root.querySelectorAll('img[data-pimg]:not(.ld)').forEach(el=>{pFile(el.dataset.pimg).then(u=>{if(!u||!el.isConnected)return;el.onload=()=>el.classList.add('ld');el.src=u;if(el.complete&&el.naturalWidth)el.classList.add('ld')})})}
function pPreload(){const C=pc();if(pPre||!C||!G.token||!(M.img||{})[C.mind.top+'.mp4'])return;pPre=true;const L=[];
  for(const w of ['mind','shadow']){const P=C[w];for(const o of P.opening||[])L.push(o+'.webp',o+'.mp4');L.push(P.top+'.webp',P.photo,P.top+'.mp4')}
  for(const a of C.arena)L.push(a.img);L.push(C.mind.psy.img);for(const g of C.shadow.gates)L.push(g.img);
  const go=()=>{let i=0;const next=()=>{if(i>=L.length)return;const p=L[i++];pFile(p).finally(next)};next();next()};
  (window.requestIdleCallback||setTimeout)(go,{timeout:2500})}

/* ---- Main: the Arena ---- */
function arenaRoster(){const C=pc();if(!C)return[];const qq=new Set(((qc()||{}).chars||[]).map(x=>x.id));return C.arena.filter(a=>!a.quest||qq.has(a.id))}
function arenaScores(){const t=todayKey(),days=Array.from({length:7},(_,i)=>add(t,-i)),from=days[6];
  const sum=tr=>days.reduce((a,d)=>a+Math.min(3,(logOf(d).lv||{})[tr]||0),0);
  const runs=days.reduce((a,d)=>a+(((S.runs||{})[d]||{}).runs||[]).filter(r=>r.t==='mind').length,0);
  const q=qs()||{},act={};
  for(const e of q.log||[]){const d=(e.at||'').slice(0,10);if(d<from)continue;const ln=e.l&&q.lines?q.lines[e.l]:null,via=e.c||(ln&&ln.via);if(via)act[via]=(act[via]||0)+(e.e==='pass'||e.e==='retention-pass'?3:e.e==='mastery'?6:1)}
  for(const[n,ln]of Object.entries(q.lines||{}))for(const lv of Object.values(ln.lv||{}))for(const p of lv.pl||[]){const d=String(p.k||p.at||'').slice(0,10);if(d>=from&&ln.via)act[ln.via]=(act[ln.via]||0)+1}
  const sc={};for(const a of arenaRoster()){
    if(a.go==='mind')sc[a.id]=Math.min(1,(sum('mind')+runs*.5)/21+(act[a.id]||0)/14);
    else if(a.go==='shadow')sc[a.id]=Math.min(1,(sum('body')+sum('look'))/42);
    else sc[a.id]=Math.min(1,(act[a.id]||0)/7)}
  return sc}
const CRACK='<svg class="ck" viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true"><path d="M58 0 L50 52 L63 88 L44 140 L57 182 L41 236 L49 300 M50 52 L28 70 M44 140 L70 156 M41 236 L22 252" fill="none" stroke="rgba(255,255,255,.55)" stroke-width=".8" vector-effect="non-scaling-stroke"/></svg>';
/* only Mind's Ayanokoji and Shadow's Cid can lead; the line between them leans on whoever trained less. The others watch */
const X14EY={alastor:['-50%','-28%','170%'],lelouch:['-48%','-68%','205%'],jinwoo:['-47%','-40%','210%']};
function renderArena(show){const el=$('#arena');if(!el)return;const R=arenaRoster();el.hidden=!show||!R.length;if(el.hidden)return;
  const sc=arenaScores(),m=R.find(a=>a.go==='mind'),s=R.find(a=>a.go==='shadow'),W=R.filter(a=>a.quest),a=sc[(m||{}).id]||0,b=sc[(s||{}).id]||0,
    key=R.map(r=>r.id+':'+(sc[r.id]||0).toFixed(2)).join('|'),td=rust().days,d1=(td[td.length-1]||{}).xt||{mind:0,body:0,look:0},
    x=50+Math.max(-9,Math.min(9,Math.max(-9,Math.min(9,(a-b)*30))+1.6*(d1.mind-d1.body-d1.look))),lead=a>b?m:s;el.style.setProperty('--x',x.toFixed(1)+'%');el.style.setProperty('--nf',Math.min(34,(x/100*Math.min(innerWidth,560)-52)/4.15).toFixed(1)+'px'); /* v63: whoever earned more today pushes the slash */
  if(key===arenaKey&&el.childElementCount)return;arenaKey=key;
  const half=(r,c)=>r?`<button class="shard ${c}${r===lead?' lead':''}" data-go="${r.go}" data-id="${r.id}" style="--c:${r.c}" aria-label="${esc(r.name)}, ${esc(r.role)}${r===lead?', leads':''}"><div class="im">${pImg(r.img,'',r.pos)}</div><span class="sl"><span>${r===lead?'Leads this week':''}</span><b>${esc(r.name)}</b></span></button>`:'';
  el.style.setProperty('--lc',(lead||R[0]).c+'44');
  const intro=!arenaPlayed&&!PCALM();el.classList.toggle('intro',intro);
  el.innerHTML=half(m,'hm')+half(s,'hs')+'<div class="cut" aria-hidden="true"><i></i><u></u></div>'+(W.length?`<div class="eyes" style="--n:${W.length}">${W.map((r,i)=>{const l=qLoop(r.id),e=X14EY[r.id]||['0','-40%','100%'];return `<button data-go="${r.go}" data-id="${r.id}" aria-label="${esc(r.name)}, Quests" style="--i:${i};--ex:${e[0]};--ey:${e[1]};--ew:${e[2]}"><div class="im">${pImg(l?l+'.webp':r.img)}</div></button>`}).join('')}</div>`:'');pHydrate(el);
  if(intro){arenaPlayed=true;setTimeout(()=>el.classList.remove('intro'),1700)}}
function arenaGo(btn){const go=btn.dataset.go,img=btn.querySelector('img');
  if(PCALM()||!img||!img.src){location.hash=go;return}
  const r=btn.getBoundingClientRect(),z=document.createElement('div');z.className='zoomer';
  Object.assign(z.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',backgroundImage:`url("${img.src}")`,backgroundPosition:getComputedStyle(img).objectPosition,backgroundSize:'cover'});
  document.body.appendChild(z);
  const a=z.animate([{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',clipPath:getComputedStyle(btn).clipPath,filter:'brightness(1)'},{left:'0px',top:'0px',width:innerWidth+'px',height:innerHeight+'px',clipPath:'polygon(0px 0px, 100% 0px, 100% 100%, 0px 100%)',filter:'brightness(.85)'}],{duration:440,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
  a.finished.then(()=>{location.hash=go;const fade=()=>z.animate([{opacity:1},{opacity:0}],{duration:go==='quests'?260:200,fill:'forwards'}).finished.then(()=>z.remove());setTimeout(fade,go==='quests'?60:650)})}
$('#arena').addEventListener('click',e=>{const b=e.target.closest('.shard');if(b)arenaGo(b)});

/* ---- Openings ---- */
function opEnd(){if(!OP)return;const o=OP;OP=null;clearTimeout(o.t1);clearTimeout(o.t2);const op=$('#op');op.hidden=true;op.innerHTML='';op.style.opacity='';op.getAnimations().forEach(a=>a.cancel());document.body.classList.remove('v8op');pHeroes()}
function opOut(ms){if(!OP||OP.out)return;OP.out=true;const op=$('#op');document.body.classList.remove('v8op');
  const pv=$('#v-'+OP.which);pv.classList.remove('enter');void pv.offsetWidth;pv.classList.add('enter');
  op.animate([{opacity:1},{opacity:0}],{duration:ms,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).finished.then(opEnd,opEnd)}
function opPlay(which,then){const C=pc();if(!C)return false;const list=C[which].opening||[];
  const base=list[Math.floor(Math.random()*list.length)]||'',vu=pURL[base+'.mp4'],pu=pURL[base+'.webp'];
  if(!vu&&!pu){if(base){pFile(base+'.webp');pFile(base+'.mp4')}return false}
  opEnd();const op=$('#op'),calm=PCALM();op.innerHTML='';op.hidden=false;document.body.classList.add('v8op');op.style.setProperty('--sw',which==='mind'?'rgba(255,110,110,.22)':'rgba(190,140,255,.3)');
  let m;if(vu&&!calm){m=document.createElement('video');m.muted=true;m.defaultMuted=true;m.playsInline=true;m.setAttribute('playsinline','');m.setAttribute('muted','');m.preload='auto';if(pu)m.poster=pu;m.src=vu}else{m=new Image();m.src=pu||''}
  m.className='m';const sw=document.createElement('div');sw.className='sw';const tap=document.createElement('div');tap.className='tap';tap.textContent='Tap to skip';op.append(m,sw,tap);
  OP={which,out:false,shown:false};const o=OP;
  const show=()=>{if(o.shown)return;o.shown=true;then()};
  if(calm){m.style.clipPath='none';m.animate([{opacity:0},{opacity:1}],{duration:200,fill:'forwards'}).finished.then(()=>{show();o.t2=setTimeout(()=>opOut(400),250)});return true}
  const go=()=>{if(OP!==o||o.go)return;o.go=true;
  m.animate([{clipPath:'circle(0% at 50% 50%)',opacity:0,transform:'scale(1.12)'},{clipPath:'circle(76% at 50% 50%)',opacity:1,transform:'scale(1.07)'}],{duration:600,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'})
   .finished.then(()=>{if(OP!==o)return;m.style.clipPath='none';m.style.opacity='1';m.getAnimations().forEach(a=>a.cancel());show();m.animate([{transform:'scale(1.07) translateX(0)'},{transform:'scale(1.0) translateX(-1.5%)'}],{duration:1900,easing:'linear',fill:'forwards'});
     sw.animate([{transform:'translateX(-110%)',opacity:0},{opacity:1,offset:.3},{transform:'translateX(260%)',opacity:0}],{duration:1300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});tap.classList.add('on')},()=>{});
  o.t1=setTimeout(()=>{if(OP===o){show();opOut(700)}},1850)};
  if(m.play){m.play().catch(()=>{});if(m.requestVideoFrameCallback)m.requestVideoFrameCallback(()=>go());else m.addEventListener('playing',go,{once:true});setTimeout(go,350)}else go();
  op.onclick=()=>{if(OP!==o)return;clearTimeout(o.t1);o.go=true;show();opOut(300)};
  return true}

/* ---- shared panel bits ---- */
function pHero(which){const C=pc(),P=C[which],box=$('#hero-'+which);if(!box)return;
  if(box.dataset.v!==P.top){box.dataset.v=P.top;
    box.innerHTML=`${pImg(P.top+'.webp')}<video muted loop playsinline preload="auto" aria-hidden="true"></video><div class="ht"><small>${which==='mind'?'Ayanokoji':'Cid Kagenou'}</small><h2>${esc(P.title)}</h2><p>${esc(P.line)}</p></div>`;
    pHydrate(box);const v=box.querySelector('video');v.muted=true;
    v.addEventListener('playing',()=>v.classList.add('on'));
    if(!PCALM())pFile(P.top+'.mp4').then(u=>{if(u&&v.isConnected){v.src=u;pHeroes()}});
    if('IntersectionObserver' in window){pIO=pIO||new IntersectionObserver(es=>{for(const e of es)e.target.dataset.vis=e.isIntersecting?1:0;pHeroes()},{threshold:.05});pIO.observe(box)}}}
function pHeroes(){for(const w of ['mind','shadow']){const box=$('#hero-'+w),v=box&&box.querySelector('video');if(!v||!v.src)continue;
  const want=view===w&&!document.hidden&&box.dataset.vis!=='0'&&!PCALM();if(want){if(v.paused)v.play().catch(()=>{})}else if(!v.paused)v.pause()}}
document.addEventListener('visibilitychange',pHeroes);
function pDays(a,b){return Math.round((parse(b)-parse(a))/864e5)}
function pWhen(n){return n===0?'today':n===1?'tomorrow':'in '+n+' days'}
const pPopped=new Set();
function pPop(root){if(PCALM()||!('IntersectionObserver' in window))return;const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('pop');pPopped.add(e.target.dataset.k);io.unobserve(e.target)}},{threshold:.15});root.querySelectorAll('.sys:not(.pen)').forEach(x=>{x.dataset.k=x.querySelector('.syh').textContent;if(!pPopped.has(x.dataset.k))io.observe(x)})}

/* ---- Mind ---- */
function renderMind(){const C=pc();const body=$('#mind-body');if(!C){body.innerHTML='<p class="fb">Mind panel content is loading. Pull to sync.</p>';return}
  pHero('mind');const M2=C.mind,t=todayKey(),by=baseTotals().by;
  let mins=0;for(const d of Object.values(S.runs||{}))for(const r of d.runs||[])if(r.t==='mind')mins+=+r.min||0;
  const lvT=(logOf(t).lv||{}).mind||0,ex=(M2.exams||[]).find(e=>e.d>=t);
  const nx=ex?`<div class="nx"><i></i><span>${esc(ex.n)} paper · ${esc(fmtDM(ex.d))} · <em>${pWhen(pDays(t,ex.d))}</em></span></div>`:'<div class="nx"><i style="background:var(--pa);box-shadow:0 0 10px var(--pa)"></i><span>No papers scheduled</span></div>';
  let h=`<div class="idc"><div class="ph">${pImg(M2.photo)}</div><div><div class="k">Student file · Mind</div><div class="sts"><div><b>${by.mind}</b><span>INT</span></div><div><b>${mins>=60?(mins/60).toFixed(1):mins}</b><span>${mins>=60?'Focus h':'Focus min'}</span></div><div><b>${lvT?LN[lvT-1]:'–'}</b><span>Today</span></div></div>${nx}</div></div>`;
  h+=`<div class="psec">Today</div>`+pTracks(['mind']);
  const op=M2.psy.opens,dl=pDays(t,op);
  h+=dl>0?`<div class="wr">${pImg(M2.psy.img)}<span class="lk" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg></span><div class="wt"><small>SUBJECT FILES · LOCKED</small><h3>WHITE ROOM</h3><p>Psychology opens ${esc(fmtDM(op))} · ${pWhen(dl)}</p></div></div>`:'';
  body.innerHTML=h;pHydrate(body)}

/* ---- Shadow ---- */
const HRANK='EDCBAS';
function shS(){return S.sh&&S.sh.v?S.sh:{rank:'E',stats:{},arise:{},names:{},gates:{},vols:[],chapters:0,elixirs:0}}
function pst(){S.ps=S.ps&&typeof S.ps==='object'?S.ps:{};return S.ps}
function bodyStreak(){let n=0,k=todayKey();const cv=d=>{const L=logOf(d);return((L.lv||{}).body||0)>=1||!!(L.skip||{}).body};if(!cv(k))k=add(k,-1);while(k>=cfg().start&&cv(k)){n++;k=add(k,-1)}return n}
function shWin(title,inner,cls){return `<div class="sys ${cls||''}"><div class="syh">[ ${title} ]</div>${inner}</div>`}
function renderShadow(){const C=pc();const body=$('#shadow-body');if(!C){body.innerHTML='<p class="fb">Shadow panel content is loading. Pull to sync.</p>';return}
  pHero('shadow');const Sh=C.shadow,st=shS(),t=todayKey(),by=baseTotals().by,ri=HRANK.indexOf(st.rank||'E');
  const next=(Sh.ranks||[]).find(x=>HRANK.indexOf(x.r)>ri&&x.d&&x.d>=t),streak=bodyStreak();
  const nx=next?`<div class="nx"><i></i><span>Next test · Rank ${esc(next.r)} · ${esc(fmtDM(next.d))} · <em>${pWhen(pDays(t,next.d))}</em></span></div>`:'';
  let h=`<div class="idc"><div class="ph">${pImg(Sh.photo)}<b>${esc(st.rank||'E')}</b></div><div><div class="k">Hunter license · ${esc(st.job||'No class yet')}</div><div class="sts"><div><b>${by.body}</b><span>STR rungs</span></div><div><b>${by.look}</b><span>CHA rungs</span></div><div><b>${streak}</b><span>Streak</span></div></div>${nx}</div></div>`;
  const y=add(t,-1),Ly=logOf(y),zero=y>=cfg().start&&!((Ly.lv||{}).body>=1)&&!(Ly.skip||{}).body&&!(planFor(y).tracks.body.b||{}).rest,todayB=((logOf(t).lv||{}).body||0)>=1;
  if(zero&&!todayB)h+=`<div class="sys pen" role="alert"><div class="syh">[ Warning ] Penalty Zone</div><p>Yesterday was a zero day. Clear the 5-minute minimum ${new Date().getHours()<12?'this morning, before phone or food':'now'}. Until then: no Shorts or Instagram.</p></div>`;
  h+=shWin('Daily Quest',pTracks(['body','look']));
  // Status
  const keys=Object.keys(Sh.stats||{}),sv=keys.map(k=>+((st.stats||{})[k])||10),pow=sv.reduce((a,b)=>a+b,0),mx=Math.max(30,...sv);
  const ti=(Sh.titles||[]).filter(x=>streak>=x[0]).pop(),nt=(Sh.titles||[]).find(x=>streak<x[0]);
  h+=shWin('Status',`<div class="stg">${keys.map((k,i)=>`<div class="sv"><span>${k}</span><b>${sv[i]}</b><i><u style="--p:${Math.round(100*sv[i]/mx)}%"></u></i><small>${esc(Sh.stats[k])}</small></div>`).join('')}</div>
    <div class="spow"><div><b>${pow}</b><span>Shadow Power</span></div><div><b>${streak}</b><span>Streak${ti?' · '+esc(ti[1]):''}</span></div><div><b>${+st.elixirs||0}</b><span>Elixirs</span></div><div><b>${+st.chapters||0}</b><span>Chapters</span></div></div>
    <p class="snote">${nt?`${nt[0]-streak} more day${nt[0]-streak===1?'':'s'} in a row for “${esc(nt[1])}” and ${nt[2]} chapters. `:''}Stats as of ${esc(fmtDM(st.asOf||t))}; your training chat updates them after each session.</p>`);
  // Hunter Rank ladder
  h+=shWin('Hunter Rank',`<div class="ladder">${(Sh.ranks||[]).map(x=>{const xi=HRANK.indexOf(x.r),state=xi<ri?'done':xi===ri?'cur':(x.d&&x.d<t?'missed':'');
      return `<div class="rg ${state}"><b>${x.r}</b><span>${x.d?esc(fmtDM(x.d)):'6 months'}</span></div>`}).join('')}</div>
    ${next?`<p class="rnext"><b>Rank ${esc(next.r)} on ${esc(fmtDM(next.d))}</b> · ${esc(next.pass)}${next.job?` · Job Change: <em>${esc(next.job)}</em>`:''}</p>`:''}
    ${(Sh.ranks||[]).some(x=>HRANK.indexOf(x.r)>ri&&x.d&&x.d<t)?'<p class="snote">A missed test holds the rank; you can climb more than one rank at the next.</p>':''}`);
  // Gates
  for(const g of (Sh.gates||[]).filter(x=>x.to>=t).slice(0,2)){const on=g.from<=t,tot=pDays(g.from,g.to)+1,done=on?Math.min(tot,pDays(g.from,t)+1):0,gc=g.id==='red'?'#ff3b4e':'#b07cff',fl=g.floors?+(((st.gates||{})[g.id]||{}).floor||0):null;
    h+=`<div class="gate ${g.id}${on?' on':''}" style="--gc:${gc}">${pImg(g.img)}<div class="gt"><small>${on?'Gate open':'Next gate'}</small><h3>${esc(g.name)}</h3><p>${esc(g.line)}</p>${on?`<div class="gb"><i style="--p:${Math.round(100*(fl!=null?fl/g.floors:done/tot))}%"></i></div><div class="gd">${fl!=null?`Floor ${fl} of ${g.floors} · `:`Day ${done} of ${tot} · `}ends ${esc(fmtDM(g.to))}</div>`:`<div class="gd">Opens ${esc(fmtDM(g.from))} · ${pWhen(pDays(t,g.from))}</div>`}</div></div>`}
  // Shadow Army
  const risen=Object.keys(st.arise||{}).length,art=(Sh.art||{}).shadows||{};
  h+=`<div class="army"><div class="ahd">${pImg((Sh.art||{}).army)}<div><small>Shadow Army</small><h3>${risen} of ${(Sh.army||[]).length} risen</h3><p>Master a skill and its shadow answers: ARISE.</p></div></div><div class="agrid">${(Sh.army||[]).map(a=>{const up=(st.arise||{})[a.n],nm=a.sh||(st.names||{})[a.n]||'',key=nm.toLowerCase();
      return `<div class="sh${up?' up':''}">${up&&art[key]?pImg(art[key]):`<svg class="sil" viewBox="0 0 60 80" aria-hidden="true"><path d="M30 8c6 0 10 5 10 11s-4 11-10 11-10-5-10-11 4-11 10-11zm-17 66c1-16 7-26 17-26s16 10 17 26z"/></svg>`}<div class="sht"><b>${esc(up?(nm||'Unnamed'):(a.sh||'?'))}</b><span>${esc(a.m)}</span><small>${up?'Risen '+esc(fmtDM(up)):esc(a.p)} · ${esc(a.s)}</small></div></div>`}).join('')}</div></div>`;
  // Body and goal
  const sk=Object.keys(S.sun||{}).filter(k=>S.sun[k]&&(S.sun[k].w||S.sun[k].waist)).sort(),ls=sk.length?S.sun[sk[sk.length-1]]:null,ps=sk.length>1?S.sun[sk[sk.length-2]]:null,g=Sh.goal||{},isSun=parse(t).getDay()===0;
  const vt=ls&&ls.waist&&ls.chest?(ls.waist/ls.chest).toFixed(2):'–',dl=(a,b,u)=>a!=null&&b!=null&&a!==''&&b!==''?`<em class="${+a<=+b?'dn':'up'}">${(+a-+b>0?'+':'')+(+a-+b).toFixed(1)}${u}</em>`:'';
  h+=shWin('Body',`<div class="bst"><div><b>${ls&&ls.w?esc(ls.w):'–'}</b><span>kg ${ps?dl(ls.w,ps.w,''):''}</span></div><div><b>${ls&&ls.waist?esc(ls.waist):'–'}</b><span>waist cm ${ps?dl(ls.waist,ps.waist,''):''}</span></div><div><b>${vt}</b><span>V-taper</span></div></div>
    <div class="goal"><span>${esc(g.t||'Goal')} by March 2027</span><b>${g.d?pDays(t,g.d):'–'} days</b></div>
    <a class="btn ${isSun?'':'ghost'} bchk" href="#sunday">${isSun?'Sunday check is due today':'Sunday check'}</a>`);
  // Why
  const w=(S.hwhy&&S.hwhy.letter)||'';
  h+=`<details class="why" id="sh-why" ${openDet.has('sh-why')?'open':''}><summary><small>Why you train in the shadows</small><span>${(Sh.motives||[]).map(esc).join(' ')}</span></summary>${w?`<p class="let">${esc(w)}</p>`:'<p class="let">Your letter appears here once it is written (Sunday page → Edits).</p>'}</details>`;
  // Sealed Artifacts
  const vols=new Set((st.vols||[]).map(Number));
  h+=`<div class="psec">Sealed Artifacts · Lord of the Mysteries</div><div class="vols">${(Sh.volumes||[]).map(v=>`<div class="vol${vols.has(v.v)?' open':''}"><b>Vol. ${v.v}</b><span>${vols.has(v.v)?'Unsealed':esc(v.by)}</span></div>`).join('')}</div><p class="snote">${+st.chapters||0} chapters banked. Volume numbers only, no spoilers.</p>`;
  body.innerHTML=h;pHydrate(body);pPop(body);setTimeout(shCheck,OP?2600:400)}
/* ARISE, rank-up and Gate cleared: each plays once */
function shCheck(){if(view!=='shadow'||OP||document.getElementById('ax'))return;const C=pc(),st=shS(),ps=pst();if(!C||!S.sh||!S.sh.v)return;
  if(!ps.seen){ps.seen={rank:st.rank,arise:Object.keys(st.arise||{}),gates:Object.keys(st.gates||{}).filter(k=>st.gates[k].cleared)};put('panels/state',ps);return}
  const sn=ps.seen,Sh=C.shadow;
  const newA=Object.keys(st.arise||{}).find(n=>!(sn.arise||[]).includes(n));
  if(newA){const a=(Sh.army||[]).find(x=>String(x.n)===String(newA));sn.arise=(sn.arise||[]).concat(newA);put('panels/state',ps);if(a)shArise(a);return}
  if(HRANK.indexOf(st.rank)>HRANK.indexOf(sn.rank||'E')){sn.rank=st.rank;put('panels/state',ps);shRank(st.rank,st.job);return}
  const gc=Object.keys(st.gates||{}).find(k=>st.gates[k].cleared&&!(sn.gates||[]).includes(k));
  if(gc){sn.gates=(sn.gates||[]).concat(gc);put('panels/state',ps);const g=(Sh.gates||[]).find(x=>x.id===gc);shGate(g)}}
function shScene(cls,html,ed){const x=document.createElement('div');x.id='ax';x.className=cls;x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.innerHTML=html+'<div class="axtap">Tap to continue</div>';document.body.appendChild(x);
  let gone=false;const close=()=>{if(gone)return;gone=true;x.classList.add('out');setTimeout(()=>x.remove(),450)};
  const go=()=>{if(gone)return;const e=ed&&qCanEdit()&&!PCALM()?ed:null;if(e){gone=true;qPlay(e,x.querySelector('.axc')||x).then(()=>{x.classList.add('out');setTimeout(()=>x.remove(),450)})}else close()};
  x.addEventListener('click',go);setTimeout(()=>x.querySelector('.axtap').classList.add('on'),1400);setTimeout(go,PCALM()?1500:3200);try{navigator.vibrate&&navigator.vibrate([20,60,30])}catch(e){}}
function shArise(a){const C=pc(),st=shS(),nm=a.sh||(st.names||{})[a.n]||'',art=((C.shadow.art||{}).shadows||{})[nm.toLowerCase()];
  shScene('arise',`<div class="smoke"></div><div class="axc">${art?pImg(art):'<svg class="sil" viewBox="0 0 60 80"><path d="M30 8c6 0 10 5 10 11s-4 11-10 11-10-5-10-11 4-11 10-11zm-17 66c1-16 7-26 17-26s16 10 17 26z"/></svg>'}</div><h2>ARISE</h2><p><b>${esc(nm||'A new shadow')}</b> joins your army</p><small>${esc(a.m)} mastered · +3 ${esc(a.s)}</small>`,C.shadow.edits.arise);
  pHydrate($('#ax'))}
function shRank(r,job){const C=pc();shScene('rankup',`<div class="rays"></div><div class="axc rk">${esc(r)}</div><h2>Hunter Rank ${esc(r)}</h2><p>${job?'Job Change: <b>'+esc(job)+'</b>':'Re-awakening passed'}</p>`,C.shadow.edits.rankup)}
function shGate(g){const C=pc();if(!g)return;shScene('gatec',`<div class="axc gc">${pImg(g.img)}</div><h2>Gate cleared</h2><p><b>${esc(g.name)}</b></p>`,C.shadow.edits.gate);pHydrate($('#ax'))}
function pDebug(){return{media:Object.keys(pURL).length,view,cur,op:!!OP,arenaPlayed}}
