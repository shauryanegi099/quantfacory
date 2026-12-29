import type { Cell } from "@/lib/python/types";

const price: Cell = {
  id: "11.6/price",
  title: "Four markets, one function",
  prints: ["share, no dividends     105.13", "a future itself         100.00     7.58    7.58", "19.97 points a year give a future at 100 the call 7.58"],
  code: String.raw`import numpy as np

z = np.linspace(-9, 9, 200_001)          # surprises, in standard deviations
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)  # the bell curve

def average(payoff, ends, D):
    """Average payoff under Q, in today's money."""
    return D * np.trapezoid(payoff(ends) * weight, z)

def in_percent(F, sigma, T):
    """Prices at expiry if the forward moves in percent. Their average is F."""
    return F * np.exp(-sigma**2 * T / 2 + sigma * np.sqrt(T) * z)

def in_points(F, move, T):
    """Prices at expiry if the forward moves in points. Their average is F."""
    return F + move * np.sqrt(T) * z

def call(K):
    return lambda end: np.maximum(end - K, 0)

def put(K):
    return lambda end: np.maximum(K - end, 0)

S, K, r, sigma, T = 100, 100, 0.05, 0.20, 1.0
D = np.exp(-r * T)
print("price today 100         forward     call     put")
for name, paid_out in [("share, no dividends", 0.0), ("index, yield 3%", 0.03),
                       ("currency, abroad 9%", 0.09), ("a future itself", r)]:
    F = S * np.exp((r - paid_out) * T)
    ends = in_percent(F, sigma, T)
    print(f"{name:<20}{F:10.2f}{average(call(K), ends, D):9.2f}"
          f"{average(put(K), ends, D):8.2f}")

F, move = 3, 4                                   # a price difference
print("\nA difference at 3 that moves by 4 points a year")
print(f"call, strike 3   {average(call(3), in_points(F, move, T), D):6.2f}")
print(f"put, strike 0    {average(put(0), in_points(F, move, T), D):6.2f}")
print(f"19.97 points a year give a future at 100 the call "
      f"{average(call(100), in_points(100, 19.97, T), D):.2f}")`,
};

const hedge: Cell = {
  id: "11.6/hedge",
  title: "One call, three hedges",
  prints: ["shares of the index      441.2", "futures                  436.8", "forward contracts        447.9"],
  code: String.raw`# A half-year call on an index with a dividend yield, strike 105
S, K, r, q, sigma, T = 100, 105, 0.05, 0.03, 0.25, 0.5
D, carry = np.exp(-r * T), np.exp((r - q) * T)
N = 1000                                         # calls sold

def from_index(S):
    return average(call(K), in_percent(S * carry, sigma, T), D)

def from_forward(F):
    return average(call(K), in_percent(F, sigma, T), D)

h = 0.01
F = S * carry
per_share = (from_index(S + h) - from_index(S - h)) / (2 * h)
per_future = (from_forward(F + h) - from_forward(F - h)) / (2 * h)

print(f"forward {F:.3f}, one call {from_index(S):.4f}\n")
print(f"shares of the index   {N * per_share:8.1f}")
print(f"futures               {N * per_future:8.1f}")
print(f"forward contracts     {N * per_future / D:8.1f}")

# The index rises by one point within a minute
rise = 1.0
owed = N * (from_index(S + rise) - from_index(S))
on_shares = N * per_share * rise
on_futures = N * per_future * rise * carry
on_forwards = N * per_future / D * rise * carry * D
print(f"\nthe calls cost {owed:.1f} more")
print(f"earned on shares {on_shares:.1f}, on futures {on_futures:.1f}, "
      f"on forwards {on_forwards:.1f}")`,
};

const check: Cell = {
  id: "11.6/check",
  title: "Known prices, parity, and a share that pays in cash",
  prints: ["All passed: True"],
  code: String.raw`# Reference values, computed separately with the closed formulas
D_half, F_half = np.exp(-0.025), 100 * np.exp(0.02 * 0.5)
ends = in_percent(F_half, 0.25, 0.5)
D_year = np.exp(-0.05)
tests = [("index call, strike 105, yield 3%",
          average(call(105), ends, D_half), 5.2966),
         ("index put, strike 105, yield 3%",
          average(put(105), ends, D_half), 9.1929),
         ("call on a future, percent",
          average(call(100), in_percent(100, 0.2, 1), D_year), 7.5771),
         ("call on a future, points",
          average(call(100), in_points(100, 20, 1), D_year), 7.5897),
         ("call - put, against D(F - K)",
          average(call(105), ends, D_half) - average(put(105), ends, D_half),
          D_half * (F_half - 105)),
         ("average price at expiry",
          average(lambda end: end, ends, 1.0), F_half)]
ok = []
for name, value, known in tests:
    ok.append(abs(value - known) < 1e-4)
    print(f"{name:<36}{value:10.4f}{known:10.4f}")

# A share that pays 4 after 3 and after 9 months, simulated week by week.
# It grows at the bank rate, and it falls by 4 on both days.
rng = np.random.default_rng(seed=116)
share = np.full(40_000, 100.0)
for week in range(1, 53):
    surprise = 0.20 / np.sqrt(52) * rng.standard_normal(len(share))
    share *= np.exp((0.05 - 0.02) / 52 + surprise)
    if week in (13, 39):
        share -= 4
paid = 4 * np.exp(-0.05 * 0.25) + 4 * np.exp(-0.05 * 0.75)
F = (100 - paid) * np.exp(0.05)
error = share.std(ddof=1) / np.sqrt(len(share))
print(f"\nsimulated share after a year {share.mean():.2f} ± {error:.2f}")
print(f"forward price                {F:.2f}")
ok.append(abs(share.mean() - F) < 4 * error)
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "11.6/sensitivity",
  title: "Which input needs your care",
  prints: ["future 2026.17, call 48.99", "+2.99             +0.00", "+2.16             -0.12", "-4.38", "+3.95"],
  code: String.raw`import matplotlib.pyplot as plt

def quarter(S=2000, r=0.065, q=0.013, sigma=0.15, F=None, K=2050, T=0.25):
    """Call on an index. The forward is built from S, or it is given."""
    if F is None:
        F = S * np.exp((r - q) * T)
    return average(call(K), in_percent(F, sigma, T), np.exp(-r * T))

future = 2000 * np.exp((0.065 - 0.013) * 0.25)
base = quarter()
print(f"future {future:.2f}, call {base:.2f}\n")
print("what is wrong              from the index   from the future")
rows = [("nothing", {}, {}),
        ("dividends forgotten", {"q": 0}, {}),
        ("rate 1 point too high", {"r": 0.075}, {"r": 0.075}),
        ("price seen 0.5% too low", {"S": 1990}, {"F": future * 0.995}),
        ("volatility 1 point too high", {"sigma": 0.16}, {"sigma": 0.16})]
for name, a, b in rows:
    changes = quarter(**a) - base, quarter(**{"F": future, **b}) - base
    print(f"{name:<28}{changes[0]:+13.2f}{changes[1]:+18.2f}")

# Percent or points: the same price at the forward, and then the wings
F, D, T = 100, np.exp(-0.05), 1.0
strikes = np.arange(60, 146, 1)
percent = in_percent(F, 0.20, T)
points = in_points(F, 19.967, T)
gap = []
for K in strikes:
    side = put(K) if K < F else call(K)      # the side that is out of the money
    gap.append(average(side, points, D) - average(side, percent, D))
fig, ax = plt.subplots()
ax.axhline(0, color="C4", linewidth=1)
ax.plot(strikes, gap, color="C0")
ax.set_xlabel("Strike (the forward is 100)")
ax.set_ylabel("Points minus percent")
ax.set_title("Two models with one price at the forward")
plt.show()`,
};

const fit: Cell = {
  id: "11.6/fit",
  title: "Do the moves grow with the price?",
  prints: ["SYNTHETIC", "slope -0.02 ± 0.10"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def slope(prices):
    """Slope of log |daily move| against log price, and its standard error."""
    level, moved = prices[:-1], np.abs(np.diff(prices))
    use = (level > 0) & (moved > 0)
    x, y = np.log(level[use]), np.log(moved[use])
    x = x - x.mean()
    b = np.sum(x * y) / np.sum(x**2)
    rest = y - y.mean() - b * x
    return b, np.sqrt(np.sum(rest**2) / (len(x) - 2) / np.sum(x**2))

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, one per trading day.")
else:
    # SYNTHETIC price, not a real market. It moves by 12 points a year, always
    maker = np.random.default_rng(seed=61)
    prices = 100 + np.cumsum(12 / np.sqrt(252) * maker.standard_normal(5040))
    print("SYNTHETIC price: 20 years of moves in points, 12 a year")

b, error = slope(prices)
print(f"price between {prices.min():.1f} and {prices.max():.1f}")
print(f"slope {b:.2f} ± {1.96 * error:.2f}   (0: points, 1: percent)")

order = np.argsort(prices[:-1])
groups = np.array_split(order, 12)
moves = np.diff(prices)
level = np.array([prices[g].mean() for g in groups])
size = np.array([np.sqrt(252 * np.mean(moves[g]**2)) for g in groups])
percent = np.sqrt(252 * np.mean((moves / prices[:-1])**2))
fig, ax = plt.subplots()
ax.plot(level, size, "o", color="C1", label="measured, in 12 groups")
line = np.array([level.min(), level.max()])
ax.plot(line, percent * line, color="C0", label="moves in percent")
ax.plot(line, 0 * line + np.sqrt(252 * np.mean(moves**2)), color="C2",
        label="moves in points")
ax.set_xlabel("Price")
ax.set_ylabel("Size of the moves, points a year")
ax.set_ylim(0)
ax.legend()
plt.show()`,
};

const convert: Cell = {
  id: "11.6/convert",
  title: "Your turn: two_hedges",
  code: String.raw`import numpy as np

def two_hedges(value, S, r, q, T, h=0.5):
    """Hedge one sold option, with shares of the index or with futures.

    value(S) is the price of the option when the index stands at S.
    Give back two numbers:
      shares:   the change of the option price per point of the index, measured
                with one price at S + h and one at S - h
      futures:  the number of futures of the same expiry with the same effect.
                One future gains F(S + 1) - F(S) if the index rises by 1.
    """
    raise NotImplementedError


# A claim that pays the index itself at expiry, less 100
S, r, q, T = 100, 0.05, 0.03, 0.5
claim = lambda S: S * np.exp(-q * T) - 100 * np.exp(-r * T)
print(two_hedges(claim, S, r, q, T))`,
  check: String.raw`import numpy as np
square = lambda S: 0.01 * S**2 - 3
out = two_hedges(square, 100.0, 0.06, 0.02, 2.0)
expect(out is not None, "two_hedges gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: shares and futures.")
shares, futures = [float(np.ravel(v)[0]) for v in out]
carry = np.exp(0.04 * 2.0)
expect(not close(shares, 2.005, 1e-9), "You measured from S to S + h. Take one price above S and one below, and divide by 2h.")
expect(not close(shares, 1.0, 1e-9) and not close(shares, 4.0, 1e-9), "The distance between S - h and S + h is 2h. Check what you divide by.")
expect(close(shares, 2.0, 1e-9), f"For the test claim, the price changes by 2 per point of the index. Yours is {shares:.4f}.")
expect(not close(futures, 2.0 * carry, 1e-9), "One future gains more than one point if the index rises by one point here. So you need fewer futures than shares, not more.")
expect(not close(futures, 2.0, 1e-9), "Shares and futures are the same number only if r equals q. How much does a future gain if the index rises by 1?")
expect(not close(futures, 2.0 * np.exp(-0.06 * 2), 1e-9), "You used the interest rate alone. Whoever buys the future also misses the dividends.")
expect(not close(futures, 2.0 * np.exp(-0.02 * 2), 1e-9), "You used the dividend yield alone. The future also contains the interest.")
expect(close(futures, 2.0 / carry, 1e-9), f"In the test, one future gains {carry:.4f} per point of the index, so {2 / carry:.4f} futures do the work of 2 shares. Yours is {futures:.4f}.")
low = two_hedges(lambda S: -0.5 * S, 80.0, 0.01, 0.05, 1.0, h=0.1)
expect(close(low[0], -0.5, 1e-9) and close(low[1], -0.5 * np.exp(0.04), 1e-9), "Try a claim that falls when the index rises, with a dividend yield above the interest rate: shares -0.5, futures -0.5204.")`,
  solution: String.raw`import numpy as np

def two_hedges(value, S, r, q, T, h=0.5):
    """Hedge one sold option, with shares of the index or with futures."""
    shares = (value(S + h) - value(S - h)) / (2 * h)
    futures = shares / np.exp((r - q) * T)
    return shares, futures


# A claim that pays the index itself at expiry, less 100
S, r, q, T = 100, 0.05, 0.03, 0.5
claim = lambda S: S * np.exp(-q * T) - 100 * np.exp(-r * T)
print(two_hedges(claim, S, r, q, T))`,
};

export const cells = { price, hedge, check, sensitivity, fit, convert };
