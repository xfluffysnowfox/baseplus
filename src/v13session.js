/* ===================== SESSION SCREEN (v51, his "Build") =====================
   His rule: read the whole card once, then run it straight through. No chat, no typing, one report at the end.
   Body rungs with a step list run block by block. Mind runs keep their four checks, the ring and the right/wrong counter.
   Same R, saveR, getLock and #run as before (index base); R.bi is the block, R.bs its start, R.d the steps it began with. */
/* A rung's step list -> {blocks:[{t,b,s,cues}],notes:[],stop:[]}. s = countdown seconds, 0 = count up. No line is dropped:
   what isn't a block shows on the start screen, and the stop lines stay one tap away. */
function sessionBlocks(d){
  const L=(d||[]).map(x=>String(x).trim()).filter(Boolean),num=L.filter(x=>/^\d+\.\s/.test(x)).length>=2;
  const STOP=/^(pain|sharp pain|sick|stop if)\b/i,CUE=/^[\w\s-]{3,30}\bcue:/i;
  const NOTE=/^(new base|flow rule|go straight|no second|moved from|left out|send one|evening combat|morning \(|one[- ]block|before you start|numbers? to|report|log |if |waist going)/i;
  const out={blocks:[],notes:[],stop:[]};
  for(const x of L){
    if(STOP.test(x)){out.stop.push(x);continue}
    const n=/^\d+\.\s/.test(x);
    if(!n&&CUE.test(x)&&out.blocks.length){out.blocks[out.blocks.length-1].cues.push(x);continue}
    if(num?!n:NOTE.test(x)){out.notes.push(x);continue}
    const y=x.replace(/^\d+\.\s*/,''),m=y.match(/^(.{3,70}?)(?::\s|\.\s|\s\(|$)/),t=m?m[1]:y.slice(0,60).replace(/\s+\S*$/,''),b=y.slice(m?m[0].replace(/\($/,'').length:t.length).trim();
    const k=y.slice(0,90),r=/\d\s*[-–]\s*\d+\s*min/.test(k)||/[×x]\s*\(?\d+(?::\d+)?\s*(?:min|s)\b/.test(k),q=k.match(/(?:^|[\s,(])(\d{1,2})\s*min\b/);
    out.blocks.push({t:t.replace(/,?\s*(about )?\d+\s*min$/,'')||t,b,s:!r&&q?+q[1]*60:0,cues:[]})}
  return out}
let x13bk=null,x13stop=false;
function x13Ses(){if(!R||R.t!=='body')return null;const d=R.d||[],k=d.join('\n');if(!x13bk||x13bk.k!==k)x13bk={k,v:sessionBlocks(d)};return x13bk.v.blocks.length?x13bk.v:null}
/* "8 rounds of 2 min work and 30 s rest" fills the round timer */
function x13Rounds(b){const x=b.t+' '+b.b,m=x.match(/(\d{1,2})\s*(?:rounds? of|[×x])\s*\(?\s*(\d+(?:\.\d+)?)\s*min\b/i);if(!m||+m[1]<2||+m[1]>12)return null;const r=x.match(/(\d+)\s*(s|min)\s*(?:of\s*)?rest/i);return{r:+m[1],w:Math.round(m[2]*60),b:r?+r[1]*(r[2]==='min'?60:1):60}}
/* +1 and +2 open once the Base is in: say so and name it. A Base that is a plain rest can't be ticked, so it holds nothing back */
function baseWaits(t,k){return((logOf(k).lv||{})[t]||0)<1&&!((planFor(k).tracks[t]||{}).b||{}).rest}
function baseFirst(t,k,n){if(!baseWaits(t,k))return false;const b=(planFor(k).tracks[t]||{}).b||{};
  ask({title:'Do the Base first',text:T.find(x=>x.id===t).n+' '+n+' opens once the Base is ticked. Base: '+(b.in==='doses'?'every dose for the day':qnTitle(b.t||''))+'.',yes:'OK',no:null});return true}
function openPre(t,lk,ix){const lv=(planFor(todayKey()).tracks[t]||{})[lk];if(!lv)return;
  if(ix>0&&baseFirst(t,todayKey(),LN[ix]))return;
  if(ix===2&&new Date().getHours()>=22){ask({title:"+2 can't start after 10 pm",text:'Sleep is the +2 now. A Base or +1 run is still fine.',yes:'OK',no:null});return}
  const body=t==='body';x13stop=false;R={phase:'pre',t,lk,ix,task:lv.t,min:body?Math.max(1,Math.round(+lv.min||50)):ix===0?25:50,chk:[0,0,0,0]};if(body)R.d=lv.d||[];saveR();showRun()}
const x13Chips=(l,at,on)=>`<div class="x-chips">${l.map(c=>`<button class="x-chip" data-${at}="${c[0]}" aria-pressed="${on===c[0]}">${c[1]}</button>`).join('')}</div>`;
function drawRun(){const o=$('#run .rb');if(!R||!o)return;const box=$('#run'),S2=x13Ses(),body=R.t==='body',live=R.phase==='live';box.className=body?'x-shadow':'x-mind';o.dataset.t=R.t;o.className='rb'+(S2&&live?' x-ses':'');
  box.setAttribute('aria-label',body?'Session':'Flow run');const who=`${esc(tname(R.t))}, ${LN[R.ix]}`;
  if(R.phase==='pre'){
    if(S2){const list=(h,a)=>a.length?`<section class="x-sec"><h3 class="x-h">${h}</h3>${a.map(x=>`<p class="x-soft">${esc(x)}</p>`).join('')}</section>`:'';
      o.innerHTML=`<p class="x-soft">${who}, about ${qnFmt(R.min)}</p><h2>${esc(qnTitle(R.task))}</h2><p class="x-soft">Read it once, then run it straight through. No typing until the end.</p>
      <ol class="x-blk">${S2.blocks.map((b,j)=>{const more=b.b||b.cues.length;return `<li>${more?`<details id="rb-${j}"><summary>`:'<div>'}<b>${j+1}</b><span>${esc(b.t)}</span><em>${b.s?b.s/60+' min':''}</em>${more?`</summary><div>${b.b?`<p>${esc(b.b)}</p>`:''}${b.cues.map(c=>`<p>${esc(c)}</p>`).join('')}</div></details>`:'</div>'}</li>`}).join('')}</ol>
      ${list('When to stop',S2.stop)}${list('Notes',S2.notes)}
      <div class="x-btns x-stick"><button class="x-btn" id="r-go">Start</button><button class="x-btn q" id="r-cancel">Cancel</button></div>`;return}
    const fs=body?'':firstStep();
    o.innerHTML=`<p class="x-soft">${who}</p><h2>${esc(R.task)}</h2>${fs?`<p><b>First step:</b> ${esc(fs)}</p>`:''}
    ${body?'':`<div class="x-sec">${CHK.map((c,i)=>`<label class="x-check"><input type="checkbox" data-chk="${i}" ${R.chk[i]?'checked':''}><span>${c}</span></label>`).join('')}</div>`}
    <section class="x-sec"><h3 class="x-h">How long</h3>${x13Chips([...new Set([25,50,90].concat(body?[R.min]:[]))].sort((a,b)=>a-b).map(m=>[m,m+' min']),'min',R.min)}</section>
    <div class="x-btns"><button class="x-btn" id="r-go" ${body||R.chk.every(Boolean)?'':'disabled'}>${body?'Start':'Go'}</button><button class="x-btn q" id="r-cancel">Cancel</button></div>
    ${body?'':'<p class="x-soft x-under">Tick all four to start. A notification breaks focus even when you ignore it.</p>'}`;return}
  if(live&&S2){if(R.bi==null){R.bi=0;R.bs=R.start;saveR()}if(!wl)getLock();
    const B=S2.blocks,i=Math.min(R.bi,B.length-1),b=B[i],n=B[i+1],rd=x13Rounds(b),tx=[b.b.charAt(0).toUpperCase()+b.b.slice(1)].concat(b.cues).filter(Boolean);
    o.innerHTML=`<div class="x-seg" aria-hidden="true">${B.map((_,j)=>`<i class="${j<i?'d':j===i?'n':''}"></i>`).join('')}</div><div class="x-tp"><span>Block ${i+1} of ${B.length}</span><button class="x-link" id="r-end">End</button></div>
    <div class="mid"><h2>${esc(x13stop?'When to stop':b.t)}</h2>${(x13stop?S2.stop:tx).length?`<div class="txt${(x13stop?S2.stop:tx).join('').length>180?' long':''}" tabindex="0">${(x13stop?S2.stop:tx).map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:''}<div class="clk" id="x-clk" role="timer"></div><p class="x-soft" id="x-over"></p></div>
    <div class="nx"><span>${n?'Next: '+esc(n.t):'Last block'}</span><div class="x-links">${rd?`<button class="x-link" id="x-rt" data-c="${rd.r}|${rd.w}|${rd.b}">Open round timer</button>`:''}${S2.stop.length?`<button class="x-link" id="x-stop" aria-pressed="${x13stop}">${x13stop?'Back to the block':'When to stop'}</button>`:''}</div></div>
    <button class="x-btn" id="x-nextb">${n?'Next block':'Finish'}</button>`;tickRun();return}
  if(live){const n=(R.right||0)+(R.wrong||0),a=n?Math.round(100*R.right/n):null;
    const note=a==null?'Tap after every problem: right or wrong. Sweet spot 75–90%.':a+'% right, '+n+' done. '+(a>90&&n>=6?'Too easy, go harder.':a<75&&n>=6?'Too hard: bridge or slow down.':'In the zone.');
    o.innerHTML=`<p class="x-soft">${who}</p><h3>${esc(R.task)}</h3>
    <div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="rt"/><circle cx="60" cy="60" r="52" class="rp" id="rp" pathLength="100" stroke-dasharray="0 100"/></svg><div class="rtime"><span id="rclock">--:--</span><small id="rsub">left</small></div></div>
    ${body?'':`<div class="acc"><div class="band"></div>${a==null?'':`<i style="left:${a}%"></i>`}</div><p class="x-soft">${esc(note)}</p>
    <div class="tal"><button class="big no" id="r-no">✗<small>Wrong, ${R.wrong||0}</small></button><button class="big yes" id="r-yes">✓<small>Right, ${R.right||0}</small></button></div>`}
    <div class="x-foot"><button class="x-link" id="r-lapse">Pulled away (${R.lapses||0})</button><button class="x-link" id="r-end">${body?'End session':'End run'}</button></div>
    <div id="rover" class="rover" hidden><p>Time's up. ${body?'Finish when you are done.':'In flow? Keep going.'}</p><div class="x-btns"><button class="x-btn" id="r-more">Keep going, 10 min</button><button class="x-btn q" id="r-stop">Stop</button></div></div>`;
    tickRun();return}
  if(R.phase==='check'){const m=Math.max(1,Math.round(((R.end||Date.now())-R.start)/60000)),a=acc(R);
    o.innerHTML=`<p class="x-soft">${who}, ${m} min${a!=null?', '+a+'% right':''}</p><h2>How was it?</h2>
    <section class="x-sec"><h3 class="x-h">How absorbed were you?</h3>${x13Chips([1,2,3,4,5].map(v=>[v,v]),'abs',R.abs)}</section>
    <section class="x-sec"><h3 class="x-h">The challenge felt</h3>${x13Chips([['easy','Too easy'],['right','Just right'],['hard','Too hard']],'ch',R.ch)}</section>
    <section class="x-sec"><h3 class="x-h">Finished the task?</h3>${x13Chips([['y','Yes, tick it'],['p','Part of it'],['n','Not yet']],'fin',R.fin)}${R.fin==='p'&&!(R.t==='mind'&&droNums((planFor(todayKey()).tracks.mind||{})[LV[R.ix||0]]).length)?`<div class="d17ch">${x13Chips([['.25','A quarter'],['.5','Half'],['.75','Three quarters']],'pf',R.pf)}</div>`:''}</section>
    <div class="x-btns"><button class="x-btn" id="r-save" ${R.abs&&R.ch&&R.fin&&(R.fin!=='p'||R.pf||(R.t==='mind'&&droNums((planFor(todayKey()).tracks.mind||{})[LV[R.ix||0]]).length))?'':'disabled'}>Save ${body?'session':'run'}</button></div>${S2?'<button class="x-link" id="x-back">Ended by mistake? Back to the session</button>':''}`;return}
  if(R.phase==='break'){const rp=S2?S2.notes.concat(S2.blocks.flatMap(b=>b.cues)).filter(x=>/^(numbers? to|report|log |send )/i.test(x)):[];
    o.innerHTML=body?`<p class="x-soft">${who}</p><h2>Session saved</h2>${rp.length?`<section class="x-sec"><h3 class="x-h">To report</h3>${rp.map(x=>`<p class="x-soft">${esc(x)}</p>`).join('')}</section>`:''}<div class="x-btns"><button class="x-btn" id="r-done">Done</button></div>`
    :`<p class="x-soft">Run saved</p><h2>Break: 5 to 10 minutes</h2><p>Walk, water, look far away. No feed: it leaves part of your attention behind.</p>
    <section class="x-sec"><h3 class="x-h"><label for="r-next">Where the next run starts</label></h3><input id="r-next" type="text" placeholder="e.g. Q8, or Griffiths 2.12" value="${esc(R.next||'')}"></section>
    <div class="x-btns"><button class="x-btn" id="r-done">Done</button></div>`}}
function tickRun(){clearInterval(rtick);const S2=x13Ses();
  if(S2){const quiet=()=>{const x=$('#rt');return !!x&&!x.hidden};let last=null;
    const step=()=>{const c=$('#x-clk');if(!R||R.phase!=='live'||!c){clearInterval(rtick);return}
      const b=S2.blocks[Math.min(R.bi,S2.blocks.length-1)],el=(Date.now()-R.bs)/1000,left=b.s-el,s=b.s?(left>0?Math.ceil(left):Math.floor(-left)):Math.floor(el),over=b.s>0&&left<=0;
      c.textContent=(over?'+':'')+Math.floor(s/60)+':'+pad(s%60);c.classList.toggle('over',over);const ot=$('#x-over'),w=over?'Over time. Go on when you are ready.':'';if(ot&&ot.textContent!==w)ot.textContent=w;
      if(b.s>0&&s!==last){if(!over&&s<=3&&!quiet())SFX.play('rwarn');
        if(over&&!R.bz){R.bz=1;saveR();if(left>-3&&!quiet())SFX.play('rend');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}}}
      last=s};step();rtick=setInterval(step,250);return}
  const step=()=>{if(!R||R.phase!=='live'){clearInterval(rtick);return}
    const left=total()-elapsed(),c=$('#rclock'),p=$('#rp'),sub=$('#rsub');if(!c)return;const s=Math.abs(Math.round(left));
    c.textContent=(left<0?'+':'')+Math.floor(s/60)+':'+pad(s%60);sub.textContent=left<0?'over':'left';p.setAttribute('stroke-dasharray',Math.min(100,100*elapsed()/total()).toFixed(2)+' 100');
    if(left<=0&&!R.rang){R.rang=true;saveR();try{navigator.vibrate&&navigator.vibrate([300,150,300,150,300])}catch(e){}}
    const ov=$('#rover');if(ov)ov.hidden=!(left<=0)};
  step();rtick=setInterval(step,1000)}
$('#run').addEventListener('click',e=>{const b=e.target.closest('button');if(!R||!b)return;const S2=x13Ses();if(!S2)return;
  if(b.id==='x-nextb'){x13stop=false;if(R.bi>=S2.blocks.length-1){R.end=Date.now();R.phase='check';clearInterval(rtick);relLock()}else{R.bi++;R.bs=Date.now();R.bz=0}try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}saveR();drawRun();return}
  if(b.id==='x-stop'){x13stop=!x13stop;drawRun();return}
  if(b.id==='x-back'){delete R.end;R.phase='live';saveR();drawRun();return}
  if(b.id==='x-rt'){const c=b.dataset.c.split('|').map(Number);rtSave({r:c[0],w:c[1],b:c[2]});rtOpen()}});
