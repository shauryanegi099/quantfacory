import type { Cell } from "@/lib/python/types";

const labels: Cell = {
  id: "20.5/labels",
  title: "Labels that end at the first wall",
  prints: ["SYNTHETIC", "label -1", "average uniqueness"],
  code: String.raw`import numpy as np

def past_move(r, window=50):
    """Typical daily move, from the last returns up to each day."""
    s = np.full(len(r), np.nan)
    for t in range(window - 1, len(r)):
        s[t] = r[t - window + 1:t + 1].std()
    return s

def barrier_labels(price, up, down, limit):
    """For each day: which wall is reached first within limit days?
    up, down: distances of the walls, as shares of today's price.
    Returns the labels 1, -1, 0 and the last day of each label."""
    n = len(price)
    label, end = np.zeros(n, dtype=int), np.zeros(n, dtype=int)
    for i in range(n):
        later = price[i + 1:i + limit + 1]
        change = later / price[i] - 1
        hit = np.where((change >= up[i]) | (change <= -down[i]))[0]
        k = hit[0] if len(hit) else len(later) - 1
        label[i] = np.sign(change[k]) if len(hit) else 0
        end[i] = i + 1 + k
    return label, end

def uniqueness(end):
    """For each label: average of 1 / (labels alive) over its days."""
    n = len(end)
    alive = np.zeros(end.max() + 1)
    for i in range(n):
        alive[i + 1:end[i] + 1] += 1
    return np.array([np.mean(1 / alive[i + 1:end[i] + 1])
                     for i in range(n)])

rng = np.random.default_rng(seed=205)
r = 0.01 * rng.standard_normal(1_080)
price = 100 * np.cumprod(1 + r)
move = past_move(r)
rows = np.arange(49, 1_049)          # the past is known, the future too
wall = np.where(np.isnan(move), 1.0, 3 * move)
label, end = barrier_labels(price, wall, wall, limit=20)
print("SYNTHETIC. Walls at three typical moves, at most 20 days")
for v in (1, -1, 0):
    print(f"label {v:2d}: {np.mean(label[rows] == v):.0%}")
length = (end - np.arange(len(end)))[rows]
print(f"days in a label: {length.min()} to {length.max()},"
      f" average {length.mean():.1f}")
u = uniqueness(end[rows] - rows[0])
print(f"average uniqueness {u.mean():.2f}: 1,000 rows, but only"
      f" {u.sum():.0f} labels' worth of days")`,
};

const check: Cell = {
  id: "20.5/check",
  title: "Two exact answers, and the library",
  prints: ["formula 25", "formula 0.50", "same columns: True"],
  code: String.raw`from sklearn.feature_selection import SelectKBest, f_regression
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import KFold, cross_val_score
from sklearn.pipeline import make_pipeline

# 1. Fair steps of one and walls at 5: the average wait is 5 squared
rng = np.random.default_rng(seed=25)
days = []
for _ in range(4_000):
    walk = np.cumsum(rng.choice((-1, 1), 600))
    days.append(np.argmax(np.abs(walk) == 5) + 1)
err = 1.96 * np.std(days) / np.sqrt(len(days))
print(f"days to the first wall {np.mean(days):.1f} ± {err:.1f}, formula 25")

# 2. An average of four that contains the row itself
y = rng.standard_normal((20_000, 4))
with_own = np.repeat(y.mean(axis=1), 4)
others = (np.repeat(y.sum(axis=1), 4) - y.ravel()) / 3
print(f"own result inside {np.corrcoef(with_own, y.ravel())[0, 1]:.2f},"
      f" formula 0.50; left out {np.corrcoef(others, y.ravel())[0, 1]:.2f}")

# 3. Choose the 10 best of many columns, before or inside the cut
def best(X, y, keep=10):
    """The columns with the largest correlation with y."""
    c = (X - X.mean(0)).T @ (y - y.mean()) / X.std(0)
    return np.sort(np.argsort(-np.abs(c))[:keep])

def cut_score(X, y, inside, blocks=5):
    part, miss = np.arange(len(y)) * blocks // len(y), 0
    if not inside:
        X = X[:, best(X, y)]                      # has seen every row
    for b in range(blocks):
        A, B, a = X[part != b], X[part == b], y[part != b]
        if inside:
            j = best(A, a)                        # training rows only
            A, B = A[:, j], B[:, j]
        m = A.mean(0)
        slopes = np.linalg.solve((A - m).T @ (A - m), (A - m).T @ (a - a.mean()))
        miss += np.sum((y[part == b] - a.mean() - (B - m) @ slopes)**2)
    return 1 - miss / np.sum((y - y.mean())**2)

X, y = rng.standard_normal((250, 300)), rng.standard_normal(250)
pick = SelectKBest(f_regression, k=10).fit(X, y)
print("same columns:", np.array_equal(best(X, y), pick.get_support(True)))
pipe = make_pipeline(SelectKBest(f_regression, k=10), LinearRegression())
miss = -cross_val_score(pipe, X, y, cv=KFold(5),
                        scoring="neg_mean_squared_error").mean()
print(f"chosen inside: ours {cut_score(X, y, True):.4f},"
      f" library {1 - miss / y.var():.4f}")`,
};

const sensitivity: Cell = {
  id: "20.5/sensitivity",
  title: "Choosing the inputs before the cut",
  prints: ["SYNTHETIC", "all rows", "training rows"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=66)
tries, n = 16, 1_000
counts = (10, 30, 100, 300, 1_000)
s = np.zeros((tries, len(counts), 2))
for w in range(tries):
    X, y = rng.standard_normal((n, 1_000)), rng.standard_normal(n)
    for a, p in enumerate(counts):
        s[w, a] = [cut_score(X[:, :p], y, inside) for inside in (False, True)]
mean = 100 * s.mean(axis=0)
err = 196 * s.std(axis=0) / np.sqrt(tries)

print("SYNTHETIC. 1,000 rows of noise. Keep the 10 best columns.")
print("Score of five blocks in %, with 95% error")
print("columns   chosen on all rows   chosen on training rows")
for a, p in enumerate(counts):
    print(f"{p:7,} {mean[a, 0]:10.1f} ± {err[a, 0]:.1f}"
          f" {mean[a, 1]:16.1f} ± {err[a, 1]:.1f}")

fig, ax = plt.subplots(figsize=(7, 3.6))
for b, (name, color) in enumerate((("chosen on all rows", "C1"),
                                   ("chosen on training rows", "C0"))):
    ax.errorbar(counts, mean[:, b], err[:, b], color=color, marker="o",
                capsize=3, label=name)
ax.axhline(0, color="C4", lw=1)
ax.set_xscale("log")
ax.set_xticks(counts, [f"{p:,}" for p in counts])
ax.set_xlabel("Columns to choose from")
ax.set_ylabel("Share explained, in %")
ax.set_title("Ten columns of pure noise (SYNTHETIC)")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "20.5/fit",
  title: "The leak that passes the test",
  prints: ["SYNTHETIC", "the past of the signal stays the same: True", "by the file", "by the price paid"],
  code: String.raw`def made_up_market(firms, years, rng, limit=100):
    """Returns of pure chance. A share that costs more than limit is
    split into two. pieces: today's shares per share of the start."""
    months = 12 * years
    step = 0.35 / np.sqrt(12)
    growth = np.exp(step * rng.standard_normal((months, firms)) - step**2 / 2)
    paid, pieces = np.empty((2, months + 1, firms))
    paid[0] = 30 * np.exp(0.5 * rng.standard_normal(firms))
    pieces[0] = 1
    for m in range(months):
        paid[m + 1], pieces[m + 1] = paid[m] * growth[m], pieces[m]
        while np.any(high := paid[m + 1] > limit):
            paid[m + 1, high] /= 2
            pieces[m + 1, high] *= 2
    return paid, pieces, growth

def ranks(x):
    return x.argsort().argsort()

def study(signal, growth):
    """Each year: rank correlation of -signal with the next year's return,
    and the cheapest fifth minus the dearest fifth."""
    out = []
    for m in range(0, len(growth), 12):
        later = growth[m:m + 12].prod(axis=0) - 1
        order, k = np.argsort(signal[m]), signal.shape[1] // 5
        out.append((np.corrcoef(ranks(-signal[m]), ranks(later))[0, 1],
                    later[order[:k]].mean() - later[order[-k:]].mean()))
    return np.array(out)

rng = np.random.default_rng(seed=2_025)
markets, found = 60, {"by the file": [], "by the price paid": []}
for _ in range(markets):
    paid, pieces, growth = made_up_market(500, 10, rng)
    file = paid * pieces / pieces[-1]       # what the supplier sends today
    found["by the file"].append(study(file, growth))
    found["by the price paid"].append(study(paid, growth))

cut = 60                                    # the test of lesson 4.5
before = file[:cut].copy()
changed = file.copy()
changed[cut:] *= rng.uniform(0.5, 2, changed[cut:].shape)
print("SYNTHETIC. We change the end of the file.",
      "\nthe past of the signal stays the same:",
      np.array_equal(before, changed[:cut]))

print("\ncheap minus dear       rank correlation    % per year"
      "    first / last year")
for name, v in found.items():
    v = np.array(v)                         # markets, years, two numbers
    each = v.mean(axis=1)
    m, e = each.mean(axis=0), 1.96 * each.std(axis=0) / np.sqrt(markets)
    ends = 100 * v[:, [0, -1], 1].mean(axis=0)
    print(f"{name:18}  {m[0]:8.3f} ± {e[0]:.3f} {100 * m[1]:8.1f} ± "
          f"{100 * e[1]:.1f} {ends[0]:10.1f} / {ends[1]:.1f}")

back = lambda x: x[12:] / x[:-12]           # a ratio of two prices
same = np.allclose(back(file), back(paid * pieces))
print("\na ratio of two prices in the file needs no later split:", same)`,
};

const past: Cell = {
  id: "20.5/past",
  title: "Your turn: an average of finished answers",
  code: String.raw`import numpy as np

def past_average(group, label, end):
    """For each row i, decided at the close of day i:
    the average label of the earlier rows j of the same group
    whose last day end[j] is not after day i.
    np.nan if there is none."""
    raise NotImplementedError

group = np.array([0, 0, 1, 0, 1, 0, 0])
label = np.array([1., 0., 1., 1., 0., 0., 1.])
end = np.array([1, 4, 3, 5, 6, 8, 9])    # last day of a label
print(past_average(group, label, end))`,
  check: String.raw`import numpy as np
_g = np.array([0, 0, 1, 0, 1, 0, 0])
_l = np.array([1., 0., 1., 1., 0., 0., 1.])
_e = np.array([1, 4, 3, 5, 6, 8, 9])
_o = past_average(_g, _l, _e)
expect(_o is not None, "The function returns nothing. Return one number per row.")
_o = np.asarray(_o, dtype=float)
expect(_o.shape == (7,), "Return one number for each row.")
_all = np.array([_l[_g == g].mean() for g in _g])
expect(not np.allclose(np.nan_to_num(_o, nan=-9), _all), "This is the average of the whole group. It contains the row's own answer and all later ones.")
expect(np.isnan(_o[0]), "Row 0 has no earlier row, so the answer is np.nan.")
expect(not np.isnan(_o[1]), "Row 0 ends on day 1. At the close of day 1 its answer is known, so row 1 may use it.")
expect(close(_o[1], 1.0, 1e-9), "Row 1 can only use row 0. Its own label must not be in the average.")
expect(not close(_o[3], 0.5, 1e-9), "On day 3 the label of row 1 is not finished. It ends on day 4. Look at end, not only at the order of the rows.")
expect(close(_o[3], 1.0, 1e-9), "Row 3 may use row 0 only.")
expect(np.isnan(_o[2]), "Row 2 is the first of group 1. Rows of other groups do not count.")
expect(close(_o[4], 1.0, 1e-9), "Row 4 belongs to group 1 and may use row 2, which ended on day 3.")
expect(close(_o[5], 2 / 3, 1e-9), "Row 5 may use the rows 0, 1 and 3. Row 3 ends on day 5, which is just in time.")
expect(close(_o[6], 2 / 3, 1e-9), "Row 6 may not use row 5, which ends on day 8.")
_r = np.random.default_rng(seed=5)
_n = 120
_g, _l = _r.integers(0, 4, _n), _r.integers(0, 2, _n).astype(float)
_e = np.arange(_n) + _r.integers(1, 15, _n)
_want = np.array([_l[:i][(_g[:i] == _g[i]) & (_e[:i] <= i)].mean() if np.any((_g[:i] == _g[i]) & (_e[:i] <= i)) else np.nan for i in range(_n)])
expect(np.allclose(np.asarray(past_average(_g, _l, _e), dtype=float), _want, equal_nan=True), "A longer random example does not agree. Use only rows of the same group with end[j] <= i.")`,
  solution: String.raw`import numpy as np

def past_average(group, label, end):
    out = np.full(len(label), np.nan)
    for i in range(len(label)):
        known = (group[:i] == group[i]) & (end[:i] <= i)
        if known.any():
            out[i] = label[:i][known].mean()
    return out

group = np.array([0, 0, 1, 0, 1, 0, 0])
label = np.array([1., 0., 1., 1., 0., 0., 1.])
end = np.array([1, 4, 3, 5, 6, 8, 9])
print(past_average(group, label, end))`,
};

export const cells = { labels, check, sensitivity, fit, past };
