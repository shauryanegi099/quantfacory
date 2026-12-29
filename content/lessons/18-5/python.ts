import type { Cell } from "@/lib/python/types";

const views: Cell = {
  id: "18.5/views",
  title: "The market, one opinion, new averages",
  prints: ["Averages behind the market portfolio: [5.87 0.78 4.68 1.01]", "New averages: [7.38 0.92 6.34 1.19]", "New holdings: [0.45 0.35 0.36 0.05]"],
  code: String.raw`import numpy as np

names = ["shares", "bonds", "property", "metals"]
vol = np.array([16.0, 6.0, 14.0, 15.0])     # made up, % a year
link = np.array([[1.0, 0.1, 0.8, 0.1],
                 [0.1, 1.0, 0.2, 0.0],
                 [0.8, 0.2, 1.0, 0.1],
                 [0.1, 0.0, 0.1, 1.0]])
cov = np.outer(vol, vol) * link             # %² a year
market = np.array([0.45, 0.35, 0.15, 0.05])
gamma, tau = 4.0, 0.05

def holdings(excess):
    """Best portfolio of lesson 18.2 for averages above cash, in %."""
    return 100 * np.linalg.solve(cov, excess) / gamma

def update(prior, spread, P, q, doubt):
    """New averages after the opinions P e = q with error table doubt."""
    seen = P @ spread @ P.T + doubt         # k by k
    gain = spread @ P.T @ np.linalg.inv(seen)
    return prior + gain @ (q - P @ prior)

prior = gamma * cov @ market / 100          # reverse optimisation, n
print("Averages behind the market portfolio:", prior.round(2))

P = np.array([[0.0, 0.0, 1.0, 0.0]])        # one opinion: property, 1 by 4
q = np.array([8.0])                         # earns 8% above cash
doubt = tau * P @ cov @ P.T                 # as uncertain as the market
new = update(prior, tau * cov, P, q, doubt)
print("New averages:", new.round(2))
print("New holdings:", holdings(new).round(2))
typed = prior.copy()
typed[2] = 8.0
print("Typed in without the update:", holdings(typed).round(2))`,
};

const check: Cell = {
  id: "18.5/check",
  title: "Four formulas against brute force",
  prints: ["1. Averages after the opinion", "2. Worst case", "3. Without short positions", "All passed: True"],
  code: String.raw`from scipy.optimize import minimize

rng = np.random.default_rng(seed=185)
# 1. Draw true averages from the prior, let an opinion with an error look
#    at each of them, and keep the draws whose opinion came out near 8
e = rng.multivariate_normal(prior, tau * cov, size=2_000_000)
said = e[:, 2] + rng.normal(0, np.sqrt(doubt[0, 0]), size=len(e))
kept = e[np.abs(said - 8) < 0.1].mean(axis=0)
print(f"1. Averages after the opinion: draws {kept.round(2)}, "
      f"formula {new.round(2)}")

# 2. The worst average return of a portfolio inside the ellipsoid
w, error, kappa = np.array([0.6, 0.5, -0.4, 0.3]), cov / 10, 1.5
z = rng.normal(size=(400_000, 4))
z /= np.sqrt((z**2).sum(axis=1, keepdims=True))   # points on a sphere
inside = prior + kappa * z @ np.linalg.cholesky(error).T
exact = w @ prior - kappa * np.sqrt(w @ error @ w)
worst = (inside @ w).min()
print(f"2. Worst case: draws {worst:.3f}, formula {exact:.3f}")

# 3. The safest mix without short positions is the plain safest mix of a
#    shrunk table
data = rng.multivariate_normal(prior, cov, size=36)
S = np.cov(data.T)
safe = minimize(lambda v: v @ S @ v, np.full(4, 0.25), method="SLSQP",
                jac=lambda v: 2 * S @ v, bounds=[(0, None)] * 4,
                constraints={"type": "eq", "fun": lambda v: v.sum() - 1},
                options={"ftol": 1e-14, "maxiter": 500}).x
push = S @ safe - safe @ S @ safe           # zero where a fund is held
shrunk = S - np.add.outer(push, push)
plain = np.linalg.solve(shrunk, np.ones(4))
plain /= plain.sum()
print(f"3. Without short positions: {safe.round(3)}, "
      f"from the shrunk table: {plain.round(3)}")

# 4. Holdings move only along the opinion
moved = holdings(new) - market
print("4. Change of the holdings:", moved.round(4))
print("All passed:", bool(np.abs(kept - new).max() < 0.02
      and 0 <= worst - exact < 0.02 and np.abs(safe - plain).max() < 1e-3
      and np.abs(moved[[0, 1, 3]]).max() < 1e-9))`,
};

const sensitivity: Cell = {
  id: "18.5/sensitivity",
  title: "What tau does, and what it does not do",
  prints: ["doubt grows with tau", "doubt fixed"],
  code: String.raw`import matplotlib.pyplot as plt

print("Property held after the opinion (15% in the market)")
print(f"{'tau':>6} {'doubt grows with tau':>22} {'doubt fixed':>13}")
for t in (0.01, 0.05, 0.2, 1.0):
    along = update(prior, t * cov, P, q, t * P @ cov @ P.T)
    fixed = update(prior, t * cov, P, q, 0.05 * P @ cov @ P.T)
    print(f"{t:>6} {holdings(along)[2]:>22.1%} {holdings(fixed)[2]:>13.1%}")

error = np.linspace(0.05, 12, 100)          # standard error of the opinion
paths = np.array([holdings(update(prior, tau * cov, P, q,
                                  np.array([[s**2]]))) for s in error])
for i, n in enumerate(names):
    plt.plot(error, paths[:, i], label=n)
plt.axvline(np.sqrt(tau) * vol[2], color="C4", linewidth=1, linestyle="--")
plt.xlabel("Standard error of the opinion, points")
plt.ylabel("Part of the money")
plt.ylim(0, 0.8)
plt.legend(ncol=2)
plt.show()`,
};

const fit: Cell = {
  id: "18.5/fit",
  title: "Five ways to use the same ten years",
  prints: ["SYNTHETIC", "plug-in", "market only"],
  code: String.raw`# SYNTHETIC histories, not real ones: ten years of monthly returns with
# fat tails, drawn 1,000 times from a world whose averages we know.
maker = np.random.default_rng(seed=18)
years, months, runs = 10, 120, 1000
root = np.linalg.cholesky(cov / 12)

def no_short(excess, table):
    """Best holdings without short positions, by a simple climb."""
    x, step = np.full(4, 0.1), 100 / gamma / np.linalg.eigvalsh(table)[-1]
    for _ in range(300):
        x = np.maximum(0, x + step * (excess - gamma * table @ x / 100))
    return x

def all_rules(excess, table):
    solve = np.linalg.solve(table, excess)
    size = excess @ solve                   # squared promised ratio
    keep = max(0.0, 1 - 1.0 / np.sqrt(years * size))
    weight = tau * years / (1 + tau * years)
    mixed = prior + weight * (excess - prior)
    return {"plug-in": 100 * solve / gamma,
            "no short": no_short(excess, table),
            "worst case": keep * 100 * solve / gamma,
            "prior + data": 100 * np.linalg.solve(table, mixed) / gamma,
            "market only": market}

worlds = {"A: averages of the market": prior,
          "B: far from the market": np.array([1.0, 2.5, 1.0, 6.0])}
print(f"SYNTHETIC: {runs} histories of {years} years. Average worth above "
      f"cash,\n% a year, and share of histories worse than cash")
for name, e in worlds.items():
    got = {}
    for _ in range(runs):
        shock = maker.standard_t(5, size=(months, 4)) / np.sqrt(5 / 3)
        r = e / 12 + shock @ root.T
        rules = all_rules(12 * r.mean(axis=0), 12 * np.cov(r.T))
        for rule, x in rules.items():
            got.setdefault(rule, []).append(
                x @ e - gamma * x @ cov @ x / 200)
    best = 100 * e @ np.linalg.solve(cov, e) / gamma / 2
    print(f"\n{name} (best possible {best:.2f})")
    for rule, v in got.items():
        v = np.array(v)
        print(f"  {rule:<13}{v.mean():6.2f}   {np.mean(v < 0):4.0%}")`,
};

const yours: Cell = {
  id: "18.5/yours",
  title: "Your turn: one_opinion",
  code: String.raw`import numpy as np

def one_opinion(market, cov, gamma, pick, value, trust):
    """New averages above cash (in %) after a single opinion.
    market: weights, cov: covariances in %², gamma: risk aversion,
    pick: the portfolio the opinion is about, value: its average return
    in the opinion (in %), trust: 0 = ignore it, 1 = believe it fully."""
    raise NotImplementedError


cov = np.array([[256.0, 179.2], [179.2, 196.0]])   # shares, property
market = np.array([0.7, 0.3])
pick = np.array([0.0, 1.0])
print(one_opinion(market, cov, 4.0, pick, 8.0, 0.5))`,
  check: String.raw`import numpy as np
cov = np.array([[256.0, 9.6, 179.2], [9.6, 36.0, 16.8], [179.2, 16.8, 196.0]])
m = np.array([0.5, 0.3, 0.2])
pi = 4.0 * cov @ m / 100
p = np.array([-1.0, 0.0, 1.0])
out = one_opinion(m, cov, 4.0, p, 1.0, 0.0)
expect(out is not None, "Your function gives back None. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (3,), f"Give back one average for each asset. Yours has the shape {out.shape}.")
expect(not np.allclose(out, 100 * pi), "Units: covariances are in %², and averages in %. Divide gamma times cov times weights by 100.")
expect(np.allclose(out, pi), "With a trust of 0 the averages must be those behind the market portfolio: gamma · cov @ market / 100.")
full = np.asarray(one_opinion(m, cov, 4.0, p, 1.0, 1.0), dtype=float)
expect(close(p @ full, 1.0, 1e-8), f"With a trust of 1 the portfolio of the opinion must earn exactly the value, 1%. Yours earns {p @ full:.2f}%.")
s = cov @ p
right = pi + s / (p @ s) * (1.0 - p @ pi)
expect(np.allclose(full, right), "The opinion is met, but the correction is divided wrongly. It must be proportional to cov @ pick, the covariance of each asset with the portfolio of the opinion.")
half = np.asarray(one_opinion(m, cov, 4.0, p, 1.0, 0.5), dtype=float)
expect(np.allclose(half, (pi + right) / 2), "With a trust of 0.5 the averages must lie half way between those for 0 and for 1.")
w = 100 * np.linalg.solve(cov, half) / 4.0
expect(np.allclose((w - m)[1], 0), "A fund that is not in the opinion must keep its weight.")`,
  solution: String.raw`import numpy as np

def one_opinion(market, cov, gamma, pick, value, trust):
    """New averages above cash (in %) after a single opinion.
    market: weights, cov: covariances in %², gamma: risk aversion,
    pick: the portfolio the opinion is about, value: its average return
    in the opinion (in %), trust: 0 = ignore it, 1 = believe it fully."""
    prior = gamma * cov @ market / 100
    with_pick = cov @ pick                     # covariance with the opinion
    surprise = value - pick @ prior
    return prior + trust * with_pick / (pick @ with_pick) * surprise


cov = np.array([[256.0, 179.2], [179.2, 196.0]])   # shares, property
market = np.array([0.7, 0.3])
pick = np.array([0.0, 1.0])
print(one_opinion(market, cov, 4.0, pick, 8.0, 0.5))`,
};

export const cells = { views, check, sensitivity, fit, yours };
