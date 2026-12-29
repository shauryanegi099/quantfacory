import type { Cell } from "@/lib/python/types";

const years: Cell = {
  id: "12.6/years",
  title: "Six years with the same volatility",
  prints: ["paid 10.45, worth 12.34 at 25%", "difference 1.89"],
  code: String.raw`import numpy as np

K, r, day = 100, 0.05, 1 / 252
x = np.arange(-1.6, 1.6001, 0.004)              # log of the share price / 100
grid = 100 * np.exp(x)

def table(vol, days=252):
    """Values of the call after 0, 1, 2 ... days, for each price on the grid.
    Each value is the average of tomorrow's values under Q."""
    move = x[None, :] - x[:, None] - (r - vol**2 / 2) * day
    chance = np.exp(-move**2 / (2 * vol**2 * day))
    chance /= chance.sum(axis=1, keepdims=True)
    V = [np.maximum(grid - K, 0)]
    for _ in range(days):
        V.append(np.exp(-r * day) * (chance @ V[-1]))
    return np.array(V[::-1])

look = lambda row, S: np.interp(S, grid, row)
slope = lambda V: np.gradient(V, grid, axis=1)
V20, V25 = table(0.20), table(0.25)
D20, D25 = slope(V20), slope(V25)
G20 = slope(D20)

def account(S, paid, delta):
    """Buy one call, hold -delta shares, trade daily. In today's money."""
    result = np.maximum(S[-1] - K, 0) * np.exp(-r * day * (len(S) - 1)) - paid
    for i in range(len(S) - 1):
        step = S[i + 1] * np.exp(-r * day) - S[i]
        result = result - look(delta[i], S[i]) * step * np.exp(-r * day * i)
    return result

def squares(S, gamma, vol):
    """The formula: squared moves less the rent, weighted with S^2 gamma."""
    total = 0
    for i in range(len(S) - 1):
        gap = (S[i + 1] / S[i] - 1)**2 - vol**2 * day
        weight = look(gamma[i], S[i]) * S[i]**2 / 2 * np.exp(-r * day * i)
        total = total + weight * gap
    return total

def paths(n, vols, mu=0.05, seed=126, exact=False):
    """Daily prices for one year. exact: the squares of each path fit."""
    z = np.random.default_rng(seed=seed).standard_normal((252, n))
    if exact:
        z /= np.sqrt(np.mean(z**2, axis=0))
    vols = np.broadcast_to(vols, 252)[:, None]
    steps = (mu - vols**2 / 2) * day + vols * np.sqrt(day) * z
    return 100 * np.exp(np.vstack([np.zeros(n), np.cumsum(steps, axis=0)]))

paid, worth = look(V20[0], 100), look(V25[0], 100)
print(f"paid {paid:.2f}, worth {worth:.2f} at 25%, difference {worth - paid:.2f}")
S = paths(6, 0.25, exact=True)
print("\nend of share   account   weighted squares")
for end, a, b in sorted(zip(S[-1], account(S, paid, D20), squares(S, G20, 0.2))):
    print(f"{end:12.0f}{a:10.2f}{b:19.2f}")`,
};

const check: Cell = {
  id: "12.6/check",
  title: "One average, three hedges",
  prints: ["All passed: True"],
  code: String.raw`S = paths(4_000, 0.25)
D30 = slope(table(0.30))
print("delta with   mean   ± error   spread   buyers who lose")
passed = True
for name, delta in (("20%", D20), ("25%", D25), ("30%", D30)):
    result = account(S, paid, delta)
    error = result.std() / np.sqrt(len(result))
    passed &= abs(result.mean() - (worth - paid)) < 4 * error
    print(f"{name:>10}{result.mean():7.2f}{error:10.2f}{result.std():9.2f}"
          f"{np.mean(result < 0):12.1%}")
print(f"difference of the two prices: {worth - paid:.2f}")

a, b = account(S, paid, D20), squares(S, G20, 0.2)
print(f"account and weighted squares: correlation {np.corrcoef(a, b)[0, 1]:.3f}, "
      f"typical distance {np.std(a - b):.2f}")
passed &= np.std(a - b) < 0.15

# A year with a jump of -20% on day 60, otherwise 20% volatility
J = paths(4_000, 0.20)
J[61:] *= 0.80
a, b = account(J, paid, D20), squares(J, G20, 0.2)
before, after = J[60], J[61]
owned = look(V20[61], after) - look(V20[60], before)
exact = (owned - look(D20[60], before) * (after - before)) * np.exp(-r * 60 * day)
print(f"with a jump of -20%: account {a.mean():.2f}, "
      f"by the squares {b.mean():.2f}, that day alone {exact.mean():.2f}")
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "12.6/sensitivity",
  title: "What decides about the result?",
  prints: ["wild first", "calm first"],
  code: String.raw`import matplotlib.pyplot as plt

calm, wild = 0.2 * np.sqrt(0.4375), 0.25        # on average 20% squared
half = np.arange(252) < 126
print("paid 20%, delta with 20%        mean   spread   buyers who lose")
cases = {"25% all year": 0.25, "20% all year": 0.20, "16% all year": 0.16,
         "wild first, then calm": np.where(half, wild, calm),
         "calm first, then wild": np.where(half, calm, wild)}
for name, vols in cases.items():
    P = paths(2_500, vols, exact=True)
    result = squares(P, G20, 0.2)
    print(f"{name:<28}{result.mean():8.2f}{result.std():9.2f}"
          f"{np.mean(result < 0):12.0%}")

S = paths(1_500, 0.25, exact=True)
result = account(S, paid, D20)
print(f"\nall paths with exactly 25%: from {result.min():.2f} "
      f"to {result.max():.2f}")
for low, high in ((0, 80), (90, 115), (150, 1000)):
    some = result[(S[-1] > low) & (S[-1] < high)]
    print(f"  share ends between {low} and {high}: {some.mean():.2f}")

fig, ax = plt.subplots()
ax.scatter(S[-1], result, s=6, color="C1", alpha=0.6)
ax.axhline(worth - paid, color="C2", ls="--",
           label="difference of the two prices")
ax.axhline(0, color="C4", lw=1)
ax.set_xlabel("Share price at the end")
ax.set_ylabel("Result of the buyer")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "12.6/fit",
  title: "Twelve months: what the option saw, and what the share did",
  prints: ["SYNTHETIC"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    data = pd.read_csv("prices.csv")
    prices = data.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    if len(prices) < 505:
        raise ValueError("This needs at least 505 daily prices.")
    prices = prices[-505:]
    print("Your file: the last 505 prices, one per trading day.")
else:
    # SYNTHETIC share: 20% in the first year, 23% in the second
    maker = np.random.default_rng(seed=64)
    vols = np.repeat([0.20, 0.23], 252)
    logs = np.cumsum(vols * np.sqrt(day) * maker.standard_normal(504))
    prices = 100 * np.exp(np.concatenate([[0], logs]))
    print("SYNTHETIC share: volatility 20%, then 23%")

moves = np.diff(np.log(prices))
vol = moves[:252].std(ddof=1) * np.sqrt(252)
print(f"first year: {vol:.1%}. This is the price of all twelve options.\n")

V = table(vol, 21)
delta, gamma = slope(V), slope(slope(V))
start = look(gamma[0], 100) * 100**2 / 2        # the weight on the first day
print("month   real vol   option earned   with the first weight")
rows = []
for m in range(12):
    P = prices[252 + 21 * m: 252 + 21 * m + 22]
    P = 100 * P / P[0]                          # strike at the price of day 0
    real = np.sqrt(252 * np.mean(np.diff(np.log(P))**2))
    earned = account(P, look(V[0], 100), delta)
    flat = start * np.sum((P[1:] / P[:-1] - 1)**2 - vol**2 * day)
    rows.append([real, earned, flat])
    print(f"{m + 1:5d}{real:11.1%}{earned:16.2f}{flat:24.2f}")
rows = np.array(rows)
print(f"  sum{'':<11}{rows[:, 1].sum():16.2f}{rows[:, 2].sum():24.2f}")
spread = rows[:, 1].std(ddof=1) * np.sqrt(12)
print(f"the sum of twelve such months is uncertain by ± {1.96 * spread:.1f}")
print(f"correlation of earnings and real volatility: "
      f"{np.corrcoef(rows[:, 0], rows[:, 1])[0, 1]:.2f}")`,
};

const weighted: Cell = {
  id: "12.6/weighted",
  title: "Your turn: what did the moves bring?",
  code: String.raw`import numpy as np

def gamma_result(prices, gammas, paid_vol, dt):
    """Result of a hedged owner, by the squares. Without interest.

    prices:   share price at the dates 0, 1, ..., n
    gammas:   gamma at the START of each step, n numbers
    paid_vol: volatility in the price of the option
    dt:       length of a step in years
    """
    raise NotImplementedError


print(gamma_result([100, 102, 99], [0.03, 0.028], 0.20, 1 / 252))`,
  check: String.raw`import numpy as np
S = np.array([80.0, 84.0, 83.0, 78.0]); G = np.array([0.02, 0.03, 0.025]); s = 0.3; dt = 0.01
out = gamma_result(list(S), list(G), s, dt)
expect(out is not None, "gamma_result gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number, the sum over all steps.")
out = float(np.ravel(out)[0])
d = np.diff(S); a = S[:-1]
true = float(np.sum(G * a**2 / 2 * ((d / a)**2 - s**2 * dt)))
expect(not close(out, 2 * true, 1e-9), "There is a half in front of the gamma.")
expect(not close(out, -true, 1e-9), "This is the owner's result. Large moves bring a gain.")
expect(not close(out, float(np.sum(G * d**2 / 2)), 1e-9), "Only the income so far. Take off the rent of each step.")
expect(not close(out, float(np.sum(G / 2 * ((d / a)**2 - s**2 * dt))), 1e-9), "The weight is gamma times the squared share price.")
expect(not close(out, float(np.sum(G * a**2 / 2 * ((d / a)**2 - s**2))), 1e-9), "The rent of one step is the variance of one step: paid_vol squared times dt.")
expect(not close(out, float(np.sum(G * a**2 / 2 * ((d / a)**2 - s * np.sqrt(dt)))), 1e-9), "Compare a square with a square.")
expect(not close(out, float(np.sum(G * S[1:]**2 / 2 * ((d / a)**2 - s**2 * dt))), 1e-9), "Use the share price at the start of each step, like the gamma.")
expect(close(out, true, 0.02), f"In the test the result is {true:.4f}. Yours is {out:.4f}.")`,
  solution: String.raw`import numpy as np

def gamma_result(prices, gammas, paid_vol, dt):
    """Result of a hedged owner, by the squares. Without interest."""
    prices, gammas = np.asarray(prices, float), np.asarray(gammas)
    start = prices[:-1]
    moves = np.diff(prices) / start
    weights = gammas * start**2 / 2
    return np.sum(weights * (moves**2 - paid_vol**2 * dt))


print(gamma_result([100, 102, 99], [0.03, 0.028], 0.20, 1 / 252))`,
};

export const cells = { years, check, sensitivity, fit, weighted };
