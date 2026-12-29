import type { Cell } from "@/lib/python/types";

const ledger: Cell = {
  id: "11.8/ledger",
  title: "What each broken assumption costs a hedged seller",
  prints: ["price of the call: 10.45", "volatility moves", "all of them"],
  code: String.raw`import numpy as np

S0, K, r, sigma, DAYS = 100, 100, 0.05, 0.20, 252
day = 1 / DAYS
x = np.arange(-1.2, 1.2001, 0.004)              # log of the share price / 100
grid = 100 * np.exp(x)

def tables(vol):
    """Value, delta and gamma of the call after each day, on the grid.
    Each value is the average of tomorrow's values, as the model sees it."""
    move = x[None, :] - x[:, None] - (r - vol**2 / 2) * day
    chance = np.exp(-move**2 / (2 * vol**2 * day))
    chance /= chance.sum(axis=1, keepdims=True)
    V = [np.maximum(grid - K, 0)]
    for _ in range(DAYS):
        V.append(np.exp(-r * day) * (chance @ V[-1]))
    V = np.array(V[::-1])
    delta = np.gradient(V, grid, axis=1)
    return V, delta, np.gradient(delta, grid, axis=1)

def market(n, seed, faults=""):
    """One year of n made-up shares: variance, jump, bank rate, surprise."""
    rng = np.random.default_rng(seed=seed)
    small = 0.03 if "jumps" in faults else 0.04   # variance of small moves
    var = np.full((DAYS, n), small)
    if "volatility" in faults:                    # 14% or 30% instead of 20%
        wild = rng.random(n) < 0.29
        for i in range(DAYS):
            var[i] = small * np.where(wild, 2.25, 0.49)
            wild ^= rng.random(n) < np.where(wild, 1 / 41, 1 / 100)
    hit = rng.random((DAYS, n)) < (day if "jumps" in faults else 0)
    jump = np.where(hit, -0.08 + 0.06 * rng.standard_normal((DAYS, n)), 0)
    swing = 0.01 if "interest" in faults else 0
    steps = swing * np.sqrt(day) * rng.standard_normal((DAYS, n))
    rate = r + np.vstack([np.zeros(n), np.cumsum(steps, axis=0)])[:-1]
    return var, jump, rate, rng.standard_normal((DAYS, n))

def books(world, model, premium, vol=sigma, every=1, fee=0.0, growth=0.08):
    """Sell one call, hold the model's delta. Gives the final account and
    the lines of the ledger, all in today's money."""
    V, delta, gamma = model
    var, jump, rate, z = world
    n = z.shape[1]
    S, bank, held = np.full(n, float(S0)), np.ones(n), np.zeros(n)
    cash = np.full(n, float(premium))
    lines = dict.fromkeys(["volatility", "jumps", "interest", "fees"], 0)
    push = np.exp(-0.08 + 0.06**2 / 2) - 1 if jump.any() else 0
    for i in range(DAYS):
        value, D, G = (np.interp(S, grid, t[i]) for t in (V, delta, gamma))
        if i % every == 0:
            paid = fee * np.abs(D - held) * S
            cash -= (D - held) * S + paid
            lines["fees"] = lines["fees"] - paid / bank
            held = D
        rent = S**2 * G / 2 * (vol**2 - var[i]) * day
        lines["volatility"] = lines["volatility"] + rent / bank
        loan = (rate[i] - r) * (value - S * D) * day
        lines["interest"] = lines["interest"] + loan / bank
        S = S * np.exp((growth - push - var[i] / 2) * day
                       + np.sqrt(var[i] * day) * z[i])
        cash *= np.exp(rate[i] * day)
        bank *= np.exp(rate[i] * day)
        after = S * np.exp(jump[i])
        curve = np.interp(after, grid, V[i + 1]) - np.interp(S, grid, V[i + 1])
        line = np.interp(S, grid, delta[i + 1]) * (after - S)
        lines["jumps"] = lines["jumps"] - (curve - line) / bank
        S = after
    account = (cash + held * S - np.maximum(S - K, 0)) / bank
    unhedged = premium - np.maximum(S - K, 0) / bank
    return account, lines, unhedged

model = tables(sigma)
premium = np.interp(S0, grid, model[0][0])
print(f"price of the call: {premium:.2f}\n")
print("what is broken            average          spread  1 in 100")
cases = [("nothing", "", {}), ("volatility moves", "volatility", {}),
         ("jumps", "jumps", {}), ("the bank's rate moves", "interest", {}),
         ("one trade a week", "", {"every": 5}),
         ("a fee of 0.1%", "", {"fee": 0.001}),
         ("all of them", "volatility jumps interest",
          {"every": 5, "fee": 0.001})]
for name, faults, how in cases:
    a = books(market(3_000, 118, faults), model, premium, **how)[0]
    print(f"{name:<22}{a.mean():+7.2f} ± {1.96 * a.std() / len(a)**0.5:.2f}"
          f"{a.std():12.2f}{np.quantile(a, 0.01):10.2f}")`,
};

const check: Cell = {
  id: "11.8/check",
  title: "Do the books add up?",
  prints: ["All passed: True"],
  code: String.raw`ok = []
print(f"price {premium:.4f}, reference 10.4506")
ok.append(abs(premium - 10.4506) < 0.002)

# With nothing broken, only the time between two trades is left (lesson 12.5)
for every, known in ((1, 0.42), (5, 0.92)):
    a = books(market(4_000, 2, ""), model, premium, every=every)[0]
    print(f"a trade every {every} days: spread {a.std():.2f}, rule {known}")
    ok.append(abs(a.std() / known - 1) < 0.08)

# With three faults, the ledger must explain the account
a, lines, bare = books(market(4_000, 3, "volatility jumps interest"),
                       model, premium)
total = sum(lines.values())
rest = a - total
print("\nthree faults       average  spread")
for name, line in [*lines.items(), ("ledger", total), ("account", a),
                   ("account - ledger", rest)]:
    print(f"{name:<18}{np.mean(line):+8.2f}{np.std(line):8.2f}")
ok.append(abs(rest.mean()) < 4 * rest.std() / np.sqrt(len(rest)))
ok.append(np.corrcoef(a, total)[0, 1] > 0.95)

# The gap at a jump, from averages over the bell curve instead of the table
z = np.linspace(-8, 8, 40_001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
def value(S):
    ends = S * np.exp(r - sigma**2 / 2 + sigma * z)
    return np.exp(-r) * np.trapezoid(np.maximum(ends - K, 0) * bell, z)
slope = (value(100.01) - value(99.99)) / 0.02
print("\na jump on the first day costs the seller")
for to in (80, 90, 110, 120):
    gap = value(to) - value(100) - slope * (to - 100)
    table = (np.interp(to, grid, model[0][0]) - premium
             - np.interp(100, grid, model[1][0]) * (to - 100))
    ok.append(abs(gap - table) < 0.01)
    print(f"  100 to {to:3d}: {gap:.2f}")
print("All passed:", bool(np.all(ok)))`,
};

const sensitivity: Cell = {
  id: "11.8/sensitivity",
  title: "How right must the volatility in the hedge be?",
  prints: ["no hedge at all", "20%"],
  code: String.raw`import matplotlib.pyplot as plt

world = market(2_000, 17, "volatility jumps interest")
vols = np.array([0.05, 0.10, 0.15, 0.20, 0.30, 0.40, 0.60])
spread, worst = [], []
print("volatility in   average   spread   1 in 100")
print("the delta")
for vol in vols:
    a, _, bare = books(world, tables(vol), premium, vol=vol)
    spread.append(a.std())
    worst.append(np.quantile(a, 0.01))
    print(f"{vol:9.0%}{a.mean():14.2f}{a.std():9.2f}{worst[-1]:11.2f}")
print(f"no hedge at all{bare.mean():8.2f}{bare.std():9.2f}"
      f"{np.quantile(bare, 0.01):11.2f}")

fig, ax = plt.subplots()
ax.plot(100 * vols, spread, "o-", color="C1", label="with the hedge")
ax.axhline(bare.std(), color="C4", linestyle="--", label="without")
ax.axvline(20, color="C2", linestyle=":", label="volatility in the price")
ax.set_ylim(0, 17)
ax.set_xlabel("Volatility used for the delta, %")
ax.set_ylabel("Spread of the seller's account")
ax.legend(loc="center right")
plt.show()`,
};

const fit: Cell = {
  id: "11.8/fit",
  title: "A year of quotes, then a year of hedging",
  prints: ["SYNTHETIC", "volatility of the first year", "worst day"],
  code: String.raw`import matplotlib.pyplot as plt

import os
import pandas as pd

if os.path.exists("prices.csv"):
    file = pd.read_csv("prices.csv")
    prices = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: the last {min(len(prices), 505)} prices.")
else:
    # SYNTHETIC share, not a real market: calm and wild times, and crashes
    var, jump, _, noise = market(2, 48, "volatility jumps")
    moves = 0.06 * day + np.sqrt(var * day) * noise + jump
    prices = 100 * np.exp(np.cumsum(np.r_[0, moves[:, 0], moves[:, 1]]))
    print("SYNTHETIC share: two years with wild times and crashes")

ret = np.diff(np.log(prices[-(2 * DAYS + 1):]))
if len(ret) < 2 * DAYS:
    raise ValueError("This cell needs at least 505 prices.")
past, later = ret[:DAYS], ret[DAYS:]
vol = past.std(ddof=1) * np.sqrt(DAYS)
print(f"volatility of the first year {vol:.1%} "
      f"± {1.96 * vol / np.sqrt(2 * DAYS):.1%}")

# Sell a call at the price of that volatility, and hedge every day
mine = tables(vol)
S = 100 * np.exp(np.concatenate([[0], np.cumsum(later)]))
result, squares = np.zeros(DAYS), np.zeros(DAYS)
for i in range(DAYS):
    now, D, G = (np.interp(S[i], grid, t[i]) for t in mine)
    owed = np.interp(S[i + 1], grid, mine[0][i + 1])
    result[i] = ((now - D * S[i]) * np.exp(r * day) + D * S[i + 1] - owed)
    result[i] *= np.exp(-r * day * (i + 1))
    move = S[i + 1] / S[i] - 1
    squares[i] = G * S[i]**2 / 2 * (vol**2 * day - move**2)
slope = (squares @ result) / (squares @ squares)
left = result - slope * squares
print(f"sold for {np.interp(100, grid, mine[0][0]):.2f}, "
      f"account at the end {result.sum():+.2f}")
print(f"squared moves explain {1 - left.var() / result.var():.1%} "
      f"of the daily results")

# What does the model say about the worst day?
rng = np.random.default_rng(seed=8)
G = np.array([np.interp(S[i], grid, mine[2][i]) for i in range(DAYS)])
Z = rng.standard_normal((20_000, DAYS))
usual = (G * S[:-1]**2 / 2 * vol**2 * day * (1 - Z**2)).min(axis=1)
print(f"worst day {result.min():.2f}, on day {result.argmin() + 1}")
print(f"in the model, half of all worst days are above {np.median(usual):.2f}"
      f"\nand 1 in 1,000 is below {np.quantile(usual, 0.001):.2f}")

fig, axes = plt.subplots(2, 1, figsize=(7, 5), sharex=True)
axes[0].plot(S, color="C1")
axes[0].set_ylabel("Share, second year")
axes[1].plot(np.cumsum(result), color="C1", label="account")
axes[1].plot(np.cumsum(squares), color="C2", linestyle="--",
             label="squared moves less rent")
axes[1].set_ylabel("Seller's account")
axes[1].set_xlabel("Trading day")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const gap: Cell = {
  id: "11.8/gap",
  title: "Your turn: jump_loss",
  code: String.raw`import numpy as np

def jump_loss(value, S, jump):
    """Loss of somebody who sold an option and holds its delta, when
    the share jumps. 'value' gives the option value at a share price,
    'jump' is the simple return: -0.10 is a fall of 10%."""
    raise NotImplementedError


z = np.linspace(-8, 8, 4001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def quarter_call(S):
    """Three months, strike 100, volatility 20%, rate 5%."""
    ends = S * np.exp(0.0075 + 0.10 * z)
    return np.exp(-0.0125) * np.trapezoid(
        np.maximum(ends - 100, 0) * bell, z)

for jump in (-0.10, 0.10):
    print(f"{jump:+.0%}: {jump_loss(quarter_call, 100, jump):.2f}")`,
  check: String.raw`import numpy as np
square = lambda S: S**2 / 100
out = jump_loss(square, 100, 0.10)
expect(out is not None, "jump_loss gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Give back one number.")
expect(not close(out, 21, 0.01), "That is the change of the option. The shares that are held gain something too.")
expect(not close(out, -1, 0.01), "Right size, wrong sign. The seller owes the option and owns the shares, and the function gives the loss.")
expect(not close(out, 20.8, 0.01), "The shares gain delta times the change of the price in money, not times the return.")
expect(not close(out, 1.1060, 0.001), "Is your jump a log return? Here -0.10 is a simple return.")
expect(close(out, 1.0, 1e-3), f"For the value S squared / 100 and a jump from 100 to 110 the loss is 121 - 100 - 2 x 10 = 1. Yours is {float(out):.4f}.")
down = jump_loss(square, 100, -0.10)
expect(close(down, 1.0, 1e-3), f"A jump down by 10% costs 1 as well, for this value. Yours is {float(down):.4f}.")
line = jump_loss(lambda S: 3 * S + 5, 80, 0.25)
expect(close(line, 0.0, 1e-3), "A straight line is copied perfectly by its delta, so its loss is 0.")
expect(close(jump_loss(square, 50, 0.20), 1.0, 1e-3), "It works at 100 but not at 50. Is the starting price used everywhere?")
bent = jump_loss(lambda S: -square(S), 100, 0.10)
expect(close(bent, -1.0, 1e-3), "If the value bends downwards, the seller gains at a jump. The loss is then -1, so keep the sign.")`,
  solution: String.raw`import numpy as np

def jump_loss(value, S, jump):
    """Loss of somebody who sold an option and holds its delta, when
    the share jumps. 'value' gives the option value at a share price,
    'jump' is the simple return: -0.10 is a fall of 10%."""
    h = 0.001 * S
    delta = (value(S + h) - value(S - h)) / (2 * h)
    after = S * (1 + jump)
    option = value(after) - value(S)      # the seller owes this
    shares = delta * (after - S)          # and has earned this
    return option - shares


z = np.linspace(-8, 8, 4001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def quarter_call(S):
    """Three months, strike 100, volatility 20%, rate 5%."""
    ends = S * np.exp(0.0075 + 0.10 * z)
    return np.exp(-0.0125) * np.trapezoid(
        np.maximum(ends - 100, 0) * bell, z)

for jump in (-0.10, 0.10):
    print(f"{jump:+.0%}: {jump_loss(quarter_call, 100, jump):.2f}")`,
};

export const cells = { ledger, check, sensitivity, fit, gap };
