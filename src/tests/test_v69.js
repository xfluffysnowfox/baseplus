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
async function open(b,name,F,w,h,motion){const BY={};for(const k in F)BY[sha(F[k])]=F[k];
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,timezoneId:'Asia/Kolkata',serviceWorkers:'block',reducedMotion:motion?'no-preference':'reduce',permissions:['clipboard-read','clipboard-write']});
  await c.route(/^https?:\/\/(?!127)/,r=>{const u=r.request().url(),hd={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},m=u.match(/api\.github\.com\/repos\/[^/]+\/[^/]+(.*)$/);if(!m)return r.abort();const q=m[1],j=o=>r.fulfill({status:200,contentType:'application/json',headers:hd,body:JSON.stringify(o)});
    if(r.request().method()!=='GET')return r.request().method()==='OPTIONS'?r.fulfill({status:204,headers:hd}):r.abort();
    if(q.startsWith('/git/ref/'))return j({object:{sha:'c0'}});if(q.startsWith('/git/commits/'))return j({tree:{sha:'t0'}});
    if(q.startsWith('/git/trees/'))return j({truncated:false,tree:Object.keys(F).map(p=>({path:p,type:'blob',sha:sha(F[p])}))});
    if(q.startsWith('/git/blobs/')){const x=BY[q.split('/').pop()];return (r.request().headers().accept||'').includes('raw')?r.fulfill({status:200,headers:hd,body:x}):j({content:x.toString('base64'),encoding:'base64'})}
    return j({full_name:'x/y'})});
  const p=await c.newPage();p.on('pageerror',e=>bad.push(name+': page error '+e.message));
  await p.clock.install({time:new Date('2026-12-30T19:30:00+05:30')});await p.clock.resume();
  await p.addInitScript(o=>{for(const k in o)localStorage.setItem(k,o[k])},cfg);
  await p.goto(`http://127.0.0.1:${srv.address().port}/#mind/room`);await p.waitForSelector('#mwr .x-lead',{timeout:30000});
  if(name!=='old')await p.waitForFunction(()=>{const i=document.querySelector('#mwr .c1img');return i&&i.complete&&i.naturalWidth},null,{timeout:30000});
  await p.evaluate(()=>{const o=document.querySelector('#d17ov');o&&o.click()});return p}
const snap=async(p,f,full)=>SHOT&&p.screenshot({path:path.join(SHOT,f+'.png'),fullPage:!!full});
const look=p=>p.evaluate(()=>{const q=s=>[...document.querySelectorAll('#mwr '+s)],vis=e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.width>0};
  const B=q('.c1now .x-btn'),R=B.map(e=>e.getBoundingClientRect());
  return{lift:parseFloat((q('.c1h .c1w')[0]||document.body).style.getPropertyValue('--to')),svg:q('.c1h svg').length,red:q('.c1f .c1b.r').length,lead:(q('.c1n')[0]||{}).innerText,files:q('.c1f').length,shut:q('.c1f.shut').length,obs:q('.c1ob').length,obsOn:q('.c1ob.on').length,stages:q('.c1g').length,btn:B.map(e=>e.innerText.trim()),btnVis:B.every(vis),
   hit:R.some((a,i)=>R.some((b,j)=>j>i&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)),over:document.documentElement.scrollWidth-innerWidth,low:q('button,summary').filter(e=>e.offsetParent&&e.offsetHeight<40).length,eye:q('.c1y b').map(e=>e.innerText),bad:q('.c1y.bad').length,pic:q('.c1pic img').length,text:document.querySelector('#mwr').innerText}});
(async()=>{const b=await chromium.launch();try{await Promise.all([
  ...[['p0',-1,393,852],['p5',5,393,852],['p12',12,393,852],['s5',5,360,740],['l5',5,1366,768]].map(async([nm,f,w,h])=>{const p=await open(b,nm,data(f),w,h),v=await look(p),k=Math.max(0,f);await p.waitForTimeout(1500);await snap(p,nm);
    ok(Math.abs(v.lift-(k===12?88:k===5?60.05:36))<.1&&!v.svg,nm+': the mask is lifted to '+v.lift);ok(v.lead.includes('of 12')&&v.lead.trim().startsWith(''+k),nm+': lead '+v.lead);ok(v.files===12&&v.obs===10,nm+': files');ok(v.btnVis&&!v.hit&&v.btn.length===3,nm+': buttons '+JSON.stringify(v.btn)+v.btnVis+v.hit);
    ok(v.over<=0,nm+': wider than the screen by '+v.over);ok(!v.low,nm+': '+v.low+' small tap targets');ok(v.pic===1,nm+': the old picture is gone');ok(!/older family|NaN|undefined|null/.test(v.text),nm+': wrong text');
    ok(v.red===(f===5?1:0),nm+': red bars');ok(f!==5||(v.eye[0]==='77%'&&v.eye[1]==='32%'&&v.bad===1),nm+': eye '+v.eye);ok(f>=0||v.eye[0]==='–',nm+': eye before the test');ok(v.obsOn===(f===12?10:f===5?2:0),nm+': skills lit '+v.obsOn);
    ok(!(await p.$('#ax')),nm+': a scene for something already seen');
    ok(v.stages===5,nm+': stages '+v.stages);const signs=plan.tricks.map(t=>t.sign);ok(!(await p.evaluate(L=>L.some(s=>document.querySelector('#mwr').textContent.includes(s)),[...signs,'Love-bombing','Gaslighting','Silent treatment'])),nm+': a sign shows before a tap');
    if(f<0){ok(v.shut===12,'p0: tricks should be sealed');await p.click('#mwr #c1-t01 summary');ok((await p.textContent('#mwr .c1f[open]')).includes('sealed'),'p0: sealed text');await p.click('#mwr [data-c1copy]');ok(await p.evaluate(()=>navigator.clipboard.readText())==='rehearsal','copy');
      await p.click('#mwr .c1now [data-wr]');await p.waitForTimeout(400);ok(await p.evaluate(()=>{const e=document.querySelector('#mwr .x-row.done');return !!e&&e.querySelector('[data-wr]').getAttribute('aria-pressed')==='true'}),'a ticked session moves to the list');ok(await p.evaluate(()=>document.querySelectorAll('#mwr .c1now').length)===1,'the next session takes its place')}
    else{await p.click('#mwr #c1-t01 summary');await p.click('#mwr [data-c1show="t01|sign"]');const t=await p.textContent('#mwr #c1-t01');ok(t.includes(signs[0])&&!t.includes(plan.tricks[0].counter),nm+': only the tapped cover opens');ok(await p.evaluate(()=>document.querySelector('#c1-t01').open),nm+': the file stays open')}
    if(f>=0){await p.click('#mwr [data-c1show="t01|also"]');ok(await p.evaluate(()=>document.querySelectorAll('#c1-t01 .c1c li').length)===plan.tricks[0].also.length,nm+': smaller parts')}
    for(const t of plan.tricks){await p.click(`#mwr [data-c1sel="${t.id}"]`);const g=await p.evaluate(()=>({l:[...document.querySelectorAll('#mwr .c1mp .lit')].map(e=>e.dataset.c1sel).sort().join(),n:document.querySelectorAll('#mwr .c1mp path:not(.gl)').length,o:document.documentElement.scrollWidth-innerWidth}));ok(g.l===[...t.with].sort().join()&&g.n===t.with.length&&g.o<=0,nm+': map '+t.id+' '+JSON.stringify(g))}
    for(const o of plan.obs){await p.click(`#mwr [data-c1sel="${o.id}"]`);const n=await p.evaluate(()=>document.querySelectorAll('#mwr .c1mp path:not(.gl)').length);ok(n>0&&n===plan.tricks.filter(t=>t.with.includes(o.id)).length,nm+': map '+o.id)}
    await p.click('#mwr [data-c1sel="t03"]');await p.click('#mwr #c1-t01 [data-c1go]');ok(await p.evaluate(()=>document.querySelector('#c1-O10').open&&document.querySelector('#c1-O10').textContent.includes('Train it')),nm+': the link opens the skill');
    await p.waitForTimeout(200);await snap(p,nm+'-full',1);await p.context().close()}),
  (async()=>{const p=await open(b,'fall',data(5,'last'),393,852,1);await p.waitForSelector('#ax.c1x',{timeout:15000});const t=await p.textContent('#ax');ok(t.includes(plan.tricks[4].name)&&t.includes('5 of 12'),'scene: '+t);ok(await p.evaluate(()=>document.querySelectorAll('#ax .c1w.lift img').length)===2,'the mask lifts');
    for(const s of [300,500,600,700]){await p.waitForTimeout(s);if(await p.$('#ax'))await snap(p,'fall-'+s)}
    await p.waitForSelector('#ax',{state:'detached',timeout:9000});await p.waitForTimeout(400);await p.reload();await p.waitForSelector('#mwr .c1w');await p.waitForTimeout(3500);ok(!(await p.$('#ax')),'the scene plays twice');await p.context().close()})(),
  (async()=>{const p=await open(b,'old',data(null),393,852);ok(!(await p.$('#mwr .c1w'))&&!!(await p.$('#mwr .x-hero img')),'old Room without c1');await p.context().close()})()])}
 catch(e){bad.push(String(e.stack||e).slice(0,900))}
 await b.close();srv.close();console.log(bad.length?'FAILED\n'+bad.join('\n'):'ALL GOOD, '+n+' checks');process.exit(bad.length?1:0)})();
