"""Phase 1 panels: inject into the committed index.html (which already has Quests)."""
import re, subprocess, sys
import os
SRC=os.path.dirname(os.path.abspath(__file__)); REPO=os.path.dirname(SRC)
P = REPO+'/index.html'
subprocess.run(['git', '-C', REPO, 'show', '068c2ae:index.html'], check=True, stdout=open(REPO+'/index.html','w'))
subprocess.run(['git', '-C', REPO, 'show', '068c2ae:sw.js'], check=True, stdout=open(REPO+'/sw.js','w'))
s = open(P).read()
css = open(SRC+'/panels.css').read() + '\n' + open(SRC+'/v3.css').read() + '\n' + open(SRC+'/v4.css').read()
js = open(SRC+'/panels_v3.js').read() + '\n' + open(SRC+'/v3.js').read() + '\n' + open(SRC+'/v4mind.js').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (n, old[:90])
    s = s.replace(old, new)

# 1. colours: tracks follow their panels
rep('--mind:#9d99ff', '--mind:#6fd3ff')
rep('--body:#ff8a4c', '--body:#b07cff')
# 2. CSS
rep('</style>', css + '\n</style>')
# 3. sections
rep('<section id="v-today"></section>',
    '<section id="v-today"><div class="arena" id="arena" hidden></div><div id="tbody"></div></section>\n'
    '    <section id="v-mind" class="pv" hidden><div class="hero" id="hero-mind"></div><div id="mind-body"></div></section>\n'
    '    <section id="v-shadow" class="pv" hidden><div class="hero" id="hero-shadow"></div><div id="shadow-body"></div></section>')
# 4. header gear
rep('<span class="chainc" id="chain" hidden></span></div>',
    '<span class="chainc" id="chain" hidden></span><a href="#sunday" class="gear" id="gear" aria-label="Sunday check, rules and edits"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 13.5a7.6 7.6 0 000-3l2-1.6-2-3.4-2.4 1a7.7 7.7 0 00-2.6-1.5L14 2.5h-4l-.4 2.5A7.7 7.7 0 007 6.5l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 000 3l-2 1.6 2 3.4 2.4-1a7.7 7.7 0 002.6 1.5l.4 2.5h4l.4-2.5a7.7 7.7 0 002.6-1.5l2.4 1 2-3.4z"/></svg></a></div>')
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
rep('qc:{},qs:{}};', 'qc:{},qs:{},pc:{},ps:{},sh:{},mpsy:{},mres:{},mwr:{}};')
rep("/^(plan|log|sunday|meta|runs|hype|quests)\\/[^/]+\\.json$/", "/^(plan|log|sunday|meta|runs|hype|quests|panels|shadow|mind)\\/[^/]+\\.json$/")
rep("/^quests\\/img\\/[^/]+\\.webp$/.test(x.path)", "/^(quests\\/img\\/[^/]+\\.webp|panels\\/(img|vid)\\/.+\\.(webp|mp4))$/.test(x.path)")
rep("  else if(p==='hype/sources.json')S.hsrc=o;", "  else if(p==='hype/sources.json')S.hsrc=o;\n  else if(p==='panels/content.json')S.pc=o;\n  else if(p==='panels/state.json')S.ps=o;\n  else if(p==='shadow/state.json')S.sh=o;\n  else if(p==='mind/psych.json')S.mpsy=o;\n  else if(p==='mind/results.json')S.mres=o;\n  else if(p==='mind/whiteroom.json')S.mwr=o;")
rep("  else if(p==='hype/sources.json')S.hsrc={};", "  else if(p==='hype/sources.json')S.hsrc={};\n  else if(p==='panels/content.json')S.pc={};\n  else if(p==='panels/state.json')S.ps={};\n  else if(p==='shadow/state.json')S.sh={};\n  else if(p==='mind/psych.json')S.mpsy={};\n  else if(p==='mind/results.json')S.mres={};\n  else if(p==='mind/whiteroom.json')S.mwr={};")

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
  $('#t-quests').hidden=!qo;const tb=document.querySelector('.tabs');tb.classList.toggle('p5',qo);tb.classList.toggle('p4',!qo);
  for(const v of ['today','mind','shadow','progress','quests','sunday']){$('#v-'+v).hidden=v!==view;const tl=$('#t-'+v);if(tl)tl.classList.toggle('on',v===view)}
  const panel=view==='mind'||view==='shadow',qhero=view==='quests'&&!!qc()&&!(qPath[0]&&qLine(qPath[0])&&qPath[1]!=null);
  for(const v of ['today','mind','shadow','quests','progress','sunday'])document.body.classList.toggle('pv-'+v,view===v);
  document.body.classList.toggle('qtop',qhero);if(view!=='mind')document.body.classList.remove('in-wr');
  $('#top').hidden=panel||qhero||view==='progress';if(!panel)phudClear();$('#wk').hidden=$('#chain').hidden=view!=='today';$('#gear').hidden=view!=='today';
  if(view!=='today')$('#tbody').innerHTML='';if(view!=='mind')$('#mind-body').innerHTML='';if(view!=='shadow')$('#shadow-body').innerHTML='';
  pPreload();pHeroes();
  if(view==='today')renderToday();
  else if(panel){if(cur!==t)cur=t;$('#home').hidden=true;view==='mind'?renderMind():renderShadow();pHeroes()}
  else{const qh=view==='quests'?qHead():null;$('#dname').textContent=qh?qh[0]:view==='progress'?'Progress':'Sunday and settings';$('#dlabel').textContent=qh?qh[1]:view==='progress'?'Rank, stats, Chain and the last 4 weeks':'Weekly check, rules, task changes and edits';$('#home').hidden=true;
    if(view==='progress')renderProgress();else if(view==='quests')renderQuests();else renderSunday()}
  ambApply();if(view==='today')mainAfter();mindRankCheck()}
function route(){const hsh=location.hash.slice(1).split('/'),nv=['today','mind','shadow','progress','sunday','quests'].includes(hsh[0])?hsh[0]:'today';
  const go=()=>{if(view!==nv)pPopped.clear();view=nv;qPath=nv==='quests'?hsh.slice(1).filter(Boolean):[];render();scrollTo(0,0)};
  if((nv==='mind'||nv==='shadow')&&lastView!==nv&&opPlay(nv,go)){lastView=nv;return}
  if(OP)opEnd();lastView=nv;go()}
'''
s = s[:a] + new_render + s[c:]


# ===== V3 =====
rep('<div class="wrap">', '<div id="amb" aria-hidden="true"></div>\n<div class="wrap">')
rep('  for(const tr of T)h+=trackCard(tr,k,P,i,L,c,ed,t);\n  if(k===t)h+=qTodayCard();\n', '  if(k!==t)for(const tr of T)h+=trackCard(tr,k,P,i,L,c,ed,t);\n')
rep('  if(k<=t)h+=`<label class="rough">', '  if(k===t)h+=mainTiles(P,i,L,c);\n  if(k<=t)h+=`<label class="rough">')
rep("(or Add to Home screen).</p>'}</div>`}", "(or Add to Home screen).</p>'}</div>`+sndBox()}")
q = open(SRC+'/v3q.js').read()
import re as _re
for fn in ['renderQuests','qPickHTML','qBoardHTML','qLineHTML','qNode','renderProgress']:
    a = s.index('function '+fn+'(')
    b = s.index('\nfunction ', a+10)+1
    s = s[:a] + s[b:]
rep('function qLevelHTML(n,i){', q + '\n' + open(SRC+'/v3prog.js').read() + '\nfunction qLevelHTML(n,i){')

# ===== V4: XP by stakes =====
rep("const lvCost=l=>3+Math.ceil(.7*l);", "const lvCost=l=>Math.min(57,4+Math.ceil(6.3*(l-1)));")
rep("""function baseTotals(){const c=cfg(),t=todayKey(),daily=[],by={mind:0,body:0,look:0};let tot=0;
  for(let k=c.start;k<=t;k=add(k,1)){const lv=logOf(k).lv||{};let n=0;for(const tr of T){const v=Math.max(0,Math.min(3,lv[tr.id]||0));by[tr.id]+=v;n+=v}tot+=n;daily.push([k,n,tot])}
  return{tot,daily,by}}""",
"""/* XP by stakes: Base is always 1 XP; a +1 or +2 is worth its plan's xp (1 to 4, default 1); White Room tasks add their xp to Mind */
const xpOfLv=(lv,ix)=>ix===0?1:Math.max(1,Math.min(4,Math.round(+(lv&&lv.xp)||1)));
function trackXP(k,id,v){if(v<2)return Math.max(0,v);const pt=planFor(k).tracks[id]||{};let x=0;for(let j=0;j<Math.min(3,v);j++)x+=xpOfLv(pt[LV[j]],j);return x}
function baseTotals(){const c=cfg(),t=todayKey(),daily=[],by={mind:0,body:0,look:0};let tot=0;
  for(let k=c.start;k<=t;k=add(k,1)){const lv=logOf(k).lv||{},dt={};let n=0,r=0;for(const tr of T){const v=Math.max(0,Math.min(3,lv[tr.id]||0)),x=trackXP(k,tr.id,v)+(tr.id==='mind'?Object.values(logOf(k).wr||{}).reduce((a,y)=>a+Math.max(0,Math.min(4,+y||0)),0):0);by[tr.id]+=x;dt[tr.id]=x;n+=x;r+=v}tot+=n;daily.push([k,n,tot,r,dt])}
  return{tot,daily,by}}""")
rep("today=daily.length?daily[daily.length-1][1]:0,i=info(t);", "today=daily.length?daily[daily.length-1][1]:0,todayR=daily.length?daily[daily.length-1][3]:0,i=info(t);")
rep('stroke-dasharray="${ringDash(tFrom)}" style="stroke-opacity:${tFrom?1:0}"', 'stroke-dasharray="${ringDash(from<tot?Math.max(0,todayR-1):todayR)}" style="stroke-opacity:${(from<tot?todayR-1:todayR)>0?1:0}"')
rep("${today?'+'+today+' today, '+today+' of 9 rungs':'Each rung adds 1'}", "${today?'+'+today+' XP today, '+todayR+' of 9 rungs':'Each rung shows its XP'}")
rep("const today=daily.length?daily[daily.length-1][1]:0,setR=()=>{if(ring){ring.setAttribute('stroke-dasharray',ringDash(today));ring.style.strokeOpacity=today?1:0}};",
    "const today=daily.length?daily[daily.length-1][1]:0,todayR=daily.length?daily[daily.length-1][3]:0,setR=()=>{if(ring){ring.setAttribute('stroke-dasharray',ringDash(todayR));ring.style.strokeOpacity=todayR?1:0}};")
rep('<span class="tag">${LN[ix]}</span>', '<span class="tag">${LN[ix]}<i class="rx">${xpOfLv(lv,ix)} XP</i></span>')
rep('</style>', '.rung .tag .rx{display:block;font:600 9.5px/1 var(--fd);font-style:normal;letter-spacing:.02em;opacity:.8;margin-top:4px;color:var(--ink)}\n.rung.on .tag .rx{opacity:.5}\n</style>')
# ===== V4: Mind rank =====
rep("pending=false;const t=todayKey();", "pending=false;MRC=null;const t=todayKey();")
# 11. JS module before boot
rep('mergeAdds();\n\nroute();', js + '\nmergeAdds();\n\nroute();')
open(P, 'w').write(s)

sw = open(REPO+'/sw.js').read()
assert "'baseplus-v10'" in sw
open(REPO+'/sw.js', 'w').write(sw.replace("'baseplus-v10'", "'baseplus-v19'"))

js_all = '\n'.join(re.findall(r'<script>(.*?)</script>', s, re.S))
open('/tmp/app.js', 'w').write(js_all)
r = subprocess.run(['node', '--check', '/tmp/app.js'], capture_output=True, text=True)
print('syntax', 'OK' if r.returncode == 0 else r.stderr[:800])
print('size', len(s))
