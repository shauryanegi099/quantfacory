import type { Cell } from "@/lib/python/types";

const best: Cell = {
  id: "2.15/best",
  title: "Two hundred strategies made of pure luck",
  prints: ["The best Sharpe ratio is", "On its own", "Best of 200", "Hurdle"],
  code: String.raw`import numpy as np
from scipy import stats

rng = np.random.default_rng(seed=5)
n, years, days = 200, 5, 252
chance = 0.05

# Daily returns with a true average of 0: nobody has any skill
daily = 0.01 * rng.standard_normal((n, years * days))
# Average over spread for each row. The root of 252 makes it a yearly ratio.
sharpe = daily.mean(axis=1) / daily.std(axis=1, ddof=1) * np.sqrt(days)

top = sharpe.max()
print(f"The best Sharpe ratio is {top:.2f}")

# How surprising is that? z counts standard errors.
z = top * np.sqrt(years)
alone = 1 - stats.norm.cdf(z)
of_all = 1 - stats.norm.cdf(z) ** n
print(f"On its own: luck does this 1 time in {1 / alone:,.0f}")
print(f"Best of {n}: luck does this 1 time in {1 / of_all:,.1f}")

# The Sharpe ratio that the best of n passes by luck 1 time in 20
hurdle = stats.norm.ppf((1 - chance) ** (1 / n)) / np.sqrt(years)
single = stats.norm.ppf(1 - chance) / np.sqrt(years)
print(f"\nHurdle for one strategy:  {single:.2f}")
print(f"Hurdle for the best of {n}: {hurdle:.2f}")`,
};

const check: Cell = {
  id: "2.15/check",
  title: "Does the best of 200 really pass it 1 time in 20?",
  prints: ["Check 1.", "Check 2. Hurdle for one strategy", "standard errors"],
  code: String.raw`# Check 1: repeat the whole search 10,000 times. For normal returns the
# score z follows Student's t, so we can draw the scores directly.
rounds = 10_000
rng = np.random.default_rng(seed=21)
t_draws = rng.standard_t(years * days - 1, size=(rounds, n))
best_ones = t_draws.max(axis=1) / np.sqrt(years)
passed = np.mean(best_ones > hurdle)
error = np.sqrt(chance * (1 - chance) / rounds)
print(f"Check 1. The best passes {hurdle:.2f} in {passed:.1%} of searches")
print(f"         {(passed - chance) / error:+.1f} standard errors from 5%")
print(f"         Average of the best: {best_ones.mean():.2f}")

# Check 2: with one strategy there is nothing to correct
one = stats.norm.ppf((1 - chance) ** (1 / 1)) / np.sqrt(years)
print(f"Check 2. Hurdle for one strategy: {one:.3f}, usual rule {single:.3f}")

# Check 3: a simple rule, chance / n for each one, must be a bit stricter
simple = stats.norm.ppf(1 - chance / n) / np.sqrt(years)
print(f"Check 3. Hurdle from chance / n: {simple:.3f}, exact {hurdle:.3f}")`,
};

const sensitivity: Cell = {
  id: "2.15/sensitivity",
  title: "Tries, years, and strategies that resemble each other",
  prints: ["years of data", "0.9"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ns = np.unique(np.geomspace(1, 10_000, 60).astype(int))
z_n = stats.norm.ppf((1 - chance) ** (1 / ns))

fig, axes = plt.subplots(1, 2, figsize=(10, 3.8))
for y, style in [(1, "C1"), (3, "C2"), (5, "C0"), (10, "C0--")]:
    axes[0].plot(ns, z_n / np.sqrt(y), style, label=f"{y} years")
axes[0].set_xscale("log")
axes[0].set_xlabel("Strategies tried")
axes[0].set_ylabel("Sharpe ratio needed")
axes[0].legend()

# Strategies that share a part of their results. rho is their correlation.
rows = []
rng = np.random.default_rng(seed=22)
for rho, colour in [(0.0, "C0"), (0.5, "C2"), (0.9, "C1")]:
    shared = rng.standard_normal((8_000, 1))
    own = rng.standard_normal((8_000, n))
    tops = (np.sqrt(rho) * shared + np.sqrt(1 - rho) * own).max(axis=1)
    tops = tops / np.sqrt(years)
    axes[1].hist(tops, bins=60, density=True, color=colour, alpha=0.5,
                 label=f"correlation {rho}")
    rows.append([rho, tops.mean(), np.quantile(tops, 0.95),
                 np.mean(tops > hurdle)])
axes[1].axvline(hurdle, color="black", linestyle="--", linewidth=1)
axes[1].set_xlabel("Best Sharpe ratio of 200")
axes[1].set_ylabel("Density")
axes[1].legend()
plt.tight_layout()
plt.show()

print("Best of 200 with 5 years of data")
columns = ["correlation", "average", "true 5% hurdle", "passes ours"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.15/fit",
  title: "One good strategy among 199 useless ones",
  prints: ["SYNTHETIC", "picks the good one", "next 5 years"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC strategies, not real ones: 199 have no skill, and number 0
# has a true Sharpe ratio of 0.8, which is good. 5 years to choose,
# then 5 new years to see what we have chosen.
maker = np.random.default_rng(seed=21)
searches = 5_000
truth = np.zeros(n)
truth[0] = 0.8

noise = 1 / np.sqrt(years)
first = truth + noise * maker.standard_normal((searches, n))
pick = first.argmax(axis=1)             # the number of the best one
seen = first.max(axis=1)
later = truth[pick] + noise * maker.standard_normal(searches)

print(f"SYNTHETIC: {searches:,} searches, 1 good strategy among {n}")
print(f"The best backtest picks the good one in {np.mean(pick == 0):.0%}")
print(f"Average Sharpe ratio of the pick: {seen.mean():.2f}")
print(f"The same pick in the next 5 years: {later.mean():.2f}")

over = seen > hurdle
print(f"\nPicks above the hurdle: {over.mean():.0%} of searches")
print(f"  of these, the good one: {np.mean(pick[over] == 0):.0%}")
print(f"  their next 5 years: {later[over].mean():.2f}")

fig, ax = plt.subplots()
ax.hist(seen, bins=50, density=True, color="C1", alpha=0.6,
        label="Backtest of the pick")
ax.hist(later, bins=50, density=True, color="C0", alpha=0.5,
        label="Its next 5 years")
ax.axvline(hurdle, color="C2", label="Hurdle")
ax.set_xlabel("Sharpe ratio")
ax.set_ylabel("Density")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "2.15/hurdle",
  title: "Your turn: best_hurdle",
  code: String.raw`import numpy as np
from scipy import stats

def best_hurdle(n, years, chance=0.05):
    """The Sharpe ratio that the best of n lucky strategies passes
    only with this chance, in a backtest of this many years."""
    raise NotImplementedError


for n in [1, 10, 100, 1000]:
    print(f"{n:5} strategies, 5 years: {best_hurdle(n, 5):.2f}")`,
  check: String.raw`import numpy as np
from scipy import stats
one = best_hurdle(1, 1)
expect(one is not None, "best_hurdle gives nothing back. Does it end with a return line?")
expect(not close(one, -1.6449, 1e-3), "The sign is wrong. Each strategy must stay below the hurdle with chance 95%, not 5%.")
expect(close(one, 1.6449, 1e-3), f"With one strategy and one year the hurdle is the usual 1.645. Yours is {one:.3f}.")
z = stats.norm.ppf(0.95 ** (1 / 50))
got = best_hurdle(50, 1)
expect(not close(got, 1.6449, 1e-3), "Your answer does not depend on n. The best of 50 must clear a higher bar.")
expect(not close(got, stats.norm.ppf(0.95 ** 50), 1e-3), "You used the 50th power. All 50 together must stay below with chance 95%, so each one needs the 50th root of 0.95.")
expect(not close(got, stats.norm.ppf(1 - 0.05 / 50), 1e-4), "Close. That is the simple rule, chance / n. The exact one uses the root (1 - chance) ** (1 / n).")
expect(close(got, z, 1e-4), f"For the best of 50 and one year I get {z:.3f}, you get {got:.3f}.")
four = best_hurdle(50, 4)
expect(not close(four, z, 1e-3), "The number of years changes nothing yet. The error of a yearly Sharpe ratio is 1 / sqrt(years).")
expect(not close(four, z / 4, 1e-3), "You divided by the years. The error shrinks with their square root.")
expect(close(four, z / 2, 1e-4), f"For 50 strategies and 4 years I get {z / 2:.3f}, you get {four:.3f}.")
expect(close(best_hurdle(50, 4, 0.01), stats.norm.ppf(0.99 ** (1 / 50)) / 2, 1e-4), "It is right for a chance of 5% but not for 1%. Use the argument chance.")`,
  solution: String.raw`import numpy as np
from scipy import stats

def best_hurdle(n, years, chance=0.05):
    """The Sharpe ratio that the best of n lucky strategies passes
    only with this chance, in a backtest of this many years."""
    each = (1 - chance) ** (1 / n)      # chance for one to stay below
    z = stats.norm.ppf(each)            # in standard errors
    return z / np.sqrt(years)           # as a yearly Sharpe ratio


for n in [1, 10, 100, 1000]:
    print(f"{n:5} strategies, 5 years: {best_hurdle(n, 5):.2f}")`,
};

export const cells = { best, check, sensitivity, fit, exercise };
