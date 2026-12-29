import type { Cell } from "@/lib/python/types";

const gradient: Cell = {
  id: "0.5/gradient",
  title: "Split one day into its parts",
  prints: ["Stock              +637", "Volatility       -1,126", "Sum                -514", "Priced again       -486"],
  code: String.raw`import numpy as np

z = np.linspace(-8, 8, 8001)                    # possible shocks
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)   # how likely each one is

def option(stock, vol, years):
    """Average what a call with strike 100 pays, and discount at 5%."""
    drift = (0.05 - vol**2 / 2) * years
    end = stock * np.exp(drift + vol * np.sqrt(years) * z)
    payoff = np.maximum(end - 100, 0)
    return np.exp(-0.05 * years) * np.trapezoid(payoff * bell, z)

today = {"stock": 100.0, "vol": 0.20, "years": 1.0}

def slope_in(name, h):
    """Move one input by h to both sides. Hold all the others still."""
    up, down = dict(today), dict(today)
    up[name] = today[name] + h
    down[name] = today[name] - h
    return (option(**up) - option(**down)) / (2 * h)

grad = {
    "stock": slope_in("stock", 0.5),
    "vol": slope_in("vol", 0.005),
    "years": slope_in("years", 0.01),
}

# What happened today: stock +1, volatility 20% -> 17%, one trading day less
move = {"stock": 1.0, "vol": -0.03, "years": -1 / 252}

count = 1000
parts = {name: count * grad[name] * move[name] for name in today}
evening = {name: today[name] + move[name] for name in today}
truth = count * (option(**evening) - option(**today))

print(f"Stock        {parts['stock']:+10,.0f}")
print(f"Volatility   {parts['vol']:+10,.0f}")
print(f"Time         {parts['years']:+10,.0f}")
print(f"Sum          {sum(parts.values()):+10,.0f}")
print(f"Priced again {truth:+10,.0f}")
print(f"Unexplained  {truth - sum(parts.values()):+10,.0f}")`,
};

const check: Cell = {
  id: "0.5/check",
  title: "Are the slopes right, and is the gap what it should be?",
  prints: ["0.636831", "37.524", "4.1"],
  code: String.raw`import pandas as pd

# Check 1: known values for this option, typed in (lessons 12.1 to 12.3)
known = {"stock": 0.636831, "vol": 37.524035, "years": 6.414028}
rows = [[name, grad[name], known[name], grad[name] - known[name]]
        for name in known]
table = pd.DataFrame(rows, columns=["input", "slope", "known", "error"])
print(table.round(6).to_string(index=False))

# Check 2: make the whole day smaller. The gap is second order, so half
# the move should leave about a quarter of the gap.
rows = []
for size in [1, 1/2, 1/4, 1/8]:
    small = {name: today[name] + size * move[name] for name in today}
    true = count * (option(**small) - option(**today))
    line = size * sum(parts.values())
    rows.append([size, line, true, true - line])
table = pd.DataFrame(rows, columns=["size of day", "sum", "truth", "gap"])
table["times smaller"] = (table["gap"].shift() / table["gap"]).round(1)
print()
print(table.round(3).to_string(index=False, na_rep=""))`,
};

const sensitivity: Cell = {
  id: "0.5/sensitivity",
  title: "Which input matters on an ordinary day?",
  prints: ["stock", "volatility", "one day"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

# An ordinary day (made up, but of a sensible size): the stock moves by
# 20% / sqrt(252) of 100, the volatility by one point, the rate by 0.05%.
def option_at_rate(rate):
    end = 100 * np.exp(rate - 0.02 + 0.20 * z)
    payoff = np.maximum(end - 100, 0)
    return np.exp(-rate) * np.trapezoid(payoff * bell, z)

rate_slope = (option_at_rate(0.051) - option_at_rate(0.049)) / 0.002
typical = {
    "stock": (grad["stock"], 100 * 0.20 / np.sqrt(252)),
    "volatility": (grad["vol"], 0.01),
    "interest rate": (rate_slope, 0.0005),
    "one day": (-grad["years"], 1 / 252),
}
rows = [[name, slope, size, count * slope * size]
        for name, (slope, size) in typical.items()]
table = pd.DataFrame(
    rows, columns=["input", "slope", "ordinary move", "result of 1,000"])

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
axes[0].barh(table["input"], table["result of 1,000"], color="C0")
axes[0].axvline(0, color="grey", linewidth=1)
axes[0].invert_yaxis()
axes[0].set_xlabel("Result of an ordinary move, 1,000 options")

# The same two large inputs on a map: how far off is the sum of the slopes?
stocks, vols = np.linspace(-10, 10, 21), np.linspace(-0.08, 0.08, 17)
start = option(**today)
gap = [[count * (option(100 + a, 0.20 + b, 1.0) - start
                 - grad["stock"] * a - grad["vol"] * b) for a in stocks]
       for b in vols]
lines = axes[1].contour(stocks, 100 * vols, gap, colors="C1",
                        levels=[25, 100, 400, 1000])
axes[1].clabel(lines, fmt="%d")
axes[1].set_xlabel("Move of the stock")
axes[1].set_ylabel("Move of volatility, points")
axes[1].set_title("What the slopes miss")
plt.tight_layout()
plt.show()

table.round(4)`,
};

const fit: Cell = {
  id: "0.5/fit",
  title: "Read the slopes out of a year of days",
  prints: ["SYNTHETIC", "Stock alone", "Both inputs", "True slopes"],
  code: String.raw`maker = np.random.default_rng(seed=1)

# SYNTHETIC days. Every morning the book is back at the same option.
# When the stock rises by 1, volatility falls by 0.2 points on average.
n = 250
stock_move = maker.normal(0, 1.26, n)
vol_move = -0.002 * stock_move + maker.normal(0, 0.004, n)
start = option(100, 0.20, 1.0)
result = np.array([option(100 + a, 0.20 + b, 1.0) - start
                   for a, b in zip(stock_move, vol_move)])

def fit_slopes(inputs, y):
    """Least squares. Returns slopes, their standard errors, and the misses."""
    X = np.column_stack([np.ones(len(y)), *inputs])
    best, *_ = np.linalg.lstsq(X, y, rcond=None)
    misses = y - X @ best
    spread = np.sum(misses**2) / (len(y) - X.shape[1])
    errors = np.sqrt(np.diag(spread * np.linalg.inv(X.T @ X)))
    return best[1:], errors[1:], misses

one, one_error, one_miss = fit_slopes([stock_move], result)
two, two_error, two_miss = fit_slopes([stock_move, vol_move], result)

print("SYNTHETIC days:", n)
print(f"Stock alone:  {one[0]:.3f} ± {1.96 * one_error[0]:.3f}")
print(f"Both inputs:  {two[0]:.3f} ± {1.96 * two_error[0]:.3f} for the stock, "
      f"{two[1]:.1f} ± {1.96 * two_error[1]:.1f} for volatility")
print(f"True slopes:  {grad['stock']:.3f} and {grad['vol']:.1f}")
print(f"Typical miss: {one_miss.std():.3f} and {two_miss.std():.3f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6), sharey=True)
axes[0].scatter(stock_move, one_miss, s=12, color="C1")
axes[0].set_title("Missed by the stock alone")
axes[0].set_ylabel("Result minus fit")
axes[1].scatter(stock_move, two_miss, s=12, color="C1")
axes[1].set_title("Missed by both slopes")
for ax in axes:
    ax.axhline(0, color="grey", linewidth=1)
    ax.set_xlabel("Move of the stock")
plt.tight_layout()
plt.show()`,
};

const split: Cell = {
  id: "0.5/split",
  title: "Your turn: lowest_risk_split",
  code: String.raw`import numpy as np

def lowest_risk_split(vols):
    """
    Shares with the lowest variance for independent investments.
    vols is a list of volatilities. The shares must add up to 1.
    """
    raise NotImplementedError


vols = [0.20, 0.10]
shares = np.array(lowest_risk_split(vols))
print("Shares", shares.round(3))
print(f"Volatility {np.sqrt(np.sum((shares * np.array(vols))**2)):.4f}")`,
  check: String.raw`import numpy as np
out = lowest_risk_split([0.20, 0.10])
expect(out is not None, "lowest_risk_split gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (2,), f"Two volatilities should give two shares. Yours has the shape {out.shape}.")
expect(not close(out[0], 0.8, 1e-6), "That is the wrong way round: the wild investment gets 80%. Use one divided by the variance.")
expect(not close(out[0], 1/3, 1e-6), "You used 1/vol. That gives each investment the same risk. For the lowest total risk use 1/vol squared.")
expect(not close(out[0], 25, 1e-6), "These are 1/vol squared, and they add up to 125. Divide by their sum.")
expect(close(out.sum(), 1, 1e-9), f"The shares should add up to 1. Yours add up to {out.sum():.3f}.")
expect(close(out[0], 0.2, 1e-9), f"For volatilities of 20% and 10% the shares are 0.2 and 0.8. Yours start with {out[0]:.3f}.")
three = np.asarray(lowest_risk_split([0.1, 0.2, 0.2]), dtype=float)
expect(three.shape == (3,), "It should work for any number of investments. With three volatilities it does not give three shares.")
expect(close(three[0], 2/3, 1e-9), f"For 10%, 20% and 20% the first share is 0.667. Yours is {three[0]:.3f}.")`,
  solution: String.raw`import numpy as np

def lowest_risk_split(vols):
    """
    Shares with the lowest variance for independent investments.
    vols is a list of volatilities. The shares must add up to 1.
    """
    weight = 1 / np.array(vols)**2
    return weight / np.sum(weight)


vols = [0.20, 0.10]
shares = np.array(lowest_risk_split(vols))
print("Shares", shares.round(3))
print(f"Volatility {np.sqrt(np.sum((shares * np.array(vols))**2)):.4f}")`,
};

export const cells = { gradient, check, sensitivity, fit, split };
