/* ===================== RECOMMENDED SIDE QUESTS: SCOUTED CONTESTS (v41, Dec 20, 2026, his "Build") =====================
   The Sunday "scout" run writes scout/opps.json {found, seen, blackout}. Quests tab: "Scouted this week" at the top on Sundays
   (and whenever a Maybe is within 7 days of its deadline), with a dot on the Quests tab until he decides; "Your contests"
   (accepted ones, tracked as side quests); "Open contests" lower down the rest of the week. His decisions and what he fills in:
   scout/mine.json {id: {st in|maybe|no, why, reg true|'later', team, with, track, hours, at, took {round index: date}, res, fin}}.
   Main gets only dated cards: register (the day before and the day of the deadline, if not registered) and each round day.
   XP in log/<date>.json `sco` {"id|reg": 2, "id|r<i>": 3, or 4 for the last offline round}, counted toward Mind.
   Never emergency quests: the forecast run ignores scout/. Rules in the data README, "Scouted contests and hackathons". */
const SCO_UI={form:new Set(),no:new Set()};
function scoAll(){return ((S.sco||{}).found||[]).filter(o=>o&&o.id&&o.name)}
function scoMine(){S.scm=S.scm&&typeof S.scm==='object'?S.scm:{};return S.scm}
function scoSave(){put('scout/mine',scoMine())}
function scoDays(a,b){return Math.round((parse(b)-parse(a))/864e5)}
function scoUrl(u){return /^https:\/\/[^\s"'<>]+$/.test(String(u||''))?u:''}
function scoBlack(d){return ((S.sco||{}).blackout||[]).find(b=>b&&b.from&&d>=b.from&&d<=(b.to||b.from))}
function scoFinal(o,i){const R=o.rounds||[];let last=-1;R.forEach((r,j)=>{if(r.kind==='offline')last=j});return i===last}
/* which cards need a decision now: new this week (Sunday's run) or a Maybe within 7 days of its deadline */
function scoPending(){const t=todayKey(),M=scoMine();return scoAll().filter(o=>{const m=M[o.id];if(o.deadline&&o.deadline<t)return false;
  if(!m)return !o.added||scoDays(o.added,t)<=6;if(m.st==='maybe')return o.deadline&&scoDays(t,o.deadline)<=7&&!m.asked7;return false})}
function scoOpen(){const t=todayKey(),M=scoMine(),P=new Set(scoPending().map(o=>o.id));return scoAll().filter(o=>!P.has(o.id)&&(!o.deadline||o.deadline>=t)&&(!M[o.id]||M[o.id].st==='maybe'))}
function scoIn(){const M=scoMine();return scoAll().filter(o=>M[o.id]&&M[o.id].st==='in'&&!M[o.id].fin)}
function scoLine(o){const t=todayKey(),R=(o.rounds||[]).map((r,i)=>{const bl=r.date&&scoBlack(r.date);return `<span class="scr k-${r.kind==='offline'?'off':'on'}${bl?' clash':''}${r.date&&r.date<t?' past':''}" title="${bl?esc('Clashes with '+(bl.why||'your blocked dates')):''}"><i></i>${esc(r.kind==='offline'?'Offline':'Online')}${r.date?' · '+esc(fmtDM(r.date)):''}${bl?' · clash':''}</span>`}).join('');
  return R?`<div class="scrounds">${R}</div>`:''}
function scoDue(o){if(!o.deadline)return '';const t=todayKey(),n=scoDays(t,o.deadline);return `<span class="scdue${n<=3?' hot':''}">${n<0?'Registration closed':n===0?'Registration closes today':n===1?'Registration closes tomorrow':'Registration closes in '+n+' days'} · ${esc(fmtDM(o.deadline))}</span>`}
function scoCard(o,mode){const M=scoMine(),m=M[o.id]||{},u=scoUrl(o.url);
  let h=`<article class="scc" data-scid="${esc(o.id)}"><div class="sch"><b>${esc(o.name)}</b><small>${esc(o.organiser||'')}</small></div>`;
  if(o.why)h+=`<p class="scwhy">${esc(o.why)}</p>`;
  h+=`<div class="scf">${o.incentive?`<span><small>Prize</small>${esc(o.incentive)}</span>`:''}${o.travel?`<span><small>Travel</small>${esc(o.travel)}</span>`:''}</div>`+scoLine(o)+scoDue(o);
  if(mode==='decide'){if(SCO_UI.form.has(o.id))h+=scoForm(o);
    else h+=`<div class="scact">${u?`<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open the page</a>`:''}<button class="btn" data-sco="in|${esc(o.id)}">I'm in</button><button class="btn ghost" data-sco="maybe|${esc(o.id)}">Maybe</button><button class="btn ghost" data-sco="no|${esc(o.id)}">Not for me</button></div>`+(SCO_UI.no.has(o.id)?scoNoHTML(o):'')}
  return h+'</article>'}
function scoNoHTML(o){return `<div class="scno"><small>Why not? It helps the next picks.</small>${[['dates','Dates don’t work'],['field','Not my field'],['far','Too far'],['other','Other']].map(([k,l])=>`<button class="chip" data-sco="why|${esc(o.id)}|${k}">${l}</button>`).join('')}</div>`}
function scoForm(o){const m=scoMine()[o.id]||{};return `<div class="scform"><label><span>Registered?</span><select data-scf="reg"><option value="later" ${m.reg!==true?'selected':''}>Not yet, I’ll register by the deadline</option><option value="yes" ${m.reg===true?'selected':''}>Yes, registered</option></select></label>
  <label><span>Team</span><select data-scf="team"><option value="solo" ${m.team!=='team'?'selected':''}>Solo</option><option value="team" ${m.team==='team'?'selected':''}>With others</option></select></label>
  <label><span>Teammates (optional)</span><input type="text" data-scf="with" value="${esc(m.with||'')}" placeholder="New people only; names are optional"></label>
  <label><span>Track or problem</span><input type="text" data-scf="track" value="${esc(m.track||'')}" placeholder="What you’ll build or solve"></label>
  <label><span>Prep hours a week</span><input type="number" inputmode="numeric" min="1" max="20" data-scf="hours" value="${esc(m.hours||4)}"></label>
  <div class="scact"><button class="btn" data-sco="save|${esc(o.id)}">Add to my quests</button><button class="btn ghost" data-sco="cancel|${esc(o.id)}">Cancel</button></div></div>`}
/* an accepted contest as a side quest: register, each round, result */
function scoQuest(o){const m=scoMine()[o.id]||{},t=todayKey(),u=scoUrl(o.url),took=m.took||{};
  let h=`<article class="scc scq" data-scid="${esc(o.id)}"><div class="sch"><b>${esc(o.name)}</b><small>${esc(o.organiser||'')}${m.track?' · '+esc(m.track):''}</small></div><ol class="scsteps">`;
  h+=`<li class="${m.reg===true?'done':''}"><span>Register${o.deadline?' by '+esc(fmtDM(o.deadline)):''}</span>${m.reg===true?'<em>Done</em>':`<button class="chip" data-sco="reg|${esc(o.id)}">I registered</button>`}</li>`;
  (o.rounds||[]).forEach((r,i)=>{const dn=!!took[i],can=r.date&&r.date<=t;h+=`<li class="${dn?'done':''}"><span>${esc(r.kind==='offline'?'Offline':'Online')} round${r.date?' · '+esc(fmtDM(r.date)):''}${scoFinal(o,i)?' · final':''}</span>${dn?'<em>Done</em>':can&&m.reg===true?`<button class="chip" data-sco="took|${esc(o.id)}|${i}">I took part</button>`:''}</li>`});
  h+=`</ol>${m.hours?`<p class="scmu">Prep: about ${esc(m.hours)} h a week.</p>`:''}<div class="scact">${u?`<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open the page</a>`:''}<button class="btn ghost" data-sco="fin|${esc(o.id)}">Finished or dropped</button></div></article>`;return h}
function scoutHTML(){if(!S.sco||!scoAll().length)return '';const P=scoPending(),I=scoIn(),O=scoOpen(),sun=parse(todayKey()).getDay()===0;let h='';
  if(P.length&&(sun||P.some(o=>(scoMine()[o.id]||{}).st==='maybe')))h+=`<section class="scout top"><h2>Scouted this week</h2><p class="scmu">Recommended side quests from Sunday’s search. Decide on each; nothing is added until you say I’m in.</p>${P.map(o=>scoCard(o,'decide')).join('')}</section>`;
  if(I.length)h+=`<section class="scout"><h2>Your contests</h2>${I.map(scoQuest).join('')}</section>`;
  return h}
function scoutLowHTML(){if(!S.sco)return '';const sun=parse(todayKey()).getDay()===0,P=sun?[]:scoPending().filter(o=>(scoMine()[o.id]||{}).st!=='maybe'),O=scoOpen().concat(P);
  return O.length?`<section class="scout low"><h2>Open contests</h2>${O.map(o=>scoCard(o,'decide')).join('')}</section>`:''}
function scoDot(){const tq=$('#t-quests');if(tq)tq.classList.toggle('scdot',scoPending().some(o=>parse(todayKey()).getDay()===0||(scoMine()[o.id]||{}).st==='maybe'))}
function scoXP(L){let x=0;for(const v of Object.values((L&&L.sco)||{}))x+=Math.max(0,Math.min(4,+v||0));return x}
function scoLog(key,xp){setLog(todayKey(),L=>{L.sco=L.sco||{};L.sco[key]=xp},false)}
/* Main's queue: registration deadline (day before and day of, if not registered) and each round day */
function scoItems(t){const out=[];for(const o of scoIn()){const m=scoMine()[o.id]||{};
    if(m.reg!==true&&o.deadline&&(o.deadline===t||o.deadline===add(t,1)))out.push({id:'c-'+o.id+'-reg',kind:'sco',track:'quest',o,act:'reg',slot:'day',pr:1,min:10,title:'Register for '+o.name,sub:o.deadline===t?'Registration closes today':'Registration closes tomorrow',done:false});
    (o.rounds||[]).forEach((r,i)=>{if(r.date===t&&m.reg===true)out.push({id:'c-'+o.id+'-r'+i,kind:'sco',track:'quest',o,act:'took',ri:i,slot:'day',pr:1,min:60,title:o.name+': '+(r.kind==='offline'?'offline':'online')+' round today',sub:scoFinal(o,i)?'The final':'',done:!!(m.took||{})[i]})})}
  return out}
function scoQAct(x){const u=scoUrl(x.o.url);return (x.act==='reg'?`<button class="qnb" data-sco="reg|${esc(x.o.id)}">I registered · 2 XP</button>`:`<button class="qnb" data-sco="took|${esc(x.o.id)}|${x.ri}">I took part · ${scoFinal(x.o,x.ri)?4:3} XP</button>`)+(u?`<a class="qnb ghost" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Open the page</a>`:'')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sco]');if(!b||b.disabled)return;const[act,id,arg]=b.dataset.sco.split('|'),M=scoMine(),o=scoAll().find(z=>z.id===id);if(!o)return;const m=M[id]||(M[id]={});
  if(act==='in'){SCO_UI.form.add(id);SCO_UI.no.delete(id);if(!m.st)delete M[id];render();return}
  if(act==='cancel'){SCO_UI.form.delete(id);if(!m.st)delete M[id];render();return}
  if(act==='maybe'){m.st='maybe';m.at=new Date().toISOString();if(o.deadline&&scoDays(todayKey(),o.deadline)<=7)m.asked7=true;SCO_UI.form.delete(id);scoSave();render();return}
  if(act==='no'){SCO_UI.no.add(id);if(!m.st)delete M[id];render();return}
  if(act==='why'){m.st='no';m.why=arg;m.at=new Date().toISOString();SCO_UI.no.delete(id);SCO_UI.form.delete(id);scoSave();render();return}
  if(act==='save'){const card=b.closest('.scc'),v=k=>{const el=card.querySelector(`[data-scf="${k}"]`);return el?el.value:''};
    m.st='in';m.reg=v('reg')==='yes'?true:'later';m.team=v('team');m.with=v('with').trim();m.track=v('track').trim();m.hours=Math.max(1,Math.min(20,Math.round(+v('hours')||4)));m.at=new Date().toISOString();SCO_UI.form.delete(id);
    if(m.reg===true)scoLog(id+'|reg',2);scoSave();try{SFX.play('base')}catch(x){}render();return}
  if(act==='reg'){if(m.reg===true)return;m.reg=true;scoSave();scoLog(id+'|reg',2);try{SFX.play('base')}catch(x){}render();return}
  if(act==='took'){const i=+arg;m.took=m.took||{};if(m.took[i])return;m.took[i]=todayKey();scoSave();scoLog(id+'|r'+i,scoFinal(o,i)?4:3);try{SFX.play('base')}catch(x){}render();return}
  if(act==='fin'){m.fin=todayKey();scoSave();render();return}});
window.scoDebug=()=>({pending:scoPending().map(o=>o.id),open:scoOpen().map(o=>o.id),mine:scoIn().map(o=>o.id),main:scoItems(todayKey()).map(x=>x.id)});

/* ===================== QUEST ALERTS (v42, Dec 20, 2026, his "Build"): Web Push on his phone =====================
   The phone subscribes once (gear → Quest alerts); the subscription goes to meta/push.json in the private data repo.
   Each night the forecast run encrypts that day's emergency quests for this phone only (scripts/push_build.mjs in the data
   repo) and puts them on the app repo's `push` branch; a GitHub Actions job ("Quest alerts", every 10 minutes from about
   6:30 AM to 11:30 PM IST) sends each one at its drop time. Never on the diary tablet. */
const PUSH_VAPID='BNIZWbbDVLexbLU6Q8aQtJipDciwXR6KcGiUJxZhG3lDnn9Hyr0lhCk6gGTpwAqDJ8gCZpx3SA6C2VWSdS0QKYg';
let pushState=null;
function pushOK(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window}
async function pushCheck(){if(!pushOK()){pushState='unsupported';return}try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();const mine=((S.push||{}).subs||[]).some(x=>x.dev===diaDev());
  pushState=Notification.permission==='denied'?'blocked':s&&mine?'on':'off'}catch(e){pushState='off'}}
function pushBox(){if(diaMode())return '';if(pushState==null){pushCheck().then(()=>{if(view==='sunday')render()})}
  const st=pushState,txt={on:'On. Emergency quests reach this phone at their drop time.',off:'Off. Turn it on to get each emergency quest at its drop time.',blocked:'Blocked. Allow notifications for Base+ in Chrome’s site settings, then come back.',unsupported:'This browser can’t show alerts. Install Base+ from Chrome.'}[st]||'Checking…';
  return `<div class="box"><h2>Quest alerts</h2><p class="fb" style="margin-top:0">${esc(txt)}</p><p class="fb">Only emergency quests, only on this phone. The text is encrypted for this phone, and the lock screen shows just the quest title.</p>
  <div class="row">${st==='on'?'<button class="btn ghost" id="push-off">Turn off on this phone</button>':st==='off'?'<button class="btn" id="push-on">Turn on alerts on this phone</button>':''}</div></div>`}
function pushKey(){const s=PUSH_VAPID.replace(/-/g,'+').replace(/_/g,'/'),b=atob(s+'='.repeat((4-s.length%4)%4));return Uint8Array.from(b,c=>c.charCodeAt(0))}
async function pushOn(){if(!G.token){await ask({title:'Connect first',text:'Connect this phone to your data repo (Sync) first, so the night run can find it.',no:null});return}
  try{const p=await Notification.requestPermission();if(p!=='granted'){pushState=p==='denied'?'blocked':'off';render();return}
    const r=await navigator.serviceWorker.ready;let s=await r.pushManager.getSubscription();if(!s)s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pushKey()});
    const j=s.toJSON(),P=S.push&&Array.isArray(S.push.subs)?S.push:{subs:[]};P.subs=P.subs.filter(x=>x.dev!==diaDev());P.subs.push({dev:diaDev(),endpoint:j.endpoint,keys:j.keys,at:new Date().toISOString()});S.push=P;put('meta/push',P);pushState='on';
    try{r.showNotification('Quest alerts are on',{body:'Emergency quests will reach this phone at their drop time.',icon:'icon-192.png',badge:'icon-192.png',tag:'push-on'})}catch(e){}}
  catch(e){await ask({title:'Couldn’t turn alerts on',text:'Open Base+ from its home-screen icon and try again.',no:null})}render()}
async function pushOff(){try{const r=await navigator.serviceWorker.ready,s=await r.pushManager.getSubscription();if(s)await s.unsubscribe()}catch(e){}
  const P=S.push&&Array.isArray(S.push.subs)?S.push:{subs:[]};P.subs=P.subs.filter(x=>x.dev!==diaDev());S.push=P;put('meta/push',P);pushState='off';render()}
document.addEventListener('click',e=>{if(e.target.closest('#push-on'))pushOn();else if(e.target.closest('#push-off'))pushOff()});
