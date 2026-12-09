import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
OUT='/tmp/shots_wr'; os.makedirs(OUT,exist_ok=True)
srv=serve(); repo=Repo(DATA)
psych={"week":"2026-12-21","focus":"Composure and reading people (Ayanokoji)",
 "books":[{"t":"Sample Book One","a":"A. Author","finish":"2026-12-27","why":"Chosen for composure under pressure: research-backed, few padding stories.",
   "cards":["Idea one in one line","Idea two in one line","Idea three in one line"]}],
 "days":{"2026-12-21":[{"id":"r1","t":"Ch 1 (pp 1–24): the core idea","xp":2}],
         "2026-12-22":[{"id":"r2","t":"Ch 2 (pp 25–51): second idea","xp":2}]},
 "challenges":[{"id":"c1","t":"In one group conversation, speak last and ask two questions before giving any view","due":"2026-12-24","ifthen":"If someone pushes for your opinion early, then ask what they think first","xp":3},
               {"id":"c2","t":"Keep a neutral face through one tense moment","due":"2026-12-26","ifthen":"If you feel the urge to react, then breathe out slowly once","xp":2}],
 "extras":[{"t":"A lecture on negotiation","url":"https://example.com/talk","why":"20 min, the walk-away idea in practice"}]}
repo.files['mind/psych.json']=json.dumps(psych).encode()
J=lambda pg,e: pg.evaluate(e)
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-22T19:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3500)
    x0=J(pg,"baseTotals().tot")
    pg.click('#t-mind'); pg.wait_for_timeout(4500)
    pg.evaluate("document.querySelector('#mwr').scrollIntoView()"); pg.wait_for_timeout(900)
    w=pg.locator('#mwr'); w.screenshot(path=OUT+'/wr-before.png')
    pg.locator('[data-wr^="r2|"]').click(); pg.wait_for_timeout(600)
    pg.locator('[data-wr^="r1|"]').click(); pg.wait_for_timeout(600)
    pg.locator('[data-wr^="c1|"]').click(); pg.wait_for_timeout(800)
    x1=J(pg,"baseTotals().tot"); print('xp added',x1-x0,'(expect 7)')
    print('log wr',json.loads(repo.files.get('log/2026-12-22.json',b'{}')).get('wr'),'done r1',J(pg,"wrDone('r1')"))
    pg.evaluate("document.querySelector('#mwr').scrollIntoView()"); pg.wait_for_timeout(700)
    pg.locator('#mwr').screenshot(path=OUT+'/wr-after.png')
    pg.locator('[data-wr^="c1|"]').click(); pg.wait_for_timeout(600)
    print('untick ->',J(pg,"baseTotals().tot")-x0,'(expect 4)')
    print('ERRORS',[e for e in errs if 'vibrate' not in e]); b.close()
