function pgUnlock(letter){const C=qc();if(!C||!C.rules)return '';const R=C.rules,cur=rust().peakL,o=[];
  const at=(tab,rk)=>{let v=1;for(const k in tab||{})if(QR.indexOf(k)<=QR.indexOf(rk))v=Math.max(v,tab[k]);return v};
  const ord=n=>n+(n===2?'nd':n===3?'rd':'th');
  const cs=at(R.charSlots,letter),ls=at(R.lineSlots,letter);if(cs>at(R.charSlots,cur))o.push('a '+ord(cs)+' character slot');if(ls>at(R.lineSlots,cur))o.push('a '+ord(ls)+' quest line slot');
  return o.length?'opens '+o.join(' and '):''}
function renderProgress(){
  const st=stats(),c=cfg(),t=todayKey(),{daily,by}=baseTotals(),X=rust(),tot=Math.round(X.rx),L=levelOf(tot),rq=RANKS[X.rank],r={i:X.rank,n:rq[0],c:rq[2],next:RANKS[X.rank+1]||null},into=tot-L.at,need=L.next-L.at,fr=need?Math.min(1,into/need):0,nx=r.next;
  const C2=2*Math.PI*84,un=nx?pgUnlock(nx[0]):'';
  let h=`<section class="pgh" style="--rk:${r.c}"><div class="pgk"><span>Progress</span><span>Day ${st.day} of the build</span></div>
    <div class="pgem"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="84" class="tr"/>${Array.from({length:need>0&&need<=24?need:0},(_,j)=>{const a=-Math.PI/2+j*2*Math.PI/need;return `<line x1="${(100+76*Math.cos(a)).toFixed(1)}" y1="${(100+76*Math.sin(a)).toFixed(1)}" x2="${(100+70*Math.cos(a)).toFixed(1)}" y2="${(100+70*Math.sin(a)).toFixed(1)}" class="tk${j<into?' on':''}"/>`}).join('')}<circle cx="100" cy="100" r="84" class="pr" style="stroke-dasharray:${C2.toFixed(1)};stroke-dashoffset:${(C2*(1-fr)).toFixed(1)}"/></svg>
      <div class="pgb"><b>${r.n}</b><span>Rank</span></div></div>
    <div class="pgl"><b>Level ${L.l}</b><span>${into} of ${need} Rank XP to level ${L.l+1}</span><em>${tot} Rank XP · ${Math.round(X.life)} lifetime${X.holdLeft?` · rank ${esc(r.n)} on hold, ${X.holdLeft} day${X.holdLeft===1?'':'s'} left`:''}</em></div></section>`+rProgHTML();
  // rank road
  const R=RANKS;let p=1;for(let j=0;j<R.length-1;j++)if(L.l<R[j+1][1]){p=(j+(L.l-R[j][1])/(R[j+1][1]-R[j][1]))/(R.length-1);break}
  h+=`<section class="pgs pgroad"><div class="pgt"><small>Rank road</small><b>${nx?`Rank ${nx[0]} at level ${nx[1]}`:'Top rank reached'}</b>${nx?`<span>${nx[1]-L.l} level${nx[1]-L.l===1?'':'s'} to go${un?' · '+un:''}</span>`:''}</div>
    <div class="rroad"><div class="rrl"><i style="width:${(p*100).toFixed(1)}%"></i></div>${R.map((x,j)=>`<div class="rrn${j<r.i?' done':j===r.i?' now':''}" style="left:${(j/(R.length-1)*100).toFixed(1)}%;--c:${x[2]}"><b>${x[0]}</b><span>Lv ${x[1]}</span></div>`).join('')}</div></section>`;
  // stats
  const ks=T.map(x=>x.id),KE=ks.map(k=>rKept(k)),vals=KE.map(o=>o.k),sum=Math.max(1,KE.reduce((a,o)=>a+o.e,0));
  h+=`<section class="pgs pgstat"><div class="pgt"><small>Stats</small><b>Where your XP came from</b><span>Kept of earned · red is lost to rust, missed Bases and sun marks</span></div><div class="pgsw"><div class="pgrad">${radar(ks.map(k=>STAT[k]),vals,Math.max(3,...vals))}</div>
    <div class="pgsb">${T.map((tr,j)=>`<div class="pgsr ${tr.id}"><span>${STAT[tr.id]}<small>${tr.n}</small></span>${rKeptHTML(tr.id)}<i><u style="width:${(100*KE[j].k/sum).toFixed(1)}%"></u><s style="width:${(100*KE[j].l/sum).toFixed(1)}%"></s></i><em>${Math.round(100*KE[j].e/sum)}%</em></div>`).join('')}</div></div></section>`;
  // XP per day, 28 days, stacked by track
  const s0=add(t,-27)>c.start?add(t,-27):c.start,nd=Math.max(7,Math.round((parse(t)-parse(s0))/864e5)+1),ds=Array.from({length:nd},(_,j)=>add(s0,j)),W=336,H=96,RW={};for(const z of X.rows)RW[z.k]=z;const mxL=Math.max(0,...ds.map(k=>(RW[k]||{}).rust||0)),LH=mxL>=.05?26:0,bw=Math.min(28,Math.max(6,(W*.72)/nd)),gap=nd>1?(W-nd*bw)/(nd-1):0;let bars='';
  const DX={};for(const d of daily)DX[d[0]]=d[4]||{};const mxD=Math.max(9,...daily.slice(-nd).map(d=>d[1]));
  ds.forEach((k,j)=>{const x=j*(bw+gap),dx=DX[k]||{};let y=H;if(parse(k).getDay()===1&&j)bars+=`<line x1="${(x-gap/2).toFixed(1)}" y1="0" x2="${(x-gap/2).toFixed(1)}" y2="${H}" class="wk"/>`;
    if(k<c.start||k>t){bars+=`<rect x="${x.toFixed(1)}" y="${H-2}" width="${bw}" height="2" class="pre"/>`;return}
    let any=false;for(const tr of T){const v=dx[tr.id]||0;if(!v)continue;any=true;const hh=v/mxD*(H-4);y-=hh;bars+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw}" height="${(hh-1).toFixed(1)}" rx="1.5" class="${tr.id}"/>`}
    if(!any)bars+=`<rect x="${x.toFixed(1)}" y="${H-2}" width="${bw}" height="2" class="zero"/>`;
    const lo=(RW[k]||{}).rust||0;if(LH&&lo>=.05)bars+=`<rect x="${x.toFixed(1)}" y="${H+1}" width="${bw}" height="${Math.max(1.5,lo/mxL*(LH-2)).toFixed(1)}" rx="1.5" class="lost"><title>${esc(fmtDM(k))}: −${Math.round(lo*10)/10} XP</title></rect>`;
    if(k===t)bars+=`<circle cx="${(x+bw/2).toFixed(1)}" cy="${Math.max(4,y-7).toFixed(1)}" r="2.6" class="now"/>`});
  const w7=X.rows.filter(z=>z.k>add(t,-7)&&z.k<=t),l7=w7.reduce((a,z)=>a+z.rust,0),b7=w7.reduce((a,z)=>a+z.rep,0);
  const d7=daily.slice(-7).reduce((a,x)=>a+x[1],0),d14=daily.slice(-14,-7).reduce((a,x)=>a+x[1],0);
  h+=`<section class="pgs pgxp"><div class="pgt"><small>${nd>=28?'Last 28 days':'Since day 1'}</small><b>+${d7} earned · −${Math.round(l7)} lost · +${Math.round(b7)} won back</b><span>${daily.length>7?(d7>=d14?'Up '+(d7-d14)+' on the week before':'Down '+(d14-d7)+' on the week before'):'Each bar is one day: Mind, Body and Look stacked'}</span></div>
    <svg class="pgbars${LH?' wl':''}" viewBox="0 0 ${W} ${H+LH}" preserveAspectRatio="none" role="img" aria-label="XP per day for the last 28 days, with what each day lost below the line">${LH?`<line x1="0" y1="${H+.5}" x2="${W}" y2="${H+.5}" class="base"/>`:''}${bars}</svg><div class="pgax"><span>${esc(fmtDM(ds[0]))}</span><span>${ds[ds.length-1]===t?'Today':esc(fmtDM(ds[ds.length-1]))}</span></div></section>`;
  // records
  h+=`<section class="pgs pgrec"><div class="pgc${st.miss===1?' risk':''}"><small>Chain</small><b>${st.run}</b><span>${st.miss===1?'At risk: clear today to repair it':'days in a row'}</span><em>Best ${st.best} · repaired ${st.rep}</em></div>
    <div><b>${st.life}</b><span>Quests cleared</span><small>All three Bases</small></div><div><b>${st.peak}</b><span>Peak days</span><small>All nine rungs</small></div>
    <div><b>${st.floor==null?'–':st.floor}</b><span>Floor</span><small>${st.floor==null?'After your first full week':'Worst week, last 4'}</small></div><div><b>${st.left}</b><span>Skips left</span><small>This week, of ${c.skips}</small></div></section>`;
  // consistency grid (tap a day to open it)
  const m0=add(monday(t),-21)<monday(c.start)?monday(c.start):add(monday(t),-21),nw=Math.round((parse(monday(t))-parse(m0))/6048e5)+1;
  h+=`<section class="pgs pggrid"><div class="pgt"><small>Consistency</small><b>${nw<4?'Weeks so far':'Last 4 weeks'}</b><span>Tap a day to open it</span></div><div class="gh">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}<span>Base</span></div>`;
  for(let w=0;w<nw;w++){const ws=add(m0,7*w);let n=0;h+='<div class="gr">';
    for(let j=0;j<7;j++){const k=add(ws,j),pre=k<c.start,fut=k>t,i=info(k),s=st.status[k]||'';if(!pre&&i.all)n++;
      const bars2=pre||fut?'':T.map(tr=>`<i class="b ${tr.id} ${i.sk[tr.id]?'sk':''}" style="--h:${i.sk[tr.id]?1:(i.lv[tr.id]||0)}"></i>`).join('');
      h+=`<button class="cell ${pre?'pre':''} ${fut?'fut':''} ${s} ${k===t?'now':''}" data-k="${k}" ${pre||fut?'disabled':''} aria-label="${fmtLong(k)}">${bars2}<em>${parse(k).getDate()}</em></button>`}
    h+=`<span class="wn">${ws>t||add(ws,6)<c.start?'':n+'/7'}</span></div>`}
  h+=`<div class="key"><span><b style="background:var(--mind)"></b>Mind</span><span><b style="background:var(--body)"></b>Body</span><span><b style="background:var(--look)"></b>Look</span><span><b style="border:2px solid var(--bad)"></b>Missed</span><span><b style="border:2px dashed var(--mute)"></b>Repaired</span><span><b style="background:repeating-linear-gradient(45deg,var(--mute) 0 2px,transparent 2px 4px)"></b>Skip</span></div></section>`;
  h+=`<section class="pgs pgflow">${flowSection()}</section>`;
  const ks2=Object.keys(S.sun||{}).filter(k=>S.sun[k]&&(S.sun[k].w||S.sun[k].waist)).sort().reverse();
  h+=`<section class="pgs pgbody"><div class="pgt"><small>Body check</small><b>Sunday measurements</b></div>`;
  if(!ks2.length)h+=`<p class="mute">No Sunday check yet. First one: ${fmtLong(sunKey())}.</p>`;
  else{const rr=x=>x==null||x===''?'–':Number(x).toFixed(1);
    h+=`<div class="scroll"><table class="ms"><thead><tr><th>Sunday</th><th>kg</th><th>Waist</th><th>Chest</th><th>V</th></tr></thead><tbody>${ks2.slice(0,6).map(k=>{const s=S.sun[k];const v=s.waist&&s.chest?(s.waist/s.chest).toFixed(2):'–';return `<tr><td>${fmtDM(k)}</td><td>${rr(s.w)}</td><td>${rr(s.waist)}</td><td>${rr(s.chest)}</td><td>${v}</td></tr>`}).join('')}</tbody></table></div>`;
    const a=S.sun[ks2[0]],old=ks2.find(k=>k<=add(ks2[0],-28))||ks2[ks2.length-1],o=S.sun[old];
    if(old!==ks2[0]&&a.waist&&o.waist){const d=a.waist-o.waist;h+=`<p class="trend">Waist ${d<=0?'down':'up'} ${Math.abs(d).toFixed(1)} cm since ${fmtDM(old)}. The waist moves before the scale does.</p>`}}
  h+='</section><p class="clock">A gym habit takes about six months to set; one missed day barely changes that.</p>';
  $('#v-progress').innerHTML=(x13tab==='rank'?statusHTML():'')+h;if(x13tab==='rank')animateBase();const am=$('#amb');if(am)am.style.setProperty('--rkc',r.c)}
