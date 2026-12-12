"""Rust rules beyond the reference model: missed-Base costs, the one-slip chain, paper/rest/skip/sick cover, sick caps,
sun marks with the Sunscreen box, the Hunter licence, the Rank XP floor, the fresh start, Penalty Zone and the forecast."""
import sys,os,json,shutil,datetime; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
D=lambda s:datetime.date.fromisoformat(s)
def K(d0,n): return (D(d0)+datetime.timedelta(days=n)).isoformat()
FULL={'mind':1,'body':1,'look':1}
LOOK={'b':{'t':'Doses and sunscreen','in':'doses','doses':['Minoxidil, morning','Minoxidil, night','Finasteride','Sunscreen, morning']},'p1':{'t':'Night routine','xp':1},'p2':{'t':'Food','xp':2}}
def build(start,logs,plans=None,rust=None,exams=None,shadow=None,look=LOOK):
    OUT='/tmp/rdata2'; shutil.rmtree(OUT,ignore_errors=True); shutil.copytree(DATA,OUT,ignore=shutil.ignore_patterns('.git'))
    for sub in ('plan','log','runs','sunday'):
        d=os.path.join(OUT,sub)
        if os.path.isdir(d):
            for f in os.listdir(d): os.remove(os.path.join(d,f))
        else: os.makedirs(d)
    S=json.load(open(OUT+'/meta/settings.json')); S['start']=start; S['rust']=dict({'start':start},**(rust or {})); S['look']=look
    json.dump(S,open(OUT+'/meta/settings.json','w'))
    C=json.load(open(OUT+'/panels/content.json')); C['mind']['exams']=[{'n':'X','d':x,'k':'compre','sem':'t'} for x in (exams or [])]; C['mind']['syllabus']=[]
    json.dump(C,open(OUT+'/panels/content.json','w'))
    if shadow is not None:
        Sh=json.load(open(OUT+'/shadow/state.json')); Sh.update(shadow); json.dump(Sh,open(OUT+'/shadow/state.json','w'))
    for k,L in logs.items(): json.dump(L,open(f'{OUT}/log/{k}.json','w'))
    for k,P in (plans or {}).items(): json.dump(P,open(f'{OUT}/plan/{k}.json','w'))
    return OUT
RES=[]
def check(name,got,want):
    ok=got==want if not callable(want) else want(got)
    RES.append(ok); print(('PASS ' if ok else 'FAIL ')+name+': '+json.dumps(got)+('' if ok else '  (wanted '+(json.dumps(want) if not callable(want) else 'a match')+')'))
def run(out,at,expr):
    repo=Repo(out)
    with sync_playwright() as p:
        b,ctx,pg,errs=open_app(p,repo,fixed=at)
        pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(4000)
        r=pg.evaluate(expr); e=[x for x in errs if 'vibrate' not in x]; b.close()
    if e: print('ERRORS',e)
    return r
srv=serve()
S0='2027-01-04'  # a Monday
# 1. Missed Base costs: Body missed Tue (1st, comes back Wed), Thu (4), Fri (6), Sat (nothing more); Mind and Look always done
logs={K(S0,i):{'lv':dict(FULL),'dose':{'look':[1,1,1,1]}} for i in range(0,8)}
for i in (1,3,4,5): logs[K(S0,i)]['lv'].pop('body')
out=build(S0,logs)
r=run(out,K(S0,8)+'T09:00:00+05:30',"(()=>{const x=rust();return{miss:x.rows.slice(0,8).map(z=>z.missC),rep:x.rows.slice(0,8).map(z=>z.rep),blost:x.blost,bdebt:x.bdebt.body,rx:x.rx,life:x.life,run:stats().run,miss_:stats().miss}})()")
check('missed-Base costs by day (Mon..Mon)',r['miss'],[0,2,0,4,6,0,0,0])
check('first miss comes back with the next Body XP (Wed)',r['rep'][2],2)
check('lost for good',r['blost'],10)
check('Rank XP = lifetime - lost',round(r['rx'],6),r['life']-10)
check('chain broken by the 2nd slip in the week, new chain since Sun',r['run'],2)
# 2. Every other day in all three tracks for a week: 3 misses per track -> 2 back + 4 + 6 lost each
logs={}
for i in range(0,7):
    logs[K(S0,i)]={'lv':dict(FULL) if i%2==0 else {},'dose':{'look':[1,1,1,1] if i%2==0 else [0,0,0,0]}}
logs[K(S0,7)]={'lv':dict(FULL),'dose':{'look':[1,1,1,1]}}
out=build(S0,logs)
r=run(out,K(S0,8)+'T09:00:00+05:30',"(()=>{const x=rust();return{blost:x.blost,bd:x.bdebt,sun:x.sun,slips:stats().status}})()")
check('every other day: lost for good',r['blost'],30)
check('every other day: the three first misses came back',r['bd'],{'mind':0,'body':0,'look':0})
check('every other day: 3 sun marks',r['sun'],3)
# 3. Cover: paper day (Body, Look), rest day (Body), skip, fever (all), injury (Body)
plans={K(S0,2):{'body':{'b':{'t':'Rest day','rest':True}}}}
logs={K(S0,i):{'lv':dict(FULL),'dose':{'look':[1,1,1,1]}} for i in range(0,8)}
logs[K(S0,1)]={'lv':{'mind':1},'dose':{'look':[0,0,0,1]}}                 # paper: Body and Look covered
logs[K(S0,2)]={'lv':{'mind':1,'look':1},'dose':{'look':[1,1,1,1]}}         # rest day: Body covered
logs[K(S0,3)]={'lv':{'mind':1,'look':1},'skip':{'body':'why'},'dose':{'look':[1,1,1,1]}}  # skip
logs[K(S0,4)]={'lv':{},'sick':{'k':'fever'}}                                 # fever: all covered, no sun mark
logs[K(S0,5)]={'lv':{'mind':1,'look':1},'sick':{'k':'injury','part':'ankle'},'dose':{'look':[1,1,1,1]}}  # injury: Body covered
out=build(S0,logs,plans=plans,exams=[K(S0,1)])
r=run(out,K(S0,8)+'T09:00:00+05:30',"(()=>{const x=rust();return{miss:x.rows.slice(0,8).map(z=>z.missC),sun:x.sun,run:stats().run,frz:x.rows.slice(0,8).map(z=>z.frz)}})()")
check('paper, rest, skip, fever and injury cost nothing',r['miss'],[0]*8)
check('no sun mark on the fever day',r['sun'],0)
check('chain unbroken',r['run'],8)
check('fever and injury freeze clocks',r['frz'],[None,None,None,None,'fever','injury',None,None])
# 4. Sick caps: 12 fever days in a row -> 10 frozen; the rest still cover misses
logs={K(S0,i):{'lv':dict(FULL),'dose':{'look':[1,1,1,1]}} for i in range(0,3)}
for i in range(3,15): logs[K(S0,i)]={'lv':{},'sick':{'k':'fever'}}
out=build(S0,logs)
r=run(out,K(S0,15)+'T09:00:00+05:30',"(()=>{const x=rust();return{frz:x.rows.slice(3,15).map(z=>!!z.frz),miss:x.rows.slice(3,15).reduce((a,z)=>a+z.missC,0)}})()")
check('only 10 fever days in a row freeze clocks',r['frz'],[True]*10+[False,False])
check('every declared sick day still covers the Bases',r['miss'],0)
# 5. Sunscreen box: Base ticked without sunscreen = sun mark; sunscreen ticked without Base = no mark
logs={K(S0,0):{'lv':dict(FULL),'dose':{'look':[1,1,1,0]}},K(S0,1):{'lv':{'mind':1,'body':1},'dose':{'look':[0,0,0,1]}},K(S0,2):{'lv':dict(FULL),'dose':{'look':[1,1,1,1]}}}
out=build(S0,logs)
r=run(out,K(S0,3)+'T09:00:00+05:30',"(()=>{const x=rust();return x.rows.slice(0,3).map(z=>z.sunC)})()")
check('sun marks follow the Sunscreen box',r,[0.25,0,0])
# 6. Hunter licence: one hard Body session, then 50 days idle -> lapsing 14, lapsed 21, dropped 42; a pass after the drop resets it
plans={K(S0,0):{'body':{'b':{'t':'Base','sk':['FLX','TEC']},'p1':{'t':'Squats and pull-ups','xp':3,'sk':['STR']},'p2':{'t':'Sprints','xp':2,'sk':['AGI']}}}}
logs={K(S0,0):{'lv':{'mind':1,'body':3,'look':1},'dose':{'look':[1,1,1,1]}}}
for i in range(1,51): logs[K(S0,i)]={'lv':{'mind':1,'body':1,'look':1},'dose':{'look':[1,1,1,1]}}
out=build(S0,logs,plans=plans,shadow={'v':1,'rank':'C'})
r=run(out,K(S0,51)+'T09:00:00+05:30',"(()=>{const x=rust(),R=x.rows;const at=n=>R[n].lic+(R[n].drops?':'+R[n].drops:'');return{d13:at(13),d14:at(14),d21:at(21),d42:at(42),d50:at(50),h:hunterLic(),link:linkedRank().h}})()")
check('licence valid on day 13',r['d13'],'valid')
check('lapsing at 14 days idle',r['d14'],'lapsing')
check('lapsed at 21',r['d21'],'lapsed')
check('dropped at 42',r['d42'],lambda v:v.endswith(':1'))
check('Hunter Rank C drops to D',[r['h']['eff'],r['h']['st']],['D','dropped'])
check('rank gates use the dropped rank',r['link'],'D')
out=build(S0,logs,plans=plans,shadow={'v':1,'rank':'C','licence':{'passed':K(S0,50)}})
r=run(out,K(S0,51)+'T09:00:00+05:30',"hunterLic()")
check('a test passed after the drop restores the rank',[r['eff'],r['st']],lambda v:v[0]=='C' and v[1]!='dropped')
# 7. Rank XP never goes below 0, and nothing before rust.start is billed (fresh start)
logs={K(S0,0):{'lv':{'mind':1}}}
for i in range(1,20): logs[K(S0,i)]={'lv':{}}
out=build(S0,logs)
r=run(out,K(S0,20)+'T09:00:00+05:30',"Math.min(...rust().rows.map(z=>z.rx))")
check('Rank XP floor',r,0)
out=build(S0,logs,rust={'start':K(S0,14)})
r=run(out,K(S0,15)+'T09:00:00+05:30',"(()=>{const x=rust();return{before:x.rows.slice(0,14).reduce((a,z)=>a+z.missC+z.sunC,0),start:x.rows[14].missC}})()")
check('days before rust.start cost nothing',r['before'],0)
check('rust.start day itself counts',r['start'],6)
# 8. Penalty Zone: yesterday's Mind and Look missed -> both in the zone until today's Base
logs={K(S0,0):{'lv':{'body':1},'dose':{'look':[0,0,0,0]}},K(S0,1):{'lv':{'look':1},'dose':{'look':[1,1,1,1]}}}
out=build(S0,logs)
r=run(out,K(S0,1)+'T09:00:00+05:30',"rPZone()")
check('Penalty Zone lists the tracks still owed',r,['mind'])
# 9. Pay back a third: a token session after a gap resets the timer only partly (Build: grace 10 days)
def bplan(tag_base='build',tag_p1='build'):
    return {'mind':{'b':{'t':'Build base','sk':[tag_base]},'p1':{'t':'Build session','xp':3,'sk':[tag_p1]}}}
def pay_case(days_lv,plan_fn=lambda i:bplan(),rust=None):
    plans={K(S0,i):plan_fn(i) for i in range(0,71)}
    logs={K(S0,i):{'lv':({'mind':days_lv(i)} if days_lv(i) else {})} for i in range(0,70)}
    out=build(S0,logs,plans=plans,rust=rust)
    return run(out,K(S0,70)+'T09:00:00+05:30',"(()=>{const p=rust().pools.build;return{debt:p.debt,last:p.last,miss:p.miss,rows:rust().rows.length}})()")
TOK={38,47,56,65}
up=lambda i:2 if i<30 else 0
r=pay_case(lambda i:up(i) or (1 if i in TOK else 0))
check('token every 9 days after a daily-planned gap: Build still fades',r['debt'],lambda v:v>0.5)
r0=pay_case(lambda i:up(i) or (1 if i in TOK else 0),rust={'pay':{'f':0,'s':0}})
check('without the rule the same tokens hold Build forever',r0['debt'],0)
r=pay_case(lambda i:up(i) or (2 if i==38 else 0))
check('one real session after 8 missed planned days resets the timer only partly (9 -> 5.6 days)',round(r['last'],3),32.375)
r=pay_case(lambda i:up(i) or (2 if i in (38,39,40) else 0))
check('three real sessions pay back a third: timer fully reset on day 40',r['last'],40)
r=pay_case(lambda i:2 if i<30 else 1)
check('the Base every day keeps Build from fading',[r['debt'],r['last']],[0,69])
r=pay_case(lambda i:up(i) or (1 if i in TOK else 0),plan_fn=lambda i:bplan() if (i<30 or i in TOK) else bplan('none','none'))
check('no Build planned in the gap: the backup (1.5 XP per 10 missed days) still lets tokens fade',r['debt'],lambda v:v>0.1)
print('\n%d of %d passed'%(sum(RES),len(RES)))
