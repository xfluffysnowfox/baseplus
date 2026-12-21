/* ===================== EMERGENCY QUEST BANNER (v43, Dec 21, 2026, his "Build") =====================
   His ask: when an emergency quest drops, Main shows it in its own all-red space at the very top, above everything,
   with the whole task spelled out. Shown only while a quest is live (from `drop` to `until`, not yet done or skipped);
   while it is up it leaves the Next queue so it never shows twice. Ticks, note, Done and Skip are the same eq log as before. */
let eqTopSig='';
function eqLive(t,L){try{return eqItems(t,L).filter(x=>x.live)}catch(e){return[]}}
function eqLeft(hm){const u=eqMin(hm);if(u==null)return '';const m=u-eqNowMin();if(m<=0)return 'closing now';return (m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+(m%60)+' min':''))+' left'}
function eqTopHTML(L){const t=todayKey(),xs=eqLive(t,L);eqTopSig=xs.map(x=>x.id).join(',');if(!xs.length)return '';
  let sk={};try{sk=socSk()||{}}catch(e){}
  return xs.map(x=>{const q=x.q,xp=Math.max(1,Math.min(4,Math.round(+q.xp||2))),meta=[q.min?'about '+q.min+' min':'',xp+' XP',q.soc?'Social: '+((sk[q.soc]||{}).n||q.soc):''].filter(Boolean).join(' · ');
    return `<section class="eqtop" role="alert" aria-label="Emergency quest"><div class="eqtop-hd"><b><i></i>EMERGENCY QUEST</b>${q.until?`<span data-eqleft="${esc(q.until)}">${esc(eqLeft(q.until))} · until ${esc(eqTime(q.until))}</span>`:''}</div>
      <h2>${esc(q.t||'Emergency quest')}</h2>${meta?`<p class="eqtop-meta">${esc(meta)}</p>`:''}${eqBody(x,L)}<div class="eqtop-act">${eqAct(x)}</div></section>`}).join('')}
function eqTopTick(){if(document.hidden||typeof view==='undefined'||view!=='today'||cur!==todayKey())return;const t=todayKey(),sig=eqLive(t,logOf(t)).map(x=>x.id).join(',');
  if(sig!==eqTopSig){render();return}
  document.querySelectorAll('[data-eqleft]').forEach(s=>{const u=s.dataset.eqleft;s.textContent=eqLeft(u)+' · until '+eqTime(u)})}
setInterval(eqTopTick,30000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(eqTopTick,300)});
