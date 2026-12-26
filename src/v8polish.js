/* ---- v38 polish layer: tab slides, day slides, the date bar that tucks away, Progress HUD, tick bursts ---- */
var v8Prev={view:null,cur:null};
/* route() calls this to change app: a cross-fade; a tapped tile's picture grows into the app's cover (v13shell) */
function v8Swap(nv,fn){
  const from=view,can=document.startViewTransition&&!PCALM()&&from&&from!==nv&&!document.hidden&&!OP&&!document.querySelector('.zoomer,#op:not([hidden])'),
    tp=x13tap&&Date.now()-x13tap.at<1500&&x13tap.el&&x13tap.el.isConnected?x13tap.el:null;x13tap=null;
  if(!can){fn();return}
  let cv=null;if(tp)tp.style.viewTransitionName='x-cover';const ct=tp?null:d18Cut(from,nv); /* v64: the slash opens and shuts a world; a tapped tile still grows into its cover */
  const swap=()=>{if(tp)tp.style.viewTransitionName='';fn();if(ct)ct.put();if(tp&&!OP&&(cv=x13Cover()))cv.style.viewTransitionName='x-cover'};
  try{const t=document.startViewTransition(swap),end=()=>{if(cv)cv.style.viewTransitionName='';if(ct)ct.end()};t.ready.then(()=>ct&&ct.go(),()=>{});t.updateCallbackDone.catch(()=>{});t.finished.then(end,end)}
  catch(x){if(ct)ct.end();fn()}}
/* render() calls this at the end */
function v8After(){
  const p=v8Prev;
  if(view==='today'&&p.view==='today'&&p.cur&&cur!==p.cur)v8Slide(cur>p.cur?1:-1);
  if(view!=='today')$('#top').classList.remove('v8hide','v8lift');
  v8Prev={view,cur};v8Scroll()}
/* changing day on Main: the page slides in from the side you went to */
function v8Slide(dir){const b=$('#tbody');if(!b||PCALM()||!b.animate)return;
  b.animate([{transform:`translateX(${dir*34}px)`,opacity:.25},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})}
function v8Top(){scrollTo({top:0,behavior:PCALM()?'auto':'smooth'})}
/* scroll: hide the date bar going down, show it going up; HUD depth line; HUD on Progress; keep the lit chip in view */
var v8Y=0,v8Q=false;
function v8Scroll(){const y=scrollY,d=y-v8Y,top=$('#top');
  if(view==='today'&&top){const busy=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#top');
    if(y<140||d<-8||busy)top.classList.remove('v8hide');else if(d>8&&y>220)top.classList.add('v8hide');
    top.classList.toggle('v8lift',y>8)}
  v8Y=y;
  }
addEventListener('scroll',()=>{if(v8Q)return;v8Q=true;requestAnimationFrame(()=>{v8Q=false;v8Scroll()})},{passive:true});
/* tick burst: a ring and sparks in the track's colour when a rung or a dose goes from empty to done */
const V8C={mind:'var(--mind)',body:'var(--body)',look:'var(--look)'};
function v8Burst(x,y,c){if(PCALM())return;const b=document.createElement('div');b.className='v8b';b.style.cssText=`transform:translate(${x}px,${y}px);--c:${c}`;
  const N=12;let h='<u></u>';for(let i=0;i<N;i++)h+='<i></i>';b.innerHTML=h;document.body.appendChild(b);
  b.querySelector('u').animate([{transform:'scale(.3)',opacity:.9},{transform:'scale(2.4)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'});
  b.querySelectorAll('i').forEach((el,i)=>{const a=(i/N)*Math.PI*2+Math.random()*.4,r=26+Math.random()*22;
    el.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r}px) scale(.2)`,opacity:0}],{duration:520+Math.random()*180,easing:'cubic-bezier(.15,.7,.3,1)'})});
  setTimeout(()=>b.remove(),800)}
function v8Watch(get,sel,x,y,c){const was=get(),t0=Date.now();
  const tick=()=>{let now;try{now=get()}catch(e){return}
    if(now!==was){if(now>was){const el=document.querySelector(sel),tk=el&&(el.querySelector('.tick')||el),r=tk&&tk.getBoundingClientRect();
        if(r&&r.width&&r.bottom>0&&r.top<innerHeight)v8Burst(r.left+r.width/2,r.top+r.height/2,c);else v8Burst(x,y,c)}return}
    if(Date.now()-t0<30000)setTimeout(tick,120)};setTimeout(tick,60)}
document.addEventListener('click',e=>{const k=cur;
  const r=e.target.closest('main .rung:not([disabled])');
  if(r&&r.dataset.t&&r.dataset.l){const t=r.dataset.t,l=+r.dataset.l;if(((logOf(k).lv||{})[t]||0)>=l)return;
    v8Watch(()=>((logOf(k).lv||{})[t]||0)>=l?1:0,`#v-${view} .rung:not(.qnb)[data-t="${t}"][data-l="${l}"]`,e.clientX,e.clientY,V8C[t]||'var(--sys)');return}
  const d=e.target.closest('main [data-dose]:not([disabled])');
  if(d){const[t,j]=d.dataset.dose.split('|');v8Watch(()=>((logOf(k).dose||{})[t]||[])[+j]?1:0,`#v-${view} [data-dose="${t}|${j}"]`,e.clientX,e.clientY,V8C[t]||'var(--look)')}},true);
