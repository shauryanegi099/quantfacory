import type { Cell } from "@/lib/python/types";

const rows: Cell = {
  id: "20.4/rows",
  title: "Labels, and the rows that may train",
  prints: ["rows 15 to 23 and 36 to 44", "left for training: 30"],
  code: String.raw`import numpy as np

def make_labels(r, h):
    """Row i adds up the returns of the days i+1 to i+h."""
    total = np.concatenate([[0], np.cumsum(r)])
    return total[h + 1:] - total[1:-h]

def may_train(n, first, last, h, embargo=0):
    """Rows that share no day with the labels of the rows first ... last.
    The embargo takes out more rows, only after the test."""
    i = np.arange(n)
    before = i <= first - h
    after = i >= last + h + embargo
    return before | after

n, h, first, last = 60, 10, 24, 35
keep = may_train(n, first, last, h)
gone = np.where(~keep)[0]
purged = gone[(gone < first) | (gone > last)]
low, high = purged[purged < first], purged[purged > last]
print(f"test: rows {first} to {last}")
print(f"purged: rows {low[0]} to {low[-1]} and {high[0]} to {high[-1]}")
print(f"left for training: {keep.sum()} rows")
wider = may_train(n, first, last, h, embargo=5)
print(f"with an embargo of 5: {wider.sum()} rows")`,
};

const check: Cell = {
  id: "20.4/check",
  title: "Day by day, the library, and the formula",
  prints: ["the rule and the sets of days agree: True", "the library leaves the same rows: True", "if you do not say anything: 0", "shuffles by default: True", "formula 95.0%"],
  code: String.raw`import inspect
from sklearn.model_selection import TimeSeriesSplit, train_test_split

# 1. Write down the days of every label and look for shared ones
same = True
for h in (1, 2, 5, 20):
    days_of = [set(range(i + 1, i + h + 1)) for i in range(200)]
    for first, last in ((0, 39), (80, 119), (160, 199)):
        seen = set().union(*days_of[first:last + 1])
        by_hand = np.array([not (d & seen) for d in days_of])
        same &= np.array_equal(by_hand, may_train(200, first, last, h))
print("the rule and the sets of days agree:", same)

# 2. Walk-forward in the library: gap = h - 1 is the purge
h, same = 20, True
for train, test in TimeSeriesSplit(n_splits=4, gap=h - 1).split(np.zeros(500)):
    past = np.arange(500) < test[0]
    mine = may_train(500, test[0], test[-1], h) & past
    same &= np.array_equal(train, np.where(mine)[0])
print("the library leaves the same rows:", same)
gap = inspect.signature(TimeSeriesSplit).parameters["gap"].default
print("its gap if you do not say anything:", gap)

# 3. What the best-known helper does if you do not say anything
usual = inspect.signature(train_test_split).parameters["shuffle"].default
print("train_test_split shuffles by default:", usual)

# 4. Copy the two neighbouring labels of pure noise
rng = np.random.default_rng(seed=204)
scores = []
for _ in range(200):
    y = make_labels(rng.standard_normal(1_000 + h), h)
    miss = y[1:-1] - (y[:-2] + y[2:]) / 2
    scores.append(1 - np.sum(miss**2) / np.sum(y[1:-1]**2))
err = 1.96 * np.std(scores) / np.sqrt(len(scores))
print(f"copying two neighbours explains {np.mean(scores):.1%} ± {err:.1%},"
      f" formula {1 - 1 / h:.1%}")`,
};

const sensitivity: Cell = {
  id: "20.4/sensitivity",
  title: "A worthless model under four tests",
  prints: ["SYNTHETIC", "new history"],
  code: String.raw`import matplotlib.pyplot as plt

def slow(n, p, keeps, rng):
    """p columns that keep a share of yesterday's value. Variance 1."""
    x = rng.standard_normal((n, p))
    for t in range(1, n):
        x[t] = keeps * x[t - 1] + np.sqrt(1 - keeps**2) * x[t]
    return x

def distances(A, B):
    return np.sum(A**2, 1)[:, None] + np.sum(B**2, 1) - 2 * A @ B.T

def neighbours(D, y, train, test, k=5):
    """Forecast: average label of the k most similar training rows."""
    near = np.argpartition(D[np.ix_(test, train)], k, axis=1)[:, :k]
    return y[train][near].mean(axis=1)

def splits(n, h, how, blocks=5, embargo=25, seed=0):
    """Pairs of training rows and test rows."""
    part = np.arange(n) * blocks // n
    if how == "shuffled":
        part = np.random.default_rng(seed).permutation(part)
    for b in range(blocks):
        test = np.where(part == b)[0]
        keep = part != b
        if how in ("purged", "embargo"):
            wait = embargo if how == "embargo" else 0
            keep = may_train(n, test[0], test[-1], h, wait)
        yield np.where(keep)[0], test

def score(y, forecast, parts):
    miss = sum(np.sum((y[te] - forecast(tr, te))**2) for tr, te in parts)
    return 1 - miss / np.sum(y**2)

rng = np.random.default_rng(seed=24)
n, worlds = 800, 16
lengths, names = (1, 5, 20, 60), ("shuffled", "blocks", "purged")
table = np.zeros((worlds, len(lengths), 4))
for w in range(worlds):
    X, new = slow(n, 3, 0.98, rng), slow(n, 3, 0.98, rng)
    D, D_new = distances(X, X), distances(new, X)
    r, r_new = rng.standard_normal((2, n + 60))    # nothing to forecast
    for a, h in enumerate(lengths):
        y, y_new = make_labels(r[:n + h], h), make_labels(r_new[:n + h], h)
        for b, how in enumerate(names):
            table[w, a, b] = score(y, lambda tr, te: neighbours(D, y, tr, te),
                                   splits(n, h, how, seed=w))
        far = neighbours(D_new, y, np.arange(n), np.arange(n))
        table[w, a, 3] = 1 - np.sum((y_new - far)**2) / np.sum(y_new**2)

mean = 100 * table.mean(axis=0)
err = 196 * table.std(axis=0) / np.sqrt(worlds)
print("SYNTHETIC. Share explained in %, with 95% error. True skill: none")
print("days in a label" + "".join(f"{h:>11}" for h in lengths))
for b, how in enumerate(names + ("new history",)):
    print(f"{how:15}" + "".join(f"{mean[a, b]:6.0f} ± {err[a, b]:2.0f}"
                                for a in range(len(lengths))))
fig, ax = plt.subplots(figsize=(7, 3.8))
looks = (("shuffled", 0, "C1", "-"), ("purged blocks", 2, "C0", "-"),
         ("new history", 3, "C3", "--"))
for name, b, color, style in looks:
    ax.errorbar(range(4), mean[:, b], err[:, b], color=color, ls=style,
                marker="o", capsize=3, label=name)
ax.axhline(0, color="C4", lw=1)
ax.set_xticks(range(4), lengths)
ax.set_xlabel("Days in a label")
ax.set_ylabel("Share explained, in %")
ax.set_title("A model that knows nothing (SYNTHETIC)")
ax.legend()
plt.show()`,
};

const repairs: Cell = {
  id: "20.4/repairs",
  title: "What purging and an embargo each repair",
  prints: ["SYNTHETIC", "purging:", "embargo:"],
  code: String.raw`rng = np.random.default_rng(seed=2_004)
n, h, worlds = 800, 20, 72
print("SYNTHETIC. A worthless model, 40 test blocks of 20 rows, h = 20")
print("Change of the score in points, with 95% error")
for keeps in (0, 0.98):
    s = np.zeros((worlds, 3))
    for w in range(worlds):
        X = slow(n, 3, 0.98, rng)
        D, y = distances(X, X), make_labels(slow(n + h, 1, keeps, rng)[:, 0], h)
        for b, how in enumerate(("blocks", "purged", "embargo")):
            s[w, b] = 100 * score(y, lambda tr, te: neighbours(D, y, tr, te),
                                  splits(n, h, how, blocks=40))
    print(f"daily values keep {keeps:.0%}: blocks alone {s[:, 0].mean():.0f}%")
    for b, name in ((1, "purging:"), (2, "embargo:")):
        gap = s[:, b] - s[:, b - 1]
        print(f"   {name} {gap.mean():6.1f}"
              f" ± {1.96 * gap.std() / np.sqrt(worlds):.1f}")`,
};

const fit: Cell = {
  id: "20.4/fit",
  title: "Which model does each test choose?",
  prints: ["SYNTHETIC", "prefers the neighbours", "new history"],
  code: String.raw`rng = np.random.default_rng(seed=420)
n, h, worlds = 1_000, 20, 24
b = np.sqrt(0.005 / 0.995)    # the first column explains 0.5% of a day
tests = ("shuffled", "blocks", "purged", "embargo", "new history")
result = {name: [] for name in tests}

def world():
    X = slow(n + h, 6, 0.98, rng)
    r = rng.standard_normal(n + h)
    r[1:] += b * X[:-1, 0]
    return X[:n], make_labels(r, h)

for w in range(worlds):
    (X, y), (X_new, y_new) = world(), world()
    D, D_new = distances(X, X), distances(X_new, X)
    slope = lambda tr: X[tr, 0] @ y[tr] / np.sum(X[tr, 0]**2)
    line = lambda tr, te: slope(tr) * X[te, 0]
    near = lambda tr, te: neighbours(D, y, tr, te)
    for how in tests[:4]:
        parts = list(splits(n, h, how, seed=w))
        result[how].append([score(y, line, parts), score(y, near, parts)])
    every = np.arange(n)
    answers = slope(every) * X_new[:, 0], neighbours(D_new, y, every, every)
    result["new history"].append(
        [1 - np.sum((y_new - f)**2) / np.sum(y_new**2) for f in answers])

print("SYNTHETIC. Share explained in %, with 95% error")
print("test              one slope    neighbours   prefers the neighbours")
for name, values in result.items():
    v = 100 * np.array(values)
    m, e = v.mean(axis=0), 1.96 * v.std(axis=0) / np.sqrt(worlds)
    wins = np.sum(v[:, 1] > v[:, 0])
    print(f"{name:12} {m[0]:8.1f} ± {e[0]:3.1f} {m[1]:7.0f} ± {e[1]:2.0f}"
          f"   in {wins} of {worlds} worlds")`,
};

const purge: Cell = {
  id: "20.4/purge",
  title: "Your turn: labels of different lengths",
  code: String.raw`import numpy as np

def keep_rows(start, end, test, embargo=0):
    """start[i], end[i]: first and last day in label i.
    test: True for the test rows, one block without a gap.
    Return True for each row that may train, else False."""
    raise NotImplementedError

start = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
end = np.array([2, 7, 4, 5, 6, 8, 8, 9, 12, 11])
test = np.zeros(10, dtype=bool)
test[4:6] = True    # these two labels cover the days 5 to 8
print(keep_rows(start, end, test))`,
  check: String.raw`import numpy as np
_s = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
_e = np.array([2, 7, 4, 5, 6, 8, 8, 9, 12, 11])
_t = np.zeros(10, dtype=bool)
_t[4:6] = True
_k = keep_rows(_s, _e, _t)
expect(_k is not None, "The function returns nothing. Return one True or False per row.")
_k = np.asarray(_k)
expect(_k.shape == (10,), "Return one True or False for each row.")
_k = _k.astype(bool)
expect(not _k[4:6].any(), "The test rows themselves must not train.")
expect(not _k[1], "Row 1 starts before the test and ends inside it (days 2 to 7). Look at the end of each label, not only at its start.")
expect(not _k[3], "Row 3 ends on day 5, and day 5 is in the test. Sharing one day is enough.")
expect(not _k[7], "Row 7 starts on day 8, the last day of the test labels. Sharing one day is enough.")
expect(_k[0] and _k[2], "Rows 0 and 2 end before day 5. They share no day with the test, so they may train.")
expect(_k[8] and _k[9], "Rows 8 and 9 start after day 8. Without an embargo they may train.")
_s2 = np.array([1, 2, 3, 4, 5, 6])
_e2 = np.array([9, 2, 3, 4, 5, 6])
_t2 = np.array([False, False, False, True, False, False])
expect(not np.asarray(keep_rows(_s2, _e2, _t2)).astype(bool)[0], "A long label can start before the test and end after it. It contains the whole test and must go.")
_s3 = np.array([1, 3, 4, 5, 8, 10])
_e3 = np.array([2, 9, 4, 5, 8, 10])
_t3 = np.array([False, True, True, False, False, False])
expect(not np.asarray(keep_rows(_s3, _e3, _t3)).astype(bool)[4], "The last test label need not end last. Here the first one runs to day 9, so a label on day 8 must go.")
_k3 = np.asarray(keep_rows(_s, _e, _t, embargo=1)).astype(bool)
expect(not _k3[8], "An embargo of 1 day takes out labels that start on day 9.")
expect(_k3[9], "An embargo of 1 day reaches to day 9. Row 9 starts on day 10 and may train.")
expect(_k3[0] and _k3[2], "The embargo acts only after the test. Rows 0 and 2 lie before it.")
_n, _h = 80, 7
_i = np.arange(_n)
_t4 = (_i >= 30) & (_i <= 44)
for _g in (0, 6):
    _want = (_i <= 30 - _h) | (_i >= 44 + _h + _g)
    _got = np.asarray(keep_rows(_i + 1, _i + _h, _t4, embargo=_g)).astype(bool)
    expect(np.array_equal(_got, _want), "For labels of equal length the result must be the rule of the lesson.")`,
  solution: String.raw`import numpy as np

def keep_rows(start, end, test, embargo=0):
    first_day = start[test].min()
    last_day = end[test].max()
    before = end < first_day
    after = start > last_day + embargo
    return before | after

start = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
end = np.array([2, 7, 4, 5, 6, 8, 8, 9, 12, 11])
test = np.zeros(10, dtype=bool)
test[4:6] = True
print(keep_rows(start, end, test))`,
};

export const cells = { rows, check, sensitivity, repairs, fit, purge };
