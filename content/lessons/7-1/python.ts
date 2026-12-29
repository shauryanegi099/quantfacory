import type { Cell } from "@/lib/python/types";

const seller: Cell = {
  id: "7.1/seller",
  title: "What does the seller of a squared price lose?",
  prints: ["Average paid out:        10,370", "Average result:          -400.2", "Best result of 5,000:    -288"],
  code: String.raw`import numpy as np

S0, vol, T = 100.0, 20.0, 1.0     # price now, spread of a year, years
days, years = 252, 5_000          # trades in a year, simulated years

def price_paths(steps, paths, vol=vol, T=T, seed=71):
    """One row per path: the price at the times 0, T/steps, ..., T."""
    rng = np.random.default_rng(seed=seed)
    moves = vol * np.sqrt(T / steps) * rng.standard_normal((paths, steps))
    start = np.full((paths, 1), S0)
    return np.hstack([start, S0 + moves.cumsum(axis=1)])

def gain_of_shares(S):
    """Sum of slope times move. The slope of the square is 2 S."""
    shares = 2 * S[:, :-1]            # chosen before each move
    move = np.diff(S, axis=1)         # new price minus old price
    return (shares * move).sum(axis=1)

S = price_paths(days, years)
have = S0**2 + gain_of_shares(S)      # paid 10,000, plus the shares
owed = S[:, -1]**2                    # what the contract pays
result = have - owed

print(f"Average paid out:        {owed.mean():,.0f}")
print(f"Average result:          {result.mean():.1f}")
print(f"Spread of the results:   {result.std(ddof=1):.1f}")
print(f"Best result of 5,000:    {result.max():.0f}")`,
};

const check: Cell = {
  id: "7.1/check",
  title: "Where does the loss come from?",
  prints: ["Largest difference: 0.000000", "Check 2. Average off by -0.5 standard errors", "5,040 steps: left over    2.11"],
  code: String.raw`# Check 1: the loss should be the sum of the squared moves, path by path
squares = (np.diff(S, axis=1)**2).sum(axis=1)
print("Check 1. Result plus squares is 0 on every path.")
print(f"         Largest difference: {np.abs(result + squares).max():.6f}")

# Check 2: theory says -vol^2 T, give or take vol^2 T sqrt(2 / steps)
error = result.std(ddof=1) / np.sqrt(years)
off = (result.mean() + vol**2 * T) / error
print(f"Check 2. Average off by {off:+.1f} standard errors")
print(f"         Spread {result.std(ddof=1):.1f}, "
      f"theory {vol**2 * T * np.sqrt(2 / days):.1f}")

# Check 3: the same recipe on a smooth curve must lose less and less
print("Check 3. A price that swings smoothly, 30 up and down:")
for steps in (12, 252, 5040):
    t = np.linspace(0, T, steps + 1)
    smooth = (S0 + 30 * np.sin(5 * t))[None, :]      # a table with one row
    left = smooth[0, -1]**2 - S0**2 - gain_of_shares(smooth)[0]
    print(f"         {steps:>5,} steps: left over {left:7.2f}")`,
};

const sensitivity: Cell = {
  id: "7.1/sensitivity",
  title: "What makes the loss larger, and which powers survive?",
  prints: ["trades a year", "spread of a year", "sum of cubes"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def loss(steps=252, vol=20.0, T=1.0, paths=1_000):
    S = price_paths(steps, paths, vol=vol, T=T, seed=5)
    lost = (np.diff(S, axis=1)**2).sum(axis=1)
    return lost.mean(), lost.std(ddof=1)

ranges = {
    "trades a year": ("steps", [4, 12, 52, 252, 1000]),
    "spread of a year": ("vol", [5, 10, 20, 30, 40]),
    "years": ("T", [0.25, 0.5, 1, 2, 3]),
}
rows = []
for name, (key, values) in ranges.items():
    for v in values:
        mean, sd = loss(**{key: v})
        rows.append([name, f"{v:g}", round(mean), round(sd)])
print(pd.DataFrame(rows, columns=["input", "value", "average loss", "spread"])
      .to_string(index=False))

# Which powers of small Brownian moves add up to something?
sizes = 2 ** np.arange(2, 14)
rng = np.random.default_rng(seed=9)
totals = {1: [], 2: [], 3: []}
for n in sizes:
    dB = rng.standard_normal((200, n)) / np.sqrt(n)
    for p in totals:
        totals[p].append((np.abs(dB)**p).sum(axis=1).mean())

fig, ax = plt.subplots(figsize=(7, 3.8))
names = {1: "sum of sizes", 2: "sum of squares", 3: "sum of cubes"}
for p, color in ((1, "C1"), (2, "C0"), (3, "C4")):
    ax.plot(sizes, totals[p], marker="o", markersize=4, color=color,
            label=names[p])
ax.set_xscale("log")
ax.set_yscale("log")
ax.set_xlabel("Number of pieces, log scale")
ax.set_ylabel("Total over one unit of time")
ax.legend()
plt.show()
print(f"With {sizes[-1]:,} pieces: sum of sizes {totals[1][-1]:.0f}, "
      f"sum of squares {totals[2][-1]:.2f}, sum of cubes {totals[3][-1]:.3f}")`,
};

const fit: Cell = {
  id: "7.1/fit",
  title: "Read the spread out of the losses",
  prints: ["SYNTHETIC", "Spread of a year:", "Second half"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    history = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(history):,} prices, one per trading day.")
else:
    # SYNTHETIC prices, not a real market: two years of trading days.
    # The spread of a year is 16 for 15 months and 28 after that.
    maker = np.random.default_rng(seed=44)
    n = 504
    true_vol = np.where(np.arange(n) < 315, 16.0, 28.0)
    steps = true_vol * np.sqrt(1 / 252) * maker.standard_normal(n)
    history = 100 + np.concatenate([[0], steps.cumsum()])
    print("SYNTHETIC prices: 2 years, spread 16 a year, later 28")

moves = np.diff(history)
n = len(moves)
lost = np.concatenate([[0], (moves**2).cumsum()])   # the seller's loss so far
total_years = n / 252

estimate = np.sqrt(lost[-1] / total_years)
error = 1.96 * estimate / np.sqrt(2 * n)
print(f"Spread of a year: {estimate:.1f} ± {error:.1f}, if it never changes")

half = n // 2
halves = (("First half: ", moves[:half]), ("Second half:", moves[half:]))
for name, part in halves:
    v = np.sqrt((part**2).sum() / (len(part) / 252))
    print(f"{name}     {v:.1f} ± {1.96 * v / np.sqrt(2 * len(part)):.1f}")

t = np.arange(n + 1) / 252
fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
axes[0].plot(t, history, color="C1", linewidth=1)
axes[0].set_xlabel("Years")
axes[0].set_ylabel("Price")
axes[1].plot(t, lost, color="C0", label="Squared moves, added up")
axes[1].plot(t, estimate**2 * t, color="C2", linestyle="--",
             label="One spread for all days")
axes[1].set_xlabel("Years")
axes[1].set_ylabel("The seller's loss so far")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const leftover: Cell = {
  id: "7.1/leftover",
  title: "Your turn: leftover",
  code: String.raw`import numpy as np

def leftover(x, f, slope):
    """What slope times move does not explain.
    x: the values of a path, in order. f and slope: functions of x."""
    raise NotImplementedError


rink = np.array([20.0, 22.0, 19.0, 21.0])
print(leftover(rink, lambda s: s**2, lambda s: 2 * s))`,
  check: String.raw`import numpy as np
x = np.array([1.0, 2.0, 4.0])
cube, slope = (lambda s: s**3), (lambda s: 3 * s**2)
out = leftover(x, cube, slope)
expect(out is not None, "leftover gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number for the whole path. Yours has {np.size(out)}.")
expect(not close(out, 27, 1e-9), "That is the sum of slope times move itself. Subtract it from the true change.")
expect(not close(out, -36, 1e-9), "The right size with the wrong sign: true change minus rebuilt change.")
expect(not close(out, 37, 1e-9), "You compared with f at the end. The true change is f at the end minus f at the start.")
expect(not close(out, -45, 1e-9), "You used the slope after each move. Use the one before it: x[:-1].")
expect(not close(out, 5, 1e-9), "That is the sum of the squared moves. It is the leftover only when f is the square.")
expect(close(out, 36, 1e-9), f"For 1, 2, 4 and the cube, the change is 63 and the slopes explain 27, so 36 is left over. Yours is {float(out):.4g}.")
line = leftover(np.array([3.0, 5.0, 4.0, 9.0]), lambda s: 2 * s + 1, lambda s: 2.0 + 0 * s)
expect(close(line, 0, 1e-9), f"A straight line has no bend, so nothing may be left over. Yours gives {float(line):.4g}.")
B = np.random.default_rng(3).standard_normal(4000).cumsum() / np.sqrt(4000)
B = np.concatenate([[0], B])
gap = leftover(B, lambda s: s**2, lambda s: 2 * s)
expect(close(gap, (np.diff(B)**2).sum(), 1e-9), "For the square, the leftover must be the sum of the squared moves.")`,
  solution: String.raw`import numpy as np

def leftover(x, f, slope):
    """What slope times move does not explain.
    x: the values of a path, in order. f and slope: functions of x."""
    move = np.diff(x)                          # x[1:] - x[:-1]
    rebuilt = np.sum(slope(x[:-1]) * move)     # slope before each move
    return f(x[-1]) - f(x[0]) - rebuilt


rink = np.array([20.0, 22.0, 19.0, 21.0])
print(leftover(rink, lambda s: s**2, lambda s: 2 * s))`,
};

export const cells = { seller, check, sensitivity, fit, leftover };
