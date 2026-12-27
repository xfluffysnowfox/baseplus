/* ===================== WHITE ROOM FLOW RUNS (v39, Dec 20, 2026, his "Build") =====================
   mind/psych.json flow[] = {id, kind ('theory'|'retention'|'rehearsal'), t, pdf (path in the data repo, mind/flow/*.pdf), min, xp, from?, to?, ideal? (retention)}.
   Placement, worked out on the first open of each day (before the Social pick) and saved for today in panels/state.json wrSch {wk, at{id: date}}:
   - every day gets a load in minutes: its Mind, Body and Look rungs (min, or the queue's guess), +20 if a Social challenge is picked or likely
     (the Social scheduler simulated forward without flow runs), +180 a full busy day, +60 a light one; paper days take nothing, a paper eve only runs of 20 min or less.
   - theory runs (his rule): the N lightest days of the window for the N runs, in book order (run 2 after run 1); equal loads go to the day closest to the
     weekend from the end (settings tie order: Fri, Thu, Sat, Sun, Wed, Tue, Mon).
   - retention (his rule): the one lightest day left (no theory run), ties to the day nearest its ideal date; if every day has a theory run, the lightest of those.
   - a run placed on today is locked; a missed run stays where it was and shows as catch-up; a run with no fitting day says so (the Saturday run moves it).
   The Social scheduler waits on a flow-run day if the week still has another free day, else caps that day's challenge at 60 minus the run's minutes (min 10).
   Hidden Evaluation (per trait, never shown): W = 20 x level (-10 if its check is 14+ days overdue), S' = weighted Social rating of its linked skills
   (whiteroom.json link {trait: {main[], sup[]}}, main 2, support 1) / 0.6, capped at 100; E = (W+S')/2 x (1 - 0.5 x |W-S'|/100) (v39.1: never stuck at 0 while one side is still at 0; balance scores highest); G = W - S'. Each linked skill of a trait with
   G > 0 gets up to +0.10 x G/100 on its Social pick priority (support half). Numbers in settings wr.sched. Rules in the data README, "White Room flow runs". */
const WFDEF={cap:60,minCap:10,soc:20,busyFull:180,busyLight:60,eveMax:20,tie:[5,4,6,0,3,2,1],ev:{scale:.6,boost:.1,main:2,sup:1,overdue:14,k:.5}};
function WF(){const s=((cfg()||{}).wr||{}).sched||{};return Object.assign({},WFDEF,s,{ev:Object.assign({},WFDEF.ev,s.ev||{})})}
function wfRuns(){const P=S.mpsy;if(!P||!Array.isArray(P.flow))return[];const ws=P.week||monday(todayKey());
  return P.flow.filter(r=>r&&r.id).map((r,i)=>Object.assign({kind:'theory',min:40,xp:2,ord:i},r,{from:r.from||ws,to:r.to||add(ws,6),min:Math.max(5,+r.min||40)}))}
function wfTie(d){const o=WF().tie,i=o.indexOf(parse(d).getDay());return i<0?9:i}
function wfLoad(d,soc){const p=(S.plan||{})[d]||{},c=WF();let m=0;
  for(const tr of ['mind','body','look']){const T=p[tr];if(!T)continue;for(const k of ['b','p1','p2']){const x=T[k];if(!x||x.rest)continue;m+=qnMin(x,k==='b'?10:k==='p1'?45:30)}}
  if(soc&&soc.has(d))m+=c.soc;const bl=socBusyLv(d);if(bl==='full')m+=c.busyFull;else if(bl==='light')m+=c.busyLight;return m}
var WFC={k:'',v:null};
function wfKey(t){const ps=pst();return t+'|'+JSON.stringify((S.mpsy||{}).flow||[])+'|'+JSON.stringify(ps.wrSch||{})+'|'+JSON.stringify(ps.socSch||{}).length+'|'+Object.keys(S.log||{}).length+'|'+Object.keys(S.plan||{}).join(',').length+'|'+JSON.stringify(Object.keys(S.log||{}).filter(k=>k>=add(t,-7)).map(k=>(S.log[k]||{}).wr||0))}
function wfPlace(t){t=t||todayKey();const key=wfKey(t);if(WFC.k===key)return WFC.v;
  const runs=wfRuns(),c=WF(),ps=pst(),sv=(ps.wrSch&&ps.wrSch.at)||{},at={},why={},load={};
  if(!runs.length){WFC={k:key,v:{at,why,load,runs}};return WFC.v}
  const hi=runs.reduce((m,r)=>r.to>m?r.to:m,t),soc=new Set(),xs=[];
  for(let d=t;d<=hi;d=add(d,1)){const r=(ps.socSch||{})[d];if(r){if(r.opt&&r.opt.length)soc.add(d);continue}
    try{const G=socGate(d,d!==t,xs,true);if(G.ok){xs.push(d);soc.add(d)}}catch(e){}}
  for(let d=t;d<=hi;d=add(d,1))load[d]=wfLoad(d,soc);
  const fits=(d,r)=>d>=r.from&&d<=r.to&&d>=t&&socExam(d)!=='paper'&&!(socExam(d)==='eve'&&r.min>c.eveMax);
  const taken=new Set();
  for(const r of runs){const s=sv[r.id],dn=wrDone(r.id);
    if(dn){at[r.id]=s&&s<=dn?s:dn;why[r.id]='done';if(at[r.id]>=t)taken.add(at[r.id]);continue}
    if(s&&s<=t){at[r.id]=s;why[r.id]=s<t?'missed':'today';taken.add(s)}}
  /* theory: the N lightest days, then book order */
  const th=runs.filter(r=>r.kind==='theory'&&!at[r.id]).sort((a,b)=>a.ord-b.ord);
  const after=runs.filter(r=>r.kind==='theory'&&at[r.id]).reduce((m,r)=>at[r.id]>m?at[r.id]:m,'');
  if(th.length){const cand=[];for(let d=t;d<=hi;d=add(d,1)){if(taken.has(d)||(after&&d<=after))continue;if(th.some(r=>fits(d,r)))cand.push(d)}
    cand.sort((a,b)=>load[a]-load[b]||wfTie(a)-wfTie(b));const pick=cand.slice(0,th.length).sort();
    th.forEach((r,i)=>{const d=pick[i];if(d&&fits(d,r)){at[r.id]=d;why[r.id]='light';taken.add(d)}else why[r.id]='nofit'})}
  /* retention and (v60) the week's rehearsal: the one lightest day left, nearest its ideal date */
  for(const r of runs.filter(r=>r.kind!=='theory'&&!at[r.id])){const id=r.ideal||r.to,ord=(a,b)=>load[a]-load[b]||Math.abs(pDays(id,a))-Math.abs(pDays(id,b))||wfTie(a)-wfTie(b);
    let cand=[];for(let d=t;d<=hi;d=add(d,1))if(!taken.has(d)&&fits(d,r))cand.push(d);
    if(!cand.length)for(let d=t;d<=hi;d=add(d,1))if(fits(d,r))cand.push(d);
    cand.sort(ord);if(cand[0]){at[r.id]=cand[0];why[r.id]='light';taken.add(cand[0])}else why[r.id]='nofit'}
  WFC={k:key,v:{at,why,load,runs}};return WFC.v}
/* the days with a flow run (from today's placement), minutes per day, for the Social scheduler */
function wfDays(){const P=wfPlace(todayKey()),m=new Map();for(const r of P.runs||[]){const d=P.at[r.id];if(d)m.set(d,(m.get(d)||0)+r.min)}return m}
/* lock today's runs (first open of the day, before the Social pick) */
function wfEnsure(t){t=t||todayKey();const runs=wfRuns();if(!runs.length)return;const ps=pst();if(!Object.keys(ps).length)return;
  const P=wfPlace(t),ws=(S.mpsy||{}).week||monday(t),cur=ps.wrSch&&ps.wrSch.wk===ws?ps.wrSch:{wk:ws,at:{}};let ch=cur!==ps.wrSch;
  for(const r of runs)if(P.at[r.id]===t&&cur.at[r.id]!==t){cur.at[r.id]=t;ch=true}
  if(ch){ps.wrSch=cur;put('panels/state',ps);WFC.k=''}}
/* hidden Evaluation */
function wfEval(x){const L=wrLad(),lk=(S.mwr||{}).link||{},c=WF().ev,t=todayKey(),out={};if(!L)return out;x=x||socCalc();
  for(const tr of L.traits){const m=lk[tr.id];if(!m)continue;const lv=Math.max(0,Math.min(5,+tr.lv||0));let W=20*lv;if(tr.check&&pDays(tr.check,t)>=c.overdue)W=Math.max(0,W-10);
    let sw=0,sv=0;for(const[ks,w]of [[m.main||[],c.main],[m.sup||[],c.sup]])for(const k of ks)if(x.st&&x.st[k]){sw+=w;sv+=w*Math.min(100,+x.st[k].R||0)}
    const Sr=sw?sv/sw:0,S1=Math.min(100,Sr/c.scale),E=(W+S1)/2*(1-c.k*Math.abs(W-S1)/100);out[tr.id]={W,S:Sr,S1,E,G:W-S1,main:m.main||[],sup:m.sup||[]}}
  return out}
function wfEvalBoost(x){const E=wfEval(x),c=WF().ev,b={};for(const id in E){const e=E[id];if(!(e.G>0))continue;const g=Math.min(1,e.G/100);
    for(const k of e.main)b[k]=Math.max(b[k]||0,c.boost*g);for(const k of e.sup)b[k]=Math.max(b[k]||0,c.boost*g*c.sup/c.main)}return b}
/* the White Room panel's flow cards */
function wfDayLab(d,t){const k=pDays(t,d);return k===0?'Today':k===1?'Tomorrow':DN[parse(d).getDay()].slice(0,3)+' '+fmtDM(d)}
async function wfOpen(path,name){try{const sha=(M.img||{})[path];let c=null;try{c=await caches.open('bp-flow')}catch(e){}
    const k='https://baseplus.cache/flow/'+(sha||path);let r=c?await c.match(k):null;
    if(!r&&sha&&G.token&&navigator.onLine){const res=await fetch('https://api.github.com/repos/'+encodeURIComponent(G.owner)+'/'+encodeURIComponent(G.repo)+'/git/blobs/'+sha,{headers:{'Accept':'application/vnd.github.raw+json','Authorization':'Bearer '+G.token,'X-GitHub-Api-Version':'2022-11-28'}});
      if(res.ok){const b=await res.blob();r=new Response(b,{headers:{'Content-Type':'application/pdf'}});if(c)await c.put(k,r.clone())}}
    if(!r){toast(navigator.onLine?'That PDF isn’t in your data yet. Pull to refresh, or ask the chat for it.':'Offline, and this PDF isn’t saved on the phone yet.');return}
    const b=new Blob([await r.blob()],{type:'application/pdf'}),u=URL.createObjectURL(b),a=document.createElement('a');
    a.href=u;a.download=String(name||'flow-run').replace(/[^\w\- ]+/g,'').trim()+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
    toast('Saved. Open it from downloads in Chrome, Drive or Xodo so its buttons work.')}catch(e){toast('Couldn’t open the PDF.')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wfopen]');if(!b)return;e.preventDefault();const i=b.dataset.wfopen.indexOf('|');wfOpen(b.dataset.wfopen.slice(0,i),b.dataset.wfopen.slice(i+1))});
/* v67: how long a run took. A ticked flow run asks for its minutes, on Main and in the White Room. They go in that day's log as wrn {id: "22 min"},
   the note scripts/wr_pace.py reads (same reading here: "22", "22 min" or "1 h 5 min", from 2 to 240). A longer note already there stays behind the minutes. */
let wrmEdit=null;const wrmV={};
function wrmRead(v){v=String(v||'').toLowerCase().trim();if(/^\d{1,3}$/.test(v))v+=' min';const h=v.match(/(\d+)\s*h(?:r|rs|our|ours)?\b/),m=v.match(/(\d+)\s*m(?:in|ins|inute|inutes)?\b/);if(!h&&!m)return 0;const n=(h?+h[1]*60:0)+(m?+m[1]:0);return n>=2&&n<=240?n:0}
function wrmNote(id){const d=wrDone(id);return d?String((logOf(d).wrn||{})[id]||''):''}
function wrmHTML(r){if(!r||!r.id||r.kind==='rehearsal'||!wrDone(r.id))return'';const id=esc(r.id),n=wrmRead(wrmNote(r.id));
  if(n&&wrmEdit!==r.id)return `<div class="wrm got"><span>Took ${qnFmt(n)}</span><button type="button" class="x-link" data-wrme="${id}">Change</button></div>`;
  return `<div class="wrm"><label for="wrm-${id}">How many minutes did it take?</label><input type="text" inputmode="numeric" autocomplete="off" maxlength="12" id="wrm-${id}" data-wrmin="${id}" value="${esc(wrmV[r.id]!=null?wrmV[r.id]:n||'')}" placeholder="${Math.round(+r.min)||20}"><button type="button" class="x-btn q" data-wrm="${id}">Save</button></div>`}
function wrmSave(id){const i=document.querySelector(`[data-wrmin="${CSS.escape(id)}"]`),d=wrDone(id),n=wrmRead(i&&i.value);if(!i||!d)return;if(!n){toast('Write it in minutes, like 22. It can be 2 to 240.');i.focus();return}
  wrmEdit=null;delete wrmV[id];i.blur();setLog(d,L=>{L.wrn=L.wrn||{};const o=String(L.wrn[id]||'').replace(/^\s*(\d{1,3}\s*h\s*)?\d{1,3}(\s*min\b\.?\s*|\s*$)/i,'').trim();L.wrn[id]=(n+' min'+(o?'. '+o:'')).slice(0,240)});try{SFX.play('sys')}catch(e){}toast((wfRuns().find(r=>r.id===id)||{}).kind==='theory'?'Saved. It sets how much fits in a week.':'Saved.')}
document.addEventListener('input',e=>{const i=e.target;if(i&&i.dataset&&i.dataset.wrmin)wrmV[i.dataset.wrmin]=i.value});
document.addEventListener('keydown',e=>{const i=e.target;if(e.key==='Enter'&&i&&i.dataset&&i.dataset.wrmin){e.preventDefault();wrmSave(i.dataset.wrmin)}});
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;if(b=q('[data-wrm]')){wrmSave(b.dataset.wrm);return}
  if(b=q('#mwr [data-wr]')){const id=b.dataset.wr.split('|')[0];setTimeout(()=>{const i=document.querySelector(`#mwr [data-wrmin="${CSS.escape(id)}"]`),r=i&&i.getBoundingClientRect();if(r&&(r.bottom>innerHeight-100||r.top<80))scrollBy({top:r.top-innerHeight/2,behavior:PCALM()?'auto':'smooth'})},120);return}
  if(b=q('[data-wrme]')){const id=b.dataset.wrme;wrmEdit=id;render();setTimeout(()=>{const i=document.querySelector(`[data-wrmin="${CSS.escape(id)}"]`);if(i){i.focus({preventScroll:true});i.select()}},60)}});
