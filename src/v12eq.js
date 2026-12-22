/* ===================== EMERGENCY QUEST BANNER (v43, Dec 21, 2026, his "Build") =====================
   His ask: when an emergency quest drops, Main shows it in its own all-red space at the very top, above everything,
   with the whole task spelled out. Shown only while a quest is live (from `drop` to `until`, not yet done or skipped);
   while it is up it leaves the Next queue so it never shows twice. Ticks, note, Done and Skip are the same eq log as before. */
let eqTopSig='';
function eqLive(t,L){try{return eqItems(t,L).filter(x=>x.live)}catch(e){return[]}}
/* the clock: hours:minutes, or bare minutes in the last hour. The tape under it is the window: --p is the share still left */
function eqClk(d,u){const m=eqMin(u)-eqNowMin(),a=eqMin(d),w=a==null?m:eqMin(u)-a;if(m<=0)return{b:'0',s:'closing now',p:0,hot:true};
  return{b:m<60?String(m):Math.floor(m/60)+':'+String(m%60).padStart(2,'0'),s:(m<60?(m===1?'minute':'minutes'):'hours')+' left',p:Math.max(10,Math.min(100,100*m/Math.max(1,w))),hot:m<=15}}
const eqIn=new Set(),eqOk=n=>n>=2?' ok':'';
$('#v-today').addEventListener('change',e=>{const b=e.target.closest('[data-eqhit]')&&e.target.closest('.eqtop');if(b)b.classList.toggle('ok',b.querySelectorAll('[data-eqhit]:checked').length>=2)});
function eqTopHTML(L){const t=todayKey(),xs=eqLive(t,L);eqTopSig=xs.map(x=>x.id).join(',');if(!xs.length)return '';
  let sk={};try{sk=socSk()||{}}catch(e){}
  return xs.map(x=>{const q=x.q,xp=Math.max(1,Math.min(4,Math.round(+q.xp||2))),meta=[q.min?'about '+q.min+' min':'',xp+' XP',q.soc?'Social: '+((sk[q.soc]||{}).n||q.soc):''].filter(Boolean).join(' · ');
    const k=q.until&&eqMin(q.until)!=null?eqClk(q.drop,q.until):null,fresh=!eqIn.has(x.id);if(fresh)setTimeout(()=>eqIn.add(x.id),900);
    return `<section class="eqtop${fresh?' in':''}${k&&k.hot?' hot':''}${eqOk((((L.eq||{})[q.id]||{}).hit||[]).filter(Boolean).length)}" role="alert" aria-label="Emergency quest"><div class="eqtop-hd"><b>Emergency quest</b>${q.until?`<span>until ${esc(eqTime(q.until))}</span>`:''}</div>
      ${k?`<p class="eqtop-ck" data-eqleft="${esc(q.until)}" data-eqdrop="${esc(q.drop||'')}"><b>${k.b}</b><span>${k.s}</span></p><div class="eqtop-tp" style="--p:${k.p.toFixed(1)}%" aria-hidden="true"><i></i></div>`:''}
      <h2>${esc(q.t||'Emergency quest')}</h2>${meta?`<p class="eqtop-meta">${esc(meta)}</p>`:''}${eqBody(x,L)}<div class="eqtop-act">${eqAct(x)}</div></section>`}).join('')}
function eqTopTick(){if(document.hidden||typeof view==='undefined'||view!=='today'||cur!==todayKey())return;const t=todayKey(),sig=eqLive(t,logOf(t)).map(x=>x.id).join(',');
  if(sig!==eqTopSig){render();return}
  document.querySelectorAll('[data-eqleft]').forEach(s=>{const k=eqClk(s.dataset.eqdrop,s.dataset.eqleft),b=s.closest('.eqtop');s.firstChild.textContent=k.b;s.lastChild.textContent=k.s;b.classList.toggle('hot',k.hot);b.querySelector('.eqtop-tp').style.setProperty('--p',k.p.toFixed(1)+'%')})}
setInterval(eqTopTick,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(eqTopTick,300)});
