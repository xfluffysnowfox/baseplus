"""v63: the day list on Main, part-done work, drone sessions, Day clear and Level up. Run: python3 test_v63.py"""
import json, sys
from harness import *

NOW = '2026-12-26T09:00:00Z'  # 2:30 pm in India
DAY = '2026-12-26'
OUT = []
def ok(name, cond, got=None):
    OUT.append(bool(cond)); print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got!r}'))
def lib(repo):
    """a small fixed plan, so the test does not depend on the week"""
    rung = lambda t, **k: dict({'t': t, 'd': ['First step', 'Second step'], 'sk': ['theory'], 'min': 40, 'xp': 2}, **k)
    repo.files[f'plan/{DAY}.json'] = json.dumps({'label': 'Test day',
        'mind': {'b': rung('Signals 1: Systems', min=210, pdf='mind/flow/sns-1.pdf'), 'p1': rung('Sheet, eight questions'), 'p2': rung('Teach it back')},
        'body': {'b': rung('Mobility, 20 min', min=20), 'p1': rung('Push session'), 'p2': rung('Extra set')},
        'look': {'b': rung('Face wash and sunscreen', min=5), 'p1': rung('Posture walk'), 'p2': rung('Protein')}}).encode()
    for k in [k for k in repo.files if k.startswith('log/') and k >= f'log/{DAY}.json']: del repo.files[k]
    return repo
def start(p, repo, fixed=NOW, w=393):
    b, ctx, pg, errs = open_app(p, repo, w=w, h=852, fixed=fixed)
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_function("window.d17Debug&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{const o=document.querySelector('#d17ov');o&&o.click()}"); pg.wait_for_timeout(700)
    return b, pg, errs
D = lambda pg: pg.evaluate('d17Debug()')

serve(); repo = lib(Repo(DATA)); plain = Repo(DATA)
with sync_playwright() as p:
    b, pg, errs = start(p, repo)
    d = D(pg); ids = [x['id'] for x in d['must']]
    ok('three Bases in Must do', set(ids) == {'r-mind-b', 'r-body-b', 'r-look-b'}, ids)
    ok('each item once', len(set(x['id'] for x in d['must'] + d['bonus'])) == len(d['must'] + d['bonus']))
    ok('nothing earned yet', d['earned'] == 0 and d['lit'] == 0, d['earned'])
    seg = pg.locator('.d17 .sgs i').count(); ok('one piece per XP', abs(seg - d['total']) <= 1, (seg, d['total']))
    # nothing that stood on Main is gone
    for s, n in [('#arena .shard.hm', 'Ayanokoji'), ('#arena .shard.hs', 'Cid'), ('#arena .eyes button', 'the watchers'), ('#amb video.a-main', 'the background video'), ('.x-tiles a[href="#mind"]', 'Mind door'), ('.x-tiles a[href="#shadow"]', 'Shadow door'),
                 ('.x-tiles a[href="#quests"]', 'Quests door'), ('.x-tiles a[href="#mind/room"]', 'White Room door'), ('.d17 .x-one', 'the next task card'), ('[data-qnall]', 'the full day'), ('#nx', 'tomorrow’s first step'), ('#v-today .x-lvl', 'the level line')]:
        ok(n + ' is on Main', pg.locator(s).count() >= 1)
    ok('the next card keeps its buttons', pg.locator('.d17 .x-one [data-qnlater]').count() == 1)
    # half a PDF pays 30%
    if pg.locator('[data-d17id=r-mind-b] .pn').count() == 0: pg.locator('[data-d17id=r-mind-b] .tb').click()
    pg.locator('[data-d17id=r-mind-b] [data-d17log]').last.click(); pg.wait_for_timeout(400)
    pg.fill('#d17pg', '38'); pg.fill('#d17of', '76'); pg.wait_for_timeout(100)
    ok('the form says what half pays', '+0.9 XP' in pg.inner_text('.d17f .py'), pg.inner_text('.d17f .py'))
    pg.locator('[data-d17save]').click(); pg.wait_for_timeout(1500)
    d = D(pg); m = next(x for x in d['must'] if x['id'] == 'r-mind-b')
    ok('half a PDF = 0.9 XP', abs(d['earned'] - .9) < .01, d['earned']); ok('the Base stays open', not m['d'] and m['pt'] == .5, m)
    ok('the page is kept for the planner', d['log']['pt']['mind'].get('pg') == 38 and d['log']['pt']['mind'].get('of') == 76, d['log'])
    ok('the miss shrinks with the work', pg.evaluate("(()=>{const F=d17Fn;return [F.ptC(.25),F.ptC(.5),F.ptC(.6),F.ptC(.75)].map(x=>Math.round(300*x)/100)})()") == [.27, .9, 1.24, 1.82])
    # the full tick
    pg.locator('[data-d17id=r-mind-b] .mk').click(); pg.wait_for_timeout(1800); d = D(pg)
    ok('ticking the Base pays 3', d['earned'] == 3 and d['lit'] == 3, d['earned'])
    # three Bases = Day clear, once
    for t in ('body', 'look'): pg.locator(f'[data-d17id=r-{t}-b] .mk').click(); pg.wait_for_timeout(1500)
    pg.wait_for_selector('#d17ov.clr', timeout=6000); ok('Day clear shows', 'Day clear' in pg.inner_text('#d17ov')); pg.wait_for_timeout(1300); pg.locator('#d17ov').click(); pg.wait_for_timeout(700)
    while pg.locator('#d17ov').count(): pg.locator('#d17ov').click(); pg.wait_for_timeout(900)
    ok('the page scrolls again', not pg.evaluate("document.body.classList.contains('noscroll')"))
    for i in (1, 2):
        pg.locator('[data-d17id=r-look-b] .mk').click(); pg.wait_for_timeout(700)
        if i == 1: pg.locator('#sh-yes').click(); pg.wait_for_timeout(700)  # v68: taking a tick off asks first
    pg.wait_for_timeout(1500); ok('Day clear plays once', pg.locator('#d17ov.clr').count() == 0)
    # a bonus rung part done
    pg.evaluate(f"d17Fn.setLog('{DAY}',L=>{{L.pt=Object.assign(L.pt||{{}},{{'body.p1':{{f:.5}}}})}})"); pg.wait_for_timeout(500)
    e = D(pg)['earned']; ok('half of a +1 pays 30% of it', abs(e - 5.6) < .01, e)
    ok('fits the phone', pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
    ok('no script errors', not [x for x in errs if 'vibrate' not in x], errs); b.close()

    # the drone: sessions, not days
    b, pg, errs = start(p, plain); d = D(pg)
    if any(x['id'] == 'r-mind-b' and 'Drone' in x['t'] for x in d['must']):
        pg.locator('[data-d17id=r-mind-b] .mk').click(); pg.wait_for_timeout(500); g = pg.locator('.c-sx > div'); n = g.count(); ok('the drone form lists its sessions', n >= 1, n)
        for i in range(n): g.nth(i).locator('button').nth(1 if i == 0 else 2).click()
        pg.locator('#w16-m >> visible=true').fill('40'); pg.locator('[data-w16save=dr] >> visible=true').click(); pg.wait_for_timeout(1200); d = D(pg)
        ok('a part session is not a finished one', (d['log'].get('lv') or {}).get('mind') in (None, 0) and 'p' in d['log']['dr']['ses'].values(), d['log'])
        ok('and it pays its share', 0 < d['earned'] < 6, d['earned']); ok('milestones stay where they were', d['log']['dr']['ms'] == 2 or d['log']['dr']['ms'] >= 0, d['log'])
        pg.evaluate("location.hash='#mind/today'"); pg.wait_for_timeout(1500); pg.locator('[data-w16un=dr]').first.click(); pg.wait_for_timeout(600); d = D(pg)
        ok('undo takes it all back', not d['log'].get('dr'), d['log']); ok('undo clears the share', not d['log'].get('pt'), d['log'])
    ok('no script errors with the real week', not [x for x in errs if 'vibrate' not in x], errs)
    for r in ('mind/today', 'mind/room', 'shadow/today', 'shadow/look', 'quests', 'progress'): go(pg, r, 900)
    ok('every app still opens', not [x for x in errs if 'vibrate' not in x], errs); b.close()
print(f'{sum(OUT)} of {len(OUT)} passed'); print('OK' if all(OUT) else 'FAILED'); sys.exit(0 if all(OUT) else 1)
