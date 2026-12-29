import type { Cell } from "@/lib/python/types";

const price: Cell = {
  id: "2.13/price",
  title: "Price a call by averaging",
  prints: ["Price", "10.62", "0.29"],
  code: String.raw`import numpy as np

# The contract and the market
S0 = 100       # stock price today
K = 100        # strike: the fixed price in the option
r = 0.05       # interest rate per year, so 5%
sigma = 0.20   # volatility per year, so 20%
T = 1.0        # years until the option expires
n = 10_000     # how many futures to simulate

# A seed makes the "random" numbers repeat, so you and I see the same result
rng = np.random.default_rng(seed=61)

# n normal draws, then n possible prices, then n discounted payoffs
Z = rng.standard_normal(n)
S_T = S0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * Z)
X = np.exp(-r * T) * np.maximum(S_T - K, 0)

# The law of large numbers at work, and how wrong the average may be
price = X.mean()
standard_error = X.std(ddof=1) / np.sqrt(n)

print(f"Price {price:.2f} ± {1.96 * standard_error:.2f}")`,
};

const check: Cell = {
  id: "2.13/check",
  title: "Three checks",
  prints: ["Check 1", "Check 2", "Check 3"],
  code: String.raw`exact = 10.4506   # the exact price. Lesson 11.3 shows where it comes from

# Check 1: how far off are we, measured in standard errors?
gap = price - exact
in_errors = gap / standard_error
print(f"Check 1. Error {gap:+.3f}, or {in_errors:+.1f} standard errors")

# Check 2: a case we can solve in our heads. Under Q, the discounted
# stock price must average to today's price, 100.
stock = np.exp(-r * T) * S_T
stock_error = 1.96 * stock.std(ddof=1) / np.sqrt(n)
print(f"Check 2. Discounted stock {stock.mean():.2f} ± {stock_error:.2f}")
print(f"         It should be {S0}")

# Check 3: do the ranges tell the truth? Repeat everything 1,000 times
# and count how often the range contains the exact price.
hits = 0
rng = np.random.default_rng(seed=21)
for run in range(1000):
    Z_run = rng.standard_normal(n)
    S_run = S0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * Z_run)
    X_run = np.exp(-r * T) * np.maximum(S_run - K, 0)
    half_width = 1.96 * X_run.std(ddof=1) / np.sqrt(n)
    if abs(X_run.mean() - exact) < half_width:
        hits += 1
print(f"Check 3. The range held the exact price in {hits / 10:.1f}% of runs")
print("         It should be near 95%")`,
};

const sensitivity: Cell = {
  id: "2.13/sensitivity",
  title: "Which input matters most?",
  prints: ["strike", "volatility"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def mc_price(S0=100, K=100, r=0.05, sigma=0.20, T=1.0):
    """Price with the same draws every time, so only the input changes."""
    S_T = S0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * draws)
    X = np.exp(-r * T) * np.maximum(S_T - K, 0)
    return X.mean()

draws = np.random.default_rng(seed=5).standard_normal(200_000)

ranges = {                      # a sensible low and high for each input
    "strike": ("K", 80, 120),
    "years to expiry": ("T", 0.25, 2.0),
    "volatility": ("sigma", 0.10, 0.40),
    "interest rate": ("r", 0.0, 0.10),
}

rows = []
fig, axes = plt.subplots(1, 4, figsize=(10, 3), sharey=True)
for ax, (name, (key, low, high)) in zip(axes, ranges.items()):
    values = np.linspace(low, high, 9)
    prices = [mc_price(**{key: v}) for v in values]
    ax.plot(values, prices, linewidth=2)
    ax.set_xlabel(name)
    first, last = prices[0], prices[-1]
    rows.append([name, low, high, first, last, abs(last - first)])
axes[0].set_ylabel("Price")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "price at low", "price at high", "swing"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "2.13/fit",
  title: "Estimate the inputs from prices",
  prints: ["Average return", "Volatility", "Moves beyond 4"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, taken as one per trading day.")
else:
    # SYNTHETIC prices, not a real market: 25 years of daily returns with a
    # true average of 8% and volatility of 20% a year, and fat tails on purpose
    maker = np.random.default_rng(seed=3)
    days = 25 * 252
    shocks = maker.standard_t(5, days) / np.sqrt(5 / 3)   # spread of exactly 1
    prices = 100 * np.exp(np.cumsum(0.08 / 252 + 0.20 / np.sqrt(252) * shocks))
    print("SYNTHETIC prices: true average return 8%, true volatility 20%")

returns = np.diff(np.log(prices))   # daily log returns
n_days, years = len(returns), len(returns) / 252
daily_sd = returns.std(ddof=1)

mean_year = returns.mean() * 252
vol_year = daily_sd * np.sqrt(252)

# How uncertain is each estimate? Both are averages, so both follow the lesson.
mean_error = vol_year / np.sqrt(years)
fourth = np.mean((returns - returns.mean())**4) / daily_sd**4  # 3 for a normal
vol_error = vol_year * np.sqrt((fourth - 1) / (4 * n_days))

print(f"Average return  {100 * mean_year:5.1f}% ± {100 * 1.96 * mean_error:.1f}")
print(f"Volatility      {100 * vol_year:5.1f}% ± {100 * 1.96 * vol_error:.1f}")

# What does the model fail to explain?
beyond = int(np.sum(np.abs(returns - returns.mean()) > 4 * daily_sd))
print(f"Moves beyond 4 standard deviations: {beyond}")
print(f"A normal model expects {n_days * 6.33e-5:.1f}")`,
};

const running: Cell = {
  id: "2.13/running",
  title: "Your turn: running_average",
  code: String.raw`import numpy as np

def running_average(x):
    """Return an array. Entry i averages the first i + 1 values of x."""
    raise NotImplementedError


claims = 40_000 * (np.random.default_rng(seed=1).random(100_000) < 0.05)
averages = running_average(claims)
print("After 100 policies:    ", round(averages[99]))
print("After 100,000 policies:", round(averages[-1]))`,
  check: String.raw`import numpy as np
x = np.array([4.0, 8.0, 0.0, 12.0])
out = running_average(x)
expect(out is not None, "running_average gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (4,), f"Four values should give four averages. Yours gives an array of shape {out.shape}.")
expect(np.all(np.isfinite(out)), "Some entries are infinite or not a number. Are you dividing by 0? The first average divides by 1.")
expect(close(out[0], 4, 1e-9), f"The first average is just the first value, 4. Yours is {out[0]:g}.")
expect(not np.allclose(out, [4, 12, 12, 24]), "These are running totals. Each one still has to be divided by how many values it covers.")
expect(close(out[1], 6, 1e-9), f"The average of 4 and 8 is 6. Yours is {out[1]:g}.")
expect(np.allclose(out, [4, 6, 4, 6]), f"For 4, 8, 0, 12 the averages are 4, 6, 4, 6. Yours are {np.round(out, 3).tolist()}.")
big = np.random.default_rng(0).normal(size=20_000)
expect(np.allclose(running_average(big)[-1], big.mean()), "The last entry should equal the plain average of everything.")`,
  solution: String.raw`import numpy as np

def running_average(x):
    """Return an array. Entry i averages the first i + 1 values of x."""
    totals = np.cumsum(x)                   # sum of the first 1, 2, 3, ... values
    counts = np.arange(1, len(x) + 1)       # 1, 2, 3, ...
    return totals / counts


claims = 40_000 * (np.random.default_rng(seed=1).random(100_000) < 0.05)
averages = running_average(claims)
print("After 100 policies:    ", round(averages[99]))
print("After 100,000 policies:", round(averages[-1]))`,
};

export const cells = { price, check, sensitivity, fit, running };
