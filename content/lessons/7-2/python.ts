import type { Cell } from "@/lib/python/types";

const strategy: Cell = {
  id: "7.2/strategy",
  title: "The same rule, read before and after the move",
  prints: ["Average gain, position read before:       -5", "Average gain, position read after:     3,997", "Good years, read before:               31.8%"],
  code: String.raw`import numpy as np

S0, spread, T = 100.0, 20.0, 1.0     # price now, spread of a year, years
per_unit = 10                        # shares per 1 of price above the start
days, years = 252, 5_000             # trades in a year, simulated years

def price_paths(steps, paths, spread=spread, T=T, seed=72):
    """One row per path: the price at the times 0, T/steps, ..., T."""
    rng = np.random.default_rng(seed=seed)
    moves = spread * np.sqrt(T / steps) * rng.standard_normal((paths, steps))
    start = np.full((paths, 1), S0)
    return np.hstack([start, S0 + moves.cumsum(axis=1)])

def gain(S, share=0.0):
    """Sum of position times move. The rule reads the price this share of
    the way through each move: 0 is before it, 1 is after it."""
    move = np.diff(S, axis=1)
    read = S[:, :-1] + share * move
    position = per_unit * (read - S0)
    return (position * move).sum(axis=1)

S = price_paths(days, years)
before, after = gain(S), gain(S, share=1.0)

print(f"Average gain, position read before: {before.mean():>8,.0f}")
print(f"Average gain, position read after:  {after.mean():>8,.0f}")
print(f"Worst year, read before:            {before.min():>8,.0f}")
print(f"Worst year, read after:             {after.min():>8,.0f}")
print(f"Good years, read before:            {(before > 0).mean():>8.1%}")`,
};

const check: Cell = {
  id: "7.2/check",
  title: "Is the sum close to the integral?",
  prints: ["Check 1. Average gain -5, -0.1 standard errors from 0", "with 252 trades: 179, theory 178", "1,024 trades: typical miss   90"],
  code: String.raw`# Check 1: the average gain must be 0 within its standard error
error = before.std(ddof=1) / np.sqrt(years)
print(f"Check 1. Average gain {before.mean():.0f}, "
      f"{before.mean() / error:+.1f} standard errors from 0")

# Check 2: the gain against the formula for trading all the time
X = S[:, -1] - S0                                  # move of the whole year
exact = per_unit * (X**2 - spread**2 * T) / 2
miss = np.sqrt(((before - exact)**2).mean())
theory = per_unit * spread**2 * T / np.sqrt(2 * days)
print(f"Check 2. Typical miss with {days} trades: {miss:.0f}, "
      f"theory {theory:.0f}")

# Check 3: with four times as many trades the miss must halve
print("Check 3. More trades, the same rule:")
for steps in (16, 64, 256, 1024):
    P = price_paths(steps, 2_000, seed=8)
    wish = per_unit * ((P[:, -1] - S0)**2 - spread**2 * T) / 2
    miss = np.sqrt(((gain(P) - wish)**2).mean())
    print(f"         {steps:>5,} trades: typical miss {miss:4.0f}")`,
};

const sensitivity: Cell = {
  id: "7.2/sensitivity",
  title: "What creates a profit out of nothing?",
  prints: ["share of the move", "trades a year", "spread of a year"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def summary(share=0.0, steps=252, spread=20.0, paths=2_000):
    g = gain(price_paths(steps, paths, spread=spread, seed=7), share)
    return g.mean(), g.std(ddof=1) / np.sqrt(paths)

ranges = {
    "share of the move": ("share", [0, 0.1, 0.25, 0.5, 1]),
    "trades a year": ("steps", [12, 52, 252, 1000]),
    "spread of a year": ("spread", [10, 20, 40]),
}
rows = []
for name, (key, values) in ranges.items():
    for v in values:
        mean, se = summary(**{key: v})
        rows.append([name, f"{v:g}", f"{mean:,.0f}", f"{se:,.0f}"])
print(pd.DataFrame(rows, columns=["input", "value", "average gain", "std error"])
      .to_string(index=False))

fig, ax = plt.subplots(figsize=(7.5, 3.8))
bins = np.linspace(-3000, 15000, 73)
for share, color, name in ((0, "C1", "read before the move"),
                           (0.5, "C4", "read halfway"),
                           (1, "C0", "read after the move")):
    ax.hist(gain(S, share), bins=bins, histtype="step", linewidth=2,
            color=color, label=name)
ax.axvline(0, color="C3", linewidth=1)
ax.set_xlabel("Gain of a year")
ax.set_ylabel("Number of years")
ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "7.2/fit",
  title: "When did this backtest read the price?",
  prints: ["SYNTHETIC", "Model 1. Share of the move it knew: 0.4", "Model 2. Share of the move it knew: 0.50"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

maker = np.random.default_rng(seed=721)
if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    price = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(price):,} prices. The backtest on them is SYNTHETIC.")
else:
    # SYNTHETIC prices, not a real market: two years of trading days
    price = 100 + np.concatenate(
        [[0], (20 / np.sqrt(252) * maker.standard_normal(504)).cumsum()])
    print("SYNTHETIC prices and a SYNTHETIC backtest over two years")

move = np.diff(price)
n = len(move)
above = price[:-1] - price[0]              # what was known before each move

# The report says "10 shares per 1 of price". Two things it does not say:
# it used the average of the old and the new price, and it paid 4 a day.
truth, cost = 0.5, 4.0
reported = 10 * (above + truth * move) * move
reported = reported - cost + 5 * maker.standard_normal(n)

# Model 1: reported gain = 10 above move + share * 10 move^2 + luck
honest = 10 * above * move
x, y = 10 * move**2, reported - honest
share = (x * y).sum() / (x**2).sum()
rest = y - share * x
se = np.sqrt((rest**2).sum() / (n - 1) / (x**2).sum())
print(f"Model 1. Share of the move it knew: {share:.2f} ± {1.96 * se:.2f}")
print(f"         Left over: {rest.mean():.1f} a day, "
      f"± {1.96 * rest.std(ddof=1) / np.sqrt(n):.1f}. That should be 0.")

# Model 2: the same with an unknown fixed amount per day
(share, fixed), cov = np.polyfit(x, y, 1, cov=True)
print(f"Model 2. Share of the move it knew: {share:.2f} "
      f"± {1.96 * np.sqrt(cov[0, 0]):.2f}")
print(f"         Fixed amount a day:        {fixed:.1f} "
      f"± {1.96 * np.sqrt(cov[1, 1]):.1f}")

print(f"Gain in the report:                {reported.sum():6,.0f}")
print(f"With the position fixed before:    {(honest + fixed).sum():6,.0f}")

fig, ax = plt.subplots(figsize=(7.5, 3.6))
days_axis = np.arange(1, n + 1)
ax.plot(days_axis, reported.cumsum(), color="C1", label="In the report")
ax.plot(days_axis, (honest + fixed).cumsum(), color="C2",
        label="Position fixed before the move")
ax.axhline(0, color="C3", linewidth=1)
ax.set_xlabel("Day")
ax.set_ylabel("Gain so far")
ax.legend()
plt.tight_layout()
plt.show()`,
};

const tradingGain: Cell = {
  id: "7.2/trading-gain",
  title: "Your turn: trading_gain",
  code: String.raw`import numpy as np

def trading_gain(position, price):
    """Total gain of a strategy.
    position[i] was decided when price[i] was the newest price."""
    raise NotImplementedError


grain = np.array([0, 2, 1, 4, 2, 3])        # price above Monday's price
print(trading_gain(grain, grain))           # one tonne for every coin`,
  check: String.raw`import numpy as np
p = np.array([10.0, 13.0, 11.0, 16.0])
h = np.array([2.0, 5.0, 1.0, 7.0])
out = trading_gain(h, p)                     # 2*3 - 5*2 + 1*5 = 1
expect(out is not None, "trading_gain gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number for the whole record. Yours has {np.size(out)}.")
expect(not close(out, 48, 1e-9), "You used position[1:], the position decided after each move. Use position[:-1].")
expect(not close(out, 24.5, 1e-9), "You used the average of the positions before and after each move. Use the one before.")
expect(not close(out, -1, 1e-9), "The right size with the wrong sign. A move is the new price minus the old price.")
expect(not close(out, 21, 1e-9), "You added up sizes of moves. A move down must count as negative.")
expect(close(out, 1, 1e-9), f"The moves are 3, -2, 5 and the positions before them 2, 5, 1. That makes 1. Yours is {float(out):.4g}.")
expect(close(trading_gain(np.full(4, 3.0), p), 18, 1e-9), "Holding 3 all the time must earn 3 times the whole move, 18.")`,
  solution: String.raw`import numpy as np

def trading_gain(position, price):
    """Total gain of a strategy.
    position[i] was decided when price[i] was the newest price."""
    move = np.diff(price)                   # price[1:] - price[:-1]
    return np.sum(position[:-1] * move)     # the last position earns nothing


grain = np.array([0, 2, 1, 4, 2, 3])        # price above Monday's price
print(trading_gain(grain, grain))           # one tonne for every coin`,
};

export const cells = { strategy, check, sensitivity, fit, tradingGain };
