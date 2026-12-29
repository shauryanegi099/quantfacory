import type { Cell } from "@/lib/python/types";

const trade: Cell = {
  id: "19.5/trade",
  title: "In at the band, out at the level, or out at the stop",
  prints: ["held", "Sum of the gains", "with a stop"],
  code: String.raw`import numpy as np

def hold_gap(z, enter, stop=np.inf):
    """Holding of the gap, decided at the end of each day.

    z: gap in spreads from its level, one row per day.
    +1 when the gap is low, -1 when it is high, back to 0 at the level.
    After a stop, wait until the gap has crossed its level.
    """
    held = np.zeros_like(z)
    now = np.zeros(z.shape[1:])
    barred = np.zeros(z.shape[1:])             # side on which it was stopped
    for t in range(len(z)):
        away = np.abs(z[t])
        stopped = (now != 0) & (away >= stop)
        home = now * z[t] >= 0
        barred = np.where(stopped, np.sign(z[t]), barred)
        barred = np.where(barred * z[t] <= 0, 0, barred)
        now = np.where(stopped | home, 0, now)
        start = (now == 0) & (barred == 0) & (away >= enter) & (away < stop)
        now = np.where(start, -np.sign(z[t]), now)
        held[t] = now
    return held

def gains(z, held, cost):
    """Gain of each day in spreads. cost: for a full round trip."""
    traded = np.abs(np.diff(held, axis=0, prepend=0 * held[:1]))
    return held[:-1] * np.diff(z, axis=0) - cost / 2 * traded[:-1]

z = np.array([0.2, 1.1, 1.6, 0.7, -0.1, -0.8, -1.3, -2.2, -3.1, -1.2, 0.3, 0.1])
for name, stop in [("no stop", np.inf), ("with a stop at 3", 3)]:
    held = hold_gap(z[:, None], 1.0, stop)[:, 0]
    print(name)
    print("  z   ", "".join(f"{v:6.1f}" for v in z))
    print("  held", "".join(f"{v:6.0f}" for v in held))
    total = gains(z[:, None], held[:, None], 0.3).sum()
    print(f"  Sum of the gains, after costs: {total:.2f}")`,
};

const cycle: Cell = {
  id: "19.5/cycle",
  title: "Does the formula for the cycle hold?",
  prints: ["Watched 20 times a day", "Watched once a day", "exact"],
  code: String.raw`def exact_rate(enter, cost, half_life):
    """Average gain in 252 days, in spreads, for a gap watched all the time."""
    x = np.linspace(0, enter, 2001)
    k = np.log(2) / half_life
    days = np.sqrt(np.pi / 2) / k * np.trapezoid(np.exp(x**2 / 2), x)
    return 252 * (enter - cost) / days, days

def make_gap(days, runs, half_life, rng, looks=1):
    """Exact steps of the gap, in spreads, from a random start."""
    keep = 0.5 ** (1 / (half_life * looks))
    z = rng.standard_normal((days * looks + 1, runs))
    e = np.sqrt(1 - keep**2) * z
    for t in range(1, len(z)):
        z[t] = keep * z[t-1] + e[t]
    return z

rng = np.random.default_rng(seed=1950)
cost, half_life = 0.3, 10
for looks, runs, name in [(20, 200, "Watched 20 times a day"),
                          (1, 2_000, "Watched once a day")]:
    z = make_gap(756, runs, half_life, rng, looks)       # three years
    print(f"{name}: gain of a year in spreads, after costs")
    for enter in [0.5, 1.0, 1.5, 2.0]:
        g = gains(z, hold_gap(z, enter), cost)
        g = g[252 * looks:].sum(axis=0) / 2         # the first year is warm-up
        rate, days = exact_rate(enter, cost, half_life)
        error = g.std() / np.sqrt(runs)
        print(f"  enter at {enter}: {g.mean():5.2f} ± {1.96 * error:.2f}"
              f"   exact {rate:5.2f}   one cycle {days:5.1f} days")`,
};

const bands: Cell = {
  id: "19.5/bands",
  title: "Which band is best, and what moves it?",
  prints: ["best band", "at a band of 2"],
  code: String.raw`import matplotlib.pyplot as plt

grid = np.linspace(0.2, 3, 281)
fig, ax = plt.subplots()
for k, cost in enumerate([0.1, 0.3, 0.8]):
    rate = np.array([exact_rate(a, cost, 10)[0] for a in grid])
    best = rate.argmax()
    ax.plot(grid, rate, color=["C2", "C0", "C1"][k],
            label=f"round trip costs {cost} spreads")
    ax.plot(grid[best], rate[best], "o", color=["C2", "C0", "C1"][k])
    print(f"cost {cost}: best band {grid[best]:.2f}, "
          f"gain {rate[best]:5.2f} a year, "
          f"at a band of 2: {exact_rate(2, cost, 10)[0]:.2f}")
for half_life in [5, 10, 20]:
    rate = np.array([exact_rate(a, 0.3, half_life)[0] for a in grid])
    print(f"half-life {half_life:2} days: best band "
          f"{grid[rate.argmax()]:.2f}, gain {rate.max():5.2f} a year")
ax.axhline(0, color="C4", linewidth=1)
ax.set_ylim(-5, 13)
ax.set_xlabel("Entry band, spreads from the level")
ax.set_ylabel("Gain of a year, spreads")
ax.legend()
plt.show()`,
};

const search: Cell = {
  id: "19.5/search",
  title: "Twenty shares, 190 pairs, three real ropes",
  prints: ["pass the test", "Real pairs", "False pairs", "hindsight"],
  code: String.raw`first, second = np.triu_indices(20, 1)             # all 190 pairs

def fit_gaps(p):
    """Slope, level and spread of all gaps, with the test of lesson 3.10."""
    mean = p.mean(axis=0)
    x, y = (p - mean)[:, first], (p - mean)[:, second]
    beta = (x * y).sum(axis=0) / (x**2).sum(axis=0)
    u = y - beta * x
    move, before = np.diff(u, axis=0), u[:-1]
    pull = (before * move).sum(axis=0) / (before**2).sum(axis=0)
    rest = move - pull * before
    s = np.sqrt((rest**2).sum(axis=0) / (len(move) - 1))
    ratio = pull / (s / np.sqrt((before**2).sum(axis=0)))
    return beta, mean[second] - beta * mean[first], u.std(axis=0), ratio

def traded_year(p, beta, level, width):
    """Gain of one year in spreads: in at 1, out at 0, stop at 4."""
    z = (p[:, second] - beta * p[:, first] - level) / width
    return gains(z, hold_gap(z, 1.0, 4.0), 0.3).sum(axis=0)

def made_up_market(rng):
    """SYNTHETIC: log prices in % of 20 shares, three pairs with a rope."""
    p = 1.5 * rng.standard_normal((501, 20)).cumsum(axis=0)
    gap = 1.8 * make_gap(500, 3, 10, rng)
    p[:, [1, 3, 5]] = p[:, [0, 2, 4]] + gap        # share 1 follows share 0
    return p

rng = np.random.default_rng(seed=1951)
real = np.isin(first * 100 + second, [1, 203, 405])
count, result = [], {"Real pairs": [], "False pairs": [], "hindsight": []}
for _ in range(60):
    p = made_up_market(rng)
    past, future = p[:251], p[250:]
    beta, level, width, ratio = fit_gaps(past)
    found = ratio < -3.36
    count.append([(found & real).sum(), (found & ~real).sum()])
    year = traded_year(future, beta, level, width)
    result["Real pairs"].append(year[found & real])
    result["False pairs"].append(year[found & ~real])
    late = traded_year(future, *fit_gaps(future)[:3])   # sees the future
    result["hindsight"].append(late[found & ~real])

count = np.array(count)
print("SYNTHETIC. Average of 60 markets with 3 real pairs among 190")
print(f"pass the test: {count[:, 0].mean():.1f} real "
      f"and {count[:, 1].mean():.1f} false pairs\n")
print("Next year, slope and level from the year before, after costs")
for name, groups in result.items():
    v = np.concatenate(groups)
    # Pairs of one market are linked, so draw whole markets (lesson 3.7)
    draws = rng.integers(0, 60, (1_000, 60))
    total = np.array([g.sum() for g in groups])[draws].sum(axis=1)
    error = (total / count[:, int("Real" not in name)][draws].sum(axis=1)).std()
    if name == "hindsight":
        print("\nThe same false pairs, slope and level of the traded year:")
    print(f"{name:12} {v.mean():6.2f} ± {1.96 * error:.2f} spreads a pair,"
          f" one in twenty below {np.quantile(v, 0.05):5.1f}")`,
};

const yours: Cell = {
  id: "19.5/past-gap",
  title: "Your turn: past_gap",
  code: String.raw`import numpy as np

def past_gap(y, x, w):
    """The gap of each day in spreads, from the past alone.

    For day t, fit y = a + beta x on the w days before t (t-w to t-1).
    The gap of day t is y[t] - a - beta x[t], divided by the standard
    deviation (np.std) of the w residuals. The first w days are nan.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=5)
x = 100 + rng.standard_normal(300).cumsum()
y = 20 + 0.8 * x + rng.standard_normal(300)
print(past_gap(y, x, 60)[60:66].round(2))`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(31)
_x = 50 + _g.standard_normal(90).cumsum()
_y = 7 + 1.4 * _x + 2 * _g.standard_normal(90)
_w = 25
def _ref(shift=0, const=True, scale=True, ddof=0, whole=False):
    out = np.full(len(_y), np.nan)
    for t in range(_w, len(_y)):
        s = slice(0, None) if whole else slice(t - _w + shift, t + shift)
        a, b = _x[s], _y[s]
        if const:
            k = ((a - a.mean()) * (b - b.mean())).sum() / ((a - a.mean())**2).sum()
            c = b.mean() - k * a.mean()
        else:
            k, c = (a * b).sum() / (a * a).sum(), 0.0
        r = b - c - k * a
        out[t] = (_y[t] - c - k * _x[t]) / (r.std(ddof=ddof) if scale else 1.0)
    return out
_out = past_gap(_y.copy(), _x.copy(), _w)
expect(_out is not None, "past_gap gives nothing back. Does it end with a return line?")
_out = np.asarray(_out, dtype=float)
expect(_out.shape == (90,), f"Give back one number for each day, 90 here. Yours has shape {_out.shape}.")
def _is(v): return np.allclose(_out[_w:], v[_w:], atol=1e-6)
expect(not np.isnan(_out[_w:]).any(), "There is a nan after the first w days. Day w (counted from 0) has w days before it.")
expect(not _is(_ref(shift=1)), "Your window contains day t itself. The fit must end on the day before.")
expect(not _is(_ref(whole=True)), "You fitted on all days. On day t the later ones are not known yet.")
expect(not _is(_ref(const=False)), "The constant a is missing. Without it the line must go through zero.")
expect(not _is(_ref(scale=False)), "Divide the gap by the standard deviation of the residuals of the window.")
expect(_is(_ref()) or _is(_ref(ddof=1)) or _is(_ref(ddof=2)), f"On day {_w} the gap is {_ref()[_w]:.4f} spreads. Yours is {_out[_w]:.4f}.")
expect(np.isnan(_out[:_w]).all(), "On the first w days there is no full window. Leave them as nan.")`,
  solution: String.raw`import numpy as np

def past_gap(y, x, w):
    """The gap of each day in spreads, from the past alone.

    For day t, fit y = a + beta x on the w days before t (t-w to t-1).
    The gap of day t is y[t] - a - beta x[t], divided by the standard
    deviation (np.std) of the w residuals. The first w days are nan.
    """
    z = np.full(len(y), np.nan)
    for t in range(w, len(y)):
        px, py = x[t-w:t], y[t-w:t]               # ends on day t-1
        beta, a = np.polyfit(px, py, 1)
        rest = py - a - beta * px
        z[t] = (y[t] - a - beta * x[t]) / rest.std()
    return z


rng = np.random.default_rng(seed=5)
x = 100 + rng.standard_normal(300).cumsum()
y = 20 + 0.8 * x + rng.standard_normal(300)
print(past_gap(y, x, 60)[60:66].round(2))`,
};

export const cells = { trade, cycle, bands, search, yours };
