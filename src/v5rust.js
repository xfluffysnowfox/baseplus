/* ===== Rust (Dec 12, 2026): progress fades on real timetables and comes back at double speed.
   Rules and numbers: baseplus-data README, "Rust and penalties"; numbers live in meta/settings.json "rust".
   Lifetime XP = every XP ever earned (never drops). Rank XP = Lifetime XP - rust - missed-Base costs - sun marks (never below 0).
   Levels, the XP bar and ranks use Rank XP. Nothing before rust.start is billed. ===== */
var RUST=null;
const RDEF={start:'2026-12-12',
  // pool: [grace days, half-life days, floor (share never lost), window days]
  pools:{STR:[21,42,.35,84],AGI:[21,56,.40,84],VIT:[7,12,0,42],FLX:[5,14,.20,42],TEC:[14,60,.50,120],SEN:[14,45,.40,84],
    course:[0,0,.30,28],code:[7,30,.30,60],build:[10,45,.40,90],talk:[10,45,.40,60],focus:[7,21,.20,42],wr:[14,60,.40,90],
    skin:[0,4,0,14],face:[14,42,.35,84],hair:[7,60,0,90]},
  sun:.25,miss:[2,4,6],
  // Adaptability (v24): each quest line keeps its points [hold] days after he last practised it, then halves every [half] days, never below [floor]
  adapt:{level:7,boss:15,hold:21,half:45,floor:.4},hold:7,mindHold:14,quest:21,unverified:14,pace:.85,
  sick:{spell:10,per56:14,doctor:3},
  lic:{lapsing:14,lapsed:21,drop:42,rLapsing:.92,rLapsed:.85,rDrop:.80,restore:.95,sessions:3},
  mem:{s0:3,good:2.5,ok:1.5,lapse:.6,max:180,full:.9,zero:.7},
  // pay back a third: after a gap, a session resets a skill's timer only as far as it covers f x the XP your tasks offered
  // for that skill on the missed days (at least s XP per grace period of missed days); a smaller session resets it partly
  pay:{f:1/3,s:1.5,skip:['course','skin','face','hair']}};
function RC(){const r=(cfg().rust)||{};return Object.assign({},RDEF,r,{pools:Object.assign({},RDEF.pools,r.pools||{}),sick:Object.assign({},RDEF.sick,r.sick||{}),lic:Object.assign({},RDEF.lic,r.lic||{}),mem:Object.assign({},RDEF.mem,r.mem||{}),adapt:Object.assign({},RDEF.adapt,r.adapt||{}),pay:Object.assign({},RDEF.pay,r.pay||{})})}
const RBODYP=['STR','AGI','VIT','FLX','TEC','SEN'];
// which stat a pool's rust comes off: Body pools -> STR, Look pools -> CHA, the rest -> INT
const RTRK=n=>RBODYP.includes(n)?'body':['skin','face','hair'].includes(n)?'look':'mind';
const RNAME={STR:'Strength',AGI:'Agility',VIT:'Stamina',FLX:'Flexibility',TEC:'Technique',SEN:'Senses',course:'Lectures',code:'Code',build:'Build',talk:'Talk',focus:'Focus',wr:'White Room',skin:'Skin',face:'Face',hair:'Hair'};
// untagged rungs: Body Base -> FLX, TEC; Look Base -> Hair; Look +1 -> Skin, Face; Look +2 -> none; study rungs -> Course.
// Body +1/+2 and every Mind level without tags are read from their text: study first, then every skill it names (XP split evenly).
const RBODY=[[/sprint|broad jump|\bjumps?\b|plyo|parkour|vault|agility|speed|power/i,'AGI'],[/\brun\b|running|jog|cardio|\brounds?\b|skipping|rope|interval|\bwalk|cycl|swim/i,'VIT'],
  [/stretch|flexib|mobility|toe-touch|split|yoga|posture/i,'FLX'],[/box|shadow|kick|footwork|\bjab|1–2|1-2|slip|combo|punch|\bbag\b|spar/i,'TEC'],
  [/ball drop|reaction|juggl|coordination|balance/i,'SEN'],[/squat|push-up|press|deadlift|pull|\brow|bridge|lunge|plank|core|curl|\bdip|chin|hang|strength|weights?/i,'STR']];
const RMIND=[[/codeforces|leetcode|\bcode\b|coding|program|python|c\+\+|algorithm|\bdsa\b/i,'code'],[/drone|solder|circuit|arduino|esp32|electronics|breadboard|\bpcb\b|sensor|motor/i,'build'],
  [/\btalk|speak|conversation|social|people|pitch|presentation|debate|stranger/i,'talk'],[/deep work|focus block|meditat/i,'focus']];
// a Mind level that names a syllabus course or is plainly exam study counts as lectures, whatever else it says ("EM 6: equivalent circuit" is not Build)
const RSTUDY=/\blectures?\b|\bL\d+\b|numericals?|formula|compre|midsem|quiz|\bpaper\b|tutorial|debrief|blank sheet|syllabus|\bexams?\b|mock/i;
function rStudy(tx){if(RSTUDY.test(tx))return true;const C=pc();return(((C&&C.mind)||{}).syllabus||[]).some(s=>s.tag&&new RegExp('\\b'+s.tag+'\\b').test(tx))}
function rTags(id,ix,lv){const P=RC().pools;if(lv&&Array.isArray(lv.sk)&&lv.sk.length)return lv.sk.filter(x=>P[x]);
  const tx=(lv&&lv.t)||'';
  if(id==='look')return ix===0?['hair']:ix===1?['skin','face']:[];
  if(id==='body'){if(ix===0)return['FLX','TEC'];const o=[];for(const[re,p]of RBODY)if(re.test(tx)&&!o.includes(p))o.push(p);return o.length?o:['STR']}
  if(id==='mind'){if(rStudy(tx))return['course'];const o=[];for(const[re,p]of RMIND)if(re.test(tx)&&!o.includes(p))o.push(p);return o.length?o:['course']}
  return[]}
const rIdx=k=>Math.round((parse(k)-parse(cfg().start))/864e5);
const rKey=i=>add(cfg().start,i);
function rSunIdx(pt){const d=((pt||{}).b||{}).doses||[];return d.findIndex(n=>/sunscreen/i.test(n))}
function rPapers(){const C=pc();return new Set((((C&&C.mind)||{}).exams||[]).map(x=>x.d).filter(Boolean))}
function rExamWin(k){const C=pc(),L=((C&&C.mind)||{}).syllabus||[],E=((C&&C.mind)||{}).exams||[],w=add(k,-14);return L.some(s=>s.exam&&s.exam>=w)||E.some(x=>x.d&&x.d>=w)}

/* one record per day: XP per pool and per track, and the flags the rules need */
function rDay(k,papers,Lo){const L=Lo||logOf(k),P=planFor(k),lv=L.lv||{},sk=L.skip||{},cr={},off={},xt={mind:0,body:0,look:0},rest={},plan={mind:0,body:0,look:0};
  for(const tr of T){const pt=P.tracks[tr.id]||{},v=Math.max(0,Math.min(3,lv[tr.id]||0));rest[tr.id]=!!((pt.b||{}).rest);
    LV.forEach((lk,ix)=>{const r=pt[lk];if(r&&!r.rest&&!(L.rough&&ix>0)){const x=xpOfLv(r,ix),tg=rTags(tr.id,ix,r);plan[tr.id]+=x;if(r.t)for(const g of tg)off[g]=(off[g]||0)+x/tg.length}});
    xt[tr.id]=trackXP(k,tr.id,v); // the same XP the level bar has always counted
    for(let ix=0;ix<v;ix++){const r=pt[LV[ix]]||{},x=ix===0?1:(v<2?0:xpOfLv(r,ix)),tg=rTags(tr.id,ix,r);if(!x)continue;for(const g of tg)cr[g]=(cr[g]||0)+x/tg.length}}
  let wx=0;for(const y of Object.values(L.wr||{})){const x=Math.max(0,Math.min(4,+y||0));wx+=x}
  if(wx){xt.mind+=wx;cr.wr=(cr.wr||0)+wx}
  {const ex=(typeof eqXP==='function'?eqXP(L):0)+(typeof scoXP==='function'?scoXP(L):0);if(ex)xt.mind+=ex} // v40: emergency quests passed count toward Mind XP
  const lk=P.tracks.look||{},si=rSunIdx(lk),dz=((L.dose||{}).look)||[];
  const sun=si>=0?!!dz[si]:(lv.look||0)>=1;
  const s=L.sick&&L.sick.k?L.sick.k:null;
  return{k,i:rIdx(k),lv,sk,cr,off,xt,rest,plan,sun,sick:s,paper:papers.has(k),hard:(lv.body||0)>=2,earn:xt.mind+xt.body+xt.look}}
function rCovered(d,id){if((d.lv[id]||0)>=1||d.sk[id]||d.rest[id])return true;if(d.sick==='fever')return true;if(d.sick==='injury'&&id==='body')return true;if(d.paper&&id!=='mind')return true;return false}

/* course memory: each syllabus unit, FSRS recall R = (1 + 19/81 * t/S)^-0.5 */
function rMemEvents(){const C=pc(),R=RC(),out={};if(!C||!C.mind||!C.mind.syllabus)return out;const c=cfg(),t=todayKey();
  const hit=(sid,u,k)=>{const id=sid+'|'+u;(out[id]=out[id]||new Set()).add(k)};
  for(const s of C.mind.syllabus)for(const u of s.u)out[s.id+'|'+u[0]]=out[s.id+'|'+u[0]]||new Set();
  for(let d=c.start;d<=t;d=add(d,1)){const L=logOf(d),v=((L.lv||{}).mind)||0,pt=planFor(d).tracks.mind||{};
    for(let ix=0;ix<v;ix++){const r=pt[LV[ix]]||{},tx=r.t||'';
      if(Array.isArray(r.u)){for(const x of r.u){const[sid,u]=String(x).split('|');if(sid&&u)hit(sid,u,d)}continue}
      for(const s of C.mind.syllabus){const re=new RegExp('\\b'+s.tag+'\\b');if(!re.test(tx))continue;
        if(s.kind==='L'){const seg=tx.slice(tx.search(re));for(const m of seg.matchAll(/\bL(\d+)(?:\s*[–-]\s*L?(\d+))?\b/g)){const a=+m[1],b=+(m[2]||m[1]);for(let n=a;n<=b;n++)if(s.u.some(u=>u[0]==='L'+n))hit(s.id,'L'+n,d)}}
        else for(const m of tx.matchAll(/\bEM\s*(\d+)(?:\s*[–-]\s*(\d+))?/g)){const a=+m[1],b=+(m[2]||m[1]);for(const u of s.u){const[ua,ub]=u[0].split('-').map(Number);if(a<=(ub||ua)&&b>=ua)hit(s.id,u[0],d)}}}}
    for(const id in (L.rv||{}))hit(id.split('|')[0],id.split('|')[1],d)}
  const man=(pst().syl)||{};for(const sid in man)for(const u in man[sid]){const v=man[sid][u],id=sid+'|'+u;if(!v){out[id]=new Set();continue}
    hit(sid,u,typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)?v:R.start)}
  return out}
function rMemAt(evs,k){const m=RC().mem;let S=null,last=null;for(const d of [...evs].filter(x=>x<=k).sort()){if(S==null){S=m.s0;last=d;continue}if(d===last)continue;
    const r=Math.pow(1+19/81*(rIdx(d)-rIdx(last))/S,-.5);S=r<m.zero?Math.max(m.s0,S*m.lapse):r<m.full?Math.min(m.max,S*m.good):r<.97?Math.min(m.max,S*m.ok):S;last=d}
  if(S==null)return null;const R=Math.pow(1+19/81*(rIdx(k)-rIdx(last))/S,-.5);return{S,last,R}}
function rCredit(R){const m=RC().mem;return R==null?0:R>=m.full?1:R>=m.zero?(R-m.zero)/(m.full-m.zero):0}
function rMem(){const E=rust().mem,t=todayKey(),o={};for(const id in E){const x=rMemAt(E[id],t);o[id]=x?Object.assign(x,{c:rCredit(x.R),st:x.R>=RC().mem.full?'fresh':x.R>=RC().mem.zero?'fading':'faded'}):null}return o}

/* the replay: every day from the Base+ start to today. Days before rust.start only build history. */
function rRun(days,opt){opt=opt||{};const c=cfg(),R=RC(),P=R.pools,si=rIdx(R.start),tI=rIdx(todayKey());
  const pools={};for(const n in P)pools[n]={G:P[n][0],T:P[n][1],F:P[n][2],W:P[n][3],h:[],last:null,debt:0,stop:0,Bs:null,Br:0,rep:0,rust:0,miss:0};
  const built=(p,d)=>{let s=0;for(const[x,v]of p.h)if(x>d-p.W&&x<=d)s+=v;return s};
  const PY=R.pay;
  const step=(p,n,d,xp,frozen,G,Tt,off)=>{p.rep=0;p.rust=0;const pay=PY.f>0&&!(PY.skip||[]).includes(n);
    if(xp>0){p.h.push([d,xp]);const r=Math.min(p.debt,xp);p.debt-=r;p.rep=r;let cov=1;
      if(pay&&p.last!=null){const t=d-p.last,need=Math.max(PY.f*p.miss,PY.s*Math.max(0,t-1)/Math.max(1,G));if(need>1e-9)cov=Math.min(1,xp/need);
        if(cov<1){p.last=d-t*(1-cov);p.miss*=1-cov}}
      if(cov>=1){p.last=d;p.stop=0;p.Bs=null;p.miss=0}
      p.Br=Math.max(p.Br*.995,built(p,d));return}
    if(p.last==null)return;if(frozen){p.last+=1;return}
    if(pay)p.miss+=off||0;
    const g=d-p.last;if(g>G){if(p.Bs==null)p.Bs=built(p,p.last);const tg=(1-p.F)*p.Bs*(1-Math.pow(2,-(g-G)/Tt));let a=Math.max(0,tg-p.stop);
      const cap=(1-p.F)*Math.max(p.Br,p.Bs);a=Math.min(a,Math.max(0,cap-p.debt));p.debt+=a;p.stop+=a;p.rust=a}};
  const ret=p=>p.Br>0?Math.max(p.F,1-p.debt/p.Br):1;
  const memE=opt.mem||rMemEvents(),memIds=Object.keys(memE).filter(id=>memE[id].size);
  const courseG=k=>{const s=[];for(const id of memIds){const x=rMemAt(memE[id],k);if(x)s.push(x.S)}s.sort((a,b)=>a-b);return Math.max(3,Math.round(s.length?s[Math.floor(s.length/2)]:3))};
  let life=0,sun=0,blost=0,spell=0,frozenLog=[],rank=null,hold=0,peak=0,lastHard=null,lic='valid',drops=0,dropAt=null,lapseAt=null,refSA=1;
  const bdebt={mind:0,body:0,look:0},blT={mind:0,body:0,look:0},eT={mind:0,body:0,look:0},wk={},rows=[],pass=opt.pass||null;
  for(const d of days){const done=d.i<tI||opt.full,act=d.k>=R.start;let rust=0,rep=0,missC=0,sunC=0;
    // fresh start: on rust.start every clock counts from the day before
    if(d.i===si)for(const n in pools){const p=pools[n];if(p.last!=null&&p.last<si-1)p.last=si-1}
    // sick freeze, within the caps
    let frz=null;if(act&&done&&(d.sick==='fever'||d.sick==='injury')){spell=d.sick==='fever'?spell+1:spell;const used=frozenLog.filter(x=>x>d.i-56).length;
      if((d.sick!=='fever'||spell<=R.sick.spell)&&used<R.sick.per56){frz=d.sick;frozenLog.push(d.i)}}
    if(d.sick!=='fever')spell=0;
    const bank=!rExamWin(d.k),gC=courseG(d.k);
    for(const n in pools){const p=pools[n],xp=d.cr[n]||0;
      if(!act){if(xp>0){p.h.push([d.i,xp]);p.last=d.i;p.Br=Math.max(p.Br*.995,built(p,d.i))}continue}
      if(!done&&xp<=0)continue; // today: XP counts and repays now; the day's rust waits until it is over
      const fz=frz==='fever'||(frz==='injury'&&RBODYP.includes(n))||(n==='course'&&bank);
      const G=n==='course'?gC:p.G,Tt=n==='course'?3*gC:p.T;step(p,n,d.i,xp,fz,G,Tt,(d.off||{})[n]);rust+=p.rust;rep+=p.rep}
    life+=d.earn;for(const id in eT)eT[id]+=d.xt[id]||0;
    // missed-Base cost, per track and calendar week: 2 (comes back with that track's next XP), 4, 6
    for(const tr of T){const id=tr.id;if(act&&d.xt[id]>0&&bdebt[id]>0){rep+=bdebt[id];bdebt[id]=0}}
    if(act&&done)for(const tr of T){const id=tr.id;if(rCovered(d,id))continue;const w=monday(d.k)+'|'+id;wk[w]=(wk[w]||0)+1;const n=wk[w],x=R.miss[n-1]||0;
      if(!x)continue;missC+=x;if(n===1)bdebt[id]+=x;else{blost+=x;blT[id]+=x}}
    // sun mark: a day without sunscreen, except sick days
    if(act&&done&&!d.sun&&d.sick!=='fever'){sun++;sunC=R.sun}
    const debt=Object.values(pools).reduce((a,p)=>a+p.debt,0),bd=bdebt.mind+bdebt.body+bdebt.look;
    const rx=Math.max(0,life-debt-bd-blost-sun*R.sun);
    // rank: instant promotion, a 7-day hold before dropping one letter (hold days pause while sick)
    const tgt=rankOf(levelOf(rx).l).i;
    if(rank==null)rank=tgt;
    if(!act)rank=tgt;
    else if(tgt>rank){rank=tgt;hold=0}
    else if(tgt<rank){if(done&&!frz){hold++;if(hold>=R.hold){rank--;hold=0}}}
    else hold=0;
    peak=Math.max(peak,rank);
    // Hunter licence: counted from rust.start; frozen days don't count
    if(d.hard)lastHard=d.i;
    if(act){if(lastHard==null||lastHard<si-1)lastHard=si-1;if(frz)lastHard++;
      const raw=Math.min(ret(pools.STR),ret(pools.AGI)),ses=days.filter(x=>x.i<=d.i&&x.i>d.i-7&&x.hard).length,L=R.lic;
      if(pass&&d.k===pass){lastHard=d.i;refSA=Math.max(1e-9,raw)}
      if(raw>=.99)refSA=1;
      const idle=d.i-lastHard,rSA=Math.min(1,raw/refSA);
      if(pass&&d.k>=pass&&(dropAt==null||pass>=dropAt)&&(lapseAt==null||pass>=lapseAt)){drops=0;dropAt=null;lapseAt=null;lic='valid'}
      if(lic==='lapsed'){if(rSA>=L.restore&&ses>=L.sessions){lic='valid';lapseAt=null}}
      else lic=idle>=L.lapsed||rSA<L.rLapsed?'lapsed':idle>=L.lapsing||rSA<L.rLapsing?'lapsing':'valid';
      if(lic==='lapsed'&&!lapseAt)lapseAt=d.k;
      if(idle>=L.drop||rSA<L.rDrop){const n=1+Math.floor(Math.max(0,idle-L.drop)/L.drop);if(n>drops){drops=n;dropAt=d.k}}
      d.idle=idle}
    // INT, STR, CHA: each track's earned XP and what it has lost right now (its pools' rust, its missed Bases, and for CHA the sun marks)
    const tk={},pd={mind:0,body:0,look:0};for(const n in pools)pd[RTRK(n)]+=pools[n].debt;
    for(const id in eT)tk[id]={e:eT[id],l:pd[id]+bdebt[id]+blT[id]+(id==='look'?sun*R.sun:0)};
    rows.push({k:d.k,tk,life,rx,rust:rust+missC+sunC,rep,missC,sunC,earn:d.earn,rank,hold,tgt,frz,idle:d.idle||0,lic,drops})}
  return{pools,ret,rows,life,sun,blost,bdebt,rank,hold,peak,lic,drops,dropAt,lapseAt,frozenLog,wk,lastHard}}

function rust(){if(RUST)return RUST;const c=cfg(),R=RC(),t=todayKey(),papers=rPapers(),days=[];
  for(let k=c.start;k<=t;k=add(k,1))days.push(rDay(k,papers));
  const pass=((S.sh||{}).licence||{}).passed||null,mem=rMemEvents(),x=rRun(days,{mem,pass}),last=x.rows[x.rows.length-1]||{rx:0,life:0,rank:0,hold:0,tgt:0};
  const rk=RANKS[x.rank==null?0:x.rank],tg=RANKS[last.tgt||0];
  x.days=days;x.mem=mem;x.rx=last.rx;x.rank=x.rank||0;x.rankL=rk[0];x.lvl=levelOf(last.rx);x.holdLeft=last.tgt<x.rank?R.hold-x.hold:0;
  x.debt=Object.values(x.pools).reduce((a,p)=>a+p.debt,0)+x.bdebt.mind+x.bdebt.body+x.bdebt.look;
  x.gap=x.life-x.rx;x.peakL=RANKS[x.peak][0];x.trk=last.tk||{mind:{e:0,l:0},body:{e:0,l:0},look:{e:0,l:0}};
  RUST=x;return x}

/* INT, STR, CHA: kept of earned. Kept = earned - that track's losses, never below 0; earned = Lifetime XP in that track */
function rKept(id){const t=rust().trk[id]||{e:0,l:0},e=Math.round(t.e),k=Math.max(0,Math.round(t.e-t.l));return{e,k,l:e-k,pre:t.e-t.l}}
function rKeptHTML(id,big){const o=rKept(id);return `<b class="kpt">${o.k}<small> of ${o.e}</small>${o.l>0?`<em class="lost">−${o.l}</em>`:''}</b>`}
/* Adaptability: +level per quest level passed, +boss more per Boss; each line holds its points while practised, then fades; a passed retention check brings them back */
function qLast(n){const L=qL(n);if(!L)return null;let last=L.at||null;const up=x=>{if(x&&(!last||x>last))last=x};
  for(const j in (L.lv||{})){const v=L.lv[j]||{};up(v.s);up(v.ok);up(v.rk);for(const p of v.pl||[])up(p.k);for(const y of v.tries||[])up(y.k)}
  for(const e of qs().log)if(+e.l===+n&&e.at)up(e.at.slice(0,10));return last}
function rAdaptLine(n,pts){const A=RC().adapt,last=qLast(n);if(!pts||!last)return pts;const idle=Math.round((parse(todayKey())-parse(last.slice(0,10)))/864e5);
  return idle<=A.hold?pts:pts*Math.max(A.floor,Math.pow(.5,(idle-A.hold)/A.half))}
function rAdapt(){const A=RC().adapt,C=qc();let s=0;if(!C)return 0;for(const L of C.lines){let p=0;L.levels.forEach((lv,i)=>{if(qV(L.n,i).ok){p+=A.level;if(lv.id==='Boss')p+=A.boss}});s+=rAdaptLine(L.n,p)}return s}
/* helpers for the panels */
function rRet(n){const x=rust(),p=x.pools[n];return p?x.ret(p):1}
function rGraceLeft(n){const x=rust(),p=x.pools[n];if(!p||p.last==null||p.debt>0)return null;const G=p.G,used=rIdx(todayKey())-p.last;return used>G-3&&used<=G?Math.floor(G-used)+1:null}
function rSlips(k){k=k||todayKey();const x=rust(),R=RC(),m=monday(k);let n=0;for(const d of x.days){if(d.k<m||d.k>=k||d.k<R.start)continue;if(T.some(tr=>!rCovered(d,tr.id)))n++}return n}
function rSickDays(){const x=rust(),t=todayKey();return x.days.filter(d=>d.k>add(t,-56)&&(d.sick==='fever'||d.sick==='injury')).length}
function rSickSpell(){let n=0,k=todayKey();while(k>=cfg().start&&(logOf(k).sick||{}).k==='fever'){n++;k=add(k,-1)}return n}
function rPZone(){const t=todayKey(),y=add(t,-1);if(y<cfg().start)return[];const x=rust(),d=x.days.find(z=>z.k===y);if(!d)return[];const ti=info(t);
  return T.filter(tr=>!rCovered(d,tr.id)&&(ti.lv[tr.id]||0)<1&&!ti.sk[tr.id]).map(tr=>tr.id)}
function rWeek(ws){const x=rust(),we=add(ws,6),r=x.rows.filter(z=>z.k>=ws&&z.k<=we);return{rust:r.reduce((a,z)=>a+z.rust,0),rep:r.reduce((a,z)=>a+z.rep,0),earn:r.reduce((a,z)=>a+z.earn,0),miss:r.reduce((a,z)=>a+z.missC,0),sun:r.filter(z=>z.sunC).length,start:(x.rows.find(z=>z.k===add(ws,-1))||{}).rx,end:(r[r.length-1]||{}).rx}}
function rLeft(){const x=rust(),t=todayKey();let n=0;for(const d of x.days){if(d.k>=t||d.k<add(t,-7))continue;n+=d.plan.mind+d.plan.body+d.plan.look-(d.xt.mind+d.xt.body+d.xt.look-(d.cr.wr||0))}return Math.max(0,Math.round(n))}
function rPace(){const x=rust(),R=RC(),t=todayKey(),m=monday(t),b=x.rows.find(z=>z.k===add(m,-1)),base=b?b.rx:0;let want=0;
  for(const d of x.days)if(d.k>=m&&d.k<t&&d.k>=R.start)want+=R.pace*(d.plan.mind+d.plan.body+d.plan.look);return{base,want:base+want,behind:Math.max(0,Math.round(base+want-x.rx))}}
/* "If next week goes like this one": replays the last 7 complete days again, a week later */
function rForecast(){const x=rust(),R=RC(),t=todayKey(),papers=rPapers(),days=x.days.slice();if(days.length<8)return null;
  const src=days.filter(d=>d.k<t&&d.k>=add(t,-7)),fut=[];
  for(const d of src){const k=add(d.k,7);if(k<t)continue;const Ls=logOf(d.k);fut.push(rDay(k,papers,{lv:Ls.lv,skip:Ls.skip,wr:Ls.wr,dose:Ls.dose,rough:Ls.rough}))}
  const all=days.filter(d=>d.k<t).concat(fut).sort((a,b)=>a.i-b.i),y=rRun(all,{mem:x.mem,full:true,pass:((S.sh||{}).licence||{}).passed||null}),
    end=y.rows[y.rows.length-1],now=x.rows.find(z=>z.k===add(t,-1))||x.rows[x.rows.length-1];
  let drop=null;for(const r of y.rows)if(r.k>=t&&r.rank<(now?now.rank:0)&&!drop)drop=r;
  return{delta:Math.round((end.rx-(now?now.rx:0))*10)/10,drop:drop?{k:drop.k,from:RANKS[now.rank][0],to:RANKS[drop.rank][0]}:null,end}}
/* Hunter licence: the rank a training chat recorded, less any drop; while lapsed it counts one letter lower in the rank gates */
function hunterLic(){const x=rust(),raw=(S.sh&&S.sh.v&&S.sh.rank)||'E',ri=Math.max(0,MRK.indexOf(raw)),eff=Math.max(0,ri-x.drops),st=x.drops?'dropped':x.lic;
  const gate=st==='lapsed'?Math.max(0,eff-1):eff,R=RC().lic,last=x.days[x.days.length-1]||{},idle=(x.rows[x.rows.length-1]||{}).idle||0;
  return{raw,eff:MRK[eff],gate:MRK[gate],st,idle,left:st==='valid'?Math.max(0,R.lapsing-idle):st==='lapsing'?Math.max(0,R.lapsed-idle):st==='lapsed'?Math.max(0,R.drop-idle):0}}
/* soft System tones, played once per event per day */
function rTone(key,snd){if(v3Once('rt.'+key+'.'+todayKey()))try{SFX.play(snd)}catch(e){}}

/* ===== chain and streak: one slip a week is forgiven; a second slip that week, or two in a row, breaks it (from rust.start) ===== */
function stats(){
  const c=cfg(),t=todayKey(),st=c.start,status={},RS=RC().start,RD={},slips={};for(const d of rust().days)RD[d.k]=d;
  let run=0,best=0,miss=0,life=0,rep=0,peak=0;
  for(let k=st;k<=t;k=add(k,1)){
    const i=info(k);if(i.all)life++;if(T.every(tr=>(i.lv[tr.id]||0)>=3))peak++;
    const cov=k>=RS&&RD[k]?T.every(tr=>rCovered(RD[k],tr.id)):i.cov;
    if(k===t&&!cov){status[k]='today';break}
    if(cov){if(miss===1){rep++;status[add(k,-1)]='rep'}run++;miss=0;status[k]=i.all?'base':'skip'}
    else{miss++;status[k]='miss';if(k>=RS){const w=monday(k);slips[w]=(slips[w]||0)+1;if(slips[w]>=2&&miss<2)miss=2}if(miss>=2)run=0}
    if(run>best)best=run}
  const wk=[];
  for(let w=monday(st);add(w,6)<t;w=add(w,7)){let n=0;for(let j=0;j<7;j++){const k=add(w,j);if(k>=st&&info(k).all)n++}wk.push(n)}
  const l4=wk.slice(-4);
  const day=Math.round((parse(t)-parse(st))/864e5)+1;
  return{run,best,miss,life,rep,peak,status,floor:l4.length?Math.min(...l4):null,day,left:skipsLeft(t),slips:slips[monday(t)]||0}}

/* ===== Main status: Rank XP, rust, hold, slips and pace ===== */
function statusHTML(){
  const{daily,by}=baseTotals(),X=rust(),tot=Math.round(X.rx),life=Math.round(X.life),t=todayKey(),today=daily.length?daily[daily.length-1][1]:0,todayR=daily.length?daily[daily.length-1][3]:0,i=info(t),st=stats();
  const from=shownXP!=null&&shownXP<tot?shownXP:tot,Lf=levelOf(from),L=levelOf(tot),rk=RANKS[X.rank],r={n:rk[0],c:rk[2]};
  const done=T.filter(tr=>(i.lv[tr.id]||0)>=1||i.sk[tr.id]).length,clear=done===3;
  const grid=T.map(tr=>[1,2,3].map(n=>`<i class="g ${tr.id}${(i.lv[tr.id]||0)>=n?' on':''}"></i>`).join('')).join('');
  const pts=X.rows.slice(-21),W=300,H=42;let spark='';
  if(pts.length>1){const lo=Math.min(...pts.map(p=>p.rx)),hi=Math.max(lo+1,...pts.map(p=>p.rx));
    const Xc=j=>(j/(pts.length-1)*W).toFixed(1),Yc=v=>(H-3-(v-lo)/(hi-lo)*(H-8)).toFixed(1);
    const line=pts.map((p,j)=>(j?'L':'M')+Xc(j)+' '+Yc(p.rx)).join(' ');
    spark=`<svg class="sb-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="sbs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ec8ff" stop-opacity=".35"/><stop offset="1" stop-color="#5ec8ff" stop-opacity="0"/></linearGradient></defs><path d="${line} L${W} ${H} L0 ${H} Z" fill="url(#sbs)"/><path d="${line}" fill="none" stroke="#9fd8ff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
  const gap=X.gap,span=L.next-L.at,pc2=v=>Math.max(0,Math.min(100,100*(v-L.at)/span)),ru=gap>=.5?Math.min(100,pc2(tot+gap))-pc2(tot):0,pace=rPace(),gh=pace.want>L.at&&pace.want<L.next?pc2(pace.want):null;
  return `<section class="st${clear?' clear':''}" aria-label="Level ${L.l}, rank ${r.n}, ${tot} Rank XP">
  <div class="st-top"><div class="st-lv"><span class="st-k">Level</span><b id="stlv">${Lf.l}</b></div><div class="st-rk${X.holdLeft?' hold':''}" style="--rk:${r.c}"><span class="st-k">Rank</span><b>${r.n}</b>${X.holdLeft?`<em class="st-hold">hold · ${X.holdLeft} day${X.holdLeft===1?'':'s'}</em>`:''}</div></div>
  <div class="st-xp"><div class="st-bar"><i id="stbar" style="width:${Lf.l===L.l?pctIn(from,L):0}%"></i>${ru>0?`<u class="st-rust" style="left:${pc2(tot).toFixed(1)}%;width:${ru.toFixed(1)}%"></u>`:''}${gh!=null?`<b class="st-ghost" style="left:${gh.toFixed(1)}%" title="85% pace since Monday"></b>`:''}</div>
   <div class="st-xpt"><span><b id="stxp">${tot-L.at}</b> / ${span} XP to level ${L.l+1}</span><span>${gap>=.5?`<em class="st-rt">−${Math.round(gap)} rust · earn it back at 2×</em>`:`${L.next-tot} to go`}</span></div>
   <div class="st-rl"><span class="${st.slips?'risk':''}">${st.slips>1?`Slips this week: ${st.slips} · chain broken`:st.slips===1?'Slips this week: 1 of 1 · the next one breaks the chain':'Slips this week: 0 of 1'}</span><span>${pace.behind?`Pace: ${pace.behind} XP behind this week`:'Pace: on track this week'}</span></div></div>
  <div class="st-base"><div class="sb-ring" title="Today: rows Mind, Body, Look; columns Base, +1, +2"><svg viewBox="0 0 110 110" aria-hidden="true"><defs><linearGradient id="sbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5ec8ff"/><stop offset="1" stop-color="#ffd166"/></linearGradient></defs><circle cx="55" cy="55" r="46" class="sb-t"/><circle cx="55" cy="55" r="46" class="sb-p" id="sbp" stroke="url(#sbg)" stroke-dasharray="${ringDash(from<tot?Math.max(0,todayR-1):todayR)}" style="stroke-opacity:${(from<tot?todayR-1:todayR)>0?1:0}"/></svg><div class="sb-grid">${grid}</div></div>
   <div><span class="st-k">Rank XP</span><b class="sb-num" id="sbnum">${from}</b><span class="sb-sub${today?'':' zero'}">${today?'+'+today+' XP today, '+todayR+' of 9 rungs':'Lifetime '+life+' XP'}</span></div>${spark}</div>
  <div class="st-stats">${T.map(tr=>`<div class="sv ${tr.id}${rKept(tr.id).l>0?' lossy':''}"><span>${STAT[tr.id]}</span>${rKeptHTML(tr.id)}</div>`).join('')}</div>
  <div class="st-q"><span class="st-qt">Daily quest</span>${T.map(tr=>{const on=(i.lv[tr.id]||0)>=1,sk=!on&&i.sk[tr.id];return `<span class="qd ${tr.id}${on||sk?' on':''}${sk?' sk':''}">${tr.n}</span>`}).join('')}<b class="st-qn"${clear?' title="Daily quest cleared"':''}>${done}/3</b></div>
  </section>`}
/* level up, rank up, rank adjusted (the rank badge follows the hold, levels follow Rank XP) */
/* the best rank reached, saved once when it rises: the nightly planner's rank watch reads panels/state.json xrank */
function rPeakSave(X){try{if(!(M.last||G.skip))return;const ps=pst(),o=ps.xrank||{},have=o.r?RANKS.findIndex(r=>r[0]===o.r):-1;if(X.peak<=have)return;ps.xrank={r:RANKS[X.peak][0],at:todayKey()};put('panels/state',ps)}catch(e){}}
function checkLevel(tot,delay){
  const X=rust(),L=levelOf(tot),ri=X.rank;let seen=null;rPeakSave(X);try{seen=JSON.parse(localStorage.getItem(LVK)||'null')}catch(e){}
  try{localStorage.setItem(LVK,JSON.stringify({l:L.l,r:ri}))}catch(e){}
  if(X.holdLeft>0)rTone('hold','hold');
  if(seen==null)return;
  const sl=typeof seen==='number'?seen:seen.l,sr=typeof seen==='number'?rankOf(seen).i:seen.r,R=RANKS[ri];
  setTimeout(()=>{
    if(ri>sr)rankUp(L,{i:ri,n:R[0],c:R[2],next:RANKS[ri+1]||null},tot);
    else if(ri<sr){toast(`[ Rank adjusted ] ${RANKS[sr][0]} → <b>${R[0]}</b>. Everything you unlocked stays unlocked.`);try{SFX.play('drop')}catch(e){}}
    else if(L.l>sl){toast(`Level up <b>${L.l}</b>`);try{navigator.vibrate&&navigator.vibrate([15,40,15])}catch(x){}}},delay)}
function weekBase(ws,sk){const X=rust(),{daily}=baseTotals(),w=daily.filter(d=>d[0]>=ws&&d[0]<=sk).reduce((s,d)=>s+d[1],0),rx=Math.round(X.rx),L=levelOf(rx);
  return `Rank XP ${rx} (lifetime ${Math.round(X.life)}, +${w} this week) · level ${L.l}, rank ${RANKS[X.rank][0]}`}
/* quests: a line untouched for 21 days opens with a retention check of its highest passed level */
function qIdle(n,i){const L=qL(n),ln=qLine(n);if(!L||L.st!=='active'||!ln)return false;let hi=-1;ln.levels.forEach((_,j)=>{if(qV(n,j).ok)hi=j});if(i!==hi)return false;
  const last=qLast(n);
  return!!last&&last<=add(todayKey(),-RC().quest)}
function qStatus(n,i){const s=qStatus0(n,i);return s==='ok'&&qIdle(n,i)?'due':s}

/* ===== Penalty Zone, sick days and the Sunday report ===== */
const rTN=id=>(T.find(x=>x.id===id)||{}).n||id;
function rPZText(ids){return `${ids.map(rTN).join(' · ')}: yesterday’s Base was missed. Do today’s Base to clear it. Until then: no Shorts or Instagram.`}
function rSickBan(){const t=todayKey(),s=(logOf(t).sick||{}).k,o=[];if(!s)return o;const n=rSickSpell(),used=rSickDays(),R=RC().sick;
  if(s==='fever'){o.push(['kind',`Sick day${n>1?' '+n:''}: every clock is frozen and nothing counts as a miss. Rest is the training today.`]);
    if(n>=R.doctor)o.push(['kind',`Day ${n} of being sick: see the medical centre if it isn’t easing.`]);
    if(n>R.spell||used>R.per56)o.push(['note',`Over the sick-day cap (${R.spell} in a row, ${R.per56} in 8 weeks): clocks run again. An illness this long is a reason to rebuild the plan with Claude, not a game event.`])}
  else if(s==='cold')o.push(['kind','Cold day: Body Base is stretching plus a 20-minute walk. Nothing freezes.']);
  else if(s==='injury')o.push(['kind',`Injury${logOf(t).sick.part?' ('+logOf(t).sick.part+')':''}: Body clocks are frozen. Work that doesn’t load it still counts.`]);
  return o}
function rSickHTML(){const t=todayKey(),L=logOf(t),s=(L.sick||{}).k,R=RC().sick,used=rSickDays();
  const fix=s==='fever'&&((L.lv||{}).body||0)>=2?`<div class="rs-fix"><p>You declared a fever but ticked a Body +1. Training with a fever is the real risk. Which one is wrong?</p><div class="row"><button class="btn ghost" data-sickfix="undo">Undo the sick day</button><button class="btn" data-sickfix="untick">Untick the workout</button></div></div>`:'';
  return `<div class="rsick"><button class="btn ghost" data-sick>${s?'Sick day logged · change':'Not well or injured?'}</button><span>Sick days: ${used} of ${R.per56} in 8 weeks</span></div>${fix}`}
async function rSickAsk(){const t=todayKey(),L=logOf(t),now=new Date().toISOString();
  if(L.sick){const ok=await ask({title:'Undo today’s sick day?',text:'Your clocks start running again from today.',yes:'Undo it',no:'Keep it'});if(ok)setLog(t,x=>{delete x.sick});return}
  const f=await ask({title:'Fever, chest, body aches or a stomach bug?',text:'Symptoms below the neck. Rest is the training: every clock freezes today and nothing counts as a miss.',yes:'Yes, I’m sick',no:'No'});
  if(f){setLog(t,x=>{x.sick={k:'fever',at:now}});rSickYesterday();return}
  const c=await ask({title:'Only above the neck?',text:'Runny nose, sneezing, a mild sore throat. Body Base becomes stretching and a 20-minute walk; nothing freezes.',yes:'Yes, a cold',no:'No'});
  if(c){setLog(t,x=>{x.sick={k:'cold',at:now}});return}
  const w=await ask({title:'Injured?',text:'Body clocks freeze. Mind and Look carry on, and Body work that doesn’t load the injury still counts.',input:'Where, e.g. left ankle',yes:'Log the injury',no:'Cancel'});
  if(w)setLog(t,x=>{x.sick={k:'injury',part:w,at:now}})}
async function rSickYesterday(){const t=todayKey(),y=add(t,-1);if(!editable(y)||logOf(y).sick||new Date().getHours()>=12||info(y).cov)return;
  const ok=await ask({title:'Were you sick yesterday too?',text:'Yesterday can be declared once, the next morning only.',yes:'Yes',no:'No'});if(ok)setLog(y,x=>{x.sick={k:'fever',at:new Date().toISOString(),late:true}})}
document.addEventListener('click',e=>{if(e.target.closest('[data-sick]')){rSickAsk();return}const f=e.target.closest('[data-sickfix]');if(!f)return;const t=todayKey();
  if(f.dataset.sickfix==='undo')setLog(t,x=>{delete x.sick});else setLog(t,x=>{x.lv=x.lv||{};x.lv.body=Math.min(1,x.lv.body||0)})});
/* the week's rust, what came back, and "if next week goes like this one" */
function rReportHTML(ws){const w=rWeek(ws),f=rForecast(),X=rust(),cut=x=>Math.round(x*10)/10;if(parse(todayKey()).getDay()===0)rTone('report',w.rust>=.5?'rust':'clear');
  const fl=f?`If next week goes like this one: ${f.delta>=0?'+':'−'}${Math.abs(f.delta)} Rank XP${f.drop?`, rank ${f.drop.from} → ${f.drop.to} on ${fmtLong(f.drop.k)}`:''}.`:'';
  const sg=(x,c)=>x>=.05?c+cut(x):'0';
  return shWin('Rust report',`<div class="rrep"><div><b>${sg(w.rust,'−')}</b><span>Lost</span></div><div><b>${sg(w.rep,'+')}</b><span>Won back</span></div><div><b>${w.sun}</b><span>Sun marks</span></div><div><b>${cut(w.miss)}</b><span>Missed Bases</span></div></div>
    <p class="snote">Week of ${esc(fmtDM(ws))}. Rank XP ${w.start!=null?Math.round(w.start)+' → ':''}${w.end!=null?Math.round(w.end):Math.round(X.rx)} · lifetime ${Math.round(X.life)}.</p>${fl?`<p class="rfc">${esc(fl)}</p>`:''}`,'rrw')}

/* ===== Shadow: stats with rust, licence, Look chips ===== */
function rStatShown(k,earned){const p=rust().pools[k];if(!p)return earned;return Math.round((10+(earned-10)*rRet(k))*10)/10}
function rStatCell(k,earned,desc){const sh=rStatShown(k,earned),rc=sh<earned-.04,gl=earned>10?rGraceLeft(k):null;
  return `<div class="sv${rc?' rusty':''}"><span>${k}</span><b>${rc?sh.toFixed(1):sh}</b><small>${esc(desc)}</small>${rc?`<em class="peak">peak ${earned}</em>`:gl?`<em class="safe">safe ${gl} more day${gl===1?'':'s'}</em>`:''}</div>`}
function rLicHTML(){const h=hunterLic(),R=RC().lic;
  const txt=h.st==='valid'?(h.idle>=R.lapsing-3?`Valid · ${h.left} day${h.left===1?'':'s'} to a Body +1 or +2 before it starts lapsing`:'Valid'):
    h.st==='lapsing'?`Lapsing · lapses in ${h.left} day${h.left===1?'':'s'} without a Body +1 or +2`:
    h.st==='lapsed'?`Lapsed · counts as ${h.gate} in rank gates · STR and AGI back to ${Math.round(R.restore*100)}% and ${R.sessions} Body +1 or +2 sessions in 7 days restore it`:
    `Dropped ${h.raw} → ${h.eff} · retake the Rank ${h.raw} test whenever you’re ready`;
  return `<div class="nx lic ${h.st}"><i></i><span>Licence · ${esc(txt)}</span></div>`}
function rLookHTML(){const X=rust(),t=todayKey(),m=t.slice(0,7),sun=X.rows.filter(z=>z.sunC&&z.k.slice(0,7)===m).length,pc3=n=>Math.round(rRet(n)*100);
  const chip=(n,v,s)=>`<div class="rlc${v<100?' rusty':''}"><span>${n}</span><b>${v}%</b><small>${s}</small></div>`;
  const nights=(()=>{let n=0,k=add(t,-1);while(k>=RC().start&&((logOf(k).lv||{}).look||0)<2&&n<30){n++;k=add(k,-1)}return n})();
  return shWin('Look',`<div class="rlook">${chip('Skin',pc3('skin'),nights?`${nights} night${nights===1?'':'s'} missed`:'Night routine on track')}<div class="rlc sun${sun?' rusty':''}"><span>Sun</span><b>${sun}</b><small>marks this month · for good</small></div>${chip('Face',pc3('face'),'Face yoga')}${chip('Hair',pc3('hair'),'Doses, as prescribed')}</div>`)}
/* ===== Mind: skill chips ===== */
function rSkillHTML(){const X=rust(),ks=['code','build','talk','focus','wr'];
  return `<div class="rskills">${ks.map(k=>{const p=X.pools[k],r=Math.round(rRet(k)*100),dbt=p?p.debt:0,n=Math.ceil(dbt/2);
    return `<div class="rsk${r<100?' rusty':''}" style="--p:${r}"><i></i><b>${RNAME[k]}</b><span>${p&&p.Br>0?(r<100?`${r}% · ${n} session${n===1?'':'s'} to repair`:'Kept'):'Not started'}</span></div>`}).join('')}</div>`}

/* ===== Progress: lifetime vs Rank XP, weekly rust, XP left on the table ===== */
function rProgHTML(){const X=rust(),t=todayKey(),rows=X.rows.slice(-28),W=336,H=96;if(rows.length<2)return '';
  const lo=Math.min(...rows.map(r=>r.rx)),hi=Math.max(lo+1,...rows.map(r=>r.life)),xs=j=>(j/(rows.length-1)*W).toFixed(1),ys=v=>(H-4-(v-lo)/(hi-lo)*(H-10)).toFixed(1);
  const ln=f=>rows.map((r,j)=>(j?'L':'M')+xs(j)+' '+ys(f(r))).join(' ');
  let h=`<section class="pgs prust"><div class="pgt"><small>Lifetime and Rank XP</small><b>${Math.round(X.life)} lifetime · ${Math.round(X.rx)} Rank XP</b><span>${X.gap>=.5?`−${Math.round(X.gap)} rust right now; training wins it back at double speed`:'Nothing rusting right now'}</span></div>
   <svg class="pgline" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Lifetime XP and Rank XP, last ${rows.length} days"><path d="${ln(r=>r.life)}" class="lf"/><path d="${ln(r=>r.rx)}" class="rk"/></svg>
   <div class="pgax"><span>${esc(fmtDM(rows[0].k))}</span><span><i class="kl lf"></i>Lifetime <i class="kl rk"></i>Rank XP</span><span>Today</span></div></section>`;
  const wks=[];for(let j=3;j>=0;j--){const ws=add(monday(t),-7*j);if(add(ws,6)<cfg().start)continue;wks.push([ws,rWeek(ws)])}
  const mx=Math.max(1,...wks.map(w=>Math.max(w[1].rust,w[1].rep)));
  h+=`<section class="pgs prw"><div class="pgt"><small>Rust by week</small><b>Lost and won back</b><span>Missed Bases and sun marks count as lost</span></div><div class="rwk">${wks.map(([ws,w])=>`<div><span>${esc(fmtDM(ws))}</span><i class="l" style="--w:${(100*w.rust/mx).toFixed(0)}%"></i><b>${w.rust>=.05?'−'+Math.round(w.rust*10)/10:'0'}</b><i class="g" style="--w:${(100*w.rep/mx).toFixed(0)}%"></i><b>${w.rep>=.05?'+'+Math.round(w.rep*10)/10:'0'}</b></div>`).join('')}</div></section>`;
  h+=`<section class="pgs pgrec rx2"><div><b>${rLeft()}</b><span>XP left on the table</span><small>Last 7 days</small></div><div><b>${rSickDays()}</b><span>Sick days</span><small>Last 8 weeks, of ${RC().sick.per56}</small></div><div><b>${X.sun}</b><span>Sun marks</span><small>Since ${esc(fmtDM(RC().start))}</small></div><div><b>${X.peakL}</b><span>Best rank</span><small>Unlocks stay</small></div></section>`;
  return h}
