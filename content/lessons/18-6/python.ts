import type { Cell } from "@/lib/python/types";

const shares: Cell = {
  id: "18.6/shares",
  title: "Risk shares, and the portfolio that makes them equal",
  prints: ["60/40 in shares and bonds, risk shares: [0.921 0.079]", "Equal risk weights: [0.145 0.495 0.156 0.205]", "Their risk shares: [0.25 0.25 0.25 0.25]", "Volatility: 6.6%"],
  code: String.raw`import numpy as np

names = ["shares", "bonds", "property", "metals"]
vol = np.array([16.0, 6.0, 14.0, 15.0])     # made up, % a year
link = np.array([[1.0, 0.1, 0.8, 0.1],
                 [0.1, 1.0, 0.2, 0.0],
                 [0.8, 0.2, 1.0, 0.1],
                 [0.1, 0.0, 0.1, 1.0]])
cov = np.outer(vol, vol) * link             # %² a year

def brings(w, cov):
    """Share of the variance that each position brings in."""
    each = w * (cov @ w)
    return each / each.sum()

def equal_risk(cov, budget=None, rounds=200):
    """The only long portfolio whose risk shares are the budget."""
    n = len(cov)
    b = np.full(n, 1 / n) if budget is None else np.asarray(budget)
    y = np.sqrt(b / np.diag(cov))
    for _ in range(rounds):
        for i in range(n):                  # solve for one amount
            other = cov[i] @ y - cov[i, i] * y[i]
            root = np.sqrt(other**2 + 4 * cov[i, i] * b[i])
            y[i] = (root - other) / (2 * cov[i, i])
    return y / y.sum()

usual = np.array([0.6, 0.4])
print("60/40 in shares and bonds, risk shares:",
      brings(usual, cov[:2, :2]).round(3))
w = equal_risk(cov)
print("Equal risk weights:", w.round(3))
print("Their risk shares:", brings(w, cov).round(3))
print(f"Volatility: {np.sqrt(w @ cov @ w):.1f}%")
inverse = (1 / vol) / (1 / vol).sum()
print("Inverse volatility:", inverse.round(3))
print("Its risk shares:", brings(inverse, cov).round(3))`,
};

const check: Cell = {
  id: "18.6/check",
  title: "Euler's theorem, uniqueness and the tree",
  prints: ["1. Parts from slopes", "2. Largest difference between 100 starts", "3. Order of the list", "All passed: True"],
  code: String.raw`from scipy.cluster.hierarchy import leaves_list, linkage
from scipy.optimize import minimize

rng = np.random.default_rng(seed=186)
# 1. Euler: size times slope, with the slope measured by a tiny step
def spread(x):
    return np.sqrt(x @ cov @ x)

tiny = 1e-5 * np.eye(4)
slope = np.array([(spread(w + s) - spread(w - s)) / 2e-5 for s in tiny])
print(f"1. Parts from slopes: {(w * slope).round(3)}, "
      f"sum {(w * slope).sum():.3f}, volatility {spread(w):.3f}")

# 2. One solution: a general solver from 100 random starts
def goal(y):
    return y @ cov @ y / 200 - np.log(y).sum() / 4

def slopes(y):
    return cov @ y / 100 - 0.25 / y

ends = []
for _ in range(100):
    start = np.exp(rng.normal(-1, 1, size=4))
    y = minimize(goal, start, jac=slopes, method="L-BFGS-B",
                 bounds=[(1e-6, None)] * 4,
                 options={"ftol": 1e-15, "gtol": 1e-10}).x
    ends.append(y / y.sum())
gap = np.abs(np.array(ends) - w).max()
print(f"2. Largest difference between 100 starts and our rule: {gap:.1e}")

# 3. The hierarchical method, step by step
def by_tree(cov):
    s = np.sqrt(np.diag(cov))
    d = np.sqrt(np.clip((1 - cov / np.outer(s, s)) / 2, 0, None))
    far = np.sqrt(((d[:, None, :] - d[None, :, :])**2).sum(axis=2))
    pairs = far[np.triu_indices(len(cov), 1)]
    order = leaves_list(linkage(pairs, method="single"))
    x, parts = np.ones(len(cov)), [order]
    while parts:
        part = parts.pop()
        if len(part) < 2:
            continue
        halves = part[:len(part) // 2], part[len(part) // 2:]
        v = []
        for h in halves:
            inside = 1 / np.diag(cov)[h]
            inside /= inside.sum()
            v.append(inside @ cov[np.ix_(h, h)] @ inside)
        x[halves[0]] *= v[1] / (v[0] + v[1])
        x[halves[1]] *= v[0] / (v[0] + v[1])
        parts += halves
    return x, order

hand = np.array([[400.0, 320, 0, 0], [320, 400, 0, 0],
                 [0, 0, 100, 0], [0, 0, 0, 25]])
x, order = by_tree(hand)
print("3. Order of the list:", order, " weights:", x.round(3))
print("All passed:", bool(np.allclose(w * slope, spread(w) / 4, atol=1e-6)
      and gap < 1e-4 and np.isclose(x.sum(), 1)
      and np.allclose(sorted(x), [2 / 76, 2 / 76, 18 / 95, 72 / 95])))`,
};

const sensitivity: Cell = {
  id: "18.6/sensitivity",
  title: "What borrowing costs, and what the ratios would have to be",
  prints: ["borrowing costs", "ratio of bonds"],
  code: String.raw`import matplotlib.pyplot as plt

two = cov[:2, :2]                           # shares and bonds
safe = equal_risk(two)
target = np.sqrt(usual @ two @ usual)       # volatility of 60/40
size = target / np.sqrt(safe @ two @ safe)
print(f"Same volatility as 60/40 ({target:.1f}%): "
      f"hold {size:.0%} of the money")

def above_cash(x, size, ratios, extra):
    """Average above cash if the loan costs extra points more."""
    return size * x @ (ratios * vol[:2]) - max(0, size - 1) * extra

print(f"{'ratio of bonds':>14} {'60/40':>7}"
      f"{'equal risk, borrowing costs +0, +1, +2':>42}")
grid = np.linspace(0, 0.5, 60)
for r in (0.1, 0.2, 0.3, 0.4):
    ratios = np.array([0.3, r])             # shares: 0.3
    line = [above_cash(safe, size, ratios, c) for c in (0, 1, 2)]
    print(f"{r:>14.1f} {above_cash(usual, 1, ratios, 0):>6.2f}%"
          + "".join(f"{v:>13.2f}%" for v in line))

plt.plot(grid, [above_cash(usual, 1, np.array([0.3, r]), 0)
                for r in grid], color="C1", label="60/40")
for c, style in ((0, "-"), (1, "--"), (2, ":")):
    plt.plot(grid, [above_cash(safe, size, np.array([0.3, r]), c)
                    for r in grid], color="C0", linestyle=style,
             label=f"equal risk, loan at cash +{c} points")
plt.xlabel("Ratio of bonds (shares: 0.3)")
plt.ylabel("Average above cash, % a year")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "18.6/fit",
  title: "Seven rules without averages, judged by the truth",
  prints: ["SYNTHETIC", "hierarchical", "equal risk"],
  code: String.raw`# SYNTHETIC returns, not real ones. Twenty assets in families whose true
# covariances we choose, so every rule can be judged by the truth.
from scipy.optimize import nnls

maker = np.random.default_rng(seed=60)
n, runs = 20, 120

def world(sizes, inside, between):
    """True covariances: families, with volatilities from 8 to 30."""
    family = np.repeat(np.arange(len(sizes)), sizes)
    rho = np.where(family[:, None] == family[None, :], inside, between)
    np.fill_diagonal(rho, 1.0)
    s = maker.permutation(np.linspace(8, 30, n))
    return rho * np.outer(s, s)

def safest(S):
    x = np.linalg.solve(S, np.ones(len(S)))
    return x / x.sum()

def no_short(S):
    """Safest mix with weights of 0 or more."""
    root = np.linalg.cholesky(S).T
    big = 1e3 * np.sqrt(np.trace(S))
    x, _ = nnls(np.vstack([root, big * np.ones(len(S))]),
                np.r_[np.zeros(len(S)), big])
    return x / x.sum()

def shrunk(S):
    """Pull all correlations half way to their average."""
    s = np.sqrt(np.diag(S))
    rho = S / np.outer(s, s)
    middle = (rho.sum() - n) / (n * (n - 1))
    rho = 0.5 * rho + 0.5 * middle
    np.fill_diagonal(rho, 1.0)
    return safest(rho * np.outer(s, s))

rules = {"equal weights": lambda S: np.full(n, 1 / n),
         "inverse volatility":
             lambda S: S.diagonal()**-0.5 / (S.diagonal()**-0.5).sum(),
         "equal risk": lambda S: equal_risk(S, rounds=30),
         "hierarchical": lambda S: by_tree(S)[0],
         "safest, raw": safest,
         "safest, no short": no_short,
         "safest, shrunk": shrunk}
family5, uneven, alike = [5, 5, 5, 5], [9, 6, 3, 2], [20]
cases = {"A, 25 d": (family5, 0.7, 0.2, 25), "A, 60 d": (family5, 0.7, 0.2, 60),
         "A, 250 d": (family5, 0.7, 0.2, 250),
         "B, 60 d": (uneven, 0.7, 0.2, 60), "C, 60 d": (alike, 0.3, 0.3, 60)}
risk = {name: [] for name in rules}         # volatility / lowest possible
gain = {name: [] for name in rules}         # ratio / best possible
for sizes, inside, between, days in cases.values():
    a, b = ({name: [] for name in rules} for _ in range(2))
    for _ in range(runs):
        true = world(sizes, inside, between)
        r = maker.standard_t(5, size=(days, n)) / np.sqrt(5 / 3)
        S = np.cov((r @ np.linalg.cholesky(true).T).T)
        mean = 0.3 * np.sqrt(np.diag(true))  # every asset: ratio 0.3
        floor = np.sqrt(1 / np.linalg.inv(true).sum())
        top = np.sqrt(mean @ np.linalg.solve(true, mean))
        for name, rule in rules.items():
            x = rule(S)
            spread_x = np.sqrt(x @ true @ x)
            a[name].append(spread_x / floor)
            b[name].append(x @ mean / spread_x / top)
    for name in rules:
        risk[name].append(np.mean(a[name]))
        gain[name].append(np.mean(b[name]))

print(f"SYNTHETIC: {n} assets, {runs} histories for each column")
for title, result in (("True volatility / lowest possible one", risk),
                      ("Ratio / best possible, if all ratios are equal", gain)):
    print("\n" + title + "\n" + " " * 19
          + "".join(f"{k:>9}" for k in cases))
    for name, v in result.items():
        print(f"{name:<19}" + "".join(f"{x:>9.2f}" for x in v))`,
};

const yours: Cell = {
  id: "18.6/yours",
  title: "Your turn: risk_shares",
  code: String.raw`import numpy as np

def risk_shares(w, cov):
    """Share of the portfolio's risk that each position brings in.
    w: weights, cov: covariance matrix. The shares add up to 1."""
    raise NotImplementedError


cov = np.array([[256.0, 9.6], [9.6, 36.0]])    # shares and bonds
print(risk_shares(np.array([0.5, 0.5]), cov))`,
  check: String.raw`import numpy as np
cov = np.array([[400.0, 120.0, -30.0], [120.0, 225.0, 0.0], [-30.0, 0.0, 100.0]])
w = np.array([0.5, 0.3, 0.2])
out = risk_shares(w, cov)
expect(out is not None, "Your function gives back None. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (3,), f"Give back one share for each position. Yours has the shape {out.shape}.")
right = w * (cov @ w) / (w @ cov @ w)
s = np.sqrt(np.diag(cov))
expect(not np.allclose(out, w * s / (w @ s)), "These are weight times volatility. That leaves out the correlations. Use the covariance of each asset with the portfolio, cov @ w.")
expect(not np.allclose(out, (w * s)**2 / ((w * s)**2).sum()), "These are the shares for uncorrelated assets. Half of each common term belongs to each of the two. cov @ w does that.")
expect(not np.allclose(out, right * np.sqrt(w @ cov @ w)), "These are the contributions in units of volatility. Divide by the volatility once more, so that they add up to 1.")
expect(not np.allclose(out, right * (w @ cov @ w)), "These are parts of the variance. Divide by the whole variance, so that they add up to 1.")
expect(not np.allclose(out, cov @ w / (cov @ w).sum()), "You left out the size of each position. Multiply cov @ w by w.")
expect(close(out.sum(), 1.0, 1e-9), f"The shares must add up to 1. Yours add up to {out.sum():.3f}.")
expect(np.allclose(out, right), "The sum is right, but the single shares are not. Each is w[i] times (cov @ w)[i], divided by the variance.")
hedge = np.asarray(risk_shares(np.array([1.0, -0.4, 0.0]), cov), dtype=float)
expect(hedge[1] < 0, "A short position that lowers the risk must have a negative share. Do not take absolute values.")
expect(np.allclose(np.asarray(risk_shares(3 * w, cov), dtype=float), right), "The shares must stay the same if all weights are multiplied by 3.")`,
  solution: String.raw`import numpy as np

def risk_shares(w, cov):
    """Share of the portfolio's risk that each position brings in.
    w: weights, cov: covariance matrix. The shares add up to 1."""
    each = w * (cov @ w)      # size times covariance with the portfolio
    return each / each.sum()


cov = np.array([[256.0, 9.6], [9.6, 36.0]])    # shares and bonds
print(risk_shares(np.array([0.5, 0.5]), cov))`,
};

export const cells = { shares, check, sensitivity, fit, yours };
