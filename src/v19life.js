/* ===================== v65 (his "Build", Dec 26, 2026): each world gets one more thing that is alive =====================
   White Room lamps, Board lines that grow to the exam, rust that comes off, a card that leans with the phone, a rest day on Shadow,
   the week on one screen on Sunday. Only added; everything that was there stays. Nothing moves under PCALM() or reduced motion. */
let d19was='',d19tl=null;
const d19LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem('baseplus.'+k);localStorage.setItem('baseplus.'+k,v)}catch(e){return null}};
/* true once the day's files have arrived (or can't): half-loaded numbers must not open a screen or clean the sword */
const d19Ready=()=>!G.token||!(syncing||sst==='idle'||sst==='saving');
/* called by x13After (v13screens.js) after every render */
function d19After(){const at=view+'/'+(x13tab||''),fresh=at!==d19was;d19was=at;
  if(at==='mind/room'&&fresh&&!PCALM())d19Lamps();
  if(view==='shadow'&&x13tab==='fight')d19Rest();else document.body.classList.remove('d19rest');
  d19Tilt(view==='quests');if(view==='sunday'){x14Sun();d19Btn();d20Sun(fresh)}d19Auto();c1After()}
/* ---- White Room: the lamps come on from the back of the room to the front, and the picture with them ---- */
function d19Lamps(){const h=document.querySelector('#mwr .x-hero');if(!h||h.querySelector('.d19lp'))return;h.insertAdjacentHTML('beforeend','<div class="d19lp" aria-hidden="true"><i></i><i></i><i></i><i></i></div>');h.classList.add('d19on');
  if(d18Act())[0,1,2,3].forEach(i=>setTimeout(()=>view==='mind'&&x13tab==='room'&&SFX.play('lamp',i),500+i*210));setTimeout(()=>{h.classList.remove('d19on');const l=h.querySelector('.d19lp');if(l)l.remove()},3000)}
/* ---- Board: how close each paper is. The line starts 120 days out and ends on the exam day ---- */
const d19Ln=n=>`--s:${Math.max(3,Math.min(100,Math.round(100-n/1.2)))}%;--t:100%`;
/* ---- Progress: XP that came back since he last looked takes its rust off, in front of him ---- */
function d19Blade(){if(!d19Ready())return;const e=$('#pblade'),ru=e.querySelector('.b14ru');if(!ru)return;const b=parseFloat(ru.style.getPropertyValue('--b')),o=parseFloat(d19LS('blade'));d19LS('blade',b);if(!(o>b+1)||PCALM())return;
  ru.style.transition='none';ru.style.setProperty('--b',o+'px');void ru.offsetWidth;setTimeout(()=>{ru.style.transition='';ru.style.setProperty('--b',b+'px');const g=e.firstElementChild;let w=g.querySelector('.b14wh');if(!w){w=document.createElement('div');w.className='b14wh';g.append(w)}
    w.style.setProperty('--y0',Math.min(560,o)+'px');w.style.setProperty('--y1',Math.max(20,b)+'px');w.classList.remove('go');void w.offsetWidth;w.classList.add('go');
    const f=document.createElement('div');f.className='d19fl';f.innerHTML=Array.from({length:16},(_,i)=>`<i style="--l:${30+(i*29)%80}px;--t:${Math.round(b+(o-b)*((i*7)%16)/16)}px;--m:${(i%2?1:-1)*(20+i*5)}px;--w:${(.1+i*.05).toFixed(2)}s"></i>`).join('');g.append(f);setTimeout(()=>f.remove(),2600);if(d18Act())SFX.play('cut',7)},700)}
/* ---- Quests: the card leans with the phone and catches light ---- */
const d19T={x:0,y:0,tx:0,ty:0,b:null,g:null,raf:0};
function d19Or(e){if(e.beta==null||e.gamma==null)return;const T=d19T;if(T.b==null){T.b=e.beta;T.g=e.gamma}T.b+=(e.beta-T.b)*.01;T.g+=(e.gamma-T.g)*.01;const c=(v,m)=>Math.max(-m,Math.min(m,v));T.tx=c((T.b-e.beta)/3,7);T.ty=c((e.gamma-T.g)/3,9);if(!T.raf)T.raf=requestAnimationFrame(d19Step)}
function d19Step(){const T=d19T;T.raf=0;T.x+=(T.tx-T.x)*.16;T.y+=(T.ty-T.y)*.16;const m=document.querySelector('#v-quests .x-mis');if(!m)return;m.style.setProperty('--rx',T.x.toFixed(2)+'deg');m.style.setProperty('--ry',T.y.toFixed(2)+'deg');m.style.setProperty('--gx',(50+T.y*6).toFixed(1)+'%');
  if(Math.abs(T.tx-T.x)+Math.abs(T.ty-T.y)>.04)T.raf=requestAnimationFrame(d19Step)}
function d19Tilt(on){on=on&&!PCALM();if(on){const m=document.querySelector('#v-quests .x-mis');if(m&&!m.querySelector('.d19sh')){m.classList.add('d19tl');m.insertAdjacentHTML('beforeend','<i class="d19sh" aria-hidden="true"></i>')}}
  if(on===!!d19tl)return;if(on){d19T.b=null;addEventListener('deviceorientation',d19Or);d19tl=1}else{removeEventListener('deviceorientation',d19Or);d19tl=null}}
/* ---- Shadow on a rest day: the wheel and the glow slow down, and the next fight is named ---- */
const d19Off=b=>!!(b&&(b.rest||/^rest day/i.test(b.t||'')));
function d19Next(){const t=todayKey();for(let j=1;j<8;j++){const k=add(t,j),b=(planFor(k).tracks||{}).body||{};if(!b.b||d19Off(b.b))continue;const l=[b.p1,b.b,b.p2].find(x=>x&&!x.rest&&/box|taekwondo|kick|spar|round|fight/i.test(x.t||''))||b.b;return[k,j,d17T({title:qnTitle(l.t)})[0]]}return null}
function d19Rest(){const b=((planFor(todayKey()).tracks||{}).body||{}).b,on=d19Off(b)&&!R;document.body.classList.toggle('d19rest',on);
  const w=document.querySelector('#shadow-body>.x-win');if(!on||!w||w.nextElementSibling&&w.nextElementSibling.classList.contains('d19nf'))return;const n=d19Next();if(!n)return;
  w.insertAdjacentHTML('afterend',`<section class="d19nf"><span>Next fight</span><b>${n[1]===1?'Tomorrow':DN[parse(n[0]).getDay()]+' '+parse(n[0]).getDate()}</b><p>${esc(n[2])}</p></section>`)}
/* ---- Sunday: the whole week on one screen ---- */
function d19Week(){const C=pc();if(!C||document.querySelector('#d17ov'))return;const ws=monday(todayKey()),o=document.createElement('div');o.id='d17ov';o.className='w19 in';o.tabIndex=-1;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Your week');
  o.innerHTML=`<span class="pic t1">${pImg((C.mind.opening||[])[0]?C.mind.opening[0]+'.webp':C.mind.photo,'','50% 40%')}</span><span class="pic t2">${pImg(C.shadow.photo,'','50% 14%')}</span><i class="d19ct"></i><div class="d19bd"><h2>Your week</h2>${d18Week(ws)}${d18BuiltHTML(ws,innerHeight<820?3:4)}<button type="button" class="cl">Close</button></div>`;
  document.body.append(o);pHydrate(o);document.body.dataset.d17ov='1';document.body.classList.add('noscroll');
  for(let n=innerHeight<820?3:4;o.scrollHeight>o.clientHeight+1&&n>2;)o.querySelector('.d18b').outerHTML=d18BuiltHTML(ws,--n);
  if(!PCALM())o.querySelector('.d18w').classList.add('in');d18Hum('progress');
  const end=()=>{o.onclick=null;delete document.body.dataset.d17ov;document.body.classList.toggle('noscroll',!!R);const f=()=>{o.remove();setTimeout(d17Next,160)};PCALM()?f():o.animate([{opacity:1},{opacity:0,transform:'scale(1.03)'}],{duration:220,easing:'ease-out',fill:'forwards'}).finished.then(f,f)};
  o.onclick=end;o.onkeydown=e=>{if(e.key==='Escape')end()};setTimeout(()=>o.focus({preventScroll:true}),60)}
function d19Btn(){const o=$('#v-sunday');if(!o||o.hidden||o.querySelector('[data-d19wk]'))return;const c=o.querySelector('.s-chk')||o.firstElementChild;if(c)c.insertAdjacentHTML('afterend',`<button type="button" class="d19wb" data-d19wk><b>${d18WeekSum(monday(todayKey()),todayKey())} XP</b><span>See your week on one screen</span></button>`)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-d19wk]'))d19Week()});
/* ---- v66: the Sunday check and Settings are two pages with one switch. Every box stays; each is shown on its own page ---- */
const D20C='.box:has(#s-w),.d19wb,.sys,.box:has(#sum)';
function d20Sun(fresh){const o=$('#v-sunday');if(!o||o.hidden||!o.firstElementChild)return;const set=x13tab==='settings',sun=!parse(todayKey()).getDay();
  for(const e of o.children)if(!e.matches('.d20s,.d20n'))e.classList.toggle('d20x',e.matches(D20C)===set);
  if(!o.querySelector('.d20s')){o.insertAdjacentHTML('afterbegin',`<nav class="d20s" aria-label="Sunday and settings"><i aria-hidden="true"></i><button type="button" data-d20="check">Sunday check</button><button type="button" data-d20="settings">Settings</button></nav>`);
    if(sun){const l=[...o.querySelectorAll(D20C)].pop();if(l)l.insertAdjacentHTML('afterend','<button type="button" class="d20n" data-d20="settings"><b>Rules and tasks</b><span>Open today only</span></button>')}}
  const n=o.querySelector('.d20n');if(n)n.classList.toggle('d20x',set);
  o.querySelectorAll('.d20s button').forEach(b=>b.setAttribute('aria-current',b.dataset.d20===x13tab?'page':'false'));const s=o.querySelector('.d20s');
  if(fresh&&d20was&&d20was!==x13tab&&!PCALM()){s.dataset.at=d20was;void s.offsetWidth;const w=[...o.children].filter(e=>e!==s&&!e.classList.contains('d20x')).slice(0,7);w.forEach((e,i)=>e.animate([{opacity:0,transform:`translateX(${set?26:-26}px)`},{opacity:1,transform:'none'}],{duration:260,delay:i*35,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}))}
  s.dataset.at=d20was=x13tab}
let d20was='';
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-d20]');if(!b||b.dataset.d20===x13tab)return;if(d18Act())SFX.play('cut',b.dataset.d20==='settings'?4:7);history.replaceState(history.state,'','#sunday/'+b.dataset.d20);
  x13tab=b.dataset.d20;document.body.dataset.xt=x13tab;x13Bar();d19was=view+'/'+x13tab;d20Sun(true);scrollTo(0,0)}); /* no redraw: what he typed and has not saved yet stays */
/* on Sunday from 6 pm it opens by itself, once */
function d19Auto(){const d=new Date(),ws=monday(todayKey());if(!d19Ready()||d.getDay()!==0||d.getHours()<18||view!=='today'||cur!==todayKey()||!S||d19LS('wk')===ws)return;setTimeout(()=>{if(view==='today'&&d19LS('wk')!==ws&&d17Free()&&d18WeekSum(ws,todayKey())>0){d19LS('wk',ws);d19Week()}},1400)}
window.d19Fn={week:d19Week,next:d19Next,tilt:(b,g)=>{d19Or({beta:b,gamma:g})}};
