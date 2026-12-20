// Quest alerts sender (runs in GitHub Actions). Reads the `push` branch checkout given as the first argument:
// queue/<date>.json (written each night by the Base+ forecast run; bodies are already encrypted for his phone)
// and sent.json (ids already sent). Sends each request whose drop time has come and whose window is still open.
// Prints counts only: the queue holds nothing readable, and nothing from it is logged.
import fs from 'node:fs';import path from 'node:path';
const dir=process.argv[2]||'.',dry=process.argv.includes('--dry'),now=Date.now();
const sentP=path.join(dir,'sent.json');let sent={};try{sent=JSON.parse(fs.readFileSync(sentP,'utf8'))}catch(e){}
const qd=path.join(dir,'queue');let files=[];try{files=fs.readdirSync(qd).filter(f=>/^\d{4}-\d\d-\d\d\.json$/.test(f))}catch(e){}
let due=0,ok=0,gone=0,fail=0,late=0;
for(const f of files){let Q;try{Q=JSON.parse(fs.readFileSync(path.join(qd,f),'utf8'))}catch(e){continue}
  const old=Date.parse(f.slice(0,10)+'T23:59:59+05:30')<now-2*864e5;if(old){fs.rmSync(path.join(qd,f));continue}
  for(const it of Q.items||[]){const key=f.slice(0,10)+'/'+it.id;if(sent[key])continue;const a=Date.parse(it.drop),b=Date.parse(it.until);
    if(!(a<=now))continue;if(b&&now>=b){sent[key]='missed';late++;continue}due++;
    if(dry){ok++;continue}
    try{const r=await fetch(it.endpoint,{method:'POST',headers:it.headers,body:Buffer.from(it.body,'base64')});
      if(r.status>=200&&r.status<300){sent[key]=new Date().toISOString();ok++}else if(r.status===404||r.status===410){sent[key]='gone';gone++}else fail++}
    catch(e){fail++}}}
for(const k of Object.keys(sent)){const d=k.slice(0,10);if(Date.parse(d+'T00:00:00+05:30')<now-7*864e5)delete sent[k]}
fs.writeFileSync(sentP,JSON.stringify(sent,null,1)+'\n');
console.log(`quest alerts: due ${due}, sent ${ok}, past their window ${late}, subscription gone ${gone}, failed ${fail}`);
if(gone)console.log('A phone subscription has expired: turn Quest alerts on again in Base+ (gear → Quest alerts).');
