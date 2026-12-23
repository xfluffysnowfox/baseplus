"""v61 Coding and Drone: rows on Today, taps write log.cod and log.dr and nothing else, craft XP and the rank steps, three views on the Board, Back, 360 px, Main's queue."""
import json, os, shutil, tempfile
from harness import *
import harness
KIT = os.environ.get('DRONE_JSON')
d = tempfile.mkdtemp(); shutil.copytree(DATA, d + '/data', ignore=shutil.ignore_patterns('.git')); D2 = d + '/data'
if KIT: shutil.copy(KIT, D2 + '/mind/drone.json')
def edit(f, fn):
    j = json.load(open(D2 + '/' + f)); fn(j); json.dump(j, open(D2 + '/' + f, 'w'))
WAIT = {'t': 'The box', 'by': '2026-12-28'}
edit('mind/drone.json', lambda j: j.update(wait=WAIT))
for f in os.listdir(D2 + '/log'):
    if f >= '2026-12-24': os.remove(D2 + '/log/' + f)
srv = serve()
LOG = "()=>w16Debug().log"
with sync_playwright() as p:
    b, ctx, pg, errs = open_app(p, Repo(D2), fixed='2026-12-24T10:00:00+05:30')
    pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(2500)
    ready = lambda: (pg.wait_for_function("!document.body.classList.contains('v8op')", timeout=15000), pg.wait_for_timeout(700))
    c = pg.evaluate("()=>w16Debug().items"); assert c, 'no coding today'
    q = pg.evaluate("()=>qnDebug().filter(x=>x[2]==='cod').map(x=>x[6])"); assert q == [f"c-{x['s']}-{x['id']}" for x in c], q
    xp0 = pg.evaluate("()=>w16Debug().xp")
    go(pg, 'mind'); ready(); assert pg.locator('.c-row').count() == len(c)
    # open, log alone in 12 min
    pg.locator('[data-w16]').first.click(); assert pg.locator('.c-pan a[data-w16go]').get_attribute('href').startswith('https://leetcode.com/problems/')
    pg.locator('[data-w16log]').click(); assert pg.locator('[data-w16save]').is_disabled()
    pg.locator('#w16-m').fill('12'); pg.locator('[data-w16how=s]').click(); assert pg.locator('#w16-m').input_value() == '12', 'picking how loses the minutes'
    pg.locator('[data-w16save]').click(); pg.wait_for_timeout(300)
    L = pg.evaluate(LOG); assert [(x['s'], x['id'], x['how'], x['min']) for x in L['cod']] == [(c[0]['s'], c[0]['id'], 's', 12)], L
    assert not L.get('lv'), 'a coding tap must not tick a rung'; e = L['cod'][0]; want = max(1, round(min(3, 3 * (1 - 1 / (1 + 10 ** ((e['r'] - e['l']) / 400)))))) if e.get('r') else 2
    x1 = json.loads(pg.evaluate("()=>w16Debug().xp")); x0 = json.loads(xp0); assert pg.evaluate("()=>w16Debug().cx") == want and x1[1] == x0[1], ('craft XP', want, x0, x1)
    # the formula itself
    P = lambda e: pg.evaluate("e=>w16Fn.craPts(e)", e); assert abs(P({'how': 's', 'r': 1500, 'l': 1500}) - 1.5) < 1e-9 and P({'how': 'h', 'r': 1500, 'l': 1500}) == .75 and P({'how': 's', 'b': 1}) == .5 and P({'how': 's', 'r': 1200, 'l': 1500}) < .5
    D = lambda L, paid=None: pg.evaluate("([L,p])=>w16Fn.craDay('2027-01-20',L,p).xp", [L, paid or {}])
    hard = [{'s': 'lc', 'id': f'z{i}', 'how': 's', 'r': 1700, 'l': 1500} for i in range(4)]; assert D({'cod': hard}) == 3 and D({'cod': hard}, {'code': 3}) == 0 and D({}) == 0, 'day limit, or paid twice'
    assert D({'dr': {'ms': 0, 'min': 90}}) == 2 and D({'dr': {'ms': 2, 'min': 270}}) == 4 and D({'cod': hard, 'dr': {'ms': 2, 'min': 270}}) == 4
    # skipping it changes nothing: the ledger without craft is the same day by day, or lower
    assert pg.evaluate("""()=>{const F=w16Fn,x=F.rust(),s=x.days.map(d=>{const c={...d.cr};c.code=(c.code||0)-d.cxc;c.build=(c.build||0)-d.cxb;return{...d,craft:0,cr:c,xt:{...d.xt,mind:d.xt.mind-d.craft},earn:d.earn-d.craft}}),y=F.rRun(s,{mem:x.mem});return x.rows.every((r,i)=>r.rx>=y.rows[i].rx-1e-9)}""")
    need = pg.evaluate("()=>w16Debug().need"); assert [n[0] for n in need] == [True, True, False, False, False], need
    # the stone is on the board before the night run
    n0 = pg.evaluate("()=>w16Debug().base"); go(pg, 'mind/study/code'); ready(); assert int(pg.locator('#w16go').get_attribute('data-n')) == n0 + 1
    assert pg.locator('.c-craft .c-cr').count() == 2
    # switching views adds no history step; Back leaves the Board
    h = pg.evaluate('history.length'); pg.locator('#w16t-drone').click(); pg.wait_for_timeout(300); assert pg.evaluate('location.hash') == '#mind/study/drone' and pg.evaluate('history.length') == h
    assert pg.locator('.c-dr').count() == 1; pg.locator('#w16t-drone').press('ArrowRight'); pg.wait_for_timeout(300); assert pg.evaluate('w16Debug().sub') == 'study' and pg.locator('#mbrd').count() == 1
    pg.go_back(); ready(); assert pg.evaluate('x13Debug().tab') == 'today'
    pg.locator('[data-w16un]').first.click(); pg.wait_for_timeout(300); assert not pg.evaluate(LOG).get('cod'); assert pg.evaluate('w16Debug().xp') == xp0 and pg.evaluate('w16Debug().cx') == 0, 'Undo must take the XP back'
    for w in (360, 412):
        pg.set_viewport_size({'width': w, 'height': 860})
        for r in ('mind', 'mind/study', 'mind/study/code', 'mind/study/drone'):
            go(pg, r); ready(); assert pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), (w, r, 'sideways scroll')
            small = pg.evaluate("()=>[...document.querySelectorAll('.c-row button,.c-pan button,.c-pan a,.c-seg button')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<44).map(e=>e.textContent)"); assert not small, small
    # parts on their way: no drone row and nothing in the queue, and the Board says why
    b.close(); b, ctx, pg, e2 = open_app(p, Repo(D2), fixed='2026-12-29T10:00:00+05:30'); errs += e2
    pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(2500); assert not pg.evaluate("()=>qnDebug().some(x=>x[6]==='c-drone')"); go(pg, 'mind'); ready(); assert pg.locator('#dr').count() == 0
    go(pg, 'mind/study/drone'); ready(); assert 'when the box lands' in pg.locator('#v-mind').inner_text()
    # a drone day
    edit('mind/drone.json', lambda j: j.update(wait=None))
    b.close(); b, ctx, pg, e2 = open_app(p, Repo(D2), fixed='2026-12-29T10:00:00+05:30'); errs += e2
    pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(2500); go(pg, 'mind'); ready()
    pg.locator('[data-w16=dr]').click(); pg.locator('[data-w16log=dr]').click(); pg.locator('[data-w16ms="1"]').click(); pg.locator('#w16-n').fill('Port was wrong')
    pg.evaluate('w16Fn.render()'); assert (pg.locator('#w16-n').input_value(), pg.locator('#w16-ms').input_value()) == ('Port was wrong', '1') and pg.evaluate("document.activeElement.id") == 'w16-n', 'a sync wipes the drone form'
    pg.locator('[data-w16save=dr]').click(); pg.wait_for_timeout(300)
    r = pg.evaluate(LOG)['dr']; assert (r['ms'], r['note']) == (1, 'Port was wrong') and r['min'] == 270, r; assert pg.evaluate('w16Debug().cx') == 4
    go(pg, 'mind/study/drone'); ready(); assert pg.locator('.c-dr .on').count() == 1
    # opened straight from Main, a new part waits behind Mind's opening, then draws from its start
    pg.goto('about:blank'); pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(2500); pg.evaluate("()=>{localStorage.setItem('w16.seen.ms','0');location.hash='#mind/study/drone'}")
    ST = "()=>{const e=document.querySelector('.c-dr .draw');if(!e)return null;const a=e.getAnimations({subtree:true});return [document.body.classList.contains('v8op'),a.every(x=>x.playState==='paused'),Math.max(...a.map(x=>x.currentTime))]}"
    pg.wait_for_selector('.c-dr .draw', state='attached', timeout=10000); s = pg.evaluate(ST); assert s[0], 'no opening played, so this checks nothing'; assert s[1] and s[2] < 60, s
    pg.evaluate('w16Fn.render()'); pg.wait_for_timeout(200); s = pg.evaluate(ST); assert not s[0] or s[1] and s[2] < 60, ('a redraw lets it run on', s)
    pg.wait_for_function("!document.body.classList.contains('v8op')", timeout=15000); pg.wait_for_timeout(300); s = pg.evaluate(ST); assert not s[1] and s[2] < 700, s
    pg.wait_for_timeout(400); AT = "()=>Math.max(...document.querySelector('.c-dr .draw').getAnimations({subtree:true}).map(x=>x.currentTime-x.effect.getTiming().delay))"; a = pg.evaluate(AT); pg.evaluate('w16Fn.render()'); assert a - 60 < pg.evaluate(AT) < a + 600, 'a redraw after the opening starts it over'
    pg.wait_for_timeout(3000)
    # Phase 2 counts its milestones from 1 again
    assert pg.evaluate("()=>{const p=w16Fn.S.dro.phase,o={...p};p.n=2;p.from='2027-01-10';const r=[w16Debug().ms,w16Fn.craft().drone];Object.assign(p,o);return r}") == [0, 3]
    # the night run knew more solves than the log, and one he then called his own: the board is never behind the gate, his word wins
    def c2(j):
        j['status']['gate']['lc'][0][:2] = [35, 33]; x = c[0]; j['log'] = [{'d': '2026-12-29', 's': x['s'], 'id': x['id'], 'how': 'u', 't': x['t'], 'ac': 1}]
        j['week'] = [{'d': '2026-12-29', 'min': 60, 'contest': 1, 'items': [dict(s='lc', id=str(9000 + i), t=f'Sample {i}', u='https://leetcode.com/problems/two-sum/', k='queue', why='a sample', min=30, f='Hash map', r=1500) for i in (1, 2)] + [dict(s=x['s'], id=x['id'], t=x['t'], u='https://leetcode.com/problems/two-sum/', k='queue', why='a sample', min=30, f='Hash map', r=1300)]}]
    edit('mind/coding.json', c2); b.close(); b, ctx, pg, e2 = open_app(p, Repo(D2), fixed='2026-12-29T10:05:00+05:30'); errs += e2
    pg.goto(f'http://127.0.0.1:{PORT}/index.html#today'); pg.wait_for_timeout(2500); assert not pg.evaluate("()=>qnDebug().some(x=>x[6]==='c-contest')"), 'the contest stays after it ended'
    go(pg, 'mind/study/code'); ready(); assert pg.locator('#w16go').get_attribute('data-n') == '33'
    def log(how):
        pg.locator('[data-w16]:not([disabled])').first.click(); pg.locator('[data-w16log]').click(); pg.locator(f'[data-w16how={how}]').click(); pg.locator('[data-w16save]').click()
    pg.evaluate("()=>localStorage.setItem('w16.seen.step.code','0')"); go(pg, 'mind'); ready(); pg.wait_for_timeout(2300); assert pg.evaluate("document.body.dataset.still") == '1'
    an = lambda q: pg.evaluate("q=>{const e=document.querySelector(q);return e&&getComputedStyle(e).animationName}", q)
    # motion plays although the tab is held still, once, and says what the tap paid
    was = pg.evaluate('w16Debug().cx'); log('s'); assert an('.c-row .c-st.land') == 'cLand'; assert an('.c-xp') == 'cUp' and pg.locator('.c-xp').inner_text() == f"+{pg.evaluate('w16Debug().cx') - was} XP"
    pg.wait_for_timeout(2100); pg.evaluate('w16Fn.render()'); assert pg.locator('.c-st.land,.c-xp').count() == 0
    log('h'); log('s'); assert pg.evaluate("()=>w16Fn.codLog().filter(e=>e.id!=='9001'&&e.id!=='9002').map(e=>e.how)") == ['s'], 'his word loses to the night run'
    go(pg, 'mind/study/code'); ready(); assert pg.locator('#w16go').get_attribute('data-n') == '35' and pg.locator('.c-go .won').count() == 1, 'the gate opens'
    # rank steps wait until he can see them, then land once
    pg.evaluate("()=>{w16Fn.S.cod.stage=3;w16Fn.render()}"); assert pg.locator('.c-cr[data-see] .mv').count() == 2
    pg.locator('.c-craft').scroll_into_view_if_needed(); pg.mouse.wheel(0, 300); pg.wait_for_timeout(500); assert an('.c-cr .mv') == 'cLand' and pg.locator('.c-cr[data-see]').count() == 0
    pg.wait_for_timeout(1500); pg.evaluate('w16Fn.render()'); assert pg.locator('.c-cr .mv').count() == 0
    errs = [x for x in errs if 'ERR_' not in x and 'Failed to load' not in x]; assert not errs, errs
    b.close()
print('OK')
