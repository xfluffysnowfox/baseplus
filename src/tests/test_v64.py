"""v64: the slash between worlds, the stone, the drone on Mind, the fight call, the cut scenes, the week on Progress, embers. Run: python3 test_v64.py"""
import json, sys
from harness import *
OUT = []
def ok(name, cond, got=None):
    OUT.append(bool(cond)); print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got!r}'))
TRAIN = '2026-12-28'
def lib(repo):
    rung = lambda t, **k: dict({'t': t, 'd': ['First step', 'Second step'], 'sk': ['theory'], 'min': 40, 'xp': 2}, **k)
    for d in ('2026-12-26', TRAIN):
        repo.files[f'plan/{d}.json'] = json.dumps({'label': 'Test day',
            'mind': {'b': rung('Drone: Motor channels 1 and 2 (session 4)', min=45), 'p1': rung('Sheet, eight questions'), 'p2': rung('Teach it back')},
            'body': {'b': rung('Mobility, 20 min', min=20), 'p1': rung('Boxing: 6 rounds', min=40), 'p2': rung('Extra set')},
            'look': {'b': rung('Face wash and sunscreen', min=5), 'p1': rung('Posture walk'), 'p2': rung('Protein')}}).encode()
    for k in [k for k in repo.files if k.startswith('log/') and k >= 'log/2026-12-26.json']: del repo.files[k]
    dr = json.loads(repo.files['mind/drone.json']); dr['wait'] = None
    dr['days'] = [x for x in dr['days'] if x['d'] < '2026-12-26'] + [{'d': d, 't': 'Motor board', 's': [4, 5, 6], 'min': 135} for d in ('2026-12-26', TRAIN)]
    repo.files['mind/drone.json'] = json.dumps(dr).encode()
    return repo
def start(p, repo, fixed, w=393):
    b, ctx, pg, errs = open_app(p, repo, w=w, h=852, fixed=fixed)
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_function("window.d18Debug&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const o=document.querySelector('#d17ov');o&&o.click()}"); pg.wait_for_timeout(700)
    return b, ctx, pg, errs
SEE = """async a=>{const s=new Set();const t0=performance.now();(0,eval)(a);while(performance.now()-t0<900){if(document.querySelector('.d18l'))s.add('line');const c=document.documentElement.dataset.cut;if(c)s.add(c);await new Promise(z=>requestAnimationFrame(z))}return[...s].sort()}"""
serve(); repo = lib(Repo(DATA))
with sync_playwright() as p:
    b, ctx, pg, errs = start(p, repo, '2026-12-26T09:00:00Z')
    go = lambda s: pg.evaluate(SEE, f"document.querySelector('{s}').click()")
    s = go('#t-quests'); ok('Quests opens with the slash', s == ['in', 'line'], s)
    pg.wait_for_timeout(700); ok('the quest card is still dealt', pg.locator('#v-quests .x-mis').count() >= 1)
    s = go('#t-today'); ok('and shuts with it', s == ['line', 'out'], s)
    pg.wait_for_timeout(700); ok('nothing is left behind', pg.evaluate("()=>!document.documentElement.dataset.cut&&!document.querySelector('#d18cut,.d18l')"))
    s = go('#t-mind'); ok('Mind opens on his video, cut open by the slash', 'line' in s and pg.evaluate("()=>!!document.querySelector('#op video,#op img')"), s)
    pg.wait_for_timeout(4200); ok('the opening ends and the looping video plays', pg.evaluate("()=>document.querySelector('#op').hidden&&!!document.querySelector('#hero-mind video')"))
    ok('the red stone sits on the next task', pg.locator('#mind-body .x-task .d18st').count() == 1)
    ok('the drone stands under the task', pg.locator('#mind-body a.d18dr .c-dr').count() == 1 and '2 of 12' in pg.locator('a.d18dr').inner_text(), pg.locator('a.d18dr').count())
    ok('the drawing is whole', pg.evaluate("()=>[...document.querySelectorAll('a.d18dr .c-dr g>*')].every(e=>getComputedStyle(e).strokeDashoffset==='0px')"))
    pg.locator('a.d18dr').click(); pg.wait_for_timeout(900); ok('and opens the drone board', pg.evaluate("()=>location.hash") == '#mind/study/drone', pg.evaluate("()=>location.hash"))
    go('#t-today'); pg.wait_for_timeout(900)
    s = go('#t-progress'); pg.wait_for_timeout(1500); d = pg.evaluate('d18Debug()')
    ok('Progress opens with the week', pg.evaluate("()=>{const w=document.querySelector('.d18w'),s=document.querySelector('.p-stage');return w&&s&&w.getBoundingClientRect().bottom<=s.getBoundingClientRect().top+2}"))
    ok('its number is the XP of the week', int(pg.locator('.d18w .n b').inner_text()) == d['week'], (pg.locator('.d18w .n b').inner_text(), d['week']))
    n = pg.locator('.d18w u i').count(); ok('one piece per XP', abs(n - d['week']) <= 2, (n, d['week']))
    ok('what he built is listed', pg.locator('.d18b .li').count() == min(7, len(d['built'])) and len(d['built']) > 0, len(d['built']))
    ok('the sword starts under the week', pg.evaluate("()=>Math.abs(parseFloat(getComputedStyle(document.querySelector('#pblade')).top)-document.querySelector('.d18w').offsetHeight)<3"))
    ok('rank, road and records are still there', pg.evaluate("()=>['.p-rk','.p-road li','.p-day','.x-stats.three','#pblade .b14bl'].every(q=>document.querySelector(q))"))
    pg.evaluate("location.hash='#progress/rust'"); pg.wait_for_timeout(1000); ok('the sword turns back for Rust', pg.evaluate("()=>getComputedStyle(document.querySelector('#pblade')).top") == '0px')
    ok('no errors', not errs, errs[:3])
    # nothing pokes out sideways
    for h in ('today', 'progress', 'mind', 'mind/room'):
        pg.evaluate(f"location.hash='#{h}'"); pg.wait_for_timeout(1200)
        ok(f'{h} fits the phone', pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'))
    b.close()
    # a training day: the round is called, then the session opens
    repo.files[f'log/{TRAIN}.json'] = json.dumps({'lv': {'body': 1}, 'at': TRAIN + 'T10:00:00Z'}).encode()
    b, ctx, pg, errs = start(p, repo, TRAIN + 'T11:00:00Z', 360)
    pg.evaluate("location.hash='#shadow'"); pg.wait_for_timeout(4600)
    ok('the wheel turns', pg.evaluate("()=>[...document.querySelectorAll('#sring g')].some(g=>g.getAnimations().some(a=>a.playState==='running'))"))
    q = pg.locator('#v-shadow [data-run^="body"]').first; ok('the gate can be entered', q.is_visible())
    if q.count():
        q.click(); pg.wait_for_timeout(450); ok('Round 1 is called', pg.locator('#d18rd b').count() == 2 and not pg.evaluate('d18Debug().run'))
        pg.wait_for_timeout(1700); ok('then the session opens', pg.evaluate('d18Debug().run') and pg.locator('#d18rd').count() == 0)
    ok('no errors on a training day', not errs, errs[:3]); b.close()
    # the three scenes, late embers
    b, ctx, pg, errs = start(p, repo, '2026-12-26T16:30:00Z')
    ok('embers rise late', pg.locator('.d18em i').count() >= 6, pg.locator('.d18em i').count())
    pg.evaluate("location.hash='#shadow/look'"); pg.wait_for_timeout(4600)
    for k, w in (('arise', 'ARISE'), ('gate', 'Gate cleared'), ('rank', 'Hunter Rank D')):
        pg.evaluate(f"d18Fn.scene('{k}')"); pg.wait_for_timeout(1700)
        ok(k + ' is cut in two', pg.locator('#ax .d18hf').count() == 2 and pg.locator('#ax .d18sl').count() == 1 and pg.locator('#ax h2 .a').inner_text().lower() == w.lower(), pg.locator('#ax').count())
        ok(k + ': the slash misses the words', pg.evaluate("()=>{const y=x=>innerHeight*(.904-.16*x/innerWidth)-innerHeight*.008;return [...document.querySelectorAll('#ax h2,#ax p,#ax small')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<y(r.left)&&r.bottom<y(r.right)})}"))
        pg.evaluate("document.querySelector('#ax').remove()"); pg.wait_for_timeout(300)
    ok('no errors in the scenes', not errs, errs[:3]); b.close()
print(f'{sum(OUT)} of {len(OUT)} passed'); print('OK' if all(OUT) else 'FAILED'); sys.exit(0 if all(OUT) else 1)
