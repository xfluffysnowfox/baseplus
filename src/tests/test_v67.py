"""v67: a ticked flow run asks how many minutes it took, on Main and in the White Room; wr_pace.py reads the answer. Run: python3 test_v67.py"""
import json, os, subprocess, sys, tempfile
from harness import *
OUT = []
def ok(name, cond, got=None):
    OUT.append(bool(cond)); print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got!r}'))
SHOT = os.environ.get('SHOT', '')
def shot(pg, n):
    if SHOT: os.makedirs(SHOT, exist_ok=True); pg.screenshot(path=f'{SHOT}/{n}.png')
DAY = '2026-12-31'; LOG = f'log/{DAY}.json'
psych = {'week': '2026-12-28', 'focus': 'Observation, level 1: test', 'books': [], 'extras': [], 'flow': [
    {'id': 't1', 'kind': 'theory', 't': 'Run 1: Mindwise Ch 1: a first run', 'pdf': 'mind/flow/w1221-run1.pdf', 'min': 40, 'xp': 3, 's': 1, 'from': DAY, 'to': DAY},
    {'id': 't2', 'kind': 'retention', 't': 'Retention: what stuck from the first run', 'pdf': 'mind/flow/ret-1228.pdf', 'min': 18, 'xp': 2, 'from': DAY, 'to': DAY},
    {'id': 'reh', 'kind': 'rehearsal', 't': 'Rehearsal: a short scene', 'scene': 'A scene.', 'mark': 'A number.', 'min': 15, 'xp': 2, 'from': DAY, 'to': DAY}]}
def fresh():
    r = Repo(DATA); r.files['mind/psych.json'] = json.dumps(psych).encode(); r.files.pop(LOG, None)
    st = json.loads(r.files['panels/state.json']); st.pop('wrSch', None); r.files['panels/state.json'] = json.dumps(st).encode(); return r
log = lambda r: json.loads(r.files.get(LOG, b'{}'))
SHUT = lambda pg: (pg.evaluate("()=>{const o=document.querySelector('#d17ov');o&&o.click()}"), pg.wait_for_timeout(700))  # Level up can cover the screen
def wrn(pg, r, i, want):  # the app commits a moment after a save
    for _ in range(30):
        if (log(r).get('wrn') or {}).get(i) == want: return True
        pg.wait_for_timeout(500)
    return False
FIT = '()=>document.documentElement.scrollWidth<=innerWidth'
serve()
with sync_playwright() as p:
    for w, h in ((393, 852), (360, 740), (1280, 800)):
        repo = fresh(); b, ctx, pg, errs = open_app(p, repo, w=w, h=h, fixed=f'{DAY}T12:00:00+05:30'); at = f'{w}: '
        pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_function("window.d19Fn&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(1500)
        row = lambda i: pg.locator(f'.d17r[data-d17id="w-{i}"]')
        ok(at + 'nothing asked before the tick', pg.locator('.wrm').count() == 0, pg.locator('.wrm').count())
        row('t1').locator('.mk').click(); pg.wait_for_timeout(1500); SHUT(pg)
        ok(at + 'Main asks after the tick', row('t1').locator('[data-wrmin=t1]').is_visible())
        pg.evaluate("()=>document.querySelector('[data-wrmin=t1]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(600); shot(pg, f'main-ask-{w}')
        ok(at + 'the ask fits', pg.evaluate(FIT))
        box = row('t1').locator('[data-wrm=t1]').bounding_box(); ok(at + 'Save is big enough to tap', box['height'] >= 44 and box['width'] >= 44, box)
        pg.locator('[data-wrmin=t1]').fill('900'); pg.locator('[data-wrm=t1]').click(); pg.wait_for_timeout(500)
        ok(at + '900 is refused', 't1' not in (log(repo).get('wrn') or {}) and pg.locator('[data-wrmin=t1]').count() == 1, log(repo).get('wrn'))
        pg.locator('[data-wrmin=t1]').fill('52'); pg.keyboard.press('Enter'); pg.wait_for_timeout(2500)
        ok(at + 'Enter saves "52 min"', wrn(pg, repo, 't1', '52 min'), log(repo).get('wrn'))
        ok(at + 'the row says it', 'Took 52 min' in row('t1').inner_text() and row('t1').locator('.wrm').count() == 0, row('t1').inner_text()); shot(pg, f'main-saved-{w}')
        row('reh').locator('.mk').click(); pg.wait_for_timeout(1800); SHUT(pg); ok(at + 'a rehearsal is not timed', row('reh').locator('.wrm').count() == 0)
        go(pg, 'mind/room', 3500); SHUT(pg)
        pg.locator('#mwr [data-wr^="t2|"]').first.click(); pg.wait_for_timeout(1800); SHUT(pg)
        ok(at + 'the White Room asks too', pg.locator('#mwr [data-wrmin=t2]').is_visible()); 
        y = None
        for _ in range(10):  # a sync can redraw the page under us
            y = pg.evaluate("()=>{const i=document.querySelector('#mwr [data-wrmin=t2]'),r=i&&i.getBoundingClientRect();return r?[r.top,r.bottom]:null}")
            if y and y[0] > 60 and y[1] < h - 60: break
            pg.wait_for_timeout(300)
        ok(at + 'and brings it into view', y and y[0] > 60 and y[1] < h - 60, y); shot(pg, f'room-ask-{w}')
        pg.locator('#mwr [data-wrmin=t2]').fill('17 min'); pg.locator('#mwr [data-wrm=t2]').click(); pg.wait_for_timeout(2500)
        ok(at + '"17 min" saved', wrn(pg, repo, 't2', '17 min'), log(repo).get('wrn'))
        pg.locator('#mwr [data-wrme=t1]').click(); pg.wait_for_timeout(500); ok(at + 'Change opens with 52', pg.locator('#mwr [data-wrmin=t1]').input_value() == '52')
        pg.locator('#mwr [data-wrmin=t1]').fill('60'); pg.locator('#mwr [data-wrm=t1]').click(); pg.wait_for_timeout(2500)
        ok(at + 'changed to 60', wrn(pg, repo, 't1', '60 min'), log(repo).get('wrn')); ok(at + 'the Room fits', pg.evaluate(FIT)); shot(pg, f'room-saved-{w}')
        ok(at + 'the ticks still pay', log(repo).get('wr') == {'t1': 3, 'reh': 2, 't2': 2}, log(repo).get('wr'))
        if w == 393:  # the pace script reads what the app wrote
            d = tempfile.mkdtemp()
            for f, c in repo.files.items():
                if f.endswith('.json') and not f.startswith(('diary/', 'hype/')): os.makedirs(os.path.dirname(f'{d}/{f}') or d, exist_ok=True); open(f'{d}/{f}', 'wb').write(c)
            r = subprocess.run([sys.executable, f'{DATA}/scripts/wr_pace.py', 'plan', '2027-01-04', '--today', '2027-01-02'], capture_output=True, text=True, env={**os.environ, 'WR_ROOT': d})
            o = json.loads(r.stdout or '{}'); ok('wr_pace learns it: 60 real for 40 planned = 1.5', o.get('pace') == 1.5, r.stderr[-300:] or o.get('pace'))
        go(pg, 'today', 2500); SHUT(pg); row('t1').locator('.mk').click(); pg.wait_for_timeout(2500)
        ok(at + 'undoing the tick clears its minutes', 't1' not in log(repo).get('wrn', {}) and 't1' not in log(repo).get('wr', {}), log(repo))
        same = pg.evaluate("()=>['22','22 min','22m','1 h 5 min','2','240','241','1','about 30 minutes','','44% right'].map(wrmRead)"); ok(at + 'reads like the script', same == [22, 22, 22, 65, 2, 240, 0, 0, 30, 0, 0], same)
        ok(at + 'no errors', not errs, errs[:3]); b.close()
print(f'{sum(OUT)} of {len(OUT)} passed'); print('OK' if all(OUT) else 'FAILED'); sys.exit(0 if all(OUT) else 1)
