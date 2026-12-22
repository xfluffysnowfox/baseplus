import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
OUT='/tmp/shots_mr'; os.makedirs(OUT,exist_ok=True)
def J(pg,e): return pg.evaluate(e)
srv=serve()
def run(name,files,when,steps):
    repo=Repo(DATA)
    for k,v in files.items(): repo.files[k]=json.dumps(v).encode()
    with sync_playwright() as p:
        b,ctx,pg,errs=open_app(p,repo,fixed=when)
        pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(4000)
        steps(pg,repo)
        print(name,'ERRORS',[e for e in errs if 'vibrate' not in e]); b.close()
    return repo
# 1: fresh, Dec 10
def s1(pg,repo):
    print('calc',J(pg,"(()=>{const m=mindRank();return [m.cur,m.r,m.passed,m.eb,m.cov.pct]})()"),'linked',J(pg,"linkedRank()"))
    pg.click('#t-mind'); pg.wait_for_timeout(4500); pg.click('[data-x13me]'); pg.wait_for_timeout(400)
    c=pg.locator('.mrk'); c.scroll_into_view_if_needed(); pg.wait_for_timeout(500); c.screenshot(path=OUT+'/mrk-fresh.png')
    print('card',J(pg,"document.querySelector('.mrk').innerText.replace(/\\n+/g,' | ')"))
run('fresh',{},'2026-12-10T21:00:00+05:30',s1)
# 2: 2 levels passed + 50% coverage -> D; Hunter E holds it
ps=json.load(open(DATA+'/panels/state.json'))
ps['syl']={'emt':{f'L{i}':True for i in range(1,6)},'em':{'1':True,'2-5':True,'6':True}}
qs=json.load(open(DATA+'/quests/state.json'))
qs['lines']['8']['lv']={'0':{'s':'2026-12-09','ok':'2026-12-09'},'1':{'s':'2026-12-10','ok':'2026-12-10'}}
def s2(pg,repo):
    print('calc',J(pg,"(()=>{const m=mindRank();return [m.cur,m.r,m.passed,m.cov.pct]})()"),'linked',J(pg,"linkedRank()"))
    pg.wait_for_timeout(3500)
    st=json.loads(repo.files.get('panels/state.json',b'{}'))
    print('saved mrank',st.get('mrank'))
    pg.click('#t-mind'); pg.wait_for_timeout(4500); pg.click('[data-x13me]'); pg.wait_for_timeout(400)
    c=pg.locator('.mrk'); c.scroll_into_view_if_needed(); pg.wait_for_timeout(500); c.screenshot(path=OUT+'/mrk-held.png')
    print('card',J(pg,"document.querySelector('.mrk').innerText.replace(/\\n+/g,' | ')"))
r=run('D held by Hunter E',{'panels/state.json':ps,'quests/state.json':qs},'2026-12-10T21:00:00+05:30',s2)
# 3: Hunter C, Mind D -> Shadow shows held at D
sh=json.load(open(DATA+'/shadow/state.json')); sh['rank']='C'
ps3=dict(ps); ps3['mrank']={'r':'D','at':'2026-12-10'}
def s3(pg,repo):
    print('linked',J(pg,"linkedRank()"),'shS rank',J(pg,"shS().rank"))
    go(pg,'shadow/status',5500)
    c=pg.locator('#x-rank'); c.scroll_into_view_if_needed(); pg.wait_for_timeout(400); pg.screenshot(path=OUT+'/shadow-held.png')
    print('idc',J(pg,"document.querySelector('#x-rank').innerText.replace(/\\n+/g,' | ')"))
run('Hunter C held by Mind D',{'panels/state.json':ps3,'quests/state.json':qs,'shadow/state.json':sh},'2026-12-10T21:00:00+05:30',s3)
# 4: Dec 16: score boxes for past papers; save one
def s4(pg,repo):
    go(pg,'mind/study',4500)
    ex=pg.locator('#x-papers'); ex.scroll_into_view_if_needed(); pg.wait_for_timeout(500); ex.screenshot(path=OUT+'/scores-before.png')
    ids=J(pg,"[...document.querySelectorAll('[data-exsave]')].map(b=>b.dataset.exsave)"); print('boxes',ids)
    i=ids[0].split('|')[2]
    pg.fill('#exs-'+i,'70'); pg.fill('#exm-'+i,'80'); pg.locator(f'[data-exsave$="|{i}"]').click(); pg.wait_for_timeout(3500)
    print('results',J(pg,"mResults()"),'eb',J(pg,"mindRank().eb"))
    ex=pg.locator('#x-papers'); ex.scroll_into_view_if_needed(); pg.wait_for_timeout(500); ex.screenshot(path=OUT+'/scores-after.png')
    print('pending',list(json.loads(repo.files.get('mind/results.json',b'{}')).keys()))
run('scores',{'mind/results.json':{'items':[]}},'2026-12-16T20:00:00+05:30',s4)
