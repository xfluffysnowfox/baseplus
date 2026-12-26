"""v65: White Room lamps, exam lines, rust coming off, the leaning card, a rest day on Shadow, the week on one screen. Run: python3 test_v65.py"""
import json, sys
from harness import *
OUT = []
def ok(name, cond, got=None):
    OUT.append(bool(cond)); print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got!r}'))
def lib(repo):
    rung = lambda t, **k: dict({'t': t, 'd': ['First step', 'Second step'], 'sk': ['theory'], 'min': 40, 'xp': 2}, **k)
    rest = {'t': 'Rest day: toe touch', 'd': ['Ten breaths'], 'min': 5, 'rest': True}
    for d, b in (('2026-12-26', {'b': rest, 'p1': rest, 'p2': rest}), ('2026-12-27', {'b': dict(rest, rest=False), 'p1': rest, 'p2': rest}), ('2026-12-28', {'b': rung('Mobility, 20 min', min=20), 'p1': rung('Taekwondo: 5 rounds'), 'p2': rung('Extra set')})):
        repo.files[f'plan/{d}.json'] = json.dumps({'label': 'Test day', 'mind': {'b': rung('Sheet, eight questions'), 'p1': rung('Read'), 'p2': rung('Teach it back')}, 'body': b,
            'look': {'b': rung('Face wash and sunscreen', min=5), 'p1': rung('Posture walk'), 'p2': rung('Protein')}}).encode()
    for k in [k for k in repo.files if k.startswith('log/') and k >= 'log/2026-12-26.json']: del repo.files[k]
    return repo
def start(p, repo, fixed, w=393, h=852, close=True, **k):
    b, ctx, pg, errs = open_app(p, repo, w=w, h=h, fixed=fixed, **k)
    pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_function("window.d19Fn&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(1800)
    if close: pg.evaluate("()=>{const o=document.querySelector('#d17ov');o&&o.click()}"); pg.wait_for_timeout(700)
    return b, ctx, pg, errs
serve(); repo = lib(Repo(DATA))
with sync_playwright() as p:
    b, ctx, pg, errs = start(p, repo, '2026-12-26T09:00:00Z')
    pg.evaluate("location.hash='#mind/room'"); pg.wait_for_timeout(900)
    ok('four lamps come on', pg.locator('.d19lp i').count() == 4, pg.locator('.d19lp i').count())
    pg.wait_for_timeout(3000); ok('and leave the picture clear', pg.locator('.d19lp').count() == 0 and pg.locator('#mwr .d19on').count() == 0)
    pg.evaluate("location.hash='#mind/study'"); pg.wait_for_timeout(2600)
    ok('the next paper has its line', pg.locator('.x-exam+.d19ln').count() == 1)
    w = pg.evaluate("()=>[...document.querySelectorAll('.x-paper:has(em.n)')].map(e=>[parseFloat(e.style.getPropertyValue('--s')),parseInt(e.querySelector('em').textContent)])")
    ok('nearer papers have longer lines', len(w) > 2 and all((a[0] >= z[0]) == (a[1] <= z[1]) or a[0] == z[0] for a in w for z in w), w)
    ok('names and dates do not touch', pg.evaluate("()=>[...document.querySelectorAll('.x-paper:has(em.n)')].every(e=>{const a=e.querySelector('b').getBoundingClientRect(),b=e.querySelector('span').getBoundingClientRect(),c=e.querySelector('em').getBoundingClientRect();return a.bottom<=b.top+1&&a.right<=c.left})"))
    pg.evaluate("location.hash='#shadow'"); pg.wait_for_timeout(4700)
    ok('a rest day slows the wheel', pg.evaluate("()=>document.body.classList.contains('d19rest')&&[...document.querySelectorAll('#sring g')].every(g=>g.getAnimations().some(a=>a.effect.getTiming().duration>=180000&&a.playState==='running'))"))
    ok('and names the next fight', 'Taekwondo: 5 rounds' in pg.locator('.d19nf').inner_text() and 'Mon 28' in pg.locator('.d19nf').inner_text(), pg.locator('.d19nf').count() and pg.locator('.d19nf').inner_text())
    pg.evaluate("location.hash='#quests'"); pg.wait_for_timeout(1500)
    pg.evaluate("()=>{d19Fn.tilt(40,0);d19Fn.tilt(30,22)}"); pg.wait_for_timeout(700)
    ry = pg.evaluate("()=>parseFloat(document.querySelector('#v-quests .x-mis').style.getPropertyValue('--ry'))"); ok('the card leans with the phone', 5 < ry < 9.1, ry)
    ok('and nothing sticks out', pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+1'))
    pg.evaluate("localStorage.setItem('baseplus.blade','560')"); pg.evaluate("location.hash='#progress'"); pg.wait_for_timeout(1000)
    ok('won-back XP takes rust off', pg.locator('#pblade .d19fl i').count() == 16); pg.wait_for_timeout(3000)
    ok('and the sword ends where the rust is', pg.evaluate("()=>document.querySelector('#pblade .b14ru').style.getPropertyValue('--b')===localStorage.getItem('baseplus.blade')+'px'&&!document.querySelector('.d19fl')"))
    ok('no errors', not errs, errs[:3]); b.close()
    # Sunday evening
    for w, h in ((393, 852), (360, 740)):
        b, ctx, pg, errs = start(p, repo, '2026-12-27T13:00:00Z', w, h, close=False); pg.wait_for_timeout(1500)
        ok(f'the week opens on Sunday evening at {w}', pg.locator('#d17ov.w19').count() == 1)
        ok('its number is the XP of the week', pg.locator('.w19 .n b').inner_text() == str(pg.evaluate('d18Debug().week')), pg.locator('.w19 .n b').inner_text())
        ok('its bars can be seen', pg.evaluate("()=>{const i=document.querySelector('.w19 u i').getBoundingClientRect();return i.width>8&&i.height>2}"))
        ok('it fits one screen', pg.evaluate("()=>{const o=document.querySelector('.w19');return o.scrollHeight<=o.clientHeight+1&&o.scrollWidth<=o.clientWidth}"), pg.evaluate("()=>[document.querySelector('.w19').scrollHeight,innerHeight]"))
        pg.locator('.w19 .cl').click(); pg.wait_for_timeout(500); ok('Close closes it', pg.locator('#d17ov').count() == 0 and not pg.evaluate("()=>document.body.classList.contains('noscroll')"))
        pg.reload(); pg.wait_for_function("window.d19Fn&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(3500); ok('it does not come back by itself', pg.locator('#d17ov.w19').count() == 0)
        pg.evaluate("location.hash='#sunday'"); pg.wait_for_timeout(1300); pg.locator('[data-d19wk]').click(); pg.wait_for_timeout(500)
        ok('the Sunday page opens it again', pg.locator('#d17ov.w19').count() == 1); ok('no errors on Sunday', not errs, errs[:3]); b.close()
print(f'{sum(OUT)} of {len(OUT)} passed'); print('OK' if all(OUT) else 'FAILED'); sys.exit(0 if all(OUT) else 1)
