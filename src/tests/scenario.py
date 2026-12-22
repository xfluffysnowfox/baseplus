"""The month test_rust_parity.py replays after its 8 warm-up weeks (model days 1 to 35, day 1 is a Monday): a strong week, an exam
week with papers on days 9, 11 and 13, three sick days, a lazy weekend, a skipped week, then a week of recovery.
Rebuilt on Dec 23, 2026 from that description; the first file was never committed."""
def scenario_days():
    out = []
    def day(d, mind, body, look, wr=False, **k):
        out.append(dict(day=d, done=dict(mind=mind, body=body, look=look, wr=wr), **k))
    for d in range(1, 8): day(d, 3, 3, 3, True)                                             # strong week
    for d in range(8, 15): day(d, 2, 0 if d % 2 else 1, 1, kind='exam', paper=d in (9, 11, 13))  # exam week
    for d in range(15, 18): day(d, 0, 0, 0, sick=True)                                      # sick
    for d in (18, 19): day(d, 1, 1, 2, True)
    for d in (20, 21): day(d, 1, 0, 1)                                                      # lazy weekend
    for d in range(22, 29): day(d, 0, 0, 0)                                                 # skipped week: rank C goes on hold, then drops to D
    for d in range(29, 36): day(d, 2 if d < 31 else 3, 2, 3, True)                          # recovery wins C back
    return out
