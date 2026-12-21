/* ===== V3: colour that spills from the videos, System sounds, Main status, Shadow fight, Mind study, Quests menu ===== */

/* ---- System sounds: soft, machine-like tones made on the phone (no files) ---- */
const SFX=(()=>{let ctx=null,out=null,idle=0;
  const on=()=>{try{return localStorage.getItem('baseplus.snd')!=='0'}catch(e){return true}};
  function init(){if(ctx)return ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;
    try{ctx=new AC()}catch(e){return null}
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-26;comp.knee.value=12;comp.ratio.value=5;
    const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3800;lp.Q.value=.4;
    out=ctx.createGain();out.gain.value=.5;out.connect(lp);lp.connect(comp);comp.connect(ctx.destination);
    const d=ctx.createDelay(.5);d.delayTime.value=.12;const fb=ctx.createGain();fb.gain.value=.2;const dl=ctx.createBiquadFilter();dl.type='lowpass';dl.frequency.value=2200;const wet=ctx.createGain();wet.gain.value=.16;
    out.connect(d);d.connect(dl);dl.connect(fb);fb.connect(d);dl.connect(wet);wet.connect(comp);return ctx}
  function tone(f,t0,dur,o){o=o||{};const c=ctx,osc=c.createOscillator(),g=c.createGain();osc.type=o.type||'sine';
    const f0=Array.isArray(f)?f[0]:f,f1=Array.isArray(f)?f[1]:f;osc.frequency.setValueAtTime(f0,t0);if(f1!==f0)osc.frequency.exponentialRampToValueAtTime(f1,t0+(o.glide||dur*.5));
    const a=o.a||.014,v=o.v||.06;g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
    osc.connect(g);g.connect(out);osc.start(t0);osc.stop(t0+dur+.05)}
  const P={
    hit:t=>{tone([520,780],t,.16,{v:.05,glide:.05});tone(1560,t+.025,.1,{v:.012})},
    base:t=>{tone(660,t,.2,{v:.05});tone(990,t+.07,.32,{v:.04})},
    sys:t=>{tone(880,t,.16,{v:.045});tone(1318.5,t+.09,.3,{v:.038})},
    ko:t=>{[523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,t+i*.085,.55,{v:.045,type:i===3?'triangle':'sine'}));tone(261.6,t,.8,{v:.035,a:.04})},
    perfect:t=>{P.ko(t);[1318.5,1568,2093].forEach((f,i)=>tone(f,t+.4+i*.07,.7,{v:.016}))},
    rank:t=>{[392,523.3,659.3,784,1046.5].forEach((f,i)=>tone(f,t+i*.12,.8,{v:.04}));tone(196,t,1.5,{v:.04,a:.25})},
    arise:t=>{tone([82,110],t,1.7,{v:.06,a:.55,glide:1.2});tone([123,165],t+.1,1.6,{v:.035,a:.55,glide:1.2});tone(659.3,t+1.05,.9,{v:.032});tone(987.8,t+1.17,.9,{v:.024})},
    alarm:t=>{for(let i=0;i<2;i++){tone(392,t+i*.36,.24,{v:.04,type:'triangle'});tone(311.1,t+i*.36+.15,.22,{v:.036,type:'triangle'})}},
    rstart:t=>{tone(660,t,.24,{v:.05});tone(990,t+.12,.5,{v:.05})},
    rwarn:t=>{tone(1046.5,t,.07,{v:.022})},
    rend:t=>{[990,784,523.3].forEach((f,i)=>tone(f,t+i*.15,.5,{v:.045}))},
    rust:t=>{tone(220,t,.6,{v:.028,a:.06});tone(196,t+.2,.8,{v:.024,a:.08})},
    pzone:t=>{tone(329.6,t,.5,{v:.03,a:.05});tone(261.6,t+.24,.7,{v:.026,a:.06})},
    hold:t=>{[392,329.6,261.6].forEach((f,i)=>tone(f,t+i*.2,.6,{v:.026,a:.05}))},
    drop:t=>{tone(174.6,t,1.4,{v:.03,a:.12})},
    clear:t=>{[523.3,659.3,784].forEach((f,i)=>tone(f,t+i*.12,.6,{v:.026,a:.04}))}};
  function play(n){if(!on()||!P[n])return;const c=init();if(!c)return;if(c.state==='suspended')c.resume().catch(()=>{});try{P[n](c.currentTime+.03)}catch(e){}
    clearTimeout(idle);idle=setTimeout(()=>{if(ctx&&ctx.state==='running')ctx.suspend().catch(()=>{})},5000)}
  return{play,on,set:v=>{try{localStorage.setItem('baseplus.snd',v?'1':'0')}catch(e){}}}})();
function v3Once(key){try{const k='baseplus.once.'+key;if(localStorage.getItem(k))return false;localStorage.setItem(k,'1');return true}catch(e){return true}}

/* ---- media helpers ---- */
const v3C=()=>pc()||{};
function v3Vid(v,base,poster){if(!v||!base)return;if(v.dataset.base===base)return;v.dataset.base=base;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.setAttribute('playsinline','');v.setAttribute('muted','');
  if(poster!==false)pFile(base+'.webp').then(u=>{if(u&&v.dataset.base===base&&!v.poster)v.poster=u});
  if(!PCALM())pFile(base+'.mp4').then(u=>{if(u&&v.dataset.base===base){v.src=u;v3Play()}})}
function v3Glow(v,path){if(!v||!path||v.dataset.base===path)return;v.dataset.base=path;v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.setAttribute('playsinline','');v.setAttribute('muted','');
  if(!PCALM())pFile(path).then(u=>{if(u&&v.dataset.base===path){v.src=u;v3Play()}})}
function v3Sync(lead,glow){if(!lead||!glow||lead.dataset.sync)return;lead.dataset.sync=1;
  const fix=()=>{if(!glow.src||glow.readyState<2)return;if(lead.paused){if(!glow.paused)glow.pause();return}if(glow.paused)glow.play().catch(()=>{});if(Math.abs(glow.currentTime-lead.currentTime)>.2)try{glow.currentTime=lead.currentTime}catch(e){}};
  lead.addEventListener('timeupdate',fix);lead.addEventListener('playing',fix);lead.addEventListener('pause',()=>glow.pause())}

/* ---- ambient layer: one fixed layer behind every screen ---- */
let ambRaf=0;
function ambInit(){const a=$('#amb');if(!a||a.dataset.on)return a;a.dataset.on=1;
  a.innerHTML='<video class="a-main"></video><div class="a-lead"></div><div class="a-hz"><video></video></div><div class="a-tint"></div><div class="a-wr"><video></video></div><div class="a-pz"></div><video class="a-q"></video><div class="a-qg"></div>';return a}
function v3Play(){const a=$('#amb');if(!a)return;const vis=!document.hidden&&!PCALM()&&!vAsleep;
  const want=v=>{if(!v||!v.src)return;const box=v.closest('[data-want]')||v;const on=vis&&(v.dataset.want==='1'||box.dataset.want==='1');if(on){if(v.paused)v.play().catch(()=>{})}else if(!v.paused)v.pause()};
  a.querySelectorAll('video').forEach(want);
  document.querySelectorAll('#v-quests video').forEach(v=>{const on=vis&&view==='quests';if(!v.src)return;if(on){if(v.paused)v.play().catch(()=>{})}else if(!v.paused)v.pause()});
  for(const w of ['mind','shadow']){const g=document.querySelector('#v-'+w+' .hglow video'),h=document.querySelector('#hero-'+w+' video');if(g&&h&&h.paused&&!g.paused)g.pause()}}
document.addEventListener('visibilitychange',v3Play);
function ambApply(){const a=ambInit();if(!a)return;const C=v3C(),m=C.main||{},M2=C.mind||{},Q=C.quests||{};
  const vm=a.querySelector('.a-main'),hz=a.querySelector('.a-hz video'),wr=a.querySelector('.a-wr video'),aq=a.querySelector('.a-q');
  vm.dataset.want=view==='today'?'1':'0';hz.dataset.want=view==='today'&&a.classList.contains('hz-on')?'1':'0';
  wr.dataset.want=view==='mind'&&(parseFloat(a.style.getPropertyValue('--wr'))||0)>.02?'1':'0';aq.dataset.want=view==='quests'?'1':'0';
  if(view==='today'&&m.bg)v3Vid(vm,m.bg);if(view==='today'&&m.haze&&a.classList.contains('hz-on'))v3Vid(hz,m.haze,false);
  if(view==='mind'&&M2.rain)v3Vid(wr,M2.rain,false);if(view==='quests'&&Q.bg)v3Vid(aq,Q.bg);
  a.className=a.className.replace(/\bav-\w+/g,'').trim()+' av-'+view;
  ambScroll();v3Play()}
function ambScroll(){if(ambRaf)return;ambRaf=requestAnimationFrame(()=>{ambRaf=0;const a=$('#amb');if(!a)return;const h=innerHeight;
  if(view==='mind'){const w=$('#mwr');let z=0;if(w){const r=w.getBoundingClientRect();z=Math.max(0,Math.min(1,(h*.9-r.top)/(h*.5)))}
    const was=parseFloat(a.style.getPropertyValue('--wr'))||0;a.style.setProperty('--wr',z.toFixed(3));const wv=a.querySelector('.a-wr video');
    if((z>.02)!==(was>.02)){wv.dataset.want=z>.02?'1':'0';const M2=v3C().mind||{};if(z>.02&&M2.rain)v3Vid(wv,M2.rain,false);v3Play()}
    document.body.classList.toggle('in-wr',z>.6)}
  if(view==='shadow'){const p=$('#shadow-body .sys.pen');let z=0;if(p){const r=p.getBoundingClientRect(),c=r.top+r.height/2;z=Math.max(0,Math.min(1,1-Math.abs(c-h*.45)/(h*.7)))}a.style.setProperty('--pz',z.toFixed(3))}
  const hb=view==='mind'||view==='shadow'?$('#hero-'+view):null,ph=$('#phud');
  if(ph){const show=!!hb&&hb.getBoundingClientRect().bottom<70&&!OP;ph.classList.toggle('on',show)}})}
addEventListener('scroll',ambScroll,{passive:true});addEventListener('resize',()=>{pGlowSize();ambScroll()},{passive:true});

/* hero glow: a tiny pre-blurred copy of the loop behind the hero, mirrored downward so the colour keeps falling out of it */
function pGlow(which){const C=pc();if(!C)return;const P=C[which],sec=$('#v-'+which),box=$('#hero-'+which);if(!sec||!box||!P.glow)return;
  let g=sec.querySelector('.hglow');if(!g){g=document.createElement('div');g.className='hglow';g.setAttribute('aria-hidden','true');g.innerHTML='<video></video>';sec.insertBefore(g,sec.firstChild)}
  const gv=g.querySelector('video');v3Glow(gv,P.glow);v3Sync(box.querySelector('video'),gv);pGlowSize()}
function pGlowSize(){for(const w of ['mind','shadow']){const b=$('#hero-'+w),g=document.querySelector('#v-'+w+' .hglow');if(b&&g&&b.offsetHeight)g.style.height=(2*b.offsetHeight)+'px'}}

/* pinned mini HUD shared by Mind and Shadow */
function phudSet(html){let p=$('#phud');if(!p){p=document.createElement('div');p.id='phud';document.body.appendChild(p);
    p.addEventListener('click',e=>{const b=e.target.closest('[data-jump]');if(!b)return;const t=$(b.dataset.jump);if(t){t.scrollIntoView({behavior:PCALM()?'auto':'smooth',block:'start'});SFX.play('hit')}})}
  p.innerHTML=html;p.dataset.v=view}
function phudClear(){const p=$('#phud');if(p){p.classList.remove('on');p.innerHTML=''}}
function jumpTabs(list){return `<nav class="jt">${list.map(x=>`<button data-jump="#${x[0]}">${esc(x[1])}</button>`).join('')}</nav>`}

/* ---- time helpers ---- */
function v3Left(){const d=new Date(),m=24*60-(d.getHours()*60+d.getMinutes());return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function v3Urg(){const d=new Date(),m=d.getHours()*60+d.getMinutes();return m<12*60?0:Math.min(1,.15+.85*(m-12*60)/(8*60))}
function covered(id,k,i){k=k||todayKey();i=i||info(k);if((i.lv[id]||0)>=1||i.sk[id])return true;const b=(planFor(k).tracks[id]||{}).b||{};return!!b.rest}

/* ===================== MAIN ===================== */
function mainTiles(P,i,L,c){const C=v3C(),u=v3Urg(),late=new Date().getHours()>=20,t=todayKey();
  const seg=id=>{const pt=P.tracks[id]||{},v=i.lv[id]||0;return LV.map((lk,ix)=>pt[lk]&&!(L.rough&&ix>0)?`<i class="${v>ix||(ix===0&&covered(id,t,i))?'on':''}"></i>`:'').join('')};
  const line=id=>{const v=i.lv[id]||0,pt=P.tracks[id]||{};if(i.sk[id])return 'Skipped today';if(v>=3)return 'All three rungs';if(v===2)return '+2 open';if(v===1)return pt.p1&&!L.rough?'Base in · +1 open':'Base in';if((pt.b||{}).rest)return 'Rest day';return 'Base missing'};
  const miss=ids=>ids.filter(id=>!covered(id,t,i));
  const alert=(m)=>m.length?`<i class="al" aria-hidden="true"><b>!</b></i>`:`<i class="okm" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></i>`;
  const tile=(cls,href,name,sub,poster,rows,m,lab)=>`<a class="ptile ${cls}${m.length?' miss':''}${m.length&&late?' late':''}" href="${href}" style="--u:${m.length?u.toFixed(2):0}" aria-label="${esc(lab)}"><div class="tbg">${poster?pImg(poster):''}</div><div class="thd"><b>${name}</b><span>${sub}</span>${alert(m)}</div>${rows}</a>`;
  const row=(id,n)=>`<div class="trw${covered(id,t,i)?'':' bad'}"><span>${n}</span><div class="tsg">${seg(id)}</div><small>${esc(line(id))}</small></div>`;
  const mm=miss(['mind']),sm=miss(['body','look']);
  let h=`<section class="ptiles" aria-label="Today's panels">`;
  h+=tile('tmind','#mind','Mind','Ayanokoji · INT',C.mind&&C.mind.top+'.webp',row('mind','Study')+socTileRow(),mm,'Mind, '+line('mind'));
  h+=tile('tshadow','#shadow','Shadow','Cid · STR · CHA',C.shadow&&C.shadow.top+'.webp',row('body','Body')+row('look','Look'),sm,'Shadow, Body '+line('body')+', Look '+line('look'));
  {const qt=qOn()&&qc(),wt=typeof wrTile==='function'?wrTile(qt):'';if(qt)h+=mainQuestTile(!!wt);h+=wt}
  h+='</section>';
  const n=mm.length+sm.length;V3.miss=n;return h}
function mainQuestTile(half){const C=v3C(),act=qActive(),c=act.length?qChar(act[0]):null,loop=c&&(C.quests||{}).loops?(C.quests.loops[c.id]):null,rows=[];
  for(const n of qActiveLines()){const L=qLine(n);L.levels.forEach((lv,i)=>{const st=qStatus(n,i);if(st!=='go'&&st!=='due'&&st!=='re')return;const p=qProg(n,i),pc2=Math.min(100,Math.round(100*p/lv.u.n));
    rows.push(`<div class="tqr"><a href="#quests/${n}/${i}"><b>Line ${n} · ${esc(lv.id==='Boss'?'Boss':lv.id)}</b><span>${esc(lv.name)}</span><div class="qbar"><i style="--w:${st==='go'?pc2:100}%"></i></div><small>${st==='go'?`${p} / ${lv.u.n} ${esc(lv.u.l)}`:st==='due'?'Retention check due':'Re-pass before the Boss'}</small></a>${st==='go'&&!lv.fc?`<button class="qplus" data-qlog="${n}|${i}" aria-label="Log one ${esc(lv.u.l)}">+1</button>`:''}</div>`)})}
  const body=rows.length?rows.slice(0,half?1:2).join(''):`<div class="tqr"><a href="#quests"><b>${act.length?'No level running':'Choose a character'}</b><span>${act.length?'Start a line in Quests':'Your quest lines open after that'}</span></a></div>`;
  return `<div class="ptile tquest${half?' half':''}" style="--qc:${c?c.c:'#ffd166'}"><div class="tbg">${loop?pImg(loop+'.webp'):''}</div><a class="thd" href="#quests"><b>Quests</b><span>${c?esc(c.name)+' · '+esc(c.title):'Side quest lines'}</span><i class="go" aria-hidden="true">›</i></a>${body}</div>`}
const V3={miss:0};
function mainAfter(){const a=$('#amb');if(!a)return;const lc=$('#arena')&&$('#arena').style.getPropertyValue('--lc');if(lc)a.style.setProperty('--lc',lc.slice(0,7));
  if(view!=='today'||cur!==todayKey()){a.classList.remove('hz-on','hz-late');return}
  const u=v3Urg(),n=V3.miss,hz=n?u*(n===1?.42:n===2?.66:.85):0;a.style.setProperty('--hz',hz.toFixed(3));
  a.classList.toggle('hz-on',hz>.05);a.classList.toggle('hz-late',hz>.05&&new Date().getHours()>=20);
  if(hz>.05){const C=v3C();const hv=a.querySelector('.a-hz video');hv.dataset.want='1';if(C.main&&C.main.haze)v3Vid(hv,C.main.haze,false)}v3Play()}
setInterval(()=>{if(document.hidden)return;if(view==='today'&&cur===todayKey()){const u=v3Urg();document.querySelectorAll('.ptile.miss').forEach(x=>x.style.setProperty('--u',u.toFixed(2)));mainAfter()}
  if(view==='shadow')shHud()},30000);

/* ===================== SHADOW: every day is a fight ===================== */
let shPrev=null,shTap=null;
function shFight(){const t=todayKey(),i=info(t),P=planFor(t),L=i.L,hits=[];
  for(const id of ['body','look']){const pt=P.tracks[id]||{},v=i.lv[id]||0,rest=!!(pt.b||{}).rest,sk=!!i.sk[id];
    LV.forEach((lk,ix)=>{if(!pt[lk]||(L.rough&&ix>0))return;hits.push({id,ix,done:v>ix||((rest||sk)&&ix===0)})})}
  const done=hits.filter(x=>x.done).length,won=covered('body',t,i)&&covered('look',t,i),perfect=done===hits.length&&hits.length>0;
  const ws=monday(t),pips=[];let pw=0,pe=0;
  for(let j=0;j<7;j++){const d=add(ws,j);if(d>t||d<cfg().start){pips.push(d>t?'':'x');continue}
    const w=covered('body',d)&&covered('look',d);if(d<t){pe++;if(w)pw++}pips.push(d===t?(w?'w now':'now'):w?'w':'l')}
  const hp=(pe+(won?1:0))?(pw+(won?1:0))/(pe+(won?1:0)):1;
  const C=pc(),g=((C&&C.shadow.gates)||[]).find(x=>x.from<=t&&x.to>=t);
  return{hits,done,avail:hits.length,won,perfect,pips,hp,gate:g?g.name:'Today',gid:g?g.id:'day',combo:bodyStreak()}}
function gateHP(f){if(f.won)return f.avail?Math.round(100*f.done/f.avail):100;const b=f.hits.filter(x=>x.ix===0),bd=b.filter(x=>x.done).length;return b.length?Math.round(100*(1-bd/b.length)):100}
function shPen(){return rPZone().some(x=>x!=='mind')}
function shHud(){const box=$('#hero-shadow');if(!box||view!=='shadow')return;const f=shFight(),pen=shPen();let h=box.querySelector('.fhud');
  if(!h){h=document.createElement('div');h.className='fhud';h.innerHTML=`<div class="hxb hxy"><span class="hxn">YOU</span><div class="hxbar"><i class="hxc"></i><i class="hxf"></i></div></div><div class="hxm"><b class="hxt"></b><span>LEFT TODAY</span><div class="hxp"></div></div><div class="hxb hxg"><span class="hxn"></span><div class="hxbar"><i class="hxc"></i><i class="hxf"></i></div></div><div class="hxk"><b></b><span>DAY<br>COMBO</span></div>`;box.appendChild(h)}
  const hp=Math.round(f.hp*100),ghp=gateHP(f);
  h.classList.toggle('pen',pen);h.classList.toggle('won',f.won);
  const set=(sel,w)=>{const fl=h.querySelector(sel+' .hxf'),ch=h.querySelector(sel+' .hxc');fl.style.width=w+'%';setTimeout(()=>{ch.style.width=w+'%'},PCALM()?0:420)};
  set('.hxy',hp);set('.hxg',ghp);
  h.querySelector('.hxg .hxn').textContent=f.won?(f.perfect?'PERFECT':'K.O.'):f.gate.toUpperCase();h.querySelector('.hxt').textContent=v3Left();
  h.querySelector('.hxp').innerHTML=f.pips.map((p,j)=>`<i class="${p}" title="${DN[(j+1)%7]}"></i>`).join('');
  const cb=h.querySelector('.hxk');cb.querySelector('b').textContent=f.combo;cb.hidden=f.combo<2;
  const mh=$('#phud .mg i');if(mh)mh.style.width=ghp+'%';const mt=$('#phud .mt');if(mt)mt.textContent=v3Left();
  return f}
function shFX(f){const t=todayKey();if(!shPrev||shPrev.day!==t){shPrev={day:t,done:f.done,won:f.won,perfect:f.perfect};return}
  const gained=f.done-shPrev.done;
  if(gained>0){SFX.play('hit');const hud=$('#hero-shadow .fhud');if(hud&&!PCALM()){hud.classList.remove('shake');void hud.offsetWidth;hud.classList.add('shake')}
    const p=shTap&&Date.now()-shTap.t<4000?shTap:{x:innerWidth/2,y:innerHeight*.4};const fl=document.createElement('div');fl.className='dmg';fl.textContent=gained>1?'+'+gained+' HITS':'+1 HIT';fl.style.left=p.x+'px';fl.style.top=p.y+'px';document.body.appendChild(fl);setTimeout(()=>fl.remove(),1100)}
  if(f.won&&!shPrev.won&&v3Once('ko-'+t))setTimeout(()=>shSting(f.perfect?'PERFECT':'K.O.',f.perfect?'Every rung, Body and Look':'Day won · chain safe'),gained>0?350:0);
  else if(f.perfect&&!shPrev.perfect&&v3Once('pf-'+t))setTimeout(()=>shSting('PERFECT','Every rung, Body and Look'),350);
  shPrev={day:t,done:f.done,won:f.won,perfect:f.perfect}}
function shSting(txt,sub){SFX.play(txt==='PERFECT'?'perfect':'ko');if(PCALM())return;const x=document.createElement('div');x.className='sting'+(txt==='PERFECT'?' gold':'');x.setAttribute('aria-hidden','true');x.innerHTML=`<b>${esc(txt)}</b><small>${esc(sub)}</small>`;document.body.appendChild(x);setTimeout(()=>x.remove(),1900)}
$('#v-shadow').addEventListener('pointerdown',e=>{if(e.target.closest('.rung'))shTap={x:e.clientX,y:e.clientY,t:Date.now()}},{passive:true});

function radar(keys,vals,mx){const cx=120,cy=112,R=82,n=keys.length,pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[(cx+r*Math.cos(a)).toFixed(1),(cy+r*Math.sin(a)).toFixed(1)]};
  const ring=f=>keys.map((_,i)=>pt(i,R*f).join(',')).join(' ');
  return `<svg class="radar" viewBox="0 0 240 228" role="img" aria-label="${keys.map((k,i)=>k+' '+vals[i]).join(', ')}">${[.25,.5,.75,1].map(f=>`<polygon points="${ring(f)}" class="rring${f===1?' o':''}"/>`).join('')}${keys.map((_,i)=>`<line x1="${cx}" y1="${cy}" x2="${pt(i,R)[0]}" y2="${pt(i,R)[1]}" class="ax"/>`).join('')}
    <polygon class="val" points="${keys.map((_,i)=>pt(i,R*Math.max(.06,Math.min(1,vals[i]/mx))).join(',')).join(' ')}"/>${keys.map((k,i)=>{const[x,y]=pt(i,R+20);return `<text x="${x}" y="${(+y+4).toFixed(1)}" text-anchor="middle"><tspan class="k">${k}</tspan><tspan class="v" dx="5">${vals[i]}</tspan></text>`}).join('')}</svg>`}

const BMAP=[[/pull|dead hang|row/i,{back:1,arms:.8,core:.3}],[/core|plank/i,{core:1}],[/box|punch|1–2|slip|jab/i,{shoulders:1,arms:.6,core:.5,calves:.3}],[/leg|squat|lunge|power/i,{legs:1,glutes:.8,hips:.5,calves:.4}],[/glute|bridge/i,{glutes:1,hips:.5}],[/kick/i,{hips:1,legs:.8,core:.5,glutes:.4}],[/sprint|speed|broad jump|jump/i,{legs:.7,calves:.8}],[/push-up|push|press|chest/i,{chest:1,shoulders:.6,arms:.6}],[/flexib|stretch|toe-touch/i,{hips:.4,legs:.3}],[/footwork|skip|jog|cardio|walk|ball drop/i,{calves:.6,legs:.3}],[/exam-day session/i,{legs:.4,shoulders:.3,core:.3,hips:.3}]];
function bodyLoad(){const t=todayKey(),sum={},days=[];
  for(let a=0;a<7;a++){const d=add(t,-a);if(d<cfg().start)break;const v=((logOf(d).lv||{}).body)||0;if(!v)continue;const pt=planFor(d).tracks.body||{};
    LV.forEach((lk,ix)=>{if(ix>=v||!pt[lk])return;const tx=pt[lk].t||'',w=[.45,1,.35][ix]*(1-a/7);for(const[re,m]of BMAP)if(re.test(tx))for(const r in m)sum[r]=(sum[r]||0)+m[r]*w;
      if(ix===1)days.push([d,tx.split(/[,(]/)[0]])})}
  for(const r in sum)sum[r]=Math.min(1,sum[r]/1.5);return{sum,days}}
function bodyMap(sum){const f=r=>{const v=sum[r]||0;return `class="bm${v>.05?' lit':''}" style="--i:${v.toFixed(2)}"`};
  const F=`<circle cx="60" cy="18" r="10" class="bn"/><rect x="55" y="28" width="10" height="6" class="bn"/>
    <polygon ${f('shoulders')} points="34,38 48,34 48,48 36,52"/><polygon ${f('shoulders')} points="86,38 72,34 72,48 84,52"/>
    <polygon ${f('chest')} points="49,35 71,35 73,55 60,59 47,55"/>
    <polygon ${f('arms')} points="34,53 44,51 42,78 33,76"/><polygon ${f('arms')} points="86,53 76,51 78,78 87,76"/>
    <polygon ${f('arms')} points="33,79 42,80 38,103 30,101"/><polygon ${f('arms')} points="87,79 78,80 82,103 90,101"/>
    <polygon ${f('core')} points="47,58 60,62 73,58 72,91 60,95 48,91"/>
    <polygon ${f('hips')} points="47,93 60,97 73,93 75,106 60,112 45,106"/>
    <polygon ${f('legs')} points="45,108 58,114 56,150 46,150"/><polygon ${f('legs')} points="75,108 62,114 64,150 74,150"/>
    <polygon ${f('calves')} points="46,155 56,155 54,192 48,192"/><polygon ${f('calves')} points="74,155 64,155 66,192 72,192"/>`;
  const B=`<g transform="translate(130 0)"><circle cx="60" cy="18" r="10" class="bn"/><rect x="55" y="28" width="10" height="6" class="bn"/>
    <polygon ${f('shoulders')} points="34,38 48,34 47,48 36,52"/><polygon ${f('shoulders')} points="86,38 72,34 73,48 84,52"/>
    <polygon ${f('back')} points="48,35 72,35 76,60 68,84 60,88 52,84 44,60"/>
    <polygon ${f('arms')} points="34,53 44,51 42,78 33,76"/><polygon ${f('arms')} points="86,53 76,51 78,78 87,76"/>
    <polygon ${f('arms')} points="33,79 42,80 38,103 30,101"/><polygon ${f('arms')} points="87,79 78,80 82,103 90,101"/>
    <polygon ${f('core')} points="52,87 60,91 68,87 72,95 60,99 48,95"/>
    <polygon ${f('glutes')} points="45,99 60,104 75,99 76,118 60,122 44,118"/>
    <polygon ${f('legs')} points="45,121 58,125 56,152 46,152"/><polygon ${f('legs')} points="75,121 62,125 64,152 74,152"/>
    <polygon ${f('calves')} points="46,156 56,156 54,192 48,192"/><polygon ${f('calves')} points="74,156 64,156 66,192 72,192"/></g>`;
  return `<svg class="bmap" viewBox="10 4 230 196" role="img" aria-label="Muscles trained this week">${F}${B}<text x="60" y="202" class="bl">FRONT</text><text x="190" y="202" class="bl">BACK</text></svg>`}

/* round timer: rounds of work and rest with soft System tones */
const RT={on:false};
function rtCfg(){try{return Object.assign({r:3,w:180,b:60},JSON.parse(localStorage.getItem('baseplus.rt')||'{}'))}catch(e){return{r:3,w:180,b:60}}}
function rtSave(c){try{localStorage.setItem('baseplus.rt',JSON.stringify(c))}catch(e){}}
const rtFmt=s=>{s=Math.max(0,Math.ceil(s-.001));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function rtOpen(){let x=$('#rt');if(!x){x=document.createElement('div');x.id='rt';x.setAttribute('role','dialog');x.setAttribute('aria-modal','true');x.setAttribute('aria-label','Round timer');document.body.appendChild(x);
    x.addEventListener('click',rtClick)}
  rtStop(true);x.hidden=false;rtDraw();document.body.classList.add('rt-open')}
function rtDraw(){const x=$('#rt'),c=rtCfg(),R=RT;const ph=R.on?R.ph:'set',left=R.on?Math.max(0,(R.end-performance.now())/1000):c.w,tot=R.on?R.len:c.w,frac=tot?left/tot:1;
  const C2=2*Math.PI*120;
  x.className=ph==='work'?'work':ph==='rest'?'rest':ph==='prep'?'prep':ph==='done'?'done':'';
  x.innerHTML=`<button class="rt-x" data-rt="x" aria-label="Close">✕</button><div class="rt-k">${ph==='set'?'Round timer':ph==='prep'?'Get ready':ph==='done'?'Training complete':'Round '+R.r+' of '+c.r}</div>
   <div class="rt-ring"><svg viewBox="0 0 280 280"><circle cx="140" cy="140" r="120" class="tr"/><circle cx="140" cy="140" r="120" class="pr" style="stroke-dasharray:${(C2*frac).toFixed(1)} ${C2.toFixed(1)}"/></svg><div class="rt-c"><b id="rt-t">${ph==='done'?'✓':rtFmt(left)}</b><span>${ph==='work'?'Fight':ph==='rest'?'Rest':ph==='prep'?'Starting':ph==='done'?c.r+' rounds':'Work'}</span></div></div>
   ${R.on?`<div class="rt-row"><button class="btn ghost" data-rt="stop">Stop</button><button class="btn" data-rt="pause">${R.paused?'Resume':'Pause'}</button></div>`:
   `<div class="rt-set"><div><span>Rounds</span><button data-rt="r-">−</button><b>${c.r}</b><button data-rt="r+">+</button></div><div><span>Work</span>${[120,180].map(s=>`<button class="rch${c.w===s?' on':''}" data-rt="w${s}">${s/60}:00</button>`).join('')}</div><div><span>Rest</span>${[30,60].map(s=>`<button class="rch${c.b===s?' on':''}" data-rt="b${s}">${s===30?'0:30':'1:00'}</button>`).join('')}</div></div>
    <button class="btn rt-go" data-rt="go">${ph==='done'?'Again':'Start'}</button><p class="rt-n">Soft tones mark each round. The screen stays awake while it runs.</p>`}`}
function rtClick(e){const b=e.target.closest('[data-rt]');if(!b)return;const a=b.dataset.rt,c=rtCfg();
  if(a==='x'){rtStop(true);$('#rt').hidden=true;document.body.classList.remove('rt-open');return}
  if(a==='r-'||a==='r+'){c.r=Math.max(1,Math.min(12,c.r+(a==='r+'?1:-1)));rtSave(c);rtDraw();return}
  if(a[0]==='w'&&a!=='x'){c.w=+a.slice(1);rtSave(c);rtDraw();return}
  if(a[0]==='b'){c.b=+a.slice(1);rtSave(c);rtDraw();return}
  if(a==='go'){rtStart();return}
  if(a==='stop'){rtStop(true);rtDraw();return}
  if(a==='pause'){if(RT.paused){RT.end=performance.now()+RT.rem*1000;RT.paused=false}else{RT.rem=(RT.end-performance.now())/1000;RT.paused=true}rtDraw()}}
async function rtLock(on){try{if(on&&'wakeLock' in navigator){RT.lock=await navigator.wakeLock.request('screen')}else if(!on&&RT.lock){await RT.lock.release();RT.lock=null}}catch(e){}}
function rtPhase(ph,len){RT.ph=ph;RT.len=len;RT.end=performance.now()+len*1000;RT.warned={};
  if(ph==='work'){SFX.play('rstart');rtFlash('ROUND '+RT.r,'FIGHT')}else if(ph==='rest'){SFX.play('rend')}rtDraw()}
function rtFlash(a,b){if(PCALM())return;const x=$('#rt');const f=document.createElement('div');f.className='rt-fl';f.innerHTML=`<b>${a}</b><small>${b}</small>`;x.appendChild(f);setTimeout(()=>f.remove(),1500)}
function rtStart(){const c=rtCfg();Object.assign(RT,{on:true,r:1,paused:false});rtLock(true);rtPhase('prep',5);clearInterval(RT.iv);RT.iv=setInterval(rtTick,200)}
function rtStop(){clearInterval(RT.iv);RT.on=false;RT.ph='set';rtLock(false)}
function rtTick(){if(!RT.on||RT.paused)return;const c=rtCfg(),left=(RT.end-performance.now())/1000;
  if(RT.ph==='work'&&left<=10.05&&left>0){const s=Math.ceil(left);if((s===10||s<=3)&&!RT.warned[s]){RT.warned[s]=1;SFX.play('rwarn')}}
  if(left<=0){if(RT.ph==='prep')rtPhase('work',c.w);else if(RT.ph==='work'){if(RT.r>=c.r){RT.on=false;clearInterval(RT.iv);rtLock(false);RT.ph='done';SFX.play('ko');rtFlash('COMPLETE',c.r+' rounds');rtDraw();return}rtPhase('rest',c.b)}
    else if(RT.ph==='rest'){RT.r++;rtPhase('work',c.w)}return}
  const tEl=$('#rt-t'),pr=$('#rt .pr');if(tEl)tEl.textContent=rtFmt(left);if(pr){const C2=2*Math.PI*120;pr.style.strokeDasharray=(C2*left/RT.len).toFixed(1)+' '+C2.toFixed(1)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&RT.on&&RT.lock===null)rtLock(true)});

/* ===================== MIND: study screen ===================== */
function grade(x){x=Math.max(0,Math.min(100,Math.round(x)));const L=x>=81?'A':x>=61?'B':x>=41?'C':x>=21?'D':'E',base={A:81,B:61,C:41,D:21,E:0}[L],o=x-base;return L+(L==='E'?(o>=14?'+':o<6?'−':''):(o>=14?'+':o<6?'−':''))}
function oaa(){const t=todayKey(),days=Array.from({length:14},(_,j)=>add(t,-j)).filter(d=>d>=cfg().start),n=Math.max(1,days.length);
  const avg=id=>days.reduce((a,d)=>a+Math.min(3,(logOf(d).lv||{})[id]||0),0)/n;let fm=0;for(const d of days)for(const r of((S.runs||{})[d]||{}).runs||[])if(r.t==='mind')fm+=+r.min||0;
  const st=shS(),sv=Object.entries(st.stats||{}).map(([k,v])=>rStatShown(k,+v)).filter(x=>x>0),sa=sv.length?sv.reduce((a,b)=>a+b,0)/sv.length:10;
    const ac=avg('mind')/3*85+Math.min(15,fm/60*2),ph=avg('body')/3*70+Math.max(0,Math.min(30,(sa-10)*1.5)),ad=rAdapt(),so=socialGrade(),sw=SOC().weight;
  const rows=[['Academic Ability',ac],['Physical Ability',ph],['Adaptability',ad],['Social Contribution',so]].map(r=>[r[0],Math.max(0,Math.min(100,Math.round(r[1])))]);
  return{rows,ov:Math.round((rows[0][1]+rows[1][1]+rows[2][1]+sw*rows[3][1])/(3+sw))}}
function sylDone(){const C=pc(),out={};if(!C||!C.mind.syllabus)return out;const t=todayKey();
  for(const s of C.mind.syllabus)out[s.id]={};
  for(let d=cfg().start;d<=t;d=add(d,1)){const v=((logOf(d).lv||{}).mind)||0;if(!v)continue;const pt=planFor(d).tracks.mind||{};
    for(let ix=0;ix<v;ix++){const tx=(pt[LV[ix]]||{}).t||'';
      for(const s of C.mind.syllabus){if(!new RegExp('\\b'+s.tag+'\\b').test(tx))continue;
        if(s.kind==='L'){const seg=tx.slice(tx.search(new RegExp('\\b'+s.tag+'\\b')));for(const m of seg.matchAll(/\bL(\d+)\b/g))out[s.id]['L'+m[1]]=true}
        else for(const m of tx.matchAll(/\bEM\s*(\d+)(?:\s*[–-]\s*(\d+))?/g)){const a=+m[1],b=+(m[2]||m[1]);for(const u of s.u){const[ua,ub]=u[0].split('-').map(Number);if(a<=(ub||ua)&&b>=ua)out[s.id][u[0]]=true}}}}}
  const man=(pst().syl)||{};for(const sid in man)for(const u in man[sid]){out[sid]=out[sid]||{};if(man[sid][u])out[sid][u]=true;else delete out[sid][u]}
  return out}
let sylPick=null;
function sylHTML(){const C=pc(),t=todayKey(),L=(C.mind.syllabus||[]).filter(s=>s.exam>=t);if(!L.length)return '<p class="snote">No syllabus loaded for the next papers.</p>';
  const s=L.find(x=>x.id===sylPick)||L[0],dn=sylDone()[s.id]||{},nd=s.u.filter(u=>dn[u[0]]).length,nx=s.u.findIndex(u=>!dn[u[0]]),MM=rMem(),rem=s.u.filter(u=>dn[u[0]]&&MM[s.id+'|'+u[0]]&&MM[s.id+'|'+u[0]].st==='fresh').length;
  return `<div class="sylc">${L.map(x=>`<button class="sch${x.id===s.id?' on':''}" data-syl="${esc(x.id)}">${esc(x.n)} · ${esc(fmtDM(x.exam))}</button>`).join('')}</div>
   <div class="syl"><div class="sylh"><b>${nd} of ${s.u.length}</b><span>covered · ${rem} remembered · paper ${pWhen(pDays(t,s.exam))}</span></div>
   ${s.u.map((u,j)=>{const mm=MM[s.id+'|'+u[0]],ms=dn[u[0]]&&mm?mm.st:'',lab=!dn[u[0]]?(j===nx?'Next up':'Tap when covered'):ms==='fading'?'Fading · tap after you review it':ms==='faded'?'Faded · review it, then tap':'Covered · remembered';
     return `<button class="sn${dn[u[0]]?' done':''}${ms?' '+ms:''}${j===nx?' next':''}" data-sylu="${esc(s.id)}|${esc(u[0])}" style="--o:${[0,26,40,26,0,-26,-40,-26][j%8]}px" aria-pressed="${!!dn[u[0]]}"><i>${esc(s.kind==='L'?'L'+u[0].replace('L',''):u[0])}</i><span><b>${esc(u[1])}</b><small>${lab}</small></span></button>`}).join('')}
   <div class="sn exam"><i>✦</i><span><b>${esc(s.n)} paper</b><small>${esc(fmtLong(s.exam))}</small></span></div></div>`}
function heatHTML(){const t=todayKey(),end=add(monday(t),6),W=12,start=add(monday(t),-(W-1)*7);let cells='';
  for(let w=0;w<W;w++)for(let d=0;d<7;d++){const k=add(start,w*7+d);if(k>t||k<cfg().start){cells+=`<i class="e" style="grid-column:${w+1};grid-row:${d+1}"></i>`;continue}
    const v=Math.min(3,((logOf(k).lv||{}).mind)||0);let fm=0;for(const r of((S.runs||{})[k]||{}).runs||[])if(r.t==='mind')fm+=+r.min||0;const x=Math.min(1,v/3*.8+Math.min(.2,fm/600));
    cells+=`<i style="grid-column:${w+1};grid-row:${d+1};--x:${x.toFixed(2)}" class="${k===t?'now':''}" title="${fmtDM(k)}: ${v} rung${v===1?'':'s'}${fm?' · '+fm+' min':''}"></i>`}
  return `<div class="heat"><div class="hg">${cells}</div><div class="hl"><span>Less</span><i style="--x:.1"></i><i style="--x:.4"></i><i style="--x:.7"></i><i style="--x:1"></i><span>More</span></div></div>`}
function wrDone(id){const P=S.mpsy||{},t=todayKey(),ws=P.week&&P.week<=t?P.week:monday(t);for(let d=ws;d<=t;d=add(d,1)){const w=logOf(d).wr;if(w&&w[id]!=null)return d}return null}
function wrTask(x,ed,cls){const d=wrDone(x.id),xp=Math.max(1,Math.min(4,Math.round(+x.xp||1)));
  return `<button class="wrt${d?' on':''}${cls?' '+cls:''}" data-wr="${esc(x.id)}|${xp}" aria-pressed="${!!d}" ${ed?'':'disabled'}><span class="tick"></span><span class="tx">${esc(x.t)}${x.from?`<small>${esc(x.from)}</small>`:''}</span><em>${xp} XP</em></button>`}
const WR_LV=['Not started','Understand','Rehearse','Use','Pressure','Keep'];let wrEdit=null;const ladOpen=new Set();
function wrLad(){const o=S.mwr&&S.mwr.ladder;return o&&Array.isArray(o.traits)&&o.traits.length?o:null}
function wrTrait(id){const L=wrLad();return L&&id?L.traits.find(x=>x.id===id):null}
function ladHTML(){const L=wrLad();if(!L)return'';const t=todayKey(),lv=L.levels||[],tr=L.traits,groups=[...new Set(tr.map(x=>x.from||''))],tot=tr.reduce((a,x)=>a+Math.max(0,Math.min(5,+x.lv||0)),0);
  let h=`<div class="lad" id="mlad"><div class="ladh"><small>Trait ladder</small><span>${tot} of ${tr.length*5} levels</span></div><p class="ladn">A level counts only with a feedback source. Levels move in the Saturday research, from your ticks and notes.</p>`;
  for(const g of groups)h+=`<div class="ladg"><small>${esc(g)}</small>${tr.filter(x=>(x.from||'')===g).map(x=>{const n=Math.max(0,Math.min(5,+x.lv||0)),nx=lv[n]||null,cd=x.check?pDays(t,x.check):null,due=cd!=null&&cd<=7;
    return `<details class="ladr${n?' on':''}${due?' due':''}" data-lad="${esc(x.id)}"${ladOpen.has(x.id)?' open':''}><summary><span class="lt">${esc(x.t)}</span><span class="lp">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'f':''}"></i>`).join('')}</span><em>${n?'L'+n:'L0'}</em></summary><div class="ld"><p><b>Measured by</b>${esc(x.measure||'')}</p><p><b>Now</b>${esc(WR_LV[n])}${n&&x.at?' · since '+esc(fmtDM(x.at)):''}</p>${nx?`<p><b>Next · ${esc(nx.n||WR_LV[n+1])}</b>${esc(nx.do||'')}. Pass: ${esc(nx.pass||'')}</p>`:'<p><b>Top level</b>Upkeep checks keep it.</p>'}${x.check?`<p class="${due?'lc':''}"><b>Upkeep check</b>${esc(fmtDM(x.check))} · ${cd<0?'overdue':pWhen(cd)}</p>`:''}</div></details>`}).join('')}</div>`;
  return h+'</div>'}
function wrNote(c,d){if(!d||!c.id)return'';const nt=((logOf(d).wrn)||{})[c.id]||'';
  if(nt&&wrEdit!==c.id)return `<button class="wrnt" data-wrne="${esc(c.id)}"><small>Outcome and feedback</small>${esc(nt)}</button>`;
  return `<div class="wrn"><input data-wrn-in="${esc(c.id)}" maxlength="240" value="${esc(nt)}" placeholder="What happened? Who or what gave feedback?" aria-label="Outcome and feedback"><button data-wrn="${esc(c.id)}|${d}">Save</button></div>`}
function wrHTML(){const C=pc(),M2=C.mind,t=todayKey(),op=M2.psy.opens,dl=pDays(t,op),P=S.mpsy&&(S.mpsy.book||S.mpsy.days||S.mpsy.books||S.mpsy.flow)?S.mpsy:null,ed=editable(t);
  let h=`<section class="wrz" id="mwr" aria-label="White Room"><div class="wrh"><small>Curriculum 2 · Psychology and reading people</small><h3>WHITE ROOM</h3></div>`;
  if(dl>0){h+=`<div class="wrs">${pImg(M2.psy.img)}<div class="wrs-t"><span class="sl">SEALED</span><b>Opens ${esc(fmtDM(op))}</b><small>${pWhen(dl)}</small></div></div>
    <div class="wrg"><div><b>Weekly</b><span>research picks the best book and material for your traits</span></div><div><b>Daily</b><span>reading, only the parts that matter</span></div><div><b>2–3</b><span>real challenges, each with an if-then line</span></div></div>`}
  else if(!P)h+=`<div class="wrs open">${pImg(M2.psy.img)}<div class="wrs-t"><span class="sl">OPEN</span><b>This week's file</b><small>Arrives Sunday night</small></div></div>`;
  else{const D2=P.days||{},today=(D2[t]||[]).filter(x=>x.id),ch=(P.challenges||[]).filter(x=>x.id||x.t),books=(P.books&&P.books.length)?P.books:(P.book?[P.book]:[]);
    const past=Object.keys(D2).filter(d=>d<t).sort().flatMap(d=>(D2[d]||[]).filter(x=>x.id&&!wrDone(x.id)).map(x=>Object.assign({},x,{from:'From '+fmtDM(d)})));
    const all=[...Object.values(D2).flat().filter(x=>x.id),...ch.filter(x=>x.id),...(typeof wfRuns==='function'?wfRuns():[])],dn=all.filter(x=>wrDone(x.id)).length;
    h+=`<div class="wrf"><div><small>This week${P.week?' · '+esc(fmtDM(P.week)):''}</small><b>${esc(P.focus||'Social psychology')}</b></div><span>${dn} of ${all.length} done</span></div>`;
    if(today.length||past.length)h+=`<div class="wrd"><small>Today's reading</small>${today.map(x=>wrTask(x,ed)).join('')}${past.length?`<small class="wrl">Catch up</small>${past.map(x=>wrTask(x,ed,'late')).join('')}`:''}</div>`;
    if(typeof wfFlowHTML==='function')h+=wfFlowHTML(ed);
    for(const b of books)h+=`<div class="wrb"><small>${books.length>1?'Reading':'Book of the week'}</small><h4>${esc(b.t||'')}</h4>${b.a?`<span class="wa">${esc(b.a)}</span>`:''}${b.finish?`<div class="wf">Finish by <b>${esc(fmtLong(b.finish))}</b> · ${pWhen(pDays(t,b.finish))}</div>`:''}${b.why?`<p class="wy">${esc(b.why)}</p>`:''}${(b.cards||[]).length?`<ol>${b.cards.map(c=>`<li>${esc(c)}</li>`).join('')}</ol>`:''}</div>`;
    h+=ch.map((c,j)=>{const d=c.id?wrDone(c.id):null;const tr=wrTrait(c.trait),tl=tr?Math.max(0,Math.min(5,+tr.lv||0)):0;return `<div class="wrc${d?' on':''}"><b>${String(j+1).padStart(2,'0')}</b><div>${tr?`<span class="wtr">${esc(tr.t)} · L${tl}${tl<5?' → L'+(tl+1):''}</span>`:''}<p>${esc(c.t)}</p>${c.due?`<small>Due ${esc(fmtDM(c.due))} · ${pWhen(pDays(t,c.due))}</small>`:''}${c.ifthen?`<em>${esc(c.ifthen)}</em>`:''}${c.id?wrTask({id:c.id,xp:c.xp,t:d?'Done':'Mark done'},ed,'mini'):''}${wrNote(c,d)}</div></div>`}).join('');
    if((P.extras||[]).length)h+=`<div class="wrx"><small>Beyond the book</small>${P.extras.map(x=>`<a href="${esc(x.url||'#')}" target="_blank" rel="noopener"><b>${esc(x.t)}</b>${x.why?`<span>${esc(x.why)}</span>`:''}</a>`).join('')}</div>`}
  return h+ladHTML()+'</section>'}
$('#v-mind').addEventListener('click',e=>{const w=e.target.closest('[data-wr]');if(w&&!w.disabled){const[id,xp]=w.dataset.wr.split('|'),d0=wrDone(id);if(d0)setLog(d0,L=>{if(L.wr){delete L.wr[id];if(!Object.keys(L.wr).length)delete L.wr}if(L.wrn){delete L.wrn[id];if(!Object.keys(L.wrn).length)delete L.wrn}});else{if(w.classList.contains('mini'))wrEdit=id;setLog(todayKey(),L=>{L.wr=L.wr||{};L.wr[id]=Math.max(1,Math.min(4,+xp||1))})}SFX.play(d0?'hit':'base');if(!d0&&wrEdit===id)setTimeout(()=>{const i=document.querySelector(`[data-wrn-in="${CSS.escape(id)}"]`);if(i)i.focus({preventScroll:true})},60);return}
  const ns=e.target.closest('[data-wrn]');if(ns){wrSaveNote(ns);return}
  const ne=e.target.closest('[data-wrne]');if(ne){wrEdit=ne.dataset.wrne;render();setTimeout(()=>{const i=document.querySelector(`[data-wrn-in="${CSS.escape(wrEdit)}"]`);if(i)i.focus({preventScroll:true})},60);return}
  const c=e.target.closest('[data-syl]');if(c){sylPick=c.dataset.syl;const x=$('#msyl');if(x)x.innerHTML=sylHTML();SFX.play('hit');return}
  const u=e.target.closest('[data-sylu]');if(u){const[sid,un]=u.dataset.sylu.split('|'),id=sid+'|'+un,was=!!(sylDone()[sid]||{})[un],mm=rMem()[id];sylPick=sid;
    if(was&&mm&&mm.st!=='fresh'){setLog(todayKey(),L=>{L.rv=L.rv||{};L.rv[id]=1},false);RUST=null;MRC=null;const x=$('#msyl');if(x)x.innerHTML=sylHTML();SFX.play('clear');toast('Review logged · <b>'+esc(un)+'</b> remembered again');return}
    const ps=pst();ps.syl=ps.syl||{};ps.syl[sid]=ps.syl[sid]||{};ps.syl[sid][un]=was?false:todayKey();put('panels/state',ps);RUST=null;MRC=null;const x=$('#msyl');if(x)x.innerHTML=sylHTML();SFX.play(was?'hit':'base')}});
function wrSaveNote(b){const[id,d]=b.dataset.wrn.split('|'),i=document.querySelector(`[data-wrn-in="${CSS.escape(id)}"]`),v=((i&&i.value)||'').replace(/\s+/g,' ').trim().slice(0,240);wrEdit=null;
  setLog(d,L=>{if(v){L.wrn=L.wrn||{};L.wrn[id]=v}else if(L.wrn){delete L.wrn[id];if(!Object.keys(L.wrn).length)delete L.wrn}});SFX.play('sys');if(v)toast('Saved. The Saturday research reads it.')}
$('#v-mind').addEventListener('keydown',e=>{const i=e.target.closest&&e.target.closest('[data-wrn-in]');if(i&&e.key==='Enter'){e.preventDefault();const b=i.parentNode.querySelector('[data-wrn]');if(b)wrSaveNote(b)}});
$('#v-mind').addEventListener('toggle',e=>{const d=e.target;if(d&&d.dataset&&d.dataset.lad){if(d.open)ladOpen.add(d.dataset.lad);else ladOpen.delete(d.dataset.lad)}},true);

/* ===================== QUESTS: hero, roster, path ===================== */
const qHX={};
function qLoop(id){const Q=v3C().quests||{};return(Q.loops||{})[id]||null}
function qHeroHTML(cid){const c=qChar(cid);if(!c)return '';return `<div class="qhx-slot" data-c="${esc(cid)}"></div>`}
function qHeroEl(cid){const c=qChar(cid),loop=qLoop(cid);let el=qHX[cid];
  if(!el){el=document.createElement('div');el.className='qhx';el.style.setProperty('--qc',c.c);
    el.innerHTML=`<div class="qhg" aria-hidden="true"><video></video></div><div class="qhv">${loop?pImg(loop+'.webp'):qPic(c.img,'',c.pos,1.6)}<video aria-hidden="true"></video></div><div class="qht"></div>`;qHX[cid]=el;
    if(loop){const v=el.querySelector('.qhv video');v3Vid(v,loop,false);v3Glow(el.querySelector('.qhg video'),loop.replace(/([^/]+)$/,'glow-$1')+'.mp4');v3Sync(v,el.querySelector('.qhg video'));v.addEventListener('playing',()=>v.classList.add('on'))}}
  const sy=qSync(cid),own=c.own.map(n=>qLine(n)).filter(Boolean);
  el.querySelector('.qht').innerHTML=`<small>Quests · ${esc(c.title)}</small><h2>${esc(c.name)}</h2>
    <div class="qtrk" aria-label="Sync ${sy.pct}%"><div class="qtb"><i style="--w:${sy.pct}%"></i>${own.map((L,j)=>`<u style="left:${((j+1)/own.length*100).toFixed(1)}%" class="${qV(L.n,L.levels.length-1).ok?'on':''}"></u>`).join('')}</div>
    <div class="qtl">${own.map(L=>`<span class="${qV(L.n,L.levels.length-1).ok?'on':''}">${esc(L.levels[L.levels.length-1].title||L.name)}</span>`).join('')}</div></div>
    <div class="qhs"><b>Sync ${sy.pct}%</b><a href="#quests/pick">Characters ›</a></div>`;
  return el}
function qMount(o){o.querySelectorAll('.qhx-slot').forEach(s=>{const el=qHeroEl(s.dataset.c);s.replaceWith(el);pHydrate(el);qHydrate(el)});
  o.querySelectorAll('video[data-qv]').forEach(v=>{const base=qLoop(v.dataset.qv);if(base){v3Vid(v,base,false);v.addEventListener('playing',()=>v.classList.add('on'),{once:true})}});v3Play()}

/* settings: sound switch */
function sndBox(){return `<div class="box"><h2>Sound</h2><label class="sndl"><input type="checkbox" id="snd-on" ${SFX.on()?'checked':''}><span>Soft System tones for hits, K.O., rank-ups, ARISE and the round timer. They follow your phone's media volume.</span></label></div>`}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='snd-on'){SFX.set(e.target.checked);if(e.target.checked)SFX.play('sys')}});

/* performance: videos and animations rest after 25 s without a touch; the Arena stops drifting when scrolled away */
var vAsleep=false;let vIdle=0;
function vSleep(){if(RT.on||OP||document.querySelector('#qv:not([hidden])')){vWake();return}vAsleep=true;document.body.classList.add('zz');
  document.querySelectorAll('video').forEach(v=>{if(!v.paused&&!v.closest('#op'))v.pause()})}
function vWake(){clearTimeout(vIdle);vIdle=setTimeout(vSleep,25000);if(vAsleep){vAsleep=false;document.body.classList.remove('zz');v3Play();pHeroes()}}
for(const ev of ['pointerdown','keydown','wheel','touchstart'])addEventListener(ev,vWake,{passive:true,capture:true});
addEventListener('scroll',vWake,{passive:true});document.addEventListener('visibilitychange',()=>{if(!document.hidden)vWake()});vWake();
if('IntersectionObserver' in window){const aio=new IntersectionObserver(es=>{for(const e of es)e.target.classList.toggle('still',!e.isIntersecting)},{threshold:0});const ar=$('#arena');if(ar)aio.observe(ar)}
