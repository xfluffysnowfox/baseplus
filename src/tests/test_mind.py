"""v50: Mind in the new design. The job card follows the open rung, ticks stay cumulative, steps and folds survive a render,
the Social form logs, the Room ticks a run and keeps its note box, papers save, every tab holds only its own parts."""
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
bad=[]
def check(n,ok,got=''):
    print(('ok   ' if ok else 'FAIL ')+n,got if not ok else '')
    if not ok: bad.append(n)
srv=serve(); repo=Repo(DATA); repo.files.pop('log/2026-12-22.json',None); repo.files['mind/results.json']=b'{"items":[]}'
log=lambda: json.loads(repo.files.get('log/2026-12-22.json',b'{}'))
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-22T10:00:00+05:30')
    J=pg.evaluate; n=lambda s: pg.locator(s).count(); txt=lambda s: pg.locator(s).first.inner_text()
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3500); go(pg,'mind/today',4500)
    check('one filled button on Today',n('#mind-body .x-btn:not(.q)')==1,n('#mind-body .x-btn:not(.q)'))
    check('the job is the Base',txt('.x-task .m').startswith('Base'),txt('.x-task .m'))
    pg.locator('.x-task [data-x13det]').click(); check('steps open',pg.locator('.x-task .x-steps').is_visible())
    J("render()"); check('steps stay open after a render',pg.locator('.x-task .x-steps').is_visible())
    pg.locator('.x-task .rung').click(); pg.wait_for_timeout(700)
    check('after the Base the job is +1',txt('.x-task .m').startswith('+1'),txt('.x-task .m'))
    pg.locator('.x-row .rung[data-l="3"]').click(); pg.wait_for_timeout(700)
    if n('#sheet:not([hidden])'): # the note that unlocks today's edit
        pg.locator('#sheet textarea, #sheet input[type=text]').first.fill('Did it'); pg.locator('#sheet button.btn').last.click(); pg.wait_for_timeout(1200)
    if n('#hype:not([hidden])'): J("document.querySelector('#h-done')?.click()"); pg.wait_for_timeout(300); J("document.querySelector('#h-close')?.click()"); pg.wait_for_timeout(500)
    check('+2 brings +1 with it, and the card goes calm',txt('.x-task h3')=='All three rungs are in' and n('#mind-body .x-btn:not(.q)')==0,txt('.x-task h3'))
    pg.locator('.x-row .rung[data-l="1"]').click(); pg.wait_for_timeout(700)
    check('going back asks first',txt('#sh-t')=='Untick Mind +1 and +2?',txt('#sh-t')); pg.locator('#sh-yes').click(); pg.wait_for_timeout(700)
    check('tapping the Base again goes back to the Base only',txt('.x-task .m').startswith('+1'),txt('.x-task .m'))
    pg.locator('a.x-go').click(); pg.wait_for_timeout(600)
    check('the Social line opens Social',J("x13Debug().tab")=='social' and n('#msoa')==1 and n('#mdos')==1 and n('.x-task,#mwr,#x-papers')==0)
    if n('[data-soplan]'):
        pg.locator('[data-soplan]').click(); pg.wait_for_timeout(300); pg.locator('[data-soopen]').click(); pg.wait_for_timeout(500)
    pg.locator('[data-sost="done"]').click(); check('Done opens the questions',pg.locator('#so-act').is_visible())
    J('render()'); check('the form keeps its answers after a render',pg.locator('#so-act').is_visible())
    pg.locator('#so-les').fill('Ask sooner'); pg.locator('[data-sosave]').click(); pg.wait_for_timeout(3500)
    s=list((log().get('soc') or {}).values()); check('the challenge is logged',len(s)==1 and s[0]['st']=='done' and s[0]['les']=='Ask sooner',s)
    if n('.sorv'): pg.locator('.sorv').click()
    check('it can be undone',n('[data-soundo]')==1)
    pg.locator('.x-days button').nth(3).click(); check('a day says what it holds',':' in txt('.x-cap'),txt('.x-cap'))
    go(pg,'mind/study',600); check('six papers wait for marks',n('[data-exsave]')==6,n('[data-exsave]'))
    i=pg.locator('[data-exsave]').first.get_attribute('data-exsave').split('|')[2]
    pg.fill('#exs-'+i,'70'); pg.fill('#exm-'+i,'80'); pg.locator('[data-exsave]').first.click(); pg.wait_for_timeout(700)
    check('a beaten paper turns gold and says so','Exam boss beaten' in txt('.x-paper.won'))
    go(pg,'mind/room',600); check('Room holds only the Room',n('#mwr')==1 and n('#msoa,#mdos,.x-task')==0)
    pg.locator('#x-extras>summary').click(); pg.wait_for_timeout(200); J("render()"); check('a fold stays open after a render',J("document.querySelector('#x-extras').open"))
    a=pg.locator('.x-card [data-wr]').get_attribute('data-wr'); pg.locator('.x-card [data-wr]').click(); pg.wait_for_timeout(3500)
    check('the run is logged and the next one steps up',a.split('|')[0] in (log().get('wr') or {}) and pg.locator('.x-card [data-wr]').get_attribute('data-wr')!=a,log().get('wr'))
    pg.locator('.x-row.done [data-wr]').first.click(); pg.wait_for_timeout(500); check('and can be unticked',pg.locator('.x-card [data-wr]').get_attribute('data-wr')==a)
    check('no errors',not [e for e in errs if 'vibrate' not in e and 'instagram' not in e],errs[:4]); b.close()
print('ALL OK' if not bad else 'FAILED: '+', '.join(bad)); sys.exit(1 if bad else 0)
