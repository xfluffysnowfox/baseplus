"""v59 emergency quest: the red banner shows the time left, the tape is the share of the window still open, ticks, note, Done and Skip save the same log,
it is visible when it drops while the app is resting, and it fits a small phone and a wide screen. The quests are made up."""
from harness import *
import json
srv = serve(); U = f'http://127.0.0.1:{PORT}/index.html#today'; D = '2026-12-22'
Q = {'id': 'eqt', 't': 'Say one thing in the club meet', 'drop': '16:45', 'until': '19:30', 'min': 20, 'xp': 3, 'where': 'The meet', 'who': 'Whoever runs it', 'say': ['One', 'Two', 'Three'], 'exit': 'Leave it', 'done': ['Spoke', 'Took a job', 'Messaged'], 'why': 'Because'}
Q2 = dict(Q, id='eq2', t='Ask one question', drop='16:50', until='17:12', who='')
def go(p, at, qs=(Q,)):
    r = Repo(DATA); r.files[f'eq/{D}.json'] = json.dumps({'date': D, 'quests': list(qs)}).encode()
    if f'log/{D}.json' in r.files: l = json.loads(r.files[f'log/{D}.json']); l.pop('eq', None); r.files[f'log/{D}.json'] = json.dumps(l).encode()
    b, ctx, pg, errs = open_app(p, r, fixed=f'{D}T{at}+05:30'); pg.goto(U); pg.wait_for_timeout(2200); return r, b, pg, errs
log = lambda r: json.loads(r.files.get(f'log/{D}.json', b'{}')).get('eq', {})
CK = "()=>[...document.querySelectorAll('.eqtop')].map(e=>[e.querySelector('.eqtop-ck b').textContent,e.querySelector('.eqtop-ck span').textContent,Math.round(parseFloat(e.querySelector('.eqtop-tp').style.getPropertyValue('--p'))),e.classList.contains('hot')])"
with sync_playwright() as p:
    for at, want in (('17:00:00', ['2:30', 'hours left', 91, False]), ('18:31:00', ['59', 'minutes left', 36, False]), ('19:21:00', ['9', 'minutes left', 10, True])):
        r, b, pg, errs = go(p, at); assert pg.evaluate(CK) == [want], (at, pg.evaluate(CK)); assert not errs, errs
        if at != '17:00:00': b.close(); continue
        for vw in (360, 412, 1280):
            pg.set_viewport_size({'width': vw, 'height': 800}); pg.wait_for_timeout(200); assert pg.evaluate("()=>document.documentElement.scrollWidth-innerWidth") <= 0, vw
        pg.set_viewport_size({'width': 412, 'height': 900}); ok = lambda: pg.evaluate("document.querySelector('.eqtop').classList.contains('ok')")
        pg.locator('[data-eqhit]').nth(0).check(); assert not ok(); pg.locator('[data-eqhit]').nth(2).check(); assert ok(), 'two of three counts'
        pg.locator('[data-eqnote]').fill('Took it'); pg.locator('[data-eqnote]').blur(); pg.wait_for_timeout(300); pg.locator('[data-eqdone]').click(); pg.wait_for_timeout(4000)
        e = log(r)['eqt']; assert pg.locator('.eqtop').count() == 0 and (e['st'], e['hit'], e['n'], e['xp']) == ('done', [1, 0, 1], 'Took it', 3), e
        b.close()
    r, b, pg, errs = go(p, '17:00:00', (Q, Q2)); assert [x[0] for x in pg.evaluate(CK)] == ['2:30', '12'], pg.evaluate(CK)
    pg.locator('[data-eqskip]').first.click(); pg.wait_for_timeout(600)
    if pg.locator('#sheet').is_visible(): pg.locator('#sh-yes').click()
    pg.wait_for_timeout(4000); assert pg.locator('.eqtop').count() == 1 and log(r)['eqt']['st'] == 'skip', log(r); assert not errs, errs; b.close()
    for at in ('10:00:00', '20:00:00'):
        r, b, pg, errs = go(p, at); assert pg.locator('.eqtop').count() == 0, at; pg.locator('[data-qnall]').click(); pg.wait_for_timeout(300); assert pg.locator('.t-eq').count() == 1, at; b.close()
    r, b, pg, errs = go(p, '16:44:40'); pg.wait_for_function("document.body.classList.contains('zz')", timeout=40000); pg.wait_for_selector('.eqtop', timeout=40000, state='attached'); pg.wait_for_timeout(1500)
    s = pg.evaluate("()=>{const e=document.querySelector('.eqtop');return [document.body.classList.contains('zz'),getComputedStyle(e).clipPath,document.elementFromPoint(200,250).closest('.eqtop')===e]}")
    assert s[0] and s[2], ('a quest that drops while the app rests must be on the screen', s); assert not errs, errs; b.close()
print('OK')
