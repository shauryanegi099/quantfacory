import type { Cell } from "@/lib/python/types";

const record: Cell = {
  id: "2.14/record",
  title: "A perfect record, and how often ranges are honest",
  prints: ["Average +1.00, 95% range +1.00 to +1.00", "Records with no loss at all: 28.9%", "Ranges that hold the truth: 71.0%"],
  code: String.raw`import numpy as np

win, loss, p = 1.0, -15.0, 0.05     # each month: +1, or -15 one time in 20
truth = win * (1 - p) + loss * p
months = 24
print(f"True average per month: {truth:+.2f}")

def results(rng, shape, p=p):
    """Monthly results of a seller of crash insurance."""
    return np.where(rng.random(shape) < p, loss, win)

def mean_and_error(x):
    """The average along the last axis, and its standard error."""
    n = x.shape[-1]                 # how many months
    return x.mean(axis=-1), x.std(axis=-1, ddof=1) / np.sqrt(n)

# One track record of two years
one = results(np.random.default_rng(seed=4), months)
m, e = mean_and_error(one)
low, high = m - 1.96 * e, m + 1.96 * e
print(f"\nOne record. Average {m:+.2f}, 95% range {low:+.2f} to {high:+.2f}")

# 20,000 such records. How often does the range hold the true average?
many = results(np.random.default_rng(seed=2), (20_000, months))
m, e = mean_and_error(many)
holds = np.abs(m - truth) <= 1.96 * e
print(f"\nRecords with no loss at all: {np.mean(many.min(axis=1) > 0):.1%}")
print(f"Ranges that hold the truth: {holds.mean():.1%}. Promised: 95%")`,
};

const check: Cell = {
  id: "2.14/check",
  title: "Exact coverage, and a case where the theorem works",
  prints: ["Check 1. Exact 70.7%", "standard errors", "Check 2. Even odds, 24 months: 93.6%"],
  code: String.raw`from scipy.stats import binom

def exact_coverage(n, p, z=1.96):
    """Only the number of losses matters, so we can add up every case."""
    k = np.arange(n + 1)                          # number of losses
    mean = (win * (n - k) + loss * k) / n
    square = (win**2 * (n - k) + loss**2 * k) / n
    sd = np.sqrt(np.maximum(square - mean**2, 0) * n / (n - 1))
    true_mean = win * (1 - p) + loss * p
    good = np.abs(mean - true_mean) <= z * sd / np.sqrt(n) + 1e-12
    return binom.pmf(k, n, p)[good].sum()

# Check 1: the simulation against the exact number
exact = exact_coverage(months, p)
error = np.sqrt(exact * (1 - exact) / len(holds))
print(f"Check 1. Exact {exact:.1%}, simulated {holds.mean():.1%}")
print(f"         {(holds.mean() - exact) / error:+.1f} standard errors apart")

# Check 2: with even odds the results are symmetric. The bell curve
# should then work well, even for 24 months.
print(f"Check 2. Even odds, 24 months: {exact_coverage(24, 0.5):.1%}")

# Check 3: the theorem is about large n, so let n grow
for n in [250, 1000, 5000, 20_000]:
    print(f"Check 3. {n:6,} months: {exact_coverage(n, p):.1%}")`,
};

const sensitivity: Cell = {
  id: "2.14/sensitivity",
  title: "How many months do you need?",
  prints: ["1 in 2", "1 in 100", "expected losses"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

# Whole numbers from 6 to 3,000 for the log scale. np.unique drops doubles.
ns = np.unique(np.geomspace(6, 3000, 90).astype(int))
odds = {"1 in 2": 0.5, "1 in 5": 0.2, "1 in 20": 0.05, "1 in 100": 0.01}
colours = {"1 in 2": "C0", "1 in 5": "C2", "1 in 20": "C1", "1 in 100": "C1--"}

fig, axes = plt.subplots(1, 2, figsize=(10, 3.8), sharey=True)
rows = []
for name, chance in odds.items():
    covers = np.array([exact_coverage(n, chance) for n in ns])
    axes[0].plot(ns, covers, colours[name], label=f"loss {name}")
    axes[1].plot(ns * chance, covers, colours[name])
    rows.append([name] + [exact_coverage(n, chance) for n in (24, 60, 250, 1000)])
for ax in axes:
    ax.axhline(0.95, color="black", linestyle="--", linewidth=1)
    ax.set_xscale("log")
axes[0].set_xlabel("Number of months")
axes[1].set_xlabel("Number of losses you expect to see")
axes[0].set_ylabel("Ranges that hold the truth")
axes[0].legend()
plt.tight_layout()
plt.show()

print("Coverage of a 95% range. It follows the number of expected losses.")
columns = ["chance of a loss", "24 months", "60", "250", "1000"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.14/fit",
  title: "A longer record, and the shape of its error",
  prints: ["SYNTHETIC", "Skewness of the results: -5.4", "really -1.80"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC results, not a real fund: 120 months of the same seller,
# with some ordinary noise on top. The true average is +0.20 a month.
maker = np.random.default_rng(seed=12)
x = results(maker, 120) + 0.8 * maker.standard_normal(120)
m, e = mean_and_error(x)
print("SYNTHETIC record of 120 months, true average +0.20")
print(f"Average {m:+.2f}, 95% range {m - 1.96 * e:+.2f} to {m + 1.96 * e:+.2f}")

# How lopsided are the results? Zero would be symmetric.
z = (x - x.mean()) / x.std()
print(f"Skewness of the results: {np.mean(z**3):+.1f}")

# What the bell curve fails to explain: the error of a two-year average.
# Here we may cheat, because we made the data and can make more of it.
fresh = results(maker, (40_000, 24)) + 0.8 * maker.standard_normal((40_000, 24))
averages = fresh.mean(axis=1)
sd = averages.std()
v = np.linspace(-3, 2.6, 300)
bell = np.exp(-(v - 0.2)**2 / (2 * sd**2)) / (sd * np.sqrt(2 * np.pi))

worst = np.quantile(averages, 0.01)
print("Two-year average that is passed downwards 1 time in 100:")
print(f"  Bell curve {0.2 - 2.326 * sd:+.2f}, really {worst:+.2f}")

fig, ax = plt.subplots()
ax.hist(averages, bins=80, density=True, color="C1", alpha=0.6,
        label="Two-year averages")
ax.plot(v, bell, "C2", label="Bell curve")
ax.axvline(0.2, color="C0", linestyle="--", label="True average")
ax.set_xlabel("Average result per month")
ax.set_ylabel("Density")
ax.legend()
plt.show()`,
};

const interval: Cell = {
  id: "2.14/interval",
  title: "Your turn: mean_range",
  code: String.raw`import numpy as np

def mean_range(x):
    """Return (low, high), the 95% range for the true mean of x."""
    raise NotImplementedError


rng = np.random.default_rng(seed=7)
waits = rng.exponential(10, size=400)        # minutes, true mean 10
low, high = mean_range(waits)
print(f"The mean lies between {low:.2f} and {high:.2f}")`,
  check: String.raw`import numpy as np
x = np.array([2.0, 4.0, 4.0, 6.0, 9.0])
out = mean_range(x)
expect(out is not None, "mean_range gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Return two numbers, low and high, with a comma between them.")
low, high = float(out[0]), float(out[1])
m, s, n = 5.0, x.std(ddof=1), 5
expect(low < high, "The first number should be the lower end.")
expect(close((low + high) / 2, m, 1e-9), f"The range should be centred on the average, 5. Yours is centred on {(low + high) / 2:.3f}.")
half = (high - low) / 2
expect(not close(half, 1.96 * s, 1e-3), "That is the range for a single value. The average is steadier: divide by the square root of n.")
expect(not close(half, 1.96 * s / n, 1e-3), "You divided by n. The standard error divides by the square root of n.")
expect(not close(half, s / n**0.5, 1e-3), "That is one standard error to each side, which holds about 68%. For 95% you need 1.96 of them.")
expect(not close(half, 1.96 * x.std() / n**0.5, 1e-3), "Nearly. Use ddof=1 in std, because the mean was estimated from the same data.")
expect(not close(half, 1.96 * s**2 / n**0.5, 1e-3), "You used the variance. The standard error uses the standard deviation.")
expect(close(half, 1.96 * s / n**0.5, 2e-4), f"Half the width should be 1.96 x {s:.3f} / sqrt(5) = {1.96 * s / n**0.5:.3f}. Yours is {half:.3f}.")
rng = np.random.default_rng(5)
hits = sum(a <= 10 <= b for a, b in (mean_range(rng.exponential(10, 400)) for _ in range(400)))
expect(360 <= hits <= 396, f"Out of 400 ranges, {hits} held the true mean. About 380 should.")`,
  solution: String.raw`import numpy as np

def mean_range(x):
    """Return (low, high), the 95% range for the true mean of x."""
    x = np.asarray(x)
    standard_error = x.std(ddof=1) / np.sqrt(len(x))
    half = 1.96 * standard_error
    return x.mean() - half, x.mean() + half


rng = np.random.default_rng(seed=7)
waits = rng.exponential(10, size=400)        # minutes, true mean 10
low, high = mean_range(waits)
print(f"The mean lies between {low:.2f} and {high:.2f}")`,
};

export const cells = { record, check, sensitivity, fit, interval };
