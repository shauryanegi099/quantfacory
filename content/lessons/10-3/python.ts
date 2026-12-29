import type { Cell } from "@/lib/python/types";

const tree: Cell = {
  id: "10.3/tree",
  title: "Fold the tree back",
  prints: ["Price today: 11.0439", "shares held: [0.6141]"],
  code: String.raw`import numpy as np

def tree(payoff, n, S0=100.0, r=0.05, sigma=0.20, T=1.0):
    """Values and hedges of a claim at every node of an n-step tree.

    values[k][j] and shares[k][j] belong to time k after j moves up.
    """
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))              # one move up
    d = 1 / u                                    # one move down
    q = (np.exp(r * dt) - d) / (u - d)           # weight of up, under Q
    D = np.exp(-r * dt)                          # discount one step
    if not 0 < q < 1:
        raise ValueError("steps too long for this rate and volatility")

    j = np.arange(n + 1)
    V = payoff(S0 * u**j * d**(n - j))           # last day: the payoff
    values, shares = [V], []
    for k in range(n - 1, -1, -1):               # then one step back at a time
        j = np.arange(k + 1)
        S = S0 * u**j * d**(k - j)
        shares.insert(0, (V[1:] - V[:-1]) / ((u - d) * S))
        V = D * (q * V[1:] + (1 - q) * V[:-1])
        values.insert(0, V)
    return values, shares

def call(S):
    return np.maximum(S - 100, 0)

values, shares = tree(call, 3)
for k, V in enumerate(values):
    print(f"time {k}  values: {np.round(V, 3)}")
    if k < 3:
        print(f"        shares held: {np.round(shares[k], 4)}")
print(f"Price today: {values[0][0]:.4f}")`,
};

const check: Cell = {
  id: "10.3/check",
  title: "Walk all eight paths",
  prints: ["Largest miss over all 8 paths: 0.0000000000", "All passed: True"],
  code: String.raw`from itertools import product
from math import comb

def hedge(path, values, shares, S0=100.0, r=0.05, sigma=0.20, T=1.0):
    """Follow the hedge along one path of ups (1) and downs (0)."""
    n = len(path)
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    S, money, ups = S0, values[0][0], 0          # start with the price
    for k, up in enumerate(path):
        held = shares[k][ups]
        loan = money - held * S                  # no money comes or goes
        S = S * u if up else S / u
        ups += up
        money = held * S + loan * np.exp(r * dt)
    return S, money

print("path   final share   the hedge   the call pays")
misses = []
for path in product([1, 0], repeat=3):
    S, money = hedge(path, values, shares)
    misses.append(abs(money - call(S)))
    name = "".join("u" if up else "d" for up in path)
    print(f"{name:<6} {S:>10.2f} {money:>11.4f} {call(S):>13.4f}")
print(f"Largest miss over all 8 paths: {max(misses):.10f}")
good = max(misses) < 1e-9

# The same price in one go: count the paths to each final node
u = np.exp(0.20 * np.sqrt(1 / 3))
q = (np.exp(0.05 / 3) - 1 / u) / (u - 1 / u)
in_one_go = np.exp(-0.05) * sum(
    comb(3, j) * q**j * (1 - q) ** (3 - j) * call(100 * u ** (2 * j - 3))
    for j in range(4))
print(f"Counting paths: {in_one_go:.4f}")
good &= abs(in_one_go - values[0][0]) < 1e-12
good &= abs(values[0][0] - 11.0439) < 5e-5       # the course's library
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "10.3/sensitivity",
  title: "How many steps, and how large are they?",
  prints: ["   3   11.044", " 200   10.441", "volatility 25%"],
  code: String.raw`import matplotlib.pyplot as plt

print("steps    price")
for n in (1, 2, 3, 10, 50, 200):
    print(f"{n:>4} {tree(call, n)[0][0][0]:>8.3f}")
print("With 200 steps:")
for sigma in (0.15, 0.25):
    price = tree(call, 200, sigma=sigma)[0][0][0]
    print(f"  volatility {sigma:.0%}     {price:>7.3f}")
for rate in (0.03, 0.07):
    price = tree(call, 200, r=rate)[0][0][0]
    print(f"  interest rate {rate:.0%}   {price:>7.3f}")

steps = np.arange(1, 61)
prices = [tree(call, n)[0][0][0] for n in steps]
fig, ax = plt.subplots(figsize=(7.5, 3.8))
ax.plot(steps, prices, marker="o", markersize=3, color="C0", label="tree")
ax.axhline(10.4506, color="C2", label="very many steps: 10.4506")
ax.set_xlabel("Number of steps")
ax.set_ylabel("Price of the call")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "10.3/fit",
  title: "Fit the size of a move, then hedge new years",
  prints: ["SYNTHETIC", "0.1835 ± 0.0161", "never adjusted", "adjusted weekly"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC daily log returns, not a real share. True volatility 20%.
maker = np.random.default_rng(seed=31)
seen = 0.0003 + 0.20 / np.sqrt(252) * maker.standard_normal(252)
vol = seen.std(ddof=1) * np.sqrt(252)
error = 1.96 * vol / np.sqrt(2 * 251)
price = tree(call, 52, sigma=vol)[0][0][0]
low, high = (tree(call, 52, sigma=vol + e)[0][0][0] for e in (-error, error))
print("SYNTHETIC share, one year of daily prices")
print(f"Volatility {vol:.4f} ± {error:.4f}  (the truth is 0.2000)")
print(f"Price of the call {price:.2f}, somewhere from {low:.2f} to {high:.2f}")

def shares_now(S, left, sigma, r=0.05):
    """Shares to hold at many share prices, with some weeks left."""
    u = np.exp(sigma * np.sqrt(1 / 52))
    q = (np.exp(r / 52) - 1 / u) / (u - 1 / u)
    V = call(S[:, None] * u ** (2.0 * np.arange(left + 1) - left))
    for _ in range(left - 1):
        V = np.exp(-r / 52) * (q * V[:, 1:] + (1 - q) * V[:, :-1])
    return (V[:, 1] - V[:, 0]) / ((u - 1 / u) * S)

# 400 new years. Weekly moves of any size, not only two.
S = np.full(400, 100.0)
first = shares_now(S, 52, vol)
weekly = np.full(400, price)                 # money of the hedger
for left in range(52, 0, -1):
    held = shares_now(S, left, vol)
    loan = weekly - held * S
    S = S * np.exp(0.0015 + 0.20 / np.sqrt(52) * maker.standard_normal(400))
    weekly = held * S + loan * np.exp(0.05 / 52)
once = first * S + (price - first * 100) * np.exp(0.05)
nothing = np.full(400, price * np.exp(0.05))
print("Result of the seller      average   spread    worst")
for name, money in (("no shares at all", nothing),
                    ("never adjusted", once), ("adjusted weekly", weekly)):
    result = money - call(S)
    print(f"  {name:<20} {result.mean():>10.2f} {result.std():>8.2f} "
          f"{result.min():>8.2f}")

fig, ax = plt.subplots(figsize=(7.5, 3.8))
ax.plot(S, once - call(S), ".", color="C1", label="never adjusted")
ax.plot(S, weekly - call(S), ".", color="C2", label="adjusted weekly")
ax.axhline(0, color="C7", linewidth=1)
ax.set_xlabel("Share price after a year")
ax.set_ylabel("Result of the seller")
ax.legend()
plt.show()`,
};

const knockOut: Cell = {
  id: "10.3/knock-out",
  title: "Your turn: knock_out_call",
  code: String.raw`import numpy as np

def knock_out_call(S0, K, barrier, r, sigma, T, n):
    """Price a call that becomes worthless for ever as soon as the share
    stands at the barrier or above it, at any date of an n-step tree.

    Today and the last day count as dates too.
    """
    raise NotImplementedError


print(knock_out_call(100, 100, 125, 0.05, 0.20, 1.0, 3))     # less than 11.04`,
  check: String.raw`import numpy as np
from itertools import product

def by_paths(S0, K, barrier, r, sigma, T, n):
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    total = 0.0
    for path in product([1, 0], repeat=n):
        S = S0 * u ** np.concatenate([[0], np.cumsum(2 * np.array(path) - 1)])
        if S.max() < barrier:
            ups = sum(path)
            total += q**ups * (1 - q) ** (n - ups) * max(S[-1] - K, 0)
    return float(np.exp(-r * T) * total)

got = knock_out_call(100, 100, 125, 0.05, 0.20, 1.0, 3)
expect(got is not None, "knock_out_call gives nothing back. Does it end with a return line?")
expect(np.ndim(got) == 0, "Give back one number, the value at the first node.")
expect(abs(got - 11.0439) > 1e-3, "This is the price of the ordinary call. Set the value to 0 at every node where the share is at the barrier or above.")
only_end = 4.7120483
expect(abs(got - only_end) > 1e-4, "You look at the barrier on the last day only. The path up, up, down passes 125.98 on the way and has to die there.")
want = by_paths(100, 100, 125, 0.05, 0.20, 1.0, 3)
expect(abs(got - want * np.exp(0.05)) > 1e-6, "The averages are right but not discounted. Multiply by exp(-r dt) in every step.")
expect(abs(got - want) < 1e-6, f"Walking all 8 paths by hand gives {want:.4f}. Yours is {got:.4f}.")
expect(abs(knock_out_call(100, 100, 1e9, 0.05, 0.20, 1.0, 3) - 11.0439) < 1e-3, "With a barrier that is never reached it must be the ordinary call, 11.0439.")
expect(knock_out_call(130, 100, 125, 0.05, 0.20, 1.0, 3) == 0, "If the share starts above the barrier, the call is dead today. Test the first node too.")
expect(knock_out_call(125, 100, 125, 0.05, 0.20, 1.0, 3) == 0, "At the barrier exactly, the call is dead too. A node is alive only if S < barrier.")
for args in ((100, 95, 130, 0.03, 0.25, 0.5, 6), (80, 90, 120, 0.0, 0.4, 2.0, 7)):
    want = by_paths(*args)
    got = knock_out_call(*args)
    expect(abs(got - want) < 1e-6, f"With S0, K, barrier, r, sigma, T, n = {args}, walking all paths gives {want:.4f} and yours {got:.4f}. Do you use T / n for the length of a step?")`,
  solution: String.raw`import numpy as np

def knock_out_call(S0, K, barrier, r, sigma, T, n):
    """Price a call that becomes worthless for ever as soon as the share
    stands at the barrier or above it, at any date of an n-step tree."""
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)

    def alive(k):                                  # share prices at time k
        S = S0 * u ** (2.0 * np.arange(k + 1) - k)
        return S, S < barrier

    S, ok = alive(n)
    V = np.maximum(S - K, 0) * ok
    for k in range(n - 1, -1, -1):
        S, ok = alive(k)
        V = np.exp(-r * dt) * (q * V[1:] + (1 - q) * V[:-1]) * ok
    return float(V[0])


print(knock_out_call(100, 100, 125, 0.05, 0.20, 1.0, 3))     # less than 11.04`,
};

export const cells = { tree, check, sensitivity, fit, knockOut };
