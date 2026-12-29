import type { Cell } from "@/lib/python/types";

const tree: Cell = {
  id: "20.3/tree",
  title: "A tree that you can read",
  prints: ["temperature <= 20?  (brings 20,000)", "weekend <= 0?  (brings 14,400)"],
  code: String.raw`import numpy as np

def best_question(X, r, smallest=1):
    """The column and the cut that lower the squared misses most.
    The columns hold whole numbers. Low side: X[:, column] <= cut."""
    (n, p), levels = X.shape, X.max() + 1
    place = (X + levels * np.arange(p)).ravel()
    count = np.bincount(place, minlength=p * levels)
    total = np.bincount(place, np.repeat(r, p), minlength=p * levels)
    low_n = count.reshape(p, levels).cumsum(axis=1)       # days up to a cut
    low_sum = total.reshape(p, levels).cumsum(axis=1)
    high_n = n - low_n
    allowed = (low_n >= smallest) & (high_n >= smallest)
    gap = (low_sum / np.maximum(low_n, 1)
           - (r.sum() - low_sum) / np.maximum(high_n, 1))
    brings = np.where(allowed, low_n * high_n / n * gap**2, 0)
    column, cut = np.unravel_index(brings.argmax(), brings.shape)
    return brings[column, cut], column, cut

def grow(X, r, depth, smallest=1):
    """A tree: an average, or (column, cut, low tree, high tree, brings)."""
    if depth == 0 or len(r) < 2 * smallest:
        return r.mean()
    brings, j, cut = best_question(X, r, smallest)
    if brings < 1e-9:
        return r.mean()
    low = X[:, j] <= cut
    return (j, cut, grow(X[low], r[low], depth - 1, smallest),
            grow(X[~low], r[~low], depth - 1, smallest), brings)

def ask(tree, X):
    """The forecast of a tree for each row of X."""
    if not isinstance(tree, tuple):
        return np.full(len(X), tree)
    j, cut, low_tree, high_tree, _ = tree
    low, out = X[:, j] <= cut, np.empty(len(X))
    out[low], out[~low] = ask(low_tree, X[low]), ask(high_tree, X[~low])
    return out

def show(tree, names, answer="", space=""):
    if not isinstance(tree, tuple):
        print(f"{space}{answer}forecast {tree:.0f}")
        return
    j, cut, low_tree, high_tree, brings = tree
    print(f"{space}{answer}{names[j]} <= {cut}?  (brings {brings:,.0f})")
    show(low_tree, names, "yes: ", space + "    ")
    show(high_tree, names, "no:  ", space + "    ")

temperature = [14, 16, 18, 20, 24, 26, 28, 30]
weekend = [1, 0, 0, 1, 1, 0, 1, 0]
cars = np.array([20, 20, 20, 20, 180, 60, 180, 60.0])
days_8 = np.column_stack([temperature, weekend])
show(grow(days_8, cars, depth=2), ["temperature", "weekend"])`,
};

const check: Cell = {
  id: "20.3/check",
  title: "Against the library, and against the formulas",
  prints: ["one tree: largest difference", "boosting: largest difference", "left out", "a crowd of"],
  code: String.raw`from sklearn.ensemble import GradientBoostingRegressor
from sklearn.tree import DecisionTreeRegressor

def car_park(days, rng):
    """SYNTHETIC. 20 cars, or 60 and 180 above 22 degrees. Noise 30."""
    X = np.column_stack([rng.integers(13, 32, days), rng.integers(0, 2, days)])
    warm, free = X[:, 0] > 22, X[:, 1] == 1
    mean = np.where(warm, np.where(free, 180, 60), 20)
    return X, mean + 30 * rng.standard_normal(days), mean

# 1. One tree, by hand and by the library, on the days of the fit
rng = np.random.default_rng(seed=231)
X, y, _ = car_park(300, rng)
library = DecisionTreeRegressor(max_depth=3, random_state=0).fit(X, y)
gap = np.abs(library.predict(X) - ask(grow(X, y, 3), X)).max()
print(f"one tree: largest difference from the library {gap:.0e}")

# 2. Boosting: 50 small trees, each on what is left
library = GradientBoostingRegressor(n_estimators=50, learning_rate=0.1,
                                    max_depth=2, random_state=0).fit(X, y)
F = np.full(len(y), y.mean())
for _ in range(50):
    F += 0.1 * ask(grow(X, y - F, 2), X)
gap = np.abs(library.predict(X) - F).max()
print(f"boosting: largest difference from the library {gap:.0e}")

# 3. How many rows does a bootstrap sample leave out?
draws = rng.integers(0, 250, (4_000, 250))
out = np.mean([1 - len(np.unique(d)) / 250 for d in draws])
print(f"left out: {out:.2%} of the rows, formula {(1 - 1/250)**250:.2%}")

# 4. Full trees on one column copy the nearest day that they have seen
spots, noise = np.arange(41)[:, None], rng.standard_normal(41)
seen = np.unique(rng.integers(0, 41, 41))
one = ask(grow(spots[seen], noise[seen], 99), spots[seen])
print(f"full tree against its own days: {np.abs(one - noise[seen]).max():.0e}")
worlds, trees, here = 3_000, 100, 20.1
nearest = np.argsort(np.abs(np.arange(41) - here))     # days by distance
noise = rng.standard_normal((worlds, 41))[:, nearest]
in_sample = 1 - (1 - 1/41)**41                   # chance to be drawn
drawn = rng.random((worlds, trees, 41)) < in_sample
copied = np.take_along_axis(noise, drawn.argmax(axis=2), axis=1)
rho = (1 - np.exp(-1)) / (1 + np.exp(-1))
for B in (1, 10, 100):
    crowd = copied[:, :B].mean(axis=1)
    error = 1.96 * crowd.var() * np.sqrt(2 / worlds)
    print(f"a crowd of {B:3}: variance {crowd.var():.3f} ± {error:.3f}, "
          f"formula {rho + (1 - rho) / B:.3f}")`,
};

const sensitivity: Cell = {
  id: "20.3/sensitivity",
  title: "Rounds and learning rate",
  prints: ["learning rate", "best round"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=232)
worlds, rounds = 12, 80
rates = (1.0, 0.3, 0.1, 0.03)
excess = np.zeros((len(rates), worlds, rounds))
for w in range(worlds):
    X, y, _ = car_park(150, rng)
    X_new, _, truth = car_park(1_000, rng)
    for k, rate in enumerate(rates):
        F, F_new = np.full(150, y.mean()), np.full(1_000, y.mean())
        for m in range(rounds):
            small = grow(X, y - F, 2, smallest=5)
            F += rate * ask(small, X)
            F_new += rate * ask(small, X_new)
            excess[k, w, m] = np.mean((F_new - truth)**2)
miss = np.sqrt(excess.mean(axis=1))

print("SYNTHETIC car park, 150 days. Distance from the truth, in cars")
print("learning rate   after 5   20   80 rounds   best round")
for k, rate in enumerate(rates):
    print(f"{rate:10}{miss[k, 4]:13.1f}{miss[k, 19]:6.1f}{miss[k, 79]:6.1f}"
          f"{miss[k].argmin() + 1:15}  ({miss[k].min():.1f})")

fig, ax = plt.subplots()
for k, (rate, style) in enumerate(zip(rates, (":", "-.", "-", "--"))):
    ax.plot(np.arange(1, rounds + 1), miss[k], style, color="C1",
            label=f"rate {rate}")
ax.set_xlabel("Rounds of boosting")
ax.set_ylabel("Distance from the truth, cars")
ax.set_ylim(0, 40)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "20.3/fit",
  title: "A signal that works only on calm days",
  prints: ["SYNTHETIC", "2,520 rows", "25,200 rows", "momentum on calm days, one slope"],
  code: String.raw`# SYNTHETIC. Ten signals in 16 levels. Momentum (column 0) works only if
# volatility (column 1) is in its lower half. Share explained: 0.5%.
levels = 16
size = (np.arange(levels) - 7.5) / np.sqrt((levels**2 - 1) / 12)
strength = np.sqrt(2 * 0.005 / 0.995)

def returns(rows, rng):
    X = rng.integers(0, levels, (rows, 10))
    signal = strength * size[X[:, 0]] * (X[:, 1] < 8)
    return X, signal, signal + rng.standard_normal(rows)

def one_run(rows, rng):
    X, _, y = returns(rows, rng)
    X_new, truth, _ = returns(4_000, rng)
    out, leaf = {}, rows // 40
    A = size[X]                                      # least squares, ten slopes
    out["regression, 10 slopes"] = size[X_new] @ np.linalg.solve(
        A.T @ A, A.T @ y)
    calm = size[X[:, 0]] * (X[:, 1] < 8)             # the idea, by hand
    calm_new = size[X_new[:, 0]] * (X_new[:, 1] < 8)
    slope = (calm @ y) / (calm @ calm)
    out["momentum on calm days, one slope"] = slope * calm_new
    out["one tree, depth 3"] = ask(grow(X, y, 3, leaf), X_new)
    crowd = np.zeros(4_000)
    for _ in range(40):                              # a crowd of trees
        i = rng.integers(0, rows, rows // 4)
        crowd += ask(grow(X[i], y[i], 3, leaf // 4), X_new) / 40
    out["40 trees, each on a quarter"] = crowd
    F, F_new = np.full(rows, y.mean()), np.full(4_000, y.mean())
    for _ in range(15):                              # boosting
        small = grow(X, y - F, 2, leaf)
        F += 0.1 * ask(small, X)
        F_new += 0.1 * ask(small, X_new)
    out["boosting, 15 rounds"] = F_new
    zero = 1 + np.mean(truth**2)
    return {k: 100 * (1 - (1 + np.mean((v - truth)**2)) / zero)
            for k, v in out.items()}

print("SYNTHETIC. Score on new days in %, with 95% error")
for rows, worlds in ((2_520, 24), (25_200, 5)):
    rng = np.random.default_rng(seed=233)
    runs = [one_run(rows, rng) for _ in range(worlds)]
    print(f"\n{rows:,} rows, {worlds} worlds")
    for name in runs[0]:
        v = np.array([r[name] for r in runs])
        error = 1.96 * v.std(ddof=1) / np.sqrt(worlds)
        print(f"  {name:33}{v.mean():6.2f} ± {error:.2f}")`,
};

const boost: Cell = {
  id: "20.3/boost",
  title: "Your turn: boost",
  code: String.raw`import numpy as np

def stump(x, r):
    """The best single question about x:
    (cut, low average, high average)."""
    best = (0.0, x.max(), r.mean(), r.mean())
    for cut in np.unique(x)[:-1]:
        low, high = r[x <= cut], r[x > cut]
        brings = (len(low) * len(high) / len(r)
                  * (low.mean() - high.mean())**2)
        if brings > best[0] + 1e-12:
            best = (brings, cut, low.mean(), high.mean())
    return best[1:]

def boost(x, y, rounds, rate):
    """Forecasts for the days x after so many rounds.

    Start with the average of y. In each round fit a stump to
    what is left, and add the share "rate" of its answer to
    the forecast.
    """
    raise NotImplementedError


x = np.array([14, 16, 18, 20, 24, 26, 28, 30])
y = np.array([20, 20, 20, 20, 60, 60, 180, 180.0])
print(boost(x, y, rounds=2, rate=0.5).round(1))`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(6)
_x = _g.integers(0, 12, 80)
_y = 10 + 3 * (_x > 4) + 2 * (_x > 8) + _g.standard_normal(80)
def _run(x, y, rounds, rate, start=None, to_y=False):
    F = np.full(len(y), y.mean() if start is None else start)
    for _ in range(rounds):
        c, a, b = stump(x, y if to_y else y - F)
        F = F + rate * np.where(x <= c, a, b)
    return F
_yy = _y.copy()
_out = boost(_x.copy(), _yy, 12, 0.3)
expect(_out is not None, "boost gives nothing back. Does it end with a return line?")
_out = np.asarray(_out, dtype=float)
expect(_out.shape == (80,), f"Give back one forecast per day, so 80 numbers here. Yours has the shape {_out.shape}.")
expect(np.array_equal(_yy, _y), "Your function changes y itself. Work on a new array.")
_right = _run(_x, _y, 12, 0.3)
expect(not np.allclose(_out, _run(_x, _y, 12, 0.3, to_y=True)), "Each stump is fitted to y again. Fit it to what is left: y minus the forecast so far.")
expect(not np.allclose(_out, _run(_x, _y, 12, 1.0)), "Your steps ignore the learning rate. Add only the share rate of each answer.")
expect(not np.allclose(_out, _run(_x, _y, 12, 0.3, start=0.0)), "Start with the average of y and not with zero.")
expect(np.allclose(boost(_x, _y, 0, 0.3), _y.mean()), "With 0 rounds the forecast is the average of y on every day.")
expect(np.allclose(_out, _right), f"Not yet. The first forecast should be {_right[0]:.4f}, yours is {_out[0]:.4f}.")`,
  solution: String.raw`import numpy as np

def stump(x, r):
    """The best single question about x:
    (cut, low average, high average)."""
    best = (0.0, x.max(), r.mean(), r.mean())
    for cut in np.unique(x)[:-1]:
        low, high = r[x <= cut], r[x > cut]
        brings = (len(low) * len(high) / len(r)
                  * (low.mean() - high.mean())**2)
        if brings > best[0] + 1e-12:
            best = (brings, cut, low.mean(), high.mean())
    return best[1:]

def boost(x, y, rounds, rate):
    """Forecasts for the days x after so many rounds.

    Start with the average of y. In each round fit a stump to
    what is left, and add the share "rate" of its answer to
    the forecast.
    """
    forecast = np.full(len(y), y.mean())
    for _ in range(rounds):
        cut, low, high = stump(x, y - forecast)        # what is left
        forecast = forecast + rate * np.where(x <= cut, low, high)
    return forecast


x = np.array([14, 16, 18, 20, 24, 26, 28, 30])
y = np.array([20, 20, 20, 20, 60, 60, 180, 180.0])
print(boost(x, y, rounds=2, rate=0.5).round(1))`,
};

export const cells = { tree, check, sensitivity, fit, boost };
