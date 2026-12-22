"""v57 Progress: the sword stays on the page and turns with the tab, its rust is the share of XP that rusted, nothing is cut off or scrolls sideways."""
from harness import *
srv = serve(); U = f'http://127.0.0.1:{PORT}/index.html#'
B = "()=>{const e=document.querySelector('#pblade .b14bl'),b=e.getBoundingClientRect(),m=document.querySelector('main').getBoundingClientRect();return {l:b.left-m.left,r:b.right-m.right,cx:(b.left+b.right)/2-m.left,sw:document.documentElement.scrollWidth-innerWidth,pt:document.body.dataset.pt}}"
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, Repo(DATA), fixed='2026-12-22T10:00:00+05:30')
    for w in (360, 412, 1280):
        pg.set_viewport_size({'width': w, 'height': 860})
        pg.goto(U + 'today'); pg.wait_for_timeout(500); assert pg.locator('#pblade').is_hidden(), 'the sword is only on Progress'
        pg.goto(U + 'progress'); pg.wait_for_timeout(1800)
        d = pg.evaluate(B); print(w, d); assert d['sw'] <= 0 and abs(d['r'] - 20) <= 3 and d['l'] > 120, 'the sword stands at the right edge of the page'
        # no text of the left column under the rank marks
        HIT = "()=>{const R=e=>{const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect()},L=[...document.querySelectorAll('.p-col dd,.p-col p,.p-lv,.p-stage .bar')].map(e=>e.className==='bar'?e.getBoundingClientRect():R(e)),M=[...document.querySelectorAll('.p-road li')].map(e=>e.getBoundingClientRect());return L.filter(a=>M.some(m=>a.right>m.left&&a.top<m.bottom-6&&a.bottom>m.top+6)).length}"
        assert pg.evaluate(HIT) == 0, 'the numbers run into the rank marks'
        pg.evaluate("()=>{const d=document.querySelectorAll('.p-stage dd');d[3].textContent='128 XP behind';d[4].textContent='2, chain broken'}"); assert pg.evaluate(HIT) == 0, 'long values run into the rank marks'
        pg.evaluate("window.__s=document.querySelector('#pblade .b14bl')")
        for t in ('rust', 'stats', 'flow', 'rank'):
            pg.evaluate("t=>document.querySelector(`#dock a[href='#progress/${t}']`).click()", t); pg.wait_for_timeout(1000)
            d = pg.evaluate(B); assert d['pt'] == t and d['sw'] <= 0
            assert pg.evaluate("__s.isConnected"), 'the same sword turns, it is not built again'
    X = pg.evaluate("()=>{const c=document.querySelector('#pblade .b14ru');return [parseFloat(c.style.getPropertyValue('--b')),...[...document.querySelectorAll('.p-stage dd')].slice(0,2).map(e=>+e.textContent)]}")
    print('rust edge, rank xp, lifetime', X); r = 1 - X[1] / X[2]
    assert abs(X[0] - (-120 if r < .005 else 700 if r > .995 else 40 + r * 510)) <= 20, 'the rust ends where the numbers say'
    assert not errs, errs
    b.close()
print('OK')
