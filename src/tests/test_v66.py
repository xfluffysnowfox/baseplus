"""v66: the Sunday check and Settings are two pages with one switch, and every control is still there. Run: python3 test_v66.py"""
import sys
from harness import *
OUT = []
def ok(name, cond, got=None):
    OUT.append(bool(cond)); print(('ok   ' if cond else 'FAIL ') + name + ('' if cond else f'  got {got!r}'))
CHECK = 's-w s-waist s-chest vt s-photos s-shave s-nails s-hair s-dental s-save sum copy'.split()
SETT = 'd-rules d-chg q-on d-ed p-in p-add sy-now sy-token snd-on'.split()
VIS = "ids=>ids.filter(i=>{const e=document.getElementById(i);return e&&e.getClientRects().length})"
serve(); repo = Repo(DATA)
with sync_playwright() as p:
    for day, plain in (('2026-12-27T09:00:00Z', 'check'), ('2026-12-29T09:00:00Z', 'settings')):
        for w, h in ((393, 852), (360, 740)):
            b, ctx, pg, errs = open_app(p, repo, w=w, h=h, fixed=day); at = f'{day[:10]} at {w}: '
            pg.goto(f'http://127.0.0.1:{PORT}/#today'); pg.wait_for_function("window.d19Fn&&document.querySelector('.d17r')", timeout=20000); pg.wait_for_timeout(1800)
            pg.evaluate("()=>{const o=document.querySelector('#d17ov');o&&o.click()}"); pg.wait_for_timeout(600)
            pg.locator('#gear').click(); pg.wait_for_timeout(1500); n = pg.evaluate('history.length')
            cur = lambda: pg.locator('.d20s [aria-current=page]').get_attribute('data-d20')
            ok(at + 'the gear opens ' + plain, cur() == plain, cur())
            for tab, on, off, title in (('settings', SETT, CHECK, 'Settings'), ('check', CHECK, SETT, 'Sunday')):
                if cur() != tab: pg.locator(f'[data-d20={tab}]').first.click(); pg.wait_for_timeout(700)
                ok(at + tab + ' shows its own', pg.evaluate(VIS, on) == on, [i for i in on if i not in pg.evaluate(VIS, on)])
                ok(at + tab + ' hides the other', pg.evaluate(VIS, off) == [], pg.evaluate(VIS, off))
                ok(at + tab + ' has its title', pg.locator('#x13bar h1').inner_text() == title, pg.locator('#x13bar h1').inner_text())
                ok(at + tab + ' fits', pg.evaluate('()=>document.documentElement.scrollWidth<=innerWidth'))
                ok(at + 'nothing is left out', pg.evaluate("()=>[...document.querySelectorAll('#v-sunday>*')].every(e=>e.classList.contains('d20x')||e.getClientRects().length)"))
            pg.locator('#s-w').fill('60'); pg.locator('[data-d20=settings]').first.click(); pg.wait_for_timeout(500); pg.locator('[data-d20=check]').first.click(); pg.wait_for_timeout(500)
            ok(at + 'typed numbers survive the switch', pg.locator('#s-w').input_value() == '60', pg.locator('#s-w').input_value())
            ok(at + 'the switch adds no Back steps', pg.evaluate('history.length') == n, pg.evaluate('history.length'))
            pg.go_back(); pg.wait_for_timeout(1500); ok(at + 'Back goes to Main', pg.evaluate("()=>!document.querySelector('#v-today').hidden"))
            pg.goto(f'http://127.0.0.1:{PORT}/?su=https%3A%2F%2Fyoutu.be%2Fdemo'); pg.wait_for_timeout(2500); ok(at + 'a shared link lands on Edits', pg.evaluate(VIS, ['d-ed']) == ['d-ed'] and cur() == 'settings')
            ok(at + 'no errors', not errs, errs[:3]); b.close()
print(f'{sum(OUT)} of {len(OUT)} passed'); print('OK' if all(OUT) else 'FAILED'); sys.exit(0 if all(OUT) else 1)
