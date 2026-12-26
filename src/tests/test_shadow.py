"""v51: Shadow in the new design and the session screen. Tabs hold only their own parts; a Body session runs block by block,
survives a reload, never moves on by itself, keeps the stop lines one tap away, and saves one run with the rung ticked."""
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
bad=[]
def check(n,ok,got=''):
    print(('ok   ' if ok else 'FAIL ')+n,got if not ok else '')
    if not ok: bad.append(n)
srv=serve(); repo=Repo(DATA); D0='2026-12-22'
repo.files['log/'+D0+'.json']=b'{"lv":{"body":1}}'; repo.files.pop('runs/'+D0+'.json',None)
steps=json.loads(repo.files['plan/'+D0+'.json'])['body']['p1']['d']
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed=D0+'T10:00:00+05:30')
    J=pg.evaluate; n=lambda s: pg.locator(s).count(); txt=lambda s: pg.locator(s).first.inner_text()
    R=lambda: json.loads(J("localStorage.getItem('baseplus.run')") or 'null')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3500); go(pg,'shadow/fight',5000)
    check('one filled button on Fight',n('#shadow-body .x-btn:not(.q)')==1,n('#shadow-body .x-btn:not(.q)'))
    check('Fight holds only the fight',n('[data-dose],#x-stat,.x-army')==0 and n('.x-win')==1 and n('[data-rt-open]')==1)
    check('the HUD shows the time left',':' in txt('.x-hud time'))
    B=J("sessionBlocks("+json.dumps(steps)+")"); k=len(B['blocks'])
    pg.locator('.x-win [data-run]').click(); pg.locator('#d18rd').click(); pg.wait_for_timeout(300); t=txt('#run') # v64: 'Round 1, Fight' stands in between, a tap skips it
    check('the start screen lists every block',n('.x-blk li')==k and n('[data-chk]')==0,n('.x-blk li'))
    check('it shows every note and stop line in full',all(' '.join(x.split()) in ' '.join(t.split()) for x in B['notes']+B['stop']))
    pg.click('#r-go'); pg.wait_for_timeout(500); check('block 1 runs',f'Block 1 of {k}' in txt('#run') and n('#r-set')==0,txt('#run')[:60])
    for _ in range(2): pg.click('#x-nextb'); pg.wait_for_timeout(120)
    check('Next moves one block',R()['bi']==2,R())
    pg.reload(); pg.wait_for_timeout(2500); check('a reload comes back to the same block',f'Block 3 of {k}' in txt('#run') and R()['bi']==2)
    if B['stop']:
        pg.click('#x-stop'); check('When to stop shows the safety lines',B['stop'][0][:60] in txt('#run .txt')); pg.click('#x-stop')
    J("{const r=JSON.parse(localStorage.getItem('baseplus.run'));r.bs-=(8*60+5)*1000;localStorage.setItem('baseplus.run',JSON.stringify(r))}"); pg.reload(); pg.wait_for_timeout(2500)
    check('past zero it shows overtime and stays',txt('#x-clk').startswith('+') and R()['bi']==2,txt('#x-clk'))
    i=next((j for j,x in enumerate(B['blocks']) if J("!!x13Rounds("+json.dumps(x)+")")),None)
    for _ in range((i or 0)-2): pg.click('#x-nextb'); pg.wait_for_timeout(80)
    if i is not None:
        pg.click('#x-rt'); pg.wait_for_timeout(300); check('the round timer opens filled in',J("[rtCfg().r,rtCfg().w,rtCfg().b]")==[8,120,30],J("rtCfg()")); pg.click('[data-rt="x"]'); pg.wait_for_timeout(200)
    pg.click('#r-end'); pg.click('#x-back'); pg.wait_for_timeout(200); check('an early End can be undone',R()['phase']=='live' and R()['bi']==i,R()['phase'])
    for _ in range(k-1-(i or 0)): pg.click('#x-nextb'); pg.wait_for_timeout(80)
    check('the last block says Finish',txt('#x-nextb')=='Finish'); pg.click('#x-nextb'); pg.wait_for_timeout(200)
    check('no typing before the report',n('#run input')==0)
    pg.click('[data-abs="4"]'); pg.click('[data-ch="right"]'); pg.click('[data-fin="y"]'); pg.click('#r-save'); pg.wait_for_timeout(300); pg.click('#r-done'); pg.wait_for_timeout(4500)
    r=json.loads(repo.files['runs/'+D0+'.json'])['runs'][0]
    check('one run is saved in the old format',set(r)>={'id','t','lk','ix','task','start','hour','min','planned','right','wrong','sets','lapses','abs','ch','fin'} and r['t']=='body' and r['sets']==0 and r['fin'],r)
    check('the rung is ticked',json.loads(repo.files['log/'+D0+'.json'])['lv']['body']==2)
    check('the job is now +2',txt('.x-task .m').startswith('+2'),txt('.x-task .m'))
    go(pg,'shadow/look',600); check('Look holds the doses and the Look rungs',n('[data-dose]')==4 and n('.rung[data-t="look"]')==3 and n('.rung[data-t="body"]')==0)
    d=pg.locator('[data-dose][aria-pressed=false]').first; a=d.get_attribute('data-dose'); d.click(); pg.wait_for_timeout(600); check('a dose ticks',pg.locator(f'[data-dose="{a}"]').get_attribute('aria-pressed')=='true')
    go(pg,'shadow/status',600); check('Status holds stats, ranks, body and licence',n('#x-stat>div')==6 and n('.x-ranks>div')==6 and n('.bmap')==1 and n('#x-lic')==1 and n('.rung')==0)
    J("document.querySelector('#x-lic').open=true"); pg.wait_for_timeout(200); J('render()'); check('the fold stays open after a render',J("document.querySelector('#x-lic').open"))
    go(pg,'shadow/army',600); check('Army shows every shadow',n('.x-army>div')==J('S.pc.shadow.army.length') if J("typeof S!=='undefined'") else n('.x-army>div')>5)
    J("closeRun()"); go(pg,'mind/today',800); pg.locator('[data-run]').first.click(); pg.wait_for_timeout(300)
    check('a Mind run keeps its four checks',n('[data-chk]')==4 and pg.locator('#r-go').is_disabled())
    for j in range(4): pg.locator(f'[data-chk="{j}"]').check()
    pg.click('#r-go'); pg.click('#r-yes'); pg.click('#r-no'); check('and its right and wrong counter',R()['right']==1 and R()['wrong']==1 and '50% right' in txt('#run'),txt('#run')[:200])
    pg.click('#r-end'); check('no way back button for Mind',n('#x-back')==0)
    check('no errors',not [e for e in errs if 'vibrate' not in e and 'instagram' not in e and 'localStorage' not in e],errs[:4]); b.close()
print('ALL OK' if not bad else 'FAILED: '+', '.join(bad)); sys.exit(1 if bad else 0)
