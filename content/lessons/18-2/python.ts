import type { Cell } from "@/lib/python/types";

const best: Cell = {
  id: "18.2/best",
  title: "The best mix of four funds",
  prints: ["Best mix       19%  56%  14%  11%   0.403", "Equal weights  25%  25%  25%  25%   0.373", "careful: 62%"],
  code: String.raw`import numpy as np

names = ["shares", "bonds", "property", "metals"]
mean = np.array([7.0, 3.5, 6.5, 4.0])       # made-up averages, % a year
vol = np.array([16.0, 6.0, 14.0, 15.0])     # volatilities, % a year
link = np.array([[1.0, 0.1, 0.8, 0.1],
                 [0.1, 1.0, 0.2, 0.0],
                 [0.8, 0.2, 1.0, 0.1],
                 [0.1, 0.0, 0.1, 1.0]])     # correlations
cov = np.outer(vol, vol) * link             # %² a year
cash = 2.0

def best_mix(mean, cov, cash):
    """Fully invested mix with the best average above cash per risk."""
    x = np.linalg.solve(cov, mean - cash)
    return x / x.sum()

def ratio(w, mean, cov, cash):
    """Average above cash for one unit of volatility. Weights sum to 1."""
    return (w @ mean - cash) / np.sqrt(w @ cov @ w)

top = best_mix(mean, cov, cash)
print(f"{'':<14}" + "  ".join(f"{n[:4]:>3}" for n in names) + "  ratio")
for name, w in (("Best mix", top), ("Equal weights", np.full(4, 0.25))):
    print(f"{name:<14} " + "  ".join(f"{v:3.0%}" for v in w)
          + f"   {ratio(w, mean, cov, cash):.3f}")

# How much of it? Best volatility = ratio / risk aversion (18.1)
top_vol = np.sqrt(top @ cov @ top)
S = ratio(top, mean, cov, cash)
print(f"The best mix: average {top @ mean:.2f}%, volatility {top_vol:.2f}%")
for client, gamma in (("careful", 10), ("bold", 4)):
    share = 100 * S / gamma / top_vol       # 100: volatilities are in %
    print(f"{client}: {share:.0%} of the money in the mix, "
          f"{1 - share:.0%} in cash")`,
};

const check: Cell = {
  id: "18.2/check",
  title: "Can anything beat the formula?",
  prints: ["Best of 300,000 random mixes", "Largest error of the curve", "All passed: True"],
  code: String.raw`from scipy.optimize import minimize

rng = np.random.default_rng(seed=182)
# 1. Random mixes, long and short, that add up to 1
w = rng.normal(0.25, 0.5, size=(300_000, 4))
w /= w.sum(axis=1, keepdims=True)
risk = np.sqrt(np.einsum("ij,jk,ik->i", w, cov, w))
found = ((w @ mean - cash) / risk).max()
print(f"Best of 300,000 random mixes: {found:.5f}, formula {S:.5f}")

# 2. The lowest risk for a target average: formula against a search
one = np.ones(4)
a, b, c = (one @ np.linalg.solve(cov, one), one @ np.linalg.solve(cov, mean),
           mean @ np.linalg.solve(cov, mean))
d = a * c - b**2
def lowest(m):
    """Lowest volatility of a mix without cash that has the average m."""
    return np.sqrt(1 / a + a / d * (m - b / a)**2)

worst = 0
for m in (3.0, 4.0, 5.0, 6.0, 7.0, 8.0):
    rules = [{"type": "eq", "fun": lambda w: w.sum() - 1},
             {"type": "eq", "fun": lambda w, m=m: w @ mean - m}]
    out = minimize(lambda w: w @ cov @ w, np.full(4, 0.25), method="SLSQP",
                   constraints=rules, options={"ftol": 1e-12})
    worst = max(worst, abs(np.sqrt(out.fun) - lowest(m)))
print(f"Largest error of the curve: {worst:.7f} points of volatility")

# 3. Two funds are enough: build the mix for 6% from those for 3% and 8%
def frontier(m):
    x = (c - b * m) * np.linalg.solve(cov, one)
    return (x + (a * m - b) * np.linalg.solve(cov, mean)) / d
gap = np.abs(frontier(6) - (0.4 * frontier(3) + 0.6 * frontier(8))).max()
print(f"Mix for 6% against 40% of that for 3% and 60% of that for 8%: "
      f"{gap:.1e}")
print("All passed:", bool(found <= S and worst < 1e-3 and gap < 1e-12))`,
};

const sensitivity: Cell = {
  id: "18.2/sensitivity",
  title: "Move each input by the error of ten years",
  prints: ["average of property", "volatility of property", "correlation"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

years = 10
error = {                                   # one standard error each
    "average of property": vol[2] / np.sqrt(years),
    "volatility of property": vol[2] / np.sqrt(2 * 12 * years),
    "correlation with shares": (1 - link[0, 2]**2) / np.sqrt(12 * years),
}

def with_change(name, step):
    """Best mix if one input is wrong by step. All others stay."""
    m, v, k = mean.copy(), vol.copy(), link.copy()
    if name.startswith("average"):
        m[2] += step
    elif name.startswith("volatility"):
        v[2] += step
    else:
        k[0, 2] = k[2, 0] = k[0, 2] + step
    return best_mix(m, np.outer(v, v) * k, cash)

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.3), sharey=True)
for ax, (name, se) in zip(axes, error.items()):
    steps = np.linspace(-se, se, 41)
    paths = np.array([with_change(name, s) for s in steps])
    ax.plot(steps, paths[:, 0], color="C0", label="shares")
    ax.plot(steps, paths[:, 2], color="C1", label="property")
    ax.axhline(0, color="C4", linewidth=1)
    ax.set_xlabel(f"error in the {name}", fontsize=8)
    quality = min(ratio(paths[0], mean, cov, cash),
                  ratio(paths[-1], mean, cov, cash))
    rows.append([name, round(se, 3), paths[0, 2], paths[-1, 2], quality])
axes[0].set_ylabel("Weight in the best mix")
axes[0].legend(fontsize=8)
plt.tight_layout()
plt.show()

columns = ["input", "one error", "property, low", "property, high",
           "true ratio, worst"]
print(pd.DataFrame(rows, columns=columns).round(3).to_string(index=False))
print(f"True ratio of the best mix: {S:.3f}")`,
};

const fit: Cell = {
  id: "18.2/fit",
  title: "Ten years of data, one best mix",
  prints: ["SYNTHETIC", "long and short: ratio on paper 0.51, in truth 0.21", "in truth 0.29", "Worst month"],
  code: String.raw`# SYNTHETIC monthly returns, not real ones, from the table above. A small
# part of the months are wild, so the returns are not normal.
maker = np.random.default_rng(seed=5)
months = 12 * years
wild = np.where(maker.random(months) < 0.05, 2.6, 1.0)
wild /= np.sqrt(0.95 + 0.05 * 2.6**2)       # keeps the volatility right
root = np.linalg.cholesky(cov / 12)
data = mean / 12 + (maker.normal(size=(months, 4)) @ root.T) * wild[:, None]
print(f"SYNTHETIC: {months} months of four funds, true ratio {S:.3f}")

def no_short(m, k, cash):
    """Best mix with weights of zero or more: solve the convex problem
    'half the variance minus the average above cash' and rescale."""
    out = minimize(lambda x: x @ k @ x / 2 - x @ (m - cash), np.full(4, .01),
                   jac=lambda x: k @ x - (m - cash), method="SLSQP",
                   bounds=[(0, None)] * 4, options={"ftol": 1e-13})
    # if nothing beats cash, stay equal
    return out.x / out.x.sum() if out.x.sum() > 1e-8 else np.full(4, .25)

def report(days, rule):
    m, k = 12 * days.mean(axis=0), 12 * np.cov(days.T)
    w = rule(m, k, cash)
    return w, ratio(w, m, k, cash), ratio(w, mean, cov, cash)

m, k = 12 * data.mean(axis=0), 12 * np.cov(data.T)
print("Averages from the data:", m.round(1), " true:", mean)
redraw = np.random.default_rng(seed=6)
picks = redraw.integers(0, months, size=(400, months))
for name, rule in (("long and short", best_mix),
                   ("no short positions", no_short)):
    w, paper, truth = report(data, rule)
    again = np.array([report(data[p], rule)[0] for p in picks])
    low, high = np.percentile(again, [5, 95], axis=0)
    print(f"\n{name}: ratio on paper {paper:.2f}, in truth {truth:.2f}")
    for i, n in enumerate(names):
        print(f"  {n:<9}{w[i]:6.0%}   90% range {low[i]:6.0%} "
              f"to {high[i]:5.0%}   true best {top[i]:4.0%}")

others = []                                 # 2,000 other histories
for _ in range(2000):
    big = np.where(redraw.random(months) < 0.05, 2.6, 1.0)
    big = big / np.sqrt(0.95 + 0.05 * 2.6**2)
    days = mean / 12 + redraw.normal(size=(months, 4)) @ root.T * big[:, None]
    others.append(report(days, best_mix)[2])
even = ratio(np.full(4, 0.25), mean, cov, cash)
print(f"\n2,000 other histories, long and short: middle true ratio "
      f"{np.median(others):.2f},\n  below equal weights ({even:.2f}) in "
      f"{np.mean(np.array(others) < even):.0%} of them")

held = data @ np.full(4, 0.25)
z = (held.min() - held.mean()) / held.std(ddof=1)
print(f"\nWorst month of equal weights: {held.min():.1f}%, "
      f"{-z:.1f} standard deviations below its average")`,
};

const yours: Cell = {
  id: "18.2/yours",
  title: "Your turn: tangency_mix",
  code: String.raw`import numpy as np

def tangency_mix(mean, cov, cash):
    """Weights, adding up to 1, with the best average above cash per unit
    of volatility. Give back None if no such mix exists."""
    raise NotImplementedError


mean = np.array([9.0, 6.0])                    # tomatoes, cabbage
cov = np.array([[36.0, -9.0], [-9.0, 9.0]])
print("Rent 3:", tangency_mix(mean, cov, 3.0))
print("Rent 7:", tangency_mix(mean, cov, 7.0))`,
  check: String.raw`import numpy as np
mean = np.array([9.0, 6.0])
cov = np.array([[36.0, -9.0], [-9.0, 9.0]])
w = tangency_mix(mean, cov, 3.0)
expect(w is not None, "For a rent of 3 a best mix exists. Your function gives back None. Does it end with a return line?")
w = np.asarray(w, dtype=float)
expect(w.shape == (2,), f"Give back one weight for each crop. Yours has the shape {w.shape}.")
expect(not np.allclose(w, np.linalg.solve(cov, mean) / np.linalg.solve(cov, mean).sum()), "You used the averages. Subtract the rent first: only the average above cash counts.")
expect(not np.allclose(w, [2 / 7, 5 / 7]), "That is the mix with the lowest risk. The averages are missing.")
expect(abs(w.sum() - 1) < 1e-9, f"The weights must add up to 1. Yours add up to {w.sum():.3f}.")
expect(np.allclose(w, [1 / 3, 2 / 3]), "Not yet. Solve cov · x = mean - cash, then divide x by its sum.")
C = np.array([[256.0, 9.6, 179.2], [9.6, 36.0, 16.8], [179.2, 16.8, 196.0]])
m = np.array([7.0, 3.5, 5.0])
y = np.linalg.solve(C, m - 2)
z = (m - 2) / np.diag(C)
out = tangency_mix(m, C, 2.0)
expect(out is None or not np.allclose(out, z / z.sum()), "You divided by the variances only. For the two crops that gives the right answer by accident. The covariances matter too: solve with the whole table.")
expect(out is not None, "It gives None for three funds with cash at 2%. A best mix exists there, with one negative weight. Only the sum of the raw weights decides.")
expect(np.allclose(out, y / y.sum()), "It works for two crops and not for three funds, where one weight is negative. Short positions are allowed here.")
expect(tangency_mix(mean, cov, 7.0) is None, "With a rent of 7 the safest mix (6.86 on average) earns less than the rent. Then no best mix without cash exists. The sum of the raw weights tells you: it must be above zero.")
low = tangency_mix(np.array([9.0, 2.0]), cov, 3.0)
expect(low is not None and np.allclose(low, [5 / 7, 2 / 7]), "A crop that earns less than the rent can still belong to the best mix, because it lowers the risk. Do not look at single averages. Only the sum of the raw weights decides.")
expect(tangency_mix(np.array([5.0, 5.0]), cov, 5.0) is None, "If no fund earns more than cash, all raw weights are zero and cannot be divided by their sum.")`,
  solution: String.raw`import numpy as np

def tangency_mix(mean, cov, cash):
    """Weights, adding up to 1, with the best average above cash per unit
    of volatility. Give back None if no such mix exists."""
    x = np.linalg.solve(cov, np.asarray(mean) - cash)
    if x.sum() <= 1e-12:                       # the line never touches
        return None
    return x / x.sum()


mean = np.array([9.0, 6.0])                    # tomatoes, cabbage
cov = np.array([[36.0, -9.0], [-9.0, 9.0]])
print("Rent 3:", tangency_mix(mean, cov, 3.0))
print("Rent 7:", tangency_mix(mean, cov, 7.0))`,
};

export const cells = { best, check, sensitivity, fit, yours };
