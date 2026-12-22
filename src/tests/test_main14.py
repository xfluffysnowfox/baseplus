"""v53 Main: two halves only, every part on the same two edges, the line leans on whoever trained less, no sideways scroll at any width."""
from harness import *
srv = serve()
JS = """()=>{const r=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.left),Math.round(b.right)]};
 return {w:innerWidth,sw:document.documentElement.scrollWidth,halves:[...document.querySelectorAll('#arena .shard')].map(e=>e.dataset.go),lead:[...document.querySelectorAll('#arena .shard.lead')].map(e=>e.dataset.go),
  eyes:[...document.querySelectorAll('#arena .eyes button')].map(e=>e.dataset.go),arena:r('#arena'),tiles:r('.x-tiles'),lvl:r('.x-lvl'),then:r('.x-then'),h1:r('#top h1'),x:document.querySelector('#arena').style.getPropertyValue('--x')}}"""
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, Repo(DATA), fixed='2026-12-22T10:00:00+05:30')
    for w in (360, 412, 480):
        pg.set_viewport_size({'width': w, 'height': 860})
        pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(3200)
        d = pg.evaluate(JS); print(d)
        assert d['sw'] <= d['w'], 'sideways scroll'
        assert d['halves'] == ['mind', 'shadow'] and len(d['lead']) == 1, 'only Mind and Shadow can lead'
        assert all(g.startswith('quests') for g in d['eyes'])
        assert d['arena'] == d['tiles'], 'arena and doors share their edges'
        assert d['lvl'][0] == d['then'][0] == d['h1'][0] and d['lvl'][1] == d['then'][1], 'text shares one left and right edge'
        assert 41 <= float(d['x'].rstrip('%')) <= 59
    assert not errs, errs
    b.close()
print('OK')
