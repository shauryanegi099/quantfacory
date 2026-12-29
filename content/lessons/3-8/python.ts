import type { Cell } from "@/lib/python/types";

const curve: Cell = {
  id: "3.8/curve",
  title: "The directions of a yield curve, and the risk of a hedge",
  prints: ["84.1%", "99.4%", "Hedged with the 2-year: 4.84"],
  code: String.raw`import numpy as np

years = np.array([0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30])
place = 2 * np.log(years / 0.5) / np.log(60) - 1    # -1 short, +1 long

def table(level=5.0, slope=3.0, bend=1.5, link=-0.3, noise=0.5):
    """Covariances of the daily changes, in basis points squared. Made up."""
    shapes = np.column_stack([np.ones(10), place, 1 - 2 * place**2])
    size = np.diag([level**2, slope**2, bend**2])
    size[0, 1] = size[1, 0] = link * level * slope
    return shapes @ size @ shapes.T + noise**2 * np.eye(10)

def directions(cov):
    """Eigenvalues, the largest first, and own directions as columns."""
    values, vectors = np.linalg.eigh(cov)           # eigh: smallest first
    values, vectors = values[::-1], vectors[:, ::-1]
    return values, vectors * np.sign(vectors[-1])   # a sign has no meaning

cov = table()
values, vectors = directions(cov)
share = values / values.sum()
print("Share of all movement:", *[f"{s:.1%}" for s in share[:4]])
print(f"First three together: {share[:3].sum():.1%}")

# Money per basis point: +1 in the 30-year, -1 in a hedge
risk = lambda h: np.sqrt(h @ cov @ h)
bond = np.eye(10)[9]
hedged = bond - np.eye(10)[2]
print(f"30-year alone: {risk(bond):.2f} a day")
print(f"Hedged with the 2-year: {risk(hedged):.2f} a day")
part = values * (vectors.T @ hedged)**2 / risk(hedged)**2
print("Of that variance:",
      *[f"direction {k + 1} {part[k]:.0%}" for k in range(3)])`,
};

const check: Cell = {
  id: "3.8/check",
  title: "Three checks: rebuild, search, simulate",
  prints: ["Rebuilt", "Best of 200,000 random directions", "All passed: True"],
  code: String.raw`# 1. The directions stand at right angles, and they rebuild the table
right = np.abs(vectors.T @ vectors - np.eye(10)).max()
rebuilt = np.abs(vectors @ np.diag(values) @ vectors.T - cov).max()
print(f"Right angles: error {right:.0e}. Rebuilt table: error {rebuilt:.0e}")
good = right < 1e-12 and rebuilt < 1e-10

# 2. No other direction of length 1 moves more
rng = np.random.default_rng(seed=38)
tries = rng.normal(size=(200_000, 10))
tries /= np.linalg.norm(tries, axis=1, keepdims=True)
moves = np.sum(tries @ cov * tries, axis=1)
print(f"Best of 200,000 random directions: {moves.max():.1f}. "
      f"First eigenvalue: {values[0]:.1f}")
good = good and moves.max() < values[0]

# 3. Simulate days and measure everything on them
days = rng.multivariate_normal(np.zeros(10), cov, size=200_000)
scores = days @ vectors
print("Variance along the directions:",
      *[f"{v:.1f}" for v in scores.var(axis=0)[:3]], "against",
      *[f"{v:.1f}" for v in values[:3]])
link = np.corrcoef(scores[:, :3].T)
print(f"Largest correlation between two scores: "
      f"{np.abs(link - np.eye(3)).max():.3f}")
print(f"Hedged position: {np.std(days @ hedged):.2f} a day")
good = good and np.allclose(scores.var(axis=0), values, rtol=0.02)
good = good and abs(np.std(days @ hedged) - risk(hedged)) < 0.05
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "3.8/sensitivity",
  title: "What decides how good the hedge is?",
  prints: ["size of the slope", "maturity of the hedge"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def left_over(hedge=2, **inputs):
    """Risk of the hedged 30-year, as a share of the risk without a hedge."""
    c = table(**inputs)
    h = bond - bond_at(hedge)
    return np.sqrt(h @ c @ h / c[9, 9])

bond_at = lambda y: (years == y).astype(float)
ranges = {
    "size of the level": ("level", np.linspace(2, 10, 9)),
    "size of the slope": ("slope", np.linspace(0, 6, 9)),
    "size of the bend": ("bend", np.linspace(0, 3, 9)),
    "link of level and slope": ("link", np.linspace(-0.6, 0.6, 9)),
    "maturity of the hedge": ("hedge", years[1:9]),
}
rows = []
fig, axes = plt.subplots(1, 5, figsize=(12, 3), sharey=True)
for ax, (name, (key, inputs)) in zip(axes, ranges.items()):
    left = [left_over(**{key: v}) for v in inputs]
    ax.plot(inputs, left, color="C2", marker="o", markersize=3)
    ax.axhline(1, color="C1", linestyle="--")       # no hedge at all
    ax.set_xlabel(name)
    rows.append([name, inputs[0], inputs[-1], left[0], left[-1]])
axes[0].set_ylabel("Risk left, 1 = no hedge")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "left at low", "left at high"]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "3.8/fit",
  title: "Directions from 250 days, tested on the next 250",
  prints: ["SYNTHETIC", "Two hedges", "forecast"],
  code: String.raw`# SYNTHETIC yields, not real ones. Two things differ from the model: some
# days are wild for all rates, and in the second year the slope moves more.
maker = np.random.default_rng(seed=8)
def year_of_days(slope):
    calm = maker.multivariate_normal(np.zeros(10), table(slope=slope), 250)
    wild = np.sqrt(3 / maker.chisquare(5, size=(250, 1)))
    return calm * wild
first, second = year_of_days(3.0), year_of_days(4.5)
print("SYNTHETIC: two years of 250 days, ten maturities")

estimate = np.cov(first.T)
own, shapes = directions(estimate)

# How sure is that? Draw whole days again, so that ten rates stay together
again = [directions(np.cov(first[maker.integers(0, 250, 250)].T))
         for _ in range(500)]
shares = np.array([o[:3] / o.sum() for o, _ in again])
low, high = np.quantile(shares, [0.025, 0.975], axis=0)
later = np.var(second @ shapes, axis=0) / np.var(second, axis=0).sum()
for k in range(3):
    print(f"Direction {k + 1}: {own[k] / own.sum():.1%} of the first year "
          f"({low[k]:.1%} to {high[k]:.1%}), {later[k]:.1%} of the second")

# Hedge the 30-year with 2 and 10 years: no exposure to directions 1 and 2
tools = [2, 6]
amount = np.linalg.solve(shapes[tools, :2].T, -shapes[9, :2])
two = bond.copy()
two[tools] = amount
print(f"Two hedges: {amount[0]:+.2f} in 2 years, {amount[1]:+.2f} in 10 years")
for name, h in (("no hedge", bond), ("2-year", hedged), ("two hedges", two)):
    forecast = np.sqrt(h @ estimate @ h)
    print(f"{name:<11} forecast {forecast:.2f}, "
          f"second year {np.std(second @ h, ddof=1):.2f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
truth = directions(table())[1]
for k, color in enumerate(["C0", "C1", "C2"]):
    axes[0].plot(range(10), shapes[:, k], color=color, marker="o", markersize=4,
                 label=f"direction {k + 1}")
    axes[0].plot(range(10), truth[:, k], color=color, linestyle="--")
axes[0].set_xticks(range(10), [f"{y:g}" for y in years])
axes[0].set_xlabel("Maturity, years. Dashed: the truth")
axes[0].legend(fontsize=8)
axes[1].plot(np.cumsum(np.concatenate([first, second]) @ hedged), color="C1",
             label="hedged with the 2-year")
axes[1].plot(np.cumsum(np.concatenate([first, second]) @ two), color="C2",
             label="two hedges")
axes[1].axvline(250, color="C4", linestyle="--")
axes[1].set_xlabel("Day")
axes[1].set_ylabel("Result, summed up")
axes[1].legend(fontsize=8)
plt.tight_layout()
plt.show()`,
};

const rebuild: Cell = {
  id: "3.8/rebuild",
  title: "Your turn: rebuild",
  code: String.raw`import numpy as np

def rebuild(days, k):
    """The same days, with only the k strongest directions kept.
    days has one row for each day and one column for each rate."""
    raise NotImplementedError


rng = np.random.default_rng(seed=5)
days = 2 + rng.normal(size=(300, 1)) * [3, 4] + rng.normal(size=(300, 2))
print(rebuild(days, 1)[:3].round(2))`,
  check: String.raw`import numpy as np
rng = np.random.default_rng(seed=9)
days = 7 + rng.normal(size=(400, 2)) @ np.array([[3.0, 4.0, 1.0], [1.0, 0.0, -2.0]])
days = days + 0.5 * rng.normal(size=(400, 3)) + np.array([0, 5, -3])
m = days.mean(axis=0)
w, v = np.linalg.eigh(np.cov(days.T))
def right(k, d=days):
    a = d.mean(axis=0)
    x, y = np.linalg.eigh(np.cov(d.T))
    y = y[:, ::-1][:, :k]
    return a + (d - a) @ y @ y.T
out = rebuild(days, 1)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape != (400, 1) and out.shape != (400,), "Those are the scores, one number a day. Multiply them by the direction again to get rates.")
expect(out.shape == days.shape, f"The answer needs the shape {days.shape}, like the days. Yours is {out.shape}.")
small = v[:, :1]
expect(not np.allclose(out, m + (days - m) @ small @ small.T), "That keeps the weakest direction. eigh gives the smallest eigenvalue first.")
big = v[:, -1:]
expect(not np.allclose(out, (days - m) @ big @ big.T), "Add the average of each rate back at the end.")
expect(not np.allclose(out, days @ big @ big.T), "Subtract the average of each rate first, and add it back at the end.")
expect(np.allclose(out, right(1), atol=1e-6), "Not yet. Subtract the averages, multiply by the strongest direction, multiply back, and add the averages.")
expect(np.allclose(rebuild(days, 2), right(2), atol=1e-6), "It works for one direction and fails for two. Do you use k?")
expect(np.allclose(rebuild(days, 3), days, atol=1e-6), "With all three directions the days must come back unchanged.")`,
  solution: String.raw`import numpy as np

def rebuild(days, k):
    """The same days, with only the k strongest directions kept.
    days has one row for each day and one column for each rate."""
    average = days.mean(axis=0)
    values, vectors = np.linalg.eigh(np.cov(days.T))
    best = vectors[:, ::-1][:, :k]              # the k largest, as columns
    scores = (days - average) @ best            # k numbers for each day
    return average + scores @ best.T


rng = np.random.default_rng(seed=5)
days = 2 + rng.normal(size=(300, 1)) * [3, 4] + rng.normal(size=(300, 2))
print(rebuild(days, 1)[:3].round(2))`,
};

export const cells = { curve, check, sensitivity, fit, rebuild };
