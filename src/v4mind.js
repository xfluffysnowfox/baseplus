/* ===== Mind rank (Dec 9): quests, bosses, course coverage. Linked to the Hunter Rank at every rank. ===== */
var MRC=null;
const MRK='EDCBAS',mrI=c=>Math.max(0,MRK.indexOf(c||'E'));
function mResults(){return(S.mres&&Array.isArray(S.mres.items))?S.mres.items:[]}
const mTarget=x=>+(x&&x.t)||75;
const mBeat=r=>!!r&&+r.max>0&&100*(+r.score)/(+r.max)>=mTarget(r);
function mCover0(){const C=pc();if(!C||!C.mind||!C.mind.syllabus)return{pct:100,dn:0,tot:0,waived:true};const t=todayKey(),D=sylDone(),Mm=rMem();let dn=0,tot=0,cr=0;
  for(const s of C.mind.syllabus){if(!s.exam||s.exam<add(t,-14))continue;tot+=s.u.length;for(const u of s.u){if(!(D[s.id]||{})[u[0]])continue;dn++;const m=Mm[s.id+'|'+u[0]];cr+=m?m.c:0}}
  if(!tot)return{pct:100,dn:0,tot:0,waived:true};
  if(t<RC().start)return{pct:Math.round(100*dn/tot),dn,tot}; // before rust.start: ticked units, as before
  return{pct:Math.round(100*cr/tot),dn,tot,cr}}
function mindRankCalc(){
  const C=qc();let passed=0,ret=0,qb=0;const best={};
  if(C)for(const L of C.lines)L.levels.forEach((lv,i)=>{const v=qV(L.n,i);if(!v.ok||v.re)return;passed++;if(v.rk)ret++;if(lv.id==='Boss')qb++;
    const b=mrI(lv.id==='Boss'?'S':lv.r);best[L.n]=Math.max(best[L.n]==null?-1:best[L.n],b)});
  const at=b=>Object.values(best).filter(x=>x>=b).length,R=mResults(),eb=R.filter(mBeat).length;
  const sem={};for(const r of R){if(!/^(midsem|compre)$/.test(r.k||''))continue;const k=r.sem||'?';(sem[k]=sem[k]||[]).push(r)}
  const LD=wrLad(),NT=LD?LD.traits.length:15,tl=n=>LD?LD.traits.filter(x=>wrLvEff(x)>=n).length:0;
  const season=Object.values(sem).some(a=>a.length>=6&&a.every(mBeat)),cv=mCover(),c=cv.pct,m=(a,b)=>Math.min(a,b),cvt=x=>cv.waived?'Coverage: no paper in the window, so it doesn’t count':cv.cr==null?`Coverage: ${c}% of ${x}%`:`Coverage: ${c}% remembered of ${x}%`;
  const need=[
    ['D',[[passed>=2,`Quests: ${m(passed,2)} of 2 levels passed`],[true,'Bosses: none needed yet'],[c>=50,cvt(50)],[true,'Traits: none needed yet'],socNeed('D'),craNeed('D')]],
    ['C',[[at(1)>=2,`Quests: an L2 passed on ${m(at(1),2)} of 2 lines`],[eb>=1,`Bosses: ${m(eb,1)} of 1 exam boss`],[c>=60,cvt(60)],[tl(1)>=3,`Traits: ${m(tl(1),3)} of 3 at L1 or higher`],socNeed('C'),craNeed('C')]],
    ['B',[[at(2)>=2&&ret>=1,`Quests: an L3 on ${m(at(2),2)} of 2 lines, ${m(ret,1)} of 1 retention check`],[qb>=1||eb>=3,`Bosses: 1 Quest Boss (${m(qb,1)}/1) or 3 exam bosses (${m(eb,3)}/3)`],[c>=75,cvt(75)],[tl(2)>=8,`Traits: ${m(tl(2),8)} of 8 at L2 or higher`],socNeed('B'),craNeed('B')]],
    ['A',[[at(3)>=2,`Quests: an L4 on ${m(at(3),2)} of 2 lines`],[qb>=1&&eb>=3,`Bosses: Quest Boss ${m(qb,1)}/1 and exam bosses ${m(eb,3)}/3`],[c>=90,cvt(90)],[tl(3)>=12,`Traits: ${m(tl(3),12)} of 12 at L3 or higher`],socNeed('A'),craNeed('A')]],
    ['S',[[at(4)>=2,`Quests: an L5 or Boss on ${m(at(4),2)} of 2 lines`],[qb>=2&&season,`Bosses: Quest Bosses ${m(qb,2)}/2 and a full exam season at target${season?' (done)':''}`],[c>=100,cvt(100)],[tl(3)>=NT&&tl(4)>=5,`Traits: all ${NT} at L3 (${m(tl(3),NT)}/${NT}) and 5 at L4 (${m(tl(4),5)}/5)`],socNeed('S'),craNeed('S')]]];
  let cur=0;for(let j=0;j<need.length;j++){if(need[j][1].every(x=>x[0]))cur=j+1;else break}
  return{cur:MRK[cur],need,passed,ret,qb,eb,cov:cv,season}}
/* a trait whose retention check is 14+ days overdue counts one level lower until it is checked */
function wrLvEff(x){const lv=+x.lv||0,ck=x.check;return lv>0&&ck&&ck<=add(todayKey(),-RC().unverified)?lv-1:lv}
function mindRank(){if(MRC)return MRC;const x=mindRankCalc(),ps=pst(),m=ps.mrank||{},kept=m.r||'E',t=todayKey(),H=RC().mindHold;let r=kept,up=false,down=false,holdLeft=0;
  if(mrI(x.cur)>mrI(kept)){r=x.cur;up=true}
  else if(mrI(x.cur)<mrI(kept)){const lo=m.low||t;let d=pDays(lo,t);for(let k=lo;k<t;k=add(k,1))if((logOf(k).sick||{}).k==='fever')d--;
    if(d>=H){r=MRK[mrI(kept)-1];down=true}else holdLeft=H-d}
  MRC=Object.assign(x,{r:down?MRK[mrI(kept)-1]:r,kept,up,down,holdLeft,low:m.low||null});return MRC}
function hunterRaw(){return(S.sh&&S.sh.v&&S.sh.rank)||'E'}
/* the Hunter side of the link: the recorded rank, less any drop, one lower while the licence is lapsed */
function linkedRank(){const h=hunterLic().gate,mr=mindRank().r;return{h,m:mr,e:mrI(mr)<mrI(h)?mr:h}}
function mindRankCheck(){if(!(M.last||G.skip))return;const m=mindRank(),ps=pst(),o=ps.mrank||{},t=todayKey();
  if(m.up){ps.mrank={r:m.cur,at:t};put('panels/state',ps);MRC=null;try{SFX.play('rank')}catch(e){}toast(`Mind rank <b>${m.cur}</b>`+(mrI(linkedRank().h)<mrI(m.cur)?' · held by your Hunter Rank '+esc(linkedRank().h):''));return}
  if(m.down){ps.mrank={r:m.r,at:t,low:mrI(m.cur)<mrI(m.r)?t:undefined};put('panels/state',ps);MRC=null;try{SFX.play('drop')}catch(e){}toast(`[ Rank adjusted ] Mind rank ${esc(m.kept)} → <b>${esc(m.r)}</b>`);return}
  if(mrI(m.cur)<mrI(m.kept)&&!o.low){ps.mrank=Object.assign({},o,{low:t});put('panels/state',ps);MRC=null;try{SFX.play('hold')}catch(e){}return}
  if(mrI(m.cur)>=mrI(m.kept)&&o.low){const n=Object.assign({},o);delete n.low;ps.mrank=n;put('panels/state',ps);MRC=null;try{SFX.play('clear')}catch(e){}toast('Mind rank hold cleared')}}
function mrkHTML(){const x=mindRank(),L=linkedRank(),j=mrI(x.r),nx=x.need[j]||null,held=mrI(L.h)<mrI(L.m),bad=x.need[Math.max(0,j-1)];
  const rows=nx?nx[1].map(b=>`<div class="mrr${b[0]?' ok':''}"><i aria-hidden="true">${b[0]?'✓':'·'}</i><span>${esc(b[1])}</span></div>`).join(''):'<p class="mrn">Top rank. From here it is you against your best self.</p>';
  return `<div class="mrk${held?' held':''}"><div class="mrb"><small>Mind rank</small><b>${esc(L.e)}</b></div><div class="mrt">
    <div class="k">Linked with your Hunter Rank · ${esc(L.h)}</div>
    ${held?`<p class="mrh">Your Mind rank is ${esc(L.m)}; held at ${esc(L.e)} until your Hunter Rank catches up.</p>`:mrI(L.h)>mrI(L.m)?`<p class="mrh">Your Hunter Rank is ${esc(L.h)}; it waits at ${esc(L.e)} for this one.</p>`:''}
    ${x.holdLeft?`<p class="mrh">Mind rank ${esc(x.kept)} on hold · ${x.holdLeft} day${x.holdLeft===1?'':'s'} left · ${esc((bad?bad[1].filter(b=>!b[0]).map(b=>b[1].split(':')[0]):[]).join(', ')||'one part')} is holding it</p>`:''}
    ${nx?`<div class="mrn">Rank ${esc(nx[0])} needs all six</div>`:''}${rows}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-exsave]');if(!b)return;const[n,d,id]=b.dataset.exsave.split('|');
  const sc=parseFloat(($('#exs-'+id)||{}).value),mx=parseFloat(($('#exm-'+id)||{}).value);
  if(!(mx>0)||!(sc>=0)||sc>mx){toast('Enter your marks and what the paper was out of');return}
  const C=pc(),ex=((C&&C.mind.exams)||[]).find(x=>x.n===n&&x.d===d)||{},o=S.mres&&Array.isArray(S.mres.items)?S.mres:{items:[]};
  o.items=o.items.filter(x=>!(x.n===n&&x.d===d));const r={n,d,score:sc,max:mx,t:mTarget(ex),k:ex.k||'',sem:ex.sem||'',at:new Date().toISOString()};o.items.push(r);
  S.mres=o;put('mind/results',o);MRC=null;try{SFX.play(mBeat(r)?'perfect':'sys')}catch(x){}toast(mBeat(r)?`<b>${esc(n)}</b>: exam boss beaten`:`${esc(n)} saved: below the ${mTarget(ex)}% target`);render()});
