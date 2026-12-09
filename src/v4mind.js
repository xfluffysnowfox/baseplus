/* ===== Mind rank (Dec 9): quests, bosses, course coverage. Linked to the Hunter Rank at every rank. ===== */
var MRC=null;
const MRK='EDCBAS',mrI=c=>Math.max(0,MRK.indexOf(c||'E'));
function mResults(){return(S.mres&&Array.isArray(S.mres.items))?S.mres.items:[]}
const mTarget=x=>+(x&&x.t)||75;
const mBeat=r=>!!r&&+r.max>0&&100*(+r.score)/(+r.max)>=mTarget(r);
function mCover(){const C=pc();if(!C||!C.mind||!C.mind.syllabus)return{pct:0,dn:0,tot:0};const t=todayKey(),D=sylDone();let dn=0,tot=0;
  for(const s of C.mind.syllabus){if(!s.exam||s.exam<add(t,-14))continue;tot+=s.u.length;dn+=s.u.filter(u=>(D[s.id]||{})[u[0]]).length}
  return{pct:tot?Math.round(100*dn/tot):0,dn,tot}}
function mindRankCalc(){
  const C=qc();let passed=0,ret=0,qb=0;const best={};
  if(C)for(const L of C.lines)L.levels.forEach((lv,i)=>{const v=qV(L.n,i);if(!v.ok||v.re)return;passed++;if(v.rk)ret++;if(lv.id==='Boss')qb++;
    const b=mrI(lv.id==='Boss'?'S':lv.r);best[L.n]=Math.max(best[L.n]==null?-1:best[L.n],b)});
  const at=b=>Object.values(best).filter(x=>x>=b).length,R=mResults(),eb=R.filter(mBeat).length;
  const sem={};for(const r of R){if(!/^(midsem|compre)$/.test(r.k||''))continue;const k=r.sem||'?';(sem[k]=sem[k]||[]).push(r)}
  const LD=wrLad(),NT=LD?LD.traits.length:15,tl=n=>LD?LD.traits.filter(x=>(+x.lv||0)>=n).length:0;
  const season=Object.values(sem).some(a=>a.length>=6&&a.every(mBeat)),cv=mCover(),c=cv.pct,m=(a,b)=>Math.min(a,b);
  const need=[
    ['D',[[passed>=2,`Quests: ${m(passed,2)} of 2 levels passed`],[true,'Bosses: none needed yet'],[c>=50,`Coverage: ${c}% of 50%`],[true,'Traits: none needed yet']]],
    ['C',[[at(1)>=2,`Quests: an L2 passed on ${m(at(1),2)} of 2 lines`],[eb>=1,`Bosses: ${m(eb,1)} of 1 exam boss`],[c>=60,`Coverage: ${c}% of 60%`],[tl(1)>=3,`Traits: ${m(tl(1),3)} of 3 at L1 or higher`]]],
    ['B',[[at(2)>=2&&ret>=1,`Quests: an L3 on ${m(at(2),2)} of 2 lines, ${m(ret,1)} of 1 retention check`],[qb>=1||eb>=3,`Bosses: 1 Quest Boss (${m(qb,1)}/1) or 3 exam bosses (${m(eb,3)}/3)`],[c>=75,`Coverage: ${c}% of 75%`],[tl(2)>=8,`Traits: ${m(tl(2),8)} of 8 at L2 or higher`]]],
    ['A',[[at(3)>=2,`Quests: an L4 on ${m(at(3),2)} of 2 lines`],[qb>=1&&eb>=3,`Bosses: Quest Boss ${m(qb,1)}/1 and exam bosses ${m(eb,3)}/3`],[c>=90,`Coverage: ${c}% of 90%`],[tl(3)>=12,`Traits: ${m(tl(3),12)} of 12 at L3 or higher`]]],
    ['S',[[at(4)>=2,`Quests: an L5 or Boss on ${m(at(4),2)} of 2 lines`],[qb>=2&&season,`Bosses: Quest Bosses ${m(qb,2)}/2 and a full exam season at target${season?' (done)':''}`],[c>=100,`Coverage: ${c}% of 100%`],[tl(3)>=NT&&tl(4)>=5,`Traits: all ${NT} at L3 (${m(tl(3),NT)}/${NT}) and 5 at L4 (${m(tl(4),5)}/5)`]]]];
  let cur=0;for(let j=0;j<need.length;j++){if(need[j][1].every(x=>x[0]))cur=j+1;else break}
  return{cur:MRK[cur],need,passed,ret,qb,eb,cov:cv,season}}
function mindRank(){if(MRC)return MRC;const x=mindRankCalc(),ps=pst(),kept=(ps.mrank&&ps.mrank.r)||'E',r=mrI(x.cur)>mrI(kept)?x.cur:kept;
  MRC=Object.assign(x,{r,up:mrI(x.cur)>mrI(kept)});return MRC}
function hunterRaw(){return(S.sh&&S.sh.v&&S.sh.rank)||'E'}
function linkedRank(){const h=hunterRaw(),mr=mindRank().r;return{h,m:mr,e:mrI(mr)<mrI(h)?mr:h}}
function mindRankCheck(){if(!(M.last||G.skip))return;const m=mindRank();if(!m.up)return;const ps=pst();ps.mrank={r:m.cur,at:todayKey()};put('panels/state',ps);
  MRC=null;try{SFX.play('rank')}catch(e){}toast(`Mind rank <b>${m.cur}</b>`+(mrI(hunterRaw())<mrI(m.cur)?' · held by your Hunter Rank '+esc(hunterRaw()):''))}
function mrkHTML(){const x=mindRank(),L=linkedRank(),j=mrI(x.r),nx=x.need[j]||null,held=mrI(L.h)<mrI(L.m);
  const rows=nx?nx[1].map(b=>`<div class="mrr${b[0]?' ok':''}"><i aria-hidden="true">${b[0]?'✓':'·'}</i><span>${esc(b[1])}</span></div>`).join(''):'<p class="mrn">Top rank. From here it is you against your best self.</p>';
  return `<div class="mrk${held?' held':''}"><div class="mrb"><small>Mind rank</small><b>${esc(L.e)}</b></div><div class="mrt">
    <div class="k">Linked with your Hunter Rank · ${esc(L.h)}</div>
    ${held?`<p class="mrh">Your Mind rank is ${esc(L.m)}; held at ${esc(L.e)} until your Hunter Rank catches up.</p>`:mrI(L.h)>mrI(L.m)?`<p class="mrh">Your Hunter Rank is ${esc(L.h)}; it waits at ${esc(L.e)} for this one.</p>`:''}
    ${nx?`<div class="mrn">Rank ${esc(nx[0])} needs all four</div>`:''}${rows}</div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-exsave]');if(!b)return;const[n,d,id]=b.dataset.exsave.split('|');
  const sc=parseFloat(($('#exs-'+id)||{}).value),mx=parseFloat(($('#exm-'+id)||{}).value);
  if(!(mx>0)||!(sc>=0)||sc>mx){toast('Enter your marks and what the paper was out of');return}
  const C=pc(),ex=((C&&C.mind.exams)||[]).find(x=>x.n===n&&x.d===d)||{},o=S.mres&&Array.isArray(S.mres.items)?S.mres:{items:[]};
  o.items=o.items.filter(x=>!(x.n===n&&x.d===d));const r={n,d,score:sc,max:mx,t:mTarget(ex),k:ex.k||'',sem:ex.sem||'',at:new Date().toISOString()};o.items.push(r);
  S.mres=o;put('mind/results',o);MRC=null;try{SFX.play(mBeat(r)?'perfect':'sys')}catch(x){}toast(mBeat(r)?`<b>${esc(n)}</b>: exam boss beaten`:`${esc(n)} saved: below the ${mTarget(ex)}% target`);render()});
