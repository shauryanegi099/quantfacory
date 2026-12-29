import type { Cell } from "@/lib/python/types";

const quote: Cell = {
  id: "2.9/quote",
  title: "Is this quote wrong?",
  prints: ["Alone:      C moved +0.38 sd", "Expected:   C at -2.11%, give or take 0.78%", "+3.47"],
  code: String.raw`import numpy as np
from scipy import stats

# Three shares of the same industry: A, B and C
vol = np.array([0.015, 0.012, 0.016])          # volatility per day
corr = np.array([[1.00, 0.80, 0.85],
                 [0.80, 1.00, 0.80],
                 [0.85, 0.80, 1.00]])
cov = corr * np.outer(vol, vol)                # covariance matrix

def expected(known, cov):
    """Best guess and leftover spread of the last one, given the others."""
    known_cov = cov[:-1, :-1]                  # the known ones with each other
    link = cov[:-1, -1]                        # the known ones with the last
    b = np.linalg.solve(known_cov, link)       # weights on the known moves
    spread = np.sqrt(cov[-1, -1] - link @ b)
    return b @ known, spread, b

today = np.array([-0.021, -0.018])             # A and B fell
quote_C = 0.006                                # C is quoted higher

guess, spread, b = expected(today, cov)
score = (quote_C - guess) / spread
print(f"Alone:      C moved {quote_C / vol[2]:+.2f} sd")
print(f"Weights:    {b[0]:.3f} on A and {b[1]:.3f} on B")
print(f"Expected:   C at {guess:.2%}, give or take {spread:.2%}")
print(f"Given A, B: C is off by {score:+.2f} leftover sd")
chance = 2 * stats.norm.sf(abs(score))         # this far off, either side
print(f"A gap this large comes once in {1 / chance:,.0f} days")`,
};

const check: Cell = {
  id: "2.9/check",
  title: "Three checks",
  prints: ["Check 1. Smallest eigenvalue", "Check 2", "Check 3", "All passed: True"],
  code: String.raw`# Check 1: is the table possible at all? (lesson 0.7)
smallest = np.linalg.eigvalsh(corr).min()
print(f"Check 1. Smallest eigenvalue {smallest:.3f}, must be above 0")

# Check 2: simulate two million days with a Cholesky factor, keep the days
# on which A and B moved almost as today, and look at C on those days
rng = np.random.default_rng(seed=26)
L = np.linalg.cholesky(cov)
days = rng.standard_normal((2_000_000, 3)) @ L.T
near = np.all(np.abs(days[:, :2] - today) < 0.0010, axis=1)
kept = days[near]
exact, _, _ = expected(kept[:, :2].mean(axis=0), cov)
se = spread / np.sqrt(len(kept))
gap = kept[:, 2].mean() - exact
gap_sd = kept[:, 2].std(ddof=1) - spread
se_sd = spread / np.sqrt(2 * len(kept))
print(f"Check 2. {len(kept):,} similar days. C on them: average "
      f"{kept[:, 2].mean():.3%}, spread {kept[:, 2].std(ddof=1):.3%}")
print(f"         errors {gap / se:+.1f} SE and {gap_sd / se_sd:+.1f} SE")

# Check 3: for a pair, the share outside the ellipse r is exp(-r^2 / 2)
Z = np.linalg.solve(np.linalg.cholesky(cov[:2, :2]), days[:, :2].T)
r = np.sqrt((Z**2).sum(axis=0))                # distance from the middle
outside, theory = np.mean(r > 3), np.exp(-9 / 2)
se_r = np.sqrt(theory * (1 - theory) / len(r))
print(f"Check 3. Outside r = 3: {outside:.4%}, exact {theory:.4%}")

good = smallest > 0 and abs(gap) < 3 * se and abs(gap_sd) < 3 * se_sd
print("All passed:", bool(good and abs(outside - theory) < 3 * se_r))`,
};

const sensitivity: Cell = {
  id: "2.9/sensitivity",
  title: "What makes a quote suspicious?",
  prints: ["correlation of A and C", "volatility of C", "move of A"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def score_of(rho_AC=0.85, vol_C=0.016, move_A=-0.021):
    """How strange the quote of C is, in leftover standard deviations."""
    table = corr.copy()
    table[0, 2] = table[2, 0] = rho_AC
    v = np.array([vol[0], vol[1], vol_C])
    guess, spread, _ = expected(np.array([move_A, today[1]]),
                                table * np.outer(v, v))
    return (quote_C - guess) / spread

ranges = {
    "correlation of A and C": ("rho_AC", np.linspace(0.50, 0.95, 10)),
    "volatility of C": ("vol_C", np.linspace(0.008, 0.032, 9)),
    "move of A": ("move_A", np.linspace(-0.04, 0.0, 9)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    scores = [score_of(**{key: v}) for v in values]
    ax.plot(values, scores, marker="o", markersize=4)
    ax.axhline(3, color="C1", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], scores[0], scores[-1]])
axes[0].set_ylabel("Strangeness of the quote")
axes[0].set_ylim(0, 8)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "score at low", "score at high"]
print(pd.DataFrame(rows, columns=columns).round(3).to_string(index=False))`,
};

const fit: Cell = {
  id: "2.9/fit",
  title: "Run the filter over a history with bad quotes",
  prints: ["Flagged", "stale quotes", "A normal would flag"],
  code: String.raw`import os

table = None
if os.path.exists("prices.csv"):
    # Your own file: the first three columns of numbers are taken as prices,
    # and the third one is checked against the other two
    table = pd.read_csv("prices.csv").select_dtypes("number").dropna()
if table is not None and table.shape[1] >= 3:
    X = np.diff(np.log(table.iloc[:, :3].to_numpy()), axis=0)
    stale = np.zeros(len(X), bool)
    true_C = X[:, 2]
    print(f"Your file: {len(X):,} days of three assets.")
else:
    # SYNTHETIC days, not a real market. All three share a daily "weather",
    # so tails are heavy. On 30 days C is stale: yesterday's price again.
    maker = np.random.default_rng(seed=20)
    n_days = 1000
    X = maker.standard_normal((n_days, 3)) @ np.linalg.cholesky(cov).T
    X = X * np.sqrt(4 / maker.chisquare(6, n_days))[:, None]
    true_C = X[:, 2].copy()
    stale = np.zeros(n_days, bool)             # False for every day
    # choice(..., replace=False) picks 30 different days by chance
    stale[maker.choice(n_days, 30, replace=False)] = True
    X[stale, 2] = 0.0
    print(f"SYNTHETIC history: {n_days:,} days, 30 stale quotes in C")

middle = X.mean(axis=0)
S = np.cov(X.T)                                # measured, bad quotes included
_, spread_C, b_fit = expected(X[0, :2], S)
scores = (X[:, 2] - middle[2] - (X[:, :2] - middle[:2]) @ b_fit) / spread_C
alone = (X[:, 2] - middle[2]) / np.sqrt(S[2, 2])
print(f"Measured weights {b_fit.round(2)}, leftover spread {spread_C:.2%}")

for name, s in (("C alone", alone), ("C given A and B", scores)):
    flag = np.abs(s) > 3
    print(f"Flagged, {name:<16}{flag.sum():>3} days, "
          f"{(flag & stale).sum()} of them stale quotes")
false_alarms = 2 * stats.norm.sf(3) * (~stale).sum()
print(f"A normal would flag {false_alarms:.1f} good days")
if stale.any():
    hit = np.abs(scores) > 3
    print(f"True move hidden by the stale quote: caught "
          f"{np.abs(true_C[stale & hit]).mean():.1%}, missed "
          f"{np.abs(true_C[stale & ~hit]).mean():.1%} on average")

fig, ax = plt.subplots(figsize=(5.4, 4.2))
guess_C = X[:, 2] - scores * spread_C
ax.plot(100 * guess_C, 100 * X[:, 2], ".", color="C1", alpha=0.5, label="Days")
ax.plot(100 * guess_C[stale], 100 * X[stale, 2], "o", color="C0",
        markersize=5, label="Stale quotes")
line = np.array([guess_C.min(), guess_C.max()])
ax.plot(100 * line, 100 * line, color="C2")
for side in (-3, 3):
    ax.plot(100 * line, 100 * (line + side * spread_C), "--", color="C2")
ax.set_xlabel("Move of C expected from A and B, %")
ax.set_ylabel("Quoted move of C, %")
ax.legend()
plt.show()`,
};

const move: Cell = {
  id: "2.9/move",
  title: "Your turn: expected_move",
  code: String.raw`import numpy as np

def expected_move(x, vol_x, vol_y, rho):
    """Given that the first moved by x: best guess for the second, and
    the spread that is left. Both have an average move of 0."""
    raise NotImplementedError


# The index has a volatility of 15% a year, the fund of 20%.
# The index fell by 30%. What do you expect from the fund?
guess, spread = expected_move(-0.30, 0.15, 0.20, 0.8)
print(f"Expect {guess:.1%}, give or take {spread:.1%}")`,
  check: String.raw`import numpy as np
out = expected_move(-0.30, 0.15, 0.20, 0.8)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: return guess, spread")
g, s = [float(v) for v in out]
expect(not close(g, -0.24, 1e-9), "You used the correlation alone. It works in standard deviations. Turn x into standard deviations first, and the answer back into moves of the second.")
expect(not close(g, -0.18, 1e-9), "The two volatilities are the wrong way round. A second with a larger volatility must move more.")
expect(close(g, -0.32, 1e-9), f"For x = -30%, volatilities 15% and 20% and rho = 0.8 the best guess is -32.0%. Yours is {g:.1%}.")
expect(not close(s, 0.20, 1e-9), "That is the spread before you knew anything. Knowing the first must narrow it.")
expect(not close(s, 0.2 * 0.36, 1e-9), "Nearly. 1 - rho^2 belongs to the variance. The spread needs its square root.")
expect(not close(s, 0.2 * 0.8, 1e-9), "rho times the volatility is the part that is explained. You need the part that is left.")
expect(close(s, 0.12, 1e-9), f"The leftover spread here is 12.0%. Yours is {s:.1%}.")
g, s = expected_move(0.02, 0.01, 0.03, 0.0)
expect(close(g, 0.0, 1e-12) and close(s, 0.03, 1e-12), "With a correlation of 0 the first says nothing: the guess is 0 and the spread stays the full volatility.")`,
  solution: String.raw`import numpy as np

def expected_move(x, vol_x, vol_y, rho):
    """Given that the first moved by x: best guess for the second, and
    the spread that is left. Both have an average move of 0."""
    z = x / vol_x                          # how many sd the first moved
    guess = rho * z * vol_y                # a little less extreme
    spread = vol_y * np.sqrt(1 - rho**2)   # what is still unknown
    return guess, spread


# The index has a volatility of 15% a year, the fund of 20%.
# The index fell by 30%. What do you expect from the fund?
guess, spread = expected_move(-0.30, 0.15, 0.20, 0.8)
print(f"Expect {guess:.1%}, give or take {spread:.1%}")`,
};

export const cells = { quote, check, sensitivity, fit, move };
