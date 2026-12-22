"""v55 Mind: titles and ranks never touch, the seal lights a third per finished rung, tab changes land where they should, nothing scrolls sideways."""
from harness import *
srv = serve()
JS = """()=>{const h=document.querySelector('#x13bar h1'),hh=document.querySelector('#hero-mind .ht h2'),g=document.createRange();g.selectNodeContents(x13Debug().tab==='today'?hh:h);const b=document.querySelector('#x13bar .x-badge b'),m=document.querySelector('#mtour'),t=g.getBoundingClientRect(),mr=m.getBoundingClientRect();
 return {t:x13Debug().tab,h:h.textContent,gap:b?Math.round((mr.width?mr.right:t.right)<b.getBoundingClientRect().left?1:0):1,seal:mr.width?Math.round(mr.left-t.right):null,crumb:document.querySelector('#crumb').textContent,sw:document.documentElement.scrollWidth,w:innerWidth}}"""
TAP = "t=>document.querySelector(`#dock a[href='#mind/${t}']`).click()"
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, Repo(DATA), fixed='2026-12-22T10:00:00+05:30')
    for w in (360, 412):
        pg.set_viewport_size({'width': w, 'height': 860})
        pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(800)
        pg.goto(f'http://127.0.0.1:{PORT}/index.html#mind'); pg.wait_for_timeout(1500)
        pg.wait_for_function("!document.body.classList.contains('v8op')", timeout=15000); pg.wait_for_timeout(1500)
        seen = []
        for t in ('today', 'study', 'social', 'room', 'social', 'today'):
            if seen: pg.evaluate(TAP, t); pg.wait_for_timeout(1500)
            seen.append(pg.evaluate(JS)); print(seen[-1])
        assert [d['t'] for d in seen] == ['today', 'study', 'social', 'room', 'social', 'today']
        assert all(d['sw'] <= d['w'] for d in seen), 'sideways scroll'
        assert all(d['gap'] for d in seen), 'title or seal touches the rank'
        assert all(d['seal'] is None or d['seal'] >= 0 for d in seen), 'the seal touches the title'
        assert seen[1]['crumb'] == 'Mind' and seen[2]['crumb'] == 'White Room'
    pg.evaluate(TAP, 'today'); pg.wait_for_timeout(600)
    k = lambda: pg.evaluate("+getComputedStyle(document.querySelector('#mtour .lit')).getPropertyValue('--k')")
    n0 = k(); assert 'done by' in pg.locator('#mind-body .fin').first.inner_text()
    pg.locator('#mind-body .x-task .rung').first.click(); pg.wait_for_timeout(1200)
    assert abs(k() - n0 - 1 / 3) < .01, (n0, k())
    assert not errs, errs
    b.close()
print('OK')
