import type { Cell } from "@/lib/python/types";

const mix: Cell = {
  id: "3.12/mix",
  title: "The safest mix of 50 shares, from 60 days",
  prints: ["Best possible: 11.2%", "Equal weights: 15.6%", "luck share 30%"],
  code: String.raw`import numpy as np

def true_table(p, market=15.0):
    """Covariances of p made-up shares, in percent squared a year."""
    k = np.arange(1, p + 1)
    beta = 0.5 + k * 0.6180339887 % 1          # between 0.5 and 1.5
    alone = 20 + 20 * (k * 0.7548776662 % 1)   # between 20 and 40
    return market**2 * np.outer(beta, beta) + np.diag(alone**2)

def safest(table):
    """Weights with the lowest variance, adding up to 1."""
    x = np.linalg.solve(table, np.ones(len(table)))
    return x / x.sum()

def shrink(table, delta):
    """Replace a share delta of the table by the plain target."""
    m = np.trace(table) / len(table)           # average variance
    return (1 - delta) * table + delta * m * np.eye(len(table))

def best_delta(table, n):
    """Best share to replace, if the true table were known. Normal days."""
    m = np.trace(table) / len(table)
    luck = (np.sum(table**2) + np.trace(table)**2) / (n - 1)
    difference = np.sum(table**2) - len(table) * m**2
    return luck / (luck + difference)

vol = lambda w, table: np.sqrt(w @ table @ w)
p, n = 50, 60
true = true_table(p)
rng = np.random.default_rng(seed=3)
days = rng.multivariate_normal(np.zeros(p), true, size=n)
S = np.cov(days.T)
delta = best_delta(true, n)

print(f"Best possible: {vol(safest(true), true):.1f}%")
print(f"Equal weights: {vol(np.ones(p) / p, true):.1f}%")
for name, table in (("raw table", S), ("shrunk table", shrink(S, delta))):
    w = safest(table)
    print(f"Mix from the {name:<13} promised {vol(w, table):.1f}%, "
          f"in truth {vol(w, true):.1f}%")
print(f"Shrunk with a luck share {delta:.0%}")
print(f"Smallest eigenvalue: raw {np.linalg.eigvalsh(S)[0]:.0f}, shrunk "
      f"{np.linalg.eigvalsh(shrink(S, delta))[0]:.0f}, "
      f"true {np.linalg.eigvalsh(true)[0]:.0f}")`,
};

const check: Cell = {
  id: "3.12/check",
  title: "Check the two formulas on 2,000 samples",
  prints: ["On paper", "Best share to replace", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=12)
runs = 2000
floor = vol(safest(true), true)**2
grid = np.linspace(0, 1, 51)
m = np.trace(true) / p
target = m * np.eye(p)
paper, real, error = np.zeros(runs), np.zeros(runs), np.zeros(51)
root = np.linalg.cholesky(true)
for r in range(runs):
    table = np.cov(root @ rng.normal(size=(p, n)))
    w = safest(table)
    paper[r], real[r] = vol(w, table)**2, vol(w, true)**2
    # Squared error of (1 - d) * table + d * target, for every d at once
    a, b = table - true, target - true
    error += (((1 - grid)**2 * np.sum(a * a) + grid**2 * np.sum(b * b)
               + 2 * grid * (1 - grid) * np.sum(a * b)) / runs)

good = True
for name, values, formula in (
        ("On paper", paper, (n - p) / (n - 1)),
        ("In truth", real, (n - 2) / (n - p - 1))):
    ratio, se = values.mean() / floor, values.std() / floor / np.sqrt(runs)
    print(f"{name}: {ratio:.3f} ± {1.96 * se:.3f} times the lowest "
          f"variance, formula {formula:.3f}")
    good = good and abs(ratio - formula) < 4 * se
found = grid[np.argmin(error)]
print(f"Best share to replace: {found:.0%} by search, {delta:.1%} by formula")
print(f"Error at that share: {error.min() / error[0]:.0%} of the raw error")
good = good and abs(found - delta) <= 0.02
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "3.12/sensitivity",
  title: "What makes the safest mix dangerous?",
  prints: ["number of shares", "share replaced"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def gap(shares=50, days=60, market=15.0, replaced=0.0, runs=30):
    """True volatility of the mix, as a multiple of the lowest possible."""
    table = true_table(shares, market)
    root = np.linalg.cholesky(table)
    rng = np.random.default_rng(seed=7)
    total = 0.0
    for _ in range(runs):
        sample = np.cov(root @ rng.normal(size=(shares, days)))
        total += vol(safest(shrink(sample, replaced)), table)**2 / runs
    return np.sqrt(total) / vol(safest(table), table)

ranges = {
    "number of shares": ("shares", [5, 10, 20, 30, 40, 50, 55]),
    "number of days": ("days", [55, 60, 80, 120, 250, 500]),
    "market volatility": ("market", [0, 5, 10, 15, 20, 25, 30]),
    "share replaced": ("replaced", [0, 0.05, 0.1, 0.3, 0.5, 0.7, 1]),
}
rows = []
fig, axes = plt.subplots(1, 4, figsize=(12, 3), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    gaps = [gap(**{key: v}) for v in values]
    ax.plot(values, gaps, color="C1", marker="o", markersize=4)
    ax.axhline(1, color="C2", linestyle="--")     # the best possible
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], gaps[0], gaps[-1], min(gaps)])
axes[0].set_ylabel("Real risk, 1 = lowest possible")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "at low", "at high", "smallest"]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "3.12/fit",
  title: "Four ways to choose, tested month after month",
  prints: ["SYNTHETIC", "equal weights", "promised"],
  code: String.raw`# SYNTHETIC returns, not real ones. Not normal: all shares have wild and
# calm days together, and the calm level changes from month to month.
maker = np.random.default_rng(seed=21)
months, hold = 60, 21
total = n + months * hold
level = np.repeat(np.exp(maker.normal(-0.06, 0.35, total // hold + 1)), hold)
wild = np.sqrt(3 / maker.chisquare(5, size=total))
x = maker.normal(size=(total, p)) @ root.T * (level[:total] * wild)[:, None]
print(f"SYNTHETIC: {p} shares, a new choice every {hold} days, {months} times")

def learn_delta(days, target):
    """Best share to replace, learned from the days themselves."""
    z = days - days.mean(axis=0)
    table = z.T @ z / len(z)
    luck = (np.mean(np.sum(z**2, axis=1)**2) - np.sum(table**2)) / len(z)
    return min(1.0, luck / np.sum((table - target)**2))

def alike(table):
    """Target: own variances, and the same correlation for every pair."""
    s = np.sqrt(np.diag(table))
    c = table / np.outer(s, s)
    average = (c.sum() - p) / (p * (p - 1))
    return np.outer(s, s) * (average + (1 - average) * np.eye(p))

names = ["raw table", "shrunk, plain", "shrunk, alike", "equal weights"]
promise, later, used = {k: [] for k in names}, {k: [] for k in names}, []
for start in range(n, total, hold):
    past, future = x[start - n:start], x[start:start + hold]
    S = np.cov(past.T)
    plain, same = np.trace(S) / p * np.eye(p), alike(S)
    one, two = learn_delta(past, plain), learn_delta(past, same)
    used.append([one, two])
    for name, table in zip(names, (
            S, (1 - one) * S + one * plain, (1 - two) * S + two * same, S)):
        even = name == "equal weights"
        w = np.ones(p) / p if even else safest(table)
        promise[name].append(vol(w, table)**2)       # by its own table
        later[name].extend((future @ w)**2)

print(f"Replaced on average: {np.mean(used, axis=0)[0]:.0%} with the plain "
      f"target, {np.mean(used, axis=0)[1]:.0%} with the other")
for name in names:
    print(f"{name:<14} promised {np.sqrt(np.mean(promise[name])):5.1f}%, "
          f"on new days {np.sqrt(np.mean(later[name])):5.1f}%")

fig, ax = plt.subplots()
for name, color in zip(names, ["C1", "C2", "C0", "C4"]):
    monthly = np.reshape(later[name], (months, hold)).mean(axis=1)
    ax.plot(np.sqrt(np.convolve(monthly, np.ones(6) / 6, "valid")),
            color=color, label=name)
ax.set_xlabel("Month")
ax.set_ylabel("Volatility on new days, 6 months, %")
ax.set_ylim(0)
ax.legend(fontsize=8)
plt.show()`,
};

const yours: Cell = {
  id: "3.12/yours",
  title: "Your turn: shrunk_table",
  code: String.raw`import numpy as np

def shrunk_table(days, delta):
    """Covariance table of the days (one row a day), with a share delta
    replaced by the plain target: average variance, no covariances."""
    raise NotImplementedError


rng = np.random.default_rng(seed=4)
days = rng.normal(size=(8, 12)) * 2        # 8 days, 12 shares
print(np.linalg.eigvalsh(shrunk_table(days, 0.3)).round(2))`,
  check: String.raw`import numpy as np
rng = np.random.default_rng(seed=6)
days = rng.normal(size=(40, 4)) @ np.array([[2.0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 3, 1], [0, 0, 0, 1]]) + 5
S = np.cov(days.T)
m = np.trace(S) / 4
I = np.eye(4)
out = shrunk_table(days, 0.3)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (4, 4), f"The table needs one row and one column for each share, 4 by 4. Yours is {out.shape}. np.cov wants the shares as rows: use days.T.")
expect(not np.allclose(out, 0.3 * S + 0.7 * m * I), "The shares are swapped: delta is the part that is replaced, so the data keep 1 - delta.")
expect(not np.allclose(out, 0.7 * S + 0.3 * S.mean() * I), "The target needs the average of the variances, the numbers on the diagonal. You averaged all entries.")
expect(not np.allclose(out, 0.7 * S + 0.3 * I), "The target has the average variance on its diagonal and not 1.")
expect(not np.allclose(out, 0.7 * S + 0.3 * m), "You added the average variance to every entry. The target has it on the diagonal only: use np.eye.")
expect(not np.allclose(out, 0.7 * S), "The target is missing.")
expect(np.allclose(out, 0.7 * S + 0.3 * m * I), "Not yet. The table is (1 - delta) times the estimate plus delta times the average variance on the diagonal.")
expect(np.allclose(shrunk_table(days, 0.0), S), "With delta = 0 the estimate must come back unchanged.")`,
  solution: String.raw`import numpy as np

def shrunk_table(days, delta):
    """Covariance table of the days (one row a day), with a share delta
    replaced by the plain target: average variance, no covariances."""
    table = np.cov(days.T)
    p = len(table)
    average = np.trace(table) / p              # average of the diagonal
    return (1 - delta) * table + delta * average * np.eye(p)


rng = np.random.default_rng(seed=4)
days = rng.normal(size=(8, 12)) * 2        # 8 days, 12 shares
print(np.linalg.eigvalsh(shrunk_table(days, 0.3)).round(2))`,
};

export const cells = { mix, check, sensitivity, fit, yours };
