import type { Cell } from "@/lib/python/types";

const rules: Cell = {
  id: "19.4/rules",
  title: "Two rules, one table of returns",
  prints: ["song", "scale", "over time", "across"],
  code: String.raw`import numpy as np

def over_time(r):
    """Hold each share in the direction of its own last return."""
    return (r[:-1] * r[1:]).mean(axis=1)              # one gain per month

def across(r):
    """Hold what did better than the average share, sell what did worse."""
    better = r[:-1] - r[:-1].mean(axis=1, keepdims=True)
    return (better * r[1:]).mean(axis=1)

# The song and the scale: hold the whole move so far
for name, moves in {"song": [3, 2, -1, 2], "scale": [3, -2, 1, -2]}.items():
    moves = np.array(moves)
    so_far = np.concatenate([[0], moves.cumsum()[:-1]])
    print(f"{name:6} gains {str(so_far * moves):16} sum "
          f"{(so_far * moves).sum():3}   by the formula "
          f"{(moves.sum()**2 - (moves**2).sum()) / 2:4.0f}")

# Three shares, two months, returns in %
r = np.array([[4.0, 1.0, -2.0],
              [3.0, 0.0,  1.0]])
average = r.mean(axis=1, keepdims=True)
print(f"\nover time                {over_time(r)[0]:5.2f}")
print(f"the average share        {over_time(average)[0]:5.2f}")
print(f"across                   {across(r)[0]:5.2f}")`,
};

const noise: Cell = {
  id: "19.4/noise",
  title: "Follow the trend where there is none",
  prints: ["before costs", "Largest distance", "one picked run"],
  code: String.raw`rng = np.random.default_rng(seed=194)
runs, days, cost = 2_000, 1_008, 0.05          # four years, 0.05% per unit
r = rng.standard_normal((days, runs))          # random walks, 1% a day
price = np.vstack([np.zeros(runs), r.cumsum(axis=0)])

print("RANDOM WALKS. Average over 2,000 runs, in % a year")
print("window   before costs         costs   theory   after costs")
far = []
for w in [5, 20, 60, 250]:
    side = np.sign(price[w:-1] - price[:-w-1])      # known the evening before
    gain = side * r[w:]
    traded = np.abs(np.diff(side, axis=0, prepend=0 * side[:1]))
    before = 252 * gain.mean(axis=0)                # one number for each run
    bill = 252 * cost * traded[1:].mean(axis=0)
    error = before.std() / np.sqrt(runs)
    theory = 252 * cost * 2 * np.arccos(1 - 1/w) / np.pi
    far.append(abs(before.mean()) / error)
    print(f"{w:4}   {before.mean():6.2f} ± {1.96 * error:.2f}   "
          f"{bill.mean():9.2f}  {theory:7.2f}   {(before - bill).mean():9.2f}")
    if w == 20:
        lucky = before - bill
print(f"\nLargest distance from zero: {max(far):.1f} standard errors")
print(f"20 days, one picked run: {lucky.max():.0f}% a year after costs, "
      f"and {np.mean(lucky > 0):.0%} of the runs made money")`,
};

const worlds: Cell = {
  id: "19.4/worlds",
  title: "Four worlds, two rules",
  prints: ["own memory", "common memory", "different averages", "leaders and followers"],
  code: String.raw`import matplotlib.pyplot as plt

def make_world(kind, months, runs, rng, shares=20):
    """SYNTHETIC returns in usual moves, shape (months, shares, runs)."""
    shape = (months + 1, shares, runs)
    e = rng.standard_normal(shape)
    if kind == "own memory":
        for t in range(1, months + 1):
            e[t] = 0.05 * e[t-1] + np.sqrt(1 - 0.05**2) * e[t]
        return e[1:]
    if kind == "different averages":
        side = np.where(np.arange(shares) % 2 == 0, 1.0, -1.0)
        return e[1:] + np.sqrt(0.05) * side[:, None]
    f = rng.standard_normal((months + 1, 1, runs))        # the common part
    if kind == "common memory":
        for t in range(1, months + 1):
            f[t] = 0.25 * f[t-1] + np.sqrt(1 - 0.25**2) * f[t]
        return np.sqrt(0.2) * f[1:] + np.sqrt(0.8) * e[1:]
    late = np.arange(shares)[:, None] >= shares // 2      # the followers
    common = np.where(late, f[:-1], f[1:])
    return np.sqrt(0.2) * common + np.sqrt(0.8) * e[1:]

rng = np.random.default_rng(seed=195)
exact = {"own memory": (0.05, 0.0475), "common memory": (0.05, 0.0),
         "different averages": (0.05, 0.05),
         "leaders and followers": (0.0, -0.05)}
print("SYNTHETIC worlds. Gain of a month, in thousandths of a usual move")
print(f"{'':24}{'over time':>17}{'exact':>7}{'across':>15}{'exact':>7}")
found = {}
for kind, truth in exact.items():
    r = make_world(kind, 241, 400, rng)
    line = f"{kind:24}"
    for rule, true in zip((over_time, across), truth):
        each = 1000 * rule(r).mean(axis=0)               # one per run
        error = each.std() / np.sqrt(len(each))
        found.setdefault(kind, []).append(each.mean())
        line += f"{each.mean():9.1f} ± {1.96 * error:3.1f}{1000 * true:7.1f}"
    print(line)

fig, ax = plt.subplots(figsize=(8, 3.4))
place = np.arange(4)
values = np.array(list(found.values()))
ax.bar(place - 0.2, values[:, 0], 0.38, color="C0", label="over time")
ax.bar(place + 0.2, values[:, 1], 0.38, color="C1", label="across")
ax.axhline(0, color="C4", linewidth=1)
ax.set_xticks(place, [k.replace(" ", "\n", 1) for k in found])
ax.set_ylabel("Gain of a month, thousandths")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "19.4/fit",
  title: "Where does the profit of a ranking come from?",
  prints: ["ranking", "own memory", "the average share", "different averages"],
  code: String.raw`def three_parts(r):
    """Split the average gain of the ranking into its three sources."""
    a, b = r[:-1], r[1:]
    ma, mb = a.mean(axis=0), b.mean(axis=0)
    own = ((a - ma) * (b - mb)).mean()
    x, y = a.mean(axis=1), b.mean(axis=1)
    average = ((x - x.mean()) * (y - y.mean())).mean()
    spread = (ma * mb).mean() - ma.mean() * mb.mean()
    return np.array([own - average + spread, own, -average, spread])

def one_market(rng, months, shares=100):
    """SYNTHETIC: a weak own memory, a common part, unequal averages."""
    mean = 0.07 * rng.standard_normal(shares)
    e = rng.standard_normal((months, shares))
    for t in range(1, months):
        e[t] += 0.02 * e[t-1]
    f = rng.standard_normal((months, 1))
    return mean + np.sqrt(0.2) * f + np.sqrt(0.8) * e

rng = np.random.default_rng(seed=196)
months = 240
r = one_market(rng, months)
found = 1000 * three_parts(r)

# Error: draw whole years of consecutive months (lesson 3.7)
block, draws = 12, []
for _ in range(400):
    start = rng.integers(0, months - block + 1, months // block)
    rows = (start[:, None] + np.arange(block)).ravel()
    draws.append(1000 * three_parts(r[rows]))
error = np.std(draws, axis=0)

# The truth of this recipe, and what 240 months show on average
many = np.array([1000 * three_parts(one_market(rng, months))
                 for _ in range(300)]).mean(axis=0)
truth = 1000 * np.array([0.8 * 0.02 * 0.99 + 0.07**2, 0.8 * 0.02,
                         -0.8 * 0.02 / 100, 0.07**2])

names = ["ranking", "own memory", "the average share", "different averages"]
print("SYNTHETIC market, 100 shares, 240 months, in thousandths")
print(f"{'':20}{'found':>7}{'± error':>9}{'truth':>8}{'usual finding':>15}")
for n, a, s, t, m in zip(names, found, error, truth, many):
    print(f"{n:20}{a:7.1f}{1.96 * s:9.1f}{t:8.1f}{m:15.1f}")`,
};

const yours: Cell = {
  id: "19.4/winners",
  title: "Your turn: winners_minus_losers",
  code: String.raw`import numpy as np

def winners_minus_losers(r, w, k):
    """Daily gains of a ranking rule, before costs.

    r has one row per day and one column per share.
    On day t the shares are ranked by the sum of their returns
    on the w days before t. Buy the k best and sell the k worst,
    1/k unit of each. Give back one gain per day, 0 on the first w days.
    """
    raise NotImplementedError


r = np.array([[ 2.0, 0.0, -1.0],
              [ 1.0, 0.0,  1.0],
              [ 1.0, 3.0, -2.0],
              [-1.0, 2.0,  0.5]])
print(winners_minus_losers(r, w=2, k=1))`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(8)
_r = _g.standard_normal((30, 9))
_w, _k = 4, 2
def _ref(shift=0, sign=1, unit=True, last=False):
    out = np.zeros(len(_r))
    for t in range(_w, len(_r)):
        past = _r[t-1] if last else _r[t-_w+shift:t+shift].sum(axis=0)
        o = np.argsort(past)
        f = np.mean if unit else np.sum
        out[t] = sign * (f(_r[t, o[-_k:]]) - f(_r[t, o[:_k]]))
    return out
_out = winners_minus_losers(_r.copy(), _w, _k)
expect(_out is not None, "winners_minus_losers gives nothing back. Does it end with a return line?")
_out = np.asarray(_out, dtype=float)
expect(_out.shape == (30,), f"Give back one gain for each day, 30 here. Yours has shape {_out.shape}.")
def _is(v): return np.allclose(_out[_w:], v[_w:], atol=1e-9)
expect(not _is(_ref(shift=1)), "Your ranking contains the return of day t itself. In the morning of day t it is not known.")
expect(not _is(_ref(sign=-1)), "The sign is turned round: you sell the best and buy the worst.")
expect(not _is(_ref(unit=False)), "You hold a full unit of each share. Hold 1/k of each, so that one unit is bought and one is sold.")
expect(not _is(_ref(last=True)), "You rank by the last day only. Add up the returns of the w days before t.")
expect(_is(_ref()), f"On day {_w} (counted from 0) the gain is {_ref()[_w]:.4f}. Yours is {_out[_w]:.4f}.")
expect(np.allclose(_out[:_w], 0), "On the first w days there is no full window. Hold nothing, the gain is 0.")`,
  solution: String.raw`import numpy as np

def winners_minus_losers(r, w, k):
    """Daily gains of a ranking rule, before costs.

    r has one row per day and one column per share.
    On day t the shares are ranked by the sum of their returns
    on the w days before t. Buy the k best and sell the k worst,
    1/k unit of each. Give back one gain per day, 0 on the first w days.
    """
    gain = np.zeros(len(r))
    for t in range(w, len(r)):
        past = r[t-w:t].sum(axis=0)          # rows t-w to t-1, not t
        order = np.argsort(past)             # worst first
        gain[t] = r[t, order[-k:]].mean() - r[t, order[:k]].mean()
    return gain


r = np.array([[ 2.0, 0.0, -1.0],
              [ 1.0, 0.0,  1.0],
              [ 1.0, 3.0, -2.0],
              [-1.0, 2.0,  0.5]])
print(winners_minus_losers(r, w=2, k=1))`,
};

export const cells = { rules, noise, worlds, fit, yours };
