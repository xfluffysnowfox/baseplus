// Runs Base+ index.html's script in Node with a do-nothing DOM, loads a data folder into S, fixes "now", then evals an expression.
// usage: node src/tests/run_node.js APPDIR DATADIR NOWISO 'expression'   e.g. 'JSON.stringify(socCalc())' for the Social ratings
const fs=require('fs'),path=require('path'),vm=require('vm');
const [app,data,now,expr]=process.argv.slice(2);
const html=fs.readFileSync(path.join(app,'index.html'),'utf8');
const code=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
const stub=()=>{const f=function(){return P};const P=new Proxy(f,{get:(t,k)=>{if(k===Symbol.toPrimitive)return()=>'';if(k==='then')return undefined;if(k==='length')return 0;if(k==='style'||k==='dataset'||k==='classList')return P;if(k==='querySelectorAll'||k==='getElementsByTagName')return()=>[];if(k==='getItem')return()=>null;if(k==='matches')return false;return P},set:(t,k,v)=>{if(k==='innerHTML'&&typeof v==='string')(ctx.__H=ctx.__H||[]).push(v);return true},apply:()=>P,construct:()=>P});return P};
const RD=Date,T0=new RD(now).getTime(),off=T0-RD.now();
class FD extends RD{constructor(...a){a.length?super(...a):super(RD.now()+off)}static now(){return RD.now()+off}}
const ctx={console,Math,JSON,Object,Array,String,Number,Boolean,RegExp,Set,Map,Promise,Symbol,Error,isNaN,parseInt,parseFloat,encodeURIComponent,decodeURIComponent,Intl,
  Date:FD,setTimeout:()=>0,clearTimeout:()=>0,setInterval:()=>0,clearInterval:()=>0,requestAnimationFrame:()=>0,
  document:stub(),navigator:stub(),localStorage:{getItem:()=>null,setItem(){},removeItem(){}},sessionStorage:{getItem:()=>null,setItem(){},removeItem(){}},
  location:{hash:'#today',href:'http://x/#today',origin:'http://x',search:''},history:stub(),addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),
  fetch:()=>new Promise(()=>{}),performance:{now:()=>0},getComputedStyle:()=>stub(),IntersectionObserver:function(){return stub()},Audio:function(){return stub()},AudioContext:function(){return stub()},
  atob:s=>Buffer.from(s,'base64').toString('binary'),btoa:s=>Buffer.from(s,'binary').toString('base64'),TextEncoder,TextDecoder,URL:class extends URL{static createObjectURL(){return ''}static revokeObjectURL(){}},URLSearchParams,crypto:require('crypto').webcrypto,innerWidth:412,innerHeight:900,scrollX:0,scrollY:0,pageXOffset:0,pageYOffset:0,devicePixelRatio:2,screen:stub()};for(const n of ['scrollTo','scrollBy','alert','confirm','prompt','CSS','ResizeObserver','MutationObserver','Image','HTMLElement','Element','Node','Event','CustomEvent','Blob','FileReader','caches','indexedDB','visualViewport','open','close','postMessage','getSelection','speechSynthesis','SpeechSynthesisUtterance','Notification','YT','onYouTubeIframeAPIReady'])ctx[n]=stub();
ctx.window=ctx;ctx.self=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
// expose top-level consts: append an accessor
const cut=code.lastIndexOf('}');vm.runInContext(code.slice(0,cut)+'\nglobalThis.__ev=e=>eval(e);globalThis.__S=S;\n'+code.slice(cut),ctx,{filename:'index.js'});
const S=ctx.__S;
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='.git'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]);
const set=(k,o)=>{let m;if((m=k.match(/^plan\/(\d{4}-\d\d-\d\d)\.json$/)))S.plan[m[1]]=o;else if((m=k.match(/^log\/(\d{4}-\d\d-\d\d)\.json$/)))S.log[m[1]]=o;
  else ({'meta/settings.json':'set','panels/content.json':'pc','panels/state.json':'ps','shadow/state.json':'sh','quests/content.json':'qc','quests/state.json':'qs'})[k]&&(S[({'meta/settings.json':'set','panels/content.json':'pc','panels/state.json':'ps','shadow/state.json':'sh','quests/content.json':'qc','quests/state.json':'qs'})[k]]=o)};
for(const f of walk(data)){const k=path.relative(data,f);if(!k.endsWith('.json'))continue;try{set(k,JSON.parse(fs.readFileSync(f,'utf8')))}catch(e){}}
// other state files the app loads by path
const src=html.match(/else if\(p==='([^']+)'\)S\.(\w+)=o;/g)||[];for(const l of src){const m=l.match(/p==='([^']+)'\)S\.(\w+)=o/);const f=path.join(data,m[1]);if(fs.existsSync(f))S[m[2]]=JSON.parse(fs.readFileSync(f,'utf8'))}
const out=ctx.__ev("RUST=null;if(typeof SOCC!=='undefined')SOCC=null;if(typeof MRC!=='undefined')MRC=null;if(typeof WFC!=='undefined')WFC={k:'',v:null};"+expr);
console.log(typeof out==='string'?out:JSON.stringify(out));
