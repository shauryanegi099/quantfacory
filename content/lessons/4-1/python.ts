import type { Cell } from "@/lib/python/types";

const walk: Cell = {
  id: "4.1/walk",
  title: "Five thousand pairs of equal funds",
  prints: ["Pairs in which one fund leads 85% of the days or more", "The leader is no better than the other fund"],
  code: String.raw`import numpy as np

n = 1000                 # days
p = 0.50                 # chance that fund A has the better day
pairs = 5000             # pairs of funds, all with the same p

rng = np.random.default_rng(seed=41)
steps = np.where(rng.random((pairs, n)) < p, 1, -1)
S = steps.cumsum(axis=1)               # days won minus days lost, so far
print("First pair, days 1 to 10:", S[0, :10])

# A day counts for the fund that leads after it, or, if the score is
# then level, for the fund that led before it.
before = np.column_stack([np.zeros(pairs, int), S[:, :-1]])
share = (S + before > 0).mean(axis=1)  # share of the days on which A leads
longer = np.maximum(share, 1 - share)  # the same for the fund that leads more

print(f"Typical gap after {n:,} days: {S[:, -1].std():.1f}")
print("Pairs in which one fund leads 85% of the days or more: "
      f"{(longer >= 0.85).mean():.0%}")
print("The leader is no better than the other fund. All have p = 0.50")`,
};

const check: Cell = {
  id: "4.1/check",
  title: "Three checks against exact results",
  prints: ["All 4,096 walks of 12 steps. Largest error: 0.0e+00", "exact 24.25", "exact 31.62"],
  code: String.raw`from itertools import product
from math import comb

def level(m):
    """Chance that a fair walk is level after 2m steps."""
    return comb(2 * m, m) / 4**m

# Check 1: the size of the gap is the square root of n
gap = S[:, -1]
se = gap.std() / np.sqrt(2 * pairs)
print(f"Typical gap      {gap.std():6.2f}, exact {np.sqrt(n):.2f}, "
      f"{(gap.std() - np.sqrt(n)) / se:+.1f} SE")

# Check 2: how often the score is level
ties = (S == 0).sum(axis=1)
exact = (n + 1) * level(n // 2) - 1
se = ties.std() / np.sqrt(pairs)
print(f"Ties             {ties.mean():6.2f}, exact {exact:.2f}, "
      f"{(ties.mean() - exact) / se:+.1f} SE")

# Check 3: the law of the lead, on every possible walk of 12 steps
m = 6
all_walks = np.array(list(product([1, -1], repeat=2 * m))).cumsum(axis=1)
earlier = np.column_stack([np.zeros(len(all_walks), int), all_walks[:, :-1]])
led = (all_walks + earlier > 0).sum(axis=1)
counted = np.array([(led == 2 * k).mean() for k in range(m + 1)])
formula = np.array([level(k) * level(m - k) for k in range(m + 1)])
print("Leads for 0, 2, ..., 12 of 12 steps:", counted.round(3))
print(f"All {len(all_walks):,} walks of 12 steps. "
      f"Largest error: {np.abs(counted - formula).max():.1e}")`,
};

const sensitivity: Cell = {
  id: "4.1/sensitivity",
  title: "When can you see which fund is better?",
  prints: ["better fund not ahead", "days for 98%"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def not_ahead(p, n):
    """Chance that the better fund is behind or level after n days."""
    k = np.arange(1, n // 2 + 1)       # it won at most half of the days
    # From k-1 wins to k wins, the chance is multiplied by this factor.
    # Logs keep the tiny numbers from turning into 0.
    factor = np.log((n - k + 1) / k * p / (1 - p))
    return np.exp(n * np.log(1 - p) + np.append(0, factor.cumsum())).sum()

edges = [0.51, 0.52, 0.53, 0.55]
days = np.arange(20, 5001, 20)      # even numbers, so that a tie is possible

fig, ax = plt.subplots(figsize=(7, 3.8))
for p_better, shade in zip(edges, [0.3, 0.5, 0.75, 1.0]):
    ax.plot(days, [not_ahead(p_better, n_days) for n_days in days],
            color="C0", alpha=shade, label=f"wins {p_better:.0%}")
ax.set_xlabel("Days")
ax.set_ylabel("Chance: better fund not ahead")
ax.set_ylim(0, 0.6)
ax.legend()
plt.show()

rows = []
for p_better in edges:
    enough = 4 * 4 * p_better * (1 - p_better) / (2 * p_better - 1)**2
    rows.append([f"{p_better:.0%}", not_ahead(p_better, 250),
                 not_ahead(p_better, 1000), int(round(enough, -1))])
names = ["better fund wins", "250 days", "1,000 days", "days for 98%"]
print("Chance that you see the better fund not ahead:")
print(pd.DataFrame(rows, columns=names).round(3).to_string(index=False))`,
};

const fit: Cell = {
  id: "4.1/fit",
  title: "Is a price a random walk?",
  prints: ["SYNTHETIC", "20 days", "Size of the moves"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = np.diff(np.log(prices))
    print(f"Your file: {len(r):,} daily moves")
else:
    # SYNTHETIC moves, not a real market: 8 years, no drift, no memory in
    # the direction. But the size of the moves comes in waves.
    maker = np.random.default_rng(seed=14)
    z = maker.standard_normal((2, 2000))
    wave = np.zeros(2000)
    for t in range(1, 2000):
        wave[t] = 0.96 * wave[t - 1] + 0.16 * z[0, t]
    r = 0.01 * np.exp(wave - 0.32) * z[1]
    print("SYNTHETIC daily moves, 8 years")

def variance_ratio(x, k):
    """Variance of k-day moves over k times the variance of one-day moves."""
    path = np.concatenate([[0], np.cumsum(x - x.mean())])
    return np.mean((path[k:] - path[:-k])**2) / (k * x.var())

def link(x):
    """Correlation of the size of a move with the size of the one before."""
    size = np.abs(x)
    return np.corrcoef(size[1:], size[:-1])[0, 1]

# What would a walk give? Shuffle the days: same moves, no memory at all.
mixer = np.random.default_rng(seed=5)
shuffled = [mixer.permutation(r) for _ in range(400)]

print(f"One day: typical move {r.std():.2%}")
horizons = [5, 20, 60]
for k in horizons:
    ratio = variance_ratio(r, k)
    low, high = np.quantile([variance_ratio(s, k) for s in shuffled],
                            [0.025, 0.975])
    print(f"{k:>2} days: rule {r.std() * np.sqrt(k):6.2%}, "
          f"measured {r.std() * np.sqrt(k * ratio):6.2%}, "
          f"ratio {ratio:.2f} (walk: {low:.2f} to {high:.2f})")
low, high = np.quantile([link(s) for s in shuffled], [0.025, 0.975])
print(f"Size of the moves, link with the day before: {link(r):.2f} "
      f"(walk: {low:.2f} to {high:.2f})")

ks = np.arange(1, 61)
fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
axes[0].plot(ks, [1e4 * k * r.var() * variance_ratio(r, k) for k in ks],
             "o", color="C1", markersize=3, label="Measured")
axes[0].plot(ks, 1e4 * ks * r.var(), color="C2", label="Random walk")
axes[0].set_xlabel("Days")
axes[0].set_ylabel("Variance of the move, %²")
axes[0].legend()
axes[1].bar(np.arange(len(r)), 100 * np.abs(r), width=1.5, color="C1")
axes[1].set_xlabel("Day")
axes[1].set_ylabel("Size of the move, %")
plt.tight_layout()
plt.show()`,
};

const changes: Cell = {
  id: "4.1/changes",
  title: "Your turn: lead_changes",
  code: String.raw`import numpy as np

def lead_changes(results):
    """results holds +1 for a win and -1 for a loss, in order.
    Returns how often the lead passes from one side to the other."""
    raise NotImplementedError


evening = [1, -1, -1, 1, 1, -1, 1, 1]
print("Lead changes:", lead_changes(evening))`,
  check: String.raw`import numpy as np
out = lead_changes([1, -1, -1, 1, 1, -1, 1, 1])
expect(out is not None, "lead_changes gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Return one number: how many lead changes there were.")
expect(out != 4, "You counted how often the result changed from a win to a loss or back. Add up the results first, and look at the score.")
expect(out != 3, "You counted the ties. After a tie, the old leader may go ahead again, and then nothing has changed.")
expect(out != 6, "You counted a step into a tie and a step out of it as changes. Nobody leads at 0, so leave the zeros out before you compare.")
expect(out != 0, "You compared neighbouring scores. The score cannot jump from +1 to -1. It passes through 0, so leave the zeros out first.")
expect(out == 2, f"The score runs 1, 0, -1, 0, 1, 0, 1, 2. The lead changes twice. Yours gives {out}.")
expect(lead_changes([1, -1, 1, -1, 1]) == 0, "With results 1, -1, 1, -1, 1 the score is 1, 0, 1, 0, 1. The same side leads all the time, so the answer is 0.")
expect(lead_changes([-1, 1, 1]) == 1, "With results -1, 1, 1 the score is -1, 0, 1, and the lead changes once.")
rng = np.random.default_rng(3)
average = np.mean([lead_changes(rng.choice([1, -1], size=100)) for _ in range(3000)])
expect(abs(average - 3.48) < 0.25, f"Over many fair games of 100 steps the average is about 3.5. Yours is {average:.2f}.")`,
  solution: String.raw`import numpy as np

def lead_changes(results):
    """results holds +1 for a win and -1 for a loss, in order.
    Returns how often the lead passes from one side to the other."""
    score = np.cumsum(results)
    leader = np.sign(score[score != 0])         # who leads, without the ties
    return int(np.sum(leader[1:] != leader[:-1]))


evening = [1, -1, -1, 1, 1, -1, 1, 1]
print("Lead changes:", lead_changes(evening))`,
};

export const cells = { walk, check, sensitivity, fit, changes };
