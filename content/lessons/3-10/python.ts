import type { Cell } from "@/lib/python/types";

const recursion: Cell = {
  id: "3.10/recursion",
  title: "One gap, and three tables",
  prints: ["Ratio", "normal table", "two-step table"],
  code: String.raw`import numpy as np

def fit_lines(Y, X):
    """Each column of Y on the same column of X, with a constant.
    Gives the slopes, their usual t ratios, and the gaps."""
    x, y = X - X.mean(axis=0), Y - Y.mean(axis=0)
    slope = (x * y).sum(axis=0) / (x**2).sum(axis=0)
    gap = y - slope * x
    noise = (gap**2).sum(axis=0) / (len(y) - 2)
    return slope, slope / np.sqrt(noise / (x**2).sum(axis=0)), gap

def comeback_ratio(X, constant=True):
    """Dickey-Fuller: today's change on yesterday's level, for each column."""
    change, before = np.diff(X, axis=0), X[:-1]
    if constant:
        change = change - change.mean(axis=0)
        before = before - before.mean(axis=0)
    pull = (before * change).sum(axis=0) / (before**2).sum(axis=0)
    left = change - pull * before
    noise = (left**2).sum(axis=0) / (len(change) - 1 - constant)
    return pull, pull / np.sqrt(noise / (before**2).sum(axis=0))

def two_steps(Y, X):
    """Step 1: fit the slope. Step 2: does the gap come back?"""
    slope, _, gap = fit_lines(Y, X)
    pull, ratio = comeback_ratio(gap, constant=False)
    return slope, pull, ratio

rng = np.random.default_rng(seed=310)
days, worlds = 250, 20_000
walk = lambda n, m: rng.normal(size=(n, m)).cumsum(axis=0)
X, Y = walk(days, worlds), walk(days, worlds)
one_table = comeback_ratio(X)[1]              # one random walk at a time
pair_table = two_steps(Y, X)[2]               # gaps of unrelated pairs

ratio = -2.9
normal = np.mean(rng.normal(size=1_000_000) < ratio)
single, pair = np.mean(one_table < ratio), np.mean(pair_table < ratio)
print(f"Ratio {ratio}. How often does pure luck give this or less?")
print(f"  normal table       {normal:.1%}")
print(f"  one-series table   {single:.1%}")
print(f"  two-step table     {pair:.1%}")
print(f"Expected among 190 unrelated pairs: {190 * pair:.0f}")`,
};

const check: Cell = {
  id: "3.10/check",
  title: "Check the tables, and the walk behind them",
  prints: ["Unrelated walks", "Limits for 5%", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=313)

# 1. Unrelated walks: how often does the usual test see a link?
print("Unrelated walks:")
for n in (60, 250, 1000):
    A, B = walk(n, 4000), walk(n, 4000)
    t = np.abs(fit_lines(B, A)[1])
    dt = np.abs(fit_lines(np.diff(B, axis=0), np.diff(A, axis=0))[1])
    print(f"  {n:>4} days: levels {np.mean(t > 1.96):.0%}, "
          f"typical t {np.median(t):.1f}, changes {np.mean(dt > 1.96):.0%}")

# 2. The exact identity behind the lopsided table
eps = rng.normal(size=(1000, 6000))
S = np.vstack([np.zeros(6000), eps.cumsum(axis=0)])
left = (S[:-1] * eps).sum(axis=0)
right = (S[-1]**2 - (eps**2).sum(axis=0)) / 2
exact = np.allclose(left, right)
negative = np.mean(left < 0)
print("Identity holds in every world:", exact)
print(f"No pull, but a negative estimate: {negative:.1%} (theory 68.3%)")

# 3. The limits, and what the usual table does
usual = np.mean(one_table < -1.645)
print(f"Limits for 5%: one series {np.quantile(one_table, 0.05):.2f}, "
      f"two steps {np.quantile(pair_table, 0.05):.2f}")
print(f"Usual limit -1.65 calls {usual:.0%} of random walks returning")

# 4. A real link: the slope gets precise much faster than usual
def linked(n, m, phi=0.9, slope=0.8):
    """Pairs whose gap comes back."""
    A, gap = walk(n, m), np.empty((n, m))
    gap[0] = rng.normal(size=m) / np.sqrt(1 - phi**2)
    for t in range(1, n):
        gap[t] = phi * gap[t - 1] + rng.normal(size=m)
    return slope * A + gap, A
errors = [two_steps(*linked(n, 3000))[0].std() for n in (250, 1000)]
print(f"Slope error: {errors[0]:.3f} after 250 days, "
      f"{errors[1]:.3f} after 1,000: {errors[0] / errors[1]:.1f} times smaller")
good = (exact and abs(negative - 0.683) < 0.02 and usual > 0.4
        and abs(np.quantile(one_table, 0.05) + 2.87) < 0.05
        and abs(np.quantile(pair_table, 0.05) + 3.36) < 0.05)
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "3.10/sensitivity",
  title: "When does the test find a real link?",
  prints: ["half-life", "days of data", "noise"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

rng = np.random.default_rng(seed=311)
limit = lambda n: -3.34 - 6 / n               # fits the simulated 5% limits

def found(half_life=13.5, n=250, noise=0.0, m=1000):
    """Share of pairs called linked: real links, and unrelated pairs."""
    def share(A, B):
        if noise:
            A = A + noise * rng.normal(size=A.shape)
            B = B + noise * rng.normal(size=B.shape)
        return np.mean(two_steps(A, B)[2] < limit(n))
    real = share(*linked(n, m, phi=0.5 ** (1 / half_life)))
    return real, share(walk(n, m), walk(n, m))

ranges = {
    "half-life of the gap, days": ("half_life", [3, 5, 8, 13.5, 25, 60]),
    "days of data": ("n", [60, 125, 250, 500, 1000]),
    "noise in each price": ("noise", [0, 0.25, 0.5, 1.0, 1.5]),
}
rows = []
fig, axes = plt.subplots(1, 3, figsize=(11, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    pairs = np.array([found(**{key: v}) for v in values])
    ax.plot(values, pairs[:, 0], "o-", color="C2", label="real link")
    ax.plot(values, pairs[:, 1], "o-", color="C1", label="unrelated")
    ax.axhline(0.05, color="grey", linestyle=":", linewidth=1)
    ax.set_xlabel(name)
    for v, (a, b) in zip(values, pairs):
        rows.append([name, v, f"{a:.0%}", f"{b:.0%}"])
axes[0].set_ylabel("Share called linked")
axes[0].legend(fontsize=8)
plt.tight_layout()
plt.show()
columns = ["input", "value", "real link", "unrelated"]
print(pd.DataFrame(rows, columns=columns).to_string(index=False))`,
};

const fit: Cell = {
  id: "3.10/fit",
  title: "Search 20 shares, then look at the next year",
  prints: ["SYNTHETIC", "At 5%", "Bonferroni"],
  code: String.raw`# SYNTHETIC log prices in percent, not real ones. All shares follow one
# market. Three pairs are really linked, and one of these links breaks later.
maker = np.random.default_rng(seed=11)
learn, later, k = 500, 250, 20
n = learn + later
fat = lambda *shape: maker.standard_t(5, size=shape) * np.sqrt(3 / 5)
prices = (fat(n, 1) + fat(n, k)).cumsum(axis=0)
real = {(0, 1): 0.85, (2, 3): 0.90, (4, 5): 0.88}
for (i, j), phi in real.items():
    gap = np.zeros(n)
    for t in range(1, n):
        gap[t] = phi * gap[t - 1] + fat(1)[0]
    prices[:, i] = 0.9 * prices[:, j] + gap
prices[learn:, 4] += fat(later).cumsum()       # share 5 changes its business
print("SYNTHETIC: 20 shares, 190 pairs, two years to search, one to check")

# A table for 500 days, from unrelated pairs
rng = np.random.default_rng(seed=312)
luck = np.concatenate([two_steps(walk(learn, 2000), walk(learn, 2000))[2]
                       for _ in range(10)])
first, second = np.triu_indices(k, 1)
pairs = list(zip(first.tolist(), second.tolist()))
slope, pull, ratio = two_steps(prices[:learn, first], prices[:learn, second])
p = np.array([np.mean(luck <= r) for r in ratio])

centre = lambda M: M - M[:learn].mean(axis=0)
gaps = centre(prices[:, first]) - slope * centre(prices[:, second])
away = np.sqrt(np.mean(gaps[learn:]**2, axis=0)) / gaps[:learn].std(axis=0)

hits = np.flatnonzero(p < 0.05)
hits = hits[np.argsort(ratio[hits])]
print(f"At 5%: {len(hits)} pairs found. Bonferroni, p < {0.05 / 190:.5f}: "
      f"{np.sum(p < 0.05 / 190)} pairs")
print("pair     ratio        p   distance next year, search = 1")
for h in hits:
    print(f"{first[h] + 1:>2}-{second[h] + 1:<2}  {ratio[h]:>7.2f}  {p[h]:.5f}  "
          f"{away[h]:>6.1f}   {'linked' if pairs[h] in real else ''}")

fig, axes = plt.subplots(1, 3, figsize=(11, 3), sharey=True)
false = [h for h in hits if pairs[h] not in real]
for ax, h in zip(axes, [pairs.index((0, 1)), pairs.index((4, 5)), false[0]]):
    ax.plot(gaps[:, h] / gaps[:learn, h].std(), color="C1", linewidth=1)
    ax.axvline(learn, color="grey", linestyle=":")
    ax.set_title(f"Pair {first[h] + 1}-{second[h] + 1}", fontsize=10)
    ax.set_xlabel("Day")
axes[0].set_ylabel("Gap / its first spread")
plt.tight_layout()
plt.show()`,
};

const yours: Cell = {
  id: "3.10/yours",
  title: "Your turn: luck_share",
  code: String.raw`import numpy as np

def gap_ratios(Y, X):
    """Two-step ratio for each column: fit the slope, then test the gap."""
    x, y = X - X.mean(axis=0), Y - Y.mean(axis=0)
    gap = y - (x * y).sum(axis=0) / (x**2).sum(axis=0) * x
    change, before = np.diff(gap, axis=0), gap[:-1]
    pull = (before * change).sum(axis=0) / (before**2).sum(axis=0)
    left = change - pull * before
    noise = (left**2).sum(axis=0) / (len(change) - 1)
    return pull / np.sqrt(noise / (before**2).sum(axis=0))


def luck_share(ratio, days, worlds, rng):
    """How often do two unrelated random walks of this length give a ratio
    as low as yours, or lower? Simulate that many worlds and count."""
    raise NotImplementedError


rng = np.random.default_rng(seed=1)
for r in (-2.0, -2.9, -3.36, -4.5):
    print(r, luck_share(r, 250, 5000, rng))`,
  check: String.raw`import numpy as np
f = lambda r, d=250, s=5: luck_share(r, d, 6000, np.random.default_rng(s))
a = f(-3.36)
expect(a is not None, "The function gives nothing back. Does it end with a return line?")
a = float(a)
expect(0 <= a <= 1, f"The answer is a share between 0 and 1. Yours is {a:.3f}.")
expect(a < 0.985, "Nearly every world gets there. That happens when a series is not a walk. Add up the shocks over the days with cumsum(axis=0), for both series.")
expect(a < 0.9, "You counted nearly all worlds. Evidence for a pull is a low, negative ratio, so count the worlds at or below yours, and take no absolute value.")
expect(a > 0.02, "Almost no world gets there. Simulate random walks for both series: add up the daily shocks with cumsum(axis=0), one column for each world.")
expect(close(a, 0.05, 0.012), f"For a ratio of -3.36 and 250 days the share is close to 5%. Yours is {a:.1%}. Are the two walks drawn separately?")
b = float(f(-2.0))
expect(close(b, 0.53, 0.04), f"For a ratio of -2.0 the share is about 53%. Yours is {b:.1%}.")
c = float(f(-3.36, 40))
expect(c > 0.055, "With only 40 days the share is larger. Use the days that are given, and not always 250.")
expect(float(f(-3.0, 60, 1)) != float(f(-3.0, 60, 2)), "Use the random generator that is passed in.")`,
  solution: String.raw`import numpy as np

def gap_ratios(Y, X):
    """Two-step ratio for each column: fit the slope, then test the gap."""
    x, y = X - X.mean(axis=0), Y - Y.mean(axis=0)
    gap = y - (x * y).sum(axis=0) / (x**2).sum(axis=0) * x
    change, before = np.diff(gap, axis=0), gap[:-1]
    pull = (before * change).sum(axis=0) / (before**2).sum(axis=0)
    left = change - pull * before
    noise = (left**2).sum(axis=0) / (len(change) - 1)
    return pull / np.sqrt(noise / (before**2).sum(axis=0))


def luck_share(ratio, days, worlds, rng):
    """How often do two unrelated random walks of this length give a ratio
    as low as yours, or lower? Simulate that many worlds and count."""
    X = rng.normal(size=(days, worlds)).cumsum(axis=0)
    Y = rng.normal(size=(days, worlds)).cumsum(axis=0)
    return np.mean(gap_ratios(Y, X) <= ratio)


rng = np.random.default_rng(seed=1)
for r in (-2.0, -2.9, -3.36, -4.5):
    print(r, luck_share(r, 250, 5000, rng))`,
};

export const cells = { recursion, check, sensitivity, fit, yours };
