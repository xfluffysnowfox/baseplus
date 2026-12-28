// The Mask (White Room, Chapter 1). node src/tests/test_v69.js <app folder> <data folder> [folder for screenshots]
// GitHub is played from the data folder; nothing is sent anywhere. Pages run side by side.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),crypto=require('crypto'),http=require('http');
const [,,APP,DATA,SHOT]=process.argv,bad=[];let n=0;const ok=(c,m)=>{n++;if(!c)bad.push(m)};
const files={};(function w(d){for(const f of fs.readdirSync(d)){if(f==='.git')continue;const p=path.join(d,f);fs.statSync(p).isDirectory()?w(p):files[path.relative(DATA,p)]=fs.readFileSync(p)}})(DATA);
const sha=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const plan=JSON.parse(files['mind/ch1/plan.json']),X=Object.fromEntries(plan.tricks.map(t=>[t.id,t]));
/* fell: tricks mastered, -1 for the real file, null for a file without c1. seen: what the app has already celebrated */
function data(fell,seen){const F=Object.assign({},files),P=JSON.parse(F['mind/psych.json']),st=JSON.parse(F['panels/state.json']);delete st.c1;
  if(fell==null)delete P.c1;
  else if(fell>=0){P.c1.tricks.forEach((t,i)=>{const p=i<fell?100:!fell?0:i===fell?45:i===fell+1?10:0;if(!p)return;Object.assign(t,{p,know:true,spot:p===100,open:true,sign:X[t.id].sign,look:X[t.id].look,counter:X[t.id].counter,also:X[t.id].also,hold:[p>=35,p>=35],keep:[p===100,p===100],use:p===100?3:1,used:p===100});if(p===45)t.lost=true});
    if(fell){P.c1.start=[13,24,9,24];P.c1.now=fell===12?[22,24,3,24]:[17,22,7,22];P.c1.obs.forEach((o,i)=>o.n=fell===12?3:Math.max(0,3-Math.floor(i/2)))}
    st.c1=Object.fromEntries(P.c1.tricks.map((t,i)=>[t.id,seen==='last'&&i===fell-1?[1,0]:[+t.spot,+(t.p>=100)]]))}
  F['mind/psych.json']=Buffer.from(JSON.stringify(P));F['panels/state.json']=Buffer.from(JSON.stringify(st));return F}
const srv=http.createServer((q,r)=>{let p=path.join(APP,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';fs.readFile(p,(e,b)=>{r.writeHead(e?404:200,{'content-type':p.endsWith('.html')?'text/html':p.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(b)})}).listen(0);
const cfg=JSON.parse(process.env.LS||'{}');
async function open(b,name,F,w,h,motion,day){const BY={};for(const k in F)BY[sha(F[k])]=F[k];
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,timezoneId:'Asia/Kolkata',serviceWorkers:'block',reducedMotion:motion?'no-preference':'reduce',permissions:['clipboard-read','clipboard-write']});
  await c.route(/^https?:\/\/(?!127)/,r=>{const u=r.request().url(),hd={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},m=u.match(/api\.github\.com\/repos\/[^/]+\/[^/]+(.*)$/);if(!m)return r.abort();const q=m[1],j=o=>r.fulfill({status:200,contentType:'application/json',headers:hd,body:JSON.stringify(o)});
    if(r.request().method()!=='GET')return r.request().method()==='OPTIONS'?r.fulfill({status:204,headers:hd}):r.abort();
    if(q.startsWith('/git/ref/'))return j({object:{sha:'c0'}});if(q.startsWith('/git/commits/'))return j({tree:{sha:'t0'}});
    if(q.startsWith('/git/trees/'))return j({truncated:false,tree:Object.keys(F).map(p=>({path:p,type:'blob',sha:sha(F[p])}))});
    if(q.startsWith('/git/blobs/')){const x=BY[q.split('/').pop()];return (r.request().headers().accept||'').includes('raw')?r.fulfill({status:200,headers:hd,body:x}):j({content:x.toString('base64'),encoding:'base64'})}
    return j({full_name:'x/y'})});
  const p=await c.newPage();if(day)await p.addLocatorHandler(p.locator('#d17ov .cl'),async l=>{await l.click()}).catch(()=>{});p.on('pageerror',e=>bad.push(name+': page error '+e.message));
  await p.clock.install({time:new Date((day||'2026-12-30')+'T19:30:00+05:30')});await p.clock.resume();
  await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},cfg);
  await p.goto(`http://127.0.0.1:${srv.address().port}/${day?'#today':'#mind/room'}`);await p.waitForSelector(day?'#v-today .d17r':'#mwr .x-lead',{timeout:30000});if(day){await p.waitForSelector('#d17ov',{timeout:6000}).catch(()=>{});await p.evaluate(()=>{const o=document.querySelector('#d17ov .cl')||document.querySelector('#d17ov');o&&o.click()});await p.waitForSelector('#d17ov',{state:'detached',timeout:6000}).catch(()=>{})}
  if(name!=='old'&&!day)await p.waitForFunction(()=>{const i=document.querySelector('#mwr .c1img');return i&&i.complete&&i.naturalWidth},null,{timeout:30000});
  await p.evaluate(()=>{const o=document.querySelector('#d17ov');o&&o.click()});return p}
const snap=async(p,f,full)=>SHOT&&p.screenshot({path:path.join(SHOT,f+'.png'),fullPage:!!full});
const go=(p,t)=>p.click(`#mwr [data-c1tab="${t}"]`);
const look=p=>p.evaluate(()=>{const q=s=>[...document.querySelectorAll('#mwr '+s)],vis=e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.width>0};
  const B=q('.c1now .x-btn'),R=B.map(e=>e.getBoundingClientRect()),d=document.querySelector('#dock').getBoundingClientRect();
  return{lift:parseFloat((q('.c1h .c1w')[0]||document.body).style.getPropertyValue('--to')),svg:q('.c1h svg').length,red:q('.c1f.lost').length,lead:(q('.c1n')[0]||{}).innerText,files:q('.c1f').length,shut:q('.c1f.shut').length,won:q('.c1f.won').length,obs:q('.c1ob').length,obsOn:q('.c1ob.on').length,stages:q('.c1g').length,btn:B.map(e=>e.innerText.trim()),btnVis:B.every(vis),
   first:R[0]?R[0].bottom<=d.top+1:null,hit:R.some((a,i)=>R.some((b,j)=>j>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)),over:document.documentElement.scrollWidth-innerWidth,low:q('button,summary').filter(e=>e.offsetParent&&e.offsetHeight<40).length,eye:q('.c1y b').map(e=>e.innerText),bad:q('.c1y.bad').length,pic:q('.c1pic img').length,cut:q('.c1f .t').filter(e=>e.getBoundingClientRect().bottom>e.closest('.c1f').getBoundingClientRect().bottom).length,text:document.querySelector('#mwr').innerText,all:document.querySelector('#mwr').textContent}});
(async()=>{const b=await chromium.launch();try{await Promise.all([
  ...[['p0',-1,393,852],['p5',5,393,852],['p12',12,393,852],['s5',5,360,740],['l5',5,1366,768]].map(async([nm,f,w,h])=>{const p=await open(b,nm,data(f),w,h),k=Math.max(0,f),signs=plan.tricks.map(t=>t.sign),V={};
    V.now=await look(p);await p.waitForTimeout(1200);await snap(p,nm+'-now');for(const t of ['tricks','map','eye']){await go(p,t);await p.waitForTimeout(150);V[t]=await look(p);await snap(p,nm+'-'+t)}
    const n=V.now,T=V.tricks,E=V.eye;
    ok(Math.abs(n.lift-(k===12?88:k===5?60.05:36))<.1&&!n.svg,nm+': the mask is lifted to '+n.lift);ok(n.lead.includes('of 12')&&n.lead.trim().startsWith(''+k),nm+': lead '+n.lead);ok(T.files===12&&T.stages===5&&!T.cut,nm+': tiles '+T.files+' '+T.stages+' '+T.cut);ok(E.obs===10,nm+': skills');ok(n.btnVis&&!n.hit&&n.btn.length===3,nm+': buttons '+JSON.stringify(n.btn)+n.btnVis+n.hit);
    ok(nm==='s5'||n.first,nm+': the main button is under the fold');
    for(const t in V){const v=V[t];ok(v.over<=0,nm+' '+t+': wider than the screen by '+v.over);ok(!v.low,nm+' '+t+': '+v.low+' small tap targets');ok(!/older family|NaN|undefined|null/.test(v.text),nm+' '+t+': wrong text');ok(![...signs,'Love-bombing','Gaslighting','Silent treatment'].some(s=>v.all.includes(s)),nm+' '+t+': a sign shows before a tap')}
    ok(E.pic===1,nm+': the old picture is gone');ok(T.red===(f===5?1:0),nm+': red');ok(T.won===k,nm+': white tiles '+T.won);ok(f!==5||(E.eye[0]==='77%'&&E.eye[1]==='32%'&&E.bad===1),nm+': eye '+E.eye);ok(f>=0||E.eye[0]==='–',nm+': eye before the test');ok(E.obsOn===(f===12?10:f===5?2:0),nm+': skills lit '+E.obsOn);
    ok(!(await p.$('#ax')),nm+': a scene for something already seen');
    /* one trick: open, step on, back */
    await go(p,'tricks');await p.click('#mwr .c1f[data-c1open="t01"]');ok(await p.evaluate(()=>{const n=document.querySelector('.c1nav').getBoundingClientRect(),h=document.querySelector('#c1-t01 h3').getBoundingClientRect();return n.top>=-1&&n.top<200&&h.top>n.bottom-1&&h.bottom<innerHeight}),nm+': the trick opens in view');await snap(p,nm+'-one');
    const over=await look(p);ok(over.over<=0&&!over.low,nm+': trick page '+over.over+' '+over.low);
    if(f<0){ok(T.shut===12,'p0: tricks should be sealed');ok((await p.textContent('#c1-t01')).includes('sealed'),'p0: sealed text')}
    else{await p.click('#mwr [data-c1show="t01|sign"]');const t=await p.textContent('#c1-t01');ok(t.includes(signs[0])&&!t.includes(plan.tricks[0].counter),nm+': only the tapped cover opens');await p.click('#mwr [data-c1show="t01|also"]');ok(await p.evaluate(()=>document.querySelectorAll('#c1-t01 .c1c li').length)===plan.tricks[0].also.length,nm+': smaller parts')}
    ok(await p.evaluate(()=>document.querySelectorAll('#c1-t01 .c1l li').length)===5,nm+': the five levels');
    await p.click('#mwr #c1-t01 [data-c1go]');ok(await p.evaluate(()=>{const o=document.querySelector('#c1-O10');return o.open&&o.textContent.includes('Train it')&&o.getBoundingClientRect().top<innerHeight}),nm+': the link opens the skill');await p.waitForTimeout(100);
    await p.goBack();await p.waitForSelector('#c1-t01');await p.goBack();await p.waitForFunction(()=>document.querySelectorAll('#mwr .c1f').length===12);ok((await p.evaluate(()=>location.hash))==='#mind/room',nm+': Back stays in the Room');
    for(const t of plan.tricks){if(t===plan.tricks[0])await p.click('#mwr .c1f[data-c1open="t01"]');else await p.click('#mwr .c1st .nx');ok((await p.textContent('#mwr .c1d1 h3'))===t.name,nm+': next goes to '+t.id)}
    await p.click('#mwr [data-c1all]');ok((await look(p)).files===12,nm+': all tricks');
    await go(p,'map');for(const t of plan.tricks){await p.click(`#mwr [data-c1sel="${t.id}"]`);const g=await p.evaluate(()=>({l:[...document.querySelectorAll('#mwr .c1mp .lit')].map(e=>e.dataset.c1sel).sort().join(),n:document.querySelectorAll('#mwr .c1mp path:not(.gl)').length,o:document.documentElement.scrollWidth-innerWidth}));ok(g.l===[...t.with].sort().join()&&g.n===t.with.length&&g.o<=0,nm+': map '+t.id+' '+JSON.stringify(g))}
    for(const o of plan.obs){await p.click(`#mwr [data-c1sel="${o.id}"]`);const n=await p.evaluate(()=>document.querySelectorAll('#mwr .c1mp path:not(.gl)').length);ok(n>0&&n===plan.tricks.filter(t=>t.with.includes(o.id)).length,nm+': map '+o.id)}
    await go(p,'now');ok(await p.evaluate(()=>!!document.querySelector('#x-lad')&&document.querySelectorAll('#mwr .x-row').length>=2),nm+': the week and the ladder are still here');
    if(f<0){await p.click('#mwr [data-c1copy]');ok(await p.evaluate(()=>navigator.clipboard.readText())==='rehearsal','copy');await p.click('#mwr .c1now [data-wr]');await p.waitForTimeout(400);ok(await p.evaluate(()=>{const e=document.querySelector('#mwr .x-row.done');return !!e&&e.querySelector('[data-wr]').getAttribute('aria-pressed')==='true'}),'a ticked session moves to the list');ok(await p.evaluate(()=>document.querySelectorAll('#mwr .c1now').length)===1,'the next session takes its place')}
    await p.context().close()}),
  /* Main: the block, one session a day, the next one named, ticking works */
  ...[['mon','2026-12-28',null,'48 messages','Wed 30 Dec'],['wed','2026-12-30','48 messages','Learn steering','Sat 2 Jan'],['sat','2027-01-02','48 messages','Learn steering','Tomorrow'],['sun','2027-01-03','48 messages','Learn steering','Tomorrow']].map(async([nm,d,has,next,when])=>{const p=await open(b,nm,data(-1),393,852,0,d);
    const m=()=>p.evaluate(()=>{const e=document.querySelector('#v-today .c1mn');return e&&{rows:[...e.querySelectorAll('.d17r')].map(x=>x.innerText),next:(e.querySelector('.c1mx')||{}).innerText||'',head:e.querySelector('.c1mh').innerText,other:[...document.querySelectorAll('#v-today .bon:not(.c1mn) .d17r')].filter(x=>/White Room/.test(x.innerText)).length,order:!!(document.querySelector('#v-today .must').compareDocumentPosition(e)&4),over:document.documentElement.scrollWidth-innerWidth,tile:[...document.querySelectorAll('.x-tile')].pop().innerText}});
    let v=await m();ok(v&&v.rows.length===(has?1:0)&&(!has||v.rows[0].includes(has))&&!v.other&&v.order&&v.over<=0,nm+': main '+JSON.stringify(v));ok(v&&v.next.includes(next)&&v.next.includes(when),nm+': next '+(v||{}).next);ok(v&&(has?/Session today/:/this week/).test(v.tile),nm+': tile '+(v||{}).tile);
    if(has){await p.click('#v-today .c1mn .tb');const t=await p.innerText('#v-today .c1mn .pn');ok(t.includes('Copy “rehearsal”')&&t.includes('new Claude chat'),nm+': card '+t);await snap(p,'main-'+nm,1);await p.click('#v-today .c1mn .mk');await p.waitForTimeout(600);v=await m();ok(v.rows.length===1&&/Done for today/.test(v.head)&&/Done for today/.test(v.tile),nm+': after the tick '+JSON.stringify(v));ok(v.next.includes('Learn steering'),nm+': next after the tick '+v.next);
      await p.evaluate(()=>{const b=document.querySelector('[data-qnall]');if(b.getAttribute('aria-expanded')!=='true')b.click()});ok(await p.evaluate(()=>!!document.querySelector('.c1hr')),nm+': the day by hours')}else await snap(p,'main-'+nm,1);
    await p.click('#v-today .c1mh');await p.waitForSelector('#mwr .c1nav');await p.context().close()}),
  (async()=>{const p=await open(b,'fall',data(5,'last'),393,852,1);await p.waitForSelector('#ax.c1x',{timeout:15000});const t=await p.textContent('#ax');ok(t.includes(plan.tricks[4].name)&&t.includes('5 of 12'),'scene: '+t);ok(await p.evaluate(()=>document.querySelectorAll('#ax .c1w.lift img').length)===2,'the mask lifts');
    for(const s of [300,500,600,700]){await p.waitForTimeout(s);if(await p.$('#ax'))await snap(p,'fall-'+s)}
    await p.waitForSelector('#ax',{state:'detached',timeout:9000});await p.waitForTimeout(400);await p.reload();await p.waitForSelector('#mwr .c1w');await p.waitForTimeout(3500);ok(!(await p.$('#ax')),'the scene plays twice');await p.context().close()})(),
  (async()=>{const p=await open(b,'old',data(null),393,852);ok(!(await p.$('#mwr .c1w'))&&!!(await p.$('#mwr .x-hero img')),'old Room without c1');await p.context().close()})()])}
 catch(e){bad.push(String(e.stack||e).slice(0,900))}
 await b.close();srv.close();console.log(bad.length?'FAILED\n'+bad.join('\n'):'ALL GOOD, '+n+' checks');process.exit(bad.length?1:0)})();
