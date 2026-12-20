/* ===================== DIARY + EMERGENCY QUESTS (v40, Dec 20, 2026, his "Build") =====================
   Tablet/phone split: one install is paired as the diary tablet (Sunday tab → Diary tablet, behind his PIN). The pairing is a
   random id kept in that install's localStorage and copied to meta/diary.json `tablet`. The paired install shows ONLY the Diary;
   every other install is full Base+ with no way into the Diary. Pairing another install unpairs the old one; clearing the
   browser's data on the tablet means pairing again. meta/diary.json = {tablet, at, pin (SHA-256 of the PIN, never the PIN)}.
   Diary files are not part of the phone's sync: the Diary reads and writes diary/<date>/ in the data repo directly
   (strokes.json, entry.json, p1.webp…), keeps its draft in IndexedDB on the tablet, and never stores diary text in S or localStorage.
   Emergency quests: eq/<date>.json, written by the nightly "Base+ forecast" run ({forecast, quests, ask}); they show in Main's
   Next queue (v7queue.js) and log to log/<date>.json `eq`. Rules in the data README, "Diary and emergency quests". */
const DIA_DEV='baseplus-device',DIA_PAIR='baseplus-diary-paired';
function diaDev(){let d='';try{d=localStorage.getItem(DIA_DEV)||''}catch(e){}if(!d){d=(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));try{localStorage.setItem(DIA_DEV,d)}catch(e){}}return d}
function diaMode(){let p=null;try{p=localStorage.getItem(DIA_PAIR)}catch(e){}if(p!=='1')return false;const t=(S.dia||{}).tablet;
  if(M.shas['meta/diary.json']&&t!==diaDev()){try{localStorage.removeItem(DIA_PAIR)}catch(e){}return false}return true}
async function diaHash(pin){const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('baseplus-diary:'+pin));return Array.from(new Uint8Array(d),x=>x.toString(16).padStart(2,'0')).join('')}
async function diaPin(title,text){const v=await ask({title,text,input:'PIN (4 to 8 digits)',yes:'OK',no:'Cancel'});if(!v)return null;
  if(!/^\d{4,8}$/.test(v)){await ask({title:'PIN not accepted',text:'Use 4 to 8 digits.',no:null});return null}return v}
async function diaPair(){const D=S.dia||{};
  if(!G.token){await ask({title:'Connect first',text:'Connect this device to your data repo (Sync) before pairing it, so the pairing reaches your phone too.',no:null});return}
  let hash=D.pin;
  if(!hash){const a=await diaPin('Set a diary PIN','You will need it to pair or unpair the diary tablet.');if(!a)return;const b=await diaPin('Type the PIN again','');if(!b)return;
    if(a!==b){await ask({title:'PINs did not match',text:'Nothing changed. Try again.',no:null});return}hash=await diaHash(a)}
  else{const a=await diaPin('Diary PIN','Type your diary PIN to make this device your diary tablet.');if(!a)return;if(await diaHash(a)!==hash){await ask({title:'Wrong PIN',text:'Nothing changed.',no:null});return}}
  if(D.tablet&&D.tablet!==diaDev()){const ok=await ask({title:'Replace the diary tablet?',text:'Another device is paired now. Pairing this one sends that device back to full Base+.',yes:'Pair this one',no:'Cancel'});if(!ok)return}
  S.dia={tablet:diaDev(),at:new Date().toISOString(),pin:hash};put('meta/diary',S.dia);try{localStorage.setItem(DIA_PAIR,'1')}catch(e){}
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);render()}
async function diaUnpair(){const D=S.dia||{};if(D.pin){const a=await diaPin('Diary PIN','Type your diary PIN to unpair this tablet.');if(!a)return;if(await diaHash(a)!==D.pin){await ask({title:'Wrong PIN',text:'Nothing changed.',no:null});return}}
  const ok=await ask({title:'Unpair this tablet?',text:'This device goes back to full Base+ and the Diary closes here. Your entries stay in your data repo.',yes:'Unpair',no:'Cancel'});if(!ok)return;
  S.dia=Object.assign({},D,{tablet:null,at:new Date().toISOString()});put('meta/diary',S.dia);try{localStorage.removeItem(DIA_PAIR)}catch(e){}DI.built=false;$('#v-diary').innerHTML='';$('#v-diary').hidden=true;document.body.classList.remove('dmode');render()}
function diaryBox(){const D=S.dia||{},mine=D.tablet&&D.tablet===diaDev();
  const st=D.tablet?(mine?'This device is the diary tablet.':'Paired to another device'+(D.at?' since '+fmtLong(key(new Date(D.at))):'')+'.'):'No diary tablet paired yet.';
  return `<div class="box"><h2>Diary tablet</h2><p class="fb" style="margin-top:0">The Diary opens only on the one device you pair here, and that device then shows only the Diary. Every other device keeps all of Base+ without the Diary. Pairing needs your diary PIN.</p>
  <p class="fb">${esc(st)}</p><div class="row"><button class="btn" id="dia-pair">${D.tablet?'Make this device the diary tablet':'Pair this device as the diary tablet'}</button></div></div>`}
document.addEventListener('click',e=>{if(e.target.closest('#dia-pair'))diaPair()});

/* ---------- the Diary page (tablet only) ---------- */
const DSTY=[['ruled','Ruled'],['blank','Blank'],['dotted','Dotted'],['grid','Grid'],['guided','Guided (headings)']];
const dStyDef=()=>{try{return localStorage.getItem('baseplus-diary-style')||'ruled'}catch(e){return 'ruled'}};
const DW=1000,DH=1414,DCOL=['#141a26','#1f4fd1','#c8283a'],DWID=[2.2,3.4,5.2],DHEAD=['What happened','People I met','Wins and slips','Tomorrow I must'];
const DI={built:false,date:null,day:null,page:0,tool:'pen',col:0,wid:1,pen:(()=>{try{return localStorage.getItem('baseplus-diary-pen')==='1'}catch(e){return false}})(),penT:0,fit:(()=>{try{return localStorage.getItem('baseplus-diary-fit')||'width'}catch(e){return 'width'}})(),side:false,cur:null,undo:[],redo:[],sc:1,dpr:1,saveT:0,status:'',read:null,readFor:null,busy:false};
/* IndexedDB: one draft per date, on this tablet only */
let diaDBp=null;
function diaDB(){if(diaDBp)return diaDBp;diaDBp=new Promise((res,rej)=>{const r=indexedDB.open('baseplus-diary',1);r.onupgradeneeded=()=>r.result.createObjectStore('days');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return diaDBp}
async function diaGet(k){const db=await diaDB();return new Promise((res,rej)=>{const q=db.transaction('days').objectStore('days').get(k);q.onsuccess=()=>res(q.result||null);q.onerror=()=>rej(q.error)})}
async function diaPut(k,v){const db=await diaDB();return new Promise((res,rej)=>{const tx=db.transaction('days','readwrite');tx.objectStore('days').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
function diaEmpty(k){return{date:k,styles:[dStyDef()],pages:[[]],taps:{},text:'',ans:{},up:null,upN:0,edit:null}}
/* the repo side: read a file (contents API, blob fallback over 1 MB) and write several in one commit */
async function diaRead(path){try{const c=await gh('GET','/contents/'+path.split('/').map(encodeURIComponent).join('/')+'?ref='+encodeURIComponent(G.branch));
    if(c&&c.content)return dec(c.content);if(c&&c.sha){const b=await gh('GET','/git/blobs/'+c.sha);return dec(b.content)}}catch(e){if(e.status===404)return null;throw e}return null}
async function diaCommit(files,msg){/* files: [{path, text}|{path, b64}|{path, del:true}] */
  const tree=[];for(const f of files){if(f.del)tree.push({path:f.path,mode:'100644',type:'blob',sha:null});else if(f.b64!=null){const b=await gh('POST','/git/blobs',{content:f.b64,encoding:'base64'});tree.push({path:f.path,mode:'100644',type:'blob',sha:b.sha})}else tree.push({path:f.path,mode:'100644',type:'blob',content:f.text})}
  for(let n=0;n<4;n++){const ref=await gh('GET','/git/ref/heads/'+G.branch),base=ref.object.sha,cm=await gh('GET','/git/commits/'+base);
    const tr=await gh('POST','/git/trees',{base_tree:cm.tree.sha,tree});const nc=await gh('POST','/git/commits',{message:msg,tree:tr.sha,parents:[base]});
    try{await gh('PATCH','/git/refs/heads/'+G.branch,{sha:nc.sha,force:false});return}catch(e){if(e.status===422||e.status===409){await new Promise(r=>setTimeout(r,500+Math.random()*800));continue}throw e}}
  const e=new Error('conflict');e.status=409;throw e}
/* strokes: {c colour, w width, p [x,y,pressure,...] in tenths of a page unit and pressure 0–100} */
const dEnc=(x,y,pr)=>[Math.round(x*10),Math.round(y*10),Math.round((pr||0)*100)];
function dW(s,pr){const base=DWID[s.w]||DWID[1];return base*(0.45+0.95*Math.max(0.05,Math.min(1,pr==null?0.5:pr)))}
function dDrawStroke(ctx,s){const p=s.p;if(!p||p.length<3)return;ctx.strokeStyle=DCOL[s.c]||DCOL[0];ctx.fillStyle=ctx.strokeStyle;ctx.lineCap='round';ctx.lineJoin='round';
  const P=i=>[p[i]/10,p[i+1]/10,p[i+2]/100];
  if(p.length===3){const[x,y,pr]=P(0);ctx.beginPath();ctx.arc(x,y,dW(s,pr)/2,0,7);ctx.fill();return}
  let[x0,y0,r0]=P(0),mx=x0,my=y0;
  for(let i=3;i<p.length;i+=3){const[x,y,pr]=P(i),nx=(x0+x)/2,ny=(y0+y)/2;ctx.lineWidth=dW(s,(r0+pr)/2);ctx.beginPath();ctx.moveTo(mx,my);ctx.quadraticCurveTo(x0,y0,nx,ny);ctx.stroke();mx=nx;my=ny;x0=x;y0=y;r0=pr}
  ctx.lineWidth=dW(s,r0);ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(x0,y0);ctx.stroke()}
/* page backgrounds are drawn under the ink, never saved as strokes: ruled (default), blank, dotted, grid, guided (ruled with the four headings) */
function dStyle(pi){const d=DI.day;return (d&&d.styles&&d.styles[pi])||'ruled'}
function dQLines(ctx,t){const w=DW-104,out=[];let line='';for(const word of String(t).split(/\s+/)){const tr=line?line+' '+word:word;if(ctx.measureText(tr).width>w&&line){out.push(line);line=word}else line=tr}if(line)out.push(line);return out.slice(0,4)}
function dTemplate(ctx,pi){pi=pi==null?DI.page:pi;const st=dStyle(pi),q=DI.day&&(DI.day.qp||{})[pi];ctx.save();ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,DW,DH);ctx.strokeStyle='#dbe4f0';ctx.fillStyle='#c9d4e3';ctx.lineWidth=1.2;
  let y0=110;if(q){ctx.fillStyle='#1f4fd1';ctx.font='600 24px system-ui,sans-serif';const L=dQLines(ctx,'Claude asked: '+q.q);L.forEach((l,k)=>ctx.fillText(l,52,104+k*32));y0=104+L.length*32+24;ctx.fillStyle='#c9d4e3'}
  if(st==='ruled'||st==='guided')for(let y=y0;y<DH-40;y+=46){ctx.beginPath();ctx.moveTo(48,y);ctx.lineTo(DW-48,y);ctx.stroke()}
  else if(st==='dotted')for(let y=110;y<DH-30;y+=40)for(let x=40;x<DW-30;x+=40){ctx.beginPath();ctx.arc(x,y,1.7,0,7);ctx.fill()}
  else if(st==='grid'){ctx.strokeStyle='#e3eaf3';ctx.lineWidth=1;for(let y=110;y<DH-30;y+=40){ctx.beginPath();ctx.moveTo(40,y);ctx.lineTo(DW-40,y);ctx.stroke()}for(let x=40;x<DW-30;x+=40){ctx.beginPath();ctx.moveTo(x,110);ctx.lineTo(x,DH-50);ctx.stroke()}}
  ctx.fillStyle='#9aa9bf';ctx.font='600 22px system-ui,sans-serif';ctx.fillText(DI.day?fmtLong(DI.day.date):'',52,64);ctx.restore()}
function dTemplateHeads(ctx,page){if(dStyle(page)!=='guided')return;ctx.save();ctx.fillStyle='#b4c0d3';ctx.font='600 19px system-ui,sans-serif';const ys=[150,472,794,1116];DHEAD.forEach((h,i)=>ctx.fillText(h,52,ys[i]-14));ctx.restore()}
/* the Diary never locks; midnight to 5 AM still counts as the day before */
function dToday(){return new Date().getHours()<5?add(todayKey(),-1):todayKey()}
function dLate(){const d=new Date(),m=d.getHours()*60+d.getMinutes();return m>=165&&m<300}
function dPage(){return DI.day.pages[DI.page]}
function dInkCtx(){const c=$('#d-ink');if(!c)return null;if(DI.ictx&&DI.ictx.canvas===c)return DI.ictx;let x=null;try{x=c.getContext('2d',{desynchronized:true,alpha:false})}catch(e){}DI.ictx=x||c.getContext('2d',{alpha:false})||c.getContext('2d');return DI.ictx}
function dRedrawInk(){const x=dInkCtx();if(!x||!DI.day)return;x.setTransform(DI.sc*DI.dpr,0,0,DI.sc*DI.dpr,0,0);dTemplate(x,DI.page);dTemplateHeads(x,DI.page);for(const s of dPage())dDrawStroke(x,s)}
function dRedrawBg(){}
function dFit(){const box=$('#d-paper');if(!box)return;const r=box.parentElement.getBoundingClientRect(),avW=Math.max(200,r.width-4),avH=Math.max(260,innerHeight-Math.max(0,r.top)-70);
  DI.sc=DI.fit==='page'?Math.min(avW/DW,avH/DH):avW/DW;let dpr=Math.min(3,devicePixelRatio||1);const px=DW*DI.sc*DH*DI.sc;if(px*dpr*dpr>9e6)dpr=Math.max(1,Math.sqrt(9e6/px));DI.dpr=dpr;
  box.classList.toggle('pen',!!DI.pen);const w=Math.round(DW*DI.sc),h=Math.round(DH*DI.sc);
  box.style.width=w+'px';box.style.height=h+'px';for(const id of ['d-ink','d-live']){const c=$('#'+id);c.style.width=w+'px';c.style.height=h+'px';c.width=Math.round(w*DI.dpr);c.height=Math.round(h*DI.dpr)}
  dRedrawBg();dRedrawInk()}
function dPt(e,c){const r=c.getBoundingClientRect();return[(e.clientX-r.left)/DI.sc,(e.clientY-r.top)/DI.sc,e.pointerType==='pen'?(e.pressure||0.5):0.5]}
function dSaveSoon(){clearTimeout(DI.saveT);DI.status='Saving on this tablet…';dStatus();DI.saveT=setTimeout(async()=>{try{DI.day.edit=new Date().toISOString();await diaPut(DI.day.date,DI.day);DI.status=DI.day.up&&DI.day.up>=DI.day.edit?'Sent':'Saved on this tablet';}catch(e){DI.status='Could not save on this tablet'}dStatus()},900)}
function dStatus(){const el=$('#d-st');if(!el||!DI.day)return;const d=DI.day,sent=d.up&&(!d.edit||d.up>=d.edit);el.textContent=DI.busy?'Sending…':sent?'Sent · Claude reads it at 2:45 AM':(DI.status||'Saved on this tablet');el.className=sent?'ok':''}
function dErase(pt){const pg=dPage(),r=14,hit=[];for(let i=pg.length-1;i>=0;i--){const p=pg[i].p;for(let j=0;j<p.length;j+=3){const dx=p[j]/10-pt[0],dy=p[j+1]/10-pt[1];if(dx*dx+dy*dy<r*r){hit.push([i,pg[i]]);break}}}
  if(!hit.length)return;for(const[i]of hit)pg.splice(i,1);DI.undo.push({a:'del',pg:DI.page,items:hit.reverse()});DI.redo=[];dRedrawInk();dSaveSoon()}
function dBind(){const c=$('#d-live'),live=c.getContext('2d');
  const clearLive=()=>{live.setTransform(1,0,0,1,0,0);live.clearRect(0,0,c.width,c.height)};
  c.addEventListener('pointerdown',e=>{if(e.pointerType==='pen'){DI.penT=Date.now();if(!DI.pen){DI.pen=true;try{localStorage.setItem('baseplus-diary-pen','1')}catch(x){}const bx=$('#d-paper');if(bx)bx.classList.add('pen')}}if(e.pointerType==='touch'&&DI.pen)return;if(e.button>0&&e.button!==5)return;
    e.preventDefault();c.setPointerCapture(e.pointerId);const pt=dPt(e,c),er=DI.tool==='erase'||(e.buttons&32)||e.button===5;
    DI.cur={id:e.pointerId,er,s:er?null:{c:DI.col,w:DI.wid,p:dEnc(...pt)}};if(er)dErase(pt)});
  c.addEventListener('pointermove',e=>{if(e.pointerType==='pen')DI.penT=Date.now();const C=DI.cur;if(!C||C.id!==e.pointerId)return;e.preventDefault();const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e],L=evs.length?evs:[e];
    if(C.er){for(const v of L)dErase(dPt(v,c));return}
    const s=C.s,ictx=dInkCtx();ictx.setTransform(DI.sc*DI.dpr,0,0,DI.sc*DI.dpr,0,0);
    for(const v of L){const pt=dPt(v,c),n=s.p.length,lx=s.p[n-3]/10,ly=s.p[n-2]/10;if(Math.abs(pt[0]-lx)+Math.abs(pt[1]-ly)<0.6)continue;
      ictx.strokeStyle=DCOL[s.c];ictx.lineCap='round';ictx.lineWidth=dW(s,pt[2]);ictx.beginPath();ictx.moveTo(lx,ly);ictx.lineTo(pt[0],pt[1]);ictx.stroke();s.p.push(...dEnc(...pt))}
    clearLive();const pr=e.getPredictedEvents?e.getPredictedEvents():[];if(pr.length){const n=s.p.length;live.setTransform(DI.sc*DI.dpr,0,0,DI.sc*DI.dpr,0,0);live.strokeStyle=DCOL[s.c];live.globalAlpha=.55;live.lineCap='round';live.lineWidth=dW(s,s.p[n-1]/100);
      live.beginPath();live.moveTo(s.p[n-3]/10,s.p[n-2]/10);for(const v of pr){const pt=dPt(v,c);live.lineTo(pt[0],pt[1])}live.stroke();live.globalAlpha=1}});
  const up=e=>{const C=DI.cur;if(!C||C.id!==e.pointerId)return;DI.cur=null;clearLive();if(C.s){dPage().push(C.s);DI.undo.push({a:'add',pg:DI.page,s:C.s});DI.redo=[];dRedrawInk();dSaveSoon()}};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  const penBusy=()=>!!DI.cur||Date.now()-DI.penT<700;
  c.addEventListener('touchstart',e=>{if(DI.pen&&penBusy())e.preventDefault()},{passive:false});
  c.addEventListener('touchmove',e=>{if(DI.cur||(DI.pen&&penBusy()))e.preventDefault()},{passive:false});
  addEventListener('resize',()=>{if(diaMode())dFit()})}
function dUndo(redo){const A=redo?DI.redo:DI.undo,B=redo?DI.undo:DI.redo,op=A.pop();if(!op)return;const pg=DI.day.pages[op.pg];
  if(op.a==='add'){if(redo)pg.push(op.s);else{const i=pg.lastIndexOf(op.s);if(i>=0)pg.splice(i,1)}}
  else{if(redo){for(const[,s]of op.items){const i=pg.indexOf(s);if(i>=0)pg.splice(i,1)}}else{for(const[i,s]of op.items)pg.splice(Math.min(i,pg.length),0,s)}}
  B.push(op);if(op.pg!==DI.page){DI.page=op.pg;dRedrawBg()}dRedrawInk();dTools();dSaveSoon()}
async function dOpen(k){DI.date=k;DI.page=0;DI.undo=[];DI.redo=[];let d=null;try{d=await diaGet(k)}catch(e){}
  if(!d&&G.token&&navigator.onLine){try{const s=await diaRead('diary/'+k+'/strokes.json'),en=await diaRead('diary/'+k+'/entry.json');if(s){const o=JSON.parse(s),E=en?JSON.parse(en):{};d=Object.assign(diaEmpty(k),{pages:o.pages||[[]],styles:o.styles||[],taps:E.taps||{},text:E.text||'',ans:E.ans||{},up:E.at||null,upN:(o.pages||[]).length})}}catch(e){}}
  DI.day=d||diaEmpty(k);if(!DI.day.pages.length)DI.day.pages=[[]];dFit();dTools();dStatus();dSide()}
function dTools(){const T2=$('#d-tools');if(!T2||!DI.day)return;const d=DI.day;
  T2.innerHTML=`<button class="dt${DI.tool==='pen'?' on':''}" data-dtool="pen" aria-label="Pen">✎</button><button class="dt${DI.tool==='erase'?' on':''}" data-dtool="erase" aria-label="Eraser">⌫</button><i class="dsep"></i>`+
    DCOL.map((c,i)=>`<button class="dc${DI.col===i&&DI.tool==='pen'?' on':''}" data-dcol="${i}" style="--c:${c}" aria-label="Colour ${i+1}"></button>`).join('')+'<i class="dsep"></i>'+
    DWID.map((w,i)=>`<button class="dwd${DI.wid===i?' on':''}" data-dwid="${i}" aria-label="Width ${i+1}"><b style="--w:${(w*1.6).toFixed(1)}px"></b></button>`).join('')+'<i class="dsep"></i>'+
    `<button class="dt" data-dundo ${DI.undo.length?'':'disabled'} aria-label="Undo">↶</button><button class="dt" data-dredo ${DI.redo.length?'':'disabled'} aria-label="Redo">↷</button>`;
  const pg=$('#d-pg');if(pg)pg.innerHTML=`<button data-dpg="-1" ${DI.page>0?'':'disabled'} aria-label="Previous page">‹</button><span>Page ${DI.page+1} of ${d.pages.length}</span><button data-dpg="1" ${DI.page<d.pages.length-1?'':'disabled'} aria-label="Next page">›</button><button data-dadd>+ Page</button>${dLate()&&DI.date===dToday()?'<span class="dlate">Tonight’s forecast already ran at 2:45 AM. Pages you send now are read tomorrow night.</span>':''}<label class="dsty"><span>Page</span><select id="d-style">${DSTY.map(([k,l])=>`<option value="${k}" ${dStyle(DI.page)===k?'selected':''}>${l}</option>`).join('')}</select></label>`+(d.pages.length>1&&!d.pages[DI.page].length?'<button data-ddelpg>Remove empty page</button>':'');
  const tp=$('#d-taps');if(tp){const T3=d.taps||{},row=(k,lab)=>`<span class="dtap"><small>${lab}</small>${[1,2,3,4,5].map(n=>`<button data-dtap="${k}|${n}" class="${T3[k]===n?'on':''}">${n}</button>`).join('')}</span>`;
    tp.innerHTML=row('en','Energy')+row('mo','Mood')+`<label class="dtap"><small>Slept at (last night)</small><input type="time" id="d-bed" value="${esc(T3.bed||'')}"></label>`}
  const dy=$('#d-day');if(dy){const t=dToday(),y=add(t,-1);dy.innerHTML=[[t,'Today'],[y,'Yesterday']].map(([k,l])=>`<button data-dday="${k}" class="${DI.date===k?'on':''}">${l}<small>${esc(fmtDM(k))}</small></button>`).join('')}
  const tx=$('#d-text');if(tx&&document.activeElement!==tx)tx.value=d.text||''}
/* the side card: today's forecast and quests (written last night), Claude's questions, and what it read from last night's pages */
async function dSide(){const el=$('#d-side');if(!el)return;const t=todayKey(),E=(S.eq||{})[t]||null,F=E&&E.forecast,Q=(E&&E.quests)||[],A=dAsks(),d=DI.day;
  let h='<button class="dt dsx" id="d-sidex" aria-label="Close">✕</button><h3>Today</h3>';
  if(F){h+=`<div class="dfc">${F.state?`<span class="dms m-${esc(F.state)}">${esc(({rising:'Rising',steady:'Steady',slipping:'Slipping',spiral:'Spiral'})[F.state]||F.state)}${F.m!=null?' · '+Math.round(F.m):''}</span>`:''}${F.holds?`<p><small>What today holds</small>${esc(F.holds)}</p>`:''}${F.move?`<p><small>The move that keeps you going</small>${esc(F.move)}</p>`:''}${F.risk?`<p><small>Watch out for</small>${esc(F.risk)}</p>`:''}</div>`}
  else h+='<p class="dmu">Claude writes today’s forecast at 2:45 AM from last night’s pages.</p>';
  if(Q.length)h+=`<h3>Emergency quests</h3><ul class="deq">${Q.map(q=>`<li><b>${esc(eqTime(q.drop))}</b><span>${esc(q.t)}</span></li>`).join('')}</ul><p class="dmu">They drop on your phone in Base+.</p>`;
  if(A.length)h+=`<h3>Claude asks about last night</h3>`+A.map((a,i)=>`<label class="dask"><span>${esc(a)}</span><textarea data-dans="${i}" rows="2" placeholder="Your answer">${esc((d&&d.ans||{})[i]||'')}</textarea></label>`).join('');
  h+=`<h3>What Claude read</h3><div id="d-read" class="dmu">Loading…</div>`;
  h+=`<h3>Never forget</h3><p class="dmu">One thing per line. Claude keeps these in its memory of you every night and never drops them.</p><textarea id="d-pins" rows="4" placeholder="e.g. my lab partner's name">${esc((DI.mem||{}).pins||'')}</textarea><button class="btn ghost" id="d-pinsave">Save</button>`;
  h+=`<h3>What Claude remembers</h3><p class="dmu">Its running notes on your life, rebuilt from your pages. Fix anything that’s wrong; it reads your version tomorrow night.</p><textarea id="d-ctx" rows="10" placeholder="Nothing yet. It starts after your first night.">${esc((DI.mem||{}).ctx||'')}</textarea><button class="btn ghost" id="d-ctxsave">Save fixes</button>`;
  h+=`<h3>What Claude has learned about you</h3><p class="dmu">How you approach people, what works, what to fix next and how you improve, each with the days that showed it. Correct anything that’s wrong.</p><textarea id="d-und" rows="10" placeholder="Nothing yet. It grows as you write.">${esc((DI.mem||{}).und||'')}</textarea><button class="btn ghost" id="d-undsave">Save fixes</button>`;
  el.innerHTML=h;
  if(!DI.mem&&G.token&&navigator.onLine){DI.mem={};try{const[pn,cx,un]=await Promise.all([diaRead('diary/pins.md'),diaRead('diary/context.md'),diaRead('diary/understanding.md')]);DI.mem={pins:pn||'',ctx:cx||'',und:un||''};const a=$('#d-pins'),b=$('#d-ctx'),c2=$('#d-und');if(a&&!a.value)a.value=DI.mem.pins;if(b&&!b.value)b.value=DI.mem.ctx;if(c2&&!c2.value)c2.value=DI.mem.und}catch(e){DI.mem=null}}
  const rk=add(t,-1);if(DI.readFor!==rk){DI.readFor=rk;DI.read=null;try{if(G.token&&navigator.onLine){const r=await diaRead('diary/'+rk+'/read.md'),f=await diaRead('diary/'+rk+'/fix.md');DI.read={r,f}}}catch(e){DI.read={err:1}}}
  const rd=$('#d-read');if(!rd)return;const R=DI.read||{};
  if(!R.r)rd.innerHTML=R.err?'Couldn’t load it. Check your connection.':'Nothing yet. After you send a night’s pages, Claude writes here what it read, so you can fix a misread word.';
  else rd.outerHTML=`<div id="d-read"><textarea id="d-fix" rows="7">${esc(R.f||R.r)}</textarea><button class="btn ghost" id="d-fixsave">Save fixes</button><small class="dmu">From ${esc(fmtDM(rk))}. Fix any word Claude got wrong; tonight’s run reads your fixes first.</small></div>`}
async function dExport(pi){const c=document.createElement('canvas');c.width=DW;c.height=DH;const x=c.getContext('2d');dTemplate(x,pi);dTemplateHeads(x,pi);for(const s of DI.day.pages[pi])dDrawStroke(x,s);
  const b=await new Promise(r=>c.toBlob(r,'image/webp',0.82));const buf=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<buf.length;i+=0x8000)s+=String.fromCharCode.apply(null,buf.subarray(i,i+0x8000));return btoa(s)}
/* follow-up questions about the night before (eq/<diary date>.json `ask`, up to 3), asked right after Done for today */
function dAsks(){const E=(S.eq||{})[DI.date];return ((E&&E.ask)||[]).slice(0,3)}
function dEntryText(d,n,at){const keep=d.pages.map((p,i)=>p.length?i:-1).filter(i=>i>=0),qp={};keep.forEach((pi,j)=>{const q=(d.qp||{})[pi];if(q)qp[j+1]=q});
  return JSON.stringify({date:d.date,pages:n,taps:d.taps||{},text:d.text||'',asked:dAsks(),ans:d.ans||{},askSkip:d.askSkip||{},qpages:qp,at},null,1)+'\n'}
function dAskNext(){const d=DI.day,A=dAsks(),qd=new Set(Object.values(d.qp||{}).map(q=>q.i));for(let i=0;i<A.length;i++){if(String((d.ans||{})[i]||'').trim()||qd.has(i)||(d.askSkip||{})[i])continue;return i}return -1}
function dAskShow(){let o=$('#d-askbox');const i=dAskNext(),A=dAsks();if(i<0){if(o)o.remove();return}
  if(!o){o=document.createElement('div');o.id='d-askbox';document.body.appendChild(o)}
  o.innerHTML=`<div class="dab"><small>Claude asks about last night · ${i+1} of ${A.length}</small><p>${esc(A[i])}</p><textarea id="d-askin" rows="3" placeholder="Type your answer"></textarea>
    <div class="row"><button class="btn" data-dask="save|${i}">Save answer</button><button class="btn ghost" data-dask="pen|${i}">Answer with the pen</button><button class="btn ghost" data-dask="skip|${i}">Skip</button></div></div>`;
  setTimeout(()=>{const t=$('#d-askin');if(t)t.focus()},60)}
async function dSendEntry(){const d=DI.day;if(!G.token||!d.up)return;try{const at=new Date().toISOString();await diaCommit([{path:'diary/'+d.date+'/entry.json',text:dEntryText(d,d.upN||0,at)}],'Base+ diary: answers '+d.date);d.up=at;d.edit=at;await diaPut(d.date,d);DI.status='Sent'}catch(e){DI.status='Couldn’t send the answers. They’re saved here; tap Done for today again.'}dStatus()}
async function dSend(){const d=DI.day;if(!d||DI.busy)return;if(!G.token){await ask({title:'Not connected',text:'Connect this tablet to your data repo first (it saved here meanwhile).',no:null});return}
  const pages=d.pages.filter(p=>p.length);if(!pages.length&&!(d.text||'').trim()){await ask({title:'Nothing to send yet',text:'Write something first.',no:null});return}
  DI.busy=true;dStatus();try{const files=[],base='diary/'+d.date+'/';let n=0;
    for(let i=0;i<d.pages.length;i++){if(!d.pages[i].length)continue;n++;files.push({path:base+'p'+n+'.webp',b64:await dExport(i)})}
    for(let j=n+1;j<=(d.upN||0);j++)files.push({path:base+'p'+j+'.webp',del:true});
    const keep=d.pages.map((p,i)=>p.length?i:-1).filter(i=>i>=0);files.push({path:base+'strokes.json',text:JSON.stringify({v:1,w:DW,h:DH,pages:keep.map(i=>d.pages[i]),styles:keep.map(i=>dStyle(i))})+'\n'});
    const at=new Date().toISOString();files.push({path:base+'entry.json',text:dEntryText(d,n,at)});
    await diaCommit(files,'Base+ diary: '+d.date);d.up=at;d.edit=at;d.upN=n;await diaPut(d.date,d);DI.status='Sent';setTimeout(dAskShow,300)}
  catch(e){DI.status=e.status===401||e.status===403?'Token rejected. Reconnect in Sync.':'Couldn’t send. It’s saved here; try again.'}
  finally{DI.busy=false;dStatus()}}
function dRender(){const V=$('#v-diary');document.body.classList.add('dmode');for(const v of ['today','mind','shadow','progress','quests','sunday']){const s=$('#v-'+v);if(s)s.hidden=true}V.hidden=false;
  if(!DI.built){DI.built=true;V.innerHTML=`<div class="dia"><header class="dhd"><b class="dlogo">Diary</b><div class="dday" id="d-day"></div><div class="dtools" id="d-tools"></div><div class="dright"><span id="d-st"></span><button class="dt dtx" id="d-fit" aria-label="Page size">${DI.fit==='page'?'Fit width':'Whole page'}</button><button class="dt dtx" id="d-today" aria-expanded="false">Today</button><button class="btn" id="d-send">Done for today</button><button class="dt" id="d-menu" aria-label="Diary menu">⋯</button></div></header>
    <div class="dtaps" id="d-taps"></div><div class="dmain"><div class="dpwrap"><div class="dpaper" id="d-paper"><canvas id="d-ink"></canvas><canvas id="d-live"></canvas></div><div class="dpg" id="d-pg"></div>
    <details class="dtype"><summary>Type instead</summary><textarea id="d-text" rows="5" placeholder="Typed notes go with tonight’s pages"></textarea></details></div><aside class="dside" id="d-side"></aside></div></div>`;
    dBind();dOpen(dToday())}
  else{if(DI.day&&DI.date!==dToday()&&DI.date!==add(dToday(),-1))dOpen(dToday());else{dTools();dStatus();if(document.activeElement&&!document.activeElement.closest('#d-side'))dSide()}}}
document.addEventListener('click',async e=>{if(!document.body.classList.contains('dmode'))return;const g=x=>e.target.closest(x);let b;
  if((b=g('[data-dtool]'))){DI.tool=b.dataset.dtool;dTools();return}
  if((b=g('[data-dcol]'))){DI.col=+b.dataset.dcol;DI.tool='pen';dTools();return}
  if((b=g('[data-dwid]'))){DI.wid=+b.dataset.dwid;DI.tool='pen';dTools();return}
  if(g('[data-dundo]')){dUndo(false);return}if(g('[data-dredo]')){dUndo(true);return}
  if((b=g('[data-dpg]'))){DI.page=Math.max(0,Math.min(DI.day.pages.length-1,DI.page+(+b.dataset.dpg)));dRedrawBg();dRedrawInk();dTools();return}
  if(g('[data-dadd]')){DI.day.pages.push([]);DI.day.styles=DI.day.styles||[];DI.day.styles[DI.day.pages.length-1]=dStyDef();DI.page=DI.day.pages.length-1;dRedrawBg();dRedrawInk();dTools();dSaveSoon();return}
  if(g('[data-ddelpg]')){if(!dPage().length&&DI.day.pages.length>1){DI.day.pages.splice(DI.page,1);if(DI.day.styles)DI.day.styles.splice(DI.page,1);if(DI.day.qp){const nq={};for(const k in DI.day.qp){const n=+k;if(n<DI.page)nq[n]=DI.day.qp[k];else if(n>DI.page)nq[n-1]=DI.day.qp[k]}DI.day.qp=nq}DI.page=Math.max(0,DI.page-1);DI.undo=[];DI.redo=[];dRedrawBg();dRedrawInk();dTools();dSaveSoon()}return}
  if((b=g('[data-dtap]'))){const[k,n]=b.dataset.dtap.split('|');DI.day.taps=DI.day.taps||{};DI.day.taps[k]=DI.day.taps[k]===+n?undefined:+n;dTools();dSaveSoon();return}
  if((b=g('[data-dday]'))){if(b.dataset.dday!==DI.date){clearTimeout(DI.saveT);try{if(DI.day)await diaPut(DI.day.date,DI.day)}catch(x){}dOpen(b.dataset.dday)}return}
  if(g('#d-send')){dSend();return}
  if((b=g('[data-dask]'))){const[act,i0]=b.dataset.dask.split('|'),i=+i0,d=DI.day,A=dAsks();
    if(act==='save'){const v=(($('#d-askin')||{}).value||'').trim();if(!v){$('#d-askin').focus();return}d.ans=d.ans||{};d.ans[i]=v;dSaveSoon();dAskShow();if(dAskNext()<0)dSendEntry();return}
    if(act==='skip'){d.askSkip=d.askSkip||{};d.askSkip[i]=1;dSaveSoon();dAskShow();if(dAskNext()<0)dSendEntry();return}
    if(act==='pen'){d.pages.push([]);d.styles=d.styles||[];d.styles[d.pages.length-1]='ruled';d.qp=d.qp||{};d.qp[d.pages.length-1]={i,q:A[i]};DI.page=d.pages.length-1;const o=$('#d-askbox');if(o)o.remove();
      dRedrawInk();dTools();dSaveSoon();DI.status='Write your answer, then tap Done for today';dStatus();return}}
  if((b=g('#d-fit'))){DI.fit=DI.fit==='page'?'width':'page';try{localStorage.setItem('baseplus-diary-fit',DI.fit)}catch(x){}b.textContent=DI.fit==='page'?'Fit width':'Whole page';dFit();return}
  if((b=g('#d-today'))||g('#d-sidex')){DI.side=!DI.side;const sd=$('#d-side');if(sd)sd.classList.toggle('open',DI.side);const tb=$('#d-today');if(tb)tb.setAttribute('aria-expanded',DI.side);if(DI.side)dSide();return}
  if(g('#d-menu')){const ok=await ask({title:'Diary',text:'This tablet shows only the Diary. Unpair it to use full Base+ here again (needs your PIN).',yes:'Unpair this tablet',no:'Close'});if(ok)diaUnpair();return}
  if((b=g('#d-pinsave'))||(b=g('#d-ctxsave'))||(b=g('#d-undsave'))){const pin=b.id==='d-pinsave',K={'d-pinsave':['#d-pins','diary/pins.md','pins','Base+ diary: pins'],'d-ctxsave':['#d-ctx','diary/context.md','ctx','Base+ diary: his fixes to the notes'],'d-undsave':['#d-und','diary/understanding.md','und','Base+ diary: his fixes to what Claude learned']}[b.id],v=(($(K[0])||{}).value||'').trim();b.disabled=true;b.textContent='Saving…';
    try{await diaCommit([{path:K[1],text:v+'\n'}],K[3]);DI.mem=Object.assign({},DI.mem,{[K[2]]:v});b.textContent='Saved';setTimeout(()=>{b.disabled=false;b.textContent=pin?'Save':'Save fixes'},1500)}catch(x){b.textContent='Couldn’t save. Try again';b.disabled=false}return}
  if(g('#d-fixsave')){const v=($('#d-fix')||{}).value||'',k=DI.readFor;if(!k)return;b=g('#d-fixsave');b.disabled=true;b.textContent='Saving…';
    try{await diaCommit([{path:'diary/'+k+'/fix.md',text:v.trim()+'\n'}],'Base+ diary fixes: '+k);DI.read=Object.assign({},DI.read,{f:v});b.textContent='Saved'}catch(x){b.textContent='Couldn’t save. Try again';b.disabled=false}return}});
document.addEventListener('input',e=>{if(!document.body.classList.contains('dmode')||!DI.day)return;const el=e.target;
  if(el.id==='d-style'){DI.day.styles=DI.day.styles||[];DI.day.styles[DI.page]=el.value;try{localStorage.setItem('baseplus-diary-style',el.value)}catch(x){}dRedrawInk();dSaveSoon();return}
  if(el.id==='d-pins'||el.id==='d-ctx'||el.id==='d-und'){DI.mem=Object.assign({},DI.mem,{[{'d-pins':'pins','d-ctx':'ctx','d-und':'und'}[el.id]]:el.value});return}
  if(el.id==='d-fix'){DI.read=Object.assign({},DI.read,{f:el.value});return}
  if(el.id==='d-text'){DI.day.text=el.value;dSaveSoon()}else if(el.id==='d-bed'){DI.day.taps=DI.day.taps||{};DI.day.taps.bed=el.value;dSaveSoon()}
  else if(el.dataset&&el.dataset.dans!=null){DI.day.ans=DI.day.ans||{};DI.day.ans[el.dataset.dans]=el.value;dSaveSoon()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&DI.day){clearTimeout(DI.saveT);diaPut(DI.day.date,DI.day).catch(()=>{})}});

/* ---------- emergency quests on the phone (Main's Next queue) ---------- */
function eqDay(k){return (S.eq||{})[k]||null}
function eqTime(hm){if(!hm)return '';const[h,m]=String(hm).split(':').map(Number);if(isNaN(h))return String(hm);const ap=h<12?'AM':'PM',h12=h%12||12;return h12+(m?':'+String(m).padStart(2,'0'):'')+' '+ap}
function eqMin(hm){const[h,m]=String(hm||'').split(':').map(Number);return isNaN(h)?null:h*60+(m||0)}
function eqNowMin(){const d=new Date();return d.getHours()*60+d.getMinutes()}
function eqSlot(hm){const m=eqMin(hm);if(m==null)return 'day';return m<9*60?'morning':m<11*60?'breakfast':m<17*60?'day':m<21*60?'evening':'night'}
function eqPass(r){return !!r&&r.st==='done'&&(r.hit||[]).filter(Boolean).length>=2}
function eqXP(L){let x=0;for(const r of Object.values((L&&L.eq)||{}))if(eqPass(r))x+=Math.max(1,Math.min(4,Math.round(+r.xp||2)));return x}
function eqSocToday(k){const E=eqDay(k);return !!(E&&(E.quests||[]).some(q=>q.soc))}
/* queue items: waiting before the drop, at the front of the queue inside its window, missed (no penalty) after it */
function eqItems(t,L){const E=eqDay(t);if(!E||!Array.isArray(E.quests))return[];const now=eqNowMin(),lg=(L&&L.eq)||{},out=[];
  for(const q of E.quests){if(!q||!q.id)continue;const r=lg[q.id]||{},a=eqMin(q.drop),u=eqMin(q.until),done=r.st==='done'||r.st==='skip',live=!done&&(a==null||now>=a)&&(u==null||now<u),before=!done&&a!=null&&now<a,missed=!done&&u!=null&&now>=u;
    out.push({id:'e-'+q.id,kind:'eq',track:'eq',q,slot:live?'morning':eqSlot(q.drop),pr:live?-1:1,min:+q.min||10,title:q.t||'Emergency quest',sub:'',slotLab:live?'Now · until '+eqTime(q.until):before?'Drops '+eqTime(q.drop):'',done:r.st==='done',skip:r.st==='skip'||missed,missed,wait:before,waitTxt:before?'drops at '+eqTime(q.drop):'',live})}
  return out}
function eqBody(x,L){const q=x.q,r=((L.eq||{})[q.id])||{},hit=r.hit||[],ticks=(q.done||q.ticks||[]).slice(0,3),ed=editable(todayKey());
  let h=`<div class="eqb">${q.until?`<p class="eqw">Window until ${esc(eqTime(q.until))}</p>`:''}`;
  if(q.where)h+=`<p><small>Where</small>${esc(q.where)}</p>`;if(q.who)h+=`<p><small>Who</small>${esc(q.who)}</p>`;
  const say=Array.isArray(q.say)?q.say:q.say?[q.say]:[];if(say.length)h+=`<div class="eqs"><small>What to say</small><ol>${say.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></div>`;
  if(q.exit)h+=`<p><small>Easy exit</small>${esc(q.exit)}</p>`;
  if(ticks.length)h+=`<div class="eqt"><small>Done when (2 of ${ticks.length})</small>${ticks.map((t,i)=>`<label><input type="checkbox" data-eqhit="${esc(q.id)}|${i}" ${hit[i]?'checked':''} ${ed?'':'disabled'}><span>${esc(t)}</span></label>`).join('')}</div>`;
  if(q.why)h+=`<p class="eqy"><small>Why</small>${esc(q.why)}</p>`;
  h+=`<input type="text" class="eqn" data-eqnote="${esc(q.id)}" value="${esc(r.n||'')}" placeholder="One line on what happened" ${ed?'':'disabled'}></div>`;return h}
function eqAct(x){const q=x.q,xp=Math.max(1,Math.min(4,Math.round(+q.xp||2))),ed=editable(todayKey());return `<button class="qnb" data-eqdone="${esc(q.id)}|${xp}" ${ed?'':'disabled'}>Done · ${xp} XP</button><button class="qnb ghost" data-eqskip="${esc(q.id)}" ${ed?'':'disabled'}>Skip</button>`}
function eqSet(id,fn){setLog(todayKey(),L=>{L.eq=L.eq||{};const r=L.eq[id]=L.eq[id]||{};fn(r)})}
$('#v-today').addEventListener('click',e=>{const d=e.target.closest('[data-eqdone]');if(d&&!d.disabled){const[id,xp]=d.dataset.eqdone.split('|');eqSet(id,r=>{r.st='done';r.xp=+xp;r.at=new Date().toISOString()});try{SFX.play('base')}catch(x){}return}
  const s=e.target.closest('[data-eqskip]');if(s&&!s.disabled){eqSet(s.dataset.eqskip,r=>{r.st='skip';r.at=new Date().toISOString()});return}});
$('#v-today').addEventListener('change',e=>{const c=e.target.closest('[data-eqhit]');if(!c)return;const[id,i]=c.dataset.eqhit.split('|');setLog(todayKey(),L=>{L.eq=L.eq||{};const r=L.eq[id]=L.eq[id]||{};r.hit=r.hit||[0,0,0];r.hit[+i]=c.checked?1:0;if(!r.st)r.st='open'},false)});
$('#v-today').addEventListener('input',e=>{const n=e.target.closest('[data-eqnote]');if(!n)return;const id=n.dataset.eqnote;later('eqn'+id,()=>setLog(todayKey(),L=>{L.eq=L.eq||{};const r=L.eq[id]=L.eq[id]||{};r.n=n.value.trim();if(!r.st)r.st='open'},false))});
window.eqDebug=()=>{const t=todayKey();return eqItems(t,logOf(t)).map(x=>[x.id,x.slot,x.live?'LIVE':x.wait?'WAIT':x.missed?'MISSED':x.done?'DONE':'-',x.title])};
