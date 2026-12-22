"""v52: Quests and Progress in the new design. One mission with one filled button, log, undo, attempt a pass, lines and level pages,
start and park, cast, titles, contests; Progress builds one tab at a time and the level card still counts up."""
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
bad=[]
def check(n,ok,got=''):
    print(('ok   ' if ok else 'FAIL ')+n,got if not ok else '')
    if not ok: bad.append(n)
srv=serve(); D0='2026-12-22'
def start(p,st=None,fixed=D0+'T10:00:00+05:30',files=None):
    repo=Repo(DATA)
    if st: repo.files['quests/state.json']=json.dumps(st).encode()
    for k,v in (files or {}).items(): repo.files[k]=json.dumps(v).encode()
    b,ctx,pg,errs=open_app(p,repo,fixed=fixed); pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3500); return repo,b,pg,errs
Q=lambda repo: json.loads(repo.files['quests/state.json'])
real=lambda errs:[e for e in errs if 'vibrate' not in e and 'instagram' not in e and 'localStorage' not in e]
seed=lambda **k: dict(dict(on=True,chars=[{'id':'ayanokoji','at':'2026-12-09'}],hall=[],rel=[],log=[],plays={},lines={'8':{'st':'active','at':'2026-12-09','via':'ayanokoji','lv':{'0':{'s':'2026-12-09','p':2,'pl':[{'k':'2026-12-20','d':1},{'k':'2026-12-21','d':1}]}}}}),**k)
with sync_playwright() as p:
    repo,b,pg,errs=start(p,seed()); n=lambda s: pg.locator(s).count(); txt=lambda s: pg.locator(s).first.inner_text(); J=pg.evaluate
    go(pg,'quests/active',900); fill=lambda: n('#v-quests .x-btn:not(.q)')
    check('one mission, one filled button',n('.x-mis')==1 and fill()==1 and n('.x-pips .d')==2,(n('.x-mis'),fill()))
    J("document.querySelector('.x-fold').open=true"); pg.wait_for_timeout(100)
    pg.click('[data-qlog]'); pg.wait_for_timeout(300); check('Log today adds one',n('.x-pips .d')==3); check('a fold stays open after a render',J("document.querySelector('.x-fold').open"))
    pg.click('[data-qundo]'); pg.wait_for_timeout(300); check('Undo takes it back',n('.x-pips .d')==2)
    pg.click('[data-qlogn]'); pg.wait_for_timeout(300); pg.fill('#sh-i' if n('#sh-i') else '#sheet input','12'); pg.click('#sh-yes'); pg.wait_for_timeout(400)
    check('at the target Attempt pass is the filled button','Attempt pass' in txt('#v-quests .x-btn:not(.q)') and fill()==1,txt('.x-mis'))
    pg.click('[data-qtry]'); pg.wait_for_timeout(300); pg.click('#sh-yes'); pg.wait_for_timeout(300); check('the pass sheet opens',pg.locator('#qa').is_visible()); pg.click('#qa-x')
    go(pg,'quests/lines',900); N=n('.x-line'); check('Lines shows every open line, the running one first',N==5 and 'Running' in txt('.x-line'),(N,txt('.x-line'))); check('the bar shows the slots','1 of 1' in txt('#x13bar'))
    check('line pictures load',J("[...document.querySelectorAll('.x-line img')].every(i=>i.naturalWidth>0)"))
    go(pg,'quests/8',700); check('a line page lists its levels',n('.x-lvr')==6 and n('.x-lvr.lk')==5,(n('.x-lvr'),n('.x-lvr.lk')))
    go(pg,'quests/8/1',500); check('a locked level says what opens it','Opens when you pass' in txt('.x-mis') and n('[data-qtry],[data-qstart]')==0,txt('.x-mis')[:200])
    pg.click('#x13bar h1 a'); pg.wait_for_timeout(400); check('the title leads one step up',J("location.hash")=='#quests/8')
    go(pg,'quests/1/0',500); pg.click('[data-qstart]'); pg.wait_for_timeout(600); check('a full slot stops a new line',(Q(repo)['lines'].get('1') or {}).get('st')!='active')
    pg.keyboard.press('Escape'); J("document.querySelector('#sh-no')?.click();document.querySelector('#sh-yes')?.click()"); pg.wait_for_timeout(300)
    go(pg,'quests/cast',900); check('Cast: one open, three locked',n('.x-cast button')==4 and n('.x-cast .lk')==3)
    J("document.querySelector('.x-cast').scrollLeft=300"); J('render()'); check('the swipe position stays after a render',J("document.querySelector('.x-cast').scrollLeft")>200)
    check('no release button on a weekday',n('[data-qrel]')==0); go(pg,'quests/titles',700); check('Titles lists every line',n('.x-ttl')==14 and n('.x-ttl.got')==0,n('.x-ttl'))
    for t,s in (('rank','.p-stage'),('rust','.x-wk'),('stats','.pgbars'),('flow','.x-sec')):
        go(pg,'progress/'+t,500); check('Progress '+t+' builds its own parts',n(s)>0 and all(n(x)==0 for x in ('.p-stage','.x-wk','.pgbars') if x!=s))
    go(pg,'progress/stats',400); pg.locator('.cell:not([disabled])').first.click(); pg.wait_for_timeout(500); check('a day in the weeks grid opens it',J("location.hash")=='#today')
    pg.wait_for_timeout(3500); check('the log is saved',Q(repo)['lines']['8']['lv']['0']['p']==14,Q(repo)['lines']['8']['lv']['0']); check('no errors',not real(errs),errs[:4]); b.close()
    # a line with a check due, a second level open, on a Sunday
    s=seed(); s['lines']['8']['lv']={'0':{'s':'2026-11-01','ok':'2026-11-20','ret':'2026-12-14'},'1':{'s':'2026-12-01','p':3}}; s['lines']['1']={'st':'parked','at':'2026-11-01','via':'ayanokoji','lv':{'0':{'s':'2026-11-01','ok':'2026-11-10'}}}
    repo,b,pg,errs=start(p,s,'2026-12-20T10:00:00+05:30'); n=lambda s: pg.locator(s).count(); txt=lambda s: pg.locator(s).first.inner_text()
    go(pg,'quests/active',900); check('the check comes first and holds the filled button',n('.x-mis')==2 and 'Retention check' in txt('.x-mis') and n('#v-quests .x-mis .x-btn:not(.q)')==1 and pg.locator('[data-qtry$="|r"]').count()==1,txt('.x-mis')[:150])
    go(pg,'quests/8',500); check('a line with a passed level can be parked',n('[data-qpark]')==1); go(pg,'quests/1',500); check('a parked line can be resumed',n('[data-qresume]')==1)
    go(pg,'quests/cast',500); check('Sunday shows Release',n('[data-qrel]')==1); check('no errors on Sunday',not real(errs),errs[:4]); b.close()
    # forecasts, and a contest on a Sunday
    s=seed(lines={'2':{'st':'active','at':'2026-11-01','via':'ayanokoji','lv':{'0':{'s':'2026-11-01','ok':'2026-12-10'},'1':{'s':'2026-11-01','ok':'2026-12-11'},'2':{'s':'2026-11-01','ok':'2026-12-11'},'3':{'s':'2026-12-12','fc':[]}}}})
    op={'found':[{'id':'zz','name':'Test Hack','organiser':'Test Club','why':'A test.','incentive':'A medal','travel':'None','url':'https://example.com/','added':'2026-12-20','deadline':'2026-12-22','rounds':[{'kind':'online','date':'2026-12-27'},{'kind':'offline','date':'2027-01-10'}]}],'seen':[],'blackout':[]}
    repo,b,pg,errs=start(p,s,'2026-12-20T10:00:00+05:30',{'scout/opps.json':op,'scout/mine.json':{}}); n=lambda s: pg.locator(s).count(); txt=lambda s: pg.locator(s).first.inner_text()
    go(pg,'quests/active',900); check('a forecast level opens its page',n('.x-mis a.x-btn[href="#quests/2/3"]')==1); check('a contest waits on Sunday',n('.x-con')==1 and 'closes in 2 days' in txt('.x-con'),n('.x-con'))
    pg.click('[data-sco="in|zz"]'); pg.wait_for_timeout(200); pg.fill('[data-scf="track"]','Robots'); pg.click('[data-sco="save|zz"]'); pg.wait_for_timeout(400); check('I\'m in makes it his contest',n('.x-con li')==3 and 'Robots' in txt('.x-con'),n('.x-con li'))
    pg.click('[data-sco="reg|zz"]'); pg.wait_for_timeout(300); check('and he can register',n('.x-con li.done')==1)
    go(pg,'quests/2/3',500); pg.fill('#qf-t','It rains'); pg.fill('#qf-p','70'); pg.click('[data-qfadd]'); pg.wait_for_timeout(300); check('a forecast is added',n('[data-qfr]')==2)
    pg.click('[data-qfr$="|1"]'); pg.wait_for_timeout(300); check('and resolved, with a Brier score','Brier 0.09' in txt('.x-mis') and n('[data-qfu]')==1,txt('.x-mis')[-300:]); check('no errors with contests',not real(errs),errs[:4]); b.close()
    # nobody chosen yet
    repo,b,pg,errs=start(p,seed(chars=[],lines={})); n=lambda s: pg.locator(s).count()
    go(pg,'quests/active',900); check('with nobody chosen, Active shows the cast',n('.x-cast button')==4 and n('.x-cast .lk')==0); go(pg,'quests/lines',400); check('and Lines points to it',n('.x-mis a')==1)
    check('no errors when fresh',not real(errs),errs[:4]); b.close()
print('ALL OK' if not bad else 'FAILED: '+', '.join(bad)); sys.exit(1 if bad else 0)
