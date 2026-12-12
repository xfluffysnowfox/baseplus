import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
def J(pg,e): return pg.evaluate(e)
srv=serve()
D=DATA
pc=json.load(open(D+'/panels/content.json'))
ps=json.load(open(D+'/panels/state.json')); ps['syl']={s['id']:{u[0]:True for u in s['u']} for s in pc['mind']['syllabus']}
qs=json.load(open(D+'/quests/state.json'))
ok=lambda d:{'s':d,'ok':d}
qs['lines']['8']['lv']={'0':ok('2026-12-09'),'1':ok('2026-12-10')}
qs['lines']['2']={'st':'active','lv':{'0':ok('2026-12-09'),'1':ok('2026-12-10')},'at':'2026-12-09','via':'ayanokoji'}
res={'items':[{'n':'ED','d':'2026-12-07','score':80,'max':100,'k':'compre','sem':'2026-27 I','at':'2026-12-09'}]}
sh=json.load(open(D+'/shadow/state.json')); sh['rank']='S'
for nlv in (2,3):
    wr=json.load(open(D+'/mind/whiteroom.json'))
    for t in wr['ladder']['traits'][:nlv]: t['lv']=1
    repo=Repo(D)
    for k,v in {'panels/state.json':ps,'quests/state.json':qs,'mind/results.json':res,'mind/whiteroom.json':wr,'shadow/state.json':sh}.items(): repo.files[k]=json.dumps(v).encode()
    # since Dec 12 coverage counts lectures still remembered: review every unit the day before
    repo.files['log/2026-12-19.json']=json.dumps({'lv':{'mind':1},'rv':{s['id']+'|'+u[0]:1 for s in pc['mind']['syllabus'] for u in s['u']}}).encode()
    with sync_playwright() as p:
        b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-20T21:00:00+05:30')
        pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(4500)
        m=J(pg,"(()=>{const m=mindRank();return [m.cur,m.need[2][1].map(x=>(x[0]?'✓ ':'· ')+x[1])]})()")
        print(nlv,'traits at L1 -> Mind rank',m[0],'(expect',('D' if nlv<3 else 'C')+')'); print('   C rows',m[1])
        print('   ERRORS',[e for e in errs if 'vibrate' not in e]); b.close()
