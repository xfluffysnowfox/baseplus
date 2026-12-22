import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import *
def J(pg,e): return pg.evaluate(e)
srv=serve(); repo=Repo(DATA)
with sync_playwright() as p:
    b,ctx,pg,errs=open_app(p,repo,fixed='2026-12-10T21:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_timeout(3500); go(pg,'shadow/status',5500)
    print('idc',J(pg,"document.querySelector('#x-rank').innerText.replace(/\\n+/g,' | ')"))
    c=pg.locator('#x-rank'); c.scroll_into_view_if_needed(); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/shots_lad/idc-miss.png')
    print('ERRORS',[e for e in errs if 'vibrate' not in e]); b.close()
