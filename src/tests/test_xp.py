import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
OUT='/tmp/shots_xp'; os.makedirs(OUT,exist_ok=True)
srv=serve(); repo=Repo(DATA)
# Dec 10 at 21:00 IST, a day with xp in the plan
repo.files['log/2026-12-10.json']=json.dumps({'lv':{'mind':3,'body':2,'look':1}}).encode()
def J(pg,e): return pg.evaluate(e)
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-10T21:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(4500)
    t=J(pg,"(()=>{const x=baseTotals();return {tot:x.tot,by:x.by,last:x.daily[x.daily.length-1]}})()")
    print('totals',t)
    # expected: Dec 7 mind1=1; Dec 9 look3=3 (no xp, old); Dec 10 mind 1+3+3=7, body 1+2=3 (its +1 is 2 XP in the plan now), look 1 => 11 ; total 15
    assert t['tot']==1+3+11, t
    print('level', J(pg,"levelOf(baseTotals().tot)"))
    th=J(pg,"(()=>{const o={};let x=0;for(let i=0;i<60;i++){const L=levelOf(x);o[L.l]=L.at;x=L.next}return o})()")
    print('thresholds', {k:th[str(k)] for k in (2,3,5,10,20,30,40,50)})
    assert th['20']==837 and th['30']==1407 and th['50']==2547, th
    shot=lambda n,full=False: pg.screenshot(path=f'{OUT}/{n}.png',full_page=full)
    shot('main')
    pg.add_locator_handler(pg.locator('#d17ov'),lambda l:(pg.wait_for_timeout(500),l.click(force=True),pg.wait_for_timeout(500)))  # v63: Day clear and Level up are tapped away
    pg.click('#t-mind'); pg.wait_for_timeout(5000)
    print('mind rung xp', J(pg,"[...document.querySelectorAll('#mind-body .x-row .rx')].map(e=>e.textContent)"))
    r=pg.locator('#mind-body .x-task').first; r.scroll_into_view_if_needed(); pg.wait_for_timeout(600)
    r.screenshot(path=f'{OUT}/mind-card.png')
    go(pg,'shadow/fight',5500)
    print('body rung xp', J(pg,"[...document.querySelectorAll('#shadow-body .rx')].map(e=>e.textContent)"))
    go(pg,'shadow/status'); print('license', J(pg,"document.querySelector('#x-kept').innerText"))
    go(pg,'shadow/fight'); c=pg.locator('#shadow-body .x-win').first; c.scroll_into_view_if_needed(); pg.wait_for_timeout(600); c.screenshot(path=f'{OUT}/body-card.png')
    # tick body +2 now and check XP rises by 1 (p2 xp=1)
    before=J(pg,"baseTotals().tot")
    rr=pg.locator('#shadow-body .rung[data-t="body"][data-l="3"]').first; rr.scroll_into_view_if_needed(); rr.click(); pg.wait_for_timeout(800)
    # the note prompt for +2
    if pg.locator('#note-in, textarea').count():
        pass
    shot('note-sheet')
    ta=pg.locator('#sheet textarea, #sheet input[type=text]').first
    ta.fill('Did the walk'); pg.locator('#sheet button.btn').last.click(); pg.wait_for_timeout(1200)
    if pg.locator('#hype:not([hidden])').count(): pg.locator('#h-done').click(); pg.wait_for_timeout(300); pg.locator('#h-close').click(); pg.wait_for_timeout(500)
    after=J(pg,"baseTotals().tot"); p2=json.load(open(DATA+'/plan/2026-12-10.json'))['body']['p2'].get('xp',1); print('body +2 adds', after-before,'(plan says',p2,')'); assert after-before==p2
    go(pg,'progress/rank'); print('status sub', J(pg,"(document.querySelector('.x-lvb .sub')||{}).textContent")); go(pg,'progress/stats',2500); shot('progress',True)
    print('xp bars', J(pg,"document.querySelectorAll('.pgbars rect.mind,.pgbars rect.body,.pgbars rect.look').length"))
    print('ERRORS',errs)
    b.close()
