import type { Cell } from "@/lib/python/types";

const tree: Cell = {
  id: "10.6/tree",
  title: "A tree with any moves you like",
  prints: ["   3   11.0439   +0.5933", " 200   10.4406   -0.0100", " 201   10.4593   +0.0087"],
  code: String.raw`import numpy as np
from scipy import stats


def tree_price(payoff, n, up=None, down=None, S0=100.0, r=0.05, sigma=0.20,
               T=1.0):
    """European price on an n-step tree with the log moves up and down.

    Without up and down it uses the moves of lesson 10.3."""
    dt = T / n
    if up is None:
        up, down = sigma * np.sqrt(dt), -sigma * np.sqrt(dt)
    q = (np.exp(r * dt) - np.exp(down)) / (np.exp(up) - np.exp(down))
    if not 0 < q < 1:
        raise ValueError("the bank beats the share, or the other way round")
    j = np.arange(n + 1)
    S = S0 * np.exp(j * up + (n - j) * down)     # prices on the last day
    weight = stats.binom.pmf(j, n, q)            # their chances under Q
    return np.exp(-r * T) * (weight * payoff(S)).sum()


def call(S, K=100.0):
    return np.maximum(S - K, 0)


# The limit, typed in. It comes from the library of this site, which has
# the formula of lesson 11.3 and is tested against known values.
LIMIT = 10.450584

print("steps    price     error")
for n in (1, 2, 3, 10, 50, 51, 200, 201, 2000):
    price = tree_price(call, n)
    print(f"{n:>4} {price:>9.4f} {price - LIMIT:>+9.4f}")`,
};

const check: Cell = {
  id: "10.6/check",
  title: "Five trees and the known limit",
  prints: ["the limit, typed in     10.4506   5.5735", "moves like the step          4.877   0.000", "All passed: True"],
  code: String.raw`def put(S, K=100.0):
    return np.maximum(K - S, 0)


LIMIT_PUT = 5.573526                             # typed in, like LIMIT
n = 5000
dt = 1 / n
root = 0.20 * np.sqrt(dt)
trees = {
    "moves of lesson 10.3": (root, -root),
    "up and down equally likely": (0.03 * dt + root, 0.03 * dt - root),
    "large ups, small downs": (1.5 * root, -root / 1.5),
    "moves like the step": (0.40 * dt, -0.40 * dt),
    "rare jumps of 28%": (0.25, np.log((np.exp(0.05 * dt) - 0.64 * dt
                                        * np.exp(0.25)) / (1 - 0.64 * dt))),
}
print(f"{n} steps                  call     put      q    volatility")
results = {}
with np.errstate(over="ignore", invalid="ignore"):
    for name, (up, down) in trees.items():
        q = (np.exp(0.05 * dt) - np.exp(down)) / (np.exp(up) - np.exp(down))
        vol = np.sqrt(n * q * (1 - q)) * (up - down)
        p = tree_price(put, n, up, down)
        c = p + 100 - 100 * np.exp(-0.05)        # parity, lesson 9.7
        results[name] = c, p
        print(f"{name:27}{c:7.3f} {p:7.3f}  {q:6.4f} {vol:9.4f}")

print(f"\n{'the limit, typed in':21}{LIMIT:10.4f}{LIMIT_PUT:9.4f}")
good = all(abs(results[k][0] - LIMIT) < 0.01
           and abs(results[k][1] - LIMIT_PUT) < 0.01 for k in list(trees)[:3])
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "10.6/sensitivity",
  title: "The zigzag, measured",
  prints: ["100   -1.997", "101   +1.754", "Difference 3.752, predicted 3.752"],
  code: String.raw`import matplotlib.pyplot as plt

print("steps   error times n, strike 100")
scaled = {}
for n in (50, 51, 100, 101, 400, 401):
    scaled[n] = n * (tree_price(call, n) - LIMIT)
    print(f"{n:>5} {scaled[n]:>+8.3f}")

# The triangle between two nodes: density at the strike times its area
z = (np.log(100 / 100) - 0.03) / 0.20
density = stats.norm.pdf(z) / 0.20               # of the log price
triangle = np.exp(-0.05) * 100 * density * 0.20**2 / 2
print(f"Difference {scaled[101] - scaled[100]:.3f}, predicted {triangle:.3f}")

steps = np.arange(10, 121)
fig, axes = plt.subplots(1, 2, figsize=(8, 3.6), sharey=True)
for ax, K, limit in [(axes[0], 100, LIMIT), (axes[1], 110, 6.040088)]:
    miss = [100 * (tree_price(lambda S: call(S, K), n) - limit) for n in steps]
    ax.plot(steps, miss, "C1o-", markersize=3, linewidth=0.8)
    ax.axhline(0, color="C2")
    ax.set_title(f"Strike {K}")
    ax.set_xlabel("Number of steps")
axes[0].set_ylabel("Error, in hundredths")
plt.show()`,
};

const cure: Cell = {
  id: "10.6/cure",
  title: "Smooth the corner, then combine two trees",
  prints: ["strike   steps", "All errors of the last column below 0.001: True"],
  code: String.raw`def smooth_call(K, n, sigma=0.20, T=1.0):
    """Payoff of a call, averaged over the gap around each last node."""
    h = 2 * sigma * np.sqrt(T / n)               # width of a gap, in logs

    def payoff(S):
        low = np.maximum(np.log(S) - h / 2, np.log(K))
        high = np.maximum(np.log(S) + h / 2, np.log(K))
        return (np.exp(high) - np.exp(low) - K * (high - low)) / h

    return payoff


# The limits for three strikes, typed in like LIMIT in the first cell
limits = {90: 16.699448, 100: LIMIT, 110: 6.040088}

print("strike   steps     plain   smoothed   two smoothed trees")
worst = 0
for K, exact in limits.items():
    for n in (100, 101, 200):
        plain = tree_price(lambda S: call(S, K), n) - exact
        one = tree_price(smooth_call(K, n), n) - exact
        double = tree_price(smooth_call(K, 2 * n), 2 * n) - exact
        both = 2 * double - one
        worst = max(worst, abs(both))
        print(f"{K:>6} {n:>7} {plain:>+9.4f} {one:>+10.4f} {both:>+20.6f}")
print("All errors of the last column below 0.001:", bool(worst < 0.001))`,
};

const fit: Cell = {
  id: "10.6/fit",
  title: "Is every single day small?",
  prints: ["SYNTHETIC", "largest day makes", "95% of model years"],
  code: String.raw`import os

import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = np.diff(np.log(prices))[-252:]
    print("Your file: the last 252 daily returns")
else:
    # SYNTHETIC year: calm days, and a few large moves on days with news
    maker = np.random.default_rng(seed=8)
    returns = 0.0002 + 0.010 * maker.standard_normal(252)
    news = maker.random(252) < 0.02
    returns = returns + news * 0.05 * maker.standard_normal(252)
    print("SYNTHETIC year of daily returns, with a few days of news")


def largest_share(r):
    """The part of the year's squared moves that comes from the largest."""
    return (r**2).max(axis=-1) / (r**2).sum(axis=-1)


days = len(returns)
seen = largest_share(returns)
fakes = np.random.default_rng(seed=9).standard_normal((10_000, days))
model = largest_share(fakes)
vol = returns.std(ddof=1) * np.sqrt(252)
print(f"Volatility {vol:.1%}")
print(f"The largest day makes {seen:.0%} of the year's variance")
print(f"In 95% of model years it makes less than {np.quantile(model, 0.95):.0%}")

fig, ax = plt.subplots()
ax.hist(100 * model, bins=60, color="C2", label="10,000 years of the model")
ax.axvline(100 * seen, color="C1", linewidth=3, label="This year")
ax.set_xlabel("Part of the variance made by the largest day, %")
ax.set_ylabel("Number of years")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "10.6/tree-volatility",
  title: "Your turn: tree_volatility",
  code: String.raw`import numpy as np


def tree_volatility(u, d, r, T, n):
    """The yearly volatility that an n-step tree over T years contains,
    under the weights that make the share grow like the bank.

    u and d are the factors of one step. Raise a ValueError if the tree
    has an arbitrage."""
    raise NotImplementedError


print(f"{tree_volatility(1.02, 0.985, 0.05, 1.0, 252):.2%}")`,
  check: String.raw`import numpy as np
got = tree_volatility(1.02, 0.985, 0.05, 1.0, 252)
expect(got is not None, "tree_volatility gives nothing back. Does it end with a return line?")
got = float(got)
q = (np.exp(0.05 / 252) - 0.985) / 0.035
def near(v): return abs(got - v) < 1e-9
right = np.sqrt(252 * q * (1 - q)) * np.log(1.02 / 0.985)
expect(not near(right**2), "This is the variance of the year. Take the square root.")
expect(not near(np.sqrt(252 * 0.25) * np.log(1.02 / 0.985)), "You used a weight of one half. In this tree q is 0.434.")
expect(not near(np.sqrt(252 * q * (1 - q)) * 0.035), "Close, but volatility belongs to log returns. The distance between the two moves is log(u/d), not u - d.")
expect(not near(np.sqrt(q * (1 - q)) * np.log(1.02 / 0.985)), "This is the standard deviation of one step. The variances of n steps add up.")
expect(abs(got - right) < 1e-9, f"For the tree in the example it should be {right:.4%}, and yours is {got:.4%}.")
s = 0.3 * np.sqrt(0.5 / 60)
two = float(tree_volatility(np.exp(s), np.exp(-s), 0.03, 0.5, 60))
q2 = (np.exp(0.03 * 0.5 / 60) - np.exp(-s)) / (np.exp(s) - np.exp(-s))
expect(abs(two - 2 * s * np.sqrt(60 * q2 * (1 - q2))) > 1e-9, "Right for one year. For half a year, divide the variance by T to make it yearly.")
expect(abs(two - 2 * s * np.sqrt(60 * q2 * (1 - q2) / 0.5)) < 1e-9, "Wrong for a tree over half a year. One step is T / n long.")
for u, d in ((1.0001, 0.99), (1.02, 1.001)):
    try:
        tree_volatility(u, d, 0.05, 1.0, 252)
        caught = False
    except ValueError:
        caught = True
    expect(caught, f"With u = {u} and d = {d} the bank grows by a factor outside the range from d to u. That is an arbitrage, so raise a ValueError.")`,
  solution: String.raw`import numpy as np


def tree_volatility(u, d, r, T, n):
    """The yearly volatility that an n-step tree over T years contains,
    under the weights that make the share grow like the bank."""
    bank = np.exp(r * T / n)
    if not d < bank < u:
        raise ValueError("arbitrage: the bank must lie between d and u")
    q = (bank - d) / (u - d)
    variance = n * q * (1 - q) * np.log(u / d)**2
    return np.sqrt(variance / T)


print(f"{tree_volatility(1.02, 0.985, 0.05, 1.0, 252):.2%}")`,
};

export const cells = { tree, check, sensitivity, cure, fit, exercise };
