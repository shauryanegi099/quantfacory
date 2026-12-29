import type { Cell } from "@/lib/python/types";

const white: Cell = {
  id: "3.6/white",
  title: "Beta, with two kinds of error",
  prints: ["Beta   1.24", "White 0.098", "Explained by the market: 39%"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=56)
days = 500
market = rng.standard_normal(days)                 # % a day
own = 1.5 * rng.standard_normal(days)
own *= np.sqrt(0.4 + 0.6 * market**2)              # wilder on wild days
share = 1.2 * market + own

def regress(columns, y):
    """Coefficients, ordinary errors, White errors, and what is left."""
    X = np.column_stack([np.ones(len(y))] + columns)
    inv = np.linalg.inv(X.T @ X)
    beta = inv @ X.T @ y
    rest = y - X @ beta
    s2 = np.sum(rest**2) / (len(y) - X.shape[1])
    ordinary = np.sqrt(np.diag(s2 * inv))
    U = X * rest[:, None]                          # one row for each day
    robust = np.sqrt(np.diag(inv @ (U.T @ U) @ inv))
    return beta, ordinary, robust, rest

beta, ordinary, robust, rest = regress([market], share)
for name, k in [("Alpha", 0), ("Beta ", 1)]:
    print(f"{name} {beta[k]:5.2f}   ordinary error {ordinary[k]:.3f}, "
          f"White {robust[k]:.3f}")
print(f"Explained by the market: {1 - rest.var() / share.var():.0%}")`,
};

const check: Cell = {
  id: "3.6/check",
  title: "What does each error bar survive?",
  prints: ["Check 1. By hand", "Check 2. True spread", "even and unlinked"],
  code: String.raw`import pandas as pd

# Check 1: White's error for one input, written out day by day
dx = market - market.mean()
w = dx / np.sum(dx**2)
by_hand = np.sqrt(np.sum((w * rest)**2))
print(f"Check 1. By hand {by_hand:.6f}, matrices {robust[1]:.6f}")

rng = np.random.default_rng(seed=21)
def errors(kind, runs, n, x, keep=0.8):
    """Made-up errors, one row for each repeated study."""
    e = rng.standard_normal((runs, n))
    if kind == "uneven":
        e *= np.sqrt(0.4 + 0.6 * x**2)
    if kind == "linked":                           # 80% of the day before
        for i in range(1, n):
            e[:, i] = keep * e[:, i - 1] + np.sqrt(1 - keep**2) * e[:, i]
    return e

def study(kind, x, runs=4_000):
    """True spread of the slope, and how often each 95% range holds it."""
    n = len(x)
    e = errors(kind, runs, n, x)
    dx = x - x.mean()
    w = dx / np.sum(dx**2)
    miss = e @ w                                   # slope minus truth
    left = e - e.mean(axis=1, keepdims=True) - miss[:, None] * dx
    plain = np.sqrt(np.sum(left**2, axis=1) / (n - 2) / np.sum(dx**2))
    robust = np.sqrt((left**2) @ w**2)
    holds = [100 * np.mean(np.abs(miss) <= 1.96 * s) for s in (plain, robust)]
    return miss.std(), plain.mean(), robust.mean(), *holds

wild = rng.standard_normal(500)
spread, plain, robust_mean, *_ = study("uneven", wild)
print(f"Check 2. True spread {spread:.4f}, White {robust_mean:.4f}, "
      f"ordinary {plain:.4f}")

switch = (np.arange(500) >= 250).astype(float)     # 0 before, 1 after
rows = {
    "even and unlinked, market": study("even", wild),
    "uneven, market": study("uneven", wild),
    "linked, market": study("linked", wild),
    "linked, before/after switch": study("linked", switch),
}
names = ["true error", "ordinary", "White", "ordinary holds, %", "White holds, %"]
pd.DataFrame.from_dict(rows, orient="index", columns=names).round(3)`,
};

const sensitivity: Cell = {
  id: "3.6/sensitivity",
  title: "Do more days repair the error bar?",
  prints: ["Days linked by 0.8", "60 days", "1000 days"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.stats import norm

rng = np.random.default_rng(seed=22)
links = np.array([0, 0.2, 0.4, 0.6, 0.8, 0.9])
fig, ax = plt.subplots()
print("Days linked by 0.8: ordinary 95% ranges that hold the truth")
for n, color, mark in [(60, "C4", "s"), (250, "C1", "o"), (1000, "C0", "^")]:
    holds = []
    for keep in links:
        y = errors("linked", 2_000, n, None, keep)     # the truth is 0
        se = y.std(axis=1, ddof=1) / np.sqrt(n)
        holds.append(100 * np.mean(np.abs(y.mean(axis=1)) <= 1.96 * se))
    print(f"  {n:4} days: {holds[4]:.0f}%")
    ax.plot(links, holds, mark, color=color, label=f"{n} days")

phi = np.linspace(0, 0.95, 200)
too_short = np.sqrt((1 + phi) / (1 - phi))         # for many days
ax.plot(phi, 100 * (2 * norm.cdf(1.96 / too_short) - 1), color="C2",
        label="Formula, many days")
ax.axhline(95, color="C3", linestyle="--", linewidth=1)
ax.set_ylim(0, 100)
ax.set_xlabel("Share kept from the day before")
ax.set_ylabel("Ranges that hold the truth, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "3.6/fit",
  title: "A fund with an alpha that disappears",
  prints: ["SYNTHETIC", "market only", "market and small", "Next day's residual"],
  code: String.raw`# SYNTHETIC fund, 2,500 days. Its manager holds small companies. The truth:
# alpha 0, market beta 0.9, small-company beta 0.8, own noise in clusters.
maker = np.random.default_rng(seed=11)
T = 2_500
stocks = 0.03 + 1.0 * maker.standard_normal(T)
small = 0.04 + 0.6 * maker.standard_normal(T)
mood = np.zeros(T)                                 # calm and wild spells
for i in range(1, T):
    mood[i] = 0.97 * mood[i - 1] + 0.12 * maker.standard_normal()
fund = 0.9 * stocks + 0.8 * small
fund = fund + 0.35 * np.exp(mood - 0.12) * maker.standard_normal(T)

print("SYNTHETIC data. The true alpha is 0")
fig, ax = plt.subplots()
for name, columns, color in [("market only", [stocks], "C1"),
                             ("market and small", [stocks, small], "C0")]:
    b, _, se, left = regress(columns, fund)
    r2 = 1 - left.var() / fund.var()
    print(f"{name:17} alpha {250 * b[0]:5.1f}% ± {250 * 1.96 * se[0]:.1f} "
          f"a year, betas {b[1:].round(2)}, R² {r2:.2f}")
    ax.plot(np.cumsum(b[0] + left), color=color, label=name)

today, before = left[1:], left[:-1]
print(f"Next day's residual: correlation {np.corrcoef(today, before)[0, 1]:.2f}, "
      f"of the sizes {np.corrcoef(abs(today), abs(before))[0, 1]:.2f}")
ax.axhline(0, color="C3", linewidth=1)
ax.set_xlabel("Day")
ax.set_ylabel("Return not explained, added up, %")
ax.legend()
plt.show()`,
};

const own: Cell = {
  id: "3.6/own",
  title: "Your turn: white_error",
  code: String.raw`import numpy as np

def white_error(x, y):
    """Slope of y on x (with a constant), and White's error of it.

    The slope is a weighted sum of the y, with weights
    w = (x - average) / (sum of the squared deviations of x).
    White: square w times residual for each day, add up, take the root.
    Return two numbers: the slope and its error.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=2)
x = rng.standard_normal(300)
y = 0.5 * x + np.abs(x) * rng.standard_normal(300)
print(white_error(x, y))`,
  check: String.raw`import numpy as np
_r = np.random.default_rng(8)
_x = 3 + _r.standard_normal(80)
_y = 1 + 0.7 * _x + (_x - 3) * _r.standard_normal(80)
_d = _x - _x.mean()
_w = _d / np.sum(_d**2)
_b = np.sum(_w * _y)
_left = _y - _y.mean() - _b * _d
_se = np.sqrt(np.sum((_w * _left)**2))
_out = white_error(_x.copy(), _y.copy())
expect(_out is not None, "white_error gives nothing back. Does it end with a return line?")
expect(np.size(_out) == 2, "Return two numbers: the slope and its error.")
_slope, _error = [float(v) for v in np.ravel(_out)]
expect(not close(_slope, np.sum(_x * _y) / np.sum(_x**2), 1e-6), "The constant is missing. Take the average away from x first.")
expect(close(_slope, _b, 1e-6), f"The slope of the test data is {_b:.4f}. Yours is {_slope:.4f}.")
expect(not close(_error, _se**2, 1e-6), "That is the variance. The error is its square root.")
expect(not close(_error, np.sqrt(np.sum(_left**2) / 78 / np.sum(_d**2)), 1e-6), "That is the ordinary error. Do not average the squared residuals first: each day keeps its own.")
expect(not close(_error, np.sqrt(np.sum((_w * _y)**2)), 1e-6), "You used y itself. Use the residuals, y minus the fitted line.")
expect(not close(_error, np.sqrt(np.sum((_w * (_y - _y.mean()))**2)), 1e-6), "You only took away the average of y. The residual is y minus the whole fitted line.")
expect(close(_error, _se, 1e-6) or close(_error, _se * np.sqrt(80 / 78), 1e-6), f"The error for the test data is {_se:.5f}. Yours is {_error:.5f}.")`,
  solution: String.raw`import numpy as np

def white_error(x, y):
    """Slope of y on x (with a constant), and White's error of it.

    The slope is a weighted sum of the y, with weights
    w = (x - average) / (sum of the squared deviations of x).
    White: square w times residual for each day, add up, take the root.
    Return two numbers: the slope and its error.
    """
    dx = x - x.mean()
    w = dx / np.sum(dx**2)
    slope = np.sum(w * y)
    rest = y - y.mean() - slope * dx
    return slope, np.sqrt(np.sum((w * rest)**2))


rng = np.random.default_rng(seed=2)
x = rng.standard_normal(300)
y = 0.5 * x + np.abs(x) * rng.standard_normal(300)
print(white_error(x, y))`,
};

export const cells = { white, check, sensitivity, fit, own };
