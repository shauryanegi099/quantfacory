import type { Cell } from "@/lib/python/types";

const pair: Cell = {
  id: "23.9/pair",
  title: "Turn one year into another",
  prints: ["SYNTHETIC", "In sorted order"],
  code: String.raw`import numpy as np
from scipy.optimize import linear_sum_assignment

# SYNTHETIC: 250 daily returns in percent, from a calm year and from a wild one
g = np.random.default_rng(seed=239)
calm = 0.05 + 0.8 * g.standard_normal(250)
wild = -0.05 + 1.1 * g.standard_t(4, 250)

# Each day of the calm year gets a partner in the wild year. What is the
# average distance between partners?
print("SYNTHETIC. Average distance of the partners, in percent")
print(f"By chance:         {np.abs(calm - g.permutation(wild)).mean():.3f}")
print(f"In sorted order:   {np.abs(np.sort(calm) - np.sort(wild)).mean():.3f}")

far = np.abs(calm[:, None] - wild[None, :])
i, j = linear_sum_assignment(far)                # the best of all pairings
print(f"Best of all pairs: {far[i, j].mean():.3f}")

# The same number as an area between the two distribution functions
x = np.sort(np.r_[calm, wild])
F = np.searchsorted(np.sort(calm), x, side="right") / 250
G = np.searchsorted(np.sort(wild), x, side="right") / 250
print(f"Area between them: {(np.abs(F - G)[:-1] * np.diff(x)).sum():.3f}")

print("\nSome partners in sorted order (calm -> wild)")
for q in (0, 12, 62, 124, 187, 237, 249):
    print(f"day {q + 1:3d}: {np.sort(calm)[q]:6.2f} -> {np.sort(wild)[q]:6.2f}")`,
};

const range: Cell = {
  id: "23.9/range",
  title: "All prices that the options allow",
  prints: ["Contract", "Square of the move"],
  code: String.raw`from scipy.optimize import linprog
from scipy.sparse import kron, eye, vstack, csr_matrix
from scipy.stats import norm

def spread_out(vol, grid):
    """Probabilities on a grid, from the average payoffs of calls."""
    z = norm.ppf((np.arange(200_000) + 0.5) / 200_000)
    S = 100 * np.exp(vol * z - vol**2 / 2)
    calls = np.array([np.maximum(S - k, 0).mean() for k in grid])
    calls[0], calls[-1] = 100 - grid[0], 0
    slope = np.diff(calls) / np.diff(grid)
    return np.r_[1 + slope[0], np.diff(slope), -slope[-1]]

x = np.arange(70, 131, 5.0)                      # price after 3 months
y = np.arange(60, 151, 5.0)                      # price after 6 months
p = spread_out(0.2 * 0.25**0.5, x)               # both known from option prices
q = spread_out(0.2 * 0.50**0.5, y)
X, Y = np.meshgrid(x, y, indexing="ij")

def limits(payoff, fair=True, full=False):
    """Lowest and highest average payoff over all ways to join the two dates."""
    n, m = X.shape
    rows = [kron(eye(n), np.ones((1, m))), kron(np.ones((1, n)), eye(m))]
    sums = [p, q]
    if fair:                                     # on average no move from x to y
        i = np.repeat(np.arange(n), m)
        rows.append(csr_matrix(((Y - X).ravel(), (i, np.arange(n * m))),
                               shape=(n, n * m)))
        sums.append(np.zeros(n))
    A, b = vstack(rows).tocsr(), np.concatenate(sums)
    low = linprog(payoff.ravel(), A_eq=A, b_eq=b)
    high = linprog(-payoff.ravel(), A_eq=A, b_eq=b)
    return (low, high) if full else (low.fun, -high.fun)

contracts = {"Size of the move": np.abs(Y - X),
             "Call on the average": np.maximum((X + Y) / 2 - 100, 0),
             "100 if both above 105": 100.0 * ((X > 105) & (Y > 105)),
             "Square of the move": (Y - X)**2}

# What the usual model says: independent steps with volatility 20%
g = np.random.default_rng(seed=2391)
z = g.standard_normal((2, 400_000))
S1 = 100 * np.exp(0.1 * z[0] - 0.005)
S2 = S1 * np.exp(0.1 * z[1] - 0.005)
usual = {"Size of the move": np.abs(S2 - S1).mean(),
         "Call on the average": np.maximum((S1 + S2) / 2 - 100, 0).mean(),
         "100 if both above 105": 100 * np.mean((S1 > 105) & (S2 > 105)),
         "Square of the move": ((S2 - S1)**2).mean()}
print("                         any joining      no free money      usual")
print("Contract                 low     high     low     high       model")
for name, pay in contracts.items():
    a, b = limits(pay, fair=False), limits(pay)
    print(f"{name:22s} {a[0]:6.2f} {a[1]:8.2f} {b[0]:7.2f} {b[1]:8.2f} "
          f"{usual[name]:10.2f}")`,
};

const check: Cell = {
  id: "23.9/check",
  title: "The hedge that proves the limit",
  prints: ["Cheapest plan", "All passed: True"],
  code: String.raw`pay = np.abs(Y - X)
low, high = limits(pay, full=True)
n, m = X.shape

# Test 1: the joining has the right sums, and is fair
P = low.x.reshape(n, m)
sums = max(np.abs(P.sum(1) - p).max(), np.abs(P.sum(0) - q).max(),
           np.abs((P * (Y - X)).sum(1)).max())
print(f"Cheapest plan: largest error in its conditions {sums:.0e}")

# Test 2: the prices of the conditions are a hedge. Options on the first date
# pay u(x), options on the second w(y), and h(x) shares are held in between.
def hedge(answer):
    prices = answer.eqlin.marginals
    u, w, h = prices[:n], prices[n:n + m], prices[n + m:]
    return u[:, None] + w[None, :] + h[:, None] * (Y - X), p @ u + q @ w
below, cost_low = hedge(low)
above, cost_high = hedge(high)
print(f"Bought for {cost_low:.3f}: never pays more than the contract, "
      f"largest excess {(below - pay).max():.0e}")
print(f"Bought for {-cost_high:.3f}: never pays less than the contract, "
      f"largest gap {(pay + above).max():.0e}")

# Test 3: the square of the move has one price only
one = limits((Y - X)**2)
known = q @ y**2 - p @ x**2
print(f"Square of the move: {one[0]:.3f} to {one[1]:.3f}, "
      f"from the two distributions {known:.3f}")
print("All passed:", bool(sums < 1e-7 and (below - pay).max() < 1e-7
      and (pay + above).max() < 1e-7 and abs(cost_low - low.fun) < 1e-7
      and abs(one[0] - known) < 1e-6 and abs(one[1] - known) < 1e-6))`,
};

const sensitivity: Cell = {
  id: "23.9/sensitivity",
  title: "What makes the range narrow?",
  prints: ["Known strikes"],
  code: String.raw`import matplotlib.pyplot as plt

def with_strikes(strikes, payoff):
    """Limits if only calls with these strikes are quoted, on both dates."""
    n, m = X.shape
    rows, sums = [np.ones((n, m)), X], [1.0, 100.0]
    for grid, chance, S in ((x, p, X), (y, q, Y)):
        for k in strikes:
            rows.append(np.maximum(S - k, 0))
            sums.append(chance @ np.maximum(grid - k, 0))
    for i in np.arange(n):                               # fair from each point x
        rows.append(np.where(X == x[i], Y - X, 0))
        sums.append(0.0)
    A = np.array([row.ravel() for row in rows])
    return (linprog(payoff.ravel(), A_eq=A, b_eq=sums).fun,
            -linprog(-payoff.ravel(), A_eq=A, b_eq=sums).fun)

move = np.abs(Y - X)
print("Known strikes on both dates    lowest    highest")
counts, rows = (1, 3, 5, 7, 9, 11), []
for count in counts:
    known = 100 + 5.0 * (np.arange(count) - count // 2)
    rows.append(with_strikes(known, move))
    a, b = rows[-1]
    print(f"{known[0]:10.0f} to {known[-1]:3.0f} {a:19.2f} {b:10.2f}")
print(f"{'all':>14s} {limits(move)[0]:22.2f} {limits(move)[1]:10.2f}")

fig, ax = plt.subplots()
rows = np.array(rows)
ax.fill_between(counts, rows[:, 0], rows[:, 1], color="C0", alpha=0.2)
ax.plot(counts, rows[:, 0], "o-", color="C0", label="Lowest")
ax.plot(counts, rows[:, 1], "o-", color="C1", label="Highest")
ax.axhline(usual["Size of the move"], color="C2", ls="--", label="Usual model")
ax.set_xlabel("Number of known strikes")
ax.set_ylabel("Price of the size of the move")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.9/fit",
  title: "From rounded quotes to a range",
  prints: ["SYNTHETIC"],
  code: String.raw`# SYNTHETIC: a share whose volatility is 12% or 28%. After 3 months it stays as it
# is with probability 0.8. We see only call prices, rounded to 0.05.
g = np.random.default_rng(seed=2390)
N = 400_000
wild1 = g.random(N) < 0.5
wild2 = np.where(g.random(N) < 0.8, wild1, ~wild1)
sd1, sd2 = (np.where(w, 0.28, 0.12) * 0.5 for w in (wild1, wild2))
A1 = 100 * np.exp(sd1 * g.standard_normal(N) - sd1**2 / 2)
A2 = A1 * np.exp(sd2 * g.standard_normal(N) - sd2**2 / 2)
strikes = np.arange(75, 131, 5.0)
exact = np.array([[np.maximum(S - k, 0).mean() for k in strikes]
                  for S in (A1, A2)])
quotes = np.round(20 * exact) / 20

def from_quotes(payoff, x, y, error=0.03):
    """Limits over all fair worlds with call prices this near to the quotes."""
    U, W = np.meshgrid(x, y, indexing="ij")
    calls = np.array([np.maximum(S - k, 0).ravel()
                      for S in (U, W) for k in strikes])
    seen = quotes.ravel()
    same = np.array([np.ones(U.size), U.ravel() - 100]
                    + [np.where(U == v, W - U, 0).ravel() for v in x])
    b = np.r_[1, np.zeros(len(same) - 1)]
    pay = payoff(U, W).ravel()
    return [s * linprog(s * pay, A_ub=np.r_[calls, -calls],
                        b_ub=np.r_[seen + error, error - seen],
                        A_eq=same, b_eq=b).fun for s in (1, -1)]

grids = np.arange(50, 166, 5.0), np.arange(40, 201, 5.0)
low, high = from_quotes(lambda a, b: np.abs(b - a), *grids)
sd = quotes[0][5] / 39.9, quotes[1][5] / 39.9        # from the calls at 100
usual_price = 79.8 * (sd[1]**2 - sd[0]**2)**0.5
print("SYNTHETIC: price of the size of the move from month 3 to month 6")
print(f"Range that the quotes allow: {low:.2f} to {high:.2f}")
print(f"Usual model, from the calls at 100: {usual_price:.2f}")
print(f"True average in this world: {np.abs(A2 - A1).mean():.2f}")
low2, high2 = from_quotes(lambda a, b: (b - a)**2, *grids)
print(f"Square of the move: {low2:.0f} to {high2:.0f}, "
      f"true {((A2 - A1)**2).mean():.0f}")`,
};

const exercise: Cell = {
  id: "23.9/exercise",
  title: "Your turn: the distance",
  code: String.raw`import numpy as np

def distance(p, q, x):
    """Transport distance of two distributions on the points x.
    x is sorted, but the gaps may differ. It is the area
    between the two distribution functions."""
    raise NotImplementedError


x = np.array([0.0, 1.0, 3.0])
print(distance(np.array([0.5, 0.5, 0.0]),
               np.array([0.0, 0.5, 0.5]), x))`,
  check: String.raw`import numpy as np
x = np.array([0.0, 1.0, 3.0])
a, b = np.array([0.5, 0.5, 0.0]), np.array([0.0, 0.5, 0.5])
d = distance(a, b, x)
expect(d is not None, "distance gives nothing back. Does it end with a return line?")
expect(np.ndim(d) == 0, "Give back one number.")
expect(not close(d, 1.0, 1e-9), "The gaps between the points differ: 1 and 2. Multiply each difference by the gap behind it.")
expect(close(d, 1.5, 1e-9), f"Half of the mass moves from 0 to 3: 0.5 * 3 = 1.5. You have {d:.3f}.")
expect(close(distance(b, a, x), 1.5, 1e-9), "The way back must be as long. Did you take the size of the difference?")
expect(close(distance(a, a, x), 0, 1e-12), "The distance of a distribution to itself is 0.")
g = np.random.default_rng(3)
x = np.sort(g.uniform(-5, 5, 40))
s, t = g.integers(0, 40, 300), g.integers(5, 35, 300)
p, q = np.bincount(s, minlength=40) / 300, np.bincount(t, minlength=40) / 300
want = np.abs(np.sort(x[s]) - np.sort(x[t])).mean()
expect(close(distance(p, q, x), want, 1e-9), "On a longer example it does not agree with sorting two samples and comparing them.")`,
  solution: String.raw`import numpy as np

def distance(p, q, x):
    """Transport distance of two distributions on the points x.
    x is sorted, but the gaps may differ. It is the area
    between the two distribution functions."""
    apart = np.abs(np.cumsum(p) - np.cumsum(q))
    return (apart[:-1] * np.diff(x)).sum()


x = np.array([0.0, 1.0, 3.0])
print(distance(np.array([0.5, 0.5, 0.0]),
               np.array([0.0, 0.5, 0.5]), x))`,
};

export const cells = { pair, range, check, sensitivity, fit, exercise };
