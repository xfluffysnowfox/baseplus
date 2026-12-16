/* ===== V6 (Dec 15, 2026): Social skill map. Social Contribution rises only from real interactions he logs.
   v26 (Dec 15): 18 core skills; the six areas are weighted mixes of them, so one challenge raises every area its skill feeds.
   mind/social.json: skills[{id,n,d,auto}], areas[{id,n,mix{skill:weight}}], ch[{id,d,sk,set,diff,t,pts,exit,why,trait,q,cmp}], week, kind, focus, void[].
   An auto skill (Composure) gets no challenges of its own: every logged challenge moves it.
   v27 (Dec 16): where[{from,to?,mode}] and busy[dates] (set by the planner); each challenge has mode, min and alt[] versions
   ({mode,set,t,pts,exit,diff,min}, inheriting the rest); the card shows the version that fits today, Swap shows the next.
   Logs add v (the version done) and when (his if-then moment). Paper days get no challenge and nothing counts as skipped.
   Logs: L.soc[id]={pre,fear,st:'done'|'skip'|'none',hit:[bool],act,came:'y'|'p'|'n',les}; L.socI[id]={a}|{cant:true}. ===== */
var SOCC=null,socPick=null,socOpen=null,socArea=null;
const SODEF={scale:15,kmax:24,kb:.1,cw:.6,skipW:.5,late:2,hold:21,half:180,floor:.5,pHalf:21,pTarget:12,mShare:.8,cap:20,weight:2,
  gates:{D:[21,0],C:[41,21],B:[61,41],A:[81,61],S:[90,75]}};
const SOFEAR=['They’ll say no','Awkward silence','I’ll blank','They’ll judge me'];
function SOC(){const s=(cfg()||{}).social||{};return Object.assign({},SODEF,s,{gates:Object.assign({},SODEF.gates,s.gates||{})})}
function socD(){const o=S.msoc;return o&&Array.isArray(o.areas)&&o.areas.length?o:null}
function socMix(a){if(a.mix)return a.mix;const m={};for(const s of a.skills||[])m[s.id]=1;return m}
/* each skill: the areas it feeds, strongest first; a = its home area on the Dossier */
function socSk(){const o=socD(),m={};if(!o)return m;
  if(Array.isArray(o.skills)){const ws={};for(const a of o.areas)for(const[k,w]of Object.entries(socMix(a)))(ws[k]=ws[k]||[]).push([+w||0,a]);
    for(const s of o.skills){const L=(ws[s.id]||[]).slice().sort((x,y)=>y[0]-x[0]);m[s.id]={id:s.id,n:s.n,d:s.d||'',auto:!!s.auto,a:L[0]?L[0][1].id:'',an:L[0]?L[0][1].n:'',ar:L.map(x=>x[1].n)}}}
  else for(const a of o.areas)for(const s of a.skills||[])m[s.id]={id:s.id,n:s.n,a:a.id,an:a.n,ar:[a.n]};return m}
function socAuto(){const SK=socSk();return Object.keys(SK).find(k=>SK[k].auto)||null}
function socIdx(){const ix={},iv={};for(const k of Object.keys(S.log||{}).sort()){const L=S.log[k]||{};for(const id in L.soc||{})ix[id]={k,o:L.soc[id]};for(const id in L.socI||{})iv[id]=Object.assign({k},L.socI[id])}return{ix,iv}}
function socChAll(){const o=socD();if(!o)return[];const vd=new Set(o.void||[]),SK=socSk();return(o.ch||[]).filter(c=>c&&c.id&&c.d&&SK[c.sk]&&!SK[c.sk].auto&&!vd.has(c.id)).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
function socFade(R,idle,c){return idle<=c.hold?R:R*(c.floor+(1-c.floor)*Math.pow(.5,(idle-c.hold)/c.half))}
/* replays every logged challenge in date order: Elo per skill, fade from the last practice, skips cost half weight */
function socCalc(asOf){const t=asOf||todayKey();if(!asOf&&SOCC)return SOCC;const c=SOC(),SK=socSk(),{ix,iv}=socIdx(),ev=[],pend=[];
  for(const ch of socChAll()){const lg=ix[ch.id],I=iv[ch.id];
    if(I&&I.cant)continue;
    if(lg&&lg.k<=t){const o=lg.o||{},V=socVars(ch)[+o.v||0]||ch,dff=+V.diff||0;if(o.st==='done'){const h=Array.isArray(o.hit)?o.hit:[],n=(V.pts||[]).length;ev.push({d:lg.k,ch,dff,s:n?Math.min(1,h.filter(Boolean).length/n):1,w:1,done:true,o})}
      else if(o.st==='skip')ev.push({d:lg.k,ch,dff,s:0,w:c.skipW,o});else if(o.st!=='none')pend.push(ch);continue}
    const due=socDue(ch.d,c);if(due<t){if(socExam(ch.d)!=='paper')ev.push({d:due,ch,dff:+ch.diff||0,s:0,w:c.skipW,auto:true})}else pend.push(ch)}
  ev.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);
  /* Composure: going through with a challenge raises it, more when he expected it to hurt and when it felt easier than feared; a skip lowers it */
  const AU=socAuto(),cev=[];if(AU)for(const e of ev){const o=e.o||{},pre=o.pre!=null?+o.pre:50,act=o.act!=null?+o.act:pre,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
    cev.push(e.done?{d:e.d,dff:e.dff,ch:Object.assign({},e.ch,{sk:AU}),s:cl(.75+(pre-act)/200,.5,1),w:c.cw*cl(pre/50,.5,1.5),done:true,comp:true}:{d:e.d,dff:e.dff,ch:Object.assign({},e.ch,{sk:AU}),s:0,w:c.cw*c.skipW,comp:true})}
  const all=ev.concat(cev).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.comp?1:b.comp?-1:0);
  const st={};for(const id in SK)st[id]={id,Rp:0,n:0,best:0,last:null,hist:[]};
  const fOf=(x,d)=>x.last?socFade(1,pDays(x.last,d),c):1,cur=(x,d)=>x.Rp*fOf(x,d),setR=(x,d,R)=>{x.Rp=Math.max(0,R)/fOf(x,d);x.best=Math.max(x.best,Math.max(0,R))};
  for(const e of all){const x=st[e.ch.sk],R=cur(x,e.d),D=e.dff!=null?e.dff:(+e.ch.diff||0),E=1/(1+Math.exp(-(R-D)/c.scale)),K=c.kmax/(1+c.kb*x.n),dl=K*e.w*(e.s-E),R2=Math.max(0,R+dl);
    x.n++;e.R0=R;e.R1=R2;e.E=E;x.hist.push(e);
    if(e.done){x.Rp=R2;x.last=e.d;x.best=Math.max(x.best,R2)}
    else setR(x,e.d,R2)}
  for(const id in st){const x=st[id],idle=x.last?pDays(x.last,t):null;x.idle=idle;x.R=cur(x,t);x.fading=idle!=null&&idle>c.hold;x.v=Math.min(100,x.R)}
  const o=socD(),areas=(o?o.areas:[]).map(a=>{let sw=0,sv=0;for(const[k,w]of Object.entries(socMix(a)))if(st[k]){sw+=+w||0;sv+=(+w||0)*st[k].v}return{id:a.id,n:a.n,v:sw?sv/sw:0}});
  const mean=areas.length?areas.reduce((p,a)=>p+a.v,0)/areas.length:0,low=areas.reduce((m,a)=>!m||a.v<m.v?a:m,null),mastery=low?Math.min(mean,low.v+c.cap):0,capped=!!low&&mean>low.v+c.cap;
  let pts=0;for(const e of ev)if(e.done&&e.d<=t)pts+=Math.pow(.5,pDays(e.d,t)/c.pHalf);
  const practice=Math.min(100,pts/c.pTarget*100),v=Math.max(0,Math.min(100,c.mShare*mastery+(1-c.mShare)*practice));
  const fl=ev.filter(e=>e.done&&e.o&&e.o.pre!=null&&e.o.act!=null),gap=fl.length?fl.reduce((p,e)=>p+(+e.o.pre-+e.o.act),0)/fl.length:null,came=ev.filter(e=>e.done&&e.o&&e.o.came),cy=came.filter(e=>e.o.came==='y').length;
  const out={st,areas,mean,low,mastery,capped,practice,v,ev,pend,gap,gapN:fl.length,cameN:came.length,cameY:cy,t};if(!asOf)SOCC=out;return out}
function socialGrade(){return socD()?Math.round(socCalc().v):0}
function socNeed(L){const g=SOC().gates[L];if(!g)return[true,''];const x=socCalc(),v=Math.round(x.v),lo=x.low?Math.round(x.low.v):0,ok=v>=g[0]&&(!g[1]||lo>=g[1]);
  return[ok,`Social: ${Math.min(v,g[0])} of ${g[0]}`+(g[1]?` · every area ${g[1]}+ (${x.low?esc0(x.low.n)+' '+lo:'none yet'})`:'')]}
function esc0(s){return String(s||'')}
/* today's assignment: the oldest challenge still open (not logged, not past its 2-day window) */
function socNow(){const t=todayKey(),x=socCalc(),paper=socExam(t)==='paper';const due=paper?[]:x.pend.filter(c=>c.d<=t);return{cur:due[0]||null,next:x.pend.find(c=>c.d>t)||null,late:due.length>1?due.length-1:0,paper}}
function socLog(id){const{ix}=socIdx();return ix[id]||null}
function socDiff(d){d=+d||0;return d<20?'Easy':d<40?'Steady':d<60?'Stretch':d<80?'Hard':'Elite'}
const SOMODES=[['home','Home'],['campus','Campus'],['travel','Travelling'],['event','Event']];
function socModeN(m){const f=SOMODES.find(x=>x[0]===m);return f?f[1]:m==='any'?'Anywhere':String(m||'')}
/* where he is: the planner's ranges, unless he switched it on the card (holds 14 days or until the plan's next change) */
function socWhere(t){const o=socD(),W=((o&&o.where)||[]).filter(w=>w&&w.from&&w.mode).sort((a,b)=>a.from<b.from?-1:a.from>b.from?1:0);let m=null,f=null;for(const w of W)if(w.from<=t&&(!w.to||w.to>=t)){m=w.mode;f=w.from}return{mode:m,from:f}}
function socMode(t){t=t||todayKey();const P=socWhere(t),ov=pst().socMode;
  if(ov&&ov.at&&ov.mode&&ov.at<=t&&pDays(ov.at,t)<=14&&!(P.from&&P.from>ov.at))return{mode:ov.mode,own:true,plan:P.mode||'campus'};return{mode:P.mode||'campus',own:false,plan:P.mode||'campus'}}
function socExam(t){const C=pc(),E=((C&&C.mind&&C.mind.exams)||[]).map(e=>e&&e.d);return E.includes(t)?'paper':E.includes(add(t,1))?'eve':''}
function socBusy(t){const o=socD();return!!socExam(t)||!!(o&&Array.isArray(o.busy)&&o.busy.includes(t))}
function socVars(c){return[Object.assign({},c,{i:0})].concat((c.alt||[]).map((a,j)=>Object.assign({},c,a,{i:j+1})))}
/* versions in order of fit: his mode, then anywhere (calls, messages), then the rest; short ones first on busy and exam days */
function socOrder(c,t){const M=socMode(t).mode,b=socBusy(t),sc=v=>(v.mode===M?0:(!v.mode||v.mode==='any')?1:3)+(b&&(+v.min||0)>10?1.5:0)+v.i*.01;
  return socVars(c).sort((a,z)=>sc(a)-sc(z)).map(v=>({v,fit:v.mode===M||!v.mode||v.mode==='any'}))}
function socVarNow(c,t){const O=socOrder(c,t),A=(pst().socAlt||{})[c.id]||{},p=Math.min(O.length-1,Math.max(0,+A.p||0));return{O,p,cur:O[p],seenAll:O.length<2||(+A.seen||0)>=O.length-1}}
/* a missed challenge counts as skipped after its window; paper days add a day to the window, and one dated on a paper day is excused */
function socDue(d,c){let n=c.late;for(let k=0;k<=n&&k<12;k++)if(socExam(add(d,k))==='paper')n++;return add(d,n)}
function socModeHTML(t){const M=socMode(t);return `<div class="somd" role="group" aria-label="Where you are"><small>${M.own?'You set':'Planned'}</small>${SOMODES.map(m=>`<button class="smd" data-somode="${m[0]}" aria-pressed="${M.mode===m[0]}">${m[1]}</button>`).join('')}</div>`}
function socAssignHTML(){const o=socD();if(!o)return'';const t=todayKey(),N=socNow(),SK=socSk(),ps=pst(),pre=(ps.socPre||{}),ed=editable(t);
  if(!N.cur){const n=N.next;return `<div class="soa idle"><div class="soh"><small>Social assignment</small>${n?`<span>Next · ${esc(fmtDM(n.d))} · ${pWhen(pDays(t,n.d))}</span>`:'<span>None set</span>'}</div>${N.paper?'<p class="sopa">Paper day. No challenge today, and nothing counts as skipped.</p>':''}${n?`<p class="sot">${esc(socVarNow(n,n.d).cur.v.t)}</p>`:'<p class="snote">The Saturday research sets next week’s challenges.</p>'}${ed?socModeHTML(t):''}${socDoneToday()}</div>`}
  const c=N.cur,sk=SK[c.sk],VN=socVarNow(c,t),V=VN.cur.v,tr=wrTrait(c.trait),P=pre[c.id]||null,open=socOpen===c.id,lateBy=pDays(c.d,t),ex=socExam(t),M=socMode(t);
  let h=`<div class="soa" id="msoa"><div class="soh"><small>Social assignment${lateBy>0?` · from ${esc(fmtDM(c.d))}`:''}</small><span>${esc(sk.n)}</span></div>
    <div class="sob"><em class="sod">${socDiff(V.diff)} · ${Math.round(+V.diff||0)}</em>${V.set?`<em>${esc(V.set)}</em>`:''}${V.min?`<em>${Math.round(V.min)} min</em>`:''}${tr?`<em class="wtr">${esc(tr.from||'')} · ${esc(tr.t)}</em>`:''}</div>
    ${ex==='eve'?'<p class="sopa">Paper tomorrow, so this is the short version.</p>':''}${VN.cur.fit?'':`<p class="sopa">No ${esc(socModeN(M.mode))} version this time. This is the closest one.</p>`}
    <p class="sot">${esc(V.t)}</p>${(V.pts||[]).length?`<ul class="sop">${V.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}
    ${V.exit?`<p class="sox"><b>Easy exit</b>${esc(V.exit)}</p>`:''}${V.why?`<p class="sow">${esc(V.why)}</p>`:''}${(sk.ar||[]).length?`<p class="sora">Raises ${esc(sk.ar.join(' · '))}</p>`:''}`;
  if(lateBy>0){const dl=socDue(c.d,SOC());h+=`<p class="sol">${dl===t?'Last day to log it; after today it counts as skipped.':'Still open. Log it by '+esc(fmtDM(dl))+' or it counts as skipped.'}</p>`}
  if(!ed)return h+'</div>';
  const swap=VN.O.length>1?`<div class="sosw"><span>Version ${VN.p+1} of ${VN.O.length}${V.mode&&V.mode!=='any'?' · '+esc(socModeN(V.mode)):V.mode==='any'?' · anywhere':''}</span><button class="lnk" data-soswap="${esc(c.id)}">Swap</button></div>`:'';
  h+=socModeHTML(t)+swap;
  if(!P&&!open)h+=`<div class="sof"><small>When will you do it?</small><div class="sowh"><span>When</span><input id="so-when" maxlength="80" placeholder="I’m at dinner tonight" aria-label="When will you do it"><span>, I’ll do it.</span></div>
    <small>How uncomfortable will it be?</small><input type="range" min="0" max="100" step="5" value="50" id="so-pre" aria-label="Expected discomfort"><div class="sorl"><span>Easy</span><span>Dread</span></div>
    <small>What are you afraid will happen?</small><div class="soch">${SOFEAR.map((f,j)=>`<button class="sch" data-sofear="${j}" aria-pressed="false">${esc(f)}</button>`).join('')}</div>
    <div class="sobt"><button class="btn" data-sopre="${esc(c.id)}">Lock it in</button><button class="lnk" data-soopen="${esc(c.id)}">Log without one</button></div></div>`;
  else{if(P)h+=`<p class="sopr">${P.when?`When ${esc(P.when)}, you’ll do it. `:''}You predicted <b>${P.pre}</b> discomfort${P.fear?` · fear: ${esc(P.fear)}`:''}</p>`;
    const sts=[['done','Done'],['skip','Skipped']];if(VN.seenAll)sts.push(['none','No chance']);
    h+=`<div class="sof" data-socur="${esc(c.id)}"><small>How did it go?</small><div class="sost">${sts.map(s=>`<button class="sch" data-sost="${s[0]}" aria-pressed="false">${s[1]}</button>`).join('')}</div>
     ${VN.seenAll?'':'<p class="snote">Can’t do it where you are? Swap first. No chance shows up once you’ve seen every version.</p>'}
     <div class="sodn" hidden>${(V.pts||[]).length?`<small>Which success points did you hit?</small>${V.pts.map((p,j)=>`<label class="sopc"><input type="checkbox" data-sohit="${j}"><span>${esc(p)}</span></label>`).join('')}`:''}
      <small>How uncomfortable was it really?</small><input type="range" min="0" max="100" step="5" value="${P?P.pre:50}" id="so-act" aria-label="Actual discomfort"><div class="sorl"><span>Easy</span><span>Dread</span></div>
      ${P&&P.fear?`<small>Did “${esc(P.fear)}” happen?</small><div class="soch">${[['y','Yes'],['p','Partly'],['n','No']].map(x=>`<button class="sch" data-socame="${x[0]}" aria-pressed="false">${x[1]}</button>`).join('')}</div>`:''}
      <small>One lesson</small><input id="so-les" maxlength="200" placeholder="${esc(c.cmp||'What would you do differently next time?')}" aria-label="One lesson"></div>
     <p class="snote sonc" hidden>No chance means the situation never came up. It doesn’t count either way.</p>
     <div class="sobt"><button class="btn" data-sosave="${esc(c.id)}" disabled>Save</button></div></div>`}
  return h+socDoneToday()+'</div>'}
function socDoneToday(){const t=todayKey(),L=logOf(t).soc||{},ids=Object.keys(L);if(!ids.length)return'';const all=socChAll();
  return ids.map(id=>{const c=all.find(x=>x.id===id),o=L[id];if(!c)return'';return `<div class="sodt"><span>${o.st==='done'?'Logged':o.st==='skip'?'Skipped':'No chance'} · ${esc(c.t.slice(0,70))}${c.t.length>70?'…':''}</span><button class="lnk" data-soundo="${esc(id)}">Undo</button></div>`}).join('')}
/* the Dossier: one star per skill on two rings, grouped by home area; the radar shows the areas; tap an area to light the skills that feed it */
function dosHTML(){const o=socD();if(!o)return'';const x=socCalc(),c=SOC(),C=pc(),cx=160,cy=160,Rm=124,SK=socSk(),n=x.areas.length;
  const groups=x.areas.map(a=>Object.values(SK).filter(s=>s.a===a.id)),flat=[];groups.forEach((g,ai)=>g.forEach(s=>flat.push({s,ai})));
  const N=Math.max(1,flat.length),step=2*Math.PI/N,a0=-Math.PI/2-((groups[0]||[]).length-1)/2*step,P=(a,r)=>[(cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1)];
  flat.forEach((f,k)=>{f.ang=a0+k*step;f.r=k%2?102:76});
  const aang=x.areas.map((a,i)=>{const fs=flat.filter(f=>f.ai===i);return fs.length?fs.reduce((p,f)=>p+f.ang,0)/fs.length:-Math.PI/2+i*2*Math.PI/n});
  const vtx=f=>x.areas.map((a,i)=>P(aang[i],Rm*(.08+.92*Math.min(1,f(a)))).join(',')).join(' ');
  const ring=[.25,.5,.75,1].map(q=>`<polygon class="drr" points="${vtx(()=>q)}"/>`).join(''),axes=aang.map(a=>{const[ex,ey]=P(a,Rm);return `<line class="dax" x1="${cx}" y1="${cy}" x2="${ex}" y2="${ey}"/>`}).join('');
  const feeds=socArea?Object.keys(socMix(o.areas.find(a=>a.id===socArea)||{})):null;
  let stars='';for(const f of flat){const s=f.s,X=x.st[s.id]||{v:0,n:0},br=X.v/100,[sx,sy]=P(f.ang,f.r),rr=2.8+br*4.4,cls=feeds?(feeds.includes(s.id)?' ar':' dim'):'';
    stars+=`<g class="dst${X.n?'':' un'}${X.fading?' fade':''}${socPick===s.id?' on':''}${s.auto?' au':''}${cls}" data-sosk="${esc(s.id)}" tabindex="0" role="button" aria-label="${esc(s.n)} ${Math.round(X.v)}">${socPick===s.id?`<circle class="sel" cx="${sx}" cy="${sy}" r="${(rr+5).toFixed(1)}"/>`:''}<circle class="st" cx="${sx}" cy="${sy}" r="${rr.toFixed(1)}" style="--b:${(.3+.7*br).toFixed(2)}"/><circle cx="${sx}" cy="${sy}" r="13" class="hit"/></g>`}
  const ab=x.areas.map((a,i)=>{const[lx,ly]=P(aang[i],Rm+15);return `<text x="${lx}" y="${(+ly+3.5).toFixed(1)}" text-anchor="middle" class="dal${x.low&&x.low.id===a.id?' low':''}${socArea===a.id?' on':''}">${esc(a.n.slice(0,3))}</text>`}).join('');
  const capR=x.low?Rm*(.08+.92*Math.min(1,(x.low.v+c.cap)/100)):0,v=Math.round(x.v);
  const leg=`<div class="dar">${x.areas.map(a=>`<button class="darb${x.low&&x.low.id===a.id?' low':''}" data-soar="${esc(a.id)}" aria-pressed="${socArea===a.id}"><span>${esc(a.n)}</span><b>${Math.round(a.v)}</b></button>`).join('')}</div>`;
  const sel=socPick&&x.st[socPick]?socSkHTML(socPick):socArea?socArHTML(socArea):'<p class="snote dsh">Tap a star to see a skill, or an area to see what feeds it.</p>';
  return `<div class="dos" id="mdos"><div class="dosh"><small>Dossier · Social Contribution</small><b>${grade(v)}</b><em>${v}</em></div>
    <div class="dosv"><svg viewBox="0 0 320 320" class="dsv" role="img" aria-label="Social skill map: ${x.areas.map(a=>a.n+' '+Math.round(a.v)).join(', ')}">${ring}${axes}<polygon class="dra" points="${vtx(a=>a.v/100)}"/>${x.capped?`<circle class="dcap" cx="${cx}" cy="${cy}" r="${capR.toFixed(1)}"/>`:''}${stars}${ab}</svg><div class="dph">${pImg(C&&C.mind?C.mind.photo:'')}</div></div>
    ${leg}${x.capped?`<p class="dcn">${esc(x.low.n)} is capping you at ${Math.round(x.low.v+c.cap)}. Raise your weakest area to lift the rest.</p>`:''}
    <div id="mdosd" class="dsd">${sel}</div>
    <div class="dsts"><div><b>${Math.round(x.mastery)}</b><span>Mastery</span></div><div><b>${Math.round(x.practice)}</b><span>Practice</span></div><div><b>${x.gap==null?'–':(x.gap>0?'+':'')+Math.round(x.gap)}</b><span>Fear gap${x.gapN?' · '+x.gapN:''}</span></div>${x.cameN?`<div><b>${x.cameY}/${x.cameN}</b><span>Fears came true</span></div>`:''}</div>
    ${x.gap!=null?`<p class="snote">${x.gap>0?`On average it felt ${Math.round(x.gap)} points easier than you feared.`:x.gap<0?`On average it felt ${Math.round(-x.gap)} points harder than you expected.`:'Your predictions are spot on.'}</p>`:''}
    ${socIntHTML()}</div>`}
function socArHTML(id){const o=socD(),x=socCalc(),a=(o.areas||[]).find(y=>y.id===id),A=x.areas.find(y=>y.id===id),SK=socSk();if(!a||!A)return'';const M=socMix(a);
  const ks=Object.keys(M).filter(k=>SK[k]).sort((p,q)=>(+M[q]||0)-(+M[p]||0)||x.st[p].v-x.st[q].v);
  return `<div class="dsk"><div class="dskh"><b>${esc(a.n)}</b><em>${Math.round(A.v)}</em></div><small class="dskf">Fed by these skills · main drivers count double</small>
    <ul class="dsal">${ks.map(k=>`<li data-sosk="${esc(k)}"><span>${esc(SK[k].n)}</span><i>${(+M[k]||0)>=2?'●●':'●'}</i><b>${Math.round(x.st[k].v)}</b></li>`).join('')}</ul></div>`}
function socSkHTML(id){const x=socCalc(),X=x.st[id],SK=socSk()[id];if(!X||!SK)return'';const last=X.hist.slice(-5).reverse();
  return `<div class="dsk"><div class="dskh"><b>${esc(SK.n)}</b><em>${Math.round(X.v)}</em></div><small class="dskf">${esc(SK.auto?'Moves with every challenge you log':'Raises '+(SK.ar||[SK.an]).join(' · '))}</small>${SK.d?`<p class="dskd">${esc(SK.d)}</p>`:''}
    <div class="dskr"><span>Best ${Math.round(X.best)}</span><span>${X.last?(X.idle===0?'Practised today':X.idle+' day'+(X.idle===1?'':'s')+' since practice'):'Not practised yet'}</span>${X.fading?'<span class="fd">Fading</span>':''}</div>
    ${last.length?`<ol class="dskl">${last.map(e=>`<li><span>${esc(fmtDM(e.d))}</span><span>${esc(e.ch.t)}</span><b class="${e.R1>=e.R0?'up':'dn'}">${e.R1>=e.R0?'+':''}${(Math.round((e.R1-e.R0)*10)/10)}</b></li>`).join('')}</ol>`:''}</div>`}
/* Student Council interview: Friday to Sunday, one question about a challenge he logged as done this week */
function socIntPick(){const t=todayKey(),dw=new Date(t+'T12:00:00').getDay();if(dw!==5&&dw!==6&&dw!==0)return null;const ws=monday(t),{ix,iv}=socIdx();
  const done=socChAll().filter(c=>{const l=ix[c.id];return l&&l.o&&l.o.st==='done'&&l.k>=ws&&l.k<=t&&!iv[c.id]});return done.length?done[done.length-1]:null}
function socIntHTML(){const c=socIntPick();if(!c||!editable(todayKey()))return'';
  return `<div class="soi"><div class="soih"><small>Student Council interview</small><span>${esc(fmtDM(socLog(c.id).k))}</span></div><p class="sot">You logged: ${esc(c.t)}</p><p class="soq">${esc(c.q||'What exactly did you say first, and what did they say back?')}</p>
    <textarea id="soi-a" maxlength="400" rows="3" placeholder="Answer in your own words" aria-label="Interview answer"></textarea><div class="sobt"><button class="btn" data-soint="${esc(c.id)}">Answer</button><button class="lnk" data-socant="${esc(c.id)}">I can’t answer</button></div><p class="snote">Can’t answer means the log is set aside and doesn’t count.</p></div>`}
/* Special Exam notice: once per new set of challenges */
function socNotice(){const o=socD();if(!o||!o.week||view!=='mind')return;const ps=pst(),key=o.week+'|'+(o.kind||'special');if(ps.socSeen===key)return;const t=todayKey(),L=socChAll().filter(c=>c.d>=o.week&&c.d>=add(t,-SOC().late));if(!L.length)return;
  ps.socSeen=key;put('panels/state',ps);const SK=socSk(),ttl=o.kind==='entrance'?'ENTRANCE EXAM':'SPECIAL EXAM';try{SFX.play('alarm')}catch(e){}
  const x=document.createElement('div');x.className='sox-ov';x.setAttribute('role','dialog');x.setAttribute('aria-label',ttl);
  x.innerHTML=`<div class="soxw"><div class="soxt"><b style="--n:${ttl.length}">${ttl}</b></div>${o.focus?`<p class="soxf">${esc(o.focus)}</p>`:''}<ol>${L.map(c=>`<li><span>${esc(fmtDM(c.d))} · ${esc((SK[c.sk]||{}).n||'')}</span><b>${esc(c.t)}</b>${c.why?`<small>${esc(c.why)}</small>`:''}</li>`).join('')}</ol><button class="btn" data-soxclose>Understood</button></div>`;
  document.body.appendChild(x);x.addEventListener('click',e=>{if(e.target.closest('[data-soxclose]')||e.target===x)x.remove()})}
/* the reveal after a save: the star flares, the rating moves, the prediction is checked */
function socReveal(id,before){SOCC=null;MRC=null;const x=socCalc(),c=socChAll().find(y=>y.id===id);if(!c)return;const X=x.st[c.sk],SK=socSk()[c.sk],e=X.hist.find(h=>h.ch.id===id),o=(socLog(id)||{}).o||{};
  const a=Math.round(before.R),b=Math.round(X.R),best=X.R>before.best+.05&&o.st==='done';
  try{SFX.play(best?'rank':o.st==='done'?'clear':'hit')}catch(er){}
  if(PCALM()){toast(`${esc(SK.n)} ${a} → <b>${b}</b>`);return}
  const v=document.createElement('div');v.className='sorv'+(b>=a?' up':' dn');v.setAttribute('aria-live','polite');
  v.innerHTML=`<div class="sorw"><i class="flare"></i><small>${esc(SK.an)}</small><b>${esc(SK.n)}</b><div class="sorn"><span>${a}</span><em>→</em><span class="n">${b}</span></div>${o.st==='done'&&o.pre!=null&&o.act!=null?`<p>You expected ${o.pre}. It was ${o.act}.</p>`:''}${best?'<div class="sorb">Record updated</div>':''}<small class="tap">Tap to close</small></div>`;
  document.body.appendChild(v);const kill=()=>v.remove();v.addEventListener('click',kill);setTimeout(kill,5200)}
function socTileRow(){const o=socD();if(!o)return'';const N=socNow(),t=todayKey(),lg=logOf(t).soc&&Object.keys(logOf(t).soc).length;
  if(!N.cur&&!lg){const nx=N.next;return nx&&pDays(t,nx.d)<=7?`<div class="trw"><span>Assignment</span><div class="tsg"><i></i></div><small>Next · ${esc(fmtDM(nx.d))} · ${pWhen(pDays(t,nx.d))}</small></div>`:''}
  const c=N.cur;return `<div class="trw${c?' bad':''}"><span>Assignment</span><div class="tsg"><i class="${c?'':'on'}"></i></div><small>${c?esc(socDiff(c.diff))+' · '+esc((socSk()[c.sk]||{}).n||''):'Logged today'}</small></div>`}
document.addEventListener('click',e=>{const box=e.target.closest('#v-mind');if(!box)return;
  const sj=e.target.closest('[data-socjump]');if(sj){const d=$('#mdos');if(d){d.scrollIntoView({behavior:PCALM()?'auto':'smooth',block:'start'});SFX.play('hit')}return}
  const f=e.target.closest('[data-sofear]');if(f){const on=f.getAttribute('aria-pressed')!=='true';f.parentNode.querySelectorAll('[data-sofear]').forEach(b=>b.setAttribute('aria-pressed','false'));f.setAttribute('aria-pressed',on?'true':'false');SFX.play('hit');return}
  const pr=e.target.closest('[data-sopre]');if(pr){const id=pr.dataset.sopre,v=+(($('#so-pre')||{}).value||50),fb=document.querySelector('[data-sofear][aria-pressed="true"]'),ps=pst();ps.socPre=ps.socPre||{};
    for(const k in ps.socPre)if(!socChAll().some(c=>c.id===k)||socLog(k))delete ps.socPre[k];
    const wh=(($('#so-when')||{}).value||'').replace(/\s+/g,' ').trim().replace(/^when\s+/i,'').replace(/[,.]?\s*i[’']?ll do it\.?$/i,'').slice(0,80);ps.socPre[id]={pre:v,fear:fb?SOFEAR[+fb.dataset.sofear]:''};if(wh)ps.socPre[id].when=wh;put('panels/state',ps);socOpen=id;SFX.play('sys');render();return}
  const md=e.target.closest('[data-somode]');if(md){const t=todayKey(),ps=pst(),m=md.dataset.somode,M=socMode(t);if(m===M.plan)delete ps.socMode;else ps.socMode={mode:m,at:t};ps.socAlt={};put('panels/state',ps);SFX.play('hit');render();return}
  const sw=e.target.closest('[data-soswap]');if(sw){const id=sw.dataset.soswap,ch=socChAll().find(c=>c.id===id);if(!ch)return;const ps=pst(),N=socOrder(ch,todayKey()).length,A=(ps.socAlt=ps.socAlt||{})[id]||{p:0,seen:0};
    for(const k in ps.socAlt)if(k!==id&&(socLog(k)||!socChAll().some(c=>c.id===k)))delete ps.socAlt[k];
    const p=((+A.p||0)+1)%N;ps.socAlt[id]={p,seen:Math.max(+A.seen||0,p)};put('panels/state',ps);SFX.play('hit');render();return}
  const ar=e.target.closest('[data-soar]');if(ar){socArea=socArea===ar.dataset.soar?null:ar.dataset.soar;socPick=null;const d=$('#mdos');if(d)d.outerHTML=dosHTML();SFX.play('hit');return}
  const op=e.target.closest('[data-soopen]');if(op){socOpen=op.dataset.soopen;SFX.play('hit');render();return}
  const sb=e.target.closest('[data-sost]');if(sb){const F=sb.closest('[data-socur]');F.querySelectorAll('[data-sost]').forEach(b=>b.setAttribute('aria-pressed',b===sb?'true':'false'));
    F.querySelector('.sodn').hidden=sb.dataset.sost!=='done';F.querySelector('.sonc').hidden=sb.dataset.sost!=='none';F.querySelector('[data-sosave]').disabled=false;SFX.play('hit');return}
  const cm=e.target.closest('[data-socame]');if(cm){cm.parentNode.querySelectorAll('[data-socame]').forEach(b=>b.setAttribute('aria-pressed',b===cm?'true':'false'));SFX.play('hit');return}
  const sv=e.target.closest('[data-sosave]');if(sv&&!sv.disabled){const id=sv.dataset.sosave,F=sv.closest('[data-socur]'),stb=F.querySelector('[data-sost][aria-pressed="true"]');if(!stb)return;const ch=socChAll().find(c=>c.id===id);if(!ch)return;
    const ps=pst(),P=(ps.socPre||{})[id]||null,V=socVarNow(ch,todayKey()).cur.v,o={st:stb.dataset.sost};if(V.i)o.v=V.i;if(P){o.pre=P.pre;if(P.fear)o.fear=P.fear;if(P.when)o.when=P.when}
    if(o.st==='done'){o.hit=(V.pts||[]).map((_,j)=>!!(F.querySelector(`[data-sohit="${j}"]`)||{}).checked);o.act=+(($('#so-act')||{}).value||0);const cb=F.querySelector('[data-socame][aria-pressed="true"]');if(cb)o.came=cb.dataset.socame;const ls=(($('#so-les')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,200);if(ls)o.les=ls}
    SOCC=null;const b0=socCalc().st[ch.sk],before={R:b0.R,best:b0.best};
    setLog(todayKey(),L=>{SOCC=null;MRC=null;L.soc=L.soc||{};L.soc[id]=o});if(ps.socPre)delete ps.socPre[id];if(ps.socAlt)delete ps.socAlt[id];put('panels/state',ps);socOpen=null;SOCC=null;MRC=null;
    if(o.st==='none'){SFX.play('sys');toast('Set aside. It doesn’t count either way.');return}setTimeout(()=>socReveal(id,before),80);return}
  const un=e.target.closest('[data-soundo]');if(un){const id=un.dataset.soundo;setLog(todayKey(),L=>{SOCC=null;MRC=null;if(L.soc){delete L.soc[id];if(!Object.keys(L.soc).length)delete L.soc}});SOCC=null;MRC=null;SFX.play('hit');return}
  const sk=e.target.closest('[data-sosk]');if(sk){socPick=socPick===sk.dataset.sosk?null:sk.dataset.sosk;const d=$('#mdos');if(d){d.outerHTML=dosHTML();const g=document.querySelector(`#mdos [data-sosk="${socPick}"]`);if(g&&g.focus&&e.detail===0)g.focus()}SFX.play('hit');return}
  const ia=e.target.closest('[data-soint]');if(ia){const a=(($('#soi-a')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,400);if(a.length<10){toast('Answer in a sentence or two');return}const id=ia.dataset.soint;setLog(todayKey(),L=>{SOCC=null;MRC=null;L.socI=L.socI||{};L.socI[id]={a}});SOCC=null;SFX.play('clear');toast('Answer saved. The Saturday research reads it.');return}
  const ic=e.target.closest('[data-socant]');if(ic){const id=ic.dataset.socant;setLog(todayKey(),L=>{SOCC=null;MRC=null;L.socI=L.socI||{};L.socI[id]={cant:true}});SOCC=null;MRC=null;SFX.play('drop');toast('Log set aside. It no longer counts.');return}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-sosk]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
