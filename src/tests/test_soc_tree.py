"""v34: the Social Dossier as a tree. Whole tree (6 branches, 20 sub-skill buds, capstone), branch views (leaves = abilities,
beads = bank challenges), rung states match socRung, future challenge text stays hidden, See on tree, no overflow at 380px."""
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import harness as H
H.APP=os.environ.get('APP',H.APP); H.DATA=os.environ.get('DATA',H.DATA)
from harness import sync_playwright
srv=H.serve(); repo=H.Repo(H.DATA)
soc=json.loads(repo.files['mind/social.json']); SUBS=[b for b in soc['subs']]; SK=soc['skills']
# a skill marked `like` stays locked until soc.like is set, and a sub-skill whose skills are all locked is locked too
AR={b['id']:b['ar'] for b in SUBS}; shut=lambda k: bool(k.get('like')) and not soc.get('like')
LK={b['id'] for b in SUBS if b.get('lock') or all(shut(k) for k in SK if k['sub']==b['id'])}
# the button between two linked skills needs a link across two branches: add one if the data has none today
OPEN=[k for k in SK if k['sub'] not in LK and not shut(k)]; BY={k['id']:k for k in SK}
if not any(k.get('after') in BY and AR[BY[k['after']]['sub']]!=AR[k['sub']] for k in OPEN):
    one=OPEN[0]; two=next(k for k in reversed(OPEN) if AR[k['sub']]!=AR[one['sub']]); two['after']=one['id']; repo.files['mind/social.json']=json.dumps(soc).encode()
J=lambda pg,e: pg.evaluate(e); bad=[]
def check(name,got,want):
    ok=got==want; print(('ok   ' if ok else 'FAIL ')+name,'got',got,'want',want)
    if not ok: bad.append(name)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/opt/pw-browsers/chromium'))
    ctx=b.new_context(viewport={'width':380,'height':900},timezone_id='Asia/Kolkata',service_workers='block')
    ctx.add_init_script("localStorage.setItem('baseplus.cfg',JSON.stringify({owner:'xfluffysnowfox',repo:'baseplus-data',branch:'main',token:'test',exp:'',skip:false}))")
    ctx.route('https://api.github.com/**', repo.handle)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.clock.install(time='2026-12-23T19:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{H.PORT}/#today'); pg.wait_for_timeout(3500); H.go(pg,'mind/social',4500)
    check('whole tree: branches',pg.locator('#stree g.sxa').count(),len(soc['areas']))
    check('whole tree: sub-skill buds',pg.locator('#stree circle.sxbd').count(),len(SUBS))
    check('whole tree: locked buds',pg.locator('#stree circle.sxbd.lk').count(),len(LK))
    check('whole tree: capstone at the crown',pg.locator('#stree g.sxc').count(),1)
    check('old ladder rows gone',pg.locator('#mdos .srow').count(),0)
    leaves=0; beads=0; mism=[]
    for a in soc['areas']:
        pg.locator(f'#stree g[data-sotree="{a["id"]}"]').dispatch_event('click'); pg.wait_for_timeout(250)
        n=pg.locator('#stree .sxl').count(); leaves+=n; beads+=pg.locator('#stree .sxbe').count()
        # each leaf's state class equals what the ladder rung logic says
        r=J(pg,"""(()=>{const x=socCalc(),NX=socNextOk(x),SK=socSk(),o=socD(),out=[];for(const el of document.querySelectorAll('#stree .sxl')){const k=el.querySelector('[data-sosk]').dataset.sosk,R=socRung(k,x,NX,SK,o),sub=(x.subs.find(b=>b.ks.includes(k))||{ks:[]}),nx=sub.ks.map(q=>socRung(q,x,NX,SK,o)).find(q=>!q.b&&!q.lk&&q.st!=='r-auto'),want=nx&&nx.k===k?'r-nx':R.st;if(!el.classList.contains(want))out.push(k+':'+want)}return out})()""")
        mism+=r
        check(a['n']+': no sideways overflow',J(pg,"document.documentElement.scrollWidth<=innerWidth"),True)
        pg.locator('#stree .sxbk').click(); pg.wait_for_timeout(200)
    check('leaves across all branches = abilities in open sub-skills',leaves,sum(1 for k in SK if k['sub'] not in LK))
    want_beads=J(pg,"(()=>{const SK=socSk(),o=socD(),lk=new Set(socCalc().subs.filter(b=>b.lock).map(b=>b.id));return Object.keys(SK).filter(k=>!SK[k].auto&&!lk.has(SK[k].sub)).reduce((s,k)=>s+socBeads(k).length,0)})()")
    check('beads = bank challenges (plus one-offs done)',beads,want_beads)
    check('bank challenges all shown',J(pg,"socBank().filter(b=>!socD().subs.find(s=>s.id===socSk()[b.sk].sub).lock).length")<=beads,True)
    check('leaf states match the rung rules',mism,[])
    # an ahead bead keeps its text hidden; a done bead shows it
    pg.locator('#stree g[data-sotree="friendship"]').dispatch_event('click'); pg.wait_for_timeout(250)
    ah=pg.locator('#stree .sxbe.ahead').first; ah.click(); pg.wait_for_timeout(250)
    txt=pg.locator('#sosheet').inner_text(); bid=ah.get_attribute('data-sobead').split('|')[1]
    btxt=next((x['t'] for x in soc['bank'] if x['id']==bid),'')
    check('ahead bead: text hidden',btxt[:40] in txt,False); check('ahead bead: says why',('stays hidden' in txt),True)
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    if pg.locator('#stree .sxbe.done').count():
        pg.locator('#stree .sxbe.done').first.click(); pg.wait_for_timeout(250)
        check('done bead: shows the task',len(pg.locator('#sosheet .dskd').first.inner_text())>20,True); pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    # cross-skill stub jumps to the other branch and marks the leaf
    for a in soc['areas']:
        if pg.locator('#stree .sxgo').count(): break
        if pg.locator('#stree .sxbk').count(): pg.locator('#stree .sxbk').click(); pg.wait_for_timeout(200)
        pg.locator(f'#stree g[data-sotree="{a["id"]}"]').dispatch_event('click'); pg.wait_for_timeout(250)
    st=pg.locator('#stree .sxgo').first; tgt=st.get_attribute('data-sotgo'); st.click(); pg.wait_for_timeout(300)
    check('stub jumps to the right branch',J(pg,"socTreeV"),J(pg,f"socSk()['{tgt}'].a"))
    check('stub marks the target leaf',pg.locator(f'#stree .sxl.on [data-sosk="{tgt}"]').count(),1)
    pg.locator('#stree .sxbk').click(); pg.wait_for_timeout(200)
    # keyboard: Enter on a branch opens it
    pg.locator('#stree g[data-sotree="leadership"]').focus(); pg.keyboard.press('Enter'); pg.wait_for_timeout(250)
    check('Enter opens a branch',J(pg,"socTreeV"),'leadership')
    pg.locator('#stree .sxbk').click(); pg.wait_for_timeout(200)
    # See on tree from today's card
    if pg.locator('[data-soseelad]').count():
        k=pg.locator('[data-soseelad]').first.get_attribute('data-soseelad'); pg.locator('[data-soseelad]').first.click(); pg.wait_for_timeout(400)
        check('See on tree opens the branch',J(pg,"socTreeV"),J(pg,f"socSk()['{k}'].a")); check('See on tree marks the leaf',pg.locator(f'#stree .sxl.on [data-sosk="{k}"]').count(),1)
        check('today leaf has a today bead',pg.locator('#stree .sxl.tod .sxbe.today').count(),1)
    else: print('note: no challenge set today, See on tree skipped')
    check('console errors',errs,[])
    b.close()
print('ALL OK' if not bad else 'FAILED: '+', '.join(bad))
sys.exit(1 if bad else 0)
