import type { Cell } from "@/lib/python/types";

const kmeans: Cell = {
  id: "20.6/kmeans",
  title: "Groups by nearest centre",
  prints: ["round 2   centres [ 3. 12.]", "one hill"],
  code: String.raw`import numpy as np

def k_means(x, centres, rounds=200, show=False):
    """x: one row per point. Returns centres, groups and the sum of squares."""
    c = np.array(centres, dtype=float)
    for r in range(rounds):
        square = ((x[:, None, :] - c[None, :, :])**2).sum(axis=2)
        group = square.argmin(axis=1)
        new = c.copy()
        for g in range(len(c)):
            if np.any(group == g):               # an empty group stays put
                new[g] = x[group == g].mean(axis=0)
        if np.allclose(new, c):
            break
        c = new
        if show:
            print(f"round {r + 1}   centres {c.ravel().round(1)}   groups", group)
    return c, group, square.min(axis=1).sum()

notes = np.array([2.0, 3, 4, 9, 11, 16])[:, None]
centres, group, left = k_means(notes, [[2.0], [3.0]], show=True)
total = ((notes - notes.mean())**2).sum()
print(f"sum of squares: {total:.1f} with one centre, {left:.1f} with two")

rng = np.random.default_rng(seed=61)
print("\nshare of the variance left inside the groups, 5,000 numbers")
hill = rng.normal(size=(5_000, 1))
two = hill + rng.choice([-2, 2], size=(5_000, 1))
for name, x in [("one hill", hill), ("two hills, 4 apart", two)]:
    shares = []
    for k in [1, 2, 3, 4]:
        start = np.quantile(x, (np.arange(k) + 0.5) / k)[:, None]
        shares.append(k_means(x, start)[2] / ((x - x.mean())**2).sum())
    print(f"{name:19} " + "  ".join(f"k={k}: {s:4.0%}" for k, s in
                                    zip([1, 2, 3, 4], shares)))`,
};

const passes: Cell = {
  id: "20.6/passes",
  title: "Forward and backward",
  prints: ["evening 2", "65%", "47%"],
  code: String.raw`def bells(y, mean, spread):
    """Density of each reading in each state. Last axis: the states."""
    z = (np.asarray(y)[..., None] - mean) / spread
    return np.exp(-0.5 * z**2) / (spread * np.sqrt(2 * np.pi))

def passes(f, P, start):
    """f: densities, days first and states last. All chances from both walks."""
    before, now, later = np.empty_like(f), np.empty_like(f), np.empty_like(f)
    L = np.empty(f.shape[:-1])
    p = np.broadcast_to(start, f.shape[1:])
    for t in range(len(f)):                      # forward: what the past says
        before[t] = p
        joint = p * f[t]
        L[t] = joint.sum(axis=-1)
        now[t] = joint / L[t][..., None]
        p = now[t] @ P
    b = np.ones(f.shape[1:])
    pairs = np.zeros(f.shape[1:] + (f.shape[-1],))
    for t in range(len(f) - 1, -1, -1):          # backward: what the future says
        later[t] = now[t] * b
        if t:
            w = f[t] * b / L[t][..., None]
            pairs += now[t - 1][..., :, None] * P * w[..., None, :]
            b = w @ P.T
    return before, now, later, pairs, np.log(L).sum(axis=0)

# The neighbour's piano: states good and bad, readings clean and messy
P = np.array([[0.8, 0.2], [0.2, 0.8]])
chance = {"clean": [0.8, 0.2], "messy": [0.2, 0.8]}
for heard in [["clean", "messy", "clean"], ["clean", "messy", "messy"]]:
    f = np.array([chance[h] for h in heard])
    before, now, later, pairs, loglike = passes(f, P, np.array([0.5, 0.5]))
    print("chance of a bad week    on that evening    looking back")
    for t, h in enumerate(heard):
        print(f"evening {t + 1}, {h}        {now[t, 1]:8.0%}        "
              f"{later[t, 1]:8.0%}")
    print()`,
};

const check: Cell = {
  id: "20.6/check",
  title: "Three tests of the machine",
  prints: ["1. all 1,024 paths", "2. scikit-learn", "3. groups"],
  code: String.raw`from itertools import product
from sklearn.cluster import KMeans
from sklearn.mixture import GaussianMixture

rng = np.random.default_rng(seed=62)
P = np.array([[0.9, 0.1], [0.3, 0.7]])
start, mean = np.array([0.6, 0.4]), np.array([0.2, -0.5])
spread = np.array([1.0, 2.5])

# 1. Ten days: add up all paths of the hidden states, one by one
y = rng.normal(0, 1.5, 10)
f = bells(y, mean, spread)
before, now, later, pairs, loglike = passes(f, P, start)
total, bad, switch = 0.0, np.zeros(10), 0.0
for path in product([0, 1], repeat=10):
    weight = start[path[0]] * f[0, path[0]]
    for t in range(1, 10):
        weight *= P[path[t - 1], path[t]] * f[t, path[t]]
    total += weight
    bad += weight * np.array(path)
    switch += weight * sum(path[t - 1] < path[t] for t in range(1, 10))
print("1. all 1,024 paths against the two passes, largest difference")
print(f"   log-likelihood {abs(np.log(total) - loglike):.8f}   smoothed "
      f"{np.abs(bad / total - later[:, 1]).max():.8f}   switches "
      f"{abs(switch / total - pairs[0, 1]):.8f}")

# 2. With equal rows the state has no memory. That is a mixture.
x = np.where(rng.random(3000) < 0.8, 1, 3) * rng.standard_normal(3000)
gm = GaussianMixture(2, random_state=0, tol=1e-5, max_iter=300).fit(x[:, None])
rows = np.array([gm.weights_, gm.weights_])
spreads = np.sqrt(gm.covariances_.ravel())
f = bells(x, gm.means_.ravel(), spreads)
ours = passes(f, rows, gm.weights_)
theirs = gm.predict_proba(x[:, None])
print("2. scikit-learn's mixture, log-likelihood of 3,000 numbers")
print(f"   theirs {gm.score(x[:, None]) * 3000:.4f}   ours {ours[4]:.4f}   "
      f"largest difference of a chance {np.abs(ours[2] - theirs).max():.8f}")

# 3. k-means on points with two coordinates, from the same start
points = rng.normal(size=(1500, 2)) + rng.choice([0, 3], size=(1500, 1))
first = points[:3]
_, group, left = k_means(points, first)
km = KMeans(3, init=first, n_init=1, tol=0, max_iter=1000).fit(points)
print(f"3. groups that differ: {np.sum(group != km.labels_)} of 1,500, sum of "
      f"squares {left:.4f} and {km.inertia_:.4f}")`,
};

const noise: Cell = {
  id: "20.6/noise",
  title: "Moods where there are none",
  prints: ["hold the market always", "smoothed, one day old"],
  code: String.raw`rng = np.random.default_rng(seed=63)
markets, days = 200, 2016                        # 8 years each, pure noise
y = rng.standard_normal((days, markets))
P = np.array([[0.95, 0.05], [0.05, 0.95]])
f = bells(y, np.array([0.3, -0.3]), np.array([1.0, 1.0]))
before, now, later, _, _ = passes(f, P, np.array([0.5, 0.5]))

def ratios(hold):
    gain = hold * y
    return gain.mean(axis=0) / gain.std(axis=0) * np.sqrt(252)

def older(belief, by):
    """The belief of 'by' days ago. No position at the start."""
    out = np.ones_like(belief[..., 1])
    out[by:] = belief[:-by, ..., 1]
    return out

rules = {
    "hold the market always": np.ones_like(y),
    "known yesterday": before[..., 1] < 0.5,
    "smoothed, one day old": older(later, 1) < 0.5,
    "smoothed, five days old": older(later, 5) < 0.5,
}
print("yearly ratio in 200 markets without any pattern")
for name, hold in rules.items():
    r = ratios(hold)
    print(f"{name:24} average {r.mean():5.2f} ± {r.std() / np.sqrt(markets):.2f}"
          f"   lowest {r.min():5.2f}   highest {r.max():5.2f}")`,
};

const fit: Cell = {
  id: "20.6/fit",
  title: "Two moods in ten years of returns",
  prints: ["SYNTHETIC", "learned from the first half", "second half"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    y = 100 * np.diff(np.log(prices))
    print(f"Your file: {len(y):,} daily returns in percent")
else:
    # SYNTHETIC returns, not a real market: ten years of days in percent. The
    # moods are real here, but the shocks have fatter tails than the model says.
    maker = np.random.default_rng(seed=64)
    y, s = np.empty(2520), 0
    for t in range(2520):
        s = int(maker.random() < (0.95 if s else 0.01))
        shock = maker.standard_t(6) * np.sqrt(4 / 6)
        y[t] = [0.05, -0.05][s] + [0.9, 2.2][s] * shock
    print("SYNTHETIC: ten years. True chances 1% and 5%, spreads 0.9 and 2.2")

def baum_welch(y, P, mean, spread, rounds=40):
    """Improve all numbers again and again. Returns them and the likelihoods."""
    path = []
    start = np.array([0.5, 0.5])
    for _ in range(rounds):
        _, _, later, pairs, loglike = passes(bells(y, mean, spread), P, start)
        path.append(loglike)
        start = later[0]
        P = pairs / pairs.sum(axis=1, keepdims=True)
        n = later.sum(axis=0)
        mean = later.T @ y / n
        spread = np.sqrt((later * (y[:, None] - mean)**2).sum(axis=0) / n)
    return P, mean, spread, n, pairs, np.array(path)

half = len(y) // 2
old, new = y[:half], y[half:]
guess = np.array([[0.9, 0.1], [0.1, 0.9]])
P, mean, spread, n, pairs, path = baum_welch(
    old, guess, np.array([0.0, 0.0]), old.std() * np.array([0.7, 1.5]))
rises = np.all(np.diff(path) > -1e-9)
print(f"\nlearned from the first half, {path.size} rounds (never falls: {rises})")
for j, name in enumerate(["calm", "stormy"]):
    leave = P[j, 1 - j]
    print(f"{name:7} average {mean[j]:5.2f} ± {spread[j] / np.sqrt(n[j]):.2f}   "
          f"spread {spread[j]:.2f}   leaves with {leave:.1%} ± "
          f"{leave / np.sqrt(pairs[j, 1 - j]):.1%} a day")

# The second half: how probable did each forecast make the day that came?
share = n / n.sum()
f = bells(new, mean, spread)
def score(order):
    return passes(f[order], P, share)[4] / len(new)
in_order = np.arange(len(new))
window = np.array([np.sqrt(np.mean(y[t - 21:t]**2)) for t in range(half, len(y))])
bell = lambda sd: -0.5 * (new / sd)**2 - np.log(sd * np.sqrt(2 * np.pi))
print("\nsecond half: average log density of the day, minus that of one bell")
base = bell(old.std())
rows = passes(f, P, share)
hidden = np.log((rows[0] * f).sum(axis=1))
for name, s in [("spread of the last 21 days", bell(window)),
                ("two bells without memory", np.log(f @ share)),
                ("hidden Markov model", hidden)]:
    d = s - base
    blocks = d[:len(d) // 21 * 21].reshape(-1, 21).mean(axis=1)
    print(f"{name:28} {d.mean():.3f} ± "
          f"{blocks.std() / np.sqrt(len(blocks)):.3f}")
rng = np.random.default_rng(seed=65)
mixed = np.stack([rng.permutation(len(new)) for _ in range(200)], axis=1)
luck = passes(f[mixed], P, share)[4] / len(new) - base.mean()
print(f"hidden Markov model on 200 shuffled copies: average {luck.mean():.3f}, "
      f"best {luck.max():.3f}")

fig, ax = plt.subplots(2, 1, figsize=(9, 4.6), sharex=True)
ax[0].bar(np.arange(len(new)), new, width=1.0, color="C3")
ax[0].set_ylabel("Return, %")
ax[1].plot(rows[2][:, 1], color="C1", linewidth=1.2, label="with hindsight")
ax[1].plot(rows[0][:, 1], color="C0", linewidth=1.2, label="known the day before")
ax[1].set_ylabel("Chance of a storm")
ax[1].set_xlabel("Day of the second half")
ax[1].legend(fontsize=8, ncol=2, loc="lower right", bbox_to_anchor=(1, 1))
plt.show()`,
};

const sensitivity: Cell = {
  id: "20.6/sensitivity",
  title: "How different must the moods be?",
  prints: ["always say calm", "storm spread"],
  code: String.raw`rng = np.random.default_rng(seed=66)

def share_right(storm_spread, end, copies=300, days=400):
    """Share of days on which the more likely state is the true one."""
    begin = end / 5                              # one day in six is stormy
    P = np.array([[1 - begin, begin], [end, 1 - end]])
    start, spread = np.array([5, 1]) / 6, np.array([1.0, storm_spread])
    s = np.empty((days, copies), dtype=int)
    s[0] = rng.random(copies) < 1 / 6
    for t in range(1, days):
        s[t] = rng.random(copies) < P[s[t - 1], 1]
    y = spread[s] * rng.standard_normal((days, copies))
    before, now, later, _, _ = passes(bells(y, np.zeros(2), spread), P, start)
    right = [np.mean((b[..., 1] > 0.5) == s, axis=0)
             for b in (before, now, later)]
    error = max(r.std() for r in right) / np.sqrt(copies)
    return [r.mean() for r in right], error

print("always say calm: right on 83% of the days\n")
print("storm spread   a storm lasts   day before   same day   hindsight")
for storm_spread in [1.5, 2, 3, 5]:
    for lasts in [20, 5]:
        r, error = share_right(storm_spread, 1 / lasts)
        print(f"{storm_spread:8.1f}     {lasts:8d} days   "
              + "   ".join(f"{v:8.1%}" for v in r) + f"   ± {error:.1%}")`,
};

const yours: Cell = {
  id: "20.6/storm",
  title: "Your turn: the chance of a storm tomorrow",
  prints: [],
  code: String.raw`import numpy as np

def storm_tomorrow(moves, begin, end, calm, stormy):
    """
    moves:  daily moves in percent, oldest first, average 0
    begin:  chance per day that a storm begins
    end:    chance per day that it ends
    calm, stormy: the spreads of the two states
    Before the first day, a storm has its long-run chance.
    Returns, for each day, the chance that the NEXT day is
    stormy, known at the end of that day.
    """
    raise NotImplementedError


print(storm_tomorrow([0.5, -3.0, 4.0], 0.01, 0.05, 1.0, 3.0))`,
  check: String.raw`import numpy as np

def _right(m, a, b, c, s):
    p, out = a / (a + b), []
    for y in m:
        u = p * np.exp(-0.5 * (y / s)**2) / s
        v = (1 - p) * np.exp(-0.5 * (y / c)**2) / c
        q = u / (u + v)
        p = q * (1 - b) + (1 - q) * a
        out.append(p)
    return np.array(out)

_r = np.random.default_rng(3)
_m = _r.normal(size=60) * np.r_[np.ones(30), 3 * np.ones(30)]
_got = storm_tomorrow(_m.copy(), 0.02, 0.1, 0.8, 2.5)
expect(_got is not None, "The function is still empty: it returns nothing yet.")
_got = np.asarray(_got, dtype=float)
expect(_got.shape == (60,), "Return one number for each day.")
_want = _right(_m, 0.02, 0.1, 0.8, 2.5)

def _wrong(kind):
    p, out = 0.02 / 0.12, []
    for y in _m:
        u = p * np.exp(-0.5 * (y / 2.5)**2) / (1 if kind == "height" else 2.5)
        v = (1 - p) * np.exp(-0.5 * (y / 0.8)**2) / (1 if kind == "height" else 0.8)
        q = u / (u + v)
        old = p
        p = q * 0.9 + (1 - q) * 0.02
        out.append({"same": q, "early": old}.get(kind, p))
        if kind == "frozen":
            p = 0.02 / 0.12
    return np.array(out)

expect(not np.allclose(_got, _wrong("same"), atol=1e-6),
       "This is the chance for the same day. Let the state move on by one day.")
expect(not np.allclose(_got, _wrong("early"), atol=1e-6),
       "This is the chance before the day's move is known. Use the move, too.")
expect(not np.allclose(_got, _wrong("height"), atol=1e-6),
       "A wide bell is also lower. Divide each density by its spread.")
expect(not np.allclose(_got, _wrong("frozen"), atol=1e-6),
       "Each day must start from the chance of the day before.")
expect(not np.allclose(_got, 1 - _want, atol=1e-6),
       "This is the chance of a calm day.")
_cut = np.asarray(storm_tomorrow(_m[:40].copy(), 0.02, 0.1, 0.8, 2.5), dtype=float)
expect(np.allclose(_cut, _got[:40], atol=1e-9),
       "Your early numbers change when later days are added. They read the future.")
expect(np.allclose(_got, _want, atol=1e-6), "Not yet. Test it on one single day by hand.")
_long = np.asarray(storm_tomorrow(_r.normal(size=5000), 0.02, 0.1, 0.8, 2.5), float)
expect(np.all(np.isfinite(_long)),
       "On 5,000 days some numbers are lost. Divide by the sum on every day.")`,
  solution: String.raw`import numpy as np

def storm_tomorrow(moves, begin, end, calm, stormy):
    p = begin / (begin + end)            # chance before the day
    out = []
    for y in moves:
        up = p * np.exp(-0.5 * (y / stormy)**2) / stormy
        down = (1 - p) * np.exp(-0.5 * (y / calm)**2) / calm
        now = up / (up + down)           # chance with the day
        p = now * (1 - end) + (1 - now) * begin
        out.append(p)
    return np.array(out)


print(storm_tomorrow([0.5, -3.0, 4.0], 0.01, 0.05, 1.0, 3.0))`,
};

export const cells = { kmeans, passes, check, noise, fit, sensitivity, yours };
