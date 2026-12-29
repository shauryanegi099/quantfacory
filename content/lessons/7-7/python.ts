import type { Cell } from "@/lib/python/types";

const leak: Cell = {
  id: "7.7/leak",
  title: "Average the model, and compare with today's price",
  prints: ["average", "90.4", "54.4"],
  code: String.raw`import numpy as np
from scipy.stats import norm

def later_prices(sd, n, seed=5):
    """n draws of X at a later time, for dX = sigma X^2 dB with X = 1 now.
    sd is sigma times the root of the time. No step size is needed: X is
    1 over the distance from 0 of a Brownian motion in three dimensions."""
    rng = np.random.default_rng(seed=seed)
    W = sd * rng.standard_normal((n, 3))
    W[:, 0] += 1                               # it starts at (1, 0, 0)
    return 1 / np.sqrt((W**2).sum(axis=1))

def exact_average(sd):
    return 2 * norm.cdf(1 / sd) - 1

S0, n = 100, 400_000
print("sigma  years     average    ±       exact   median")
for sigma, years in [(0.2, 1), (0.6, 1), (0.6, 5), (1.0, 5)]:
    sd = sigma * np.sqrt(years)
    S = S0 * later_prices(sd, n)
    se = S.std() / np.sqrt(n)
    print(f"{sigma:4.1f} {years:6} {S.mean():11.2f} {1.96 * se:7.2f}"
          f" {S0 * exact_average(sd):8.2f} {np.median(S):8.1f}")`,
};

const check: Cell = {
  id: "7.7/check",
  title: "Is it the right model, and the right average?",
  prints: ["Every check within 3 standard errors: True"],
  code: String.raw`# Check 1: over a very short time, is the move fair, with the size x^2?
# Started at x instead of 1, X is x times a copy whose sd is x times larger
dt, n = 1e-5, 400_000
worst = 0.0
print("start   move / SE   variance per time   x^4")
for x in [0.5, 1.0, 2.0, 5.0]:
    move = x * later_prices(x * np.sqrt(dt), n, seed=int(10 * x)) - x
    fair = move.mean() / (move.std() / np.sqrt(n))
    speed = move.var() / dt
    off = (speed / x**4 - 1) / np.sqrt(2 / n)
    worst = max(worst, abs(fair), abs(off))
    print(f"{x:4.1f} {fair:10.1f} {speed:15.4f} {x**4:13.4f}")

# Check 2: the exact average, for many values of sd
for sd in np.linspace(0.1, 3, 30):
    X = later_prices(sd, 100_000, seed=int(100 * sd) + 1)
    z = (X.mean() - exact_average(sd)) / (X.std() / np.sqrt(len(X)))
    worst = max(worst, abs(z))
print(f"\nLargest distance in 38 comparisons: {worst:.1f} standard errors")
print("Every check within 3 standard errors:", worst < 3)`,
};

const sensitivity: Cell = {
  id: "7.7/sensitivity",
  title: "How fast may volatility grow with the price?",
  prints: ["power"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.special import gammainc

def average(g, sd):
    """E[X_T] for dX = sigma X^g dB, X = 1 now. It is 1 for g = 1."""
    if g == 1:
        return 1.0
    return gammainc(1 / (2 * (g - 1)), 1 / (2 * (sd * (g - 1))**2))

powers = [1, 1.25, 1.5, 2, 3]
sds = np.linspace(0.05, 2, 60)
fig, ax = plt.subplots(figsize=(7.5, 3.8))
for i, g in enumerate(powers):
    ax.plot(sds, [100 * average(g, s) for s in sds], label=f"power {g}")
ax.axhline(100, color="C4", linewidth=0.8)
ax.set(xlabel="sigma times the root of the time", ylim=(0, 108),
       ylabel="Average later price, today 100")
ax.legend()
plt.tight_layout()
plt.show()

print("power   sd 0.2    0.4    0.8    1.34    2.0")
for g in powers:
    print(f"{g:5} " + "".join(f"{100 * average(g, s):8.1f}"
                               for s in [0.2, 0.4, 0.8, 0.6 * 5**0.5, 2.0]))`,
};

const fit: Cell = {
  id: "7.7/fit",
  title: "Measure the power from a history",
  prints: ["SYNTHETIC", "Power", "five years"],
  code: String.raw`import os
import numpy as np
import pandas as pd
from scipy.special import gammainc

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    P = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(P):,} prices, one per trading day")
else:
    # SYNTHETIC, not a real market: 8 years, power 1.5. The volatility also
    # has moods of its own, which our model does not know
    maker = np.random.default_rng(seed=3)
    P, mood = [100.0], 0.0
    for z, w in maker.standard_normal((8 * 252, 2)):
        mood = 0.97 * mood + 0.08 * w
        v = 0.35 * (P[-1] / 100)**0.5 * np.exp(mood) / np.sqrt(252)
        P.append(P[-1] * np.exp(v * z - v**2 / 2))
    P = np.array(P)
    print("SYNTHETIC history: 8 years, true power 1.5")
print(f"Lowest price {P.min():.0f}, highest {P.max():.0f}, last {P[-1]:.0f}")

# log|return| = constant + (power - 1) log(price) + noise
keep = np.diff(P) != 0
x = np.log(P[:-1][keep] / P[-1])               # today's price is the unit
y = np.log(np.abs(np.diff(np.log(P))[keep]))
dx = x - x.mean()
slope = dx @ y / (dx @ dx)
rest = y - y.mean() - slope * dx
naive = rest.std() / np.sqrt(dx @ dx)

# The noise comes in moods. Shuffle whole half-years of it, not single days
rng = np.random.default_rng(seed=8)
n, block = len(y), 126
start = rng.integers(0, n - block, size=(2000, n // block + 1))
pick = (start[:, :, None] + np.arange(block)).reshape(2000, -1)[:, :n]
se = (rest[pick] @ dx / (dx @ dx)).std()
print(f"Power {1 + slope:.2f}. Standard error {naive:.2f} if every day is new,"
      f" {se:.2f} with moods")
month = rest[:n // 21 * 21].reshape(-1, 21).mean(axis=1)
linked = np.corrcoef(month[1:], month[:-1])[0, 1]
print(f"What is left over, one month with the next: correlation {linked:+.2f}")

# E[log|Z|] = -0.635 for a standard normal Z. Volatility at today's price:
sigma = np.exp(y.mean() - slope * x.mean() + 0.635) * np.sqrt(252)
print(f"Volatility at today's price {sigma:.0%}\n")
print("Average price in five years, today 100")
for name, g in [("low", slope - 1.96 * se), ("best", slope),
                ("high", slope + 1.96 * se)]:
    leak = 1 if g <= 0 else gammainc(1 / (2 * g), 1 / (10 * (sigma * g)**2))
    print(f"   power {1 + g:.2f} ({name:<4})  {100 * leak:6.1f}")`,
};

const hidden: Cell = {
  id: "7.7/hidden",
  title: "The usual step by step simulation hides it",
  prints: ["broken"],
  code: String.raw`import numpy as np

n = 100_000
print("steps   broken paths   average of the others")
for steps in [50, 250, 1000]:
    rng = np.random.default_rng(seed=5)
    X, broken = np.ones(n), np.zeros(n, dtype=bool)
    for _ in range(steps):
        X = X + X**2 * rng.standard_normal(n) / np.sqrt(steps)
        broken |= np.abs(X) > 1000             # no real price does this
        X[broken] = 0
    print(f"{steps:5} {broken.mean():12.1%} {X[~broken].mean():18.2f}")`,
};

const freeze: Cell = {
  id: "7.7/freeze",
  title: "Your turn: freeze",
  code: String.raw`import numpy as np

def freeze(M, cap):
    """Stop each path when it first reaches the cap.

    M has one row for each path and one column for each time. From the
    first column with a value of at least cap, the path keeps that value.
    A path that never gets there stays as it is. Do not change M."""
    raise NotImplementedError


M = np.array([[1.0, 2, 5, 3, 1], [1.0, 0, 2, 1, 2]])
print(freeze(M, 4))`,
  check: String.raw`import numpy as np
M = np.array([[1.0, 2, 5, 3, 1], [1.0, 0, 2, 1, 2], [4.0, 1, 9, 0, 0], [0.0, 1, 2, 3, 4]])
copy = M.copy()
got = freeze(M, 4)
expect(got is not None, "freeze gives nothing back. Does it end with a return line?")
got = np.asarray(got, dtype=float)
expect(np.array_equal(M, copy), "Your function changed M itself. Work on M.copy().")
expect(got.shape == M.shape, f"The answer should have the shape of M, {M.shape}. Yours has {got.shape}.")
expect(not np.allclose(got, np.minimum(M, 4)), "This cuts off what is above the cap and lets the path fall again. A stopped path stays where it was stopped.")
expect(not np.allclose(got[0], [1, 2, 4, 4, 4]), "Close. The path keeps the value it had when it was stopped, here 5, and not the cap. Otherwise the game would not stay fair.")
expect(np.allclose(got[1], M[1]), f"The second path never reaches 4, so it should stay as it is. Yours is {got[1]}.")
expect(np.allclose(got[0], [1, 2, 5, 5, 5]), f"The path 1, 2, 5, 3, 1 with the cap 4 becomes 1, 2, 5, 5, 5. Yours is {got[0]}.")
expect(np.allclose(got[2], 4), f"A path that starts at the cap is stopped at once: 4, 4, 4, 4, 4. Yours is {got[2]}.")
expect(np.allclose(got[3], M[3]), f"A path that reaches the cap in the last column, 0, 1, 2, 3, 4, stays as it is. Yours is {got[3]}.")
rng = np.random.default_rng(4)
M = np.column_stack([np.ones(40_000), 2.0 ** np.cumsum(np.ones((40_000, 12)), axis=1) * (np.cumprod(rng.random((40_000, 12)) < 0.5, axis=1))])
F = np.asarray(freeze(M, 8), dtype=float)
expect(abs(F[:, -1].mean() - 1) < 0.07, "For the double-or-nothing game, stopped at 8, the average should stay at 1 at every time, and yours does not.")`,
  solution: String.raw`import numpy as np

def freeze(M, cap):
    """Stop each path when it first reaches the cap.

    M has one row for each path and one column for each time. From the
    first column with a value of at least cap, the path keeps that value.
    A path that never gets there stays as it is. Do not change M."""
    F = np.array(M, dtype=float)               # a copy
    for j in range(1, F.shape[1]):
        stopped = F[:, j - 1] >= cap
        F[stopped, j] = F[stopped, j - 1]
    return F


M = np.array([[1.0, 2, 5, 3, 1], [1.0, 0, 2, 1, 2]])
print(freeze(M, 4))`,
};

export const cells = { leak, check, sensitivity, fit, hidden, freeze };
