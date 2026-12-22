"""v54 Shadow: the four tabs share one stage (title and window never move), a quick run of taps lands on the last one, nothing scrolls sideways."""
from harness import *
srv = serve()
JS = """()=>{const r=q=>{const b=document.querySelector(q).getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right)]};
 return {t:x13Debug().tab,h:document.querySelector('#x13bar h1').textContent,title:r('#x13bar h1')[1],gap:(()=>{const g=document.createRange();g.selectNodeContents(document.querySelector('#x13bar h1'));return Math.round(document.querySelector('#x13bar .x-badge span').getBoundingClientRect().left-g.getBoundingClientRect().right)})(),win:r('.x-win'),sw:document.documentElement.scrollWidth,w:innerWidth}}"""
TAP = "t=>document.querySelector(`#dock a[href='#shadow/${t}']`).click()"
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, Repo(DATA), fixed='2026-12-22T10:00:00+05:30')
    for w in (360, 412):
        pg.set_viewport_size({'width': w, 'height': 860})
        pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(800)
        pg.goto(f'http://127.0.0.1:{PORT}/index.html#shadow'); pg.wait_for_timeout(1500)
        pg.wait_for_function("!document.body.classList.contains('v8op')", timeout=15000); pg.wait_for_timeout(2300)
        seen = []
        for t in ('fight', 'look', 'status', 'army'):
            if t != 'fight': pg.evaluate(TAP, t); pg.wait_for_timeout(1000)
            seen.append(pg.evaluate(JS)); print(seen[-1])
        assert [d['h'] for d in seen] == ['Shadow', 'Look', 'Status', 'Army']
        assert all(d['sw'] <= d['w'] for d in seen), 'sideways scroll'
        assert max(d['title'] for d in seen) - min(d['title'] for d in seen) <= 2, 'the title stays put'
        assert max(d['win'][1] for d in seen) - min(d['win'][1] for d in seen) <= 2, 'the window stays put'
        assert all(d['gap'] >= 4 for d in seen), 'title and rank do not touch'
        assert len({(d['win'][0], d['win'][2]) for d in seen}) == 1, 'the window keeps its edges'
        for t in ('look', 'status', 'army', 'look'): pg.evaluate(TAP, t); pg.wait_for_timeout(50)
        pg.wait_for_timeout(1200); assert pg.evaluate(JS)['h'] == 'Look'
    assert not errs, errs
    b.close()
print('OK')
