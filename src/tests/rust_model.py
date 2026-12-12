"""Base+ penalty system simulator.

Rust model per skill pool:
  - XP earned by a rung is credited to the pools named in its tags (split evenly).
  - A pool's clock resets on any day it earns XP.
  - After `grace` days with no XP, the pool starts losing XP from its recent built value B
    (XP earned in its window W before the stop), approaching (1 - floor) * B with half-life T.
  - Muscle memory: XP earned while a pool has debt repays the same amount of debt again
    (so lost ground comes back twice as fast as it was first built).
  - Declared sick days freeze every clock (up to 10 days per episode).
Rank XP = lifetime XP - total debt - sun marks.
Rank: from level of Rank XP, with a 7-day hold before dropping one letter (max one letter per 7 days).
"""
import math, random, datetime

# ---------------- level curve (from the app) ----------------
def lv_cost(L):
    return min(57, 4 + math.ceil(6.3 * (L - 1)))

def level_of(xp):
    L, at = 1, 0
    while xp >= at + lv_cost(L):
        at += lv_cost(L)
        L += 1
    return L

def xp_for_level(target):
    L, at = 1, 0
    while L < target:
        at += lv_cost(L)
        L += 1
    return at

RANKS = [('E', 1), ('D', 10), ('C', 20), ('B', 30), ('A', 40), ('S', 50)]
RANK_IDX = {r: i for i, (r, _) in enumerate(RANKS)}

def rank_of_level(L):
    r = 'E'
    for n, l in RANKS:
        if L >= l:
            r = n
    return r

# ---------------- pools: grace, half-life, floor, window ----------------
POOLS = {
    'STR':   dict(G=21, T=42, F=0.35, W=84),
    'AGI':   dict(G=21, T=56, F=0.40, W=84),
    'VIT':   dict(G=7,  T=12, F=0.00, W=42),
    'FLX':   dict(G=5,  T=14, F=0.20, W=42),
    'TEC':   dict(G=14, T=60, F=0.50, W=120),
    'SEN':   dict(G=14, T=45, F=0.40, W=84),
    'skin':  dict(G=0,  T=4,  F=0.00, W=14),
    'face':  dict(G=14, T=42, F=0.35, W=84),
    'hair':  dict(G=7,  T=60, F=0.00, W=90),
    'code':  dict(G=7,  T=30, F=0.30, W=60),
    'build': dict(G=10, T=45, F=0.40, W=90),
    'talk':  dict(G=10, T=45, F=0.40, W=60),
    'focus': dict(G=7,  T=21, F=0.20, W=42),
    'wr':    dict(G=14, T=60, F=0.40, W=90),
    'course': dict(G=None, T=None, F=0.30, W=28),  # grace = median unit stability
}
SUN_MARK = 0.25

# pay back a third (added Dec 12 after the Build): after a gap a session resets the timer only as far as it covers
# PAY_F x the XP the plan offered that pool on the missed days (at least PAY_S XP per grace period of missed days)
PAY_F, PAY_S, PAY_SKIP = 1/3, 1.5, {'course', 'skin', 'face', 'hair'}

class Pool:
    def __init__(self, name):
        self.name = name
        p = POOLS[name]
        self.G, self.T, self.F, self.W = p['G'], p['T'], p['F'], p['W']
        self.hist = []          # list of (day, xp)
        self.last = None        # last day trained (shifted forward by frozen days)
        self.debt = 0.0
        self.stop_rust = 0.0    # rust accrued since the current stop
        self.B_stop = None
        self.B_ref = 0.0        # best recent built value (cap for debt)
        self.repaid_today = 0.0
        self.rust_today = 0.0
        self.miss = 0.0         # XP the plan offered on days missed since the timer last fully reset

    def built(self, day):
        return sum(x for d, x in self.hist if day - self.W < d <= day)

    def step(self, day, xp, frozen=False, grace_override=None, offered=0.0):
        self.repaid_today = 0.0
        self.rust_today = 0.0
        G = grace_override if grace_override is not None else self.G
        T = (3 * G) if self.T is None else self.T
        if xp > 0:
            self.hist.append((day, xp))
            rep = min(self.debt, xp)
            self.debt -= rep
            self.repaid_today = rep
            cov = 1.0
            if PAY_F > 0 and self.name not in PAY_SKIP and self.last is not None:
                t = day - self.last
                need = max(PAY_F * self.miss, PAY_S * max(0, t - 1) / max(1, G))
                if need > 1e-9:
                    cov = min(1.0, xp / need)
                if cov < 1:
                    self.last = day - t * (1 - cov)
                    self.miss *= 1 - cov
            if cov >= 1:
                self.last = day
                self.stop_rust = 0.0
                self.B_stop = None
                self.miss = 0.0
            self.B_ref = max(self.B_ref * 0.995, self.built(day))
            return
        if self.last is None:
            return
        if frozen:
            self.last += 1      # clock does not run on a frozen day
            return
        if PAY_F > 0 and self.name not in PAY_SKIP:
            self.miss += offered
        d = day - self.last
        if d > G:
            if self.B_stop is None:
                self.B_stop = self.built(self.last)
            target = (1 - self.F) * self.B_stop * (1 - 2 ** (-(d - G) / T))
            add = max(0.0, target - self.stop_rust)
            cap = (1 - self.F) * max(self.B_ref, self.B_stop)
            add = min(add, max(0.0, cap - self.debt))
            self.debt += add
            self.stop_rust += add
            self.rust_today = add

    def retention(self):
        ref = max(self.B_ref, 1e-9)
        return max(self.F, 1 - self.debt / ref) if self.B_ref > 0 else 1.0

# ---------------- course memory (FSRS-4.5 curve) ----------------
def recall(t, S):
    return (1 + (19 / 81) * t / S) ** -0.5

class Course:
    def __init__(self, n_units):
        self.S = [None] * n_units
        self.L = [None] * n_units

    def R(self, i, day):
        if self.S[i] is None:
            return 0.0
        return recall(day - self.L[i], self.S[i])

    def credit(self, i, day):
        r = self.R(i, day)
        if r >= 0.9:
            return 1.0
        if r >= 0.7:
            return (r - 0.7) / 0.2
        return 0.0

    def coverage(self, day):
        return sum(self.credit(i, day) for i in range(len(self.S))) / len(self.S)

    def learn_new(self, day):
        for i in range(len(self.S)):
            if self.S[i] is None:
                self.S[i], self.L[i] = 3.0, day
                return True
        return False

    def review_most_due(self, day, k=1):
        learned = [i for i in range(len(self.S)) if self.S[i] is not None and self.L[i] != day]
        learned.sort(key=lambda i: self.R(i, day))
        for i in learned[:k]:
            r = self.R(i, day)
            if r < 0.7:
                self.S[i] = max(3.0, self.S[i] * 0.6)   # relearn after fading
            elif r < 0.9:
                self.S[i] = min(180.0, self.S[i] * 2.5)
            elif r < 0.97:
                self.S[i] = min(180.0, self.S[i] * 1.5)
            self.L[i] = day

    def median_S(self):
        s = sorted(x for x in self.S if x is not None)
        if not s:
            return 3
        return s[len(s) // 2]

# ---------------- weekly template ----------------
# Each rung: (xp, [tags]).  Weekday index 0=Mon .. 6=Sun
BODY_P1 = {0: ['STR'], 1: ['STR', 'AGI'], 2: ['TEC', 'FLX'], 3: ['STR'], 4: ['AGI', 'TEC']}
BODY_P2 = {0: ['VIT'], 1: ['VIT'], 2: ['SEN'], 3: ['VIT'], 4: ['FLX']}
MIND_P2 = {0: ['code'], 1: ['build'], 2: ['code'], 3: ['build'], 4: ['code'], 5: ['talk'], 6: ['focus']}

def plan_for(wd, kind='normal', wr=True):
    """Return dict track -> list of 3 rungs (Base, +1, +2) as (xp, tags, rest)."""
    if kind == 'exam':
        mind = [(1, ['course'], False), (4, ['course'], False), (3, ['course'], False)]
        body = [(1, ['FLX', 'TEC'], False), (2, ['FLX', 'TEC', 'SEN'], False), (1, ['VIT'], False)]
        if wd == 6:
            body = [(0, [], True)] * 3
    else:
        if wd == 6:
            mind = [(1, ['course'], False), (2, ['course'], False), (1, MIND_P2[wd], False)]
        else:
            mind = [(1, ['course'], False), (3, ['course'], False), (2, MIND_P2[wd], False)]
        if wd < 5:
            body = [(1, ['FLX', 'TEC'], False), (3, BODY_P1[wd], False), (2, BODY_P2[wd], False)]
        elif wd == 5:
            body = [(1, ['FLX', 'TEC'], False), (2, ['TEC', 'SEN'], False), (1, ['VIT', 'AGI'], False)]
        else:
            body = [(0, [], True)] * 3
    look = [(1, ['hair'], False), (1, ['face', 'skin'], False), (2, [], False)]
    extra = (2, ['wr']) if (wr and wd < 5) else None
    return {'mind': mind, 'body': body, 'look': look, 'wr': extra}

# ---------------- simulation ----------------
class State:
    def __init__(self, prior_xp=0.0, n_units=14):
        self.pools = {n: Pool(n) for n in POOLS}
        self.course = Course(n_units)
        self.lifetime = prior_xp
        self.sun_marks = 0
        self.rank = 'E'
        self.hold = 0
        self.chain = 0
        self.miss_run = 0
        self.sick_run = 0
        self.last_body_session = None
        self.gains = dict(STR=8, AGI=5, VIT=6, FLX=6, TEC=6, SEN=4)

    def rank_xp(self):
        return self.lifetime - sum(p.debt for p in self.pools.values()) - SUN_MARK * self.sun_marks

    def total_debt(self):
        return sum(p.debt for p in self.pools.values())

def run_day(st, day, wd, done, kind='normal', sick=False, paper=False, wr=True, rust_on=True,
            course_ops=None):
    """done: dict track -> highest level reached 0..3 ; returns a row dict."""
    plan = plan_for(wd, kind, wr)
    earned = 0.0
    credit = {n: 0.0 for n in POOLS}
    offered = {n: 0.0 for n in POOLS}
    for tr in ('mind', 'body', 'look'):
        for xp, tags, rest in plan[tr]:
            if not rest:
                for t in tags:
                    offered[t] += max(1, xp) / len(tags)
    for tr in ('mind', 'body', 'look'):
        lv = done.get(tr, 0)
        for j, (xp, tags, rest) in enumerate(plan[tr]):
            if rest or j >= lv:
                continue
            earned += xp
            for t in tags:
                credit[t] += xp / len(tags)
    if plan['wr'] and done.get('wr'):
        earned += plan['wr'][0]
        credit['wr'] += plan['wr'][0]
    # course operations (learning / reviews), driven by the Mind rungs done
    mlv = done.get('mind', 0)
    if course_ops is not None:
        course_ops(st.course, day, mlv, kind)
    # sick freeze: at most 10 days per episode
    frozen = False
    if sick:
        st.sick_run += 1
        frozen = st.sick_run <= 10
    else:
        st.sick_run = 0
    # pools
    repaid = rust = 0.0
    for n, p in st.pools.items():
        g = None
        if n == 'course':
            g = max(3, round(st.course.median_S()))
        if rust_on:
            p.step(day, credit[n], frozen=frozen, grace_override=g, offered=offered[n])
        else:
            if credit[n] > 0:
                p.hist.append((day, credit[n]))
                p.last = day
                p.B_ref = max(p.B_ref * 0.995, p.built(day))
        repaid += p.repaid_today
        rust += p.rust_today
    st.lifetime += earned
    # sunscreen: Look Base missed on a non-sick day = one permanent sun mark
    if rust_on and done.get('look', 0) < 1 and not sick:
        st.sun_marks += 1
        rust += SUN_MARK
    # chain (all three Bases, or covered by rest / sick / paper day)
    body_rest = plan['body'][0][2]
    covered = {
        'mind': done.get('mind', 0) >= 1 or sick,
        'body': done.get('body', 0) >= 1 or body_rest or sick or paper,
        'look': done.get('look', 0) >= 1 or sick or paper,
    }
    if all(covered.values()):
        st.chain += 1
        st.miss_run = 0
    else:
        st.miss_run += 1
        if st.miss_run >= 2:
            st.chain = 0
    zero_tracks = [t for t, c in covered.items() if not c and done.get(t, 0) == 0]
    if done.get('body', 0) >= 2:
        st.last_body_session = day
    # rank with 7-day hold
    rx = st.rank_xp()
    lvl = level_of(rx)
    target = rank_of_level(lvl)
    if RANK_IDX[target] > RANK_IDX[st.rank]:
        st.rank, st.hold = target, 0
    elif RANK_IDX[target] < RANK_IDX[st.rank]:
        st.hold += 1
        if st.hold >= 7:
            st.rank = RANKS[RANK_IDX[st.rank] - 1][0]
            st.hold = 0
    else:
        st.hold = 0
    stat = {k: 10 + st.gains[k] * st.pools[k].retention() for k in st.gains}
    lic_ok = (st.pools['STR'].retention() >= 0.85 and st.pools['AGI'].retention() >= 0.85 and
              (st.last_body_session is None or day - st.last_body_session <= 21))
    return dict(day=day, wd=wd, earned=earned, rust=rust, repaid=repaid, rank_xp=rx, lifetime=st.lifetime,
                level=lvl, rank=st.rank, hold=st.hold, chain=st.chain, zero=zero_tracks,
                STR=stat['STR'], VIT=stat['VIT'], FLX=stat['FLX'], TEC=stat['TEC'],
                skin=st.pools['skin'].retention(), cov=st.course.coverage(day),
                debt=st.total_debt(), licence=lic_ok, sun=st.sun_marks)

def default_course_ops(course, day, mlv, kind):
    if mlv >= 1:
        course.review_most_due(day, k=1)          # Base: review the most due unit
    if mlv >= 2:
        if kind == 'exam':
            course.review_most_due(day, k=3)
        elif not course.learn_new(day):
            course.review_most_due(day, k=2)
    if mlv >= 3 and kind == 'exam':
        course.review_most_due(day, k=3)

def course_ops_v2(course, day, mlv, kind):
    wd = (day - 1) % 7
    if mlv >= 1:
        course.review_most_due(day, k=1)
    if mlv >= 2:
        if kind == 'exam':
            course.review_most_due(day, k=3)
        elif wd in (0, 2, 4) and course.learn_new(day):
            pass
        else:
            course.review_most_due(day, k=2)
    if mlv >= 3 and kind == 'exam':
        course.review_most_due(day, k=3)

def warmup(st, start_day, n_days, p=0.85, seed=7, rust_on=True):
    rng = random.Random(seed)
    rows = []
    for day in range(start_day, start_day + n_days):
        wd = (day - 1) % 7
        done = {}
        for tr in ('mind', 'body', 'look'):
            lv = 0
            for j in range(3):
                if rng.random() < p:
                    lv = j + 1
                else:
                    break
            done[tr] = lv
        done['wr'] = rng.random() < p
        rows.append(run_day(st, day, wd, done, rust_on=rust_on, course_ops=course_ops_v2))
    return rows

# ---- course with a release schedule (lectures taught 3 a week) ----
class ReleasedCourse(Course):
    def __init__(self, n_units, first_day, per_week=3):
        super().__init__(n_units)
        self.first_day = first_day
        self.per_week = per_week

    def released(self, day):
        weeks = (day - self.first_day) // 7 + 1
        return max(0, min(len(self.S), weeks * self.per_week))

    def coverage(self, day):
        n = self.released(day)
        if n == 0:
            return 0.0
        return sum(self.credit(i, day) for i in range(n)) / n

    def learn_new(self, day):
        for i in range(self.released(day)):
            if self.S[i] is None:
                self.S[i], self.L[i] = 3.0, day
                return True
        return False

def course_ops_v3(course, day, mlv, kind):
    if mlv >= 1:
        course.review_most_due(day, k=1)          # Base: blank sheet of the most-due unit
    if mlv >= 2:
        if kind == 'exam':
            course.review_most_due(day, k=3)
        else:
            if not course.learn_new(day):         # +1: learn the next taught unit
                course.review_most_due(day, k=2)
    if mlv >= 3:
        if kind == 'exam':
            course.review_most_due(day, k=3)
        else:
            course.learn_new(day) or course.review_most_due(day, k=1)
