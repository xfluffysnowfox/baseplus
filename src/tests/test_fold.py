"""v56: a redraw that lands during or right after a tap never undoes the tap: folds stay open, buttons still get their click."""
from harness import *
srv = serve()
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, Repo(DATA), fixed='2026-12-22T10:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/index.html#mind/room'); pg.wait_for_timeout(3500)
    sel = '#x-lad>summary'
    # a redraw in the same task as the tap, before the browser sends its toggle event
    pg.evaluate("s=>{document.querySelector(s).click();render()}", sel); pg.wait_for_timeout(200)
    assert pg.evaluate("document.querySelector('#x-lad').open"), 'the fold closed again'
    pg.evaluate("s=>{document.querySelector(s).click();render()}", sel); pg.wait_for_timeout(200)
    assert not pg.evaluate("document.querySelector('#x-lad').open"), 'the fold does not close'
    # a sync ending while the finger is down
    pg.locator(sel).scroll_into_view_if_needed(); r = pg.locator(sel).bounding_box(); pg.mouse.move(r['x'] + 30, r['y'] + r['height'] / 2); pg.mouse.down()
    pg.evaluate("window.__e=document.querySelector('#x-lad');x14Rd()"); pg.wait_for_timeout(150)
    assert pg.evaluate("__e.isConnected"), 'the page was redrawn under the finger'
    pg.mouse.up(); pg.wait_for_timeout(300)
    assert pg.evaluate("document.querySelector('#x-lad').open"), 'the tap was lost'
    assert pg.evaluate("!__e.isConnected"), 'the redraw still comes after the finger lifts'
    assert not errs, errs
    b.close()
print('OK')
