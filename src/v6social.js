/* v35 (Dec 20): 20 skills in 14 sub-skills; bank items carry who ('stranger' or 'new' = met recently, never anyone from his past); like-locked skills don't count until o.like; difficulty = levels only.
   v33 (Dec 19): skill tree in three levels: areas > subs[{id,n,ar,src,d,lock}] > skills (abilities, each with sub). Area mix weights are 1/(abilities in the sub),
   so an area is the average of its sub-skills and a sub-skill the average of its abilities. Bank items carry dial[W,N,S,L,C]; level = 5 x the sum. See socLevel. */
/* ===== V6 (Dec 15, 2026): Social skill map. Social Contribution rises only from real interactions he logs.
   v26 (Dec 15): 18 core skills; the six areas are weighted mixes of them, so one challenge raises every area its skill feeds.
   mind/social.json: skills[{id,n,d,auto}], areas[{id,n,mix{skill:weight}}], ch[{id,d,sk,set,diff,t,pts,exit,why,trait,q,cmp}], week, kind, focus, void[].
   An auto skill (Composure) gets no challenges of its own: every logged challenge moves it.
   v27 (Dec 16): where[{from,to?,mode}] and busy[dates] (set by the planner); each challenge has mode, min and alt[] versions
   ({mode,set,t,pts,exit,diff,min}, inheriting the rest); the card shows the version that fits today, Swap shows the next.
   Logs add v (the version done) and when (his if-then moment). Paper days get no challenge and nothing counts as skipped.
   v28 (Dec 16): bank[] + the scheduler (see socGate, socScore, socRank); dated ch[] still count, and a scheduled challenge's id is bankId~date.
   Logs: L.soc[id]={pre,fear,st:'done'|'skip'|'none',hit:[bool],act,came:'y'|'p'|'n',les}; L.socI[id]={a}|{cant:true}. ===== */
var SOCC=null,socPick=null,socOpen=null,socArea=null;
const SODEF={base:30,placeGap:10,backStep:10,lvPass:.66,fadeAfter:21,fadeStep:5,kmax:24,kb:.1,cw:.6,skipW:.5,late:2,hold:21,half:180,floor:.5,pHalf:21,pTarget:12,mShare:.8,cap:20,weight:2,
  gates:{D:[21,0],C:[41,21],B:[61,41],A:[81,61],S:[90,75]}};
const SOFEAR=['They’ll say no','Awkward silence','I’ll blank','They’ll judge me'];
function SOC(){const s=(cfg()||{}).social||{};return Object.assign({},SODEF,s,{gates:Object.assign({},SODEF.gates,s.gates||{})})}
function socD(){const o=S.msoc;return o&&Array.isArray(o.areas)&&o.areas.length?o:null}
function socMix(a){if(a.mix)return a.mix;const m={};for(const s of a.skills||[])m[s.id]=1;return m}
/* v35 (Dec 20): skills that need someone he likes don't count toward their area until there is someone (o.like) */
function socLocked(k){const o=socD(),SK=socSk();return!!(SK[k]&&SK[k].like&&!(o&&o.like))}
function socMixOn(a){const m={};for(const[k,w]of Object.entries(socMix(a)))if(!socLocked(k))m[k]=w;return m}
/* each skill: the areas it feeds, strongest first; a = its home area on the Dossier */
function socSk(){const o=socD(),m={};if(!o)return m;
  if(Array.isArray(o.skills)){const ws={};for(const a of o.areas)for(const[k,w]of Object.entries(socMix(a)))(ws[k]=ws[k]||[]).push([+w||0,a]);
    const SB={};for(const b of o.subs||[])SB[b.id]=b;for(const s of o.skills){const L=(ws[s.id]||[]).slice().sort((x,y)=>y[0]-x[0]),sb=SB[s.sub]||null,ha=sb?(o.areas.find(a=>a.id===sb.ar)||null):null;m[s.id]={id:s.id,n:s.n,d:s.d||'',auto:!!s.auto,like:!!s.like,sub:s.sub||'',sn:sb?sb.n:'',a:ha?ha.id:L[0]?L[0][1].id:'',an:ha?ha.n:L[0]?L[0][1].n:'',ar:ha?[ha.n]:L.map(x=>x[1].n)}}}
  else for(const a of o.areas)for(const s of a.skills||[])m[s.id]={id:s.id,n:s.n,a:a.id,an:a.n,ar:[a.n]};return m}
function socAuto(){const SK=socSk();return Object.keys(SK).find(k=>SK[k].auto)||null}
function socIdx(){const ix={},iv={};for(const k of Object.keys(S.log||{}).sort()){const L=S.log[k]||{};for(const id in L.soc||{})ix[id]={k,o:L.soc[id]};for(const id in L.socI||{})iv[id]=Object.assign({k},L.socI[id])}return{ix,iv}}
function socChAll(){const o=socD();if(!o)return[];const vd=new Set(o.void||[]),SK=socSk();return(o.ch||[]).concat(socSchAll()).filter(c=>c&&c.id&&c.d&&SK[c.sk]&&!SK[c.sk].auto&&!vd.has(c.id)).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)}
function socBank(){const SK=socSk();return((socD()||{}).bank||[]).filter(b=>b&&b.id&&!b.retired&&SK[b.sk]&&!SK[b.sk].auto)}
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
  const o=socD(),areas=(o?o.areas:[]).map(a=>{let sw=0,sv=0;for(const[k,w]of Object.entries(socMixOn(a)))if(st[k]){sw+=+w||0;sv+=(+w||0)*st[k].v}return{id:a.id,n:a.n,v:sw?sv/sw:0}});
  const mean=areas.length?areas.reduce((p,a)=>p+a.v,0)/areas.length:0,low=areas.reduce((m,a)=>!m||a.v<m.v?a:m,null),mastery=low?Math.min(mean,low.v+c.cap):0,capped=!!low&&mean>low.v+c.cap;
  let pts=0;for(const e of ev)if(e.done&&e.d<=t)pts+=Math.pow(.5,pDays(e.d,t)/c.pHalf);
  const practice=Math.min(100,pts/c.pTarget*100),v=Math.max(0,Math.min(100,c.mShare*mastery+(1-c.mShare)*practice));
  const fl=ev.filter(e=>e.done&&e.o&&e.o.pre!=null&&e.o.act!=null),gap=fl.length?fl.reduce((p,e)=>p+(+e.o.pre-+e.o.act),0)/fl.length:null,came=ev.filter(e=>e.done&&e.o&&e.o.came),cy=came.filter(e=>e.o.came==='y').length;
  const lowSole=low&&areas.filter(a=>Math.round(a.v)===Math.round(low.v)).length===1?low:null;const subs=((o&&o.subs)||[]).map(b=>{const ks=Object.keys(SK).filter(k=>SK[k].sub===b.id);const kl=ks.length&&ks.every(socLocked),ko=ks.filter(k=>!socLocked(k));return{id:b.id,n:b.n,ar:b.ar,d:b.d||'',src:b.src||'',lock:!!b.lock||kl,lockTxt:b.lockTxt||(kl?'Opens when there’s someone you like':''),ks,v:ko.length?ko.reduce((p,k)=>p+st[k].v,0)/ko.length:0,cnt:ks.reduce((p,k)=>p+st[k].n,0),fading:ks.some(k=>st[k].fading)}});const out={st,areas,subs,mean,low,lowSole,mastery,capped,practice,v,ev,pend,gap,gapN:fl.length,cameN:came.length,cameY:cy,t};if(!asOf)SOCC=out;return out}
function socialGrade(){return socD()?Math.round(socCalc().v):0}
function socNeed(L){const g=SOC().gates[L];if(!g)return[true,''];const x=socCalc(),v=Math.round(x.v),lo=x.low?Math.round(x.low.v):0,ok=v>=g[0]&&(!g[1]||lo>=g[1]);
  return[ok,`Social: ${Math.min(v,g[0])} of ${g[0]}`+(g[1]?` · every area ${g[1]}+ (${x.low?esc0(x.low.n)+' '+lo:'none yet'})`:'')]}
function esc0(s){return String(s||'')}
/* today's assignment: the oldest challenge still open (not logged, not past its 2-day window) */
function socNow(){const t=todayKey();socEnsure(t);const x=socCalc(),paper=socExam(t)==='paper';const due=paper?[]:x.pend.filter(c=>c.d<=t);const r=(pst().socSch||{})[t]||null;
  return{cur:due[0]||null,next:x.pend.find(c=>c.d>t)||(t>=add(SCH().from,-7)&&socD()&&(socD().bank||[]).length?socNextGuess(t):null),late:due.length>1?due.length-1:0,paper,pick:r}}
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
function socVarNow(c,t){if(c.sch){const V=socVars(c)[c.sv]||socVars(c)[0],r=(pst().socSch||{})[c.d]||{},n=(r.opt||[]).length||1;return{O:[{v:V,fit:true}],p:0,cur:{v:V,fit:true},seenAll:n<2||(+r.seen||0)>=n-1,sch:{p:+r.p||0,n,r}}}
  const O=socOrder(c,t),A=(pst().socAlt||{})[c.id]||{},p=Math.min(O.length-1,Math.max(0,+A.p||0));return{O,p,cur:O[p],seenAll:O.length<2||(+A.seen||0)>=O.length-1}}
/* a missed challenge counts as skipped after its window; paper days add a day to the window, and one dated on a paper day is excused */
function socDue(d,c){let n=c.late;for(let k=0;k<=n&&k<12;k++)if(socExam(add(d,k))==='paper')n++;return add(d,n)}
/* v28 (Dec 16): the scheduler. From sched.from, challenges come from bank[] (templates with no date): the first time the app opens each day it decides
   whether today gets one (paper days never; weekly quota, spread out; busy and eve-of-paper days take only short versions), scores every skill
   (weakness 35%, overdue 25%, recent progress 15%, fear gap 15%, freshness 10%), sets the difficulty for a 70% expected score (stretch 50% every
   5th pick, 85% after a skip or a long break) and picks the version that fits where he is and his time. The pick is saved in panels/state.json
   socSch[date] = {opt:[{id,v,sk}] (3 options, different skills), p, seen, E, why, need[]} or {none:reason}; a scheduled challenge's id is bankId~date. */
const SOSCH={from:'2026-12-20',perWeek:3,min:2,max:5,up:3,downSkips:2,target:.7,stretch:5,ease:.85,noRepeat:56,hMin:7,hMax:42,band:8,askGap:14,capEve:5,capBusy:10,capLight:30,capFree:60,back:21,
  w:{weak:.35,due:.25,lp:.15,fear:.15,fresh:.1}};
function SCH(){const s=SOC().sched||{};return Object.assign({},SOSCH,s,{w:Object.assign({},SOSCH.w,s.w||{})})}
function socBankMap(){const o=socD(),B={};for(const b of((o&&o.bank)||[]))if(b&&b.id)B[b.id]=b;return B}
function socInst(b,d,sv){return Object.assign({},b,{id:b.id+'~'+d,bid:b.id,d,sv:+sv||0,sch:true})}
const SOIDRE=/^(.+)~(\d{4}-\d\d-\d\d)$/;
function socSchAll(){const o=socD();if(!o)return[];const B=socBankMap(),out={},has=new Set();
  for(const k in S.log||{}){const L=(S.log[k]||{}).soc||{};for(const id in L){const m=SOIDRE.exec(id);if(!m||!B[m[1]])continue;out[id]=socInst(B[m[1]],m[2],(L[id]||{}).v);has.add(m[2])}}
  const P=pst().socSch||{};for(const d in P){if(has.has(d))continue;const r=P[d];if(!r||!Array.isArray(r.opt)||!r.opt.length)continue;const op=r.opt[Math.min(r.opt.length-1,+r.p||0)];if(!op||!B[op.id])continue;const c=socInst(B[op.id],d,op.v);out[c.id]=c}
  return Object.values(out)}
function socBusyLv(t){const o=socD();for(const b of((o&&o.busy)||[])){if(b===t)return'full';if(b&&b.d===t)return b.lvl==='light'?'light':'full'}return''}
/* what happened to each assigned challenge: done, skip (logged or past its window), none (set aside), open, excused (paper day) */
function socOut(c,t,ix){const l=ix[c.id];if(l)return l.o&&l.o.st==='done'?'done':l.o&&l.o.st==='skip'?'skip':'none';if(socDue(c.d,SOC())<t)return socExam(c.d)==='paper'?'excused':'skip';return'open'}
/* the weekly target: starts at perWeek, +1 after `up` full weeks in a row (all done), -1 after a week with downSkips skips */
function socQuota(t){const s=SCH(),{ix}=socIdx(),all=socChAll();let Q=s.perWeek,run=0;const end=monday(t);
  for(let ws=monday(s.from);ws<end;ws=add(ws,7)){const W=all.filter(c=>c.d>=ws&&c.d<add(ws,7)&&c.d>=s.from);if(!W.length)continue;const O=W.map(c=>socOut(c,add(ws,7)>t?t:add(ws,9),ix));
    const sk=O.filter(x=>x==='skip').length,dn=O.filter(x=>x==='done').length;
    if(sk>=s.downSkips){Q=Math.max(s.min,Q-1);run=0}else if(dn>=Q&&dn===W.length){run++;if(run>=s.up){Q=Math.min(s.max,Q+1);run=0}}else run=0}
  return Q}
/* does today get one? never on a paper day; one open challenge at a time; the weekly target, spread out; a full day or the eve of a paper waits unless the week runs out */
function socGate(t,noOpen,xs,noFlow){xs=xs||[];const s=SCH();if(t<s.from)return{ok:false,why:'before'};/* v44: an emergency quest no longer takes the day's Social challenge (his ask, Dec 21) */const ex=socExam(t);if(ex==='paper')return{ok:false,why:'paper'};
  const all=socChAll(),{ix}=socIdx();
  if(!noOpen&&all.some(c=>c.d<=t&&socOut(c,t,ix)==='open'&&!(c.d===t&&c.sch)))return{ok:false,why:'open'};
  if(all.some(c=>c.d===t&&!c.sch))return{ok:false,why:'dated'};
  const Q=socQuota(t),ws=monday(t),n=all.filter(c=>c.d>=ws&&c.d<t&&(c.sch||c.d>=s.from)).length+xs.filter(d=>d>=ws&&d<t).length;if(n>=Q)return{ok:false,why:'quota',Q};
  const FD=noFlow||typeof wfDays!=='function'?new Map():wfDays(t);
  const bl=socBusyLv(t),full=bl==='full'||ex==='eve';let R=0;for(let d=t;d<add(ws,7);d=add(d,1)){if(socExam(d)==='paper')continue;if(d!==t&&(socBusyLv(d)==='full'||socExam(d)==='eve'||FD.has(d)))continue;R++}
  const cap=ex==='eve'?s.capEve:bl==='full'?s.capBusy:bl==='light'?s.capLight:s.capFree,need=Q-n;
  /* v39: a White Room flow run today: wait if the week has another free day, else a challenge capped by the run's minutes */
  const fm=FD.get(t)||0;if(fm){if(need<R)return{ok:false,why:'flow',Q};const W9=WF();return{ok:true,why:'due',cap:Math.min(cap,Math.max(W9.minCap,W9.cap-fm)),Q}}
  if(need>=R)return{ok:true,why:'due',cap,Q};if(full)return{ok:false,why:'busy',Q};
  const last=all.filter(c=>c.d<t).map(c=>c.d).concat(xs.filter(d=>d<t)).sort().pop(),gap=Math.floor(7/Q);if(last&&pDays(last,t)<gap)return{ok:false,why:'spacing',Q};
  return{ok:true,why:'spaced',cap,Q}}
/* each skill's priority, 0..1 parts, and its target difficulty */
function socScore(t){const s=SCH(),c=SOC(),x=socCalc(t),o=socD(),SK=socSk(),all=socChAll(),{ix}=socIdx();
  const picks=all.filter(z=>z.sch&&z.d<t).sort((a,b)=>a.d<b.d?-1:1),last=picks.length?picks[picks.length-1]:all.filter(z=>z.d<t).sort((a,b)=>a.d<b.d?-1:1).pop(),recent=all.filter(z=>z.d<t).sort((a,b)=>a.d<b.d?-1:1).slice(-3).map(z=>z.sk);
  const NX=socNextOk(x),PB=socPlace(x,c),lastDone=x.ev.filter(e=>e.done).map(e=>e.d).sort().pop(),back=!lastDone||pDays(lastDone,t)>s.back&&x.ev.length>0,stretch=picks.length%s.stretch===s.stretch-1;
  /* v39.1: every area tied for weakest (within 0.5) counts double, not just the first one listed */
  const lowS=new Set(x.low?x.areas.filter(a=>a.v<=x.low.v+.5).map(a=>a.id):[]);
  const raw={};for(const k in SK){if(SK[k].auto)continue;let r=0;for(const a of o.areas){const M=socMixOn(a),tot=Object.values(M).reduce((p,w)=>p+(+w||0),0),w=+M[k]||0;if(!w||!tot)continue;const A=x.areas.find(z=>z.id===a.id),g=(100-(A?A.v:0))/100;r+=w/tot*g*(lowS.has(a.id)?2:1)}raw[k]=r}
  const mx=Math.max(1e-9,...Object.values(raw)),out={},EB=typeof wfEvalBoost==='function'?wfEvalBoost(x):{};
  for(const k in raw){const X=x.st[k],H=X.hist.filter(e=>!e.comp),dn=H.filter(e=>e.done),h=Math.min(s.hMax,s.hMin*Math.pow(2,dn.length/4)),
    due=X.last?1-Math.pow(2,-pDays(X.last,t)/h):1,l3=H.slice(-3),lp=l3.length?Math.max(0,Math.min(1,l3.reduce((p,e)=>p+(e.R1-e.R0),0)/l3.length/6)):.5,
    fl=dn.filter(e=>e.o&&e.o.pre!=null&&e.o.act!=null),fear=fl.length?Math.max(0,Math.min(1,fl.reduce((p,e)=>p+(+e.o.pre-+e.o.act),0)/fl.length/40)):.5,
    fresh=last&&last.sk===k?0:recent.includes(k)?.5:1,weak=raw[k]/mx,P=s.w.weak*weak+s.w.due*due+s.w.lp*lp+s.w.fear*fear+s.w.fresh*fresh+(EB[k]||0),
    le=H[H.length-1],eased=back||(le&&(!le.done||le.s<.4)),E=eased?s.ease:stretch?.5:s.target,De=Math.max(0,X.R-c.scale*Math.log(E/(1-E))),L=socLevel(H,c,lastDone,t,stretch,PB);const D=L.D;/* v35: one difficulty system, the levels; the rating is the score only */
    out[k]={k,P,weak,due,lp,fear,fresh,E,D,R:X.R,idle:X.last?pDays(X.last,t):null,eased,stretch,lv:L,shut:NX[k]===false}}
  return{sc:out,last,low:x.lowSole}}
/* v33: the level a skill's next challenge aims at. It starts at the base level (30). Pass (2 of 3 goals): the next one goes up by how it felt
   (discomfort 15 or less +20, 16-39 +10, 40-70 +5, over 70 same). Missed goals or a skip: same level again. Ten below the hardest level cleared is a floor,
   which drops 5 a week once no Social challenge at all has been done for 21 days, never below the base. Two misses or skips in a row: down 10. */
/* placement week (ch with place:true) sets where abilities start: 10 below the highest placement level he passed (or 20 below the lowest he tried if none passed) */
function socPlace(x,c){const P=x.ev.filter(e=>e.ch&&e.ch.place&&e.done);if(!P.length)return c.base;const ok=P.filter(e=>e.s>=c.lvPass);return Math.max(c.base,(ok.length?Math.max(...ok.map(e=>+e.dff||0)):Math.min(...P.map(e=>+e.dff||0))-10)-c.placeGap)}
/* v33.3: challenges stand alone, so every ability is open; only the capstone waits for rank D in all six skills (asking-out abilities also wait for someone he likes) */
function socNextOk(x){const o=socD(),c=SOC(),ok={},SKL=(o&&o.skills)||[];const passed=k=>!!(x.st[k]&&x.st[k].hist.some(e=>e.done&&!e.comp&&e.s>=c.lvPass));
  for(let i=0;i<SKL.length;i++){const k=SKL[i],prev=i>0&&SKL[i-1].sub===k.sub?SKL[i-1]:null;ok[k.id]=passed(k.id)||!k.capMin||x.areas.every(a=>a.v>=k.capMin)}return ok}
function socStep(a){a=+a;return a<=15?20:a<=39?10:a<=70?5:0}
function socLevel(H,c,lastDone,t,stretch,pb){const base=pb||c.base,dn=H.filter(e=>e.done),cl=dn.filter(e=>e.s>=c.lvPass),gap=lastDone?pDays(lastDone,t):0,fw=gap>c.fadeAfter?Math.floor((gap-c.fadeAfter)/7)+1:0;
  const best=cl.length?Math.max(...cl.map(e=>+e.dff||0)):0,floor=best?Math.max(base,best-c.backStep-c.fadeStep*fw):base,le=H[H.length-1];let D0=base,why='start',step=0;
  let miss=0;for(let i=H.length-1;i>=0&&!(H[i].done&&H[i].s>=c.lvPass);i--)miss++;
  if(le){const pass=le.done&&le.s>=c.lvPass;if(pass){const a=le.o&&le.o.act!=null?+le.o.act:50;step=socStep(a);D0=(+le.dff||0)+step;why='pass'}else{D0=+le.dff||base;why=le.done?'miss':'skip'}}
  if(miss>=2){const D2=Math.max(c.base,(+le.dff||base)-c.backStep);return{D:D2,why:'back',step:-c.backStep,last:+le.dff||0,act:null,floor,fw,miss}}
  let D=Math.max(D0,floor,base);if(floor>D0&&floor>=D)why=best<base?'place':fw?'fade':'floor';if(stretch)D+=5;return{D:Math.min(100,D),why,step,last:le?+le.dff||0:null,act:le&&le.o&&le.o.act!=null?+le.o.act:null,floor,fw}}
function socLvTxt(L){if(!L)return'';const D=Math.round(L.D);return L.why==='start'?`Level ${D}: where your untried abilities start, set by placement week.`:L.why==='pass'?(L.step?`Level ${D}: up ${L.step} from ${L.last}, because the last one felt ${L.act==null?'about 50':L.act}/100.`:`Level ${D}: same as last time, because it felt over 70/100.`):L.why==='miss'?`Level ${D}: same level as last time, since the goals weren’t all hit.`:L.why==='skip'?`Level ${D}: same level as the one you skipped.`:L.why==='back'?`Level ${D}: down ${-L.step} from ${L.last}, after two in a row that didn’t go to plan.`:L.why==='place'?`Level ${D}: the starting level set by placement week.`:L.why==='fade'?`Level ${D}: 10 below your hardest cleared level, dropping 5 a week since nothing was done for 21+ days.`:`Level ${D}: 10 below the hardest level you’ve cleared, which is as low as it goes.`}
/* candidates: templates not used in the last 8 weeks, versions that fit where he is and his time; asking out only in a shared setting, once per 2 weeks */
function socRank(t,cap,M){const SK0=socSk(),s=SCH(),B=socBank(),{sc,last}=socScore(t),all=socChAll(),used=new Set(all.filter(z=>z.sch&&z.d>=add(t,-s.noRepeat)&&z.d<t).map(z=>z.bid)),
    lastSet=last?(socVars(last)[+last.sv||0]||last).set:null,askOk=(M==='campus'||M==='event')&&!all.some(z=>z.sk==='askout'&&z.d<t&&pDays(z.d,t)<s.askGap),C=[];
  for(const b of B){const S0=sc[b.sk];if(!S0||S0.shut||used.has(b.id))continue;if(SK0[b.sk]&&SK0[b.sk].like&&!(socD()||{}).like)continue;if(b.sk==='askout'&&!all.every(z=>z.sk!=='askout'||z.d>=t||pDays(z.d,t)>=s.askGap))continue;let best=null;
    for(const v of socVars(b)){if(!(v.mode===M||!v.mode||v.mode==='any'))continue;if((+v.min||0)>cap)continue;
      const f=S0.P-.02*Math.abs((+v.diff||0)-S0.D)-(v.set&&v.set===lastSet?.05:0)+(v.mode===M?.02:0);if(!best||f>best.f)best={b,v,f,sk:b.sk}}
    if(best)C.push(best)}
  C.sort((a,z)=>z.f-a.f);const L=last&&last.sk,opt=[],sks=new Set();for(const c of C){if(c.sk===L&&C.some(z=>z.sk!==L))continue;if(sks.has(c.sk))continue;sks.add(c.sk);opt.push(c);if(opt.length===3)break}
  const need=Object.values(sc).filter(q=>!q.shut&&!(SK0[q.k]&&SK0[q.k].like&&!(socD()||{}).like)).sort((a,z)=>z.P-a.P).slice(0,3).filter(q=>!B.some(b=>b.sk===q.k&&Math.abs((+b.diff||0)-q.D)<=s.band&&socVars(b).some(v=>v.mode===M||!v.mode||v.mode==='any'))).map(q=>({sk:q.k,D:Math.round(q.D),mode:M}));
  return{opt,need,sc}}
function socWhyTxt(q,low){const SK=socSk()[q.k]||{},p=[];const parts=[['weak',q.weak*SCH().w.weak],['due',q.due*SCH().w.due],['lp',q.lp*SCH().w.lp],['fear',q.fear*SCH().w.fear]].sort((a,b)=>b[1]-a[1]).slice(0,2);
  for(const[k]of parts){if(k==='weak')p.push(low&&(SK.ar||[]).includes(low.n)?`it lifts ${low.n} (your weakest area)`:`it lifts your weaker areas`);else if(k==='due')p.push(q.idle==null?'you haven’t tried it yet':`it’s been ${q.idle} day${q.idle===1?'':'s'} since you practised it`);else if(k==='lp')p.push('you’re improving fast here');else p.push('it went better than you feared last time')}
  return p.join(' and ')}
function socEtxt(E){return E>=.8?'Set easier after a skip or a break':E<=.55?'Stretch day: about a 50/50 one':'Set for about a 70% chance'}
/* pure: what today's pick would be */
function socPickFor(t){const G=socGate(t);if(!G.ok)return{none:G.why};const M=socMode(t).mode,R=socRank(t,G.cap,M);
  if(!R.opt.length)return{none:'nofit',need:R.need,mode:M};const q=R.sc[R.opt[0].sk];
  return{opt:R.opt.map(c=>({id:c.b.id,v:c.v.i,sk:c.sk})),p:0,seen:0,E:Math.round(q.E*100)/100,D:Math.round(q.D),why:socWhyTxt(q,socScore(t).low),need:R.need,mode:M,at:new Date().toISOString()}}
/* the first open of the day saves the pick so it holds all day */
var socEnsuring=false;
function socEnsure(t){if(socEnsuring)return;t=t||todayKey();try{if(typeof wfEnsure==='function')wfEnsure(t)}catch(e){}const o=socD(),ps=pst();if(!o||!Array.isArray(o.bank)||!o.bank.length||!Object.keys(ps).length)return;if(t<SCH().from)return;
  ps.socSch=ps.socSch||{};if(ps.socSch[t])return;socEnsuring=true;try{SOCC=null;const r=socPickFor(t);
    for(const d in ps.socSch)if(pDays(d,t)>70)delete ps.socSch[d];ps.socSch[t]=r;put('panels/state',ps);SOCC=null;MRC=null}finally{socEnsuring=false}}
/* a guess at the next day that gets one, for the Next line (the real pick is made that morning) */
function socNextGuess(t){for(let k=1;k<=7;k++){const d=add(t,k),G=socGate(d,true);if(G.ok)return{d,guess:true}}return null}
/* this week's target and how each challenge went, as dots */
/* v31: this week's count (n of Q done), shared by the week row and the Main tab row */
function socWeekN(t){const s=SCH(),ws=monday(t),pre=add(ws,6)<s.from,{ix}=socIdx(),W=socChAll().filter(c=>c.d>=ws&&c.d<add(ws,7));if(pre&&!W.length)return null;
  const pf=pre?0:W.filter(c=>!c.sch&&c.d<s.from).length,Q=pre?W.length:Math.max(W.length,pf+socQuota(t)),dn=W.filter(c=>c.d<=t&&socOut(c,t,ix)==='done').length;return{dn,Q}}
/* the next 7 days: set or likely challenge days, rest days, paper days and busy days (likely days are a guess; each pick is made that morning) */
function socStrip(t){const s=SCH(),all=socChAll(),xs=[],r0=(pst().socSch||{})[t],out=[],ix=socIdx().ix;
  for(let k=0;k<7;k++){const d=add(t,k),dated=all.find(c=>c.d===d),ex=socExam(d),bl=socBusyLv(d);let st,lab;
    if(ex==='paper'){st='pa';lab='Paper'}
    else if(dated&&(k===0||!dated.sch)){const o=socOut(dated,t,ix);st=o==='done'?'dn':o==='skip'?'sk':'set';lab=(socSk()[dated.sk]||{}).n||'Set'}
    else if(d<s.from||!(socD()||{}).bank){st='rest';lab=''}
    else if(k===0&&r0&&r0.none){st=r0.none==='busy'||r0.none==='flow'?'bz':'rest';lab=r0.none==='busy'?'Moved':r0.none==='flow'?'Flow run':r0.none==='quota'?'Week done':'Rest'}
    else{const G=socGate(d,true,xs);if(G.ok){xs.push(d);st='lk';lab=(bl==='full'||ex==='eve'||G.cap<30)?'Short':'Likely'}else{st=G.why==='busy'||G.why==='flow'?'bz':'rest';lab=G.why==='busy'?(ex==='eve'?'Eve':'Busy'):G.why==='flow'?'Flow run':G.why==='quota'?'Week done':'Rest'}}
    if(bl&&st!=='pa')lab=lab||(bl==='full'?'Busy':'Light');
    out.push({d,st,lab,bl})}
  return out}
function socIsStretch(c){if(!c||!c.sch)return false;const r=(pst().socSch||{})[c.d];return!!(r&&+r.E&&+r.E<=.55)}
const SOPIN='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>';
const SOPEN='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
const SODN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function socDayLab(t,d){const k=pDays(t,d);return k===0?'Today':k===1?'Tomorrow':k>1&&k<7?SODN[new Date(d+'T12:00:00').getDay()]:fmtDM(d)}
/* a guess at the skill a future day will get (the real pick is made that morning) */
var socGC={};
function socGuessSk(d){const k=d+'|'+todayKey()+'|'+Object.keys(S.log||{}).length+'|'+JSON.stringify(pst().socMode||'')+'|'+((socD()||{}).bank||[]).length;if(k in socGC)return socGC[k];let v=null;
  try{const G=socGate(d,true);if(G.ok){const R=socRank(d,G.cap,socMode(d).mode);v=R.opt[0]?R.opt[0].sk:null}}catch(e){v=null}socGC={};socGC[k]=v;return v}
/* the week row: Mon to Sun, one mark per day; tap a day for what it holds */
function socWeekRow(t){if(!socD())return'';const ws=monday(t),all=socChAll(),ix=socIdx().ix,SK=socSk(),L=socStrip(t),SM={};for(const x of L)SM[x.d]=x;const N=socWeekN(t);
  if(!N&&!L.some(x=>x.st!=='rest'))return'';
  const cells=[];for(let k=0;k<7;k++){const d=add(ws,k),c=all.find(z=>z.d===d),nm=c?((SK[c.sk]||{}).n||''):'';let cls,cap;
    if(d>=t&&SM[d]){const x=SM[d];cls=x.st;cap=x.st==='pa'?'Paper day, no challenge':x.st==='dn'?nm+' · done':x.st==='sk'?nm+' · skipped':x.st==='set'?nm+(d===t?' · today':' · set'):x.st==='lk'?(x.lab==='Short'?'Likely a short one':'Likely a challenge day')+', picked that morning':x.st==='bz'?(x.lab==='Moved'?'Moved to a lighter day':'Busy, so no challenge'):x.lab==='Week done'?'This week’s challenges are done':'Rest day'}
    else if(socExam(d)==='paper'){cls='pa';cap='Paper day'}
    else if(c){const r=socOut(c,t,ix);cls=r==='done'?'dn':r==='skip'?'sk':r==='open'?'set':'rest';cap=nm+' · '+(r==='done'?'done':r==='skip'?'skipped':r==='open'?'still open':r==='excused'?'excused, paper day':'no chance')}
    else{cls='rest';cap='Rest day'}
    const dl=SODN[new Date(d+'T12:00:00').getDay()];cap=dl+' '+fmtDM(d)+' · '+cap;
    cells.push(`<button class="swd ${cls}${d===t?' tod':''}" data-soday="${esc(cap)}" aria-label="${esc(cap)}" aria-pressed="false"><span>${dl}</span>${cls==='pa'?SOPEN:'<i></i>'}</button>`)}
  return `<div class="sowr"><div class="swh"><span>This week</span>${N?`<b>${N.dn} of ${N.Q} done</b>`:''}</div><div class="swg">${cells.join('')}</div><p class="swcap" aria-live="polite">Filled done · slashed skipped · dashed likely · pen paper. Tap a day.</p></div>`}
function socNoneTxt(r,t){if(!r||!r.none)return'';const Q=socQuota(t),W=socWeekN(t),wk=W?`; ${W.dn} of ${W.Q} done this week.`:'.';return{eq:'Today’s emergency quest on Main is your Social challenge, so there’s no second one.',spacing:'Nothing today. Challenges are spaced out so each one lands'+wk,quota:`You’ve had this week’s ${Q}. A new week starts on Monday.`,busy:(socExam(add(t,1))==='paper'?'Paper tomorrow':'Full day')+', so today’s challenge moves to a lighter day this week.',flow:'A White Room flow run is set for today, so the challenge moves to a free day this week.'}[r.none]||''}
function socPlaceChip(t){const M=socMode(t);return `<button class="soplc${M.own?' own':''}" data-soplace aria-label="Where you are today: ${esc(socModeN(M.mode))}. Tap to change">${SOPIN}<span>${esc(socModeN(M.mode))} · ${M.own?'you set':'from your plan'}</span></button>`}
/* v32: one quote per skill, from the show's season 1 episode titles */
var SOQ=[["What is evil? Whatever springs from weakness.","Nietzsche"],["It takes great talent and skill to conceal one’s talent and skill.","La Rochefoucauld"],["Man is an animal that makes bargains.","Adam Smith"],["We should not be upset that others hide the truth from us, when we so often hide it from ourselves.","La Rochefoucauld"],["Hell is other people.","Sartre"],["Nothing is as dangerous as an ignorant friend; a wise enemy is to be preferred.","La Fontaine"],["Man is condemned to be free.","Sartre"],["Every man has in himself the most dangerous traitor of all.","Kierkegaard"],["What people commonly call fate is mostly their own stupidity.","Schopenhauer"]];
function socQuoteHTML(k){k=String(k||'');let h=0;for(let i=0;i<k.length;i++)h=(h*31+k.charCodeAt(i))>>>0;const q=SOQ[h%SOQ.length];return `<p class="soqt">“${esc(q[0])}” <span>${esc(q[1])}</span></p>`}
/* bottom sheets: one at a time, × or Back closes */
var socSh=null;
function socSheet(title,sub,html){const w0=document.getElementById('sosheet');if(w0)w0.remove();const w=document.createElement('div');w.id='sosheet';w.className='shov';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label',title);
  w.innerHTML=`<div class="shw"><div class="shh"><div><b>${esc(title)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div><button class="shx" data-shx aria-label="Close">×</button></div><div class="shb">${html}</div></div>`;
  document.body.appendChild(w);socSh=w;try{if(!(history.state&&history.state.sosh))history.pushState({sosh:1},'')}catch(e){}
  w.addEventListener('click',e=>{if(e.target===w||e.target.closest('[data-shx]'))socShClose()});const x=w.querySelector('.shx');if(x&&x.focus)x.focus({preventScroll:true})}
function socShClose(){const w=socSh||document.getElementById('sosheet');if(!w)return;w.remove();socSh=null;if(socPick){socPick=null;const d=$('#mdos');if(d)d.outerHTML=dosHTML()}try{if(history.state&&history.state.sosh)history.back()}catch(e){}}
window.addEventListener('popstate',()=>{if(socSh){socSh.remove();socSh=null;if(socPick){socPick=null;const d=$('#mdos');if(d)d.outerHTML=dosHTML()}}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&socSh)socShClose()});
function socPlanSheet(id){return `<div class="sof"><small>When will you do it?</small><div class="sowh"><span>When</span><input id="so-when" maxlength="80" placeholder="I’m at dinner tonight" aria-label="When will you do it"><span>, I’ll do it.</span></div><p class="snote">A set moment makes you far likelier to follow through.</p>
    <small>How uncomfortable will it be?</small><input type="range" min="0" max="100" step="5" value="50" id="so-pre" aria-label="Expected discomfort"><div class="sorl"><span>Easy</span><span>Dread</span></div>
    <small>What are you afraid will happen?</small><div class="soch">${SOFEAR.map((f,j)=>`<button class="sch" data-sofear="${j}" aria-pressed="false">${esc(f)}</button>`).join('')}</div>
    <button class="btn shgo" data-sopre="${esc(id)}">Lock it in</button><button class="lnk shsk" data-soopen="${esc(id)}">Skip planning, just log it later</button></div>`}
function socWhySheet(id){const t=todayKey(),c=socChAll().find(z=>z.id===id);if(!c)return'';const SK=socSk(),sk=SK[c.sk]||{},VN=socVarNow(c,t),V=VN.cur.v,r=VN.sch?VN.sch.r:null,tr=wrTrait(c.trait);
  let q=null,low=null;try{const S0=socScore(c.d<=t?c.d:t);q=S0.sc[c.sk]||null;low=S0.low}catch(e){}
  const E=r&&+r.E?+r.E:q?q.E:.7,dv=`${socDiff(V.diff)} · ${Math.round(+V.diff||0)}${q?`, your rating ${Math.round(q.R)}`:''}.`;
  const DLN=['Whose reaction','Chance of a no','How much of you','How live','Who carries it'],dial=Array.isArray(V.dial)&&V.dial.length===5?`<p class="shd">Rated ${Math.round(+V.diff||0)}: ${V.dial.map((n,i)=>DLN[i].toLowerCase()+' '+n).join(', ')} (each 0 to 4).</p>`:'';
  if(q&&q.lv&&VN.sch)return socWhyLv(c,V,q,sk,dial);
  let h=`<p class="shp">${VN.sch?(E>=.8?`Set easier after a skip or a break, for about an <b>${Math.round(E*100)}% chance</b> of going well.`:E<=.55?'Stretch day: about a <b>50/50 chance</b> of going well. Going through with it counts, whatever happens.':`Set for about a <b>${Math.round(E*100)}% chance</b> of going well.`):(c.why?esc(c.why):'Set by the Saturday research for this week.')} ${esc(dv)}</p>${dial}`;
  if(VN.sch&&q){const H=((socCalc().st[c.sk]||{}).hist||[]).filter(e=>!e.comp),fl=H.filter(e=>e.done&&e.o&&e.o.pre!=null&&e.o.act!=null);
    const R=[['weak',low&&(sk.ar||[]).includes(low.n)?'Lifts your weakest area':'Lifts your weaker areas',low&&(sk.ar||[]).includes(low.n)?`${low.n} is your lowest area`:'Your areas are level, so it builds them evenly'],
      ['due','Overdue',q.idle==null?'Never tried':`${q.idle} day${q.idle===1?'':'s'} since you practised it`],
      ['lp','Room to grow',H.length?(q.lp>=.5?'Your rating is rising here':'Your rating is rising slowly'):'No results yet'],
      ['fear','Fear gap',fl.length?(q.fear>.5?'It felt easier than you feared':'About as hard as you expected'):'Log a few first'],
      ['fresh','Fresh',q.fresh>=1?'Not picked lately':q.fresh>0?'Picked recently':'Same skill as last time']];
    h+=`<div class="shrs">${R.map(x=>`<div class="shr"><div><b>${x[1]}</b><small>${esc(x[2])}</small></div><i style="--w:${Math.round(Math.max(0,Math.min(1,q[x[0]]))*100)}%"></i></div>`).join('')}</div>`}
  const cap=x=>String(x||'').charAt(0).toUpperCase()+String(x||'').slice(1),tags=[V.set?esc(cap(V.set)):'',tr?esc((tr.from||'')+' · '+tr.t):''].filter(Boolean);if(tags.length)h+=`<div class="sob">${tags.map(x=>`<em>${x}</em>`).join('')}</div>`;
  if((V.pts||[]).length)h+=`<small class="shk">It went well if</small><ul class="sop">${V.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`;
  const sb0=((socD()||{}).subs||[]).find(b=>b.id===sk.sub),rs=[sk.sn?sk.an+' › '+sk.sn+' › '+sk.n+'.':(sk.ar||[]).length?'Raises '+sk.ar.join(' · ')+'.':'',sb0&&sb0.d?sb0.d:(c.why&&c.d<=t&&!VN.sch?'':V.why||c.why||'')].filter(Boolean).join(' ');if(rs)h+=`<p class="sow">${esc(rs)}</p>`;
  return h}
function socPlaceSheet(){const t=todayKey(),M=socMode(t),L=logOf(t).soc||{},st=Object.keys(L).some(k=>k.endsWith('~'+t))||Object.keys(pst().socPre||{}).some(k=>k.endsWith('~'+t)),nm={home:'Home',campus:'Campus',travel:'Travelling',event:'At an event'};
  return `<p class="shp">Your plan says ${esc(nm[M.plan]||socModeN(M.plan))} today. ${st?'Today’s challenge stays as it is, since you’ve started it.':'Change it if the plan is wrong; today’s challenge re-picks to fit.'}</p><div class="shl">${SOMODES.map(m=>`<button class="shi" data-somode="${m[0]}" aria-pressed="${M.mode===m[0]}"><span>${nm[m[0]]}</span>${m[0]===M.plan?'<small>from plan</small>':''}</button>`).join('')}</div>`}
function socIdleHTML(N,t,ed){const n=N.next,r=N.pick,SK=socSk(),nt=socNoneTxt(r,t);
  const lab=N.paper?'Paper day':r&&r.none==='eq'?'Emergency quest':r&&r.none==='busy'?'Moved':r&&r.none==='quota'?'Week done':'Rest day';
  let h=`<div class="soa idle"><div class="soh"><span class="sohl">Social</span><i class="sohr"></i><em class="sopl">${lab}</em></div>`;
  h+=N.paper?'<p class="sorst">Paper day. No challenge today, and nothing counts as skipped.</p>':nt?`<p class="sorst">${esc(nt)}</p>`:'<p class="sorst">Nothing today.</p>';
  if(r&&r.none==='nofit')h+='<p class="sopa">Nothing in your bank fits where you are today. The Saturday research adds some.</p>';
  if(n){const k=n.guess?socGuessSk(n.d):n.sk,nm=k?((SK[k]||{}).n||''):'';h+=`<div class="sonx"><span>Next</span><b>${esc(socDayLab(t,n.d))}${nm?' · '+esc(nm):''}</b>${n.guess?'<em>likely</em>':''}</div>`;if(!n.guess)h+=`<p class="snote">${esc(socVarNow(n,n.d).cur.v.t)}</p>`}
  else if(t<add(SCH().from,-7))h+='<p class="snote">The Saturday research sets next week’s challenges.</p>';
  h+=socWeekRow(t);if(ed&&t>=add(SCH().from,-7))h+=`<div class="soc">${socPlaceChip(t)}</div>`;
  return h+socDoneToday()+'</div>'}
function socAssignHTML(){const o=socD();if(!o)return'';const t=todayKey(),N=socNow(),SK=socSk(),ps=pst(),pre=(ps.socPre||{}),ed=editable(t);
  if(!N.cur)return socIdleHTML(N,t,ed);
  const c=N.cur,sk=SK[c.sk]||{n:c.sk},VN=socVarNow(c,t),V=VN.cur.v,P=pre[c.id]||null,open=socOpen===c.id,lateBy=pDays(c.d,t),ex=socExam(t),M=socMode(t),STR=socIsStretch(c);
  const lab=STR?'Social · stretch day':lateBy>0?'Social · from '+fmtDM(c.d):'Social · today',pill=(STR?'Stretch · ':'')+(V.fun?'Fun · ':'')+['Level '+Math.round(+V.diff||0),V.min?Math.round(V.min)+' min':''].filter(Boolean).join(' · '),ar=sk.ar||[],lw=(socCalc().lowSole||{}).n,a1=lw&&ar.includes(lw)?lw:sk.an&&ar.includes(sk.an)?sk.an:ar[0];
  let h=`<div class="soa${STR?' stretch':''}" id="msoa"><div class="soh"><span class="sohl">${esc(lab)}</span><i class="sohr"></i><em class="sopl">${esc(pill)}</em></div>
    ${socQuoteHTML(c.sk)}<div class="sohd">${sk.sn?`<small class="sotr">${esc(sk.an)} › ${esc(sk.sn)} · <button class="sotl2" data-soseelad="${esc(c.sk)}">See on tree</button></small>`:''}<h3 class="sotl">${esc(sk.n)}</h3>${V.who?`<small class="sowho">${V.who==='new'?'With someone you’ve met recently':'With a stranger'}</small>`:''}<p class="sot">${esc(V.t)}</p>${STR?'<p class="sostl">Going through with it counts, whatever happens.</p>':''}</div>
    <div class="soc">${ed?socPlaceChip(t):`<span class="soch1">${SOPIN}${esc(socModeN(M.mode))}</span>`}${a1?`<span class="soch1">Raises ${esc(a1)}${ar.length>1?' +'+(ar.length-1):''}</span>`:''}</div>
    ${ex==='eve'?'<p class="sopa">Paper tomorrow, so this is the short version.</p>':''}${VN.cur.fit?'':`<p class="sopa">No ${esc(socModeN(M.mode))} version this time. This is the closest one.</p>`}
    ${V.exit?`<p class="sox"><b>Easy exit:</b> ${esc(V.exit)}</p>`:''}`;
  if(lateBy>0){const dl=socDue(c.d,SOC());h+=`<p class="sol">${dl===t?'Last day to log it; after today it counts as skipped.':'Still open. Log it by '+esc(fmtDM(dl))+' or it counts as skipped.'}</p>`}
  if(!ed)return h+socWeekRow(t)+'</div>';
  const sn=VN.sch?VN.sch.n:VN.O.length,sp=VN.sch?VN.sch.p:VN.p,swap=sn>1?`<button class="sob2" data-soswap="${esc(c.id)}" aria-label="Swap for another option, now ${sp+1} of ${sn}">Swap · ${sp+1}/${sn}</button>`:'',why=`<button class="soq" data-sowhy="${esc(c.id)}" aria-label="Why this one">?</button>`;
  if(!P&&!open)h+=`<div class="soac"><button class="btn sogo" data-soplan="${esc(c.id)}">Plan it</button>${swap}${why}</div>`;
  else{if(P)h+=`<p class="sopr">${P.when?`When ${esc(P.when)}, you’ll do it. `:''}You predicted <b>${P.pre}</b> discomfort${P.fear?` · fear: ${esc(P.fear)}`:''}</p>`;
    const sts=[['done','Done'],['skip','Skipped']];if(VN.seenAll)sts.push(['none','No chance']);
    h+=`<div class="sof" data-socur="${esc(c.id)}"><div class="sofh"><small>How did it go?</small><div class="soac sm">${swap}${why}</div></div><div class="sost">${sts.map(s=>`<button class="sch" data-sost="${s[0]}" aria-pressed="false">${s[1]}</button>`).join('')}</div>
     ${VN.seenAll?'':`<p class="snote">Can’t do it where you are? Swap first. No chance shows up once you’ve seen every ${VN.sch?'option':'version'}.</p>`}
     <div class="sodn" hidden>${(V.pts||[]).length?`<small>Which of these did you hit?</small>${V.pts.map((p,j)=>`<label class="sopc"><input type="checkbox" data-sohit="${j}"><span>${esc(p)}</span></label>`).join('')}`:''}
      <small>How uncomfortable was it really?</small><input type="range" min="0" max="100" step="5" value="${P?P.pre:50}" id="so-act" aria-label="Actual discomfort"><div class="sorl"><span>Easy</span><span>Dread</span></div>
      ${P&&P.fear?`<small>Did “${esc(P.fear)}” happen?</small><div class="soch">${[['y','Yes'],['p','Partly'],['n','No']].map(x=>`<button class="sch" data-socame="${x[0]}" aria-pressed="false">${x[1]}</button>`).join('')}</div>`:''}
      <small>One lesson</small><input id="so-les" maxlength="200" placeholder="${esc(c.cmp||'What would you do differently next time?')}" aria-label="One lesson"></div>
     <p class="snote sonc" hidden>No chance means the situation never came up. It doesn’t count either way.</p>
     <div class="sobt"><button class="btn" data-sosave="${esc(c.id)}" disabled>Save</button></div></div>`}
  return h+socWeekRow(t)+socDoneToday()+'</div>'}

/* Up next: the five skills the scheduler most wants; one plain reason and one bar each */
function socWhyLv(c,V,q,sk,dial){let h=`<p class="shp">${esc(socLvTxt(q.lv))}</p>${dial}`;
  if((V.pts||[]).length)h+=`<small class="shk">It went well if</small><ul class="sop">${V.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`;
  const o=socD(),sb=((o&&o.subs)||[]).find(b=>b.id===sk.sub);h+=`<p class="sow">${esc([sk.sn?sk.an+' › '+sk.sn+' › '+sk.n+'.':'',sb&&sb.d?sb.d:(V.why||c.why||'')].filter(Boolean).join(' '))}</p>`;return h}
function socUpHTML(){const t=todayKey();if(!(socD()||{}).bank)return'';const{sc}=socScore(t),SK=socSk(),w=SCH().w,L=Object.values(sc).filter(q=>!q.shut&&!((SK[q.k]||{}).like&&!(socD()||{}).like)).sort((a,z)=>z.P-a.P).slice(0,5);if(!L.length)return'';const mx=Math.max(...L.map(q=>q.P))||1;
  const LS=socCalc().lowSole,why=q=>{const k=['weak','due','lp','fear'].map(p=>[p,q[p]*w[p]]).sort((a,b)=>b[1]-a[1])[0][0],ar=(SK[q.k]||{}).ar||[];return k==='weak'?(ar.length>=3?'Feeds '+ar.length+' areas':LS&&ar.includes(LS.n)?'Lifts your weakest area':'Feeds your weaker areas'):k==='due'?(q.idle==null?'Not tried yet':'Overdue · '+q.idle+'d'):k==='lp'?'Rising fast':'Fear gap is big'};
  return `<div class="dup"><div class="duph"><small>Up next</small><span>Bar = how likely it’s picked</span></div><ol>${L.map((q,i)=>`<li><button class="dupr" data-sosk="${esc(q.k)}"><span class="dupn">${i+1}</span><span class="dupt"><b>${esc((SK[q.k]||{}).n||q.k)}</b><small>${esc(why(q))} · level ${Math.round(q.D)}</small></span><span class="dupb"><i style="width:${(q.P/mx*100).toFixed(0)}%"></i></span></button></li>`).join('')}</ol></div>`}
function socTxt(c,o){return((socVars(c)[+(o&&o.v)||0])||c).t||''}
function socDoneToday(){const t=todayKey(),L=logOf(t).soc||{},ids=Object.keys(L);if(!ids.length)return'';const all=socChAll();
  return ids.map(id=>{const c=all.find(x=>x.id===id),o=L[id];if(!c)return'';return `<div class="sodt"><span>${o.st==='done'?'Logged':o.st==='skip'?'Skipped':'No chance'} · ${esc(socTxt(c,o).slice(0,70))}${socTxt(c,o).length>70?'…':''}</span><button class="lnk" data-soundo="${esc(id)}">Undo</button></div>`}).join('')}
/* the Dossier: one star per skill on two rings, grouped by home area; the radar shows the areas; tap an area to light the skills that feed it */
/* v33.2 (rungs; v34 draws them as a tree, see socTreeHTML). Top: the capstone strip (six skill ranks, a tick at D, the Romance road). Then one row per skill;
   tapping a row opens its sub-skills, each a ladder of abilities from the bottom rung up. Rung state: mastered 80+, solid 60+, cleared (passed once),
   next (the lowest open rung not yet cleared), open, locked (with what opens it). No radar, no star map. */
function socBest(X){const c=SOC();return Math.max(0,...(X.hist||[]).filter(e=>e.done&&!e.comp&&e.s>=c.lvPass).map(e=>+e.dff||0))}
function socRung(k,x,NX,SK,o){const X=x.st[k]||{hist:[],n:0},b=socBest(X),z=(o.skills||[]).find(y=>y.id===k)||{},lk=(z.like&&!o.like)||NX[k]===false;
  const st=SK[k].auto?'r-auto':b>=80?'r-mas':b>=60?'r-sol':b>0?'r-clr':lk?'r-lck':'r-opn';return{k,b,st,lk,tried:X.n>0,z}}
function socOpensTxt(r,SK,o){const z=r.z;if(z.cap&&!o.like)return'Opens once you’ve told Claude there’s someone you like';if(z.like&&!o.like)return'Opens when there’s someone you like';
  if(z.capMin)return'Opens at rank D in all six skills';if(z.after&&SK[z.after])return'Opens after '+SK[z.after].n+(SK[z.after].an&&SK[z.after].an!==SK[r.k].an?' ('+SK[z.after].an+')':'');return'Opens after the rung below'}
function dosHTML(){const o=socD();if(!o)return'';const x=socCalc(),c=SOC(),C=pc(),SK=socSk(),v=Math.round(x.v),NX=socNextOk(x);let sc=null;try{sc=socScore(todayKey()).sc}catch(e){}
  const tree=socTreeV?socBranchHTML(socTreeV,x,o,SK,NX,sc):socTreeHTML(x,o,SK);socTreeAnim=false;
  return `<div class="dos" id="mdos"><div class="dosh"><div class="dph">${pImg(C&&C.mind?C.mind.photo:'')}</div><div><small>Student file · Social Contribution</small><b>${grade(v)}</b><em>${v} / 100</em></div></div>
    ${tree}
    ${socUpHTML()}${x.capped?`<p class="dcn">${esc(x.low.n)} is capping you at ${Math.round(x.low.v+c.cap)}. Raise your weakest skill to lift the rest.</p>`:''}
    <div class="dsts"><div><b>${Math.round(x.mastery)}</b><span>Mastery</span></div><div><b>${Math.round(x.practice)}</b><span>Practice</span></div><div><b>${x.gap==null?'–':(x.gap>0?'+':'')+Math.round(x.gap)}</b><span>Fear gap${x.gapN?' · '+x.gapN:''}</span></div>${x.cameN?`<div><b>${x.cameY}/${x.cameN}</b><span>Fears came true</span></div>`:''}</div>
    ${x.gap!=null?`<p class="snote">${x.gap>0?`On average it felt ${Math.round(x.gap)} points easier than you feared.`:x.gap<0?`On average it felt ${Math.round(-x.gap)} points harder than you expected.`:'Your predictions are spot on.'}</p>`:''}
    ${socIntHTML()}</div>`}
function socArHTML(id){const o=socD(),x=socCalc(),a=(o.areas||[]).find(y=>y.id===id),A=x.areas.find(y=>y.id===id),SK=socSk();if(!a||!A)return'';
  if(x.subs&&x.subs.length){const L=x.subs.filter(b=>b.ar===id);return `<div class="dsk"><div class="dskh"><b>${esc(a.n)}</b><em>${Math.round(A.v)}</em></div><small class="dskf">The average of its sub-skills</small><ul class="dsal">${L.map(b=>`<li data-sosub="${esc(b.id)}"><span>${esc(b.n)}</span><i>${b.lock?'Locked':b.ks.length+' abilities'}</i><b>${b.lock?'–':Math.round(b.v)}</b></li>`).join('')}</ul></div>`}const M=socMix(a);
  const ks=Object.keys(M).filter(k=>SK[k]).sort((p,q)=>(+M[q]||0)-(+M[p]||0)||x.st[p].v-x.st[q].v);
  return `<div class="dsk"><div class="dskh"><b>${esc(a.n)}</b><em>${Math.round(A.v)}</em></div><small class="dskf">Fed by these skills · main drivers count double</small>
    <ul class="dsal">${ks.map(k=>`<li data-sosk="${esc(k)}"><span>${esc(SK[k].n)}</span><i>${(+M[k]||0)>=2?'●●':'●'}</i><b>${Math.round(x.st[k].v)}</b></li>`).join('')}</ul></div>`}
function socAfterTxt(k,SK){const z=((socD()||{}).skills||[]).find(y=>y.id===k)||{};return z.after&&SK[z.after]?' · opens after '+SK[z.after].n:' · opens after the one above'}
function socSubHTML(id){const x=socCalc(),b=(x.subs||[]).find(y=>y.id===id),SK=socSk(),NXS=socNextOk(x);if(!b)return'';const an=((socD()||{}).areas||[]).find(a=>a.id===b.ar);
  if(b.lock)return `<div class="dsk"><div class="dskh"><b>${esc(b.n)}</b><em>–</em></div><small class="dskf">${esc((an?an.n+' · ':'')+b.lockTxt)}</small>${b.src?`<p class="dskd">${esc(b.src)}</p>`:''}</div>`;
  return `<div class="dsk"><div class="dskh"><b>${esc(b.n)}</b><em>${Math.round(b.v)}</em></div><small class="dskf">${esc((an?an.n+' · ':'')+'the average of its abilities')}</small>${b.src?`<p class="dskd">From ${esc(b.src)}.</p>`:''}
    <ul class="dsal">${b.ks.map(k=>`<li data-sosk="${esc(k)}"><span>${esc(SK[k].n)}${SK[k].like&&!(socD()||{}).like?' · opens when you like someone':NXS[k]===false?socAfterTxt(k,SK):''}</span><i>${x.st[k].n?x.st[k].n+' done':'not tried'}</i><b>${Math.round(x.st[k].v)}</b></li>`).join('')}</ul></div>`}
function socSkHTML(id){const x=socCalc(),X=x.st[id],SK=socSk()[id];if(!X||!SK)return'';const last=X.hist.slice(-5).reverse(),AL=socSk(),o=socD()||{},L=o.skills||[],i=L.findIndex(z=>z.id===id),me=L[i]||{},prev=i>0&&L[i-1].sub===me.sub?L[i-1]:null,nxt=L[i+1]&&L[i+1].sub===me.sub?L[i+1]:null;
  const fromL=[prev,me.after?L.find(z=>z.id===me.after):null].filter(Boolean),toL=[nxt].concat(L.filter(z=>z.after===id)).filter(Boolean),nm=z=>AL[z.id]?AL[z.id].n+(AL[z.id].an!==SK.an?' ('+AL[z.id].an+')':''):'';
  return `<div class="dsk"><div class="dskh"><b>${esc(SK.n)}</b><em>${Math.round(X.v)}</em></div><small class="dskf">${esc(SK.auto?'Moves with every challenge you log':SK.sn?SK.an+' › '+SK.sn:'Raises '+(SK.ar||[SK.an]).join(' · '))}</small>${SK.d?`<p class="dskd">${esc(SK.d)}</p>`:''}
    ${me.capMin?'<p class="dskd">Opens at rank D in all six skills, once you’ve told Claude there’s someone you like.</p>':''}<div class="dskr"><span>Best cleared ${socBest(X)||'–'}</span><span>${X.last?(X.idle===0?'Practised today':X.idle+' day'+(X.idle===1?'':'s')+' since practice'):'Not practised yet'}</span>${X.fading?'<span class="fd">Fading</span>':''}</div>
    ${last.length?`<ol class="dskl">${last.map(e=>`<li><span>${esc(fmtDM(e.d))}</span><span>${esc(socTxt(e.ch,e.o))}</span><b class="${e.R1>=e.R0?'up':'dn'}">${e.R1>=e.R0?'+':''}${(Math.round((e.R1-e.R0)*10)/10)}</b></li>`).join('')}</ol>`:''}</div>`}
/* Student Council interview: Friday to Sunday, one question about a challenge he logged as done this week */
function socIntPick(){const t=todayKey(),dw=new Date(t+'T12:00:00').getDay();if(dw!==5&&dw!==6&&dw!==0)return null;const ws=monday(t),{ix,iv}=socIdx();
  const done=socChAll().filter(c=>{const l=ix[c.id];return l&&l.o&&l.o.st==='done'&&l.k>=ws&&l.k<=t&&!iv[c.id]});return done.length?done[done.length-1]:null}
function socIntHTML(){const c=socIntPick();if(!c||!editable(todayKey()))return'';
  return `<div class="soi"><div class="soih"><small>Student Council interview</small><span>${esc(fmtDM(socLog(c.id).k))}</span></div><p class="sot">You logged: ${esc(socTxt(c,(socLog(c.id)||{}).o))}</p><p class="soiq">${esc(c.q||'What exactly did you say first, and what did they say back?')}</p>
    <textarea id="soi-a" maxlength="400" rows="3" placeholder="Answer in your own words" aria-label="Interview answer"></textarea><div class="sobt"><button class="btn" data-soint="${esc(c.id)}">Answer</button><button class="lnk" data-socant="${esc(c.id)}">I can’t answer</button></div><p class="snote">Can’t answer means the log is set aside and doesn’t count.</p></div>`}
/* Special Exam notice: once per new set of challenges */
function socNotice(){try{requestAnimationFrame(socSpy)}catch(e){}const o=socD();if(!o||!o.week||view!=='mind')return;const ps=pst(),key=o.week+'|'+(o.kind||'special');if(ps.socSeen===key)return;const t=todayKey(),L=socChAll().filter(c=>!c.sch&&c.d>=o.week&&c.d>=add(t,-SOC().late));if(!L.length)return;
  ps.socSeen=key;put('panels/state',ps);const SK=socSk(),ttl=o.kind==='entrance'?'ENTRANCE EXAM':o.kind==='placement'?'PLACEMENT WEEK':'SPECIAL EXAM';try{SFX.play('alarm')}catch(e){}
  const x=document.createElement('div');x.className='sox-ov';x.setAttribute('role','dialog');x.setAttribute('aria-label',ttl);
  x.innerHTML=`<div class="soxw"><div class="soxt"><b style="--n:${ttl.length}">${ttl}</b></div>${o.focus?`<p class="soxf">${esc(o.focus)}</p>`:''}<ol>${L.map(c=>`<li><span>${esc(fmtDM(c.d))} · ${esc((SK[c.sk]||{}).n||'')}</span><b>${esc(c.t)}</b>${c.why?`<small>${esc(c.why)}</small>`:''}</li>`).join('')}</ol><button class="btn" data-soxclose>Understood</button></div>`;
  document.body.appendChild(x);x.addEventListener('click',e=>{if(e.target.closest('[data-soxclose]')||e.target===x)x.remove()})}
/* the reveal after a save: the star flares, the rating moves, the prediction is checked */
function socReveal(id,before){SOCC=null;MRC=null;const x=socCalc(),c=socChAll().find(y=>y.id===id);if(!c)return;socBloom=c.sk;setTimeout(()=>{if(socBloom===c.sk)socBloom=null},6000);const X=x.st[c.sk],SK=socSk()[c.sk],e=X.hist.find(h=>h.ch.id===id),o=(socLog(id)||{}).o||{};
  const a=Math.round(before.R),b=Math.round(X.R),best=X.R>before.best+.05&&o.st==='done';
  try{SFX.play(best?'rank':o.st==='done'?'clear':'hit')}catch(er){}
  if(PCALM()){toast(`${esc(SK.n)} ${a} → <b>${b}</b>`);return}
  const v=document.createElement('div');v.className='sorv'+(b>=a?' up':' dn');v.setAttribute('aria-live','polite');
  v.innerHTML=`<div class="sorw"><i class="flare"></i><small>${esc(SK.an)}</small><b>${esc(SK.n)}</b><div class="sorn"><span>${a}</span><em>→</em><span class="n">${b}</span></div>${o.st==='done'&&o.pre!=null&&o.act!=null?`<p>You expected ${o.pre}. It was ${o.act}.</p>`:''}${best?'<div class="sorb">Record updated</div>':''}<small class="tap">Tap to close</small></div>`;
  document.body.appendChild(v);const kill=()=>v.remove();v.addEventListener('click',kill);setTimeout(kill,5200)}
function socTileRow(){const o=socD();if(!o)return'';const N=socNow(),t=todayKey(),lg=logOf(t).soc&&Object.keys(logOf(t).soc).length,W=socWeekN(t),wk=W?` · ${W.dn}/${W.Q} this week`:'',SK=socSk();
  if(!N.cur&&!lg){const nx=N.next;if(!nx||pDays(t,nx.d)>7)return'';const k=nx.guess?socGuessSk(nx.d):nx.sk,nm=k?((SK[k]||{}).n||''):'';return `<div class="trw"><span>Social</span><div class="tsg"><i></i></div><small>${nm?esc(nm)+' · ':''}${esc(socDayLab(t,nx.d))}${nx.guess?' · likely':''}${wk}</small></div>`}
  const c=N.cur;return `<div class="trw${c?' bad':''}"><span>Social</span><div class="tsg"><i class="${c?'':'on'}"></i></div><small>${c?esc((SK[c.sk]||{}).n||'')+' · today':'Logged today'}${wk}</small></div>`}
/* header tabs: light the section on screen */
var socSpyQ=false;function socSpy(){const p=document.getElementById('phud');if(!p)return;const B=[...p.querySelectorAll('[data-jump]')];if(!B.length)return;let cur=null,top=-1e9;
  for(const b of B){const el=document.querySelector(b.dataset.jump);if(!el)continue;const y=el.getBoundingClientRect().top;if(y<150&&y>top){top=y;cur=b}}if(!cur)cur=B[0];B.forEach(b=>b.classList.toggle('on',b===cur))}
window.addEventListener('scroll',()=>{if(socSpyQ)return;socSpyQ=true;requestAnimationFrame(()=>{socSpyQ=false;socSpy()})},{passive:true});
document.addEventListener('click',e=>{const box=e.target.closest('#v-mind,#sosheet');if(!box)return;
  const pl=e.target.closest('[data-soplan]');if(pl){socSheet('Plan it','About 20 seconds',socPlanSheet(pl.dataset.soplan));SFX.play('hit');return}
  const wy=e.target.closest('[data-sowhy]');if(wy){socSheet('Why this one','',socWhySheet(wy.dataset.sowhy));SFX.play('hit');return}
  const pc=e.target.closest('[data-soplace]');if(pc){socSheet('Where are you today?','',socPlaceSheet());SFX.play('hit');return}
  const dy=e.target.closest('[data-soday]');if(dy){const R=dy.closest('.sowr');if(R){R.querySelectorAll('[data-soday]').forEach(b=>b.setAttribute('aria-pressed',b===dy?'true':'false'));const cp=R.querySelector('.swcap');if(cp)cp.textContent=dy.dataset.soday}SFX.play('hit');return}
  const sj=e.target.closest('[data-socjump]');if(sj){const d=$('#mdos');if(d){d.scrollIntoView({behavior:PCALM()?'auto':'smooth',block:'start'});SFX.play('hit')}return}
  const f=e.target.closest('[data-sofear]');if(f){const on=f.getAttribute('aria-pressed')!=='true';f.parentNode.querySelectorAll('[data-sofear]').forEach(b=>b.setAttribute('aria-pressed','false'));f.setAttribute('aria-pressed',on?'true':'false');SFX.play('hit');return}
  const pr=e.target.closest('[data-sopre]');if(pr){const id=pr.dataset.sopre,v=+(($('#so-pre')||{}).value||50),fb=document.querySelector('[data-sofear][aria-pressed="true"]'),ps=pst();ps.socPre=ps.socPre||{};
    for(const k in ps.socPre)if(!socChAll().some(c=>c.id===k)||socLog(k))delete ps.socPre[k];
    const wh=(($('#so-when')||{}).value||'').replace(/\s+/g,' ').trim().replace(/^when\s+/i,'').replace(/[,.]?\s*i[’']?ll do it\.?$/i,'').slice(0,80);ps.socPre[id]={pre:v,fear:fb?SOFEAR[+fb.dataset.sofear]:''};if(wh)ps.socPre[id].when=wh;put('panels/state',ps);socOpen=id;socShClose();SFX.play('sys');render();return}
  const md=e.target.closest('[data-somode]');if(md){const t=todayKey(),ps=pst(),m=md.dataset.somode,M=socMode(t);if(m===M.plan)delete ps.socMode;else ps.socMode={mode:m,at:t};ps.socAlt={};if(ps.socSch&&ps.socSch[t]){const L=logOf(t).soc||{},st=Object.keys(L).some(k=>k.endsWith('~'+t))||Object.keys(ps.socPre||{}).some(k=>k.endsWith('~'+t));if(!st)delete ps.socSch[t]}SOCC=null;put('panels/state',ps);socShClose();SFX.play('hit');render();return}
  const sw=e.target.closest('[data-soswap]');if(sw){const id=sw.dataset.soswap,ch=socChAll().find(c=>c.id===id);if(!ch)return;
    if(ch.sch){const ps=pst(),r=(ps.socSch||{})[ch.d];if(!r||!r.opt||r.opt.length<2)return;r.p=((+r.p||0)+1)%r.opt.length;r.seen=Math.max(+r.seen||0,r.p);if(ps.socPre)delete ps.socPre[id];socOpen=null;put('panels/state',ps);SOCC=null;MRC=null;SFX.play('hit');render();return}const ps=pst(),N=socOrder(ch,todayKey()).length,A=(ps.socAlt=ps.socAlt||{})[id]||{p:0,seen:0};
    for(const k in ps.socAlt)if(k!==id&&(socLog(k)||!socChAll().some(c=>c.id===k)))delete ps.socAlt[k];
    const p=((+A.p||0)+1)%N;ps.socAlt[id]={p,seen:Math.max(+A.seen||0,p)};put('panels/state',ps);SFX.play('hit');render();return}
  const ar=e.target.closest('[data-soar]');if(ar){socArea=socArea===ar.dataset.soar?null:ar.dataset.soar;socPick=null;const d=$('#mdos');if(d)d.outerHTML=dosHTML();SFX.play('hit');return}
  const op=e.target.closest('[data-soopen]');if(op){socOpen=op.dataset.soopen;socShClose();SFX.play('hit');render();return}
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
  const sel=e.target.closest('[data-soseelad]');if(sel){const k=sel.dataset.soseelad,SKx=socSk()[k];if(SKx)socTreeGo(SKx.a,k);SFX.play('hit');return}
  const sbb=e.target.closest('[data-sosub]');if(sbb){const id=sbb.dataset.sosub,hh=socSubHTML(id);if(!hh)return;socPick=id;const d=$('#mdos');if(d)d.outerHTML=dosHTML();socSheet('Sub-skill','',hh);SFX.play('hit');return}
  const sk=e.target.closest('[data-sosk]');if(sk){const id=sk.dataset.sosk,hh=socSkHTML(id);if(!hh)return;socPick=id;const d=$('#mdos');if(d)d.outerHTML=dosHTML();socSheet('Ability','',hh);SFX.play('hit');return}
  const ia=e.target.closest('[data-soint]');if(ia){const a=(($('#soi-a')||{}).value||'').replace(/\s+/g,' ').trim().slice(0,400);if(a.length<10){toast('Answer in a sentence or two');return}const id=ia.dataset.soint;setLog(todayKey(),L=>{SOCC=null;MRC=null;L.socI=L.socI||{};L.socI[id]={a}});SOCC=null;SFX.play('clear');toast('Answer saved. The Saturday research reads it.');return}
  const ic=e.target.closest('[data-socant]');if(ic){const id=ic.dataset.socant;setLog(todayKey(),L=>{SOCC=null;MRC=null;L.socI=L.socI||{};L.socI[id]={cant:true}});SOCC=null;MRC=null;SFX.play('drop');toast('Log set aside. It no longer counts.');return}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-sosk],[data-sosub],[data-sotree]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
/* ===== v34 (Dec 20): the Dossier as a tree. Whole tree: you at the root, a trunk, six skill branches (thicker and brighter as the skill rises),
   sub-skill buds, faint links where an ability in one skill opens one in another, and the capstone at the crown with a line from every skill
   (solid once that skill is at D). Tap a branch and it grows down the screen: sub-skills sit on the stem, abilities are leaves alternating left
   and right, and each leaf's challenges hang under it as beads (done, skipped, today, ahead). A challenge's text stays hidden until it is set,
   so the bank can't be planned around. Every number comes from socCalc, socRung and the bank; nothing here changes a rule. ===== */
var socTreeV=null,socTreeAnim=true,socBloom=null;
const SOTP=[[52,234],[98,126],[146,206],[214,178],[262,126],[308,234]],SOTT=[180,272],SOTR=[180,352],SOTC=[180,38];
function socTodayCh(){try{return socNow().cur||null}catch(e){return null}}
function socBeads(k){const t=todayKey(),{ix}=socIdx(),all=socChAll(),cur=socTodayCh(),one=c=>{const r=socOut(c,t,ix);return r==='done'?'done':r==='skip'?'skip':cur&&cur.id===c.id?'today':'ahead'},rk={done:3,today:2,skip:1,ahead:0};
  const bank=socBank().filter(b=>b.sk===k).sort((p,q)=>(+p.diff||0)-(+q.diff||0)).map(b=>{let st='ahead',d=null;
    for(const c of all.filter(z=>z.bid===b.id)){const s=one(c);if(rk[s]>rk[st]){st=s;d=c.d}}return{id:b.id,lv:Math.round(+b.diff||0),st,d,c:b}});
  const extra=all.filter(c=>!c.bid&&c.sk===k).map(c=>({id:c.id,lv:Math.round(+c.diff||0),st:one(c),d:c.d,c,one:true})).filter(z=>z.st!=='ahead');
  return extra.concat(bank)}
function socRungLab(r,SK,o,sc,isN){const q=sc&&sc[r.k];return r.st==='r-auto'?'Moves with every challenge you go through with':r.st==='r-mas'?`Mastered · best ${r.b}`:r.st==='r-sol'?`Solid · best ${r.b}`:r.st==='r-clr'?`Cleared · best ${r.b}`:r.lk?socOpensTxt(r,SK,o):isN?`You are here · next level ${q?Math.round(q.D):''}`:r.tried?'Tried, not cleared yet':'Open'}
function socTreeHTML(x,o,SK){const A=x.areas,subs=x.subs||[],cur=socTodayCh(),tsk=cur&&SK[cur.sk],cap=(o.skills||[]).find(z=>z.cap),mn=cap?(cap.capMin||21):21,low=x.lowSole,v=Math.round(x.v);
  const[tx,ty]=SOTT,[rx,ry]=SOTR,[cx,cy]=SOTC,pos={};A.forEach((a,i)=>pos[a.id]=SOTP[i%6]);
  const clr=a=>subs.filter(b=>b.ar===a.id&&!b.lock).flatMap(b=>b.ks).filter(k=>!SK[k].auto&&socBest(x.st[k]||{})>0).length;
  let lk='',crn='',br='',nd='';const L={};
  for(const z of o.skills||[]){if(!z.after||!SK[z.id]||!SK[z.after])continue;const a=SK[z.id].a,b=SK[z.after].a;if(a===b||!pos[a]||!pos[b])continue;const key=[a,b].sort().join('|');L[key]=L[key]||socBest(x.st[z.after]||{})>0}
  for(const key in L){const[a,b]=key.split('|'),P=pos[a],Q=pos[b],my=(P[1]+Q[1])/2+16;lk+=`<path class="sxx${L[key]?' on':''}" d="M${P[0]} ${P[1]} Q${(P[0]+Q[0])/2} ${Math.round(my)} ${Q[0]} ${Q[1]}" pathLength="1"/>`}
  for(const a of A){const[px,py]=pos[a.id],n=clr(a),w=(1.6+3.4*Math.min(1,a.v/100)+(n?1:0)).toFixed(1),ok=a.v>=mn;
    crn+=`<line class="sxk${ok?' on':''}" x1="${px}" y1="${py-15}" x2="${cx}" y2="${cy+12}"/>`;
    br+=`<path class="sxbp${n?' lit':''}" style="stroke-width:${w}" d="M${tx} ${ty} C${tx} ${ty-50} ${Math.round(px+(tx-px)*.5)} ${py+10} ${px} ${py}" pathLength="1"/>`;
    const B=subs.filter(b=>b.ar===a.id),th0=Math.atan2(py-ty,px-tx),th=(th0-Math.PI/2)/2,sp=B.length>1?1.7:0;let buds='';
    B.forEach((b,i)=>{const an=th-sp/2+(B.length>1?i*sp/(B.length-1):0),bx=px+31*Math.cos(an),by=py+31*Math.sin(an),ex=px+15*Math.cos(an),ey=py+15*Math.sin(an),
      on=b.ks.some(k=>!SK[k].auto&&socBest(x.st[k]||{})>0),cls=b.lock?'lk':b.v>=60?'sol':on?'on':'op',td=tsk&&tsk.sub===b.id;
      buds+=`<line class="sxw2 ${cls}" x1="${ex.toFixed(1)}" y1="${ey.toFixed(1)}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/>${td?`<circle class="sxpu" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="9"/>`:''}<circle class="sxbd ${cls}${td?' tod':''}" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4.5"><title>${esc(b.n)}</title></circle>`});
    const lw=low&&low.id===a.id,g=grade(Math.round(a.v)),nm=a.n.toUpperCase(),here=!!(tsk&&tsk.a===a.id);
    nd+=`<g class="sxa${n?' lit':''}${lw?' low':''}" style="--d:${A.indexOf(a)}" data-sotree="${esc(a.id)}" role="button" tabindex="0" aria-label="${esc(a.n)}: ${esc(g)}, ${Math.round(a.v)} of 100${lw?', weakest':''}${here?', today’s challenge is here':''}. Open the branch"><circle class="sxh" cx="${px}" cy="${py}" r="30"/>${buds}
      <circle class="sxn" cx="${px}" cy="${py}" r="15"/><text class="sxg" x="${px}" y="${py+4}">${esc(g)}</text><text class="sxl0" x="${px}" y="${py+29}">${esc(nm)}</text>${lw?`<rect class="sxlw" x="${px-3}" y="${py+34}" width="6" height="6"/>`:''}</g>`}
  const won=cap&&socBest(x.st[cap.id]||{})>0,road=cap?(o.skills||[]).filter(k=>(k.sub==='attr'||k.sub==='court')&&o.skills.indexOf(k)<o.skills.indexOf(cap)):[],rd=road.filter(k=>socBest(x.st[k.id]||{})>0).length,atD=A.filter(a=>a.v>=mn).length;
  const crown=cap?`<g class="sxc${won?' won':atD===A.length?' on':''}" data-sosk="${esc(cap.id)}" role="button" tabindex="0" aria-label="Capstone: ${esc(cap.n)}"><circle class="sxh" cx="${cx}" cy="${cy}" r="22"/><path class="sxcd" d="M${cx} ${cy-12} L${cx+12} ${cy} L${cx} ${cy+12} L${cx-12} ${cy} Z"/><text class="sxct" x="${cx}" y="${cy-20}">CAPSTONE</text></g>`:'';
  const svg=`<svg class="sxsv" viewBox="0 0 360 410" role="group" aria-label="Your social skill tree">
    <g class="sxrt"><path d="M${rx} ${ry+20} C${rx-10} ${ry+34} ${rx-40} ${ry+36} ${rx-62} ${ry+46}"/><path d="M${rx} ${ry+20} C${rx+12} ${ry+34} ${rx+44} ${ry+34} ${rx+66} ${ry+44}"/><path d="M${rx} ${ry+22} C${rx-2} ${ry+36} ${rx+6} ${ry+44} ${rx+2} ${ry+54}"/></g>
    <g class="sxcr">${crn}</g><g class="sxxs">${lk}</g><path class="sxtk" d="M${rx} ${ry-20} L${tx} ${ty}" pathLength="1"/><g class="sxbs">${br}</g>${crown}${nd}
    <g class="sxro"><circle cx="${rx}" cy="${ry}" r="20"/><text class="sxg big" x="${rx}" y="${ry+5}">${esc(grade(v))}</text></g></svg>`;
  return `<div class="sxw${socTreeAnim&&!PCALM()?' grow':''}" id="stree">${svg}
    <div class="sxcap"><span>YOU · ${v} / 100</span></div>
    ${cap?`<button class="sxcl" data-sosk="${esc(cap.id)}"><small>Crown · Romance › Courtship</small><b>${esc(cap.n)}</b><span>${won?'Done. Whatever she said, you did the hardest thing on the board.':`All six skills at D: ${atD} of 6 · Romance road: ${rd} of ${road.length}${o.like?'':' · opens once you’ve told Claude there’s someone you like'}`}</span></button>`:''}
    <p class="sxlg"><span><i class="b on"></i>Started</span><span><i class="b sol"></i>Solid</span><span><i class="b lk"></i>Locked</span>${cur?'<span><i class="b tod"></i>Today’s challenge</span>':''}<span><i class="x"></i>Opens another skill</span></p>
    <p class="sxhi">Tap a branch to grow it out.</p></div>`}
function socBranchHTML(id,x,o,SK,NX,sc){const a=x.areas.find(z=>z.id===id),ad=(o.areas||[]).find(z=>z.id===id);if(!a)return socTreeHTML(x,o,SK);
  const B=(x.subs||[]).filter(b=>b.ar===id),cur=socTodayCh(),L=o.skills||[],nm=k=>SK[k]?SK[k].n:'',low=x.lowSole&&x.lowSole.id===id;
  const secs=B.map(b=>{if(b.lock)return `<section class="sxs lk"><button class="sxsn" data-sosub="${esc(b.id)}"><i></i><b>${esc(b.n)}</b><span>Locked</span></button><p class="sxlkt">${esc(b.lockTxt||'Locked')}</p></section>`;
    const R=b.ks.map(k=>socRung(k,x,NX,SK,o)),dn=R.filter(r=>r.b>0).length,nx=R.find(r=>!r.b&&!r.lk&&r.st!=='r-auto');
    const leaves=R.map((r,j)=>{const k=r.k,isN=nx&&nx.k===k,cls=isN?'r-nx':r.st,lab=socRungLab(r,SK,o,sc,isN),me=L.find(z=>z.id===k)||{},bd=SK[k].auto?[]:socBeads(k),tod=cur&&cur.sk===k;
      const go=[];if(me.after&&SK[me.after]&&SK[me.after].a!==id)go.push(`<button class="sxgo" data-sotgo="${esc(me.after)}">← from ${esc(nm(me.after))} · ${esc(SK[me.after].an)}</button>`);
      for(const z of L.filter(z=>z.after===k&&SK[z.id]&&SK[z.id].a!==id))go.push(`<button class="sxgo" data-sotgo="${esc(z.id)}">→ ${esc(nm(z.id))} · ${esc(SK[z.id].an)}</button>`);
      const beads=bd.map(e=>`<button class="sxbe ${e.st}${e.one?' one':''}" data-sobead="${esc(k)}|${esc(e.id)}" aria-label="Challenge, level ${e.lv}: ${e.st==='done'?'done':e.st==='skip'?'skipped':e.st==='today'?'today':'ahead'}"><i></i><em>${e.lv}</em></button>`).join('');
      return `<div class="sxl ${j%2?'R':'L'} ${cls}${r.z.cap?' r-cap':''}${tod?' tod':''}${socPick===k?' on':''}${socBloom===k?' bloom':''}"><button class="sxln" data-sosk="${esc(k)}" aria-label="${esc(SK[k].n)}: ${esc(lab)}"><i></i><span><b>${esc(SK[k].n)}${r.z.cap?' · capstone':''}</b><small>${esc(lab)}</small></span></button>
        ${beads?`<div class="sxfr${r.lk?' dim':''}">${beads}</div>`:''}${go.length?`<div class="sxgs">${go.join('')}</div>`:''}</div>`}).join('');
    return `<section class="sxs"><button class="sxsn" data-sosub="${esc(b.id)}"><i class="${dn?'on':''}"></i><b>${esc(b.n)}</b><span>${dn} of ${R.length}</span></button><div class="sxls">${leaves}</div></section>`}).join('');
  return `<div class="sxb${socTreeAnim&&!PCALM()?' grow':''}" id="stree"><div class="sxbh"><button class="sxbk" data-sotree="">← Whole tree</button><div class="sxbt"><small>Branch${low?' · weakest':''}</small><b>${esc(a.n)}</b></div><b class="sxbg">${esc(grade(Math.round(a.v)))}</b><em>${Math.round(a.v)}</em></div>
    ${ad&&ad.d?`<p class="sxbd2">${esc(ad.d)}</p>`:''}<div class="sxbr">${secs}<div class="sxtip"></div></div>
    <p class="sxlg"><span><i class="e done"></i>Done</span><span><i class="e skip"></i>Skipped</span><span><i class="e today"></i>Today</span><span><i class="e ahead"></i>Ahead</span><span>Number = level</span></p></div>`}
function socBeadHTML(k,id){const SK=socSk()[k];if(!SK)return'';const e=socBeads(k).find(z=>z.id===id);if(!e)return'';const c=e.c,sc=(()=>{try{return socScore(todayKey()).sc}catch(er){return null}})(),q=sc&&sc[k];
  const head=`<div class="dsk"><div class="dskh"><b>${esc(SK.n)}</b><em>${e.lv}</em></div><small class="dskf">${esc((SK.an||'')+(SK.sn?' › '+SK.sn:''))} · level ${e.lv}</small>`;
  if(e.st==='ahead')return head+`<p class="dskd">Not set yet. The scheduler picks it on a day when it fits your level${q?` (next level here: ${Math.round(q.D)})`:''}, your time and where you are.</p><p class="dskd">The task stays hidden until then, so you meet it fresh and can’t plan around it.</p></div>`;
  const st=e.st==='done'?'Done':e.st==='skip'?'Skipped':'Today';
  return head+`<div class="dskr"><span>${st}${e.d?' · '+esc(fmtDM(e.d)):''}</span>${e.one?'<span>One-off</span>':''}</div><p class="dskd">${esc(c.t||'')}</p>${Array.isArray(c.pts)&&c.pts.length?`<ul class="sxpts">${c.pts.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>`:''}${e.st==='today'?'<p class="dskd">It’s on today’s Social card.</p>':''}</div>`}
function socTreeGo(v,k){socTreeV=v||null;socTreeAnim=true;if(k!==undefined)socPick=k;const d=$('#mdos');if(!d)return;d.outerHTML=dosHTML();
  const el=k?document.querySelector('#mdos .sxl.on'):document.getElementById('stree');if(el)el.scrollIntoView({behavior:PCALM()?'auto':'smooth',block:k?'center':'start'})}
document.addEventListener('click',e=>{
  const tr=e.target.closest('[data-sotree]');if(tr){socTreeGo(tr.dataset.sotree,undefined);SFX.play('hit');return}
  const tg=e.target.closest('[data-sotgo]');if(tg){const k=tg.dataset.sotgo,S0=socSk()[k];if(S0){socTreeGo(S0.a,k);setTimeout(()=>{if(socPick===k&&!socSh){socPick=null;const d=$('#mdos .sxl.on');if(d)d.classList.remove('on')}},2400)}SFX.play('hit');return}
  const bb=e.target.closest('[data-sobead]');if(bb){const[k,id]=bb.dataset.sobead.split('|'),hh=socBeadHTML(k,id);if(hh){socSheet('Challenge','',hh);SFX.play('hit')}return}});
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('svg [data-sotree],svg [data-sosk]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}},true);
