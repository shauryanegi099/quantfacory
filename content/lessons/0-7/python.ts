import type { Cell } from "@/lib/python/types";

const factor: Cell = {
  id: "0.7/factor",
  title: "Take the table apart, and build draws from it",
  prints: ["Eigenvalues: [0.0205 0.0399 0.1321]", "[0.18  0.24  0.   ]", "From the table:      19.72%", "From the simulation: 19.7"],
  code: String.raw`import numpy as np

# Three made-up shares: how much each swings in a year, and how they are linked
vol = np.array([0.20, 0.30, 0.25])
corr = np.array([[1.0, 0.6, 0.3],
                 [0.6, 1.0, 0.5],
                 [0.3, 0.5, 1.0]])
w = np.array([0.5, 0.3, 0.2])         # share of our money in each

# np.diag puts vol on the diagonal of a matrix. The sign @ multiplies matrices.
cov = np.diag(vol) @ corr @ np.diag(vol)

# The directions that are kept, and the variance in each of them
values, directions = np.linalg.eigh(cov)
print("Eigenvalues:", values.round(4))

# The Cholesky factor, and 100,000 years of correlated returns made with it
L = np.linalg.cholesky(cov)
print(L.round(3))

rng = np.random.default_rng(seed=7)
Z = rng.standard_normal((3, 100_000))   # independent luck, one row per share
X = L @ Z                               # correlated returns

print(f"From the table:      {np.sqrt(w @ cov @ w):.2%}")
print(f"From the simulation: {(w @ X).std(ddof=1):.2%}")`,
};

const check: Cell = {
  id: "0.7/check",
  title: "Three checks, and a table that must be refused",
  prints: ["Check 1. Largest error in L times L-transposed: 6.9e-18", "Our table: smallest eigenvalue +0.020, use it", "The wrong one: smallest eigenvalue -0.132, refuse it"],
  code: String.raw`# Check 1: L times its own transpose must give the table back. L.T is L flipped.
worst = np.abs(L @ L.T - cov).max()
print(f"Check 1. Largest error in L times L-transposed: {worst:.1e}")

# Check 2: the eigenvalues must add up to the variances on the diagonal
gap = values.sum() - np.trace(cov)          # np.trace adds up the diagonal
print(f"Check 2. Eigenvalues minus variances: {gap:+.1e}")

# Check 3: do the simulated returns have the covariances we asked for?
n = X.shape[1]                              # number of simulated years
error = np.cov(X) - cov
typical = np.sqrt((np.outer(vol**2, vol**2) + cov**2) / n)   # standard error
print("Check 3. Errors, counted in standard errors:")
print((error / typical).round(1))

# A table with believable entries that describes no world at all
wrong = np.array([[1.0, 0.9, 0.9],
                  [0.9, 1.0, 0.3],
                  [0.9, 0.3, 1.0]])
for name, table in [("Our table", cov), ("The wrong one", wrong)]:
    smallest = np.linalg.eigvalsh(table)[0]          # sorted, smallest first
    answer = "use it" if smallest > 0 else "refuse it"
    print(f"{name}: smallest eigenvalue {smallest:+.3f}, {answer}")`,
};

const sensitivity: Cell = {
  id: "0.7/sensitivity",
  title: "What moves the risk of the portfolio?",
  prints: ["one correlation for all", "volatility of share 2", "11.49", "23.22"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def risk(rho=0.5, vol_2=0.30, share_2=0.30):
    """Volatility of the portfolio, in percent, with one correlation for all."""
    v = np.array([0.20, vol_2, 0.25])
    C = np.full((3, 3), rho)           # a 3 by 3 table filled with rho ...
    np.fill_diagonal(C, 1.0)           # ... and ones on the diagonal
    rest = (1 - share_2) / 0.7         # shrink the other two to make room
    weights = np.array([0.5 * rest, share_2, 0.2 * rest])
    return 100 * np.sqrt(weights @ np.diag(v) @ C @ np.diag(v) @ weights)

ranges = {
    "one correlation for all": ("rho", np.linspace(-0.2, 0.9, 12)),
    "volatility of share 2": ("vol_2", np.linspace(0.15, 0.45, 12)),
    "money in share 2": ("share_2", np.linspace(0.0, 0.6, 12)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, tries)) in zip(axes, ranges.items()):
    risks = [risk(**{key: v}) for v in tries]
    ax.plot(tries, risks, linewidth=2)
    ax.axhline(risk(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, tries[0], tries[-1], risks[0], risks[-1]])
axes[0].set_ylabel("Volatility of the portfolio, %")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "risk at low", "risk at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "0.7/fit",
  title: "The safest mix, measured from a short history",
  prints: ["SYNTHETIC", "Truly safest mix: 19.4%", "It promises   12.1%", "It really has 19.5%", "Market days beyond 4 standard deviations: 6"],
  code: String.raw`# SYNTHETIC returns of 10 shares, so that we know the true table: volatility
# 25% each, correlation 0.4 for every pair. One day in 50 is a storm: all
# moves of that day are three times as large.
shares = 10
true_cov = 0.25**2 * (0.4 * np.ones((shares, shares)) + 0.6 * np.eye(shares))
true_L = np.linalg.cholesky(true_cov)
maker = np.random.default_rng(seed=12)

def history(days):
    """Daily returns, scaled to a year. One row per share."""
    storm = np.where(maker.random(days) < 0.02, 3.0, 1.0)
    calm = true_L @ maker.standard_normal((shares, days))
    return calm * storm / np.sqrt(0.98 + 0.02 * 9)   # keeps the table exact

def safest(days):
    """Find the mix with the least variance in the data. Then ask the truth."""
    size, mix = np.linalg.eigh(np.cov(history(days)))
    best = mix[:, 0]                                 # first column: smallest
    return np.sqrt(size[0]), np.sqrt(best @ true_cov @ best)

print("SYNTHETIC returns, 10 shares")
print(f"Truly safest mix: {np.sqrt(np.linalg.eigvalsh(true_cov)[0]):.1%} a year")

lengths = [30, 60, 125, 250, 1000]
promised, real, spread = [], [], []
for days in lengths:
    runs = np.array([safest(days) for _ in range(300)])
    promised.append(runs[:, 0].mean())
    real.append(runs[:, 1].mean())
    spread.append(runs[:, 0].std())

print("With 60 days of data, over 300 repeats:")
print(f"  It promises   {promised[1]:.1%} ± {1.96 * spread[1]:.1%}")
print(f"  It really has {real[1]:.1%}")

# What does a table of covariances leave out? Follow the largest direction.
X = history(2500)
size, mix = np.linalg.eigh(np.cov(X))
market = mix[:, -1] @ X / np.sqrt(size[-1])          # in standard deviations
print(f"Market days beyond 4 standard deviations: {(abs(market) > 4).sum()}")
print(f"A normal model expects {2500 * 6.33e-5:.1f}")

fig, ax = plt.subplots()
ax.errorbar(lengths, promised, yerr=1.96 * np.array(spread), color="C1",
            marker="o", capsize=3, label="Volatility the data promises")
ax.plot(lengths, real, color="C2", marker="s", label="Volatility it really has")
ax.set_xscale("log")
ax.set_xticks(lengths, [str(d) for d in lengths])
ax.set_ylim(0, 0.25)
ax.set_xlabel("Days of data")
ax.set_ylabel("Volatility of the 'safest' mix")
ax.legend(loc="lower right")
plt.show()`,
};

const pair: Cell = {
  id: "0.7/pair",
  title: "Your turn: correlated_pair",
  code: String.raw`import numpy as np

def correlated_pair(z1, z2, rho):
    """Turn two rows of independent standard draws into two rows
    with a spread of 1 each and correlation rho. Return both."""
    raise NotImplementedError


rng = np.random.default_rng(seed=2)
x1, x2 = correlated_pair(rng.standard_normal(50_000),
                         rng.standard_normal(50_000), 0.6)
print(f"Correlation {np.corrcoef(x1, x2)[0, 1]:.2f}")
print(f"Spreads     {x1.std():.2f} and {x2.std():.2f}")`,
  check: String.raw`import numpy as np
a, b = np.array([1.0, 0.0, 2.0]), np.array([0.0, 1.0, -1.0])
out = correlated_pair(a, b, 0.6)
expect(out is not None, "correlated_pair gives nothing back. Does it end with a return line?")
expect(isinstance(out, (tuple, list, np.ndarray)) and len(out) == 2, "Return two rows, as in: return x1, x2")
x1, x2 = np.asarray(out[0], float), np.asarray(out[1], float)
expect(x1.shape == (3,) and x2.shape == (3,), "Each row should have as many numbers as z1.")
expect(np.allclose(x1, a), "The first row needs no change. The Cholesky factor starts with the row (1, 0).")
expect(not np.allclose(x2, 0.6 * a + b), "The fresh luck z2 goes in at full size, so the second row swings too much. Its spread is the square root of 1 + rho squared. Shrink z2.")
expect(not np.allclose(x2, 0.6 * a + 0.4 * b), "You shrank z2 by 1 - rho. Variances add up and spreads do not, so the variance left over is 1 - rho**2.")
expect(not np.allclose(x2, 0.6 * a + 0.64 * b), "1 - rho**2 is the variance that is left over. The number to multiply z2 by is its square root.")
expect(np.allclose(x2, 0.6 * a + 0.8 * b), f"For rho = 0.6 the second row should be 0.6 z1 + 0.8 z2. With z1 = 1 and z2 = 0 yours gives {x2[0]:.3f}, and with z1 = 0 and z2 = 1 it gives {x2[1]:.3f}.")
expect(np.allclose(correlated_pair(a, b, -0.6)[1], -0.6 * a + 0.8 * b), "For rho = -0.6 the second row should be -0.6 z1 + 0.8 z2. Does your answer keep the sign of rho?")`,
  solution: String.raw`import numpy as np

def correlated_pair(z1, z2, rho):
    """Turn two rows of independent standard draws into two rows
    with a spread of 1 each and correlation rho. Return both."""
    x1 = z1
    x2 = rho * z1 + np.sqrt(1 - rho**2) * z2
    return x1, x2


rng = np.random.default_rng(seed=2)
x1, x2 = correlated_pair(rng.standard_normal(50_000),
                         rng.standard_normal(50_000), 0.6)
print(f"Correlation {np.corrcoef(x1, x2)[0, 1]:.2f}")
print(f"Spreads     {x1.std():.2f} and {x2.std():.2f}")`,
};

export const cells = { factor, check, sensitivity, fit, pair };
