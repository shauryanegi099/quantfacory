import type { Cell } from "@/lib/python/types";

const build: Cell = {
  id: "18.4/build",
  title: "Eight shares, two factors",
  prints: ["Numbers needed: 27 instead of 36", "Volatility of the portfolio", "own parts"],
  code: String.raw`import numpy as np

# Made-up numbers, % a year. Factor 1: the market. Factor 2: interest
# rates, so an exposure of -0.5 means: falls 0.5% if factor 2 rises 1%.
B = np.array([[1.2, 0.1], [0.9, -0.5], [1.0, 0.6], [0.7, -0.8],
              [1.4, 0.3], [0.8, -0.2], [1.1, 0.7], [0.6, -0.9]])
F = np.array([[16.0**2, -0.3 * 16 * 8],
              [-0.3 * 16 * 8, 8.0**2]])     # covariances of the factors
own = np.array([22.0, 18, 25, 15, 30, 17, 26, 14])

def covariance(B, F, own):
    """Covariance matrix of the shares: B F B' plus own variances."""
    return B @ F @ B.T + np.diag(own**2)

cov = covariance(B, F, own)
n, K = B.shape
print(f"Numbers needed: {n * K + K * (K + 1) // 2 + n} "
      f"instead of {n * (n + 1) // 2}")

w = np.array([0.30, 0.10, 0.20, 0.05, 0.20, 0.05, 0.05, 0.05])
x = B.T @ w                                 # exposures of the portfolio
parts = x * (F @ x)                         # one part for each factor
own_part = w**2 @ own**2
total = parts.sum() + own_part
print(f"Exposures: market {x[0]:.2f}, rates {x[1]:.2f}")
print(f"Volatility of the portfolio: {np.sqrt(total):.2f}%")
for name, v in zip(("market", "rates", "own parts"),
                   (*parts, own_part)):
    print(f"  {name:<10}{v:8.1f}  {v / total:6.1%}")`,
};

const check: Cell = {
  id: "18.4/check",
  title: "Three checks of the model",
  prints: ["Largest error of a simulated volatility", "Turned factors", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=184)
# 1. Simulate the factors and the own parts, and measure the covariances
days = 500_000
f = rng.multivariate_normal(np.zeros(K), F, size=days)
r = f @ B.T + rng.normal(size=(days, n)) * own
seen = np.sqrt(np.diag(np.cov(r.T)))
gap = np.abs(seen / np.sqrt(np.diag(cov)) - 1).max()
risk = (r @ w).std(ddof=1)
print(f"Largest error of a simulated volatility: {gap:.2%}")
print(f"Portfolio: simulated {risk:.2f}%, formula {np.sqrt(total):.2f}%")

# 2. Every portfolio has some risk: the smallest eigenvalue is at least
#    the smallest own variance
low = np.linalg.eigvalsh(cov).min()
print(f"Smallest eigenvalue {low:.1f}, smallest own variance "
      f"{(own**2).min():.0f}")

# 3. Other factors, same model: mix the two factors in any invertible way
A = np.array([[1.0, 0.5], [-0.4, 2.0]])
turned = covariance(B @ np.linalg.inv(A), A @ F @ A.T, own)
print("Turned factors give the same table:", np.allclose(turned, cov))
print("All passed:", bool(gap < 0.01 and abs(risk / np.sqrt(total) - 1) < .01
      and low >= (own**2).min() and np.allclose(turned, cov)))`,
};

const sensitivity: Cell = {
  id: "18.4/sensitivity",
  title: "How many factors?",
  prints: ["Best possible", "100 days", "500 days"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=19)
many, true_k = 60, 4                        # 60 shares, 4 true factors
size = np.array([15.0, 9.0, 7.0, 5.0])      # volatilities of the factors
B4 = rng.normal(size=(many, true_k))
B4[:, 0] = rng.uniform(0.7, 1.3, many)
own4 = rng.uniform(15, 30, many)
true_cov = covariance(B4, np.diag(size**2), own4)

def safest(k):
    """Fully invested mix with the lowest risk (lesson 18.2)."""
    x = np.linalg.solve(k, np.ones(len(k)))
    return x / x.sum()

def from_components(r, k):
    """Covariances from the first k principal components plus a rest."""
    S = np.cov(r.T)
    values, vectors = np.linalg.eigh(S)
    big = vectors[:, -k:] * np.sqrt(values[-k:])
    table = big @ big.T
    np.fill_diagonal(table, np.diag(S))
    return table

def risk_of(table):
    m = safest(table)
    return np.sqrt(m @ true_cov @ m)

ks = np.arange(1, 13)
print(f"Best possible: {risk_of(true_cov):.1f}%, equal weights "
      f"{np.sqrt(true_cov.mean()):.1f}%")
for c, T in (("C0", 100), ("C1", 500)):
    real, plain = np.zeros(len(ks)), 0.0
    for _ in range(25):
        r = (rng.normal(size=(T, true_k)) * size @ B4.T
             + rng.normal(size=(T, many)) * own4)
        real += [risk_of(from_components(r, k)) / 25 for k in ks]
        plain += risk_of(np.cov(r.T)) / 25
    plt.plot(ks, real, "o-", color=c, label=f"{T} days")
    print(f"{T} days: 1 factor {real[0]:.1f}%, 4 factors {real[3]:.1f}%, "
          f"12 factors {real[-1]:.1f}%, no model {plain:.1f}%")
plt.axhline(risk_of(true_cov), color="C2", label="best possible")
plt.xlabel("Number of factors in the model")
plt.ylabel("True volatility of the safest mix, %")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "18.4/fit",
  title: "Three ways to find the factors",
  prints: ["SYNTHETIC", "1. Factors observed", "2. Exposures given", "3. Neither", "inside the group"],
  code: String.raw`import numpy as np

# SYNTHETIC daily returns, not real ones: 50 shares, 500 days, two
# factors. Ten of the shares also share a third shock that no model knows.
maker = np.random.default_rng(seed=6)
T, N = 500, 50
true_B = np.column_stack([maker.uniform(0.6, 1.4, N),
                          maker.normal(0, 1, N)])
true_f = maker.normal(size=(T, 2)) * [1.0, 0.6]      # % a day
group = np.arange(N) < 10
shock = maker.normal(size=T) * 0.8
r = (true_f @ true_B.T + np.outer(shock, group)
     + maker.normal(size=(T, N)) * 1.5)
print(f"SYNTHETIC: {N} shares, {T} days, two factors and a hidden third")

# 1. The factor returns are observed: one regression over time per share
X = np.column_stack([np.ones(T), true_f])
B_hat = np.linalg.lstsq(X, r, rcond=None)[0][1:].T
print(f"1. Factors observed: exposures found with a typical error of "
      f"{np.sqrt(((B_hat - true_B)**2).mean()):.3f}")

# 2. The exposures are given: one regression over shares per day
f_hat = np.linalg.lstsq(true_B, r.T, rcond=None)[0].T
print("2. Exposures given: factor returns found, correlation with the "
      "truth", [round(float(np.corrcoef(f_hat[:, k], true_f[:, k])[0, 1]), 3)
                for k in range(2)])

# 3. Neither is known: principal components of the returns (lesson 3.8)
c = r - r.mean(axis=0)
_, vectors = np.linalg.eigh(np.cov(r.T))
scores = c @ vectors[:, ::-1][:, :2]
explained = []
for k in range(2):
    g = true_f[:, k] - true_f[:, k].mean()
    rest = g - scores @ np.linalg.lstsq(scores, g, rcond=None)[0]
    explained.append(round(float(1 - rest.var() / g.var()), 3))
print("3. Neither: share of each true factor inside the first two "
      "components", explained)

# What is left over?
left = r - X @ np.linalg.lstsq(X, r, rcond=None)[0]
C = np.corrcoef(left.T)
inside = C[np.ix_(group, group)][np.triu_indices(10, 1)].mean()
others = C[np.ix_(~group, ~group)][np.triu_indices(40, 1)].mean()
print(f"Correlation of the residuals: {inside:.2f} inside the group of "
      f"ten, {others:.2f} among the others")
w10 = group / 10
print(f"Own part of an equal mix of the ten: model says "
      f"{np.sqrt(w10**2 @ left.var(axis=0)):.2f}% a day, "
      f"data say {(left @ w10).std():.2f}%")`,
};

const yours: Cell = {
  id: "18.4/yours",
  title: "Your turn: split_risk",
  code: String.raw`import numpy as np

def split_risk(w, B, F, own):
    """Divide the variance of a portfolio. Give back a list with one part
    for each factor, and the own part as a second result.
    w: weights, B: exposures (assets by factors), F: covariance matrix
    of the factors, own: volatilities of the residuals."""
    raise NotImplementedError


B = np.array([[1.0, 0.0], [0.0, 1.0]])         # the fund of the animation
F = np.array([[256.0, 256.0], [256.0, 400.0]])
print(split_risk(np.array([1.0, -0.5]), B, F, np.array([4.0, 0.0])))`,
  check: String.raw`import numpy as np
B = np.array([[1.0, 0.2], [0.8, -0.5], [1.3, 0.4]])
F = np.array([[225.0, 40.0], [40.0, 100.0]])
own = np.array([20.0, 15.0, 25.0])
w = np.array([0.5, 0.3, -0.2])
out = split_risk(w, B, F, own)
expect(hasattr(out, "__len__") and len(out) == 2, "Give back two results: the list of factor parts, and the own part.")
parts, rest = np.asarray(out[0], dtype=float), float(out[1])
x = B.T @ w
expect(parts.shape == (2,), f"There are two factors, so give two factor parts. Yours has the shape {parts.shape}.")
expect(not close(rest, w @ own**2, 1e-9), "The weights must be squared in the own part: w² times own².")
expect(not close(rest, w**2 @ own, 1e-9), "You used the own volatilities. Square them: variances add up, volatilities do not.")
expect(close(rest, w**2 @ own**2, 1e-9), "The own part is the sum of w² times the own variances.")
expect(not np.allclose(parts, x**2 * np.diag(F)), "You left out the covariance of the two factors. Then the parts do not add up to the variance. Use x times (F x).")
expect(abs(parts.sum() - x @ F @ x) < 1e-8, f"The factor parts must add up to x'Fx = {x @ F @ x:.2f}. Yours add up to {parts.sum():.2f}.")
expect(np.allclose(parts, x * (F @ x)), "The sum is right. For each factor take its exposure times the matching entry of F x.")`,
  solution: String.raw`import numpy as np

def split_risk(w, B, F, own):
    """Divide the variance of a portfolio. Give back a list with one part
    for each factor, and the own part as a second result.
    w: weights, B: exposures (assets by factors), F: covariance matrix
    of the factors, own: volatilities of the residuals."""
    x = B.T @ w                                # exposures of the portfolio
    return x * (F @ x), float(w**2 @ np.asarray(own)**2)


B = np.array([[1.0, 0.0], [0.0, 1.0]])         # the fund of the animation
F = np.array([[256.0, 256.0], [256.0, 400.0]])
print(split_risk(np.array([1.0, -0.5]), B, F, np.array([4.0, 0.0])))`,
};

export const cells = { build, check, sensitivity, fit, yours };
