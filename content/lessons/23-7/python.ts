import type { Cell } from "@/lib/python/types";

const zigzag: Cell = {
  id: "23.7/zigzag",
  title: "Many functions with slope one",
  prints: ["one tooth", "With a little noise"],
  code: String.raw`import numpy as np

# Find V on [-1, 1] with |V'| = 1 and V = 0 at both ends.
n = 201
x = np.linspace(-1, 1, n)
h = x[1] - x[0]
true = 1 - np.abs(x)                         # distance to the nearer end

def teeth(k):
    """Goes up and down with slope one, k times."""
    u = (x + 1) * k / 2
    return np.abs(u - np.round(u)) * 2 / k

def rule(V):
    """Best of: walk one step left, walk one step right."""
    new = np.zeros(n)
    new[1:-1] = np.minimum(V[:-2], V[2:]) + h
    return new

g = np.random.default_rng(seed=237)
starts = {"one tooth": teeth(1), "two teeth": teeth(2), "five teeth": teeth(5),
          "upside down": -teeth(1), "all zero": np.zeros(n),
          "random": np.r_[0, g.uniform(0, 5, n - 2), 0]}
print("              slope 1 on    rule fails at    error after using the")
print("Function      each piece    so many points   rule 200 times")
for name, V in starts.items():
    slopes = np.allclose(np.abs(np.diff(V)), h)
    fails = np.sum(np.abs(rule(V) - V) > 1e-9)
    for _ in range(200):
        V = rule(V)
    print(f"{name:12s}  {'yes' if slopes else 'no':10s} {fails:10d} "
          f"{np.abs(V - true).max():19.3f}")

print("\nWith a little noise: -e V'' + |V'| = 1")
for e in (0.5, 0.1, 0.02, 0.004):
    V = 1 - np.abs(x) - e * (np.exp(-np.abs(x) / e) - np.exp(-1 / e))
    print(f"noise {e:5.3f}: value in the middle {V[n // 2]:.3f}, "
          f"largest distance from 1 - |x|: {np.abs(V - true).max():.3f}")`,
};

const worst: Cell = {
  id: "23.7/worst",
  title: "The price that covers every volatility",
  prints: ["Butterfly", "Call"],
  code: String.raw`import numpy as np

S0, T = 100.0, 0.5                           # price now, years; the rate is 0
low, high = 0.15, 0.25                       # all we know about the volatility

def call(S, K):
    return np.maximum(S - K, 0)

contracts = {
    "Butterfly 90, 100, 110":
        lambda S: call(S, 90) - 2 * call(S, 100) + call(S, 110),
    "Spread 95, 105": lambda S: call(S, 95) - call(S, 105),
    "Call 100": lambda S: call(S, 100)}

def bend(V, dx):
    """Second derivative in the price, times price squared, on a log grid."""
    out = np.zeros_like(V)
    out[1:-1] = ((V[2:] - 2 * V[1:-1] + V[:-2]) / dx**2
                 - (V[2:] - V[:-2]) / (2 * dx))
    return out

def solve(payoff, low, high, nx=241, days=126, stretch=1.0):
    """Seller's price by share price and day; low = high: one volatility."""
    y = np.linspace(-0.9, 0.9, nx)
    dx = y[1] - y[0]
    sub = int(np.ceil(T / days / (0.95 * stretch * dx**2 / high**2)))
    dt = T / days / sub
    V = payoff(S0 * np.exp(y))
    table = [V]
    for _ in range(days):
        for _ in range(sub):
            c = bend(V, dx)
            vol = np.where(c > 0, high, low)         # the worst one at each point
            V = V + dt * vol**2 / 2 * c
        table.append(V)
    return S0 * np.exp(y), np.array(table[::-1])        # row 0 is today

def price(payoff, low, high, **kw):
    S, table = solve(payoff, low, high, **kw)
    return table[0][S.size // 2]

print("                          volatility known      between 15% and 25%")
print("                          15%    20%    25%      seller    buyer")
for name, X in contracts.items():
    known = [price(X, v, v) for v in (0.15, 0.20, 0.25)]
    sell = price(X, low, high)
    buy = -price(lambda S: -X(S), low, high)
    print(f"{name:24s}" + "".join(f"{v:6.2f} " for v in known)
          + f"{sell:10.2f} {buy:8.2f}")`,
};

const check: Cell = {
  id: "23.7/check",
  title: "Three tests",
  prints: ["Finer grids", "Monotone", "All passed: True"],
  code: String.raw`fly = contracts["Butterfly 90, 100, 110"]

# Test 1: finer grids agree
values = [price(fly, low, high, nx=k) for k in (61, 121, 241)]
print("Finer grids:", np.round(values, 3))

# Test 2: raise the value at one point. No value may fall one step later.
def step(V, ratio):
    dx = 0.0075
    c = bend(V, dx)
    return V + ratio * (dx / high)**2 * np.where(c > 0, high, low)**2 / 2 * c

g = np.random.default_rng(seed=2)
def falls(ratio):
    """Largest fall of any value after one value was raised."""
    most = 0.0
    for _ in range(300):
        V = g.uniform(0, 10, 41)
        W = V.copy()
        W[g.integers(5, 36)] += 1
        most = max(most, (step(V, ratio) - step(W, ratio))[1:-1].max())
    return most
good, bad = falls(0.95), falls(1.5)
print(f"Monotone up to the limit: largest fall {good:.0e}; "
      f"with steps 1.5 times the limit {bad:.2f}")

# Test 3: a call is convex, so the highest volatility is always the worst
X = contracts["Call 100"]
c1, c2 = price(X, low, high), price(X, high, high)
print(f"Call: worst case {c1:.3f}, 25% throughout {c2:.3f}")
print("All passed:", bool(abs(values[-1] - values[-2]) < 0.02 and good < 1e-12
                          and bad > 0.1 and abs(c1 - c2) < 0.005))`,
};

const sensitivity: Cell = {
  id: "23.7/sensitivity",
  title: "How much does not knowing cost?",
  prints: ["Volatility", "Butterfly, time steps"],
  code: String.raw`import matplotlib.pyplot as plt

widths = np.array([0.0, 0.01, 0.03, 0.05, 0.07])
print("Seller's price over the price at 20%")
print("Volatility         " + "".join(f"{k.split()[0]:>11s}" for k in contracts))
rows = []
for w in widths:
    rows.append([price(X, 0.2 - w, 0.2 + w, nx=121) / price(X, 0.2, 0.2, nx=121)
                 for X in contracts.values()])
    print(f"{0.2 - w:4.0%} to {0.2 + w:4.0%}      "
          + "".join(f"{v:11.2f}" for v in rows[-1]))

right, wrong = price(fly, low, high), price(fly, low, high, stretch=1.6)
print("\nButterfly, time steps 1.6 times as long: "
      f"{wrong:.2f} instead of {right:.2f}")

fig, ax = plt.subplots()
for name, line, c in zip(contracts, np.array(rows).T, ("C1", "C4", "C0")):
    ax.plot(100 * widths, line, "o-", color=c, label=name)
ax.set_xlabel("Volatility: 20% plus or minus, %")
ax.set_ylabel("Seller's price / price at 20%")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.7/fit",
  title: "Hedge without knowing the volatility",
  prints: ["SYNTHETIC", "Wandering", "Against"],
  code: String.raw`# SYNTHETIC: 2,000 half years of daily prices. The volatility stays between 15%
# and 25%. In world 1 it wanders by chance. In world 2 it is always the worst one
# for the seller. We sold the butterfly and hedge once a day.
def shares(table, S, row, now):
    """Shares to hold: slope of the value on that day, at each price."""
    return np.interp(np.log(now), np.log(S), np.gradient(table[row], S))

plans = {}
for name, (a, b) in {"15%": (low, low), "20%": (0.2, 0.2),
                     "worst case": (low, high)}.items():
    S, table = solve(fly, a, b)
    plans[name] = (table[0][S.size // 2], table)
curve = np.array([bend(v, np.log(S[1] / S[0])) for v in plans["worst case"][1]])

n_, days = 2_000, 126
dt = T / days
print("SYNTHETIC              charged   result: average    worst 1%   loses")
for world in ("Wandering volatility", "Against the seller"):
    g = np.random.default_rng(seed=2370)
    now, level = np.full(n_, S0), g.uniform(-1, 1, n_)
    held = {k: 0.0 for k in plans}
    won = {k: np.zeros(n_) for k in plans}
    for d in range(days):
        if world[0] == "W":
            level = np.clip(level + 0.15 * g.standard_normal(n_), -1, 1)
            vol = 0.2 + 0.05 * level
        else:
            c = np.interp(np.log(now), np.log(S), curve[d])
            vol = np.where(c > 0, high, low)
        z = g.standard_normal(n_)
        new = now * np.exp(vol * np.sqrt(dt) * z - vol**2 * dt / 2)
        for k, (_, table) in plans.items():
            won[k] += shares(table, S, d, now) * (new - now)
        now = new
    for k, (charged, _) in plans.items():
        end = charged + won[k] - fly(now)
        print(f"{world:21s} {k:>10s} {charged:.2f} {end.mean():12.2f} "
              f"{np.quantile(end, 0.01):11.2f} {np.mean(end < 0):8.0%}")`,
};

const exercise: Cell = {
  id: "23.7/exercise",
  title: "Your turn: one step with the worst volatility",
  code: String.raw`import numpy as np

def worst_step(V, dt, dx, low, high):
    """One step back in time on a grid in the price itself.
    The spread of the price is between low and high per root year.
    c = (V[i+1] - 2 V[i] + V[i-1]) / dx^2. The new value is
    V + dt * s^2 / 2 * c, with the s that makes it largest.
    The two values at the ends stay as they are."""
    raise NotImplementedError


V = np.array([0.0, 0.0, 1.0, 0.0, 0.0])
print(worst_step(V, 0.5, 1.0, 0.5, 1.0))`,
  check: String.raw`import numpy as np
V = np.array([0.0, 0.0, 1.0, 0.0, 0.0])
W = worst_step(V, 0.5, 1.0, 0.5, 1.0)
expect(W is not None, "worst_step gives nothing back. Does it end with a return line?")
W = np.asarray(W, float)
expect(W.shape == (5,), f"Give back one value for each point. Your shape is {W.shape}.")
expect(close(W[1], 0.25, 1e-9), f"Next to the peak the curve bends upwards, so the high spread is the worst: 0.5 * 1 / 2 * 1 = 0.25. You have {W[1]:.3f}.")
expect(not close(W[2], 0.5, 1e-9), "At the peak the curve bends downwards. There a high spread lowers the value, so the worst case is the low one.")
expect(close(W[2], 0.875, 1e-9), f"At the peak the new value should be 1 - 0.5 * 0.25 / 2 * 2 = 0.875. Yours is {W[2]:.3f}.")
expect(W[0] == 0 and W[4] == 0, "The values at the two ends must not change.")
expect(V[2] == 1.0, "Do not change the array that was given to you. Work on a copy.")
g = np.random.default_rng(5)
V = g.uniform(0, 1, 30)
c = (V[2:] - 2 * V[1:-1] + V[:-2]) / 0.04
want = V[1:-1] + 0.01 / 2 * np.maximum(0.04 * c, 0.09 * c)
expect(close(np.abs(worst_step(V, 0.01, 0.2, 0.2, 0.3)[1:-1] - want).max(), 0, 1e-9), "With other steps the values are not right. Is dx squared in the right place?")`,
  solution: String.raw`import numpy as np

def worst_step(V, dt, dx, low, high):
    """One step back in time on a grid in the price itself.
    The spread of the price is between low and high per root year.
    c = (V[i+1] - 2 V[i] + V[i-1]) / dx^2. The new value is
    V + dt * s^2 / 2 * c, with the s that makes it largest.
    The two values at the ends stay as they are."""
    c = np.zeros(len(V))
    c[1:-1] = (V[2:] - 2 * V[1:-1] + V[:-2]) / dx**2
    s = np.where(c > 0, high, low)
    return V + dt * s**2 / 2 * c


V = np.array([0.0, 0.0, 1.0, 0.0, 0.0])
print(worst_step(V, 0.5, 1.0, 0.5, 1.0))`,
};

export const cells = { zigzag, worst, check, sensitivity, fit, exercise };
