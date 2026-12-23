"""v60: sets and the Board, small wins, part-done Base, unconfirmed days, rehearsals. Run with DATA pointing at a copy of the data repo from Dec 23, 2026 or later."""
import json, os, datetime as D
import harness as H
from playwright.sync_api import sync_playwright
fails = []
def ok(n, c, x=''):
    print(('ok  ' if c else 'FAIL ') + n, x if not c else '')
    if not c: fails.append(n)
def put(r, p, o): r.files[p] = json.dumps(o).encode()
def get(r, p): return json.loads(r.files[p]) if p in r.files else None
def day(s, n): return (D.date.fromisoformat(s) + D.timedelta(n)).isoformat()
def start(p, when, mut=None, w=412):
    r = H.Repo(H.DATA)
    if mut: mut(r)
    b, c, pg, e = H.open_app(p, r, w=w, fixed=when)
    def hook(route):
        s = open(H.APP + '/index.html', encoding='utf8').read(); i = s.index('function mqN')
        route.fulfill(status=200, content_type='text/html', body=s[:i] + 'window.__e=x=>eval(x);' + s[i:])
    c.route('**/index.html*', hook); pg.goto(f'http://127.0.0.1:{H.PORT}/index.html'); pg.wait_for_timeout(3000)
    if pg.query_selector('#op:not([hidden])'): pg.mouse.click(200, 500); pg.wait_for_timeout(1200)
    return r, b, pg, e
ev = lambda pg, s: pg.evaluate('x=>__e(x)', s)
def clean(r):
    for f in list(r.files):
        if (f.startswith('log/') or f.startswith('sets/')) and f[-15:-5] >= '2026-12-23': del r.files[f]
def main():
    s = H.serve()
    with sync_playwright() as p:
        # 1. a counted day, by hand
        r, b, pg, e = start(p, '2026-12-23T18:00:00+05:30', clean)
        H.go(pg, 'mind', 1800)
        ok('asks about 22 Dec', pg.query_selector('[data-mqask="2026-12-22"]') is not None)
        ok('no penalty while unconfirmed', 'Penalty Zone' not in pg.inner_text('#v-mind'))
        x0 = ev(pg, 'rust().tot!==undefined?rust().tot:0') if ev(pg, "typeof rust") == 'function' else None
        pg.click('[data-mqform]'); pg.wait_for_timeout(300); pg.fill('#mq-n', '12'); pg.click('[data-mqsave]'); pg.wait_for_timeout(900)
        ok('12 of 23 counts by share', abs(ev(pg, "trackXP('2026-12-23','mind',0)") - round(30*12/23)/10) < 1e-9, ev(pg, "trackXP('2026-12-23','mind',0)"))
        pg.click('[data-mqform]'); pg.wait_for_timeout(300); pg.fill('#mq-n', '24'); pg.click('[data-mqsave]'); pg.wait_for_timeout(900)
        ok('24 ticks the Base', ev(pg, "S.log['2026-12-23'].lv.mind") == 1)
        ok('Base pays 3', ev(pg, "trackXP('2026-12-23','mind',1)") == 3, ev(pg, "trackXP('2026-12-23','mind',1)"))
        ok('full day pays 7', ev(pg, "trackXP('2026-12-23','mind',3)") == 7)
        pg.fill('#mqa-n', '9'); pg.click('[data-mqans]'); pg.wait_for_timeout(900)
        ok('22 Dec answered, ask card gone', pg.query_selector('[data-mqask]') is None and ev(pg, "S.log['2026-12-22'].mq.n") == 9)
        ok('first Base after a miss pays one more', ev(pg, "trackXP('2026-12-23','mind',1)") == 4, ev(pg, "trackXP('2026-12-23','mind',1)"))
        pg.wait_for_timeout(7000); L = get(r, 'log/2026-12-23.json'); ok('saved to the repo', bool(L) and L['mq']['n'] == 24, L)
        ok('no errors (day)', not e, e[:3]); b.close()
        # 2. receipts tick the rungs by themselves
        def m2(r):
            clean(r); put(r, 'sets/2026-12-23.json', {'sets': [{'id': 'a', 'kind': 'set', 'course': 'sns', 't': 'Convolution', 'n': 20, 'solo': 14, 'min': 90, 'guess': 90, 'mem': True, 'ty': [['conv-x', 's', 90]], 'next': {'t': 'Fourier series: coefficients', 'q': [46, 50]}}, {'id': 'b', 'kind': 'set', 'course': 'sns', 't': 'Convolution', 'n': 16, 'solo': 10, 'min': 60, 'ty': []}]})
        r, b, pg, e = start(p, '2026-12-23T18:00:00+05:30', m2); H.go(pg, 'mind', 1500)
        ok('36 questions = +1', ev(pg, "S.log['2026-12-23'].lv.mind") == 2, ev(pg, "S.log['2026-12-23']"))
        ok('next set comes from the last receipt', 'Fourier series: coefficients' in pg.inner_text('#mset'))
        H.go(pg, 'mind/study', 1500); ok('the Board counts them', '58 of about 243' in pg.inner_text('#v-mind'), pg.inner_text('#v-mind')[:300])
        ok('no errors (receipts)', not e, e[:3]); b.close()
        # 3. the hidden debt is gone
        r, b, pg, e = start(p, '2026-12-24T08:00:00+05:30', clean)
        ok('two open days are asked, not charged', ev(pg, "mqState('2026-12-22').unc&&mqState('2026-12-23').unc") is True)
        ok('no errors (debt)', not e, e[:3]); b.close()
        # 4. a win, logged from its card
        r, b, pg, e = start(p, '2026-12-23T18:00:00+05:30', clean); H.go(pg, 'mind/social', 2000)
        first = ev(pg, "socNow().cur&&socNow().cur.bid"); ok('today has a win', str(first).startswith('win-'), first)
        h = pg.query_selector('[data-winhold]')
        if h:
            h.click(); pg.wait_for_timeout(900); two = ev(pg, "socNow().cur&&socNow().cur.bid")
            ok('Request sent gives another win', str(two).startswith('win-') and two != first, two); ok('and the first one waits', pg.query_selector('.w-wait') is not None)
        else: ok('hold button present on the Instagram win', first != 'win-interest-s', first)
        pg.click('#msoa [data-soopen]'); pg.wait_for_timeout(400); pg.click('#msoa [data-sost="done"]'); pg.wait_for_timeout(200)
        for x in pg.query_selector_all('#msoa [data-sohit]'): x.check()
        pg.click('#msoa [data-winpl="campus"]'); pg.fill('#so-les', 'They laughed'); pg.click('#msoa [data-sosave]'); pg.wait_for_timeout(1200)
        L = ev(pg, "S.log['2026-12-23'].soc"); v = list((L or {}).values())
        ok('logged with its place', bool(v) and v[0].get('pl') == 'campus' and v[0]['st'] == 'done', L)
        ok('its skill moved', ev(pg, "Object.values(winSt()).filter(x=>x.st!=='new').length") >= 1)
        ok('no errors (win)', not e, e[:3]); b.close()
        # 5. a whole skill's life, replayed from logs
        r, b, pg, e = start(p, '2027-06-20T12:00:00+05:30', clean)
        sk = ev(pg, "winSkills()[3]"); np = ev(pg, f"winB('{sk}','s').pts.length"); nn = ev(pg, f"winB('{sk}','n').pts.length")
        idf = ev(pg, f"socInst(winB('{sk}','s'),'2026-12-23',0).id"); ids = ev(pg, f"socInst(winB('{sk}','n'),'2026-12-23',0).id")
        def log(d, tier, pl, good=True, act=40):
            i = (idf if tier == 's' else ids).replace('2026-12-23', d).replace('20261223', d.replace('-', '')); n = np if tier == 's' else nn
            ev(pg, f"(()=>{{S.log['{d}']=S.log['{d}']||{{lv:{{}}}};const L=S.log['{d}'];L.soc=L.soc||{{}};L.soc['{i}']={{st:'done',hit:{json.dumps([good]*n)},act:{act},pl:'{pl}',at:'{d}T12:00:00Z'}};WINC=null;SOCC=null}})()")
        own = lambda d: ev(pg, f"(()=>{{S.log['{d}']=S.log['{d}']||{{lv:{{}}}};const L=S.log['{d}'];L.own=(L.own||[]).concat({{sk:'{sk}',at:'{d}T12:00:00Z'}});WINC=null}})()")
        st = lambda d: ev(pg, f"winSt('{d}')['{sk}']")
        log('2026-12-24', 's', 'shop'); ok('one small win: learning', st('2026-12-24')['st'] == 'small', st('2026-12-24'))
        log('2026-12-26', 's', 'shop'); log('2026-12-28', 's', 'shop'); ok('three small wins: notch up', st('2026-12-28')['st'] == 'notch')
        log('2026-12-30', 'n', 'shop'); log('2027-01-01', 'n', 'shop'); log('2027-01-03', 'n', 'campus'); ok('3 notch-ups in 2 places is not enough', st('2027-01-03')['st'] == 'notch', st('2027-01-03'))
        log('2027-01-05', 'n', 'voice'); ok('third place: strong', st('2027-01-05')['st'] == 'strong')
        own('2027-01-08'); a = st('2027-01-08'); ok('used unprompted: yours, back in 14 days', a['st'] == 'yours' and a['due'] == '2027-01-22', a)
        log('2027-01-22', 'n', 'shop'); a = st('2027-01-22'); ok('return 1: back in 28', a['st'] == 'yours' and a['r'] == 1 and a['due'] == '2027-02-19', a)
        log('2027-02-19', 'n', 'campus'); a = st('2027-02-19'); ok('return 2: mastered, back in 56', a['st'] == 'mastered' and a['due'] == '2027-04-16', a)
        ok('not fading before its date', not st('2027-04-16')['fading']); ok('fading a week after it', st('2027-04-24')['fading'])
        log('2027-04-25', 'n', 'shop', good=False); a = st('2027-04-25'); ok('a failed return drops one stage, back in 4 days', a['st'] == 'yours' and a['fade'] and a['due'] == '2027-04-29', a)
        log('2027-04-29', 's', 'shop'); a = st('2027-04-29'); ok('and one pass brings it back', not a['fade'] and a['st'] == 'yours', a)
        ok('no errors (life)', not e, e[:3]); b.close()
        # 6. rehearsal in the White Room
        def m6(r):
            clean(r); P = get(r, 'mind/psych.json'); P['week'] = '2026-12-28'; F = P['flow'][0]
            P['flow'] = [dict(F, id='t%d' % i, min=15) for i in range(1, 6)] + [{'id': 'ret', 'kind': 'retention', 't': 'What stays', 'pdf': F['pdf'], 'min': 15, 'xp': 2, 'ideal': '2027-01-03'}, {'id': 'reh-1228', 'kind': 'rehearsal', 't': 'Rehearsal: a shopkeeper with short answers', 'scene': 'A shopkeeper who answers in short lines.', 'mark': 'Questions built from their last answer', 'min': 15, 'xp': 2, 'from': '2026-12-28', 'ideal': '2027-01-01'}]; put(r, 'mind/psych.json', P)
        r, b, pg, e = start(p, '2026-12-28T18:00:00+05:30', m6); H.go(pg, 'mind/room', 2000)
        at = ev(pg, "wfPlace('2026-12-28').at"); ok('5 pieces, retention and rehearsal all get a day', all(at.get(x) for x in ('t1','t2','t3','t4','t5','ret','reh-1228')), at)
        ok('pieces stay in book order', sorted(at[f't{i}'] for i in range(1, 6)) == [at[f't{i}'] for i in range(1, 6)], at)
        b.close(); r, b, pg, e = start(p, '2026-12-28T18:00:00+05:30', lambda r: (m6(r), put(r, 'mind/psych.json', dict(get(r, 'mind/psych.json'), flow=get(r, 'mind/psych.json')['flow'][-1:])))); H.go(pg, 'mind/room', 2000)
        tx = pg.inner_text('#v-mind'); ok('the rehearsal card shows', 'short lines' in tx and 'What gets marked' in tx, tx[:500]); pg.screenshot(path='/tmp/reh.png'); ok('no errors (rehearsal)', not e, e[:3]); b.close()
        # 7. nothing wider than a small phone
        r, b, pg, e = start(p, '2026-12-23T18:00:00+05:30', clean, w=360)
        for h in ('today', 'mind', 'mind/study', 'mind/social', 'mind/room', 'quests', 'progress'):
            H.go(pg, h, 1500); w = pg.evaluate('document.documentElement.scrollWidth'); ok('fits 360: ' + h, w <= 360, w)
        ok('no errors (360)', not e, e[:3]); b.close()
    print('FAILED: ' + ', '.join(fails) if fails else 'OK'); raise SystemExit(1 if fails else 0)
if __name__ == '__main__': main()
