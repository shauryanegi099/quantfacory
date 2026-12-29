import type { Cell } from "@/lib/python/types";

const weights: Cell = {
  id: "10.4/weights",
  title: "Look for positive weights",
  prints: ["one Q, complete", "many Q, incomplete", "[ 0.538 -0.085  0.547]"],
  code: String.raw`import numpy as np
from scipy.optimize import linprog

D = np.exp(-0.05)                        # value today of 1 paid in a year


def best_weights(ends, prices):
    """Weights that give every instrument its price, with the smallest
    weight as large as possible. ends[i, j] is what instrument j is worth
    in outcome i. Returns None if no weights fit, not even negative ones."""
    m, n = ends.shape
    # Unknowns: m weights and a number t that lies below all of them
    fit = linprog(c=np.append(np.zeros(m), -1.0),
                  A_eq=np.hstack([D * ends.T, np.zeros((n, 1))]), b_eq=prices,
                  A_ub=np.hstack([-np.eye(m), np.ones((m, 1))]), b_ub=np.zeros(m),
                  bounds=[(None, None)] * (m + 1))
    return fit.x[:m] if fit.status == 0 else None


def judge(ends, prices):
    """Apply both theorems to a one-period market."""
    q = best_weights(ends, prices)
    if q is None or q.min() <= 1e-9:
        return q, "free money"
    full = np.linalg.matrix_rank(ends) == len(ends)
    return q, "one Q, complete" if full else "many Q, incomplete"


def market(S, *strikes):
    """What bank, share and calls are worth in each outcome S."""
    S = np.asarray(S, dtype=float)
    calls = [np.maximum(S - K, 0) for K in strikes]
    return np.column_stack([np.full(len(S), 1 / D), S, *calls])


cases = {
    "two outcomes": (market([90, 120]), [1, 100]),
    "three outcomes": (market([90, 105, 120]), [1, 100]),
    "with the 110 call at 3.80": (market([90, 105, 120], 110), [1, 100, 3.80]),
    "with the 110 call at 5.20": (market([90, 105, 120], 110), [1, 100, 5.20]),
}
for name, (ends, prices) in cases.items():
    q, verdict = judge(ends, np.array(prices))
    print(f"{name:<27} {np.round(q, 3)!s:<24} {verdict}")`,
};

const check: Cell = {
  id: "10.4/check",
  title: "Search for free money directly",
  prints: ["All passed: True"],
  code: String.raw`def free_money(ends, prices):
    """The most that a trade can gain without a loss in any outcome, if no
    position is larger than 1. Zero means that there is no arbitrage."""
    n = ends.shape[1]
    gain = D * ends.sum(axis=0) - len(ends) * prices   # all gains, added up
    trade = linprog(c=-gain, A_ub=np.vstack([-ends, prices]),
                    b_ub=np.zeros(len(ends) + 1), bounds=[(-1, 1)] * n)
    return -trade.fun


rng = np.random.default_rng(seed=104)
agree, found = 0, 0
for _ in range(200):
    m = rng.integers(2, 6)                   # outcomes
    S = rng.uniform(60, 150, size=m)
    ends = market(S, 100)
    # Prices from random weights, some of which are below zero
    w = rng.uniform(-0.15, 1, size=m)
    prices = D * ends.T @ (w / w.sum())
    q, verdict = judge(ends, prices)
    money = free_money(ends, prices) > 1e-7
    found += money
    agree += money == (verdict == "free money")
print(f"{found} of 200 random markets contain free money")
print(f"Search and weights agree in {agree} of 200")

ends, prices = cases["with the 110 call at 5.20"]
print(f"The 110 call at 5.20: gain {free_money(ends, np.array(prices)):.2f}")
q, _ = judge(*cases["two outcomes"])
print(f"Two outcomes: weight of a rise {q[1]:.4f}")
print("All passed:", agree == 200 and 0 < found < 200
      and abs(q[1] - 0.5042) < 5e-5)            # lesson 10.2`,
};

const interval: Cell = {
  id: "10.4/interval",
  title: "The range of prices, from two sides",
  prints: ["4.88     9.59     9.59    4.88", "0.6667 shares, -57.07 in the bank"],
  code: String.raw`def price_range(ends, prices, claim):
    """Lowest and highest discounted average of the claim over all Q."""
    ends_of_range = []
    for sign in (1, -1):
        fit = linprog(c=sign * D * claim, A_eq=D * ends.T, b_eq=prices,
                      bounds=[(0, None)] * len(claim))
        ends_of_range.append(sign * fit.fun)
    return ends_of_range


def cheapest_cover(ends, prices, claim):
    """The cheapest portfolio that is worth at least the claim in every
    outcome. Returns its cost and what it holds."""
    fit = linprog(c=prices, A_ub=-ends, b_ub=-claim,
                  bounds=[(None, None)] * len(prices))
    return fit.fun, fit.x


S = np.array([90.0, 105.0, 120.0])
ends, prices = market(S), np.array([1.0, 100.0])
claims = {"call, strike 100": np.maximum(S - 100, 0),
          "put, strike 100": np.maximum(100 - S, 0),
          "1 if it ends at 105": 1.0 * (S == 105),
          "share for 100": S - 100}
print("claim                 lowest  highest    cover   floor")
for name, claim in claims.items():
    low, high = price_range(ends, prices, claim)
    cover, _ = cheapest_cover(ends, prices, claim)
    floor = 0 - round(cheapest_cover(ends, prices, -claim)[0], 9)
    print(f"{name:<20} {low:>7.2f} {high:>8.2f} {cover:>8.2f} {floor:>7.2f}")

cost, (cash, shares) = cheapest_cover(ends, prices, claims["call, strike 100"])
print(f"\nCover for the call: {shares:.4f} shares, {cash:.2f} in the bank")
print("Left over at 90, 105, 120:",
      np.abs((ends @ [cash, shares] - claims["call, strike 100"]).round(2)))`,
};

const quotes: Cell = {
  id: "10.4/quotes",
  title: "What six quotes say about a seventh price",
  prints: ["4.88 to 34.96", "8.83 to 11.37", "0.28 to 0.53"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC quotes: made with a volatility of 20%, by the library of this site
quotes = {150: 0.36, 70: 33.54, 120: 3.25, 80: 24.59, 110: 6.04, 90: 16.70}
S = np.arange(50, 201, 10.0)                 # sixteen outcomes
call = np.maximum(S - 100, 0)
above = 1.0 * (S > 100)                      # pays 1 above 100

print("quotes   independent    100 call         pays 1 above 100")
rows = []
for n in range(len(quotes) + 1):
    strikes = list(quotes)[:n]
    ends = market(S, *strikes)
    prices = np.array([1, 100] + [quotes[K] for K in strikes])
    a, b = price_range(ends, prices, call)
    c, d = price_range(ends, prices, above)
    rows.append((a, b))
    rank = np.linalg.matrix_rank(ends)
    print(f"{n:>4} {rank:>9} of 16 {a:>8.2f} to {b:>5.2f} {c:>12.2f} to {d:.2f}")

low, high = np.array(rows).T
fig, ax = plt.subplots()
ax.fill_between(range(7), low, high, color="C0", alpha=0.25)
ax.plot(high, "o-", color="C0", label="Highest price")
ax.plot(low, "o-", color="C1", label="Lowest price")
ax.set_xlabel("Calls with a quote")
ax.set_ylabel("Price of the call with strike 100")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "10.4/fit",
  title: "Outcomes from the past, and a choice of weights",
  prints: ["SYNTHETIC"],
  code: String.raw`import os

import matplotlib.pyplot as plt
import pandas as pd
from scipy.optimize import brentq

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    past = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(past):,} prices, taken as one per day")
else:
    # SYNTHETIC: five years with fat tails
    maker = np.random.default_rng(seed=12)
    moves = 0.0005 + 0.0095 * maker.standard_t(5, size=1260)
    past = 50 * np.exp(np.append(0, moves.cumsum()))
    print("SYNTHETIC share: five years of daily prices")

# Each past month of 21 days is one possible outcome for the next one
S = 100 * past[21::21] / past[:-21:21]
month = np.exp(-0.05 / 12)                       # discount for one month
call = np.maximum(S - 100, 0)
p = np.full(len(S), 1 / len(S))                  # all months equally likely
print(f"{len(S)} outcomes, from {S.min():.1f} to {S.max():.1f}")
print(f"The share under P: {month * p @ S:.2f} today, but it costs 100")

A = np.vstack([np.ones(len(S)), S])
b = np.array([1, 100 / month])
low = linprog(month * call, A_eq=A, b_eq=b).fun
high = -linprog(-month * call, A_eq=A, b_eq=b).fun
print(f"Call under P:                  {month * p @ call:.2f}")
print(f"All weights that fit:          {low:.2f} to {high:.2f}")


def tilt(k):
    """Real chances times exp(-k x price), made to add up to 1."""
    w = p * np.exp(-k * (S - 100))
    return w / w.sum()


k = brentq(lambda k: tilt(k) @ S - b[1], -2, 2)
q_exp = tilt(k)
x = S - p @ S
q_line = p * (1 + (b[1] - p @ S) / (p @ x**2) * x)
print(f"Weights p times exp(-k S):     {month * q_exp @ call:.2f}")
print(f"Weights p times a line in S:   {month * q_line @ call:.2f}, "
      f"smallest weight {q_line.min():.4f}")

fig, ax = plt.subplots()
order = np.argsort(S)
ax.plot(S[order], len(S) * q_exp[order], "o-", ms=4, color="C0", label="exp")
ax.plot(S[order], len(S) * q_line[order], "s--", ms=3, color="C2", label="line")
ax.axhline(1, color="C4", lw=1)
ax.set_xlabel("Share price after a month")
ax.set_ylabel("Weight under Q over chance under P")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "10.4/price-interval",
  title: "Your turn: price_interval",
  code: String.raw`def price_interval(outcomes, S0, r, T, payoff):
    """Both ends of the range of prices without arbitrage, for a claim on a
    share that can end at any of the given prices, if only share and bank
    are traded. Raise a ValueError if share and bank already allow free money.
    No outcome is exactly S0 * exp(r * T)."""
    raise NotImplementedError


low, high = price_interval([90, 105, 120], 100, 0.05, 1.0,
                           lambda S: max(S - 100, 0))
print(f"{low:.2f} to {high:.2f}")`,
  check: String.raw`import numpy as np
from itertools import product

def right(outcomes, S0, r, T, payoff):
    F = S0 * np.exp(r * T)
    found = []
    for a, b in product([s for s in outcomes if s < F], [s for s in outcomes if s > F]):
        q = (F - a) / (b - a)
        found.append(np.exp(-r * T) * (q * payoff(b) + (1 - q) * payoff(a)))
    return min(found), max(found)

call = lambda S: max(S - 100, 0)
got = price_interval([90, 105, 120], 100, 0.05, 1.0, call)
expect(got is not None, "price_interval gives nothing back. Does it end with a return line?")
expect(len(got) == 2, "Give back two numbers: the lowest and the highest price.")
low, high = map(float, got)
expect(low > 1e-9, "The lowest price is not 0. Use only weights that price the share correctly.")
expect(low <= high, "Give back the lowest price first.")
expect(abs(high - 10.0847) > 1e-3, "Did you forget to discount? The payoff comes in a year.")
a, b = right([90, 105, 120], 100, 0.05, 1.0, call)
expect(abs(low - a) < 1e-6 and abs(high - b) < 1e-6, f"For 90, 105 and 120 it should be {a:.4f} to {b:.4f}, and yours is {low:.4f} to {high:.4f}.")
low, high = map(float, price_interval([90, 120], 100, 0.05, 1.0, call))
expect(abs(low - high) < 1e-9 and abs(low - 9.5929) < 1e-3, "With two outcomes there is one price, 9.59. Both numbers should be equal.")
many = [70, 85, 97, 104, 118, 131, 160]
bump = lambda S: 5.0 if 100 < S < 120 else 0.0
for claim in (call, bump, lambda S: -call(S)):
    want = right(many, 100, 0.03, 0.5, claim)
    got = price_interval(many, 100, 0.03, 0.5, claim)
    expect(np.allclose(got, want, atol=1e-6), "Right for three outcomes, wrong for seven. Try every outcome below the forward price together with every one above it.")
got = price_interval([120, 90, 105], 100, 0.05, 1.0, call)
expect(abs(float(got[0]) - a) < 1e-6 and abs(float(got[1]) - b) < 1e-6, "The outcomes need not come in order.")
for bad in ([90, 95, 104], [106, 120]):
    try:
        price_interval(bad, 100, 0.05, 1.0, call)
        raised = False
    except ValueError:
        raised = True
    expect(raised, f"With the outcomes {bad} the bank is always better or always worse than the share. Raise a ValueError.")`,
  solution: String.raw`import numpy as np


def price_interval(outcomes, S0, r, T, payoff):
    """Both ends of the range of prices without arbitrage, for a claim on a
    share that can end at any of the given prices, if only share and bank
    are traded. Raise a ValueError if share and bank already allow free money.
    No outcome is exactly S0 * exp(r * T)."""
    forward = S0 * np.exp(r * T)
    below = [S for S in outcomes if S < forward]
    above = [S for S in outcomes if S > forward]
    if not below or not above:
        raise ValueError("share and bank allow free money")
    prices = []
    for a in below:
        for b in above:
            q = (forward - a) / (b - a)          # lesson 10.2, for this pair
            mean = q * payoff(b) + (1 - q) * payoff(a)
            prices.append(np.exp(-r * T) * mean)
    return min(prices), max(prices)


low, high = price_interval([90, 105, 120], 100, 0.05, 1.0,
                           lambda S: max(S - 100, 0))
print(f"{low:.2f} to {high:.2f}")`,
};

export const cells = { weights, check, interval, quotes, fit, exercise };
