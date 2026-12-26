"""The shell (v49): dock, tabs, Back, old links, hold, switcher, openings, focus, scroll, theme, one video at a time."""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
RES=[]
def check(n,ok,x=''): RES.append(bool(ok)); print('PASS' if ok else 'FAIL',n,'' if ok else x)
srv=serve(); repo=Repo(DATA); URL=f'http://127.0.0.1:{PORT}/'
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-22T10:00:00+05:30')
    D=lambda: pg.evaluate('x13Debug()'); H=lambda: pg.evaluate('location.hash'); at=lambda v,t: (D()['view'],D()['tab'])==(v,t)
    w=lambda ms=700: pg.wait_for_timeout(ms)
    tap=lambda t: (pg.click(f'#dock a:has-text("{t}")'),w())
    def back(n=1):
        for _ in range(n): pg.evaluate('history.back()'); w()
    pg.goto(URL+'#today'); w(4500)
    check('Main: dock holds the four apps and the Main button',pg.locator('#dock a').all_inner_texts()==['Mind','Shadow','Quests','Progress'] and pg.locator('#dock .x-orb').count()==1,pg.locator('#dock a').all_inner_texts())
    # openings play once per visit; skip them for the navigation checks
    pg.click('#t-mind'); w(400); op=D()['op']; w(6500)
    check('Mind plays an opening, then opens on Today',op and at('mind','today') and not D()['op'],[op,D()])
    check('dock now holds Mind\'s tabs',pg.locator('#dock a').all_inner_texts()==['Today','Board','Social','Room'])
    check('one theme class on the body',pg.evaluate("[...document.body.classList].filter(c=>/^x-(main|mind|room|shadow|quests|prog)$/.test(c)).join()")=='x-mind')
    n0=pg.evaluate('history.length'); tap('Board'); tap('Social'); tap('Room')
    check('Room open, black theme on page and dock',at('mind','room') and pg.evaluate("document.body.classList.contains('x-room')&&document.querySelector('#dock').classList.contains('x-room')"),D())
    check('three tab taps add one Back step',pg.evaluate('history.length')==n0+1,[n0,pg.evaluate('history.length')])
    check('focus is on the new heading',pg.evaluate("document.activeElement.tagName+':'+document.activeElement.textContent")=='H1:Room',pg.evaluate('document.activeElement.outerHTML.slice(0,80)'))
    back(); check('Back goes to the first tab',at('mind','today'),D())
    back(); check('Back again goes to Main',D()['view']=='today',D())
    pg.click('#t-quests'); w(); tap('Lines'); tap('Active')
    check('the first tab from another tab goes back, not deeper',at('quests','active') and D()['st']['d']==1,D())
    tap('Lines'); pg.click('#v-quests a[href^="#quests/"] >> nth=0'); w()
    check('a line page keeps Lines lit',D()['tab']=='lines' and pg.locator('#dock a.on').inner_text()=='Lines' and D()['q'],D())
    back(); check('Back from a line page returns to the list',at('quests','lines') and not D()['q'],D())
    pg.click('#dock .x-orb'); w(900); check('the Main button unwinds to Main',D()['view']=='today' and D()['st']['d']==0,D())
    # hold
    pg.click('#t-progress'); w(); tap('Stats')
    box=pg.locator('#dock .x-orb').bounding_box(); cx,cy=box['x']+box['width']/2,box['y']+box['height']/2
    pg.mouse.move(cx,cy); pg.mouse.down(); w(600); sw=pg.locator('#x13sw').is_visible(); pg.mouse.up(); w(200)
    check('hold opens the switcher and letting go keeps it',sw and pg.locator('#x13sw').is_visible() and at('progress','stats'),sw)
    check('four picture cards',pg.locator('#x13sw a').count()==4 and pg.locator('#x13sw img').count()==4)
    pg.keyboard.press('Escape'); w(200); check('Escape closes it, focus back on the button',pg.locator('#x13sw').is_hidden() and pg.evaluate("document.activeElement.className").find('x-orb')>=0)
    pg.keyboard.press('ArrowUp'); w(200); check('Arrow Up opens it',pg.locator('#x13sw').is_visible())
    pg.click('#x13sw a:has-text("Quests")'); w(900); check('switcher goes straight to the app',at('quests','active') and pg.locator('#x13sw').is_hidden(),D())
    pg.mouse.move(cx,cy); pg.mouse.down(); w(150); pg.mouse.up(); w(900); check('a short press is a tap: Main',D()['view']=='today',D())
    # old links and direct entry
    for h,v,t in [('mind','mind','today'),('shadow','shadow','fight'),('quests','quests','active'),('quests/pick','quests','cast'),('quests/8','quests','lines'),('quests/8/0','quests','lines'),('progress','progress','rank'),('sunday/check','sunday','check'),('sunday/settings','sunday','settings'),('nonsense','today',None)]:
        pg.goto(URL+'?x='+h.replace('/','-')+'#'+h); w(3300 if v in('mind','shadow') else 1500)
        if D()['op']: pg.click('#op'); w(900)
        check('link #'+h,at(v,t),D())
    pg.goto(URL+'?y=1#shadow/status'); w(4200)
    if D()['op']: pg.click('#op'); w(900)
    pg.click('#dock .x-orb'); w(900); check('Main button after a direct link',D()['view']=='today',D())
    # scroll and folds survive a render; tab swap starts at the top
    go(pg,'progress/stats'); pg.evaluate('scrollTo(0,200)'); w(200); pg.evaluate('render()'); w(300)
    check('a render keeps the scroll',abs(pg.evaluate('scrollY')-200)<3,pg.evaluate('scrollY'))
    tap('Rank'); check('a new tab starts at the top',pg.evaluate('scrollY')<3)
    vids=pg.evaluate("[...document.querySelectorAll('video')].filter(x=>!x.paused&&!x.closest('#amb,.hglow,.qhg')).length"); check('no hero video left playing',vids==0,vids)
    # profile sheet: Back closes it and stays
    go(pg,'mind',6500); pg.click('[data-x13me]'); w(500); s=pg.locator('#sosheet').count(); back()
    check('profile sheet opens, Back closes it',s==1 and pg.locator('#sosheet').count()==0 and at('mind','today'),[s,D()])
    e=[x for x in errs if 'vibrate' not in x]; check('no errors',not e,e[:4]); b.close()
print('\n%d of %d passed'%(sum(RES),len(RES))); sys.exit(not all(RES))
