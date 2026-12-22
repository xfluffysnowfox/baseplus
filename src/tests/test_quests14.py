"""v56 Quests: the deck. Cards share two edges, no name is cut off, the badge clears the title, a log turns one small card, earned titles and mastered characters lie face up."""
import json
from harness import *
srv = serve(); U = f'http://127.0.0.1:{PORT}/index.html#'
def seed(**k):
    return dict(dict(on=True, chars=[{'id': 'ayanokoji', 'at': '2026-12-09'}], hall=[], rel=[], log=[], plays={},
        lines={'8': {'st': 'active', 'at': '2026-12-09', 'via': 'ayanokoji', 'lv': {'0': {'s': '2026-12-09', 'p': 2, 'pl': [{'k': '2026-12-20', 'n': 1}]}}}}), **k)
EDGE = "()=>{const r=[...document.querySelectorAll('.x-deck .x-line')].map(e=>e.getBoundingClientRect());return {l:[...new Set(r.map(b=>Math.round(b.left)))],w:[...new Set(r.map(b=>Math.round(b.width)))],h:[...new Set(r.map(b=>Math.round(b.height)))]}}"
FIT = "()=>{const h=document.querySelector('#x13bar h1'),t=h.querySelector('a')||h;return {cut:h.closest('.over')?0:Math.max(h.scrollWidth-h.clientWidth,t.scrollWidth-t.clientWidth),sw:document.documentElement.scrollWidth-innerWidth,over:[...document.querySelectorAll('#v-quests b,#v-quests h3,#v-quests .x-btn')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent)}}"
with sync_playwright() as p:
    repo = Repo(DATA); repo.files['quests/state.json'] = json.dumps(seed()).encode()
    b, ctx, pg, errs = open_app(p, repo, fixed='2026-12-22T10:00:00+05:30')
    n = lambda s: pg.locator(s).count()
    bad = []
    for w in (360, 412):
        pg.set_viewport_size({'width': w, 'height': 860})
        pg.goto(U + 'quests/lines'); pg.wait_for_timeout(2600)
        e = pg.evaluate(EDGE); print(w, e); assert len(e['l']) == 2 and len(e['w']) == 1 and len(e['h']) == 1, 'the deck lines up'
        for r in ['quests/active', 'quests/cast', 'quests/titles', 'quests/lines'] + [f'quests/{k}/{j}' for k in range(1, 15) for j in (0, 5)] + ['quests/8', 'quests/12']:
            pg.goto(U + r); pg.wait_for_timeout(120); d = pg.evaluate(FIT)
            if d['cut'] > 0 or d['sw'] > 0 or d['over']: bad.append((w, r, d)); print(bad[-1])
        pg.goto(U + 'quests/active'); pg.wait_for_timeout(500)
        g = pg.evaluate("()=>{const h=document.querySelector('#v-quests .x-hero h2'),r=document.createRange();r.selectNodeContents(h);return document.querySelector('#x13bar .x-badge').getBoundingClientRect().left-r.getBoundingClientRect().right}")
        print('gap', g); assert g >= 4, 'the Sync badge touches the name'
    assert not bad, 'a name is cut off'
    k = n('.x-mis .x-pips .d'); pg.wait_for_timeout(2800); assert not pg.evaluate("document.querySelector('#v-quests').classList.contains('x-deal')")
    pg.locator('[data-qlog]').first.click(); pg.wait_for_timeout(400)
    assert n('.x-mis .x-pips .d') == k + 1 and n('.x-mis .x-pips .d.new') == 1, 'one card turns over'
    assert not pg.evaluate("document.querySelector('#v-quests').classList.contains('x-deal')"), 'the deck is not dealt again'
    assert not errs, errs
    b.close()
print('OK')
