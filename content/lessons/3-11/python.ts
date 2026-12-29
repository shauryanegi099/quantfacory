import type { Cell } from "@/lib/python/types";

const recursion: Cell = {
  id: "3.11/recursion",
  title: "After a fall of 4%",
  prints: ["1.483% a day", "Half-life: 34.3 days", "17.7%"],
  code: String.raw`import numpy as np

def expected_variances(r, omega, alpha, beta):
    """Variance expected before each day, and before the day after the last.
    Entry t uses the returns up to day t - 1 only."""
    v = np.empty(len(r) + 1)
    v[0] = omega / (1 - alpha - beta)          # start at the long-run level
    for t in range(len(r)):
        v[t + 1] = omega + alpha * r[t]**2 + beta * v[t]
    return v

def average_ahead(v_next, days, omega, alpha, beta):
    """Average expected variance over the next days."""
    long_run, keep = omega / (1 - alpha - beta), alpha + beta
    jump = keep ** np.arange(days) * (v_next - long_run)
    return np.mean(long_run + jump)

omega, alpha, beta = 0.02, 0.08, 0.90          # for returns in percent a day
long_run = omega / (1 - alpha - beta)
v_next = expected_variances(np.array([-4.0]), omega, alpha, beta)[-1]
print(f"Long-run spread: {np.sqrt(long_run):.3f}% a day")
print(f"After a fall of 4%: {np.sqrt(v_next):.3f}% a day")
print(f"Loss limit, broken 1 day in 100: {2.326 * np.sqrt(long_run):.2f}% "
      f"before, {2.326 * np.sqrt(v_next):.2f}% after")
print(f"Half-life: {np.log(2) / -np.log(alpha + beta):.1f} days")

ewma = 0.94 * long_run + 0.06 * (-4.0)**2
print("Expected volatility a year:")
for days in (1, 30, 252):
    v = average_ahead(v_next, days, omega, alpha, beta)
    print(f"  next {days:>3} days: GARCH {np.sqrt(252 * v):.1f}%, "
          f"EWMA {np.sqrt(252 * ewma):.1f}%")`,
};

const check: Cell = {
  id: "3.11/check",
  title: "Check the formulas on 20,000 simulated markets",
  prints: ["Long-run variance", "Twenty days later", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=311)
markets, days = 20_000, 400
v = np.full(markets, long_run)
r = np.empty((days, markets))
for t in range(days):
    r[t] = np.sqrt(v) * rng.normal(size=markets)
    v = omega + alpha * r[t]**2 + beta * v
late = r[200:]                                 # the start is forgotten by then

keep = alpha + beta
good = True
def report(name, values, formula):
    """Average over the markets, against the formula."""
    global good
    se = values.std() / np.sqrt(len(values))
    good = good and abs(values.mean() - formula) < 4 * se
    print(f"{name}: {values.mean():.3f} ± {1.96 * se:.3f}, "
          f"formula {formula:.3f}")

report("Long-run variance", np.mean(late**2, axis=0), long_run)
report("Fourth moment", np.mean(late**4, axis=0),
       3 * (1 - keep**2) / (1 - keep**2 - 2 * alpha**2))
report("Today times yesterday", np.mean(late[1:] * late[:-1], axis=0), 0.0)

# The same start for all: a fall of 4%. What is the variance 20 days later?
v = np.full(markets, v_next)
for h in range(20):
    x = np.sqrt(v) * rng.normal(size=markets)
    v = omega + alpha * x**2 + beta * v
report("Twenty days later", v, long_run + keep**20 * (v_next - long_run))

# The loop again, as a filter. It is much faster, and the fit needs that
from scipy.signal import lfilter
def fast_variances(r, omega, alpha, beta):
    start = omega / (1 - alpha - beta)
    news = np.append(start, omega + alpha * r**2)
    return lfilter([1.0], [1.0, -beta], news)
same = np.allclose(fast_variances(r[:, 0], omega, alpha, beta),
                   expected_variances(r[:, 0], omega, alpha, beta))
print("Loop and filter agree:", same)
print("All passed:", bool(good and same))`,
};

const sensitivity: Cell = {
  id: "3.11/sensitivity",
  title: "What decides tomorrow, and what decides the year?",
  prints: ["weight of the last move", "persistence"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def forecast(move=4.0, alpha=0.08, keep=0.98, level=15.9, today=1.0, days=1):
    """Volatility a year for the next days, after a move from a normal day."""
    base = level**2 / 252
    v_next = (1 - keep) * base + alpha * move**2 + (keep - alpha) * base * today
    fade = np.mean(keep ** np.arange(days))
    return np.sqrt(252 * (base + fade * (v_next - base)))

ranges = {
    "size of the move, %": ("move", np.linspace(0, 8, 9)),
    "weight of the last move": ("alpha", np.linspace(0.02, 0.2, 9)),
    "persistence": ("keep", np.linspace(0.9, 0.998, 9)),
    "long-run volatility, %": ("level", np.linspace(10, 25, 9)),
    "variance today, 1 = usual": ("today", np.linspace(0.5, 3, 9)),
}
rows = []
fig, axes = plt.subplots(1, 5, figsize=(12, 3), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    one = [forecast(**{key: v}) for v in values]
    year = [forecast(**{key: v}, days=252) for v in values]
    ax.plot(values, one, color="C1", marker="o", markersize=3, label="1 day")
    ax.plot(values, year, color="C0", marker="o", markersize=3, label="1 year")
    ax.set_xlabel(name, fontsize=9)
    rows.append([name, one[0], one[-1], year[0], year[-1]])
axes[0].set_ylabel("Volatility a year, %")
axes[0].legend(fontsize=8)
plt.tight_layout()
plt.show()

columns = ["input", "1 day, low", "1 day, high", "1 year, low", "1 year, high"]
print(pd.DataFrame(rows, columns=columns).round(1).to_string(index=False))`,
};

const fit: Cell = {
  id: "3.11/fit",
  title: "Fit ten years, and look for what is missing",
  prints: ["SYNTHETIC", "Persistence", "Monthly volatility", "after falls"],
  code: String.raw`from scipy.optimize import minimize

# SYNTHETIC returns, not real ones. Two things differ from the model: the
# shocks have fat tails, and a fall raises the variance more than a rise.
maker = np.random.default_rng(seed=30)
n = 2520
shocks = maker.standard_t(6, n + 500) * np.sqrt(4 / 6)
x, v = np.empty(n + 500), 1.0
for t in range(n + 500):
    x[t] = np.sqrt(v) * shocks[t]
    v = 0.02 + (0.03 + 0.10 * (x[t] < 0)) * x[t]**2 + 0.90 * v
x = x[500:]
print("SYNTHETIC: ten years of daily returns")

def unpack(p):
    """Three free numbers to a level, a persistence and its two parts."""
    level, keep = np.exp(p[0]), 1 / (1 + np.exp(-p[1]))
    a = keep / (1 + np.exp(-p[2]))
    return level * (1 - keep), a, keep - a

def minus_log_like(p, r):
    v = fast_variances(r, *unpack(p))[:-1]
    return 0.5 * np.sum(np.log(2 * np.pi * v) + r**2 / v)

def fit_garch(r):
    found = minimize(minus_log_like, [np.log(r.var()), 3.0, -2.0], args=(r,),
                     method="Nelder-Mead", options={"xatol": 1e-3, "fatol": 1e-3})
    return unpack(found.x)

w, a, b = fit_garch(x)
v = fast_variances(x, w, a, b)[:-1]
z = x / np.sqrt(v)                              # what is left of each day

def rebuild(size):
    """A series from the fitted model, with shocks drawn from z."""
    s, out = maker.choice(z, size + 300), np.empty(size + 300)
    now = w / (1 - a - b)
    for t in range(size + 300):
        out[t] = np.sqrt(now) * s[t]
        now = w + a * out[t]**2 + b * now
    return out[300:]

again = np.array([fit_garch(rebuild(n)) for _ in range(60)])
keep = again[:, 1] + again[:, 2]
low, high = np.quantile(keep, [0.025, 0.975])
half = lambda k: np.log(2) / -np.log(k)
print(f"alpha {a:.3f}, beta {b:.3f}")
print(f"Persistence {a + b:.3f}, 95% range {low:.3f} to {high:.3f}: "
      f"half-life {half(a + b):.0f} days, {half(low):.0f} to {half(high):.0f}")

# Luck of 21 days, or a volatility that moves? Remove one thing at a time.
months = lambda r: np.sqrt(252 * np.mean(r.reshape(-1, 21)**2, axis=1)).std()
bell = np.mean([months(maker.normal(0, x.std(), n)) for _ in range(200)])
mixed = np.mean([months(maker.permutation(x)) for _ in range(200)])
model = np.mean([months(rebuild(n)) for _ in range(40)])
print(f"Monthly volatility spreads by {months(x):.1f} points. Constant and "
      f"normal: {bell:.1f}. Same days shuffled: {mixed:.1f}. Model: {model:.1f}")

# What does the model fail to explain?
link = lambda s, k: np.corrcoef(s[k:]**2, s[:-k]**2)[0, 1]
print(f"Neighbouring squares: correlation {link(x, 1):.2f} before, "
      f"{link(z, 1):.2f} after. Limit of luck ±{1.96 / np.sqrt(n):.2f}")
print(f"Kurtosis of what is left: {np.mean(z**4) / np.mean(z**2)**2:.1f}")
down, up = z[:-1] < -1, z[:-1] > 1
print(f"Average square of z: after falls {np.mean(z[1:][down]**2):.2f}, "
      f"after rises {np.mean(z[1:][up]**2):.2f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.4), width_ratios=[2, 1])
axes[0].plot(np.abs(x), color="C1", linewidth=0.5, label="size of each day")
axes[0].plot(2 * np.sqrt(v), color="C2", label="2 times the expected spread")
axes[0].set_xlabel("Day")
axes[0].set_ylabel("Percent")
axes[0].legend(fontsize=8)
lags = np.arange(1, 31)
axes[1].bar(lags, [link(x, k) for k in lags], color="C1", label="returns")
axes[1].bar(lags, [link(z, k) for k in lags], color="C2", label="after the model")
axes[1].set_xlabel("Days apart")
axes[1].set_ylabel("Correlation of squares")
axes[1].legend(fontsize=8)
plt.tight_layout()
plt.show()`,
};

const yours: Cell = {
  id: "3.11/yours",
  title: "Your turn: yearly_forecast",
  code: String.raw`import numpy as np

def yearly_forecast(v_next, days, omega, alpha, beta):
    """Volatility a year, in percent, that GARCH expects over the next days.
    v_next is the variance expected for tomorrow, in percent squared a day."""
    raise NotImplementedError


for days in (1, 5, 21, 252):
    print(days, round(yearly_forecast(2.2, days, 0.02, 0.08, 0.90), 2))`,
  check: String.raw`import numpy as np
f = lambda d: yearly_forecast(2.2, d, 0.02, 0.08, 0.90)
one = f(1)
expect(one is not None, "The function gives nothing back. Does it end with a return line?")
one = float(one)
expect(not close(one, 1.4832, 0.001), "That is the spread of one day. Multiply the variance by 252 before you take the root.")
expect(not close(one, 252 * 2.2, 0.1), "That is a variance. Take the square root at the end.")
expect(not close(one, np.sqrt(252 * (1 + 0.98 * 1.2)), 0.001), "Tomorrow is v_next itself. The first day has the factor (alpha + beta) to the power 0.")
expect(close(one, np.sqrt(252 * 2.2), 0.001), f"For one day the answer is the yearly value of v_next, 23.55. Yours is {one:.2f}.")
k = 0.98 ** np.arange(252)
right = np.sqrt(252 * np.mean(1 + k * 1.2))
year = float(f(252))
expect(not close(year, np.sqrt(252 * 2.2), 0.01), "You take tomorrow's variance for every day. That is EWMA. In GARCH the jump fades.")
expect(not close(year, np.sqrt(252 * (1 + 0.98 ** 251 * 1.2)), 0.002), "That is the variance of the last day. Average over all days of the period.")
expect(not close(year, np.mean(np.sqrt(252 * (1 + k * 1.2))), 0.002), "You averaged the spreads. Variances add up over days, so average the variances and take the root at the end.")
b = 0.90 ** np.arange(252)
expect(not close(year, np.sqrt(252 * np.mean(1 + b * 1.2)), 0.002), "The jump fades by alpha + beta each day and not by beta alone.")
expect(close(year, right, 0.002), f"For 252 days the answer is {right:.2f}. Yours is {year:.2f}.")
expect(close(float(yearly_forecast(2.0, 30, 0.1, 0.1, 0.7)), np.sqrt(252 * np.mean(0.5 + 0.8 ** np.arange(30) * 1.5)), 0.001), "It fails for other numbers. The long-run variance is omega / (1 - alpha - beta), and the jump fades by alpha + beta.")`,
  solution: String.raw`import numpy as np

def yearly_forecast(v_next, days, omega, alpha, beta):
    """Volatility a year, in percent, that GARCH expects over the next days.
    v_next is the variance expected for tomorrow, in percent squared a day."""
    long_run = omega / (1 - alpha - beta)
    fade = (alpha + beta) ** np.arange(days)        # 1 for tomorrow
    variances = long_run + fade * (v_next - long_run)
    return np.sqrt(252 * np.mean(variances))


for days in (1, 5, 21, 252):
    print(days, round(yearly_forecast(2.2, days, 0.02, 0.08, 0.90), 2))`,
};

export const cells = { recursion, check, sensitivity, fit, yours };
