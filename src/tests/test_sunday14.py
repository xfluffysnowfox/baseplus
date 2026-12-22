"""v58 Sunday and pop-ups: every control is still there, each of the eight checks cleans an eighth of the sword, the form saves what was typed,
the rank-up cut leaves the new letter, and every pop-up fits a small phone and answers its buttons."""
from harness import *
srv = serve(); U = f'http://127.0.0.1:{PORT}/index.html#'
IDS = 's-w s-waist s-chest vt s-photos s-shave s-nails s-hair s-dental s-save s-ok sum copy d-rules r-treat r-cost r-save d-chg g-track g-level g-text g-save q-on p-in p-add sy-now sy-token snd-on'.split()
EDGE = "()=>parseFloat(document.querySelector('.s-bl .b14ru').style.getPropertyValue('--b'))"
SW = "()=>document.documentElement.scrollWidth-innerWidth"
with sync_playwright() as p:
    repo = Repo(DATA); b, ctx, pg, errs = open_app(p, repo, fixed='2026-12-27T10:00:00+05:30'); w = pg.wait_for_timeout
    pg.goto(U + 'sunday'); w(2500)
    miss = [i for i in IDS if not pg.locator('#' + i).count()]; assert not miss, miss
    n = lambda: int(pg.locator('.s-cnt b').inner_text())
    for i in ('s-w', 's-waist', 's-chest'): pg.locator('#' + i).fill('')
    for i in ('photos', 'shave', 'nails', 'hair', 'dental'): pg.locator('#s-' + i).uncheck()
    assert n() == 0 and pg.evaluate(EDGE) == 550, 'nothing done: rust from the guard'
    last = 550
    for k, (i, v) in enumerate((('s-w', '61.5'), ('s-waist', '70'), ('s-chest', '100'), ('s-photos', 0), ('s-shave', 0), ('s-nails', 0), ('s-hair', 0), ('s-dental', 0))):
        pg.locator('#' + i).fill(v) if v else pg.locator('#' + i).check()
        e = pg.evaluate(EDGE); assert n() == k + 1 and e < last, (i, n(), e); last = e
    assert pg.evaluate("document.querySelector('.s-bl').classList.contains('clean')") and pg.locator('#vt').inner_text() == '0.70'
    pg.locator('#s-nails').uncheck(); assert n() == 7 and pg.evaluate(EDGE) > last, 'unticking brings the rust back'
    pg.evaluate("scrollTo(0,250)"); w(200); t = pg.evaluate("document.querySelector('.s-bl').getBoundingClientRect().top"); assert 40 < t < 90, ('the sword stays while you tick', t); pg.evaluate("scrollTo(0,0)")
    pg.locator('#s-save').click(); w(400); assert pg.locator('#s-ok').inner_text() == 'Saved'
    pg.evaluate("location.hash='today'"); w(700); pg.evaluate("location.hash='sunday'"); w(900)
    assert n() == 7 and pg.locator('#s-w').input_value() == '61.5' and not pg.locator('#s-nails').is_checked(), 'the check was saved and comes back'
    for vw in (360, 412, 1280):
        pg.set_viewport_size({'width': vw, 'height': 800}); w(200); assert pg.evaluate(SW) <= 0, vw
        assert pg.evaluate("()=>{const h=document.querySelector('#x13bar h1');return h.scrollWidth<=h.clientWidth}"), ('the title is cut', vw)
    pg.set_viewport_size({'width': 360, 'height': 740})
    for v in ('today', 'shadow', 'quests', 'mind', 'progress', 'sunday'):
        pg.evaluate("v=>{location.hash=v}", v); w(1200); pg.wait_for_function("!document.body.classList.contains('v8op')", timeout=15000)
        for inp in (True, False):
            pg.evaluate("i=>{window.__r=undefined;ask({title:'Skip Mind for Sun 27 Dec, or do the Base first?',text:'2 of 2 skips left this week. A longer line that has to wrap on a small phone.',input:i?'One line on why':undefined,yes:'Use the skip',no:'Do the Base instead'}).then(x=>{window.__r=x})}", inp); w(600)
            r = pg.evaluate("()=>{const s=document.querySelector('#sheet .sh').getBoundingClientRect(),q=i=>document.getElementById(i).getBoundingClientRect(),t=q('sh-t'),y=q('sh-yes'),n=q('sh-no');return s.left>=0&&s.right<=innerWidth&&s.bottom<=innerHeight+1&&t.top>=s.top+18&&y.top>t.bottom&&y.bottom<=s.bottom&&n.right<=s.right&&y.right<=n.left+1&&y.height>=44}")
            assert r, ('the pop-up does not fit', v, inp)
            if inp: pg.locator('#sh-in').fill('why')
            pg.locator('#sh-yes').click(); w(150); assert pg.evaluate("__r") == ('why' if inp else True), (v, pg.evaluate("__r")); assert pg.locator('#sheet').is_hidden()
    pg.evaluate("rankUp({l:20},{n:'C',c:'#4db8ff',next:['B',30]},839)"); w(1600)
    assert pg.evaluate("[...document.querySelectorAll('#pr-badge>*')].filter(e=>+getComputedStyle(e).opacity>0&&e.textContent).map(e=>e.textContent).join()") == 'C'
    assert pg.evaluate("()=>{const a=document.querySelector('#pr-badge>b').getBoundingClientRect(),h=document.querySelector('#promo .pk').getBoundingClientRect(),k=document.querySelector('#pr-ok').getBoundingClientRect();return a.top>=0&&k.bottom<=innerHeight&&h.top>200}"), 'rank up fits the screen'
    pg.locator('#pr-ok').click(); assert pg.locator('#promo').is_hidden()
    assert not errs, errs
    b.close()
print('OK')
