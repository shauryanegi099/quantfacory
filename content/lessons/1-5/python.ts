import type { Cell } from "@/lib/python/types";

const pictures: Cell = {
  id: "1.5/pictures",
  title: "The same returns, drawn twice",
  prints: ["SYNTHETIC", "Average", "Lowest value"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy import stats


def ten_years(seed=17, nu=4, spread=0.01):
    """SYNTHETIC daily returns with fat tails and a spread of 1% a day."""
    maker = np.random.default_rng(seed=seed)
    return spread * maker.standard_t(nu, 2520) / np.sqrt(nu / (nu - 2))


def draw_histogram(ax, r, bars=40):
    """Bars with a total area of 1, and the bell curve that fits best."""
    mean, sd = r.mean(), r.std(ddof=1)
    grid = np.linspace(mean - 5 * sd, mean + 5 * sd, 400)
    ax.hist(r, bins=np.linspace(grid[0], grid[-1], bars + 1), density=True,
            color="C1", alpha=0.6, label="Data")
    ax.plot(grid, stats.norm.pdf(grid, mean, sd), color="C2", label="Model")
    ax.set_xlabel("Daily return")
    ax.set_ylabel("Density")
    ax.legend()


def draw_qq(ax, r):
    """Sorted data against the values where the model expects them."""
    n = len(r)
    p = (np.arange(1, n + 1) - 0.5) / n        # the place of each value
    q = stats.norm.ppf(p)                      # the model's value there
    ax.plot(q, np.sort(r), "o", markersize=3, color="C1", label="Data")
    ax.plot(q, r.mean() + r.std(ddof=1) * q, color="C2", label="Model")
    ax.set_xlabel("Quantile of the standard normal")
    ax.set_ylabel("Sorted return")
    ax.legend()


r = ten_years()
print("SYNTHETIC: ten years of daily returns, not a real market")
print(f"Average {r.mean():.3%}, spread {r.std(ddof=1):.3%} a day")
print(f"Lowest value {r.min():.1%}, model expects about "
      f"{r.mean() + r.std(ddof=1) * stats.norm.ppf(0.5 / 2520):.1%}")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.8))
draw_histogram(axes[0], r)
draw_qq(axes[1], r)
plt.tight_layout()
plt.show()`,
};

const check: Cell = {
  id: "1.5/check",
  title: "Do the pictures work on data we understand?",
  prints: ["Area under the bars: 1.000000", "True 3 and 2", "Bell-shaped samples with a point outside"],
  code: String.raw`# Check 1: the bars must cover an area of 1
heights, edges = np.histogram(r, bins=40, density=True)
print(f"Area under the bars: {np.sum(heights * np.diff(edges)):.6f}")

# Check 2: normal data with mean 3 and spread 2 must give a straight line
# with height 3 in the middle and slope 2
rng = np.random.default_rng(seed=5)
n = 2520
q = stats.norm.ppf((np.arange(1, n + 1) - 0.5) / n)
x = np.sort(3 + 2 * rng.standard_normal(n))
slope, height = np.polyfit(q, x, 1)
print(f"True 3 and 2. Read off the line: {height:.3f} and {slope:.3f}")
print(f"Off by {height - 3:+.3f} and {slope - 2:+.3f}, "
      f"expected size {2 / np.sqrt(n):.3f} and {2 / np.sqrt(2 * n):.3f}")


# Check 3: how far may the points wander by luck alone?
def standard(x):
    """Sorted, with mean 0 and spread 1 in each row."""
    x = np.sort(x, axis=1)
    middle = x.mean(axis=1, keepdims=True)
    return (x - middle) / x.std(axis=1, ddof=1, keepdims=True)


def band(n, samples=1000, seed=0):
    """Where 95% of truly normal samples put each sorted value."""
    maker = np.random.default_rng(seed=seed)
    x = standard(maker.standard_normal((samples, n)))
    return np.quantile(x, [0.025, 0.975], axis=0)


low, high = band(250)
fresh = standard(rng.standard_normal((1000, 250)))
outside = (fresh < low) | (fresh > high)
print(f"Points outside the band: {outside.mean():.1%}, should be 5%")
print("Bell-shaped samples with a point outside: "
      f"{outside.any(axis=1).mean():.0%}")`,
};

const sensitivity: Cell = {
  id: "1.5/sensitivity",
  title: "What can a picture of the tails find?",
  prints: ["days", "nu = 4", "2520"],
  code: String.raw`def caught(n, nu, samples=400, seed=1):
    """Share of samples whose largest value sticks out of the normal band."""
    maker = np.random.default_rng(seed=seed)
    limit = np.quantile(
        np.abs(standard(maker.standard_normal((samples, n)))).max(axis=1), 0.95)
    x = standard(maker.standard_t(nu, (samples, n)))
    return (np.abs(x).max(axis=1) > limit).mean()


print("Fat tails noticed, as a share of 400 SYNTHETIC records")
print(" days   nu = 4   nu = 8  nu = 20  nu = 100")
for n in [60, 250, 1000, 2520]:
    shares = [caught(n, nu) for nu in [4, 8, 20, 100]]
    print(f"{n:5}" + "".join(f"{s:9.0%}" for s in shares))

# The same data with too few bars, a sensible number, and too many
best = 3.49 * r.std(ddof=1) * len(r)**(-1 / 3)
print(f"\nBest bar width {best:.4f}: {0.10 / best:.0f} bars from -5% to 5%")
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharex=True)
for ax, bars in zip(axes, [6, 39, 600]):
    draw_histogram(ax, r, bars)
    ax.set_title(f"{bars} bars")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "1.5/fit",
  title: "Two models for one record",
  prints: ["beyond", "Normal", "Student t"],
  code: String.raw`import os

import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")         # the last column of numbers
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = np.diff(np.log(prices))
    print(f"Your file: {len(r):,} returns")
else:
    r = ten_years(seed=17)
    print("SYNTHETIC: ten years, made with a Student t with nu = 4")

n, sd = len(r), r.std(ddof=1)
z = np.sort((r - r.mean()) / sd)
p = (np.arange(1, n + 1) - 0.5) / n
nu = 4
models = {
    "Normal": stats.norm(),
    "Student t": stats.t(nu, scale=np.sqrt((nu - 2) / nu)),
}

print(f"\nDays beyond ...  seen" + "".join(f"{m:>11}" for m in models))
for k in [1, 2, 3, 4]:
    seen = (np.abs(z) > k).sum()
    expected = [2 * n * m.sf(k) for m in models.values()]
    print(f"{k} typical days {seen:6}"
          + "".join(f"{e:11.1f}" for e in expected))

print("\nLoss limit, passed on one day in ...")
for days in [20, 100, 1000]:
    limits = [-sd * m.ppf(1 / days) for m in models.values()]
    print(f"{days:5}: normal {limits[0]:.2%}, Student t {limits[1]:.2%}, "
          f"data {-np.quantile(r, 1 / days):.2%}")

fig, axes = plt.subplots(1, 2, figsize=(9, 4), sharey=True)
for ax, (name, m) in zip(axes, models.items()):
    q = m.ppf(p)
    ax.plot(q, z, "o", markersize=3, color="C1")
    ax.plot(q, q, color="C2")
    ax.set_title(name)
    ax.set_xlabel("Quantile of the model")
axes[0].set_ylabel("Sorted returns, in typical days")
plt.tight_layout()
plt.show()`,
};

const exercise: Cell = {
  id: "1.5/heights",
  title: "Your turn: bar_heights",
  code: String.raw`import numpy as np


def bar_heights(x, edges):
    """Heights of a histogram with a total area of 1. There is one bar
    between each pair of neighbouring edges. Bars may differ in width."""
    raise NotImplementedError


waits = np.array([2, 4, 5, 7, 9, 12, 15, 18, 25, 38])
print(bar_heights(waits, np.array([0, 10, 20, 40])))`,
  check: String.raw`import numpy as np
x = np.array([2, 4, 5, 7, 9, 12, 15, 18, 25, 38])
e = np.array([0, 10, 20, 40])
out = bar_heights(x, e)
expect(out is not None, "bar_heights gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape != (4,), "Four edges make three bars.")
expect(out.shape == (3,), f"Return one height per bar, an array of shape (3,). Yours has the shape {out.shape}.")
expect(not np.allclose(out, [5, 3, 2]), "These are the counts. Divide by the number of values and by the width of each bar.")
expect(not np.allclose(out, [0.5, 0.3, 0.2]), "These are the shares. A share is an area. Divide it by the width of the bar to get the height.")
expect(not np.allclose(out, [0.5, 0.3, 0.1]), "You divided by the number of values, and the widths went wrong. The widths here are 10, 10 and 20.")
expect(not np.allclose(out, [0.05, 0.03, 0.02]), "The last bar is 20 wide and not 10. Use the width of each bar, for example with np.diff(edges).")
expect(np.allclose(out, [0.05, 0.03, 0.01]), f"The heights should be 0.05, 0.03 and 0.01. Yours are {out}.")
on = np.asarray(bar_heights(np.array([0.0, 10.0, 10.0, 20.0, 25.0]), np.array([0, 10, 20, 30])), dtype=float)
expect(np.allclose(on, [0.02, 0.04, 0.04]), "A value on an edge belongs to the bar on its right, and only to that one. Count with x >= a and x < b.")
y = np.random.default_rng(seed=8).standard_normal(500)
g = np.array([-6.0, -1.5, -0.5, 0.0, 0.25, 1.0, 6.0])
area = np.sum(np.asarray(bar_heights(y, g)) * np.diff(g))
expect(abs(area - 1) < 1e-9, f"For other data and edges the area should be 1. Yours is {area:.3f}.")`,
  solution: String.raw`import numpy as np


def bar_heights(x, edges):
    """Heights of a histogram with a total area of 1. There is one bar
    between each pair of neighbouring edges. Bars may differ in width."""
    left, right = edges[:-1], edges[1:]
    counts = np.array([((x >= a) & (x < b)).sum()
                       for a, b in zip(left, right)])
    return counts / (len(x) * (right - left))


waits = np.array([2, 4, 5, 7, 9, 12, 15, 18, 25, 38])
print(bar_heights(waits, np.array([0, 10, 20, 40])))`,
};

export const cells = { pictures, check, sensitivity, fit, exercise };
