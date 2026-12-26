/* ===================== SHELL (v49, Dec 22, 2026, his "Build") =====================
   Base+ is a home screen (Main) with four apps: Mind, Shadow, Quests, Progress. One dock, two states: on Main it holds the
   apps, inside an app it holds that app's four tabs, with the round Main button in the middle. Tap it for Main, hold it
   (420 ms), or press Arrow Up or Shift+Enter on it, for the app switcher. Each app has its own theme class (v13.css).
   Routes: #mind = first tab, #mind/study, #quests/8 and #quests/8/0 = line and level pages (Lines lit), #quests/pick = Cast.
   history.state on every entry: d = how deep we are, r = where the app was entered, f = steps back to this app's first tab
   (0 = not in the trail), l = steps back to the list of quest lines. Entries with `sosh` belong to v6social's sheet. */
const X13IC={ // 24 x 24, stroke only
 mind:'<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>',
 shadow:'<path d="M5 19L15.5 8.5M15.5 8.5l2-5 1 4 3 1-5 2M7 14l3 3M4 20l2-2"/>',
 main:'<path d="M12 3l7 4v5c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V7z"/><path d="M8.7 12.2l2.3 2.3 4.4-4.6"/>',
 quests:'<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
 progress:'<path d="M5 20V14M12 20V9M19 20V4M3 20h18"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/>',
 today:'<path d="M4 6.5l1.8 1.8L9 5M4 16l1.8 1.8L9 14.5M13 7h7M13 16.5h7"/>',
 study:'<path d="M12 6.5C10 4.8 7 4.3 3.5 4.5v13.2c3.5-.2 6.5.3 8.5 2 2-1.7 5-2.2 8.5-2V4.5C17 4.3 14 4.8 12 6.5zM12 6.5v13"/>',
 social:'<circle cx="8.5" cy="8" r="3.2"/><path d="M2.8 19.5c.4-3.6 2.5-5.5 5.7-5.5s5.3 1.9 5.7 5.5M15.5 5.2a3.2 3.2 0 010 5.7M17 14.3c2.5.5 3.9 2.3 4.2 5.2"/>',
 room:'<path d="M6 21V3.5h12V21M3 21h18M14.5 12v1.5"/>',
 fight:'<path d="M5 19L15.5 8.5M15.5 8.5l2-5 1 4 3 1-5 2M7 14l3 3M4 20l2-2"/>',
 look:'<path d="M12 3.5s6 6.6 6 11a6 6 0 01-12 0c0-4.4 6-11 6-11zM9.5 15a2.6 2.6 0 002.5 2.5"/>',
 status:'<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4zM12 7.5l3.9 2.2v4.6L12 16.5l-3.9-2.2V9.7z"/>',
 army:'<path d="M5 20.5V11a7 7 0 0114 0v9.5l-2.3-1.8-2.4 1.8-2.3-1.8-2.3 1.8-2.4-1.8zM9.3 11h.01M14.7 11h.01"/>',
 active:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><path d="M12 12h.01"/>',
 lines:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h7"/>',
 cast:'<path d="M4 5c5 2 11 2 16 0v6.5c0 5-3.5 8-8 9.5-4.5-1.5-8-4.5-8-9.5zM8 11.5c1-.8 2-.8 3 0M13 11.5c1-.8 2-.8 3 0M9.5 16c1.6 1 3.4 1 5 0"/>',
 titles:'<path d="M7.5 4h9v5.5a4.5 4.5 0 01-9 0zM7.5 5.5H4c0 3.5 1.3 5 3.8 5.3M16.5 5.5H20c0 3.5-1.3 5-3.8 5.3M12 14v3.5M8 20.5h8M9.5 17.5h5"/>',
 rank:'<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4zM8.5 13.5L12 10l3.5 3.5"/>',
 rust:'<path d="M3 6l6 6 4-3.5L21 17M21 11.5V17h-5.5"/>',
 stats:'<path d="M12 3.5l8.3 6-3.2 9.8H6.9L3.7 9.5zM12 8.5l3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/>',
 flow:'<path d="M3 9c3-3.5 6-3.5 9 0s6 3.5 9 0M3 16c3-3.5 6-3.5 9 0s6 3.5 9 0"/>',
 drone:'<circle cx="6" cy="6" r="3.2"/><circle cx="18" cy="6" r="3.2"/><circle cx="6" cy="18" r="3.2"/><circle cx="18" cy="18" r="3.2"/><path d="M8.4 8.4l1.6 1.6M15.6 8.4L14 10M8.4 15.6L10 14M15.6 15.6L14 14"/><rect x="10" y="10" width="4" height="4"/>',
 gear:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
 lock:'<rect x="5" y="11" width="14" height="9.5" rx="1.5"/><path d="M8 11V7.8a4 4 0 018 0V11"/>'};
const x13ic=n=>`<svg class="x-i" viewBox="0 0 24 24" aria-hidden="true">${X13IC[n]}</svg>`;
/* tabs in dock order, two on each side of the Main button; the first is where the app opens; a third value is the tab's own theme */
const X13A={
 mind:{n:'Mind',th:'x-mind',tabs:[['today','Today'],['study','Board'],['social','Social','x-room'],['room','Room','x-room']]},
 shadow:{n:'Shadow',th:'x-shadow',tabs:[['fight','Fight'],['look','Look'],['status','Status'],['army','Army']]},
 quests:{n:'Quests',th:'x-quests',tabs:[['active','Active'],['lines','Lines'],['cast','Cast'],['titles','Titles']]},
 progress:{n:'Progress',th:'x-prog',tabs:[['rank','Rank'],['rust','Rust'],['stats','Stats'],['flow','Flow']]}};
const X13TH=['x-main','x-mind','x-room','x-shadow','x-quests','x-prog'];
let x13tab=null,x13st={d:0,f:0,l:0,r:'today'},x13boot=true,x13tap=null,x13dk='';
const x13apps=()=>Object.keys(X13A).filter(k=>k!=='quests'||qOn());
const x13First=(v,t)=>!!X13A[v]&&X13A[v].tabs[0][0]===t;
function x13Theme(){const A=X13A[view];if(!A)return view==='sunday'?'x-prog':'x-main';const t=A.tabs.find(x=>x[0]===x13tab);return(t&&t[2])||A.th}
function x13Parse(){const p=location.hash.slice(1).split('/').filter(Boolean);let v=p[0];
  if(v==='sunday')return{v,t:p[1]==='settings'||p[1]!=='check'&&parse(todayKey()).getDay()?'settings':'check',q:[]};if(!X13A[v]||(v==='quests'&&!qOn()))return{v:'today',t:null,q:[]};
  if(v==='quests'){if(p[1]==='pick')return{v,t:'cast',q:['pick']};if(p[1]&&/^\d+$/.test(p[1]))return{v,t:'lines',q:p.slice(1)}}
  if(v==='mind'){const s=p[1]==='study'&&W16S.some(x=>x[0]===p[2])?p[2]:'study';if(s!==w16sub){w16sub=s;w16pick=null}}
  const A=X13A[v];return{v,t:A.tabs.some(x=>x[0]===p[1])?p[1]:A.tabs[0][0],q:[]}}

/* ---- where we are ---- */
function route(){if(diaMode()){render();return}
  const p=x13Parse(),st=history.state,o=x13st;
  if(st&&st.d!=null)x13st={d:st.d,f:st.f||0,l:st.l||0,r:st.r||'today'}; /* Back, Forward or reload */
  else{const same=!x13boot&&p.v===view&&!!X13A[p.v],page=qPath.length>0&&qPath[0]!=='pick';
    x13st=x13boot?{d:0,f:0,l:0,r:p.v}:{d:o.d+1,r:o.r,f:!same||x13First(p.v,p.t)&&!p.q.length?0:x13First(view,x13tab)?1:o.f?o.f+1:0,
      l:same&&p.v==='quests'&&p.q.length&&p.t==='lines'?(x13tab==='lines'&&!page?1:o.l?o.l+1:0):0};
    history.replaceState(x13st,'')}
  x13Show(p)}
/* change what is on screen; Mind and Shadow play his opening first, as before (not when a tile goes straight to the White Room) */
function x13Show(p){const nv=p.v,boot=x13boot,moved=nv!==view||p.t!==x13tab||p.q.join('/')!==qPath.join('/');x13boot=false;x13Sw(false);
  const set=()=>{if(view!==nv)pPopped.clear();view=nv;x13tab=p.t;qPath=p.q;render();scrollTo(0,0);if(!boot&&moved)x13Focus()};
  const app=nv!==view,go=()=>app?v8Swap(nv,set):x13Fade(set);
  if((nv==='mind'||nv==='shadow')&&p.t!=='room'&&lastView!==nv&&opPlay(nv,go)){lastView=nv;x13Hint();return}
  if(OP)opEnd();lastView=nv;go();if(!boot)x13Hint()}
function x13Focus(){const h=view==='today'?$('#dname'):$('#x13bar h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
/* tabs inside an app swap at once. Shadow keeps one stage; in Mind the seal grows into the next room */
const X14VT=['shadow','mind'];
function x14Turn(fn){const r=document.documentElement;r.dataset.vt=view;document.body.dataset.tabsw=1;
  const end=()=>{delete document.body.dataset.tabsw;delete r.dataset.vt};
  try{const t=document.startViewTransition(async()=>{fn();x14Still(true);const c=x13Cover(),im=c&&c.querySelector('img');for(let i=0;im&&!im.classList.contains('ld')&&i<14;i++)await new Promise(z=>setTimeout(z,16))});
    t.ready.catch(()=>{});t.updateCallbackDone.catch(()=>{});t.finished.then(end,end)}catch(x){end();fn()}}
function x13Fade(fn){if(X14VT.includes(view)&&document.startViewTransition&&!PCALM()&&!OP&&!document.hidden){x14Turn(fn);return}
  fn();const m=view==='progress'?$('#v-progress'):$('main');if(m&&!PCALM()&&m.animate&&!OP)m.animate([{opacity:0},{opacity:1}],{duration:120,easing:'ease-out'})}
/* leave a sheet first (it owns the top history entry), then go */
function x13Go(h){if(history.state&&history.state.sosh){addEventListener('popstate',()=>setTimeout(()=>{location.hash=h},0),{once:true});socShClose()}else location.hash=h}
function x13Swap(p,hash){history.replaceState(x13st,'',hash);x13Show(p)}
function x13Main(){if(view==='today'){v8Top();$('#top').classList.remove('v8hide');return}
  if(x13st.r==='today'&&x13st.d>0){history.go(-x13st.d);return}
  x13st={d:0,f:0,l:0,r:'today'};x13Swap({v:'today',t:null,q:[]},'#today')}
function x13Hint(){if(!X13A[view]&&!OP)return;let n=0;const iv=setInterval(()=>{if(OP&&++n<20)return;clearInterval(iv);if(X13A[view]&&!R&&v3Once('x13hold'))toast('Hold the centre button to switch apps')},700)}

/* ---- the dock ---- */
function x13Dock(){const d=$('#dock');if(!d)return;const A=X13A[view],dot=!A&&d.dataset.dot==='1',ks=x13apps(),key=[A?view:'-',x13tab,ks.length,dot].join();
  if(key===x13dk)return;x13dk=key;
  const L=A?A.tabs.map(t=>`<a href="#${view}/${t[0]}"${t[0]===x13tab?' class="on" aria-current="page"':''}>${x13ic(t[0])}${t[1]}</a>`)
    :ks.map(k=>`<a href="#${k}" id="t-${k}"${k==='quests'&&dot?' class="dot"':''}>${x13ic(k)}${X13A[k].n}</a>`);
  d.className='x-dock '+(A?x13Theme():'x-main');d.style.setProperty('--n',L.length+1);d.setAttribute('aria-label',A?A.n:'Apps');
  d.innerHTML=L.slice(0,2).join('')+`<button type="button" class="x-orb" id="t-today" aria-label="${A?'Main. Hold to switch app':'Main'}"${A?' aria-haspopup="dialog"':''}><span>${x13ic('main')}</span></button>`+L.slice(2).join('')}
{const D=$('#dock');let hT=0,held=false,px=0,py=0;const drop=()=>{clearTimeout(hT);const o=D.querySelector('.x-orb');if(o)o.classList.remove('hold')};
  D.addEventListener('pointerdown',e=>{held=false;const o=e.target.closest('.x-orb');if(!o||!X13A[view]||e.button>0)return;px=e.clientX;py=e.clientY;o.classList.add('hold');
    hT=setTimeout(()=>{held=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(x){}x13Sw(true)},420)});
  D.addEventListener('pointermove',e=>{if(!held&&Math.hypot(e.clientX-px,e.clientY-py)>30)drop()});
  for(const ev of ['pointerup','pointercancel','pointerleave'])D.addEventListener(ev,drop);
  D.addEventListener('contextmenu',e=>e.preventDefault());
  D.addEventListener('keydown',e=>{if(X13A[view]&&e.target.closest('.x-orb')&&(e.key==='ArrowUp'||(e.key==='Enter'&&e.shiftKey))){e.preventDefault();x13Sw(true)}});
  D.addEventListener('click',e=>{if(e.target.closest('.x-orb')){if(held){held=false;return}x13Sw(false);x13Main();return}
    const a=e.target.closest('a');if(!a||!X13A[view]||e.ctrlKey||e.metaKey)return;const t=a.hash.split('/')[1],page=qPath.length>0&&qPath[0]!=='pick';
    if(t===x13tab&&!page){e.preventDefault();x13Sw(false);v8Top();return}
    if(x13First(view,x13tab))return; /* first tab to another: a plain link, so Back returns here */
    e.preventDefault();if(x13First(view,t)&&x13st.f){history.go(-x13st.f);return}
    if(page&&t==='lines'&&x13st.l){history.go(-x13st.l);return}
    x13st=Object.assign({},x13st,{l:0,f:x13First(view,t)?0:x13st.f});x13Swap({v:view,t,q:[]},a.hash)})}
/* the app switcher */
function x13Pic(k){const C=v3C();if(k==='quests'){const a=qActive()[0];return a&&qLoop(a)?qLoop(a)+'.webp':(C.quests||{}).bg?C.quests.bg+'.webp':''}
  if(k==='progress')return(C.main||{}).bg?C.main.bg+'.webp':'';return C[k]&&C[k].top?C[k].top+'.webp':''}
function x13Sw(on){const w=$('#x13sw');if(!w||w.hidden===!on)return;w.hidden=!on;if(!on){w.firstElementChild.innerHTML='';return}
  const ks=x13apps();w.style.setProperty('--n',ks.length);w.firstElementChild.innerHTML=ks.map(k=>{const p=x13Pic(k);return `<a href="#${k}"${k===view?' aria-current="page"':''}>${p?pImg(p):''}<b>${X13A[k].n}</b></a>`}).join('');
  pHydrate(w);w.querySelector('a').focus({preventScroll:true})}
$('#x13sw').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash==='#'+view)e.preventDefault();x13Sw(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#x13sw').hidden){x13Sw(false);const o=$('#dock .x-orb');if(o)o.focus()}});
/* the tapped tile's picture grows into the app's cover: v8Swap reads this */
document.addEventListener('click',e=>{const t=e.target.closest('a.x-tile');x13tap=t?{el:t.querySelector('img'),at:Date.now()}:null},true);
function x13Cover(){return view==='mind'?(x13tab==='room'?$('#mwr .x-hero'):x13tab==='study'?$('#mind-body .x-hero'):x13tab==='social'?null:$('#hero-mind')):view==='shadow'?(x13tab==='fight'?$('#hero-shadow'):$('#shadow-body .x-hero')):view==='quests'?$('#v-quests .x-hero'):null}

/* ---- the bar at the top of every tab ---- */
const X13T={shadow:{fight:'Shadow'},quests:{active:'Quests',lines:'Quest lines',cast:'Choose your character',titles:'Titles'}};
function x13Badge(){const b=(l,r,at)=>`<button type="button" class="x-badge" ${at} aria-label="${esc(l+' '+r)}. Open"><span>${esc(l)}</span><b>${esc(r)}</b></button>`;
  if(view==='quests'){if(!qc()||qPath[1]!=null||(qPath[0]&&qPath[0]!=='pick'))return '';const c=qActive()[0];
    return x13tab==='active'&&c?b('Sync',String(qSync(c).pct),'data-x13to="quests/titles"'):x13tab==='lines'?`<span class="x-soft">${qActiveLines().length} of ${qSlots('lineSlots')} slot${qSlots('lineSlots')>1?'s':''} used</span>`:''}
  try{if(!pc())return '';
    if(view==='mind')return x13tab==='social'?b('Contribution',grade(Math.round(socCalc().v)),'data-x13me'):x13tab==='room'?'':b('Mind rank',mindRank().r,'data-x13me');
    if(view==='shadow')return x13tab==='look'?b('Kept',String(rKept('look').k),'data-x13to="progress/rust"'):x13tab==='army'?`<span class="x-badge"><span>Risen</span><b>${Object.keys(shS().arise||{}).length}</b></span>`:b('Hunter',shS().rank||'E','data-x13to="shadow/status"')}catch(e){}return ''}
function x13Bar(){const h=$('#x13bar'),A=X13A[view];h.hidden=view==='today';if(h.hidden)return;
  const T2=X13T[view]||{},t=A?T2[x13tab]||A.tabs.find(x=>x[0]===x13tab)[1]:x13tab==='settings'?'Settings':'Sunday',L=view==='quests'&&qc()&&qPath[0]?qLine(qPath[0]):null, /* a line or level page: the title leads one step up */
    x=(L?`<h1><a href="#quests/${qPath[1]!=null?L.n:'lines'}">${esc(qPath[1]!=null?L.name:t)}</a></h1>`:`<h1>${esc(t)}</h1>`)+x13Badge();
  if(h.dataset.x!==x){h.dataset.x=x;h.innerHTML=x}}
/* his profile: ability card, what the next Mind rank needs, the five skills */
function x13Me(){const C=pc();if(!C)return;const O=oaa();
  socSheet('Your file','Mind rank '+mindRank().r,`<div class="x-me"><div class="oaa"><div class="ph">${pImg(C.mind.photo)}<b>${grade(O.ov)}</b></div><div class="ot"><div class="on"><span>Overall ability</span><b>${grade(O.ov)}</b><em>${O.ov}</em></div>${O.rows.map((r,j)=>`<div class="or${j===3?' soc':''}"${j===3?' data-x13to="mind/social" role="button" tabindex="0" aria-label="Social Contribution: open Social"':''}><span>${r[0]}</span><i><u style="--p:${Math.max(3,r[1])}%"></u></i><b>${grade(r[1])}</b><em>${r[1]}</em></div>`).join('')}</div></div>${mrkHTML()}${rSkillHTML()}</div>`);
  pHydrate($('#sosheet'))}
document.addEventListener('click',e=>{if(e.target.closest('[data-x13me]')){x13Me();return}
  const t=e.target.closest('[data-x13to]');if(t){x13Go(t.dataset.x13to);return}
  const s=e.target.closest('[data-x13det]');if(s){const id=s.dataset.x13det,on=!openDet.has(id),b=document.getElementById(id);on?openDet.add(id):openDet.delete(id);if(b)b.hidden=!on;
    document.querySelectorAll(`[data-x13det="${id}"]`).forEach(x=>x.setAttribute('aria-expanded',on))}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-x13to][role=button]')){e.preventDefault();x13Go(e.target.dataset.x13to)}});
window.x13Debug=()=>({view,tab:x13tab,st:Object.assign({},x13st),q:qPath.slice(),op:!!OP});
