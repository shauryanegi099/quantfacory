import type { Cell } from "@/lib/python/types";

const tail: Cell = {
  id: "18.11/tail",
  title: "A tail fitted to ten years of days",
  prints: ["Shape", "40 years"],
  code: String.raw`import numpy as np
from scipy.optimize import minimize
from scipy.stats import norm, t

rng = np.random.default_rng(seed=1811)
n = 2500                                    # ten years of days
loss = 10_000 * rng.standard_t(4, size=n) / np.sqrt(2)     # fat tails

def minus_log_likelihood(p, y):
    """p holds the shape xi and the logarithm of the scale beta."""
    xi, beta = p[0], np.exp(p[1])
    if abs(xi) < 1e-9:
        return len(y) * p[1] + y.sum() / beta
    inside = 1 + xi * y / beta
    if inside.min() <= 0:                   # beyond the end of the tail
        return np.inf
    return len(y) * p[1] + (1 + 1 / xi) * np.log(inside).sum()

def fit_tail(loss, share):
    """Threshold, shape and scale from the largest losses."""
    x = np.sort(loss)
    m = int(share * len(x))
    u, y = x[-m - 1], x[-m:] - x[-m - 1]
    r = minimize(minus_log_likelihood, [0.1, np.log(y.mean())], args=(y,),
                 method="Nelder-Mead", options={"xatol": 1e-6, "fatol": 1e-9})
    return u, r.x[0], np.exp(r.x[1]), m

def far_loss(chance, share, u, xi, beta):
    """Loss that is passed with this chance on a day (chance < share)."""
    return u + beta / xi * ((chance / share) ** -xi - 1)

share = 0.05
u, xi, beta, m = fit_tail(loss, share)
print(f"Threshold {u:,.0f}, {m} losses beyond it")
print(f"Shape {xi:.3f} ± {1.96 * (1 + xi) / np.sqrt(m):.3f}, "
      f"scale {beta:,.0f}")
print("One day in      sorted list   fitted tail   bell curve     truth")
for days, name in ((100, "100"), (1000, "1,000"), (2500, "10 years"),
                   (10_000, "40 years")):
    k = int(np.ceil((1 - 1 / days) * n - 1e-9))
    past = f"{np.sort(loss)[k - 1]:,.0f}" if days < n else "none"
    print(f"{name:10} {past:>16} "
          f"{far_loss(1 / days, share, u, xi, beta):13,.0f} "
          f"{loss.std() * norm.isf(1 / days):12,.0f} "
          f"{10_000 * t.isf(1 / days, 4) / np.sqrt(2):9,.0f}")`,
};

const check: Cell = {
  id: "18.11/check",
  title: "The fit against SciPy, and its error against the formula",
  prints: ["By hand", "Spread of the shape"],
  code: String.raw`from scipy.stats import genpareto

# 1. The same losses, fitted by SciPy
y = np.sort(loss)[-m:] - u
theirs = genpareto.fit(y, floc=0)
print(f"By hand: shape {xi:.4f}, scale {beta:,.1f}")
print(f"SciPy:   shape {theirs[0]:.4f}, scale {theirs[2]:,.1f}")

def quick_fit(y, steps=240):
    """The same fit for many rows of y at once, by a search over
    c = xi / beta. For a given c the best xi is the average of
    log(1 + c * y)."""
    mean = y.mean(axis=1, keepdims=True)
    c = np.concatenate([-np.geomspace(0.9, 0.001, 40) / y.max(axis=1,
                        keepdims=True), np.geomspace(0.001, 30, steps) / mean],
                       axis=1)
    shape = np.array([np.log1p(ci[:, None] * yi).mean(axis=1)
                      for ci, yi in zip(c, y)])
    level = np.log(shape / c) + shape       # minus the log likelihood / m
    best = level.argmin(axis=1)[:, None]
    shape = np.take_along_axis(shape, best, 1)[:, 0]
    return shape, shape / np.take_along_axis(c, best, 1)[:, 0]

# 2. Excesses drawn from the exact tail: is (1 + xi) / sqrt(m) the error?
rng = np.random.default_rng(seed=1812)
for true, count in ((0.25, 125), (0.25, 500), (0.0001, 125)):
    draws = ((rng.random((1500, count))) ** -true - 1) / true
    shape, _ = quick_fit(draws)
    print(f"Spread of the shape, true {true:.2f}, {count} losses: "
          f"{shape.std():.3f}, formula {(1 + true) / np.sqrt(count):.3f}")`,
};

const sensitivity: Cell = {
  id: "18.11/sensitivity",
  title: "Where should the tail begin?",
  prints: ["share kept"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=1813)
records = np.sort(rng.standard_t(4, size=(600, n)), axis=1) / np.sqrt(2)
truth = t.isf(1e-4, 4) / np.sqrt(2)

print(f"One day in 40 years, truth {10_000 * truth:,.0f}")
print("share kept   losses   middle estimate      95% of the records")
spread = {}
for part in (0.2, 0.1, 0.05, 0.02):
    count = int(part * n)
    edge = records[:, -count - 1]
    shape, scale = quick_fit(records[:, -count:] - edge[:, None])
    far = far_loss(1e-4, part, edge, shape, scale)
    low, middle, high = 10_000 * np.quantile(far, [0.025, 0.5, 0.975])
    spread[part] = (low, middle, high)
    print(f"{part:10.0%} {count:8}   {middle:15,.0f}   "
          f"{low:9,.0f} to {high:7,.0f}")

for k, (part, (low, middle, high)) in enumerate(spread.items()):
    plt.plot([k, k], [low / 1000, high / 1000], "C0", lw=6, alpha=0.4)
    plt.plot(k, middle / 1000, "o", color="C0")
plt.axhline(10 * truth, color="C2", lw=2, label="truth")
plt.axhline(10 * norm.isf(1e-4), color="C4", ls="--", label="bell curve")
plt.xticks(range(4), [f"{p:.0%}" for p in spread])
plt.xlabel("Share of the days that count as the tail")
plt.ylabel("Loss of one day in 40 years, thousands")
plt.ylim(0, None)
plt.legend()
plt.show()`,
};

const stress: Cell = {
  id: "18.11/stress",
  title: "Three kinds of stress test for one book",
  prints: ["History", "Scenario", "Reverse"],
  code: String.raw`# Book: 1,000,000 in share A, minus 800,000 in share B, and options sold
# on A. The moves are in percent, with volatilities of 1% a day.
cov = np.array([[1.0, 0.9], [0.9, 1.0]])
capital = 20_000

def book_loss(move, options=True):
    a, b = move[..., 0], move[..., 1]
    straight = -10_000 * a + 8_000 * b
    return straight + options * 2_000 * (a**2 - 1)      # a bowl in a

# 1. History: today's book on the days of a SYNTHETIC record
rng = np.random.default_rng(seed=1814)
wild = np.sqrt(4 / rng.chisquare(4, size=(n, 1)) / 2)   # fat tails
days = rng.multivariate_normal([0, 0], cov, size=n) * wild
past = book_loss(days)
print(f"History: worst of {n} days {past.max():,.0f}, on a day with "
      f"A {days[past.argmax()][0]:+.1f}%, B {days[past.argmax()][1]:+.1f}%")

# 2. A made-up scenario
for name, move in (("both fall by 6%", [-6, -6]),
                   ("A falls by 4%, B stays", [-4, 0]),
                   ("A rises by 5%, B by 4%", [5, 4])):
    print(f"Scenario: {name:24} loss "
          f"{book_loss(np.array(move, dtype=float)):8,.0f}")

# 3. Reverse: the most likely move that costs the whole capital
inverse = np.linalg.inv(cov)
for options in (False, True):
    best = min((minimize(lambda x: x @ inverse @ x, start, method="SLSQP",
                         constraints={"type": "eq", "fun": lambda x:
                         (book_loss(x, options) - capital) / 1000})
                for start in ([-3.0, -1.0], [3.0, 4.0], [-3.0, 0.0])),
               key=lambda r: r.fun if r.success else np.inf)
    print(f"Reverse, {'with' if options else 'without'} options: "
          f"A {best.x[0]:+.2f}%, B {best.x[1]:+.2f}%, "
          f"distance {np.sqrt(best.fun):.2f}")`,
};

const fit: Cell = {
  id: "18.11/fit",
  title: "Synthetic record: a quiet stretch and what came after",
  prints: ["SYNTHETIC record", "Quiet days only", "All days"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=3)       # the record of lesson 18.9
wild = np.zeros(2000, bool)
for start in (600, 1150, 1700):
    wild[start:start + 60] = True
record = 10_000 * rng.normal(size=2000) * np.where(wild, 2.5, 0.8)

print("SYNTHETIC record of 2,000 days. Loss of one day in 2,000 (8 years):")
for name, part in (("Quiet days only", record[:600]), ("All days", record)):
    u2, xi2, beta2, m2 = fit_tail(part, 0.05)
    far = far_loss(1 / 2000, 0.05, u2, xi2, beta2)
    print(f"  {name:16} shape {xi2:5.2f} ± {1.96 * (1 + xi2) / m2**0.5:.2f}, "
          f"fitted loss {far:7,.0f}")
print(f"  Worst of the first 600 days {record[:600].max():,.0f}, "
      f"of the days after {record[600:].max():,.0f}")

u2, xi2, beta2, m2 = fit_tail(record, 0.05)
big = record > u2
print(f"{big.sum()} losses beyond the threshold, "
      f"{(big & wild).sum()} of them in the restless spells")

x = np.sort(record)[::-1]
rank = (np.arange(len(x)) + 0.5) / len(x)
p = np.geomspace(1e-4, 0.05, 100)
plt.loglog(x[:300] / 1000, rank[:300], "o", color="C1", ms=4,
           label="2,000 days")
plt.loglog(far_loss(p, 0.05, u2, xi2, beta2) / 1000, p, "C0",
           label="fitted to all days")
q = fit_tail(record[:600], 0.05)
plt.loglog(far_loss(p, 0.05, *q[:3]) / 1000, p, "C4", ls="--",
           label="fitted to the first 600")
plt.xlabel("Loss, thousands")
plt.ylabel("Chance per day of a larger loss")
plt.legend()
plt.show()`,
};

const yours: Cell = {
  id: "18.11/yours",
  title: "Your turn: the move that breaks us",
  code: String.raw`import numpy as np

def breaking_move(weights, cov, capital):
    """Most likely move x with loss -weights @ x equal to the capital,
    for normal moves with average 0 and covariance cov.
    Returns the move and its distance sqrt(x @ inv(cov) @ x)."""
    # your code here
    raise NotImplementedError

print(breaking_move(np.array([1.0, -0.8]),
                    np.array([[1.0, 0.9], [0.9, 1.0]]), 2.0))`,
  check: String.raw`out = breaking_move(np.array([1.0, -0.8]),
                    np.array([[1.0, 0.9], [0.9, 1.0]]), 2.0)
expect(out is not None, "breaking_move gives nothing back. Does it end with a return line?")
expect(isinstance(out, (tuple, list)) and len(out) == 2,
       "Return two things: the move and its distance")
rng = np.random.default_rng(seed=5)
for size in (1, 2, 5):
    root = rng.normal(size=(size, size)) + 2 * np.eye(size)
    cov = root @ root.T
    w = rng.normal(size=size)
    x, distance = breaking_move(w, cov, 3.0)
    x = np.asarray(x, dtype=float)
    expect(x.shape == (size,), "Return one move for each asset")
    expect(close(-w @ x, 3.0, 1e-9),
           "The move must cost exactly the capital. Mind the minus sign")
    expect(close(distance, np.sqrt(x @ np.linalg.solve(cov, x)), 1e-9),
           "The distance is the square root of x @ inv(cov) @ x")
    for _ in range(200):                    # other moves with the same loss
        side = rng.normal(size=size)
        side -= (side @ w) / (w @ w) * w
        other = x + 0.3 * side
        expect(np.sqrt(other @ np.linalg.solve(cov, other))
               >= distance - 1e-9,
               "Another move with the same loss is more likely. "
               "Use the covariances: x is a multiple of cov @ weights")`,
  solution: String.raw`import numpy as np

def breaking_move(weights, cov, capital):
    towards = cov @ weights                 # covariance with the book
    variance = weights @ towards            # variance of the book
    move = -capital * towards / variance
    return move, capital / np.sqrt(variance)

print(breaking_move(np.array([1.0, -0.8]),
                    np.array([[1.0, 0.9], [0.9, 1.0]]), 2.0))`,
};

export const cells = { tail, check, sensitivity, stress, fit, yours };
