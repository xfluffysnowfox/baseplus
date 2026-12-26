/* ===================== PROGRESS (v52, Dec 22, 2026, his "Build") =====================
   Rank (level card, emblem, rank road, records), Rust (lifetime against Rank XP, by week, left on the table), Stats (where
   the XP came from, a bar per day, the weeks, Sunday measurements), Flow (his runs). Every number comes from the same
   functions as before; only the open tab is built. animateBase() finds its parts by id: stlv, stbar, stxp, sbnum, sbp. */
const pgR1=v=>Math.round(v*10)/10,pgS=(n,w)=>n+' '+w+(n===1?'':'s');
const pgSec=(t,side,body,cls)=>`<section class="x-sec ${cls||''}"><h2 class="x-h">${t}${side?`<span>${side}</span>`:''}</h2>${body}</section>`;
const pgTile=(b,l,s)=>`<div><b>${b}</b><span>${l}</span>${s?`<small>${s}</small>`:''}</div>`;
function renderProgress(){const o=$('#v-progress'),X=rust();o.innerHTML={rank:pgRank,rust:rProgHTML,stats:pgStats,flow:flowSection}[x13tab]();
  d18Prog(o);x14Blade();if(x13tab==='rank')d19Blade();if(x13tab==='rank')animateBase();const am=$('#amb');if(am)am.style.setProperty('--rkc',RANKS[X.rank][2])}
/* what the next rank opens in Quests */
function pgUnlock(letter){const C=qc();if(!C||!C.rules)return '';const R=C.rules,cur=rust().peakL,o=[];
  const at=(tab,rk)=>{let v=1;for(const k in tab||{})if(QR.indexOf(k)<=QR.indexOf(rk))v=Math.max(v,tab[k]);return v},ord=n=>n+(n===2?'nd':n===3?'rd':'th');
  const cs=at(R.charSlots,letter),ls=at(R.lineSlots,letter);if(cs>at(R.charSlots,cur))o.push('a '+ord(cs)+' character slot');if(ls>at(R.lineSlots,cur))o.push('a '+ord(ls)+' quest line slot');
  return o.length?'Opens '+o.join(' and ')+'.':''}

/* the sword stays on the page between renders, so changing tab turns it. --b is where the rust ends */
const x14BladeH=()=>'<div class="b14bl"><div class="b14st"></div><div class="b14gl"></div><div class="b14ru"></div><div class="b14hi"></div><div class="b14du">'+Array.from({length:14},(_,i)=>`<i style="--l:${40+(i*37)%62}px;--t:${60+(i*83)%460}px;--d:${(3.4+(i%5)*.7).toFixed(1)}s;--w:${(i*.61).toFixed(1)}s;--m:${(i%2?1:-1)*(8+i*2)}px"></i>`).join('')+'</div></div>';
function x14Blade(){const e=$('#pblade'),on=view==='progress',b=document.body;if(!on){e.hidden=true;b.removeAttribute('data-pt');return}
  if(!e.childElementCount)e.innerHTML=x14BladeH();
  const X=rust(),r=X.life>0?Math.min(1,X.gap/X.life):0;b.dataset.pt=x13tab;const fresh=e.hidden;e.hidden=false;
  e.querySelector('.b14ru').style.setProperty('--b',(r<.005?-120:r>.995?700:40+r*510).toFixed(0)+'px');e.classList.toggle('clean',r<.005);
  if(fresh&&x13tab==='rank'&&!PCALM()){e.classList.add('in');setTimeout(()=>e.classList.remove('in'),700)}}

function pgRank(){const{daily}=baseTotals(),st=stats(),c=cfg(),X=rust(),tot=Math.round(X.rx),life=Math.round(X.life),t=todayKey(),D=daily.length?daily[daily.length-1]:null,today=D?D[1]:0,todayR=D?D[3]:0,i=info(t),R=RANKS;
  const from=shownXP!=null&&shownXP<tot?shownXP:tot,Lf=levelOf(from),L=levelOf(tot),rk=R[X.rank],nx=R[X.rank+1]||null,done=T.filter(tr=>(i.lv[tr.id]||0)>=1||i.sk[tr.id]).length;
  const gap=X.gap,span=L.next-L.at,pc2=v=>Math.max(0,Math.min(100,100*(v-L.at)/span)),ru=gap>=.5?Math.min(100,pc2(tot+gap))-pc2(tot):0,pace=rPace(),gh=pace.want>L.at&&pace.want<L.next?pc2(pace.want):null;
  const edge=[118,119,117,112,104,90];
  return `<section class="p-stage" aria-label="Level ${L.l}, rank ${rk[0]}, ${tot} Rank XP"><div class="p-col">
   <div class="p-rk${X.holdLeft?' hold':''}"><b>${rk[0]}</b>${X.holdLeft?`<span>On hold, ${pgS(X.holdLeft,'day')} left</span>`:''}</div>
   <div class="p-lv">Level <b id="stlv">${Lf.l}</b></div>
   <div class="bar"><i id="stbar" style="width:${Lf.l===L.l?pctIn(from,L):0}%"></i>${ru>0?`<u style="left:${pc2(tot).toFixed(1)}%;width:${ru.toFixed(1)}%"></u>`:''}${gh!=null?`<b style="left:${gh.toFixed(1)}%" title="85% pace since Monday"></b>`:''}</div>
   <p><b id="stxp">${tot-L.at}</b> of ${span} XP to level ${L.l+1}</p>
   ${gap>=.5?`<p class="ruw">−${Math.round(gap)} rust<small>Comes back 2× as fast</small></p>`:''}
   <div class="x-lvb"><dl><dt>Rank XP</dt><dd id="sbnum">${from}</dd><dt>Lifetime</dt><dd>${life}</dd><dt>Today</dt><dd>+${today} XP</dd><dt>Pace</dt><dd>${pace.behind?`${pace.behind} XP behind`:'On track'}</dd><dt>Slips</dt><dd class="${st.slips?'risk':''}">${st.slips>1?`${st.slips}, chain broken`:st.slips===1?'1 of 1, no more':'0 of 1'}</dd><dt>Build</dt><dd>Day ${st.day}</dd></dl></div></div>
   <ol class="p-road" aria-label="Rank road">${R.map((x,j)=>`<li class="${j<X.rank?'done':j===X.rank?'cur':''}" style="--y:${(548-j*(500/(R.length-1))).toFixed(0)}px;--r:${edge[j]||90}px">${x[0]}<small>${x[1]}</small></li>`).join('')}</ol></section>`
   +pgSec('Today',`${todayR} of 9 rungs, ${done} of 3 Bases`,`<div class="p-day">${T.map(tr=>{const v=i.lv[tr.id]||0;return `<div class="${v||i.sk[tr.id]?'on':''}">${tr.n}${[1,2,3].map(n=>`<i class="${tr.id}${v>=n?' on':''}"></i>`).join('')}</div>`}).join('')}</div>`)
   +(nx?pgSec('Next rank',`${nx[0]} at level ${nx[1]}`,`<p class="x-soft">${pgS(nx[1]-L.l,'level')} to go. ${pgUnlock(nx[0])}</p>`):'')
   +pgSec('Records','',`<div class="x-stats three">${pgTile(st.run,'Day chain',st.miss===1?'At risk: clear today':`Best ${st.best}, repaired ${st.rep}`)}${pgTile(st.life,'Quests cleared','All three Bases')}${pgTile(st.peak,'Peak days','All nine rungs')}${pgTile(st.floor==null?'–':st.floor,'Floor',st.floor==null?'After a full week':'Worst week of 4')}${pgTile(st.left,'Skips left','This week, of '+c.skips)}${pgTile(X.peakL,'Best rank','Unlocks stay')}</div>`)}

/* ---- Rust ---- */
function rProgHTML(){const X=rust(),t=todayKey(),rows=X.rows.slice(-28),W=336,H=120;
  if(rows.length<2)return '<p class="x-soft">The rust picture starts on day two.</p>';
  const lo=Math.min(...rows.map(r=>r.rx)),hi=Math.max(lo+1,...rows.map(r=>r.life)),ln=f=>rows.map((r,j)=>(j?'L':'M')+(j/(rows.length-1)*W).toFixed(1)+' '+(H-4-(f(r)-lo)/(hi-lo)*(H-10)).toFixed(1)).join(' ');
  let h=pgSec('Lifetime and Rank XP','',`<div class="x-duo"><div><b>${Math.round(X.life)}</b><span><i class="lf"></i>Lifetime</span></div><div><b>${Math.round(X.rx)}</b><span><i></i>Rank XP</span></div></div><p class="x-soft">${X.gap>=.5?`−${Math.round(X.gap)} rust right now. Training wins it back at double speed.`:'Nothing is rusting right now.'}</p>
   <svg class="x-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Lifetime XP and Rank XP, last ${rows.length} days"><defs><pattern id="rustP" patternUnits="userSpaceOnUse" width="120" height="120"><image href="fx/tile.webp" width="120" height="120"/></pattern></defs><path class="gap" d="${ln(r=>r.life)} ${rows.map((r,j)=>[j,r]).reverse().map(([j,r])=>'L'+(j/(rows.length-1)*W).toFixed(1)+' '+(H-4-(r.rx-lo)/(hi-lo)*(H-10)).toFixed(1)).join(' ')}Z"/><path d="${ln(r=>r.life)}" class="lf"/><path d="${ln(r=>r.rx)}"/></svg><div class="x-ax"><span>${esc(fmtDM(rows[0].k))}</span><span>Today</span></div>`);
  const wks=[];for(let j=3;j>=0;j--){const ws=add(monday(t),-7*j);if(add(ws,6)<cfg().start)continue;wks.push([ws,rWeek(ws)])}
  const mx=Math.max(1,...wks.map(w=>Math.max(w[1].rust,w[1].rep)));
  h+=pgSec('Rust by week','',`<div class="x-wk hd"><span></span><span>Lost</span><span>Won back</span></div>${wks.map(([ws,w])=>`<div class="x-wk"><span>${esc(fmtDM(ws))}</span><div class="lo" style="--p:${(100*w.rust/mx).toFixed(0)}%"><i></i><b>${w.rust>=.05?'−'+pgR1(w.rust):'0'}</b></div><div class="wo" style="--p:${(100*w.rep/mx).toFixed(0)}%"><i></i><b>${w.rep>=.05?'+'+pgR1(w.rep):'0'}</b></div></div>`).join('')}<p class="x-soft">Missed Bases and sun marks count as lost.</p>`);
  return h+pgSec('Left on the table','',`<div class="x-stats three">${pgTile(rLeft(),'XP not taken','Last 7 days')}${pgTile(rSickDays(),'Sick days','Last 8 weeks, of '+RC().sick.per56)}${pgTile(X.sun,'Sun marks','Since '+esc(fmtDM(RC().start)))}</div>`)}

/* ---- Stats ---- */
function pgStats(){const st=stats(),c=cfg(),t=todayKey(),{daily}=baseTotals(),X=rust(),ks=T.map(x=>x.id),KE=ks.map(k=>rKept(k)),vals=KE.map(o=>o.k),sum=Math.max(1,...KE.map(o=>o.e));
  let h=pgSec('Where your XP came from','',`<div class="x-from">${radar(ks.map(k=>STAT[k]),vals,Math.max(3,...vals))}<div>${T.map((tr,j)=>`<div class="fr ${tr.id}"><span>${tr.n}</span><b>${KE[j].k}<small> of ${KE[j].e}</small></b><i><u style="width:${(100*KE[j].k/sum).toFixed(1)}%"></u><s style="width:${(100*KE[j].l/sum).toFixed(1)}%"></s></i></div>`).join('')}</div></div><p class="x-soft">Kept, of earned. Orange is what rust, missed Bases and sun marks took.</p>`);
  /* XP per day, 28 days, stacked by track; what the day lost hangs below the line */
  const s0=add(t,-27)>c.start?add(t,-27):c.start,nd=Math.max(7,Math.round((parse(t)-parse(s0))/864e5)+1),ds=Array.from({length:nd},(_,j)=>add(s0,j)),W=336,H=96,RW={};for(const z of X.rows)RW[z.k]=z;
  const mxL=Math.max(0,...ds.map(k=>(RW[k]||{}).rust||0)),LH=mxL>=.05?26:0,bw=Math.min(28,Math.max(6,(W*.72)/nd)),gap=nd>1?(W-nd*bw)/(nd-1):0,DX={};for(const d of daily)DX[d[0]]=d[4]||{};const mxD=Math.max(9,...daily.slice(-nd).map(d=>d[1]));let bars='';
  ds.forEach((k,j)=>{const x=j*(bw+gap),dx=DX[k]||{};let y=H,any=false;if(parse(k).getDay()===1&&j)bars+=`<line x1="${(x-gap/2).toFixed(1)}" y1="0" x2="${(x-gap/2).toFixed(1)}" y2="${H}" class="wk"/>`;
    if(k<c.start||k>t){bars+=`<rect x="${x.toFixed(1)}" y="${H-2}" width="${bw}" height="2" class="pre"/>`;return}
    for(const tr of T){const v=dx[tr.id]||0;if(!v)continue;any=true;const hh=v/mxD*(H-4);y-=hh;bars+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${(hh-1).toFixed(1)}" class="${tr.id}"/>`}
    if(!any)bars+=`<rect x="${x.toFixed(1)}" y="${H-2}" width="${bw}" height="2" class="zero"/>`;
    const l=(RW[k]||{}).rust||0;if(LH&&l>=.05)bars+=`<rect x="${x.toFixed(1)}" y="${H+1}" width="${bw}" height="${Math.max(1.5,l/mxL*(LH-2)).toFixed(1)}" class="lost"><title>${esc(fmtDM(k))}: −${pgR1(l)} XP</title></rect>`});
  const w7=X.rows.filter(z=>z.k>add(t,-7)&&z.k<=t),l7=w7.reduce((a,z)=>a+z.rust,0),b7=w7.reduce((a,z)=>a+z.rep,0),d7=daily.slice(-7).reduce((a,x)=>a+x[1],0),d14=daily.slice(-14,-7).reduce((a,x)=>a+x[1],0);
  h+=pgSec('XP per day',nd>=28?'Last 28 days':'Since day 1',`<svg class="pgbars${LH?' wl':''}" viewBox="0 0 ${W} ${H+LH}" preserveAspectRatio="none" role="img" aria-label="XP per day, with what each day lost below the line"><defs><pattern id="rustP2" patternUnits="userSpaceOnUse" width="120" height="120"><image href="fx/tile.webp" width="120" height="120"/></pattern></defs>${LH?`<line x1="0" y1="${H+.5}" x2="${W}" y2="${H+.5}" class="base"/>`:''}${bars}</svg><div class="x-ax"><span>${esc(fmtDM(ds[0]))}</span><span>${ds[ds.length-1]===t?'Today':esc(fmtDM(ds[ds.length-1]))}</span></div>
   <p class="x-soft">Last 7 days: +${d7} earned, −${Math.round(l7)} lost, +${Math.round(b7)} won back.${daily.length>7?` ${d7>=d14?'Up '+(d7-d14):'Down '+(d14-d7)} on the week before.`:''}</p>`);
  /* the weeks: tap a day to open it */
  const m0=add(monday(t),-21)<monday(c.start)?monday(c.start):add(monday(t),-21),nw=Math.round((parse(monday(t))-parse(m0))/6048e5)+1;
  let g=`<div class="x-gr hd">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}<span>Clear</span></div>`;
  for(let w=0;w<nw;w++){const ws=add(m0,7*w);let n=0;g+='<div class="x-gr">';
    for(let j=0;j<7;j++){const k=add(ws,j),pre=k<c.start,fut=k>t,i=info(k),s=st.status[k]||'';if(!pre&&i.all)n++;
      g+=`<button class="cell ${pre?'pre':''} ${fut?'fut':''} ${s} ${k===t?'now':''}" data-k="${k}" ${pre||fut?'disabled':''} aria-label="${fmtLong(k)}">${pre||fut?'':`<span>${T.map(tr=>`<i class="${tr.id} ${i.sk[tr.id]?'sk':''}" style="--h:${i.sk[tr.id]?1:(i.lv[tr.id]||0)}"></i>`).join('')}</span>`}<em>${parse(k).getDate()}</em></button>`}
    g+=`<span class="wn">${ws>t||add(ws,6)<c.start?'':n+' of 7'}</span></div>`}
  h+=pgSec(nw<4?'Your weeks so far':'Last 4 weeks','Tap a day to open it',g+'<div class="x-key"><span><i class="mind"></i>Mind</span><span><i class="body"></i>Body</span><span><i class="look"></i>Look</span><span><i class="miss"></i>Missed</span><span><i class="rep"></i>Repaired</span><span><i class="sk"></i>Skip</span></div>','x-grid');
  const sn=Object.keys(S.sun||{}).filter(k=>S.sun[k]&&(S.sun[k].w||S.sun[k].waist)).sort().reverse();let m='';
  if(!sn.length)m=`<p class="x-soft">No Sunday check yet. First one: ${fmtLong(sunKey())}.</p>`;
  else{const rr=x=>x==null||x===''?'–':Number(x).toFixed(1);m=`<table class="x-tab"><thead><tr><th>Sunday</th><th>kg</th><th>Waist</th><th>Chest</th><th>V</th></tr></thead><tbody>${sn.slice(0,6).map(k=>{const s=S.sun[k];return `<tr><td>${fmtDM(k)}</td><td>${rr(s.w)}</td><td>${rr(s.waist)}</td><td>${rr(s.chest)}</td><td>${s.waist&&s.chest?(s.waist/s.chest).toFixed(2):'–'}</td></tr>`}).join('')}</tbody></table>`;
    const a=S.sun[sn[0]],old=sn.find(k=>k<=add(sn[0],-28))||sn[sn.length-1],o=S.sun[old];if(old!==sn[0]&&a.waist&&o.waist){const d=a.waist-o.waist;m+=`<p class="x-soft">Waist ${d<=0?'down':'up'} ${Math.abs(d).toFixed(1)} cm since ${fmtDM(old)}. The waist moves before the scale does.</p>`}}
  return h+pgSec('Sunday measurements','',m)+'<p class="x-soft x-end">A gym habit takes about six months to set; one missed day barely changes that.</p>'}

/* ---- Flow ---- */
function flowSection(){const t=todayKey(),m=monday(t),all=allRuns(),wk=all.filter(r=>r.day>=m&&r.day<=t);
  if(!all.length)return '<section class="x-sec"><h2 class="x-h">No runs yet</h2><p class="x-soft">Start one with the Start button on a Mind task.</p></section>';
  const mins=wk.reduce((s,r)=>s+(r.min||0),0),ab=wk.filter(r=>r.abs),av=(a,f)=>(a.reduce((s,r)=>s+(f(r)||0),0)/a.length).toFixed(1);
  let h=pgSec('This week','',`<div class="x-stats two">${pgTile(wk.length,wk.length===1?'Run':'Runs')}${pgTile((mins/60).toFixed(1),'Hours in runs')}${pgTile(ab.length?av(ab,r=>r.abs):'–','Absorption, of 5')}${pgTile(wk.length?av(wk,r=>r.lapses):'–','Lapses per run')}</div>`);
  const cols=[['easy','Too easy'],['right','Just right'],['hard','Too hard']],cnt={};let mx=1;for(const r of all){if(!r.abs||!r.ch)continue;const k=r.ch+r.abs;cnt[k]=(cnt[k]||0)+1;if(cnt[k]>mx)mx=cnt[k]}
  let f=`<div class="x-fm"><span></span>${cols.map(c=>`<span>${c[1]}</span>`).join('')}`;for(let a=5;a>=1;a--){f+=`<span>${a}</span>`;for(const c of cols){const n=cnt[c[0]+a]||0;f+=`<b class="${c[0]==='right'&&a>=4?'zone':''}" style="--o:${n?Math.round(25+75*n/mx):0}%">${n||''}</b>`}}
  h+=pgSec('Flow map','Every run',f+'</div><p class="x-soft">Rows are how absorbed you were, 5 at the top. Flow lives in the two outlined boxes: just right, 4 or 5.</p>');
  const W=[['Early morning',4,8],['Morning',8,12],['Afternoon',12,16],['Evening',16,20],['Night',20,24],['Late night',0,4]],rows=W.map(w=>{const rs=all.filter(r=>r.abs&&r.hour>=w[1]&&r.hour<w[2]);return{n:w[0],c:rs.length,a:rs.length?rs.reduce((s,r)=>s+r.abs,0)/rs.length:0}}).filter(x=>x.c),best=rows.slice().sort((a,b)=>b.a-a.a)[0];
  return h+pgSec('Best flow window','',(all.length<10?`<p class="x-soft">Fair after 10 runs, ${all.length} so far. An early read:</p>`:'')+rows.map(x=>`<div class="x-fw${all.length>=10&&x===best?' best':''}"><span>${x.n}</span><div class="x-meter" style="--p:${Math.round(x.a/5*100)}%"><i></i></div><b>${x.a.toFixed(1)}</b><small>${pgS(x.c,'run')}</small></div>`).join(''))}
addEventListener('scroll',()=>document.body.classList.toggle('scr',scrollY>70),{passive:true});
