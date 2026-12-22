// Quest alerts waiter (runs in GitHub Actions). GitHub starts timed jobs hours late or not at all, so this one is started by the
// queue itself: it sleeps until each alert's drop time, then runs push-send.mjs on the `push` branch checkout given as the first argument.
// A job may last 6 hours, so it stops after --max minutes and the next job in the chain carries on. Prints times only, never the queue.
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const dir=process.argv[2]||'.',arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?+process.argv[i+1]:d},end=Date.now()+arg('--max',340)*6e4;
const sender=path.join(path.dirname(fileURLToPath(import.meta.url)),'push-send.mjs'),rd=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){return null}};
const zz=ms=>new Promise(r=>setTimeout(r,ms)),git=(...a)=>spawnSync('git',['-C',dir,...a],{encoding:'utf8'}).status===0;
// the alerts not sent yet whose window hasn't closed, soonest first
function open(){const sent=rd(path.join(dir,'sent.json'))||{},qd=path.join(dir,'queue'),out=[];let fsd=[];try{fsd=fs.readdirSync(qd)}catch(e){}
  for(const f of fsd){if(!/^\d{4}-\d\d-\d\d\.json$/.test(f))continue;for(const it of (rd(path.join(qd,f))||{}).items||[]){const a=Date.parse(it.drop),b=Date.parse(it.until);
    if(!sent[f.slice(0,10)+'/'+it.id]&&!isNaN(a)&&!(b<=Date.now()))out.push(a)}}
  return out.sort((x,y)=>x-y)}
// another job may have saved first: take its sent.json lines too, so nothing is sent twice
function save(){git('add','-A');if(git('diff','--cached','--quiet'))return;git('commit','-qm','Quest alerts: sent');
  for(let i=0;i<4;i++){if(git('push','-q'))return;const mine=rd(path.join(dir,'sent.json'))||{};git('fetch','-q','origin','push');git('reset','-q','--hard','FETCH_HEAD');
    fs.writeFileSync(path.join(dir,'sent.json'),JSON.stringify({...rd(path.join(dir,'sent.json')),...mine},null,1)+'\n');git('add','-A');git('commit','-qm','Quest alerts: sent')}
  console.log('could not save sent.json')}
let tries=0;
for(;;){const q=open();if(!q.length){console.log('no alerts left to wait for');break}
  const wait=q[0]-Date.now();
  if(wait>0){if(q[0]>end){console.log('next alert at '+new Date(q[0]).toISOString()+': the next job takes over');await zz(Math.max(0,end-Date.now()));break}
    console.log('waiting for '+new Date(q[0]).toISOString());await zz(wait+500);tries=0}
  git('pull','-q','--ff-only');if(!open().some(a=>a<=Date.now()))continue;
  spawnSync(process.execPath,[sender,dir],{stdio:'inherit'});save();
  // still due: the send failed, so try again, more slowly each time
  if(open().some(a=>a<=Date.now())){tries++;const nap=Math.min(10,tries)*(arg('--nap',60)*1e3);if(Date.now()+nap>end)break;await zz(nap)}}
