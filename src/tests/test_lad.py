import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
OUT='/tmp/shots_lad'; os.makedirs(OUT,exist_ok=True)
srv=serve(); repo=Repo(DATA)
wr=json.loads(repo.files['mind/whiteroom.json']); T=wr['ladder']['traits']
T[0].update(lv=1,at='2026-12-20'); T[1].update(lv=2,at='2026-12-21',check='2026-12-25')
repo.files['mind/whiteroom.json']=json.dumps(wr).encode()
psych={"week":"2026-12-21","focus":"Composure and observation (Ayanokoji)",
 "books":[{"t":"Sample Book One","a":"A. Author","finish":"2026-12-27","why":"Chosen for composure.","cards":["Idea one"]}],
 "days":{"2026-12-21":[{"id":"r1","t":"Ch 1 (pp 1–24): the core idea","xp":2}],"2026-12-22":[{"id":"r2","t":"Ch 2 (pp 25–51)","xp":2}]},
 "challenges":[{"id":"c1","trait":"observe","t":"Write three predictions about how the study group will split work, check them Friday","due":"2026-12-24","ifthen":"If the group meets, then write predictions before anyone speaks","xp":3},
               {"id":"c2","trait":"composure","t":"Reappraise one tense moment before reacting","due":"2026-12-26","xp":2}],
 "extras":[]}
repo.files['mind/psych.json']=json.dumps(psych).encode()
J=lambda pg,e: pg.evaluate(e)
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-22T19:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3500)
    x0=J(pg,"baseTotals().tot")
    go(pg,'mind/room',4500)
    print('ladder rows',pg.locator('.x-trait').count(),'(expect 15)','chips',pg.locator('[data-wrch]').count())
    print('head',pg.locator('#x-lad>summary').inner_text())
    pg.locator('[data-wr^="r2|"]').click(); pg.wait_for_timeout(500)
    pg.locator('[data-wr^="r1|"]').click(); pg.wait_for_timeout(500)
    pg.locator('[data-wr^="c1|"]').click(); pg.wait_for_timeout(800)
    print('xp added',J(pg,"baseTotals().tot")-x0,'(expect 7)')
    print('note input shown',pg.locator('[data-wrn-in="c1"]').count(),'focused',J(pg,"document.activeElement&&document.activeElement.dataset.wrnIn"))
    pg.locator('[data-wrn-in="c1"]').fill('2 of 3 right; Rahul took the lead, not Amit. Checked against what happened.'); pg.keyboard.press('Enter'); pg.wait_for_timeout(4000)
    lg=json.loads(repo.files.get('log/2026-12-22.json',b'{}')); print('log wrn',lg.get('wrn'),'wr',lg.get('wr'))
    print('note shown',pg.locator('[data-wrne="c1"]').count())
    pg.locator('#x-lad>summary').click(); pg.wait_for_timeout(200)
    pg.locator('.x-trait[data-lad="observe"] summary').click(); pg.wait_for_timeout(300)
    pg.locator('[data-wr^="r2|"]').click(); pg.wait_for_timeout(500); pg.locator('[data-wr^="r2|"]').click(); pg.wait_for_timeout(500)
    print('detail stays open after render',J(pg,"document.querySelector('.x-trait[data-lad=\"observe\"]').open"))
    pg.evaluate("document.querySelector('#mwr [data-wrch]').scrollIntoView()"); pg.wait_for_timeout(600)
    pg.screenshot(path=OUT+'/challenges.png')
    pg.evaluate("document.querySelector('#x-lad').scrollIntoView()"); pg.wait_for_timeout(600)
    pg.screenshot(path=OUT+'/ladder.png')
    pg.locator('[data-wrne="c1"]').click(); pg.wait_for_timeout(400)
    print('edit prefilled',pg.locator('[data-wrn-in="c1"]').input_value()[:20])
    pg.locator('[data-wr^="c1|"]').click(); pg.wait_for_timeout(4000)
    lg=json.loads(repo.files.get('log/2026-12-22.json',b'{}')); print('after untick wrn',lg.get('wrn'),'xp',J(pg,"baseTotals().tot")-x0,'(expect 4)')
    print('ERRORS',[e for e in errs if 'vibrate' not in e]); b.close()
# sealed state still shows ladder
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-10T19:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3000); go(pg,'mind/room',4000)
    print('sealed: ladder rows',pg.locator('.x-trait').count(),'sealed card',pg.locator('#mwr [data-sealed]').count())
    print('ERRORS',[e for e in errs if 'vibrate' not in e]); b.close()
