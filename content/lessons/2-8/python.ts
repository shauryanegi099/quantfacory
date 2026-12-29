import type { Cell } from "@/lib/python/types";

const mixture: Cell = {
  id: "2.8/mixture",
  title: "Mix a calm asset with a risky one",
  prints: ["Only A              15.0%", "80% A and 20% B     13.9%", "If risks added up   18.0%", "Simulated"],
  code: String.raw`import numpy as np

vol_A, vol_B = 0.15, 0.30     # volatility per year
rho = 0.10                    # correlation of the two returns
w = 0.20                      # share of the money in B

def volatility(w, vol_A=0.15, vol_B=0.30, rho=0.10):
    """Volatility of a portfolio with a share w in B, the rest in A."""
    cov = rho * vol_A * vol_B                         # covariance
    variance = ((1 - w)**2 * vol_A**2 + w**2 * vol_B**2
                + 2 * w * (1 - w) * cov)
    return np.sqrt(variance)

print(f"Only A              {volatility(0):.1%}")
print(f"80% A and 20% B     {volatility(w):.1%}")
print(f"If risks added up   {(1 - w) * vol_A + w * vol_B:.1%}")

# The same with 200,000 simulated years. Both assets listen to Z1.
# B listens to it a little (rho) and mostly to its own draw Z2.
rng = np.random.default_rng(seed=28)
n = 200_000
Z1, Z2 = rng.standard_normal((2, n))
A = 0.05 + vol_A * Z1
B = 0.05 + vol_B * (rho * Z1 + np.sqrt(1 - rho**2) * Z2)
portfolio = (1 - w) * A + w * B
print(f"Simulated           {portfolio.std(ddof=1):.1%}")`,
};

const check: Cell = {
  id: "2.8/check",
  title: "Four checks",
  prints: ["Check 1", "Check 2", "17.391%", "All passed: True"],
  code: String.raw`# Check 1: the formula against the simulation, in standard errors.
# For normal draws the standard error of a volatility s is s / sqrt(2 n).
s = portfolio.std(ddof=1)
gap = s - volatility(w)
se = s / np.sqrt(2 * n)
print(f"Check 1. Volatility off by {gap:+.6f}, {gap / se:+.1f} SE")

# Check 2: covariance measured in two ways must be the same number
slow = np.mean((A - A.mean()) * (B - B.mean()))
fast = np.mean(A * B) - A.mean() * B.mean()
print(f"Check 2. Covariance {slow:.6f} and {fast:.6f}, "
      f"exact {rho * vol_A * vol_B:.6f}")

# Check 3: at correlation 1 risks do add up. At -1 they can cancel fully.
full = volatility(1 / 3, rho=-1)
line = volatility(0.2, rho=1)
print(f"Check 3. rho = 1: {line:.1%}, rho = -1 with a third in B: {full:.1%}")

# Check 4: the best share from the formula against a search on a fine grid
best = (vol_A**2 - rho * vol_A * vol_B) / (
    vol_A**2 + vol_B**2 - 2 * rho * vol_A * vol_B)
grid = np.linspace(0, 1, 100_001)
found = grid[np.argmin(volatility(grid))]
print(f"Check 4. Best share in B {best:.3%}, by search {found:.3%}")

good = abs(gap) < 3 * se and np.isclose(slow, fast)
good = good and np.isclose(line, 0.18) and full < 1e-7
print("All passed:", bool(good and abs(best - found) < 1e-4))`,
};

const sensitivity: Cell = {
  id: "2.8/sensitivity",
  title: "What decides the risk of the whole?",
  prints: ["correlation", "volatility of B", "share in B"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {
    "share in B": ("w", np.linspace(0, 0.5, 11)),
    "volatility of B": ("vol_B", np.linspace(0.15, 0.60, 10)),
    "correlation": ("rho", np.linspace(-0.5, 0.9, 8)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    base = {"w": 0.20}
    risks = [volatility(**{**base, key: v}) for v in values]
    ax.plot(values, risks, marker="o", markersize=4)
    ax.axhline(volatility(0), color="C1", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], min(risks), max(risks)])
axes[0].set_ylabel("Volatility of the whole")
axes[0].set_ylim(0.08, 0.20)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "lowest risk", "highest risk"]
print(pd.DataFrame(rows, columns=columns).round(3).to_string(index=False))`,
};

const fit: Cell = {
  id: "2.8/fit",
  title: "Measure a correlation, then doubt it",
  prints: ["Correlation", "Simple range", "Resampled range", "Both fell by more than 2 sd"],
  code: String.raw`import os

table = None
if os.path.exists("prices.csv"):
    # Your own file: the first two columns of numbers are taken as prices
    table = pd.read_csv("prices.csv").select_dtypes("number").dropna()
if table is not None and table.shape[1] >= 2:
    moves = np.diff(np.log(table.iloc[:, :2].to_numpy()), axis=0)
    print(f"Your file: {len(moves):,} daily moves of two assets.")
else:
    # SYNTHETIC days, not a real market. On 90% of them the correlation is
    # 0.1. On 10%, the wild days, it is 0.8 and moves are 2.5 times larger.
    maker = np.random.default_rng(seed=36)
    n_days = 1260
    wild = maker.random(n_days) < 0.10
    c = np.where(wild, 0.8, 0.1)
    size = 0.01 * np.where(wild, 2.5, 1.0)
    z1, z2 = maker.standard_normal((2, n_days))
    moves = np.column_stack([size * z1, size * (c * z1 + np.sqrt(1 - c**2) * z2)])
    print("SYNTHETIC moves: 5 years. True correlation over all days 0.387")

a, b = moves.T
days = len(a)
r = np.corrcoef(a, b)[0, 1]
simple = (1 - r**2) / np.sqrt(days)      # right only for one normal cloud
print(f"Correlation       {r:.3f}")
print(f"Simple range      {r - 1.96 * simple:.3f} to {r + 1.96 * simple:.3f}")

# Draw days again from the days we have, and see how the answer moves
again = np.random.default_rng(seed=1).integers(0, days, (1000, days))
trials = [np.corrcoef(a[i], b[i])[0, 1] for i in again]
low, high = np.percentile(trials, [2.5, 97.5])   # the middle 95% of them
print(f"Resampled range   {low:.3f} to {high:.3f}")

# One correlation for all days: how often should both fall hard together?
u1, u2 = np.random.default_rng(seed=2).standard_normal((2, 2_000_000))
u2 = r * u1 + np.sqrt(1 - r**2) * u2
expected = days * np.mean((u1 < -2) & (u2 < -2))
hard = (a < -2 * a.std()) & (b < -2 * b.std())
print(f"Both fell by more than 2 sd: {hard.sum()} days, "
      f"the model expects {expected:.1f}")

fig, ax = plt.subplots(figsize=(5, 4.4))
ax.plot(100 * a, 100 * b, ".", color="C1", markersize=4, alpha=0.6)
ax.plot(100 * a[hard], 100 * b[hard], "o", color="C0", label="Both fell hard")
ax.axvline(-200 * a.std(), color="C0", linestyle="--", linewidth=1)
ax.axhline(-200 * b.std(), color="C0", linestyle="--", linewidth=1)
ax.set_xlabel("Move of the first, %")
ax.set_ylabel("Move of the second, %")
ax.legend()
plt.show()`,
};

const risk: Cell = {
  id: "2.8/risk",
  title: "Your turn: two_asset_volatility",
  code: String.raw`import numpy as np

def two_asset_volatility(w, vol_a, vol_b, rho):
    """Volatility of a portfolio with a share w in b and 1 - w in a."""
    raise NotImplementedError


print(f"{two_asset_volatility(0.5, 0.20, 0.30, 0.25):.2%}")`,
  check: String.raw`import numpy as np
out = two_asset_volatility(0.5, 0.20, 0.30, 0.25)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
true = np.sqrt(0.01 + 0.0225 + 2 * 0.25 * 0.25 * 0.06)
expect(not close(out, true**2, 1e-9), "That is the variance. The volatility is its square root.")
expect(not close(out, 0.25, 1e-9), "That is the weighted average of the two volatilities. It is right only for a correlation of 1.")
expect(not close(out, np.sqrt(0.01 + 0.0225), 1e-9), "The correlation is missing. This is the answer for a correlation of 0.")
expect(not close(out, np.sqrt(0.01 + 0.0225 + 0.25 * 0.25 * 0.06), 1e-9), "Nearly. The covariance appears twice in the variance of a sum.")
expect(not close(out, np.sqrt(0.04 + 0.09 + 2 * 0.25 * 0.06), 1e-9), "The weights are missing. A share of 0.5 brings in 0.5 squared of the variance.")
expect(not close(out, np.sqrt(0.5 * 0.04 + 0.5 * 0.09 + 2 * 0.25 * 0.25 * 0.06), 1e-9), "The weights must be squared in the first two terms.")
expect(close(out, true, 1e-9), f"For half and half at 20% and 30% with correlation 0.25 the answer is {true:.2%}. Yours is {float(out):.2%}.")
expect(close(two_asset_volatility(0.0, 0.20, 0.30, 0.9), 0.20, 1e-9), "With nothing in b, the answer must be the volatility of a. Which asset gets the share w?")
expect(close(two_asset_volatility(0.4, 0.20, 0.30, -1.0), 0.0, 1e-7), "With a correlation of -1 and 40% in b the two cancel completely, and the risk is 0.")`,
  solution: String.raw`import numpy as np

def two_asset_volatility(w, vol_a, vol_b, rho):
    """Volatility of a portfolio with a share w in b and 1 - w in a."""
    a = (1 - w) * vol_a            # risk that comes from a
    b = w * vol_b                  # risk that comes from b
    variance = a**2 + b**2 + 2 * rho * a * b
    return np.sqrt(max(variance, 0.0))    # rounding can give -1e-18


print(f"{two_asset_volatility(0.5, 0.20, 0.30, 0.25):.2%}")`,
};

export const cells = { mixture, check, sensitivity, fit, risk };
