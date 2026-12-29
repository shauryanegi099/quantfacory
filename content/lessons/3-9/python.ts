import type { Cell } from "@/lib/python/types";

const pond: Cell = {
  id: "3.9/pond",
  title: "Measure the memory of a pond",
  prints: ["Each day keeps 0.8", "Half-life", "Shocks"],
  code: String.raw`import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=6)

def pond(ponds, days, keep, spread=5.0, usual=100.0):
    """Water levels in cm. Each day keeps a share of yesterday's distance."""
    shock = spread * np.sqrt(1 - keep**2)
    x = np.empty((ponds, days))
    x[:, 0] = usual + spread * rng.standard_normal(ponds)
    for t in range(1, days):
        fresh = shock * rng.standard_normal(ponds)
        x[:, t] = usual + keep * (x[:, t - 1] - usual) + fresh
    return x

def memory(x, apart):
    """Correlation of a series with itself, some days apart."""
    return np.corrcoef(x[:-apart], x[apart:])[0, 1]

def fit_ar1(x):
    """Regress today on yesterday: share kept, usual level, size of shocks."""
    keep, start = np.polyfit(x[:-1], x[1:], 1)
    left = x[1:] - (start + keep * x[:-1])
    return keep, start / (1 - keep), left.std(ddof=2)

level = pond(1, 1_000, keep=0.9)[0]
keep, usual, shock = fit_ar1(level)
error = np.sqrt((1 - keep**2) / len(level))
print(f"Each day keeps {keep:.3f} ± {1.96 * error:.3f}")
print(f"Usual level {usual:.1f} cm. Shocks have a spread of {shock:.2f} cm")
print(f"Half-life {np.log(2) / -np.log(keep):.1f} days")

apart = np.arange(1, 26)
fig, (left, right) = plt.subplots(1, 2, figsize=(8, 3.4))
left.plot(level[:250], color="C1")
left.axhline(100, color="C0", ls="--")
left.set_xlabel("Day")
left.set_ylabel("Water level, cm")
right.bar(apart, [memory(level, a) for a in apart], color="C1", alpha=0.7,
          label="Measured")
right.plot(apart, 0.9**apart, color="C2", label="Exact, 0.9 to the power")
luck = 1.96 / np.sqrt(len(level))                # how far luck takes a bar
right.axhspan(-luck, luck, color="C4", alpha=0.2)
right.set_xlabel("Days apart")
right.set_ylabel("Correlation")
right.legend()
plt.tight_layout()
plt.show()`,
};

const check: Cell = {
  id: "3.9/check",
  title: "Three checks",
  prints: ["Check 1.", "exact 5.81", "Check 3."],
  code: String.raw`rng = np.random.default_rng(seed=21)
def effective_days(n, keep):
    """How many independent days n linked ones are worth, exactly."""
    factor = ((1 + keep) / (1 - keep)
              - 2 * keep * (1 - keep**n) / (n * (1 - keep) ** 2))
    return n / factor

# Check 1: the averages of many ponds, 100 days each
averages = pond(20_000, 100, keep=0.9).mean(axis=1)
exact = effective_days(100, 0.9)
print(f"Check 1. 100 days are worth {5**2 / averages.var():.2f} days, "
      f"exact {exact:.2f}")

# Check 2: start 10 cm too high and look 10 days ahead
high = np.full(20_000, 110.0)
for _ in range(10):
    fresh = 5 * np.sqrt(1 - 0.9**2) * rng.standard_normal(20_000)
    high = 100 + 0.9 * (high - 100) + fresh
print(f"Check 2. After 10 days {high.mean():.2f} ± {high.std():.2f} cm, "
      f"exact {100 + 10 * 0.9**10:.2f} ± {5 * np.sqrt(1 - 0.9**20):.2f}")

# Check 3: how often does the 95% range of the average hold 100 cm?
for name, n in [("100 days", 100), ("the days they are worth", exact)]:
    inside = np.abs(averages - 100) < 1.96 * 5 / np.sqrt(n)
    print(f"Check 3. Bar from {name}: right in {inside.mean():.0%} of ponds")`,
};

const sensitivity: Cell = {
  id: "3.9/sensitivity",
  title: "How well can the memory be measured?",
  prints: ["  50 days", " 100 days", "1000 days"],
  code: String.raw`rng = np.random.default_rng(seed=22)
def slopes(x):
    """The share kept, estimated for each row of x."""
    a = x[:, :-1] - x[:, :-1].mean(axis=1, keepdims=True)
    b = x[:, 1:] - x[:, 1:].mean(axis=1, keepdims=True)
    return (a * b).sum(axis=1) / (a * a).sum(axis=1)

lengths = [50, 100, 250, 1_000]
found = [slopes(pond(2_000, n, keep=0.9)) for n in lengths]
for n, keep in zip(lengths, found):
    middle = np.median(keep)
    print(f"{n:4} days: average estimate {keep.mean():.3f}, typical half-life "
          f"{np.log(2) / -np.log(middle):.1f} days")

fig, (left, right) = plt.subplots(1, 2, figsize=(8, 3.4))
share = np.linspace(0, 0.99, 200)
for n, color in [(1_000, "C0"), (100, "C1")]:
    left.plot(share, effective_days(n, share), color=color, label=f"{n:,} days")
left.set_yscale("log")
left.set_yticks([1, 10, 100, 1000], ["1", "10", "100", "1,000"])
left.set_xlabel("Share that each day keeps")
left.set_ylabel("Worth in independent days")
left.legend(loc="lower left")

low, high = np.quantile(found, [0.05, 0.95], axis=1)
right.fill_between(lengths, low, high, color="C1", alpha=0.2, label="9 in 10")
right.plot(lengths, np.mean(found, axis=1), "o-", color="C1", label="Average")
right.axhline(0.9, color="C2", label="Truth")
right.set_xscale("log")
right.set_xticks(lengths, [str(n) for n in lengths])
right.set_xlabel("Days in the record")
right.set_ylabel("Estimated share")
right.legend(loc="lower right")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "3.9/fit",
  title: "Returns forget, their size does not",
  prints: ["One day apart", "AR(1)", "ARMA(1,1)"],
  code: String.raw`import os
import pandas as pd

rng = np.random.default_rng(seed=23)
if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = 100 * np.diff(np.log(prices))
    print(f"Your file: {len(returns):,} returns, taken as one per trading day")
else:
    mood = pond(1, 2_500, keep=0.97, spread=0.6, usual=0.0)[0]
    returns = 0.03 + np.exp(mood) * rng.standard_normal(2_500)
    print("SYNTHETIC returns, 2,500 days with calm and wild spells")

size = np.abs(returns)
apart = np.arange(1, 41)
of_returns = np.array([memory(returns, a) for a in apart])
of_size = np.array([memory(size, a) for a in apart])
luck = 1.96 / np.sqrt(len(returns))
print(f"One day apart: returns {of_returns[0]:+.2f}, size {of_size[0]:+.2f}. "
      f"Luck gives up to ±{luck:.2f}")

# AR(1): the first bar fixes all the others
simple = of_size[0] ** apart

# ARMA(1,1): the first bar is free, then each is a fixed share of the last
def missed(share):
    shape = share ** (apart - 1.0)
    first = (shape @ of_size) / (shape @ shape)
    return np.sum((of_size - first * shape) ** 2), first

shares = np.linspace(0.5, 0.999, 500)
best = min(shares, key=lambda s: missed(s)[0])
first = missed(best)[1]
flexible = first * best ** (apart - 1.0)
print(f"AR(1) says {simple[9]:.3f} at 10 days, the data {of_size[9]:.3f}")
print(f"ARMA(1,1) starts at {first:.2f} and keeps {best:.3f} a day: "
      f"half-life {np.log(2) / -np.log(best):.0f} days")

fig, ax = plt.subplots()
ax.bar(apart, of_size, color="C1", alpha=0.6, label="Size of the returns")
ax.plot(apart, of_returns, ".", color="C3", label="Returns themselves")
ax.plot(apart, simple, "--", color="C4", label="AR(1)")
ax.plot(apart, flexible, color="C2", label="ARMA(1,1)")
ax.axhspan(-luck, luck, color="C4", alpha=0.15)
ax.set_xlabel("Days apart")
ax.set_ylabel("Correlation")
ax.legend()
plt.show()`,
};

const forecast: Cell = {
  id: "3.9/forecast",
  title: "Your turn: forecast",
  code: String.raw`import numpy as np

def forecast(today, usual, keep, shock, days):
    """Forecast a series in which each day keeps a share of its distance.

    today: the value now. usual: the level it comes back to.
    keep: share of the distance kept each day, from 0 up to and
    including 1. shock: standard deviation of each day's news.
    days: how many days ahead, 1 or more.
    Return two numbers: the best forecast, and the standard
    deviation of its error.
    """
    raise NotImplementedError


best, error = forecast(today=110, usual=100, keep=0.9, shock=2.18, days=10)
print(f"{best:.2f} ± {error:.2f} cm")`,
  check: String.raw`import numpy as np
def _slow(today, usual, keep, shock, days):
    x, v = float(today), 0.0
    for _ in range(days):
        x = usual + keep * (x - usual)
        v = keep**2 * v + shock**2
    return x, np.sqrt(v)
_out = forecast(110, 100, 0.9, 2.0, 10)
expect(_out is not None, "forecast gives nothing back. Does it end with a return line?")
expect(np.size(_out) == 2, "Return two numbers: the forecast and the size of its error.")
_m, _s = _out
_a, _b = _slow(110, 100, 0.9, 2.0, 10)
expect(not close(_m, 10 * 0.9**10, 1e-6), "You return the distance from the usual level. Add the usual level.")
expect(not close(_m, 110 * 0.9**10, 1e-6), "Only the distance from the usual level fades, not the level itself.")
expect(close(_m, _a, 1e-6), f"From 110, with 10 days ahead, the forecast should be {_a:.3f}. Yours is {_m:.3f}.")
expect(not close(_s, _b**2, 1e-6), "That is the variance. Take the root.")
expect(not close(_s, 2.0 / np.sqrt(1 - 0.81), 1e-6), "That is the error for a day very far ahead. After 10 days it is smaller.")
expect(not close(_s, 2.0 * np.sqrt(10), 1e-6), "You add the shocks in full. Older shocks have faded by the power of keep.")
expect(close(_s, _b, 1e-6), f"The error should be {_b:.3f}, and yours is {_s:.3f}. The shock of i days before the end counts keep**i.")
_m, _s = forecast(3.0, 0.0, 0.5, 1.0, 1)
expect(close(_m, 1.5, 1e-9) and close(_s, 1.0, 1e-9), "One day ahead the error is one shock.")
try:
    _m, _s = forecast(5.0, 0.0, 1.0, 0.5, 60)
except ZeroDivisionError:
    expect(False, "With keep = 1 your formula divides by zero. Then the variances simply add up: a random walk.")
expect(np.isfinite(_s), "With keep = 1 your formula divides by zero. Then the variances add up: a random walk.")
expect(close(_m, 5.0, 1e-9) and close(_s, 0.5 * np.sqrt(60), 1e-9), "With keep = 1 the forecast is today's value, and the error grows like the root of the days.")`,
  solution: String.raw`import numpy as np

def forecast(today, usual, keep, shock, days):
    """Forecast a series in which each day keeps a share of its distance.

    today: the value now. usual: the level it comes back to.
    keep: share of the distance kept each day, from 0 up to and
    including 1. shock: standard deviation of each day's news.
    days: how many days ahead, 1 or more.
    Return two numbers: the best forecast, and the standard
    deviation of its error.
    """
    best = usual + keep**days * (today - usual)
    fades = keep ** np.arange(days)          # the last shock counts in full
    return best, shock * np.sqrt(np.sum(fades**2))


best, error = forecast(today=110, usual=100, keep=0.9, shock=2.18, days=10)
print(f"{best:.2f} ± {error:.2f} cm")`,
};

export const cells = { pond, check, sensitivity, fit, forecast };
