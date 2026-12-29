import type { Cell } from "@/lib/python/types";

const three: Cell = {
  id: "15.4/three",
  title: "A delta from one run, three ways",
  prints: ["bump, common numbers", "path by path", "weights"],
  code: String.raw`import numpy as np

S, K, R, SIGMA, T = 100, 100, 0.05, 0.20, 1.0
D = np.exp(-R * T)

def last_price(z, S=S, sigma=SIGMA, T=T):
    return S * np.exp((R - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def call(p):
    return D * np.maximum(p - K, 0)

def bet(p):
    """Pays 10 if the share ends above the strike, and nothing otherwise."""
    return D * 10 * (p > K)

def show(name, x):
    half = 1.96 * x.std(ddof=1) / np.sqrt(len(x))
    print(f"  {name:<24}{x.mean():8.4f} ± {half:.4f}")

rng = np.random.default_rng(seed=154)
z = rng.standard_normal(100_000)
p = last_price(z)
h = 1.0
score = z / (S * SIGMA * np.sqrt(T))          # slope of the log density in S

slopes = {"call": D * (p > K) * p / S,        # slope of the payoff on each path
          "bet": np.zeros(len(z))}            # flat on both sides of the jump
for name, payoff, known in (("call", call, 0.6368), ("bet", bet, 0.1876)):
    print(f"delta of the {name}, true value {known}")
    up, down = payoff(last_price(z, S + h)), payoff(last_price(z, S - h))
    show("bump, common numbers", (up - down) / (2 * h))
    show("path by path", slopes[name])
    show("weights", payoff(p) * score)`,
};

const bumps: Cell = {
  id: "15.4/bumps",
  title: "How small may the bump be?",
  prints: ["own numbers", "common", "10"],
  code: String.raw`n = 100_000
def bumped(payoff, h, seed, common):
    """Delta from a bump up and down. 'common': the same luck for both prices."""
    rng = np.random.default_rng(seed=seed)
    z = rng.standard_normal(n)
    other = z if common else rng.standard_normal(n)
    up, down = payoff(last_price(z, S + h)), payoff(last_price(other, S - h))
    return (up.mean() - down.mean()) / (2 * h)

print("Typical error of delta, 30 runs with 100,000 paths each")
print("               call                    bet")
print(" bump  own numbers    common  own numbers    common")
for h in (10, 5, 2, 1, 0.1, 0.01):
    line = f"{h:>5}"
    for payoff, true in ((call, 0.6368), (bet, 0.1876)):
        for common in (False, True):
            error = [bumped(payoff, h, seed, common) - true
                     for seed in range(30, 60)]
            typical = np.sqrt(np.mean(np.square(error)))
            line += f"{typical:{10 if common else 13}.4f}"
    print(line)

print("\none run, bump 0.1")
for common, name in ((False, "own numbers   "), (True, "common numbers")):
    print(f"  {name}  delta {bumped(call, 0.1, 17, common):.3f}")`,
};

const gamma: Cell = {
  id: "15.4/gamma",
  title: "Gamma, and why one weight is enough",
  prints: ["bump of 1", "two weights", "one weight"],
  code: String.raw`rng = np.random.default_rng(seed=155)
z = rng.standard_normal(100_000)
p = last_price(z)
width = SIGMA * np.sqrt(T)

print("gamma of the call, true value 0.01876")
for h in (1, 5):
    up, down = call(last_price(z, S + h)), call(last_price(z, S - h))
    show(f"bump of {h}, common", (up - 2 * call(p) + down) / h**2)
show("two weights", call(p) * ((z**2 - 1) / (S * width)**2 - z / (S**2 * width)))
show("one weight, one slope", D * (p > K) * K * z / (S**2 * width))
print("vega of the call, true value 37.52")
show("path by path", D * (p > K) * p * (np.sqrt(T) * z - SIGMA * T))
show("weights", call(p) * ((z**2 - 1) / SIGMA - np.sqrt(T) * z))`,
};

const check: Cell = {
  id: "15.4/check",
  title: "Right on average, and honest?",
  prints: ["call, path by path", "bet, weights", "late, path by path"],
  code: String.raw`runs, m = 2000, 500
rng = np.random.default_rng(seed=17)
z = rng.standard_normal((runs, m))
p, score = last_price(z), z / (S * SIGMA)

def late(p):
    """A call with strike 100 that pays only if the share ends above 110."""
    return D * (p > 110) * (p - K)

methods = {"call, path by path": (D * (p > K) * p / S, 0.6368),
           "call, weights": (call(p) * score, 0.6368),
           "call, bump of 1": ((call(last_price(z, S + 1))
                                - call(last_price(z, S - 1))) / 2, 0.6368),
           "bet, weights": (bet(p) * score, 0.1876),
           "bet, path by path": (0 * p, 0.1876),
           "late, weights": (late(p) * score, 0.6295),
           "late, path by path": (D * (p > 110) * p / S, 0.6295)}
print(f"{'':<20}{'average':>9}{'true':>9}{'ranges that hold':>19}")
for name, (x, true) in methods.items():
    middle = x.mean(axis=1)
    half = 1.96 * x.std(axis=1, ddof=1) / np.sqrt(m)
    held = np.mean(np.abs(middle - true) <= half)
    print(f"{name:<20}{middle.mean():9.4f}{true:9.4f}{held:19.1%}")`,
};

const asian: Cell = {
  id: "15.4/asian",
  title: "The hedge of a call on an average",
  prints: ["price", "delta", "vega", "gamma"],
  code: String.raw`dates = np.arange(1, 13) / 12

def month_ends(z, S=S, sigma=SIGMA, dates=dates):
    """Prices at the dates, and the Brownian motion that made them."""
    gaps = np.diff(dates, prepend=0.0)
    w = np.cumsum(np.sqrt(gaps) * z, axis=1)
    return S * np.exp((R - sigma**2 / 2) * dates + sigma * w), w

rng = np.random.default_rng(seed=156)
z = rng.standard_normal((200_000, 12))
p, w = month_ends(z)
A = p.mean(axis=1)
x, inside = D * np.maximum(A - K, 0), A > K

print("call on the average of twelve month ends, one run")
show("price", x)
show("delta, path by path", D * inside * A / S)
show("vega, path by path", D * inside * (p * (w - SIGMA * dates)).mean(axis=1))
first = z[:, 0] / (S * SIGMA * np.sqrt(dates[0]))  # S enters the first step only
show("delta, weights", x * first)
show("gamma, one weight", D * inside * K / S * first)

# A second opinion: bump the share and use the same numbers again
up, down = (D * np.maximum(month_ends(z, S + h)[0].mean(axis=1) - K, 0)
            for h in (1, -1))
show("delta, bump of 1", (up - down) / 2)
show("gamma, bump of 1", up - 2 * x + down)`,
};

const sensitivity: Cell = {
  id: "15.4/sensitivity",
  title: "When the first date comes close",
  prints: ["first date", "weights"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=21)
z = rng.standard_normal((100_000, 12))
days = np.array([1, 2, 5, 10, 21])
path, weight = [], []
print("first date after     spread of delta on one path")
print("       (days)      path by path      weights")
for day in days:
    when = np.linspace(day / 252, 1, 12)
    p, _ = month_ends(z, dates=when)
    A = p.mean(axis=1)
    path.append((D * (A > K) * A / S).std())
    weight.append((D * np.maximum(A - K, 0) * z[:, 0]
                   / (S * SIGMA * np.sqrt(when[0]))).std())
    print(f"{day:>12}{path[-1]:18.2f}{weight[-1]:13.2f}")

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(days, weight, "o-", color="C1", label="weights")
ax.plot(days, path, "o-", color="C0", label="path by path")
ax.set_xlabel("Days until the first date")
ax.set_ylabel("Spread of delta on one path")
ax.set_ylim(0, None)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "15.4/fit",
  title: "Shares to buy, from a file of returns",
  prints: ["SYNTHETIC", "delta", "shares"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    series = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = np.diff(np.log(series))
    print(f"Your file: {len(returns):,} daily log returns")
else:
    # SYNTHETIC returns, not a real market: volatility 20%, fat tails
    maker = np.random.default_rng(seed=60)
    returns = 0.20 / np.sqrt(252) * maker.standard_t(5, 750) / np.sqrt(5 / 3)
    print("SYNTHETIC daily returns")

def delta_from(sample, strike=105, seed=61, n=20_000):
    """Call over 21 days, each day picked from the sample. No density is known
    here, but S is still only a factor of the last price. The days are sorted,
    so that the same random number picks a similar day in every sample."""
    rng = np.random.default_rng(seed=seed)
    under_q = np.sort(sample - np.log(np.exp(sample).mean()) + 0.05 / 252)
    growth = np.exp(rng.choice(under_q, size=(n, 21)).sum(axis=1))
    x = np.exp(-0.05 * 21 / 252) * (S * growth > strike) * growth
    return x.mean(), 1.96 * x.std(ddof=1) / np.sqrt(n)

delta, half = delta_from(returns)
print(f"delta {delta:.3f} ± {half:.3f} from the paths")
print(f"for 10,000 calls: {10_000 * delta:,.0f} ± {10_000 * half:,.0f} shares")

# How much does the file itself leave open? Draw 100 files from the file
rng = np.random.default_rng(seed=62)
others = [delta_from(rng.choice(returns, len(returns)))[0] for _ in range(100)]
low, high = np.quantile(others, [0.025, 0.975])
print(f"from the file: {10_000 * low:,.0f} to {10_000 * high:,.0f} shares")`,
};

const exercise: Cell = {
  id: "15.4/exercise",
  title: "Your turn: asian_delta",
  code: String.raw`import numpy as np

def asian_delta(prices, S, K, r, T):
    """prices: one row per path, one column per date, all paths starting at S.
    The contract pays max(average of the row - K, 0) at time T.
    Give back the delta, path by path, and its standard error."""
    raise NotImplementedError


prices = np.array([[90.0, 100, 110], [105, 120, 135],
                   [95, 90, 85], [110, 100, 120]])
print(asian_delta(prices, S=100, K=100, r=0.05, T=1.0))`,
  check: String.raw`import numpy as np
prices = np.array([[90.0, 100, 113], [105, 120, 135], [95, 90, 85], [110, 100, 120]])
D = np.exp(-0.05)
A = prices.mean(axis=1)
right = D * (A > 100) * A / 80
out = asian_delta(prices, 80, 100, 0.05, 1.0)
expect(out is not None and np.size(out) == 2, "Give back two numbers: the delta and its standard error.")
d, se = (float(v) for v in out)
expect(not close(d, (D * np.maximum(A - 100, 0)).mean(), 1e-9), "This is the price. The slope of max(A - K, 0) is 1 where A is above K, times the slope of A.")
expect(not close(d, (D * (A > 100)).mean(), 1e-9), "If S rises by 1, the average does not rise by 1 but by A/S, because every price of the path is S times a factor.")
expect(not close(d, ((A > 100) * A / 80).mean(), 1e-9), "The payoff comes at time T. Discount it.")
expect(not close(d, (D * (prices > 100) * prices / 80).mean(), 1e-9), "The contract compares the average with the strike, not each single price.")
expect(close(d, right.mean(), 1e-9), f"For the test paths the delta should be {right.mean():.4f}. Yours is {d:.4f}.")
expect(close(se, right.std(ddof=1) / 2, 1e-6) or close(se, right.std(ddof=0) / 2, 1e-6), f"The standard error should be {right.std(ddof=1) / 2:.4f}, the spread of the slopes divided by the root of the number of paths. Yours is {se:.4f}.")
rng = np.random.default_rng(seed=4)
one = 50 * np.exp(-0.02 + 0.2 * rng.standard_normal((1000, 1)))
d2 = float(asian_delta(one, 50, 40, 0.0, 1.0)[0])
expect(close(d2, ((one[:, 0] > 40) * one[:, 0] / 50).mean(), 1e-9), "It fails for a single date with S = 50, K = 40 and r = 0. Does the function use its inputs?")`,
  solution: String.raw`import numpy as np

def asian_delta(prices, S, K, r, T):
    """prices: one row per path, one column per date, all paths starting at S.
    The contract pays max(average of the row - K, 0) at time T.
    Give back the delta, path by path, and its standard error."""
    A = prices.mean(axis=1)
    slope = np.exp(-r * T) * (A > K) * A / S
    return slope.mean(), slope.std(ddof=1) / np.sqrt(len(slope))


prices = np.array([[90.0, 100, 110], [105, 120, 135],
                   [95, 90, 85], [110, 100, 120]])
print(asian_delta(prices, S=100, K=100, r=0.05, T=1.0))`,
};

export const cells = { three, bumps, gamma, check, asian, sensitivity, fit, exercise };
