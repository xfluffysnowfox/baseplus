"""Rust engine parity: the app's ledger matches the reference model day by day over 91 days
(8 weeks of 85% warm-up, then the proposal's month: strong week, exam week, 3 sick days, lazy weekend, skipped week, recovery).
Missed-Base costs are switched off here because the model predates them; test_rust_rules.py covers them."""
import sys,os,json,shutil,random,datetime; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
import rust_model as M
D0=datetime.date(2026,9,7)  # model day -55, a Monday
def dk(d): return (D0+datetime.timedelta(days=d+55)).isoformat()
# ---- reference model without the course pool (the app banks it here: no course tags)
class NullPool:
    debt=0.0; repaid_today=0.0; rust_today=0.0; hist=[]; last=None; B_ref=0.0
    def step(self,*a,**k): pass
    def built(self,d): return 0
    def retention(self): return 1.0
st=M.State(prior_xp=0.0,n_units=1); st.pools['course']=NullPool(); rng=random.Random(7); specs=[]
for day in range(-55,1):
    done={}
    for tr in ('mind','body','look'):
        lv=0
        for j in range(3):
            if rng.random()<0.85: lv=j+1
            else: break
        done[tr]=lv
    done['wr']=rng.random()<0.85
    specs.append(dict(day=day,done=done,kind='normal'))
import scenario
specs+= [dict(s) for s in scenario.scenario_days()]
rows=[]
for sp in specs:
    d=sp['day'];wd=(d-1)%7
    r=M.run_day(st,d,wd,sp['done'],kind=sp.get('kind','normal'),sick=sp.get('sick',False),paper=sp.get('paper',False),course_ops=None)
    rows.append(r)
# ---- app data
OUT='/tmp/rdata'; shutil.rmtree(OUT,ignore_errors=True); shutil.copytree(DATA,OUT,ignore=shutil.ignore_patterns('.git'))
for sub in ('plan','log','runs','sunday'):
    for f in os.listdir(os.path.join(OUT,sub)) if os.path.isdir(os.path.join(OUT,sub)) else []: os.remove(os.path.join(OUT,sub,f))
S=json.load(open(OUT+'/meta/settings.json')); S['start']=dk(-55)
S['rust']={'start':dk(-55),'miss':[0,0,0]}
S['look']={'b':{'t':'Look Base','in':'doses','doses':['Minoxidil, morning']},'p1':{'t':'Night routine','xp':1},'p2':{'t':'+1 and food','xp':2}}
json.dump(S,open(OUT+'/meta/settings.json','w'))
C=json.load(open(OUT+'/panels/content.json')); C['mind']['exams']=[{'n':'X','d':dk(d),'k':'compre','sem':'t'} for d in (9,11,13)]; C['mind']['syllabus']=[]
json.dump(C,open(OUT+'/panels/content.json','w'))
NOCOURSE=['none']
def rung(t,xp,sk,rest=False):
    o={'t':t,'xp':xp,'sk':sk}
    if rest: o['rest']=True
    return o
for sp in specs:
    d=sp['day'];wd=(d-1)%7;pl=M.plan_for(wd,sp.get('kind','normal'),True)
    P={'label':'model day %d'%d}
    for tr in ('mind','body','look'):
        L={}
        for j,(xp,tags,rest) in enumerate(pl[tr]):
            sk=tags if tags else (NOCOURSE if tr!='look' else ['none'])
            if tags==['course']: sk=NOCOURSE
            L[['b','p1','p2'][j]]=rung('%s %d'%(tr,j),max(1,xp),sk,rest)
        P[tr]=L
    json.dump(P,open(f'{OUT}/plan/{dk(d)}.json','w'))
    lv={}
    for tr in ('mind','body','look'):
        v=sp['done'].get(tr,0)
        if tr=='body' and pl['body'][0][2]: v=0
        if v: lv[tr]=v
    Lg={'lv':lv}
    if pl['wr'] and sp['done'].get('wr'): Lg['wr']={'w':2}
    if sp.get('sick'): Lg['sick']={'k':'fever'}
    json.dump(Lg,open(f'{OUT}/log/{dk(d)}.json','w'))
# ---- run the app
srv=serve(); repo=Repo(OUT)
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed=dk(36)+'T18:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(4500)
    app=pg.evaluate("rust().rows.map(r=>({k:r.k,rx:r.rx,rust:r.rust,rep:r.rep,rank:r.rank,hold:r.hold,life:r.life}))")
    RK='EDCBAS'
    bad=0;worst=0
    for r,a in zip(rows,app):
        dr=abs(r['rank_xp']-a['rx']);worst=max(worst,dr)
        if dr>1e-6 or abs(r['rust']-a['rust'])>1e-6 or abs(r['repaid']-a['rep'])>1e-6 or r['rank']!=RK[a['rank']] or r['hold']!=a['hold']:
            bad+=1
            if bad<=8: print('DIFF',a['k'],'model',round(r['rank_xp'],3),round(r['rust'],3),round(r['repaid'],3),r['rank'],r['hold'],'| app',round(a['rx'],3),round(a['rust'],3),round(a['rep'],3),RK[a['rank']],a['hold'])
    print('days',len(app),'model',len(rows),'mismatched',bad,'worst Rank XP gap',round(worst,6))
    last=app[-1]; print('end: app rx',round(last['rx'],2),'model',round(rows[-1]['rank_xp'],2),'life',last['life'])
    real=[e for e in errs if 'vibrate' not in e]; print('ERRORS',real); b.close()
assert len(rows)==91 and len(app)>=91 and not bad,'the app and the model disagree'
assert sum(r['rust'] for r in rows)>20 and sum(r['repaid'] for r in rows)>5 and max(r['hold'] for r in rows)==6 and any(a['rank']=='C' and b['rank']=='D' for a,b in zip(rows,rows[1:])),'the month has to rust, win back and drop a rank after its hold, or it proves nothing'
assert not real,real
print('OK')
