set -e
cd "$(dirname "$0")"
python3 - <<'PY'
p=open('panels.js').read()
a=p.index('/* ---- Mind ---- */'); b=p.index('/* ARISE, rank-up and Gate cleared: each plays once */')
p=p[:a]+open('v3panels.js').read()+'\n'+p[b:]
old="    if('IntersectionObserver' in window){pIO=pIO||new IntersectionObserver(es=>{for(const e of es)e.target.dataset.vis=e.isIntersecting?1:0;pHeroes()},{threshold:.05});pIO.observe(box)}}}"
p=p.replace(old,"    if('IntersectionObserver' in window){pIO=pIO||new IntersectionObserver(es=>{for(const e of es)e.target.dataset.vis=e.isIntersecting?1:0;pHeroes()},{threshold:.05});pIO.observe(box)}}\n  pGlow(which)}")
old="  for(const a of C.arena)L.push(a.img);L.push(C.mind.psy.img);for(const g of C.shadow.gates)L.push(g.img);"
p=p.replace(old,old+"\n  const X=[];if(C.mind.glow)X.push(C.mind.glow);if(C.shadow.glow)X.push(C.shadow.glow);const m=C.main||{},q=C.quests||{};if(m.bg)L.splice(0,0,m.bg+'.webp');if(q.bg)L.push(q.bg+'.webp');for(const k in q.loops||{})L.push(q.loops[k]+'.webp');L.push(...X);")
p=p.replace("const want=view===w&&!document.hidden&&box.dataset.vis!=='0'&&!PCALM();","const want=view===w&&!document.hidden&&box.dataset.vis!=='0'&&!PCALM()&&!vAsleep;")
p=p.replace("function shScene(cls,html,ed){","function shScene(cls,html,ed){SFX.play(cls==='arise'?'arise':cls==='rankup'?'rank':'ko');")
assert p.count('pGlow(which)')==1 and p.count("SFX.play(cls===")==1 and p.count('const X=[]')==1
open('panels_v3.js','w').write(p)
PY
python3 inject.py
