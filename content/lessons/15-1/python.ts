import type { Cell } from "@/lib/python/types";

const engine: Cell = {
  id: "15.1/engine",
  title: "Pilot run, number of paths, price",
  prints: ["Pilot:", "paths needed for ±0.02:", "6.1"],
  code: String.raw`import numpy as np

def paths(rng, n, dates, S=100, r=0.05, sigma=0.20):
    """Prices at the dates under Q: one row per path, one column per date."""
    dt = np.diff(dates, prepend=0.0)              # time since the date before
    z = rng.standard_normal((n, len(dates)))
    moves = (r - sigma**2 / 2) * dt + sigma * np.sqrt(dt) * z
    return S * np.exp(np.cumsum(moves, axis=1))

def average_call(prices, K=100, r=0.05, T=1.0):
    """Discounted payoff of a call on the average price, one number per path."""
    return np.exp(-r * T) * np.maximum(prices.mean(axis=1) - K, 0)

def with_range(x):
    """The average of independent results, and the half-width of its 95% range."""
    return x.mean(), 1.96 * x.std(ddof=1) / np.sqrt(len(x))

months = np.arange(1, 13) / 12
rng = np.random.default_rng(seed=151)

pilot = average_call(paths(rng, 1_000, months))
price, half = with_range(pilot)
spread = pilot.std(ddof=1)
print(f"Pilot: {price:.2f} ± {half:.2f}, one payoff spreads by {spread:.2f}")

goal = 0.02
n = int(np.ceil((1.96 * spread / goal)**2))
print(f"paths needed for ±{goal}: {n:,}")

# In blocks, so that the table of prices never gets too large for the memory
x = np.concatenate([average_call(paths(rng, 50_000, months))
                    for _ in range(int(np.ceil(n / 50_000)))])
price, half = with_range(x)
print(f"{len(x):,} paths: {price:.3f} ± {half:.3f}")`,
};

const check: Cell = {
  id: "15.1/check",
  title: "Three cases with a known answer",
  prints: ["share itself", "call on the last price", "call on the average", "of 1,000 ranges hold 6.156"],
  code: String.raw`rng = np.random.default_rng(seed=3)
prices = paths(rng, 200_000, months)
discount = np.exp(-0.05)
last = prices[:, -1]

# 100: a share costs what it costs. 10.4506: lesson 11.3.
# 6.1561: a separate run with the method of lesson 15.2, error below 0.0002
cases = {"share itself": (discount * last, 100.0),
         "call on the last price": (
             discount * np.maximum(last - 100, 0), 10.4506),
         "call on the average": (average_call(prices), 6.1561)}
for name, (x, known) in cases.items():
    price, half = with_range(x)
    print(f"{name:<24}{price:9.3f} ± {half:.3f}   known {known:8.4f}   "
          f"off by {(price - known) / (half / 1.96):+.1f} SE")

# Does a 95% range do what it says? 1,000 small simulations of 500 paths each
x = average_call(paths(rng, 500_000, months)).reshape(1000, 500)
centre = x.mean(axis=1)
half = 1.96 * x.std(axis=1, ddof=1) / np.sqrt(500)
held = np.sum(np.abs(centre - 6.1561) < half)
print(f"\n{held} of 1,000 ranges hold 6.156")`,
};

const looks: Cell = {
  id: "15.1/looks",
  title: "A barrier that is watched all the time",
  prints: ["12 looks", "exact price 8.6655"],
  code: String.raw`def barrier_call(rng, n, looks, fill_gaps=False, H=90, K=100, sigma=0.20):
    """Call that dies when the price touches H. The path is seen 'looks' times."""
    dates = np.arange(1, looks + 1) / looks
    price = paths(rng, n, dates, sigma=sigma)
    alive = np.ones(n)
    before = np.full(n, 100.0)
    for k in range(looks):
        now = price[:, k]
        alive = np.where(now > H, alive, 0.0)
        if fill_gaps:            # lesson 6.7: chance of a touch in between
            a, b = (np.log(np.maximum(p, H) / H) for p in (before, now))
            alive = alive * (1 - np.exp(-2 * a * b / (sigma**2 / looks)))
        before = now
    return np.exp(-0.05) * alive * np.maximum(price[:, -1] - K, 0)

rng = np.random.default_rng(seed=12)
work = 2_400_000                           # random numbers for each line
print("exact price 8.6655 (from the tested library of the site)")
plans = [(1, False), (12, False), (48, False), (240, False), (1, True)]
for looks, fill in plans:
    x = barrier_call(rng, work // looks, looks, fill)
    price, half = with_range(x)
    name = f"{looks:>3} looks" + (" and the formula" if fill else "")
    name = name.replace(" 1 looks", " 1 look")
    print(f"{name:<24}{len(x):>10,} paths {price:8.3f} ± {half:.3f}"
          f"   off by {price - 8.6655:+.3f}")`,
};

const sensitivity: Cell = {
  id: "15.1/sensitivity",
  title: "What moves the price, and what moves the work",
  prints: ["paths for ±1%"],
  code: String.raw`import matplotlib.pyplot as plt

def run(K=100, seed=5, count=12, **change):
    rng = np.random.default_rng(seed=seed)       # the same luck for every setting
    dates = np.arange(1, count + 1) / count
    prices = paths(rng, 100_000, dates, **change)
    x = average_call(prices, K, change.get("r", 0.05))
    return x.mean(), x.std(ddof=1)

sweeps = {"strike": ("K", [80, 90, 100, 110, 120, 130]),
          "volatility": ("sigma", [0.10, 0.15, 0.20, 0.25, 0.30]),
          "interest rate": ("r", [0.00, 0.02, 0.05, 0.08]),
          "number of dates": ("count", [1, 2, 4, 12, 52])}
fig, axes = plt.subplots(1, 4, figsize=(11, 3), sharey=True)
print("                         price   spread   paths for ±1%")
for ax, (name, (key, values)) in zip(axes, sweeps.items()):
    results = [run(**{key: v}) for v in values]
    ax.plot(values, [p for p, _ in results], "o-", color="C0")
    ax.set_xlabel(name)
    for v, (p, s) in ((values[0], results[0]), (values[-1], results[-1])):
        need = (1.96 * s / (0.01 * p))**2
        print(f"{name:<16}{v:>6}{p:9.2f}{s:9.2f}{need:16,.0f}")
axes[0].set_ylabel("Price")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "15.1/fit",
  title: "Which error is worth more work?",
  prints: ["SYNTHETIC", "volatility", "from the simulation", "from the volatility", "seed 2"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    series = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = np.diff(np.log(series))
    print(f"Your file: {len(returns):,} daily log returns")
else:
    # SYNTHETIC returns, not a real market: one year, volatility 20%, fat tails
    maker = np.random.default_rng(seed=41)
    returns = 0.20 / np.sqrt(252) * maker.standard_t(6, 252) / np.sqrt(1.5)
    print("SYNTHETIC daily returns of one year, true volatility 20%")

vol = returns.std(ddof=1) * np.sqrt(252)
# The spread of the squared returns gives the error of the volatility
squares = (returns - returns.mean())**2 * 252
vol_se = squares.std(ddof=1) / np.sqrt(len(squares)) / (2 * vol)
print(f"volatility {vol:.1%} ± {1.96 * vol_se:.1%}")

def price_at(sigma):
    rng = np.random.default_rng(seed=6)
    return with_range(average_call(paths(rng, 100_000, months, sigma=sigma)))

(low, _), (mid, half), (high, _) = [price_at(vol + d * 1.96 * vol_se)
                                    for d in (-1, 0, 1)]
print(f"price {mid:.2f}")
print(f"  from the simulation, 100,000 paths   ± {half:.2f}")
print(f"  from the volatility                  {low:.2f} to {high:.2f}")

# Fat tails: let a whole year have the shape of a Student t with 3 degrees
print("\ncall on the last price, log return of the year: Student t, 3 degrees")
for seed in (1, 2, 3, 4):
    rng = np.random.default_rng(seed=seed)
    year = 0.03 + vol * rng.standard_t(3, 200_000) / np.sqrt(3)
    x = np.exp(-0.05) * np.maximum(100 * np.exp(year) - 100, 0)
    p, h = with_range(x)
    print(f"  seed {seed}: {p:10.2f} ± {h:.2f}")`,
};

const dates: Cell = {
  id: "15.1/dates",
  title: "Your turn: prices_at",
  code: String.raw`import numpy as np

def prices_at(S, r, sigma, dates, z):
    """Prices under Q at the given dates, in years, which need not be evenly
    spaced. z holds standard normal numbers: one row per path, one column
    per date. Give back a table of the same shape."""
    raise NotImplementedError


z = np.array([[0.5, -1.0, 0.3]])
print(prices_at(100, 0.05, 0.20, [0.1, 0.5, 2.0], z).round(3))`,
  check: String.raw`import numpy as np
z = np.array([[0.5, -1.0, 0.3], [-0.2, 0.4, 1.1]])
d = np.array([0.1, 0.5, 2.0])
out = prices_at(100, 0.05, 0.20, [0.1, 0.5, 2.0], z)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (2, 3), f"The result needs the shape of z, (2, 3). Yours has {out.shape}.")
gap = np.array([0.1, 0.4, 1.5])
def build(drift, noise):
    return 100 * np.exp(np.cumsum(drift + noise, axis=1))
right = build(0.03 * gap, 0.2 * np.sqrt(gap) * z)
expect(not np.allclose(out, 100 * np.exp(0.03 * d + 0.2 * np.sqrt(d) * z)), "Each date gets its own price here, but one path must go on from where it was. Add up the moves along the row.")
expect(not np.allclose(out, build(0.05 * gap, 0.2 * np.sqrt(gap) * z)), "The growth of the log price is r minus half the squared volatility. With r alone, the discounted price is too high on average.")
expect(not np.allclose(out, build(0.03 * gap, 0.2 * gap * z)), "The noise grows with the square root of the time between two dates.")
expect(not np.allclose(out, build(0.03 * d, 0.2 * np.sqrt(d) * z)), "You used the dates themselves as step lengths. The step is the time since the date before.")
expect(not np.allclose(out, right / 100) and not np.allclose(out, np.log(right)), "Turn the log moves back into prices, starting from S.")
expect(np.allclose(out, right), f"The first path should be {right[0].round(3)}. Yours is {out[0].round(3)}.")
two = np.asarray(prices_at(50, 0.0, 0.30, [1.0], np.array([[0.0]])), dtype=float)
expect(np.allclose(two, 50 * np.exp(-0.045)), "It fails for one date, S = 50, r = 0 and a volatility of 30%. Does the function use its inputs?")`,
  solution: String.raw`import numpy as np

def prices_at(S, r, sigma, dates, z):
    """Prices under Q at the given dates, in years, which need not be evenly
    spaced. z holds standard normal numbers: one row per path, one column
    per date. Give back a table of the same shape."""
    gaps = np.diff(dates, prepend=0.0)
    moves = (r - sigma**2 / 2) * gaps + sigma * np.sqrt(gaps) * z
    return S * np.exp(np.cumsum(moves, axis=1))


z = np.array([[0.5, -1.0, 0.3]])
print(prices_at(100, 0.05, 0.20, [0.1, 0.5, 2.0], z).round(3))`,
};

export const cells = { engine, check, looks, sensitivity, fit, dates };
