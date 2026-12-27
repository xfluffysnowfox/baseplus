"""v67: +1 waits for the Base and says so, taking a tick off asks first, and a late answer from GitHub never wipes a tick that was just saved, and a sync never makes the Shadow tasks vanish. Run: python3 test_v67.py"""
import json, sys
from harness import *
OUT = []; LOG = 'log/2026-12-27.json'
def ok(name, cond, got=None):
    OUT.append(bool(cond)); print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got!r}'), flush=True)
class Late:
    """answers the first file list after each save with the one from before it"""
    def __init__(self, repo): self.r = repo; self.old = None; self.used = 0
    def handle(self, route, req):
        if '/git/refs/heads/' in req.url and req.method == 'PATCH': self.old = dict(self.r.files)
        if '/git/trees/' in req.url and req.method == 'GET' and self.old is not None:
            o, self.old = self.old, None; self.used += 1
            return route.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=json.dumps({'tree': [{'path': p, 'type': 'blob', 'sha': blob_sha(b)} for p, b in o.items()], 'truncated': False}))
        return self.r.handle(route, req)
serve(); repo = Repo(DATA); late = Late(repo)
rung = lambda t, **k: dict({'t': t, 'd': ['One', 'Two'], 'min': 20}, **k)
repo.files['plan/2026-12-27.json'] = json.dumps({'label': 'Rest day', 'mind': {'b': rung('Read'), 'p1': rung('Sheet')}, 'body': {'b': rung('Rest day: toe touch'), 'p1': rung('Easy walk'), 'p2': {'t': 'Rest', 'rest': True}}, 'look': {'b': rung('Face wash')}}).encode()
for f in (LOG, 'runs/2026-12-27.json'): repo.files.pop(f, None)
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, late, w=393, h=852, fixed='2026-12-27T04:49:00Z')
    lv = lambda: pg.evaluate("()=>((qnLogNow().lv||{}).body)||0"); srv = lambda: ((json.loads(repo.files.get(LOG, b'{}')).get('lv')) or {}).get('body')
    box = lambda l, v='shadow': pg.locator(f'#v-{v} .rung[data-t=body][data-l="{l}"]').first; sheet = lambda: pg.evaluate("()=>{const s=document.querySelector('#sheet');return s.hidden?'':document.querySelector('#sh-t').textContent+' '+document.querySelector('#sh-p').textContent}")
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_function("window.d19Fn&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(1500)
    pg.evaluate("location.hash='#shadow'"); pg.wait_for_timeout(4200)
    for tab in ('shadow', 'shadow/look'):
        pg.evaluate("r=>{location.hash='#'+r}", tab); pg.wait_for_timeout(3500)
        low = pg.evaluate('''async()=>{let n=0,m=1;const o=new MutationObserver(()=>n++);o.observe(document.querySelector('#shadow-body'),{childList:true});document.dispatchEvent(new Event('visibilitychange'));const t=performance.now();
          while(performance.now()-t<2200){await new Promise(requestAnimationFrame);for(const e of document.querySelectorAll('#shadow-body .x-row'))m=Math.min(m,+getComputedStyle(e).opacity)}o.disconnect();return[n,m]}''')
        ok(f'a sync redraws {tab} and no task vanishes', low[0] > 0 and low[1] > .99, low)
    pg.evaluate("location.hash='#shadow'"); pg.wait_for_timeout(1500)
    box(2).click(); pg.wait_for_timeout(400); ok('+1 before the Base says what to do first', sheet() == 'Do the Base first Body +1 opens once the Base is ticked. Base: Rest day: toe touch.' and pg.locator('#sh-no').is_hidden(), sheet())
    pg.screenshot(path='/tmp/v67base.png'); pg.locator('#sh-yes').click(); pg.wait_for_timeout(400); ok('and nothing is ticked', lv() == 0 and not sheet(), lv())
    pg.locator('#v-shadow [data-x13det="det-bodyp1"]').click(); pg.wait_for_timeout(300); pg.locator('#v-shadow .runb[data-run^="body|p1"]').click(); pg.wait_for_timeout(400); ok('a +1 session waits for it too', sheet().startswith('Do the Base first') and pg.evaluate("()=>document.querySelector('#run').hidden"), sheet()); pg.locator('#sh-yes').click(); pg.wait_for_timeout(300)
    pg.evaluate("location.hash='#mind/today'"); pg.wait_for_timeout(3200); m = pg.locator('#v-mind .x-row .rung[data-l="2"]')
    if m.count(): m.first.click(); pg.wait_for_timeout(400); ok('Mind says it too', sheet().startswith('Do the Base first Mind +1'), sheet()); pg.locator('#sh-yes').click()
    pg.evaluate("location.hash='#shadow'"); pg.wait_for_timeout(3000); box(1).click(); pg.wait_for_timeout(700); ok('the Base ticks', lv() == 1, lv())
    box(2).click(); pg.wait_for_timeout(500); pg.locator('#sh-no').click(); pg.wait_for_timeout(500); ok('+1 is ticked, with no question about unticking', lv() == 2 and not sheet(), (lv(), sheet()))
    pg.wait_for_timeout(4500); ok('GitHub answered with the old copy', late.used >= 1 and srv() == 2, (late.used, srv())); ok('the tick stays', lv() == 2 and box(2).get_attribute('aria-pressed') == 'true', lv())
    box(1).click(); pg.wait_for_timeout(400); ok('tapping Base asks before +1 goes', sheet() == 'Untick Body +1? Base stays ticked.', sheet()); pg.locator('#sh-no').click(); pg.wait_for_timeout(400); ok('Keep it keeps both', lv() == 2, lv())
    box(2).click(); pg.wait_for_timeout(400); ok('tapping +1 again asks too', sheet().startswith('Untick Body +1?'), sheet()); pg.locator('#sh-yes').click(); pg.wait_for_timeout(500); ok('Untick takes it off', lv() == 1, lv())
    pg.wait_for_timeout(4500); ok('and that is saved', srv() == 1 and lv() == 1, (srv(), lv()))
    pg.evaluate("location.hash='#today'"); pg.wait_for_timeout(1500); box(1, 'today').click(); pg.wait_for_timeout(400); ok('Main asks as well', sheet() == 'Untick Body Base? Its XP comes off this day.', sheet()); pg.locator('#sh-no').click(); pg.wait_for_timeout(300); ok('and keeps the Base', lv() == 1, lv())
    # two minutes on, a change made elsewhere comes in again
    repo.files[LOG] = json.dumps({'lv': {'body': 2}, 'at': '2026-12-27T05:00:00Z'}).encode(); pg.clock.fast_forward(330000); pg.wait_for_timeout(3000); ok('later changes from other places still arrive', lv() == 2, lv())
    ok('no errors', not errs, errs[:3]); b.close()
print(f'{sum(OUT)} of {len(OUT)} passed'); print('OK' if all(OUT) else 'FAILED'); sys.exit(0 if all(OUT) else 1)
