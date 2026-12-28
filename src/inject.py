"""Phase 1 panels: inject into the committed index.html (which already has Quests)."""
import re, subprocess, sys
import os
SRC=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.dirname(SRC)
P = REPO+'/index.html'
subprocess.run(['git', '-C', REPO, 'show', '068c2ae:index.html'], check=True, stdout=open(REPO+'/index.html','w'))
subprocess.run(['git', '-C', REPO, 'show', '068c2ae:sw.js'], check=True, stdout=open(REPO+'/sw.js','w'))
s = open(P).read()
V14 = ['', 'base', 'main', 'shadow', 'mind', 'quests', 'prog', 'sunday', 'pop', 'eq']  # the new look, page by page
css = open(SRC+'/panels.css').read() + '\n' + open(SRC+'/v3.css').read() + '\n' + open(SRC+'/v4.css').read() + '\n' + open(SRC+'/v5.css').read() + '\n' + open(SRC+'/v6.css').read() + '\n' + open(SRC+'/v7.css').read() + '\n' + open(SRC+'/v8.css').read() + '\n' + open(SRC+'/v9.css').read() + '\n' + open(SRC+'/v10.css').read() + '\n' + open(SRC+'/v11.css').read() + '\n' + open(SRC+'/v12.css').read() + '\n' + open(SRC+'/v13.css').read() + ''.join('\n' + open(SRC+f'/v14{x}.css').read() for x in V14) + '\n' + open(SRC+'/v15.css').read() + '\n' + open(SRC+'/v16.css').read() + '\n' + open(SRC+'/v17.css').read() + '\n' + open(SRC+'/v18.css').read() + '\n' + open(SRC+'/v19.css').read() + '\n' + open(SRC+'/v20.css').read()
js = open(SRC+'/panels_v3.js').read() + '\n' + open(SRC+'/v3.js').read() + '\n' + open(SRC+'/v4mind.js').read() + '\n' + open(SRC+'/v5rust.js').read() + '\n' + open(SRC+'/v6social.js').read() + '\n' + open(SRC+'/v7queue.js').read() + '\n' + open(SRC+'/v8polish.js').read() + '\n' + open(SRC+'/v9flow.js').read() + '\n' + open(SRC+'/v10diary.js').read() + '\n' + open(SRC+'/v11scout.js').read() + '\n' + open(SRC+'/v12eq.js').read() + '\n' + open(SRC+'/v13shell.js').read() + '\n' + open(SRC+'/v13screens.js').read() + '\n' + open(SRC+'/v13mind.js').read() + '\n' + open(SRC+'/v13shadow.js').read() + '\n' + open(SRC+'/v13session.js').read() + '\n' + open(SRC+'/v13quests.js').read() + '\n' + open(SRC+'/v13prog.js').read() + '\n' + open(SRC+'/v14sunday.js').read() + '\n' + open(SRC+'/v15wins.js').read() + '\n' + open(SRC+'/v15study.js').read() + '\n' + open(SRC+'/v16work.js').read() + '\n' + open(SRC+'/v17day.js').read() + '\n' + open(SRC+'/v18move.js').read() + '\n' + open(SRC+'/v19life.js').read() + '\n' + open(SRC+'/v20mask.js').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

# 0b. v63: this repo is public, so the plan it falls back to names no medicine; the real names come from the private data repo
s = s.replace("Morning: sunscreen and the first minoxidil · Night: second minoxidil and finasteride, then the +1", "Morning: sunscreen and the first dose · Night: the other doses, then the +1")
s = s.replace("Minoxidil morning and night, finasteride once, as prescribed.", "Your doses, as prescribed.").replace("'Minoxidil, morning','Minoxidil, night','Finasteride'", "'Morning dose','Night dose','Once-a-day dose'")
assert not re.search('minoxidil|finasteride', s, re.I)

# 0. v56: a sync that ends, or a field that closes, never redraws the page under a finger that is down; a fold's state is kept
# at the tap itself (the toggle event comes later, and a redraw in between closed the fold again)
rep('finally{syncing=false;status();render()}', 'finally{syncing=false;status();x14Rd()}')
rep("document.addEventListener('focusout',()=>setTimeout(()=>{if(pending)render()},0));", '''let x14Dn=false;function x14Rd(){if(x14Dn){setTimeout(x14Rd,60);return}render()}
addEventListener('pointerdown',()=>{x14Dn=true},true);for(const e of ['pointerup','pointercancel'])addEventListener(e,()=>setTimeout(()=>{x14Dn=false},60),true);
document.addEventListener('click',e=>{const m=e.target.closest&&e.target.closest('summary'),d=m&&m.parentElement;if(!d||e.defaultPrevented||e.target.closest('a,button'))return;if(d.id)d.open?openDet.delete(d.id):openDet.add(d.id);if(d.dataset.lad)d.open?ladOpen.delete(d.dataset.lad):ladOpen.add(d.dataset.lad)});
document.addEventListener('focusout',()=>setTimeout(()=>{if(pending)x14Rd()},0));''')
rep("p.hidden=false;document.body.classList.add('noscroll');\n  try{navigator.vibrate&&navigator.vibrate([30,60,30,60,120])", "x14Cut(r.n);p.hidden=false;document.body.classList.add('noscroll');\n  try{navigator.vibrate&&navigator.vibrate([30,60,30,60,120])")
# 1. colours: tracks follow their panels
rep('--mind:#9d99ff', '--mind:#6fd3ff')
rep('--body:#ff8a4c', '--body:#b07cff')
# 2. CSS
rep('</style>', css + '\n</style>')
rep('<section id="v-quests" hidden></section>', '<section id="v-quests" hidden></section>\n    ' + open(SRC+'/v14quests.html').read().strip() + '\n    <div id="pblade" aria-hidden="true" hidden></div>')
# 3. sections
rep('<section id="v-today"></section>',
    '<section id="v-today"><div class="arena" id="arena" hidden></div><div id="tbody"></div></section>\n'
    '    <section id="v-mind" class="pv" hidden><div class="hero" id="hero-mind"></div><div id="mind-body"></div>' + open(SRC+'/v14mind.html').read().strip() + '</section>\n'
    '    <section id="v-shadow" class="pv" hidden><div class="hero" id="hero-shadow"></div><div id="shadow-body"></div>' + open(SRC+'/v14shadow.html').read().strip() + '</section>')
# 4. header gear
rep('<span class="chainc" id="chain" hidden></span></div>',
    '<span class="chainc" id="chain" hidden></span><a href="#sunday" class="gear" id="gear" aria-label="Sunday check and settings"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.6 7.6 0 000-3l2-1.6-2-3.4-2.4 1a7.7 7.7 0 00-2.6-1.5L14 2.5h-4l-.4 2.5A7.7 7.7 0 007 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 000 3l-2 1.6 2 3.4 2.4-1a7.7 7.7 0 002.6 1.5l.4 2.5h4l.4-2.5a7.7 7.7 0 002.6-1.5l2.4 1 2-3.4z"/></svg></a></div>')
rep('<div class="hd">', '<div class="hd g3">')
# 5. tab bar: Mind, Shadow, Main, Quests, Progress
m = re.search(r'<nav class="tabs" aria-label="Sections"><div>.*?</div></nav>', s, re.S)
assert m
qa = re.search(r'<a href="#quests" id="t-quests" hidden>.*?</a>', m.group(0), re.S).group(0)
pa = re.search(r'<a href="#progress" id="t-progress">.*?</a>', m.group(0), re.S).group(0)
nav = ('<nav class="tabs p5" aria-label="Sections"><div>\n'
       '  <a href="#mind" id="t-mind"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg>Mind</a>\n'
       '  <a href="#shadow" id="t-shadow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19L15.5 8.5M15.5 8.5l2-5 1 4 3 1-5 2M7 14l3 3M4 20l2-2"/></svg>Shadow</a>\n'
       '  <a href="#today" id="t-today"><span class="orb"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 4v5c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V7z"/><path d="M8.7 12.2l2.3 2.3 4.4-4.6"/></svg></span>Main</a>\n'
       '  ' + qa + '\n  ' + pa + '\n</div></nav>')
s = s[:m.start()] + nav + s[m.end():]
# 6. opening overlay
rep('<div id="qv" hidden', '<div id="op" hidden></div>\n<div id="qv" hidden')
# 7. state + data files
rep('qc:{},qs:{}};', 'qc:{},qs:{},pc:{},ps:{},sh:{},mpsy:{},mres:{},mwr:{},msoc:{},eq:{},sets:{},mbd:{},cod:{},dro:{},dia:{},sco:null,scm:{},push:{}};')
rep("/^(plan|log|sunday|meta|runs|hype|quests)\\/[^/]+\\.json$/", "/^(plan|log|sunday|meta|runs|hype|quests|panels|shadow|mind|eq|scout|sets)\\/[^/]+\\.json$/")
rep("/^quests\\/img\\/[^/]+\\.webp$/.test(x.path)", "/^(quests\\/img\\/[^/]+\\.webp|panels\\/(img|vid)\\/.+\\.(webp|mp4)|mind\\/flow\\/[^/]+\\.pdf)$/.test(x.path)")  # v39: flow-run PDFs too
rep("  else if(p==='hype/sources.json')S.hsrc=o;", "  else if(p==='hype/sources.json')S.hsrc=o;\n  else if(p==='panels/content.json')S.pc=o;\n  else if((m=p.match(/^sets\/(\d{4}-\d\d-\d\d)\.json$/)))S.sets[m[1]]=o;\n  else if(p==='mind/board.json')S.mbd=o;\n  else if(p==='mind/coding.json')S.cod=o;\n  else if(p==='mind/drone.json')S.dro=o;\n  else if(p==='panels/state.json')S.ps=o;\n  else if(p==='shadow/state.json')S.sh=o;\n  else if(p==='mind/psych.json')S.mpsy=o;\n  else if(p==='mind/results.json')S.mres=o;\n  else if(p==='mind/whiteroom.json')S.mwr=o;\n  else if(p==='mind/social.json')S.msoc=o;\n  else if(p==='meta/diary.json')S.dia=o;\n  else if(p==='scout/opps.json')S.sco=o;\n  else if(p==='scout/mine.json')S.scm=o;\n  else if(p==='meta/push.json')S.push=o;\n  else if((m=p.match(/^eq\\/(\\d{4}-\\d\\d-\\d\\d)\\.json$/)))S.eq[m[1]]=o;")
rep("  else if(p==='hype/sources.json')S.hsrc={};", "  else if(p==='hype/sources.json')S.hsrc={};\n  else if(p==='panels/content.json')S.pc={};\n  else if((m=p.match(/^sets\/(.+)\.json$/)))delete S.sets[m[1]];\n  else if(p==='mind/board.json')S.mbd={};\n  else if(p==='mind/coding.json')S.cod={};\n  else if(p==='mind/drone.json')S.dro={};\n  else if(p==='panels/state.json')S.ps={};\n  else if(p==='shadow/state.json')S.sh={};\n  else if(p==='mind/psych.json')S.mpsy={};\n  else if(p==='mind/results.json')S.mres={};\n  else if(p==='mind/whiteroom.json')S.mwr={};\n  else if(p==='mind/social.json')S.msoc={};\n  else if(p==='meta/diary.json')S.dia={};\n  else if(p==='scout/opps.json')S.sco=null;\n  else if(p==='scout/mine.json')S.scm={};\n  else if(p==='meta/push.json')S.push={};\n  else if((m=p.match(/^eq\\/(.+)\\.json$/)))delete S.eq[m[1]];")

# 8. trackCard refactor
a = s.index('  for(const tr of T){\n    const pt=P.tracks[tr.id]')
end_marker = "${foot?`<div class=\"cf\">${foot}</div>`:''}</article>`}\n"
b = s.index(end_marker, a) + len(end_marker)
loop = s[a:b]
inner = loop[len('  for(const tr of T){\n'):]
inner = inner.replace("    h+=`<article class=\"card ${tr.id}\">", "    return `<article class=\"card ${tr.id}\">", 1)
assert 'return `<article' in inner
func = 'function trackCard(tr,k,P,i,L,c,ed,t){\n' + inner
s = s[:a] + '  for(const tr of T)h+=trackCard(tr,k,P,i,L,c,ed,t);\n' + s[b:]
rep("  $('#v-today').innerHTML=h;if(k===t)animateBase()}", "  $('#tbody').innerHTML=h;renderArena(k===t);if(k===t)animateBase()}\n" + func)

# 9. shared handlers for Main, Mind and Shadow
rep("$('#v-today').addEventListener('click',async e=>{\n  if(e.target.id==='read-why')", "const onTrackClick=async e=>{\n  if(e.target.id==='read-why')")
rep("  if(u)setLog(cur,L=>{if(L.skip)delete L.skip[u.dataset.unskip]})});",
    "  if(u)setLog(cur,L=>{if(L.skip)delete L.skip[u.dataset.unskip]})};\nfor(const x of ['#v-today','#v-mind','#v-shadow'])$(x).addEventListener('click',onTrackClick);")
rep("$('#v-today').addEventListener('input',e=>{\n  const el=e.target,k=cur;", "const onTrackInput=e=>{\n  const el=e.target,k=cur;")
rep("  if(el.id==='nx')later('nx',()=>setLog(k,L=>{L.next=el.value.trim()},false))});",
    "  if(el.id==='nx')later('nx',()=>setLog(k,L=>{L.next=el.value.trim()},false))};\nfor(const x of ['#v-today','#v-mind','#v-shadow'])$(x).addEventListener('input',onTrackInput);")
rep("$('#v-today').addEventListener('change',e=>{if(e.target.id==='rough')setLog(cur,L=>{L.rough=e.target.checked})});",
    "for(const x of ['#v-today','#v-mind','#v-shadow'])$(x).addEventListener('change',e=>{if(e.target.id==='rough')setLog(cur,L=>{L.rough=e.target.checked})});")

# 10. render() and route()
a = s.index('function render(){')
b = s.index('function route(){')
c = s.index('\n', b) + 1
new_render = r'''function render(){
  const a=document.activeElement;
  if(a&&a.matches&&a.matches('main input[type=text],main input[type=number],main textarea')){pending=true;return}
  pending=false;const t=todayKey();
  if(t!==lastToday){if(cur===lastToday)cur=t;lastToday=t}
  $('#lock').hidden=new Date().getHours()>=5;
  const qo=qOn();if(view==='quests'&&!qo)view='today';
  for(const v of ['today','mind','shadow','progress','quests','sunday'])$('#v-'+v).hidden=v!==view;
  const panel=view==='mind'||view==='shadow',qhero=view==='quests'&&!!qc()&&!(qPath[0]&&qLine(qPath[0])&&qPath[1]!=null);
  for(const v of ['today','mind','shadow','quests','progress','sunday'])document.body.classList.toggle('pv-'+v,view===v);
  document.body.classList.toggle('qtop',qhero);if(view!=='mind')document.body.classList.remove('in-wr');
  $('#top').hidden=view!=='today';$('#wk').hidden=$('#chain').hidden=view!=='today';$('#gear').hidden=view!=='today';
  if(view!=='today')$('#tbody').innerHTML='';if(view!=='mind')$('#mind-body').innerHTML='';if(view!=='shadow')$('#shadow-body').innerHTML='';
  pPreload();pHeroes();
  if(view==='today')renderToday();
  else if(panel){if(cur!==t)cur=t;$('#home').hidden=true;view==='mind'?renderMind():renderShadow();pHeroes()}
  else{$('#home').hidden=true;
    if(view==='progress')renderProgress();else if(view==='quests')renderQuests();else renderSunday()}
  x13After();ambApply();if(view==='today')mainAfter();mindRankCheck()}
'''
s = s[:a] + new_render + s[c:]


# ===== V3 =====
rep('<div class="wrap">', '<div id="amb" aria-hidden="true"></div>\n<div class="wrap">')
rep('  for(const tr of T)h+=trackCard(tr,k,P,i,L,c,ed,t);\n  if(k===t)h+=qTodayCard();\n', '  if(k!==t)for(const tr of T)h+=trackCard(tr,k,P,i,L,c,ed,t);\n')
rep('  if(k<=t)h+=`<label class="rough">', '  if(k===t)h+=qnHTML(P,i,L,c)+mainTiles(P,i,L,c);\n  if(k<=t)h+=`<label class="rough">')
rep("(or Add to Home screen).</p>'}</div>`}", "(or Add to Home screen).</p>'}</div>`+sndBox()}")
# v52: Quests and Progress live in v13quests.js and v13prog.js; the old screens leave the index base
import re as _re
_top = _re.compile(r'\n(?:async function|function|const|let|var|document\.|window\.|\$\(|/\*|\n)')
for fn in ['renderQuests','qPickHTML','qBoardHTML','qLineCard','qLineHTML','qNode','qLevelHTML','qHallHTML','renderProgress','flowSection']:
    a = s.index('\nfunction '+fn+'(')+1; m = _top.search(s, a+10); s = s[:a] + s[m.start()+1:]
rep("num.closest('.st-base')||lv.closest('.st')", "num.closest('.x-lvb')")

# ===== V4: XP by stakes =====
rep("const lvCost=l=>3+Math.ceil(.7*l);", "const lvCost=l=>Math.min(57,4+Math.ceil(6.3*(l-1)));")
rep("""function baseTotals(){const c=cfg(),t=todayKey(),daily=[],by={mind:0,body:0,look:0};let tot=0;
  for(let k=c.start;k<=t;k=add(k,1)){const lv=logOf(k).lv||{};let n=0;for(const tr of T){const v=Math.max(0,Math.min(3,lv[tr.id]||0));by[tr.id]+=v;n+=v}tot+=n;daily.push([k,n,tot])}
  return{tot,daily,by}}""",
"""/* XP by stakes: Base is always 1 XP; a +1 or +2 is worth its plan's xp (1 to 4, default 1); White Room tasks add their xp to Mind */
const xpOfLv=(lv,ix)=>ix===0?1:Math.max(1,Math.min(4,Math.round(+(lv&&lv.xp)||1)));
function trackXP(k,id,v){if(v<2)return Math.max(0,v);const pt=planFor(k).tracks[id]||{};let x=0;for(let j=0;j<Math.min(3,v);j++)x+=xpOfLv(pt[LV[j]],j);return x}
function baseTotals(){const c=cfg(),t=todayKey(),daily=[],by={mind:0,body:0,look:0};let tot=0;
  for(let k=c.start;k<=t;k=add(k,1)){const lv=logOf(k).lv||{},dt={};let n=0,r=0;for(const tr of T){const v=Math.max(0,Math.min(3,lv[tr.id]||0)),x=trackXP(k,tr.id,v)+(tr.id==='mind'?wrXpDay(k,logOf(k))+eqXP(logOf(k))+scoXP(logOf(k)):0);by[tr.id]+=x;dt[tr.id]=x;n+=x;r+=v}tot+=n;daily.push([k,n,tot,r,dt])}
  return{tot,daily,by}}""")
rep("today=daily.length?daily[daily.length-1][1]:0,i=info(t);", "today=daily.length?daily[daily.length-1][1]:0,todayR=daily.length?daily[daily.length-1][3]:0,i=info(t);")
rep('stroke-dasharray="${ringDash(tFrom)}" style="stroke-opacity:${tFrom?1:0}"', 'stroke-dasharray="${ringDash(from<tot?Math.max(0,todayR-1):todayR)}" style="stroke-opacity:${(from<tot?todayR-1:todayR)>0?1:0}"')
rep("${today?'+'+today+' today, '+today+' of 9 rungs':'Each rung adds 1'}", "${today?'+'+today+' XP today, '+todayR+' of 9 rungs':'Each rung shows its XP'}")
rep("const today=daily.length?daily[daily.length-1][1]:0,setR=()=>{if(ring){ring.setAttribute('stroke-dasharray',ringDash(today));ring.style.strokeOpacity=today?1:0}};",
    "const today=daily.length?daily[daily.length-1][1]:0,todayR=daily.length?daily[daily.length-1][3]:0,setR=()=>{if(ring){ring.setAttribute('stroke-dasharray',ringDash(todayR));ring.style.strokeOpacity=todayR?1:0}};")
rep('<span class="tag">${LN[ix]}</span>', '<span class="tag">${LN[ix]}<i class="rx">${xpOfLv(lv,ix)} XP</i></span>')
rep('</style>', '.rung .tag .rx{display:block;font:600 9.5px/1 var(--fd);font-style:normal;letter-spacing:.02em;opacity:.8;margin-top:4px;color:var(--ink)}\n.rung.on .tag .rx{opacity:.5}\n</style>')
# ===== V4: Mind rank =====
rep("pending=false;const t=todayKey();", "pending=false;MRC=null;RUST=null;SOCC=null;WINC=null;TYC=null;mqSync();const t=todayKey();")
rep("return lv.fc?(v.fc||[]).filter(f=>f.o!=null).length:(v.p||0)}", "return lv.fc?(v.fc||[]).filter(f=>f.o!=null).length:(v.p||0)+qAuto(n,i)}")  # v60: normal work fills quest levels
# ===== V5: rust (Dec 12, 2026). New versions of these live in v5rust.js; the originals stay as *0 =====
rep("function stats(){", "function stats0(){")
rep("function statusHTML(){", "function statusHTML0(){")
rep("function checkLevel(tot,delay){", "function checkLevel0(tot,delay){")
rep("function weekBase(ws,sk){", "function weekBase0(ws,sk){")
rep("function qStatus(n,i){", "function qStatus0(n,i){")
rep("const qRank=()=>rankOf(levelOf(baseTotals().tot).l).n;", "const qRank=()=>rust().peakL;")
rep("const{tot,daily}=baseTotals(),lv=$('#stlv')", "const{daily}=baseTotals(),tot=Math.round(rust().rx),lv=$('#stlv')")
rep("Every rung you ticked got you here. A missed day can break the chain, but never takes a rank or a level.", "Every rung you ticked got you here. Keep training and it stays yours; if you stop, it rusts, and it comes back twice as fast.")
rep("""    else if(st.miss===1)b.push(['kind',"Yesterday's quest was missed. One miss barely dents a habit; two in a row is what breaks it. Clear today's three Bases to repair the chain, and then: "+c.treat]);""",
    """    else if(st.miss===1)b.push(['kind',"Yesterday's quest was missed. One slip a week barely dents a habit; a second slip this week breaks the chain. Clear today's three Bases to repair it, and then: "+c.treat]);""")
rep("""    else if(st.miss>=2){const x=baseTotals().tot,Lx=levelOf(x);b.push(['kind','New chain starts today. Nothing earned is lost: level '+Lx.l+', rank '+rankOf(Lx.l).n+', '+x+' XP. Just the three Bases.'])}""",
    """    else if(st.miss>=2)b.push(['kind','New chain starts today. Lifetime XP keeps every rung you earned, and anything that rusted comes back twice as fast. Just the three Bases.']);""")
rep("""\n  }else if(k>t)b.push(['note','Preview. Logging opens on the day.']);""",
    """\n    {const pz=rPZone();if(pz.length){b.unshift(['pz','[ Penalty Zone ] '+rPZText(pz)]);rTone('pz','pzone')}for(const x of rSickBan())b.push(x)}\n  }else if(k>t)b.push(['note','Preview. Logging opens on the day.']);""")
rep("L.splice(1,0,weekBase(ws,sk));", "L.splice(1,0,weekBase(ws,sk));{const w=rWeek(ws);L.splice(2,0,`Rust −${Math.round(w.rust*10)/10} · won back +${Math.round(w.rep*10)/10} · missed Bases ${Math.round(w.miss*10)/10} · sun marks ${w.sun}`)}")
rep("""  let h=`<div class="box"><h2>Sunday check · ${fmtLong(sk)}</h2>""", """  let h=rReportHTML(monday(sk))+`<div class="box"><h2>Sunday check · ${fmtLong(sk)}</h2>""")
rep("""    <dt>XP</dt><dd>Every rung you have ever ticked, 1 each. It only goes up.</dd>
    <dt>Level and rank</dt><dd>XP sets your level; early levels come fast, later ones take longer. Rank goes E, D, C, B, A, S at levels 1, 10, 20, 30, 40 and 50.</dd>""",
"""    <dt>Lifetime XP</dt><dd>Every XP you have ever earned. It never drops.</dd>
    <dt>Rank XP</dt><dd>Lifetime XP minus rust, missed-Base costs and sun marks. It never goes below 0, and your level, XP bar and rank use it.</dd>
    <dt>Level and rank</dt><dd>Rank XP sets your level; early levels come fast, later ones take longer. Rank goes E, D, C, B, A, S at levels 1, 10, 20, 30, 40 and 50. Below your rank’s line, a 7-day hold starts; then the rank drops one letter, at most one a week, and comes back the moment you are over the line again.</dd>
    <dt>Rust</dt><dd>Each stat and skill fades when you stop training it, after a grace period and on the timetable research measured: strength holds 3 weeks, stamina 1, skin reacts the next night. Part of it never fades. Every XP you earn in a rusted area wins back 1 XP of what was lost, so it comes back twice as fast. After a gap, a session resets a skill's timer fully only if it makes up a third of what your tasks had for that skill on the days you missed; a token session resets it only partly.</dd>
    <dt>Missed Base</dt><dd>A Base missed without a skip, rest day, sick day or paper: 2 XP the first time in a week (it comes back with that track’s next XP), then 4, then 6, which stay lost.</dd>
    <dt>Sun mark</dt><dd>A day without sunscreen, except sick days: 0.25 Rank XP for good.</dd>
    <dt>Penalty Zone</dt><dd>Yesterday’s Base missed in a track: until you do today’s Base there, no Shorts or Instagram.</dd>
    <dt>Sick day</dt><dd>Declared on the day (yesterday once, the next morning). Every clock freezes; at most 10 in a row and 14 in 8 weeks.</dd>""")
rep("<dt>Chain</dt><dd>Days in a row with the quest cleared. One miss can be repaired the next day; two in a row starts a new chain. Levels and ranks never drop.</dd>",
    "<dt>Chain</dt><dd>Days in a row with the quest cleared. One slip a week can be repaired the next day; a second slip that week, or two in a row, starts a new chain.</dd>")

rep("<dt>Lifetime XP</dt>", "<dt>Social Contribution</dt><dd>Rises only from real conversations you log as Social assignments. Each skill has a rating that moves like a chess rating: beating a harder challenge earns more, skipping costs a little, and a skill left alone for 3 weeks slowly fades toward half. Your weakest area caps the rest at 20 above it. It counts double in your OAA overall, and every Mind rank needs it.</dd>\n    <dt>Lifetime XP</dt>")
rep("<dt>INT, STR, CHA</dt><dd>Rungs ticked in Mind, Body and Look.</dd>",
    "<dt>INT, STR, CHA</dt><dd>XP you keep in Mind, Body and Look, shown as kept of earned. Earned is every XP that track has ever given you. Each track's rust and missed Bases come off its own stat, and sun marks come off CHA; the lost part shows in red, and no stat goes below 0. Together they make your Rank XP.</dd>")

# v68 (his ask, Dec 27): +1 and +2 wait for the Base on every panel, as they already did on Main (baseFirst is in v13session.js)
# v68: a tap that would take a tick off asks first (tapping the Base with +1 in used to drop the +1 without a word)
rep("nv=cv===l?l-1:l;\n", """nv=cv===l?l-1:l;
    if(l>1&&baseFirst(t,k,LN[l-1]))return;
    if(nv<cv){const off=LN.slice(nv,cv).join(' and ');if(!await ask({title:'Untick '+T.find(x=>x.id===t).n+' '+off+'?',text:nv?LN.slice(0,nv).join(' and ')+(nv>1?' stay':' stays')+' ticked.':'Its XP comes off this day.',yes:'Untick '+off,no:'Keep it'})||((logOf(k).lv||{})[t]||0)!==cv)return}
""")
# v68: right after a save GitHub can still answer with the copy from before it. For two minutes the phone's own copy of a file
# it just saved wins, and a tick made while a sync is running is never overwritten by that sync
rep("M.shas[p]=await blobSha(snap[p]);", "M.shas[p]=await blobSha(snap[p]);(M.own=M.own||{})[p]=Date.now();")
rep("async function pull(){\n", """async function pull(){
  const own=p=>{const a=Date.now()-((M.own||{})[p]||0);return a>=0&&a<12e4};for(const p in M.own||{})if(!own(p))delete M.own[p];
""")
rep("M.shas[x.path]!==x.sha&&!M.pend[x.path]);", "M.shas[x.path]!==x.sha&&!M.pend[x.path]&&!own(x.path));")
rep("if(o&&typeof o==='object'&&applyFile(x.path,o))", "if(o&&typeof o==='object'&&!M.pend[x.path]&&applyFile(x.path,o))")
rep("if(!seen.has(p)&&!M.pend[p]){", "if(!seen.has(p)&&!M.pend[p]&&!own(p)){")

# 10b. version you can see, and an open app that reloads itself when a new version lands
# v66: the Sunday check and Settings are two pages; hints and shared links point at the right one
rep("in Sunday → Sync", "in Settings → Sync", 3)
rep("in Sunday → Edits", "in Settings → Edits")
rep("<b>Sunday → Edits</b>", "<b>Settings → Edits</b>")
rep("location.pathname+'#sunday'", "location.pathname+'#sunday/settings'")
CACHE = 69  # raise with every release: sw.js and Settings both show it
APPV = f'v{CACHE} · 28 Dec'
rep("<p class=\"fb\">Data repo: ", "<p class=\"fb\">App version " + APPV + "</p>\n  <p class=\"fb\">Data repo: ")
rep("if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});",
    "if('serviceWorker' in navigator){const had=!!navigator.serviceWorker.controller;let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!rl){rl=true;location.reload()}});navigator.serviceWorker.register('sw.js').then(r=>{r.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{})}")

# v40 diary (tablet only) and emergency quests
rep('<section id="v-today">', '<section id="v-diary" hidden></section>\n    <section id="v-today">')
rep("(or Add to Home screen).</p>'}</div>`+sndBox()}", "(or Add to Home screen).</p>'}</div>`+sndBox()+pushBox()+diaryBox()}")
rep("  $('#lock').hidden=new Date().getHours()>=5;\n", "  $('#lock').hidden=new Date().getHours()>=5;\n  if(diaMode()){$('#lock').hidden=true;dRender();return}\n  if(document.body.classList.contains('dmode')){document.body.classList.remove('dmode');$('#v-diary').hidden=true;$('#v-diary').innerHTML='';DI.built=false}\n")
# v43 emergency quest banner at the very top of Main
rep('<div class="arena" id="arena" hidden></div><div id="tbody"></div>', '<div id="eqtopw"></div><div class="arena" id="arena" hidden></div><div id="tbody"></div>')
rep("  $('#tbody').innerHTML=h;renderArena(k===t);", "  $('#tbody').innerHTML=h;$('#eqtopw').innerHTML=k===t?eqTopHTML(L):'';renderArena(k===t);")
# 11. JS module before boot
rep('mergeAdds();\n\nroute();', js + '\nmergeAdds();\n\nroute();')
# 12. v38 polish hook: render tail
rep("ambApply();if(view==='today')mainAfter();mindRankCheck()}", "ambApply();if(view==='today')mainAfter();mindRankCheck();v8After()}")
rep("mindRankCheck();v8After()}", "mindRankCheck();v8After();try{scoDot()}catch(e){}}")
# 13. v46: hero loops wait until the opening has gone, so two videos never decode at once
rep("&&!PCALM()&&!vAsleep;", "&&!PCALM()&&!vAsleep&&!OP;", 2)
# the sync line shows on Main only when it has something to say (Settings always has it)
rep("n.textContent=m||'';n.hidden=!m}", "n.textContent=m||'';n.hidden=!m||/^Synced [^·]*$/.test(m)}")
# 14. v49 shell: one dock (tabs per app), the switcher, the bar on every tab, a new Main. route() lives in v13shell.js, renderToday() in v13screens.js
m = re.search(r'<nav class="tabs p5" aria-label="Sections">.*?</nav>', s, re.S)
assert m
s = s[:m.start()] + '<div class="x-sw" id="x13sw" hidden role="dialog" aria-label="Switch app"><div></div></div>\n<nav class="x-dock x-main" id="dock" aria-label="Apps"></nav>' + s[m.end():]
rep('  <p id="note" hidden></p>', '  <header class="x-bar" id="x13bar" hidden></header>\n  <p id="note" hidden></p>')
a = s.index('function renderToday(){'); b = s.index('function trackCard(', a); b = s.index('\nfunction ', b)+1; print('cut', s[b:b+40].split('(')[0]); s = s[:a] + s[b:]
# v51: the session screen lives in v13session.js
for fn, nx in (('openPre', 'function showRun('), ('drawRun', 'function tickRun('), ('tickRun', 'function saveRun(')):
    a = s.index('function '+fn+'('); s = s[:a] + s[s.index(nx, a):]
rep("const want=view===w&&", "const want=view===w&&x13Hero()&&")
open(P, 'w').write(s)

sw = open(REPO+'/sw.js').read()
# every font and texture the page names is kept offline too
old = "'./fonts/chakra-petch-latin-700-normal.woff2'];"
assert old in sw
extra = sorted(set(re.findall(r'url\(((?:fonts|fx)/[^)]+)\)', s)) - {'fonts/chakra-petch-latin-500-normal.woff2', 'fonts/chakra-petch-latin-700-normal.woff2'})
assert all(os.path.exists(REPO+'/'+x) for x in extra)
sw = sw.replace(old, old[:-2] + ''.join(f", './{x}'" for x in extra) + '];')
assert "'baseplus-v10'" in sw
SWPUSH = r'''
// v42 quest alerts: show the emergency quest the night run encrypted for this phone; a tap opens Base+ on Main.
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = {}; }
  const title = d.title || 'Emergency quest';
  e.waitUntil(self.registration.showNotification(title, { body: d.body || 'Open Base+ for your quest.', tag: d.tag || 'eq', renotify: true, image: d.image || 'eq-alert.jpg', icon: 'eq-icon-192.png', badge: 'badge-96.png', data: { url: d.url || './#today' } }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#today', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope)) { c.focus(); return c.navigate(url).catch(() => {}); } }
    return self.clients.openWindow(url);
  }));
});
'''
open(REPO+'/sw.js', 'w').write(sw.replace("'baseplus-v10'", f"'baseplus-v{CACHE}'") + SWPUSH)

js_all = '\n'.join(re.findall(r'<script>(.*?)</script>', s, re.S))
open('/tmp/app.js', 'w').write(js_all)
r = subprocess.run(['node', '--check', '/tmp/app.js'], capture_output=True, text=True)
print('syntax', 'OK' if r.returncode == 0 else r.stderr[:800])
print('size', len(s))
