import type { Cell } from "@/lib/python/types";

const crash: Cell = {
  id: "2.7/crash",
  title: "How often does the market fall this far?",
  prints: ["13,843.48        3.76", "Largest position, normal      2.98 million", "Largest position, Student t   1.55 million"],
  code: String.raw`import numpy as np
from scipy import stats

nu = 4                 # degrees of freedom: the tail exponent
daily_sd = 0.01        # volatility of one day, 1%

# A Student t has a standard deviation of sqrt(nu / (nu - 2)), not 1.
# We measure falls in standard deviations, so we need that factor.
stretch = np.sqrt(nu / (nu - 2))

def chance_normal(k):
    """Chance of a one-day fall of more than k standard deviations."""
    return stats.norm.sf(k)          # sf: the area to the right of k

def chance_student(k):
    return stats.t.sf(k * stretch, nu)

print("Years between two falls of this size")
print(f"{'':8}{'normal':>12}{'Student t':>12}")
for k in [1.5, 3, 4, 5]:
    a = 1 / (252 * chance_normal(k))
    b = 1 / (252 * chance_student(k))
    print(f"{k:>4} sd {a:12,.2f}{b:12.2f}")

# The decision: a day that comes once in 10 years may cost 100,000 at most
p = 1 / (252 * 10)
fall_normal = stats.norm.isf(p) * daily_sd         # isf: from chance to size
fall_student = stats.t.isf(p, nu) / stretch * daily_sd
for name, fall in [("normal   ", fall_normal), ("Student t", fall_student)]:
    print(f"Largest position, {name}   {100_000 / fall / 1e6:.2f} million")`,
};

const check: Cell = {
  id: "2.7/check",
  title: "Build a Student t from random volatility",
  prints: ["beyond 3 sd", "beyond 5 sd", "Limit check", "True"],
  code: String.raw`rng = np.random.default_rng(seed=27)
n = 2_000_000

# Another way to make a Student t: each day first draws its own
# volatility, and then a normal move with that volatility.
V = rng.chisquare(nu, n)                    # a sum of nu squared normals
moves = rng.standard_normal(n) / np.sqrt(V / nu) / stretch

# Check 1: the simulated tail against the exact one
good = True
for k in [3, 5]:
    share = np.mean(moves < -k)
    exact = chance_student(k)
    se = np.sqrt(exact * (1 - exact) / n)
    good = good and abs(share - exact) < 3 * se
    print(f"beyond {k} sd: {share:.6f}, exact {exact:.6f}, "
          f"error {(share - exact) / se:+.1f} SE")

# Check 2: with very many degrees of freedom it must become the normal
gap = stats.t.sf(3, 1e6) / stats.norm.sf(3) - 1
print(f"Limit check: at nu = 1,000,000 the two differ by {gap:.4%}")

# Check 3: does the average fourth power settle? It should not exist.
for m in [2_000, 20_000, 200_000, 2_000_000]:
    print(f"average fourth power of {m:>9,} moves: {np.mean(moves[:m]**4):7.1f}")
print("Tail checks passed:", bool(good and abs(gap) < 0.001))`,
};

const sensitivity: Cell = {
  id: "2.7/sensitivity",
  title: "What decides how much we may hold?",
  prints: ["daily volatility", "degrees of freedom", "years between such days"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def position(sd=0.01, nu=4, years=10):
    """Largest holding, in millions, that loses 100,000 on the bad day."""
    fall = stats.t.isf(1 / (252 * years), nu) / np.sqrt(nu / (nu - 2)) * sd
    return 100_000 / fall / 1e6

ranges = {
    "daily volatility": ("sd", np.linspace(0.005, 0.02, 9)),
    "years between such days": ("years", np.linspace(1, 50, 9)),
    "degrees of freedom": ("nu", np.linspace(3, 30, 9)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    result = [position(**{key: v}) for v in values]
    ax.plot(values, result, marker="o", markersize=4)
    ax.axhline(position(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    swing = max(result) / min(result)
    rows.append([name, values[0], values[-1], result[0], result[-1], swing])
axes[0].set_ylabel("Position, millions")
axes[0].set_ylim(0)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "at low", "at high", "ratio"]
print(pd.DataFrame(rows, columns=columns).round(3).to_string(index=False))`,
};

const fit: Cell = {
  id: "2.7/fit",
  title: "Measure the tail of a price history",
  prints: ["Degrees of freedom", "Falls beyond 4 sd", "after a day beyond 2 sd"],
  code: String.raw`import os
from scipy.special import gammaln

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    x = np.diff(np.log(prices))
    print(f"Your file: {len(x):,} daily moves.")
else:
    # SYNTHETIC moves, not a real market: 20 years, 1% a day. Every WEEK
    # draws its own volatility, so the true degrees of freedom are 4.
    maker = np.random.default_rng(seed=20)
    V = np.repeat(maker.chisquare(4, 1008), 5)
    x = 0.01 * maker.standard_normal(5040) / np.sqrt(V / 4) / np.sqrt(2)
    print("SYNTHETIC daily moves. True degrees of freedom: 4")

x = x - x.mean()
sd = x.std(ddof=1)

# Try many pairs of nu and scale s. Keep the best score for each nu.
# The score is the log of the density, added over all days: the log-likelihood
# of lesson 1.7. gammaln gives the constant in front of the density, and
# np.log1p(y) is log(1 + y).
nus = np.geomspace(2.05, 40, 60)
scales = sd * np.linspace(0.35, 1.05, 50)
score = []
for v in nus:
    front = gammaln((v + 1) / 2) - gammaln(v / 2) - np.log(v * np.pi) / 2
    tail = np.log1p((x / scales[:, None])**2 / v).sum(axis=1) * (v + 1) / 2
    score.append(np.max(len(x) * (front - np.log(scales)) - tail))
score = np.array(score)
best = nus[score.argmax()]
near = nus[score > score.max() - 1.92]       # a 95% range, see lesson 3.2
print(f"Degrees of freedom {best:.1f}, range {near[0]:.1f} to {near[-1]:.1f}")

f = np.sqrt(best / (best - 2))
print(f"Falls beyond 4 sd: data {np.sum(x < -4 * sd)}, "
      f"Student {len(x) * stats.t.sf(4 * f, best):.1f}, "
      f"normal {len(x) * stats.norm.sf(4):.1f}")

# What does the model fail to explain? It treats the days as independent.
# big[1:][big[:-1]] keeps the days that come right after a large one.
big = np.abs(x) > 2 * sd
print(f"Chance of a day beyond 2 sd: {big.mean():.1%} on any day, "
      f"\n{big[1:][big[:-1]].mean():.1%} after a day beyond 2 sd")

size = np.sort(np.abs(x) / sd)[::-1]        # [::-1] turns it: largest first
share = np.arange(1, len(size) + 1) / len(size)
k = np.geomspace(0.5, 15, 200)
fig, ax = plt.subplots()
ax.plot(size, share, ".", color="C1", markersize=4, label="Data")
ax.plot(k, 2 * stats.t.sf(k * f, best), color="C2", label="Student t")
ax.plot(k, 2 * stats.norm.sf(k), color="C0", linestyle="--", label="Normal")
ax.set_xscale("log")
ax.set_yscale("log")
ax.set_xlim(0.5, 15)
ax.set_ylim(1e-4, 1)
ax.set_xticks([0.5, 1, 2, 5, 10], ["0.5", "1", "2", "5", "10"])
ax.set_xlabel("Size of the move, in standard deviations")
ax.set_ylabel("Share of days that are larger")
ax.legend()
plt.show()`,
};

const exponent: Cell = {
  id: "2.7/exponent",
  title: "Your turn: tail_exponent",
  code: String.raw`import numpy as np

def tail_exponent(damages, smallest):
    """Estimate alpha from Pareto data whose smallest value is known."""
    raise NotImplementedError


rng = np.random.default_rng(seed=8)
floods = 2.0 * (1 - rng.random(500))**(-1 / 1.5)     # true exponent 1.5
print(f"Estimated exponent: {tail_exponent(floods, 2.0):.2f}")`,
  check: String.raw`import numpy as np
x = np.array([1.0, np.e, np.e**2, np.e**3])
out = tail_exponent(x, 1.0)
expect(out is not None, "tail_exponent gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(np.isfinite(out), "The result is not a finite number. Is something divided by zero?")
expect(not close(out, 1.5, 1e-9), "That is the average of the logs, which estimates 1/alpha. Turn it over at the end.")
expect(not close(out, 1 / (1.5 / np.log(10)), 1e-9), "np.log10 is the logarithm to base 10. The exponent needs the natural one, np.log.")
expect(not close(out, 1 / 6, 1e-9), "You divided by the sum of the logs. You need their average.")
expect(not close(out, 1 / np.log(np.mean(x)), 1e-6), "You took the log of the average. Take the logs first, then average them.")
expect(close(out, 2 / 3, 1e-9), f"For 1, e, e², e³ with smallest value 1 the logs average 1.5, so alpha is 0.667. Yours is {float(out):.3f}.")
twice = tail_exponent(5 * x, 5.0)
expect(close(twice, 2 / 3, 1e-9), "Counting in other units should not change alpha. Do you divide the data by the smallest value?")
big = 2.0 * (1 - np.random.default_rng(1).random(100_000))**(-1 / 3)
expect(abs(tail_exponent(big, 2.0) - 3) < 0.05, "On 100,000 draws with a true exponent of 3 your answer is off.")`,
  solution: String.raw`import numpy as np

def tail_exponent(damages, smallest):
    """Estimate alpha from Pareto data whose smallest value is known."""
    logs = np.log(np.asarray(damages) / smallest)   # exponential, mean 1/alpha
    return 1 / logs.mean()


rng = np.random.default_rng(seed=8)
floods = 2.0 * (1 - rng.random(500))**(-1 / 1.5)     # true exponent 1.5
print(f"Estimated exponent: {tail_exponent(floods, 2.0):.2f}")`,
};

export const cells = { crash, check, sensitivity, fit, exponent };
