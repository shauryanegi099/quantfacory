import type { Cell } from "@/lib/python/types";

const line: Cell = {
  id: "3.5/line",
  title: "The best line through five days",
  prints: ["Line: 88.0 -4.00 per degree", "Error of the slope 0.37", "-5.16 to -2.84", "[88. -4.]", "64.0"],
  code: String.raw`import numpy as np
from scipy.stats import t

temp = np.array([-2, 1, 4, 7, 10.0])          # °C
gas = np.array([97, 81, 76, 57, 49.0])        # kWh a day

def fit_line(x, y):
    """Least-squares line: start, slope, noise and error of the slope."""
    dx = x - x.mean()
    Sxx = np.sum(dx**2)
    b = np.sum(dx * y) / Sxx
    a = y.mean() - b * x.mean()
    rest = y - (a + b * x)
    s = np.sqrt(np.sum(rest**2) / (len(x) - 2))
    return a, b, s, s / np.sqrt(Sxx)

a, b, s, se = fit_line(temp, gas)
limit = t.ppf(0.975, df=len(temp) - 2)        # 3.18 for five days
print(f"Line: {a:.1f} {b:+.2f} per degree, noise {s:.2f} kWh")
print(f"Error of the slope {se:.2f}, 95% range "
      f"{b - limit * se:.2f} to {b + limit * se:.2f}")

# The same with matrices. This works for any number of columns.
X = np.column_stack([np.ones(5), temp])
beta = np.linalg.solve(X.T @ X, X.T @ gas)
print("From the normal equations:", beta.round(2))
print(f"At 6 °C the line says {a + b * 6:.1f} kWh, at 25 °C {a + b * 25:.1f}")`,
};

const check: Cell = {
  id: "3.5/check",
  title: "Three checks of the line and of its error",
  prints: ["Check 1. Sums that must be zero", "Check 2.", "Check 3. Ranges that hold the truth: 9"],
  code: String.raw`# Check 1: what is left must not lean on anything in the model
rest = gas - (a + b * temp)
print(f"Check 1. Sums that must be zero: {abs(rest.sum()):.0e} "
      f"and {abs((rest * temp).sum()):.0e}")

# Check 2: a house whose true line we know, observed in 20,000 weeks
rng = np.random.default_rng(seed=5)
runs, noise = 20_000, 3.5
weeks = 88 - 4 * temp + noise * rng.standard_normal((runs, 5))
dx = temp - temp.mean()
Sxx = np.sum(dx**2)
slopes = weeks @ dx / Sxx
formula = noise / np.sqrt(Sxx)
off = (slopes.mean() + 4) / (slopes.std(ddof=1) / np.sqrt(runs))
print(f"Check 2. Average slope {slopes.mean():.3f}, "
      f"{off:+.1f} standard errors from -4")
print(f"         Spread {slopes.std(ddof=1):.3f}, formula {formula:.3f}")
ends = (weeks[:, 4] - weeks[:, 0]) / 12      # line through the two end days
print(f"         Line through the first and last day: {ends.std(ddof=1):.3f}")

# Check 3: do the ranges keep their promise with only five days?
left = weeks - weeks.mean(axis=1, keepdims=True) - slopes[:, None] * dx
errors = np.sqrt(np.sum(left**2, axis=1) / 3 / Sxx)
for name, width in [("with 3.18", limit), ("with 1.96", 1.96)]:
    holds = np.mean(np.abs(slopes + 4) <= width * errors)
    print(f"Check 3. Ranges that hold the truth: {holds:.1%} {name}")`,
};

const sensitivity: Cell = {
  id: "3.5/sensitivity",
  title: "Break one assumption at a time",
  prints: ["all assumptions hold", "wind left out"],
  code: String.raw`import pandas as pd

rng = np.random.default_rng(seed=3)
runs, n = 5_000, 60
x = np.linspace(-5, 13, n)                   # 60 days, colder to warmer
dx = x - x.mean()
z = rng.standard_normal((runs, n))

linked = z.copy()                            # each day repeats 70% of
for i in range(1, n):                        # the error of the day before
    linked[:, i] = 0.7 * linked[:, i - 1] + np.sqrt(1 - 0.49) * z[:, i]
wind = -0.5 * dx / dx.std() + np.sqrt(0.75) * rng.standard_normal((runs, n))

errors = {                                   # what the line does not know
    "all assumptions hold": 6 * z,
    "lopsided errors": 6 * (rng.exponential(size=(runs, n)) - 1),
    "larger errors at both ends": 6 * z * np.abs(dx) / dx.std(),
    "linked errors": 6 * linked,
    "true curve is bent": 6 * z + 0.15 * (dx**2 - np.mean(dx**2)),
    "wind left out": 6 * z + 4 * wind,
}
width = t.ppf(0.975, n - 2)
rows = {}
for name, e in errors.items():
    y = 72 - 4 * dx + e
    b_hat = y @ dx / np.sum(dx**2)
    left = y - y.mean(axis=1, keepdims=True) - b_hat[:, None] * dx
    claimed = np.sqrt(np.sum(left**2, axis=1) / (n - 2) / np.sum(dx**2))
    holds = np.mean(np.abs(b_hat + 4) <= width * claimed)
    rows[name] = [b_hat.mean(), b_hat.std(), claimed.mean(), 100 * holds]
names = ["average slope", "true error", "claimed error", "ranges hold, %"]
pd.DataFrame.from_dict(rows, orient="index", columns=names).round(2)`,
};

const fit: Cell = {
  id: "3.5/fit",
  title: "Did the new boiler save anything?",
  prints: ["SYNTHETIC", "boiler alone", "with temperature", "with cold below 15"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC house, 150 days from winter to summer. The boiler is replaced
# on day 60 and truly saves 6 kWh a day. Below 15 °C the house is heated.
maker = np.random.default_rng(seed=8)
day = np.arange(150)
outside = 1 + 18 * day / 149 + 3.5 * maker.standard_normal(150)
new_boiler = (day >= 60).astype(float)
cold = np.maximum(15 - outside, 0)
use = 34 + 4 * cold - 6 * new_boiler + 6 * maker.standard_normal(150)

def regress(columns, y):
    """Coefficients, their standard errors, and what is left over."""
    X = np.column_stack([np.ones(len(y))] + columns)
    beta = np.linalg.solve(X.T @ X, X.T @ y)
    rest = y - X @ beta
    s2 = np.sum(rest**2) / (len(y) - X.shape[1])
    return beta, np.sqrt(np.diag(s2 * np.linalg.inv(X.T @ X))), rest

print("SYNTHETIC data. The true effect of the boiler is -6 kWh a day")
models = {
    "boiler alone": [new_boiler],
    "with temperature": [new_boiler, outside],
    "with cold below 15": [new_boiler, cold],
}
left = {}
for name, columns in models.items():
    beta, errors, left[name] = regress(columns, use)
    r2 = 1 - np.var(left[name]) / np.var(use)
    print(f"{name:19} effect {beta[1]:6.1f} ± {1.98 * errors[1]:.1f}, "
          f"R² {r2:.2f}")

fig, axes = plt.subplots(1, 2, figsize=(8, 3.6), sharey=True)
for ax, name in zip(axes, ["with temperature", "with cold below 15"]):
    ax.plot(outside, left[name], "o", color="C1", markersize=4)
    ax.axhline(0, color="C4")
    ax.set_title(name)
    ax.set_xlabel("Outside temperature, °C")
axes[0].set_ylabel("Left over, kWh")
plt.show()`,
};

const score: Cell = {
  id: "3.5/score",
  title: "Your turn: score_on_new_days",
  code: String.raw`import numpy as np

def score_on_new_days(X, y, X_new, y_new):
    """Share of the variance that a regression explains on NEW days.

    Fit y on a constant and the columns of X, by least squares.
    Forecast the new days with those coefficients. Return
    1 - (squared errors of the forecasts) / (squared errors made by
    always forecasting the average of the OLD y).
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=6)
X, X_new = rng.standard_normal((30, 15)), rng.standard_normal((400, 15))
y, y_new = rng.standard_normal(30), rng.standard_normal(400)
print(score_on_new_days(X, y, X_new, y_new))    # junk explains junk?`,
  check: String.raw`import numpy as np
_r = np.random.default_rng(1)
_X, _Z = _r.standard_normal((40, 3)), _r.standard_normal((25, 3))
_y = 5 + _X @ np.array([1.0, -2.0, 0.5]) + _r.standard_normal(40)
_w = 5.6 + _Z @ np.array([1.0, -2.0, 0.5]) + _r.standard_normal(25)
def _fit(A, v): return np.linalg.lstsq(A, v, rcond=None)[0]
_one, _two = np.column_stack([np.ones(40), _X]), np.column_stack([np.ones(25), _Z])
_b = _fit(_one, _y)
_err = np.sum((_w - _two @ _b)**2)
_right = 1 - _err / np.sum((_w - _y.mean())**2)
_out = score_on_new_days(_X.copy(), _y.copy(), _Z.copy(), _w.copy())
expect(_out is not None, "score_on_new_days gives nothing back. Does it end with a return line?")
expect(np.size(_out) == 1, "Return one number.")
_out = float(np.squeeze(_out))
_noconst = 1 - np.sum((_w - _Z @ _fit(_X, _y))**2) / np.sum((_w - _y.mean())**2)
expect(not close(_out, _noconst, 1e-6), "The constant is missing. Put a column of ones in front of X and of X_new.")
expect(not close(_out, 1 - _err / np.sum((_w - _w.mean())**2), 1e-6), "You compared with the average of the new days. Nobody knew that average in advance. Use the average of the old y.")
expect(not close(_out, 1 - np.sum((_y - _one @ _b)**2) / np.sum((_y - _y.mean())**2), 1e-6), "That is the share on the old days, which the regression has already seen.")
expect(not close(_out, 1 - np.sum((_w - _two @ _fit(_two, _w))**2) / np.sum((_w - _y.mean())**2), 1e-6), "You fitted again on the new days. Keep the coefficients of the old ones.")
expect(not close(_out, _err / np.sum((_w - _y.mean())**2), 1e-6), "That is the share that is left. Subtract it from 1.")
expect(close(_out, _right, 1e-6), f"For the test data the answer is {_right:.4f}. Yours is {_out:.4f}.")`,
  solution: String.raw`import numpy as np

def score_on_new_days(X, y, X_new, y_new):
    """Share of the variance that a regression explains on NEW days.

    Fit y on a constant and the columns of X, by least squares.
    Forecast the new days with those coefficients. Return
    1 - (squared errors of the forecasts) / (squared errors made by
    always forecasting the average of the OLD y).
    """
    old = np.column_stack([np.ones(len(y)), X])
    new = np.column_stack([np.ones(len(y_new)), X_new])
    beta = np.linalg.solve(old.T @ old, old.T @ y)
    errors = np.sum((y_new - new @ beta)**2)
    from_average = np.sum((y_new - y.mean())**2)
    return 1 - errors / from_average


rng = np.random.default_rng(seed=6)
X, X_new = rng.standard_normal((30, 15)), rng.standard_normal((400, 15))
y, y_new = rng.standard_normal(30), rng.standard_normal(400)
print(score_on_new_days(X, y, X_new, y_new))    # junk explains junk?`,
};

export const cells = { line, check, sensitivity, fit, score };
