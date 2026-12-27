/* ===================== v64 (his "Build", Dec 26, 2026): motion between and inside the worlds =====================
   Only added on top of what was there: the openings, the looping videos, the wheel, the window that unfolds, the card deal and
   the sword all stay. Nothing here runs under PCALM() or reduced motion. */
/* ---- the slash that opens and shuts a world. --w1, --w2 = its colours ---- */
const D18C={mind:['#ff3a26','#ff3a26',-5],shadow:['#7a2cff','#c9a2ff',-8],quests:['#6fd3ff','#cfe9ee',2],progress:['#d9682f','#f3f1ec',0],sunday:['#d9682f','#f3f1ec',0]};
const d18band=(a,b)=>`polygon(0 ${a}%,100% ${a-16}%,100% ${b-16}%,0 ${b}%)`,D18E='cubic-bezier(.7,0,.12,1)';
function d18Lines(box,c,from,to,ms,wait){box.style.setProperty('--w1',c[0]);box.style.setProperty('--w2',c[1]);
  for(let i=0;i<2;i++){const l=document.createElement('i');l.className='d18l';l.setAttribute('aria-hidden','true');box.append(l);const w=.45,a=to[i],b=from[i];
    l.animate([{clipPath:d18band(b-w,b+w),opacity:1},{clipPath:d18band(a-w,a+w),opacity:1,offset:.9},{clipPath:d18band(a-w,a+w),opacity:0}],{duration:ms,delay:wait||0,easing:D18E,fill:'both'}).finished.then(()=>l.remove(),()=>0)}
  if(wait){const l=document.createElement('i');l.className='d18l';l.setAttribute('aria-hidden','true');box.append(l);l.animate([{clipPath:'polygon(0 57.55%,0 57.55%,0 58.45%,0 58.45%)'},{clipPath:'polygon(0 57.55%,100% 41.55%,100% 42.45%,0 58.45%)'}],{duration:wait,easing:'cubic-bezier(.3,0,.2,1)',fill:'both'}).finished.then(()=>l.remove(),()=>0)}}
const d18Act=()=>!navigator.userActivation||navigator.userActivation.hasBeenActive;
function d18Hum(k){if(d18Act()){SFX.play('cut',(D18C[k]||[0,0,0])[2]);try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}}
/* v8Swap (v8polish.js) asks for this when the browser can move from one picture of the page to the next */
function d18Cut(from,to){const out=to==='today'||to==='sunday',c=D18C[out?from:to];if(!c)return null;const h=document.documentElement,b=document.createElement('div');b.id='d18cut';h.dataset.cut=out?'out':'in';
  return{put(){document.body.append(b)},go(){d18Hum(out?'progress':to);out?d18Lines(b,c,[-2,118],[58,58],400,0):d18Lines(b,c,[58,58],[-2,118],480,130)},end(){b.remove();delete h.dataset.cut}}}
/* opPlay (panels.js): the same slash opens onto his opening video */
function d18Op(op,which){d18Hum(which);d18Lines(op,D18C[which],[58,58],[-2,118],520,130)}

/* ---- Shadow: entering the fight folds the window, spins the wheel and calls the round ---- */
function d18Whirl(r,ms){const g=document.querySelectorAll('#sring g');g.forEach(e=>e.getAnimations().forEach(a=>{const f=a.playbackRate,t0=performance.now(),go=t=>{const p=Math.min(1,(t-t0)/ms);a.playbackRate=f+(r-f)*p;if(p<1)requestAnimationFrame(go)};requestAnimationFrame(go)}))}
let d18go=false;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#v-shadow [data-run^="body"]');if(!b||d18go||R||PCALM()||(!/\|0$/.test(b.dataset.run)&&baseWaits('body',todayKey())))return;e.preventDefault();e.stopImmediatePropagation();
  const key=b.dataset.run,w=b.closest('.x-win'),o=document.createElement('div');o.id='d18rd';o.innerHTML='<b>Round 1</b><b>Fight</b>';o.setAttribute('role','status');document.body.append(o);if(w)w.classList.add('d18fold');d18Whirl(18,350);SFX.play('cut',-8);try{navigator.vibrate&&navigator.vibrate([10,60,30])}catch(x){}
  let done=false;const end=()=>{if(done)return;done=true;d18Whirl(1,500);if(w)w.classList.remove('d18fold');o.classList.add('out');setTimeout(()=>o.remove(),260);const q=b.isConnected?b:document.querySelector(`#v-shadow [data-run="${key}"]`);if(q){d18go=true;try{q.click()}finally{d18go=false}}};
  o.onclick=end;setTimeout(end,1500)},true);

/* ---- ARISE, Hunter Rank, Gate cleared: the picture and the word cut in two along the slash ---- */
function d18Scene(x){const h=x.querySelector('h2'),im=x.querySelector('.axc img'),C=pc(),pic=im?im.outerHTML:C&&C.shadow&&C.shadow.photo?pImg(C.shadow.photo):'';
  if(pic)x.insertAdjacentHTML('afterbegin',`<div class="d18hf a" aria-hidden="true">${pic}</div><div class="d18hf b" aria-hidden="true">${pic}</div>`);
  x.insertAdjacentHTML('beforeend','<i class="d18sl" aria-hidden="true"></i>');
  if(h){const t=esc(h.textContent);h.innerHTML=`<span class="a">${t}</span><span class="b" aria-hidden="true">${t}</span>`}pHydrate(x)}

/* ---- Mind: on a drone day the drone itself stands under the task and draws itself ---- */
function d18Drone(){const d=dro();if(!d||droWait()||!droDay(todayKey()))return'';const n=droMs(),N=d.ms.length,r=logOf(todayKey()).dr;
  return `<a class="d18dr" href="#mind/study/drone" aria-label="Drone, ${n} of ${N} milestones. Open the drone board">${droFig(n).replace(/<(path|circle|rect|line) (?!class|pathLength)/g,'<$1 pathLength="1" ')}<span><b>${n} of ${N}</b>milestones<small>${n>=N?'Phase done':r&&+r.ms===n&&n?'Passed: '+esc(d.ms[n-1].t):'Next: '+esc(d.ms[n].t)}</small></span></a>`}

/* ---- Progress: the week, and what he built in it ---- */
function d18WeekSum(ws,upto){let s=0;for(const d of baseTotals().daily)if(d[0]>=ws&&d[0]<=upto)s+=d[1];return Math.round(s)}
function d18Week(ws){const t=todayKey(),D={};for(const d of baseTotals().daily)D[d[0]]=d;const ds=Array.from({length:7},(_,j)=>add(ws,j)),end=add(ws,6)<t?add(ws,6):t,sum=d18WeekSum(ws,end),pr=add(ws,-7),last=add(pr,6)>=cfg().start?d18WeekSum(pr,add(pr,6)):null;
  const tot=ds.map(k=>Math.round((D[k]||[0,0])[1]||0)),mx=Math.max(8,...tot),ph=Math.min(9,Math.floor(118/mx)-2);let n=0;
  return `<section class="d18w" aria-label="This week: ${sum} XP${last!=null?`. Last week: ${last} XP`:''}"><div class="n"><b data-d18n="${sum}">${sum}</b><p>XP this week${last!=null?`<span>Last week ${last}</span>`:''}</p></div><div class="ch" style="--ph:${Math.max(3,ph)}px" aria-hidden="true">${ds.map((k,j)=>{const d=D[k],o=[];if(d){let left=tot[j];for(const tr of T){const v=Math.min(left,Math.round((d[4]||{})[tr.id]||0));for(let i=0;i<v;i++)o.push(tr.id);left-=v}for(;left>0;left--)o.push('ex')}
    return `<div class="${k===t?'now':k>t?'fut':''}">${tot[j]?`<em>${tot[j]}</em>`:''}<u>${o.map(c=>`<i class="${c}" style="--n:${n++}"></i>`).join('')}</u><small>${DN[(j+1)%7][0]}</small></div>`}).join('')}</div></section>`}
function d18Built(ws){const t=todayKey(),o=[],d=dro(),W=(typeof wrWeekItems==='function'&&wrWeekItems())||{items:[]},ttl=(P,a,v)=>{const lk=LV[v-1],lv=((P.tracks||{})[a]||{})[lk];return lv&&lv.t&&!lv.rest?d17T({title:qnTitle(lv.t)})[0]:''};
  for(let k=ws;k<=t&&k<=add(ws,6);k=add(k,1)){const L=logOf(k),lv=L.lv||{},P=planFor(k),at=o.length;
    if(d){const ms=d.ms.filter(m=>m.d===k).map(m=>m.t);if(ms.length)ms.forEach(m=>o.push([k,'mind',m,5]));else{const s=Object.keys((L.dr||{}).ses||{}).filter(s=>L.dr.ses[s]==='y'&&d.ses[s]).map(s=>d.ses[s].t);if(s.length)o.push([k,'mind','Drone: '+s.join(', '),4])}}
    const cs=codTap(k).filter(c=>'shu'.includes(c.h||c.how||'-'));if(cs.length)o.push([k,'mind',`${cs.length} coding problem${cs.length>1?'s':''} solved`,4]);
    if(o.length===at&&(lv.mind||0)>=1){const s=ttl(P,'mind',lv.mind);if(s)o.push([k,'mind',s,2])}
    if((lv.body||0)>=1){const s=ttl(P,'body',lv.body>1?2:1);if(s)o.push([k,'body',s,lv.body>1?3:1])}
    for(const x of W.items)if(x.done&&wrDone(x.x.id)===k)o.push([k,'wr','White Room: '+x13RunT(x.x)[0],4])}
  try{for(const n of qActiveLines())qLine(n).levels.forEach((l,i)=>{const v=qV(n,i);if(v.ok&&v.ok>=ws&&v.ok<=t)o.push([v.ok,'qu','Quest level passed: '+l.name,5])})}catch(e){}
  return o.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0)}
function d18BuiltHTML(ws,max){const o=d18Built(ws),big=o.map((x,i)=>[x[3],i]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]).slice(0,max||7).map(x=>x[1]),cut=o.filter((_,i)=>big.includes(i));let p=''; /* short of room, the bigger things stay */
  return `<section class="x-sec d18b"><h2 class="x-h">What you built</h2>${cut.length?cut.map(([k,c,s])=>{const f=k!==p;p=k;return `<div class="li ${c}"><b>${f?DN[parse(k).getDay()]:''}</b><span>${esc(s)}</span></div>`}).join(''):'<p class="x-soft">Nothing yet this week. The first Base you finish lands here.</p>'}${o.length>cut.length?`<p class="x-soft">And ${o.length-cut.length} more.</p>`:''}</section>`}
let d18wk='';
function d18Prog(o){if(x13tab!=='rank')return;const ws=monday(todayKey()),st=o.querySelector('.p-stage');if(!st)return;st.insertAdjacentHTML('beforebegin',d18Week(ws));st.insertAdjacentHTML('afterend',d18BuiltHTML(ws));
  const w=o.querySelector('.d18w'),fresh=!PCALM()&&document.body.dataset.pt!=='rank';o.style.setProperty('--d18h',w.offsetHeight+'px');document.body.style.setProperty('--d18h',w.offsetHeight+'px');
  if(fresh){w.classList.add('in');const b=w.querySelector('[data-d18n]'),to=+b.dataset.d18n,t0=performance.now()+260,go=t=>{if(!b.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0)/900));b.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(go)};b.textContent=0;requestAnimationFrame(go)}}

/* ---- Main: late in the day embers rise from Must do, as its red grows ---- */
const d18Emb=h=>h<.45||PCALM()?'':`<div class="d18em" aria-hidden="true">${Array.from({length:Math.round(4+h*8)},(_,i)=>`<i style="--l:${(i*37+11)%96}%;--d:${(3.2+(i%5)*.6).toFixed(1)}s;--w:${(-i*.83).toFixed(1)}s;--m:${(i%2?1:-1)*(8+i*2)}px;--z:${3+i%4}px"></i>`).join('')}</div>`;
window.d18Debug=()=>{const ws=monday(todayKey());return{week:d18WeekSum(ws,todayKey()),built:d18Built(ws),cut:document.documentElement.dataset.cut||'',run:!!R,band:!!document.querySelector('.d18l')}};
window.d18Fn={scene:c=>{const C=pc(),S0=C.shadow;c==='arise'?shArise(S0.army[0]):c==='rank'?shRank('D',''):shGate(S0.gates[0])},emb:d18Emb,week:d18Week,built:d18BuiltHTML};
