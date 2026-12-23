/* ===================== SMALL WINS (v60, Dec 23, 2026, his "Build") =====================
   Social is 36 small wins with strangers (mind/social.json bank items with win:'s'|'n', two per skill) and a system that keeps each skill.
   Stages, replayed from the logs (winSt): new, small (3 passes; the first one felt like nothing = straight on), notch (3 passes in 3 different
   places), strong, yours (used once unprompted: L.own), mastered (still works after 2 weeks and then 4 more), then back at least every 8 weeks.
   An older skill that is due rides along in today's win (carry, logged with it). A failed return drops one stage and comes back in 4 days as the
   small version; it never goes back to zero and costs no XP. Numbers: settings social.win; rules: data README, "Small wins and keeping skills". */
const WINDEF={from:'2026-12-23',perWeek:5,exam:2,after:3,need:3,places:3,gaps:[14,28,56],look:7,retry:4,easy:15,famPer:3,cap:10,first:[]};
var WINC=null;
function WIN(){return Object.assign({},WINDEF,SOC().win||{})}
function winOn(t){const o=socD();return !!(SOC().win&&o&&(o.bank||[]).some(b=>b.win)&&(t||todayKey())>=WIN().from)}
const winSkills=()=>{const SK=socSk();return Object.keys(SK).filter(k=>!SK[k].auto&&!SK[k].like)};
function winB(k,tier){return((socD()||{}).bank||[]).find(b=>b.win===tier&&b.sk===k&&!b.retired)||null}
function winPlN(p){const f=((socD()||{}).places||[]).find(x=>x[0]===p);return f?f[1]:p||''}
/* every use of every skill, in date order */
function winEvents(t){const o=socD(),B=socBankMap(),vd=new Set(o.void||[]),ch={},ev=[],lp=SOC().lvPass;for(const c of o.ch||[])ch[c.id]=c;
  for(const d of Object.keys(S.log||{}).sort()){if(d>t)continue;const L=S.log[d]||{},I=L.socI||{};
    for(const id in L.soc||{}){if(vd.has(id)||(I[id]||{}).cant)continue;const x=L.soc[id]||{},m=SOIDRE.exec(id),b=m?B[m[1]]:ch[id];if(!b||x.st!=='done')continue;
      const h=Array.isArray(x.hit)?x.hit:[],n=(b.pts||[]).length,ok=n?h.filter(Boolean).length/n>=lp:true;
      ev.push({d,sk:b.sk,k:'win',tier:b.win||'s',ok,act:x.act!=null?+x.act:50,pl:x.pl||'',at:x.at||''});
      if(x.carry&&x.carry.sk)ev.push({d,sk:x.carry.sk,k:'ride',ok:!!x.carry.ok,pl:x.pl||'',at:x.at||''})}
    for(const y of L.own||[])if(y&&y.sk)ev.push({d,sk:y.sk,k:'own',ok:true,pl:y.pl||'',at:y.at||''})}
  return ev}
function winSt(asOf){const t=asOf||todayKey();if(!asOf&&WINC)return WINC;const c=WIN(),R={};for(const k of winSkills())R[k]={sk:k,s:0,n:0,pl:[],own:0,st:'new',skip:false,r:0,due:null,fade:false,last:null,cnt:0,yAt:null,mAt:null};
  const mine=(x,d)=>{x.st='yours';x.yAt=d;x.r=0;x.due=add(d,c.gaps[0])},
   back=(x,d,ok)=>{if(!ok){x.r=Math.max(0,x.r-1);if(x.st==='mastered')x.st='yours';x.fade=true;x.due=add(d,c.retry);return}
     if(x.fade){x.fade=false;x.due=add(d,c.gaps[x.r]);return}
     if(x.st==='mastered'){x.due=add(d,c.gaps[2]);return}
     if(d<add(x.due,-c.look))return; /* an early use loses nothing, but the cold check still comes */
     x.r++;if(x.r>=2){x.st='mastered';x.mAt=d}x.due=add(d,c.gaps[Math.min(2,x.r)])};
  for(const e of winEvents(t)){const x=R[e.sk];if(!x)continue;x.cnt+=e.ok?1:0;x.last=e.d;
    if(x.st==='yours'||x.st==='mastered'){back(x,e.d,e.ok);continue}
    if(!e.ok)continue;
    if(e.k==='own'){x.own++;if(x.st==='strong'){mine(x,e.d);continue}}
    if(e.k==='win'&&e.tier==='s'){x.s++;if(x.s===1&&e.act<=c.easy)x.skip=true}
    else if(e.k!=='ride'){x.n++;const p=e.pl||(e.k==='own'?'own':'');if(p&&!x.pl.includes(p))x.pl.push(p)}
    x.st=x.n>=c.need&&x.pl.length>=c.places?'strong':x.n||x.skip||x.s>=c.need?'notch':'small';
    if(x.st==='strong'&&x.own)mine(x,e.d)}
  for(const k in R){const x=R[k];x.over=!!x.due&&t>add(x.due,c.look);x.fading=x.fade||x.over;x.isDue=!!x.due&&t>=add(x.due,-c.look);x.left=x.due?pDays(t,x.due):null}
  if(!asOf)WINC=R;return R}
function winCounts(R){R=R||winSt();const o={learn:0,yours:0,mast:0,fade:0,fresh:0};for(const k in R){const x=R[k];if(x.fading)o.fade++;else if(x.st==='mastered')o.mast++;else if(x.st==='yours')o.yours++;else if(x.st==='new')o.fresh++;else o.learn++}return o}
/* days a skill's rating holds before it fades: until its next due date */
function winHold(id,h){if(!winOn())return h;const x=winSt()[id],g=WIN().gaps;if(!x||!(x.st==='yours'||x.st==='mastered'))return h;return Math.max(h,x.st==='mastered'?g[2]:g[x.r]||h)}
function winFam(t){return((socD()||{}).fams||[]).find(f=>f.from<=t&&f.to>=t)||null}
/* this week's number: 5; 2 with a paper in the week; 3 once every skill is yours */
function winQuota(t){const c=WIN(),ws=monday(t);for(let j=0;j<7;j++)if(socExam(add(ws,j))==='paper')return c.exam;const R=winSt();return Object.values(R).every(x=>x.st==='yours'||x.st==='mastered')?c.after:c.perWeek}
function winWeek(t){const ws=monday(t);return socChAll().filter(z=>z.win&&z.d>=ws&&z.d<add(ws,7))}
function winGate(t,noOpen,xs){xs=xs||[];const ex=socExam(t);if(ex==='paper')return{ok:false,why:'paper'};if(ex==='eve')return{ok:false,why:'busy'};
  const all=socChAll(),{ix}=socIdx();if(!noOpen&&all.some(z=>z.d<t&&!z.hold&&socOut(z,t,ix)==='open'))return{ok:false,why:'open'};
  const ws=monday(t),Q=winQuota(t),n=all.filter(z=>z.d>=ws&&z.d<t&&!winGone(z,t,ix)).length+xs.filter(d=>d>=ws&&d<t).length;if(n>=Q)return{ok:false,why:'quota',Q};
  return{ok:true,why:'due',cap:WIN().cap,Q}}
/* set aside, or a request still waiting: doesn't use up one of the week's wins */
function winGone(z,t,ix){const r=(pst().socSch||{})[z.d];return socOut(z,t,ix)==='none'||!!(r&&r.held)}
/* skills that are due, most overdue first */
function winDue(R,t){return Object.values(R||winSt()).filter(x=>x.due&&t>=add(x.due,-WIN().look)).sort((a,b)=>(b.fade-a.fade)||(a.due<b.due?-1:1))}
function winPick(t){const G=winGate(t);if(!G.ok)return{none:G.why};const c=WIN(),R=winSt(),M=socMode(t).mode,SK=socSk(),{ix}=socIdx(),all=socChAll().filter(z=>z.d<t),F=winFam(t),wk=winWeek(t).filter(z=>z.d<t),
    last=all.filter(z=>z.win).sort((a,b)=>a.d<b.d?-1:1).pop(),fit=b=>b&&(!b.mode||b.mode==='any'||b.mode===M),lastOf=id=>all.filter(z=>z.bid===id).map(z=>z.d).sort().pop(),gapOk=b=>{const l=lastOf(b.id);return !l||pDays(l,t)>=(+b.gap||1)};
  const lastDone=[...winEvents(t)].map(e=>e.d).pop(),rest=!!lastDone&&pDays(lastDone,t)>10,C=[];
  for(const k in R){const x=R[k];let tier=null,why='';
    if(x.st==='new'||x.st==='small'){tier='s';why='learn'}else if(x.st==='notch'){tier=rest?'s':'n';why='learn'}
    else if(x.due&&t>=add(x.due,-c.look)){tier=x.fade?'s':'n';why='back'}else continue;
    let b=winB(k,tier);if(tier==='n'&&!fit(b)&&why==='back')b=winB(k,'s');if(!fit(b)||!gapOk(b))continue;
    const inF=!!F&&F.sk.includes(k),famN=wk.filter(z=>F&&F.sk.includes(z.sk)).length,fi=(c.first||[]).indexOf(k);
    let p=0;if(why==='learn'){p=10+(x.s+x.n)*.6;if(F)p+=inF?(famN<c.famPer?6:-1):0;else if(fi>=0&&x.st==='new')p+=8-fi}
    else p=x.fade?9:4+Math.min(5,Math.max(0,pDays(x.due,t))/3);
    if(last&&last.sk===k)p-=8;if(b.out&&M==='home')p-=.8;C.push({k,b,p,tier,why})}
  C.sort((a,z)=>z.p-a.p);const opt=[];for(const x of C)if(opt.length<3)opt.push(x);
  if(opt.length===3&&opt.every(x=>x.b.out)){const on=C.find(x=>!x.b.out);if(on)opt[2]=on}
  if(!opt.length)return{none:'winrest',mode:M};
  const D=winDue(R,t),ride=k=>{const y=D.find(x=>x.sk!==k&&(R[k].st!=='yours'||x.sk!==k));return y?y.sk:null};
  return{opt:opt.map(x=>({id:x.b.id,v:0,sk:x.k,ride:ride(x.k)})),p:0,seen:0,E:.7,D:+opt[0].b.diff||30,why:opt[0].why==='back'?'it’s due back':F&&F.sk.includes(opt[0].k)?'it’s in this block’s family, '+F.n:'it’s the next step for this skill',mode:M,at:new Date().toISOString()}}
/* the skill riding along with a challenge */
function winRide(c){if(!c||!c.win)return null;const r=(pst().socSch||{})[c.d],op=r&&r.opt&&r.opt.find(x=>x.id===c.bid);const k=op&&op.ride;if(!k)return null;const z=((socD()||{}).skills||[]).find(s=>s.id===k);return z?{sk:k,n:z.n,t:z.ride||''}:null}
/* the request is sent and she hasn't accepted yet: the card waits on its own line and today gets another win */
function winWaits(){const H=pst().winHold||{},{ix}=socIdx(),B=socBankMap();return Object.keys(H).filter(id=>!ix[id]&&pDays(H[id].at,todayKey())<=21).map(id=>{const m=SOIDRE.exec(id);return m&&B[m[1]]?socInst(B[m[1]],m[2],0):null}).filter(Boolean)}

/* ---- the card ---- */
const winStep=(x,b)=>b.win==='s'?`Small win ${Math.min(WIN().need,x.s+1)} of ${WIN().need}`:x.st==='yours'||x.st==='mastered'?'Coming back':`Notch up ${Math.min(WIN().need,x.n+1)} of ${WIN().need}`;
function winBody(c,t){const x=winSt()[c.sk]||{},K=c.card||{},rd=winRide(c),n=(x.s||0)+(x.n||0),mine=n>=2,seen=x.pl||[];
  let h=`<p class="w-who"><b>Who</b>${esc(K.who||'')}</p>${K.where?`<p class="w-who"><b>Where</b>${esc(K.where)}</p>`:''}`;
  h+=`<ol class="w-st">${(K.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`;
  if((K.opts||[]).length)h+=`<div class="w-say"><b>What’s true, and what to send</b>${K.opts.map(o=>`<div><small>${esc(o[0])}</small><p>${esc(o[1])}</p>${/^(Send nothing)/.test(o[1])?'':`<button class="x-link" data-wincopy="${esc(o[1])}">Copy</button>`}</div>`).join('')}</div>`;
  h+=`<p class="x-soft w-nt">${n===0?'Use these words the first time.':n===1?'You’ve done one like this. Change half of the words this time.':'Your own words this time. The lines are only here if you get stuck.'}${c.win==='n'&&seen.length&&!(x.st==='yours'||x.st==='mastered')?` New place, please. Done so far: ${esc(seen.map(winPlN).join(', '))}.`:''}</p>`;
  if(rd)h+=`<p class="w-ride"><b>With ${esc(rd.n)}</b>${esc(rd.t.charAt(0).toUpperCase()+rd.t.slice(1))}. It’s due, and it rides along here.</p>`;
  if((K.ifs||[]).length)h+=x13Fold('w-if-'+c.bid,'If it goes badly',K.ifs.map(i=>`<p><b>${esc(i[0])}:</b> ${esc(i[1])}</p>`).join(''));
  return h}
function winForm(c,t,o){const V=c,rd=winRide(c),P=((socD()||{}).places||[]),df=c.set==='voice'?'voice':c.set==='text'?(c.sk==='interest'?'insta':'text'):c.set==='travel'?'ride':c.set==='campus'?'campus':'shop',sts=[['done','I did it'],['skip','Skipped'],['none','No chance']];
  return `<div class="x-form" data-socur="${esc(c.id)}"><h4>How did it go?</h4><div class="x-chips">${sts.map(s=>`<button class="x-chip" data-sost="${s[0]}" aria-pressed="false">${s[1]}</button>`).join('')}</div>
   <div data-sodn hidden><h4>Which of these happened?</h4>${(V.pts||[]).map((p,j)=>`<label class="x-check"><input type="checkbox" data-sohit="${j}"><span>${esc(p)}</span></label>`).join('')}
    ${rd?`<h4>${esc(rd.n)}, riding along</h4><div class="x-chips">${[['1','It worked'],['0','Not this time']].map(x=>`<button class="x-chip" data-winride="${x[0]}" aria-pressed="false">${x[1]}</button>`).join('')}</div>`:''}
    <h4>Where?</h4><div class="x-chips">${P.map(p=>`<button class="x-chip" data-winpl="${p[0]}" aria-pressed="${p[0]===df}">${esc(p[1])}</button>`).join('')}</div>
    <h4>How did it feel?</h4><input type="range" min="0" max="100" step="5" value="30" id="so-act" aria-label="How uncomfortable it felt"><div class="x-ends"><span>Easy</span><span>Dread</span></div>
    <h4><label for="so-les">One line on what they said</label></h4><input type="text" id="so-les" maxlength="200" placeholder="What did they say back?"></div>
   <p class="x-soft" data-sonc hidden>No chance means it never came up. It doesn’t count either way.</p>
   <div class="x-btns"><button class="x-btn" data-sosave="${esc(c.id)}" disabled>Save</button>${o||''}</div></div>`}
function winCard(c,N,t,ed){const SK=socSk(),x=winSt()[c.sk]||{},open=socOpen===c.id,late=pDays(c.d,t),r=(pst().socSch||{})[c.d]||{},n=(r.opt||[]).length,swap=n>1&&late===0?`<button class="x-btn q" data-soswap="${esc(c.id)}" aria-label="Swap for another win, now ${(+r.p||0)+1} of ${n}">Swap, ${(+r.p||0)+1} of ${n}</button>`:'';
  let h=`<article class="x-card w-card" id="msoa"><div class="m"><span>${esc(winStep(x,c))}, ${Math.round(c.min)} min</span><span>${esc((SK[c.sk]||{}).n||'')}</span></div><h3>${esc(c.t)}</h3>${winBody(c,t)}`;
  if(late>0){const dl=socDue(c.d,SOC());h+=`<p class="x-soft"><b>From ${esc(fmtDM(c.d))}:</b> ${dl===t?'last day to log it.':'log it by '+esc(fmtDM(dl))+'.'}</p>`}
  if(ed)h+=open?winForm(c,t,swap):`<div class="x-btns${c.hold&&swap?' w3':''}"><button class="x-btn" data-soopen="${esc(c.id)}">I did it</button>${c.hold?`<button class="x-btn q" data-winhold="${esc(c.id)}">Request sent</button>`:''}${swap}</div>`;
  return h+winFoot(t,ed,c)+'</article>'}
function winFoot(t,ed,c){return (ed?`<div class="x-links">${c?`<button class="x-link" data-sowhy="${esc(c.id)}">Why this one</button>`:''}<button class="x-link" data-soplace>Where: ${esc(socModeN(socMode(t).mode).toLowerCase())}</button><button class="x-link" data-winown>Did one on my own</button></div>`:'')+socWeekRow(t)+socDoneToday()}
function winIdle(N,t,ed){const r=N.pick||{},R=winSt(),st=Object.values(R).filter(x=>x.st==='strong'),W=socWeekN(t);
  const txt=N.paper?'Paper day. No win today, and nothing counts as skipped.':r.none==='quota'?`That’s this week’s ${winQuota(t)}. A new week starts on Monday.`:r.none==='busy'?'Paper tomorrow, so no win today.':r.none==='winrest'?'Nothing fits where you are today. Change “Where” if that’s wrong.':socDoneToday()?'Today’s win is in.':'Nothing today.';
  return `<article class="x-card" id="msoa"><h3>${N.paper?'Paper day':r.none==='quota'||(W&&W.dn>=W.Q)?'Week done':'Nothing due'}</h3><p>${txt}</p>${st.length?`<p class="x-soft">Strong and waiting for you to use ${st.length===1?'it':'them'} on your own: <b>${esc(st.map(x=>socSk()[x.sk].n).join(', '))}</b>.</p>`:''}${winFoot(t,ed)}</article>`}
function winWaitHTML(t,ed){return winWaits().map(c=>{const o=socOpen===c.id;return `<article class="x-card w-wait"><div class="m"><span>Waiting on a request</span><span>since ${esc(fmtDM(c.d))}</span></div>${o?`<h3>${esc(c.t)}</h3>${winBody(c,t)}${winForm(c,t,`<button class="x-btn q" data-winunhold="${esc(c.id)}">Drop it</button>`)}`:`<p>When she accepts, send your one message. If she never does, leave it.</p><div class="x-btns"><button class="x-btn q" data-soopen="${esc(c.id)}">She accepted</button></div>`}</article>`}).join('')}
function winHTML(){const t=todayKey(),N=socNow(),ed=editable(t),c=N.cur;if(c&&!c.win)return'';return(c?winCard(c,N,t,ed):winIdle(N,t,ed))+winWaitHTML(t,ed)}

/* ---- the skills: four counts, then one row each ---- */
const winLab=x=>x.fading?'Fading':{new:'Not started',small:'Learning',notch:'Learning',strong:'Use it on your own',yours:'Yours',mastered:'Mastered'}[x.st];
function winDots(x){const c=WIN(),d=(n,m,k)=>Array.from({length:m},(_,i)=>`<i class="${i<n?'f ':''}${k}"></i>`).join('');const y=x.st==='yours'||x.st==='mastered';
  return `<span class="w-dots" aria-hidden="true">${d(y||x.skip?c.need:Math.min(c.need,x.s),c.need,'s')}${d(y?c.need:Math.min(c.need,x.n),c.need,'n')}${d(y?1:0,1,'o')}${d(x.st==='mastered'?2:y?x.r:0,2,'m')}</span>`}
function winCountsHTML(o){return `<div class="w-cnt">${[['learn','Learning'],['yours','Yours'],['mast','Mastered'],['fade','Fading']].map(x=>`<div class="${x[0]}${o[x[0]]?'':' z'}"><b>${o[x[0]]}</b>${x[1]}</div>`).join('')}</div>`}
function winSkillsHTML(){const R=winSt(),SK=socSk(),t=todayKey(),F=winFam(t),fs=(socD()||{}).fams||[],tot=Object.values(R).reduce((a,x)=>a+x.cnt,0);
  return `<section class="x-sec" id="mwin"><h2 class="x-h">Your 18 skills <span>${tot} win${tot===1?'':'s'}</span></h2>${winCountsHTML(winCounts(R))}
   ${fs.map(f=>`<h3 class="w-fam${F&&F.id===f.id?' on':''}">${esc(f.n)}<span>${F&&F.id===f.id?'now, until '+esc(fmtDM(f.to)):f.to<t?'':'from '+esc(fmtDM(f.from))}</span></h3><div class="w-rows">${f.sk.filter(k=>R[k]).map(k=>{const x=R[k];return `<button class="w-row${x.fading?' fade':''}" data-winsk="${k}"><span class="tx">${esc(SK[k].n)}<small>${esc(winLab(x))}${x.due&&!x.fading?', back '+(x.left<=0?'now':pWhen(x.left)):''}</small></span>${winDots(x)}</button>`}).join('')}</div>`).join('')}
   <p class="x-soft x-under">Dots: 3 small wins, 3 a notch up, once on your own, then 2 cold returns.</p></section>`}
function winSkSheet(k){const x=winSt()[k],z=((socD()||{}).skills||[]).find(s=>s.id===k)||{},t=todayKey(),y=x.st==='yours'||x.st==='mastered',c=WIN();
  const now={new:'Start with the small win. If it feels like nothing, you go straight to the notch up.',small:`${x.s} of ${c.need} small wins done.`,notch:`Small wins done. ${x.n} of ${c.need} notch-ups, in ${x.pl.length} of ${c.places} places.`,strong:'You’ve done it in 3 places. Now use it once with nobody telling you to, then tap “Did it on my own”.',yours:x.fading?'It’s fading. An easier version comes back within days.':`Yours since ${fmtDM(x.yAt||t)}. It comes back ${x.left<=0?'now':pWhen(x.left)} to prove it still works cold.`,mastered:x.fading?'Its return is overdue. Use it once and it’s back.':`Mastered${x.mAt?' on '+fmtDM(x.mAt):''}. Next return ${x.left<=0?'now':pWhen(x.left)}, or use it on your own first.`}[x.st];
  const card=(b,l)=>b?x13Fold('w-c-'+b.id,l+': '+esc(b.t),`<p><b>Who:</b> ${esc((b.card||{}).who||'')}</p><ol>${((b.card||{}).steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`):'';
  return `<div class="dsk"><p class="dskd">${esc(now)}</p><p class="dskd"><b>Its home:</b> ${esc(z.home||'')}</p>${editable(t)?`<div class="x-btns"><button class="x-btn" data-winownk="${k}">Did it on my own</button></div>`:''}${card(winB(k,'s'),'Small win')}${card(winB(k,'n'),'Notch up')}</div>`}
function winOwnSheet(){const SK=socSk(),R=winSt();return `<p class="shp">You used it with someone new, and no card told you to. Which one?</p><div class="shl">${winSkills().sort((a,b)=>(R[b].st==='strong')-(R[a].st==='strong')||(R[b].isDue-R[a].isDue)).map(k=>`<button class="shi" data-winownk="${k}"><span>${esc(SK[k].n)}</span><small>${esc(winLab(R[k]))}</small></button>`).join('')}</div>`}
function winSaveOwn(k){const before=winSt()[k].st;setLog(todayKey(),L=>{L.own=L.own||[];L.own.push({sk:k,at:new Date().toISOString()})},false);WINC=null;SOCC=null;MRC=null;const x=winSt()[k];socShClose();
  try{SFX.play(x.st!==before?'rank':'clear')}catch(e){}toast(x.st!==before&&x.st==='yours'?`<b>${esc(socSk()[k].n)}</b> is yours`:x.st!==before&&x.st==='mastered'?`<b>${esc(socSk()[k].n)}</b> is mastered`:`${esc(socSk()[k].n)}, used on your own. Logged.`);render()}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;
  if(b=q('[data-wincopy]')){try{navigator.clipboard.writeText(b.dataset.wincopy).then(()=>toast('Copied. Change what isn’t true.'),()=>toast('Couldn’t copy'))}catch(x){toast('Couldn’t copy')}return}
  if(b=q('[data-winpl]')||q('[data-winride]')){b.parentNode.querySelectorAll('button').forEach(z=>z.setAttribute('aria-pressed',z===b?'true':'false'));SFX.play('hit');return}
  if(b=q('[data-winown]')){socSheet('Did one on my own','One tap',winOwnSheet());SFX.play('hit');return}
  if(b=q('[data-winownk]')){winSaveOwn(b.dataset.winownk);return}
  if(b=q('[data-winsk]')){const k=b.dataset.winsk;socSheet(socSk()[k].n,winLab(winSt()[k]),winSkSheet(k));SFX.play('hit');return}
  if(b=q('[data-winhold]')){const id=b.dataset.winhold,ps=pst(),t=todayKey(),d=(SOIDRE.exec(id)||[])[2];ps.winHold=ps.winHold||{};ps.winHold[id]={at:t};for(const k in ps.winHold)if(pDays(ps.winHold[k].at,t)>30)delete ps.winHold[k];
    if(ps.socSch&&ps.socSch[d]){const R0=ps.socSch[d],o=(R0.opt||[]).filter(x=>x.id!=='win-interest-s');if(o.length){R0.opt=o;R0.p=0;R0.seen=0}else ps.socSch[d]={none:'winrest'}}
    put('panels/state',ps);SOCC=null;WINC=null;SFX.play('sys');toast('Waiting for her to accept. Here’s another win for today.');render();return}
  if(b=q('[data-winunhold]')){const ps=pst();if(ps.winHold)delete ps.winHold[b.dataset.winunhold];put('panels/state',ps);SFX.play('hit');render();return}});
function socWhySheet(id){const c=socChAll().find(z=>z.id===id);if(!c||!c.win)return socWhySheet0(id);const r=(pst().socSch||{})[c.d]||{},x=winSt()[c.sk],op=(r.opt||[]).findIndex(o=>o.id===c.bid),f=((socD()||{}).fams||[]).find(z=>z.sk.includes(c.sk));
  return `<p class="shp">${op===0&&r.why?'Picked because '+esc(r.why)+'.':'One of today’s three options.'} It’s ${esc(winStep(x,c).toLowerCase())} for ${esc(socSk()[c.sk].n)}${f?', in '+esc(f.n):''}.</p>${(c.card||{}).counts?`<p class="shp"><b>It counts when:</b> ${esc(c.card.counts)}</p>`:'<p class="shp">Two of the three ticks make it count.</p>'}${c.why?`<p class="sow">${esc(c.why)}</p>`:''}`}
