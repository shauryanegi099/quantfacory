import type { Cell } from "@/lib/python/types";

const scheme: Cell = {
  id: "15.6/scheme",
  title: "The pricing equation on a grid of log prices",
  prints: ["241 nodes", "5.571", "smallest weight"],
  code: String.raw`import numpy as np

K, r = 100.0, 0.05


def flat(S):
    """The same volatility at every price."""
    return 0.20


def explicit(payoff, vol=flat, dx=0.02, part=0.8, T=1.0, reach=2.4,
             shift=0.0, show=False):
    """Values today at the prices S, by small steps back from expiry.
    vol(S): volatility at each price.
    part: time step, as a part of the longest one without a negative weight.
    reach: distance from the strike to each edge, in log price.
    shift: 0 puts a node on the strike, 0.5 puts the strike halfway."""
    n = int(round(reach / dx))
    S = K * np.exp((np.arange(-n, n + 1) + shift) * dx)
    s2 = vol(S) ** 2 * np.ones(len(S))
    longest = 1 / (s2.max() / dx**2 + r)
    steps = int(np.ceil(T / (part * longest) - 1e-9))
    dt = T / steps

    spread = dt * s2 / (2 * dx**2)              # lambda at each node
    drift = dt * (r - s2 / 2) / (2 * dx)
    down, up = spread - drift, spread + drift
    stay = 1 - 2 * spread - r * dt

    V = payoff(S)
    for k in range(1, steps + 1):
        inner = down[1:-1] * V[:-2] + stay[1:-1] * V[1:-1] + up[1:-1] * V[2:]
        grown = np.exp(r * k * dt)              # the edges: no more luck
        low, high = payoff(S[[0, -1]] * grown) / grown
        V = np.concatenate([[low], inner, [high]])
    if show:
        print(f"{len(S)} nodes, {steps} time steps, lambda {spread.max():.3f}")
        smallest = min(down.min(), stay.min(), up.min())
        print(f"smallest weight {smallest:.3f}, sum of the three "
              f"{(down + stay + up)[0]:.6f}")
    return S, V


def at(S0, S, V):
    """Read off between the nodes, on a cubic through the four nearest."""
    i = np.clip(np.searchsorted(S, S0) - 2, 0, len(S) - 4)
    x = np.log(S[i:i + 4] / S0)
    return np.polyfit(x, V[i:i + 4], 3)[-1]


def put(S):
    return np.maximum(K - S, 0)


S, V = explicit(put, show=True)
print(f"put at 100: {at(100, S, V):.4f}, reference 5.5735")
for S0 in (80, 90, 110, 120):
    print(f"put at {S0}: {at(S0, S, V):.4f}")`,
};

const check: Cell = {
  id: "15.6/check",
  title: "Errors, and how fast they fall",
  prints: ["All passed: True"],
  code: String.raw`def call(S):
    return np.maximum(S - K, 0)


good = True
print("claim                    grid       exact       error")
for name, claim, exact in (
        ("100 for certain", lambda S: 0 * S + 100, 100 * np.exp(-r)),
        ("the share itself", lambda S: S, 100.0),
        ("call", call, 10.4506), ("put", put, 5.5735)):
    got = at(100, *explicit(claim))
    print(f"{name:20}{got:11.4f}{exact:11.4f}{got - exact:+12.5f}")
    good &= abs(got - exact) < 0.004

print("\ndistance   time steps   error of the put   before / now")
last = None
for dx in (0.08, 0.04, 0.02, 0.01):
    S, V = explicit(put, dx=dx)
    steps = int(np.ceil((0.04 / dx**2 + r) / 0.8 - 1e-9))
    error = at(100, S, V) - 5.573526
    ratio = f"{last / error:.1f}" if last else ""
    print(f"{dx:8.2f}{steps:13}{error:+19.5f}{ratio:>15}")
    if dx < 0.03:
        good &= 3 < last / error < 5
    last = error
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "15.6/sensitivity",
  title: "The time step, the strike and the edges",
  prints: ["largest number on the grid", "strike halfway"],
  code: String.raw`import matplotlib.pyplot as plt

exact = 5.573526
print("time step, as a part     price     largest number on the grid")
print("of the longest one")
for part in (0.5, 0.8, 1.0, 1.01, 1.03, 1.10, 1.20):
    S, V = explicit(put, part=part)
    print(f"{part:14.2f}{at(100, S, V):18.4g}{np.abs(V).max():20.4g}")

print("\ndistance   strike on a node   a quarter off   strike halfway")
for dx in (0.04, 0.02, 0.01):
    row = [at(100, *explicit(put, dx=dx, shift=f)) - exact
           for f in (0, 0.25, 0.5)]
    print(f"{dx:8.2f}{row[0]:+19.5f}{row[1]:+16.5f}{row[2]:+17.5f}")

print("\nedge, in spreads of one year   error")
for spreads in (1, 2, 3, 4):
    error = at(100, *explicit(put, reach=0.2 * spreads)) - exact
    print(f"{spreads:16}{error:+24.5f}")

where = np.linspace(0, 2, 41)
fig, ax = plt.subplots()
for dx, color in ((0.04, "C1"), (0.02, "C0")):
    ax.plot(where, [at(100, *explicit(put, dx=dx, shift=f)) - exact
                    for f in where], color=color, label=f"distance {dx}")
ax.axhline(0, color="C2", ls="--")
ax.set_xlabel("Shift of the grid, in nodes (0, 1, 2: node on the strike)")
ax.set_ylabel("Error of the put")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "15.6/fit",
  title: "A volatility that depends on the price",
  prints: ["SYNTHETIC", "volatility at 100", "slope"],
  code: String.raw`import matplotlib.pyplot as plt


def bent(level, slope):
    """Volatility against the log price, a straight line within limits."""
    return lambda S: np.clip(level + slope * np.log(S / 100), 0.08, 0.50)


# SYNTHETIC: four years of a share whose volatility is higher at low prices
rng = np.random.default_rng(seed=156)
true = bent(0.20, -0.25)
price = [100.0]
for z in rng.standard_normal(1008):
    s = true(price[-1])
    price.append(price[-1] * np.exp((0.05 - s**2 / 2) / 252
                                    + s / np.sqrt(252) * z))
price = np.array(price)
move, x = np.diff(np.log(price)), np.log(price[:-1] / 100)
print("SYNTHETIC share, 1,008 days, prices from"
      f" {price.min():.0f} to {price.max():.0f}")

one = move.std(ddof=1) * np.sqrt(252)
# the average size of a normal move is 0.798 standard deviations
size = np.abs(move) / 0.7979 * np.sqrt(252)
(slope, middle), cov = np.polyfit(x - x.mean(), size, 1, cov=True)
e_slope, e_middle = 1.96 * np.sqrt(np.diag(cov))


def fitted(up_middle=0.0, up_slope=0.0):
    b = slope + up_slope
    return bent(middle + up_middle - b * x.mean(), b)


print(f"one volatility     {one:.3f} +- {1.96 * one / np.sqrt(2016):.3f}")
print(f"volatility at 100  {middle - slope * x.mean():.3f}")
print(f"slope              {slope:.3f} +- {e_slope:.3f}")

print("\nput 100, share at   one volatility   fitted line      range   truth")
for S0 in (85, 100, 115):
    a, b, c = (at(S0, *explicit(put, vol=v)) for v in
               (lambda S: one, fitted(), true))
    wide = np.hypot(at(S0, *explicit(put, vol=fitted(e_middle))) - b,
                    at(S0, *explicit(put, vol=fitted(0, e_slope))) - b)
    print(f"{S0:19}{a:17.2f}{b:14.2f}{'+-':>6}{wide:5.2f}{c:8.2f}")

fig, ax = plt.subplots()
S, A = explicit(put, vol=lambda S: one)
S, B = explicit(put, vol=fitted())
S, C = explicit(put, vol=true)
on = (S > 65) & (S < 150)
ax.plot(S[on], (A - C)[on], color="C1", label="one volatility")
ax.plot(S[on], (B - C)[on], color="C0", label="fitted line")
ax.axhline(0, color="C2", ls="--")
ax.set_xlabel("Share price today")
ax.set_ylabel("Price of the put, less the true one")
ax.legend()
plt.show()`,
};

const first: Cell = {
  id: "15.6/first",
  title: "Your turn: steps_needed",
  code: String.raw`import numpy as np


def steps_needed(vols, dx, T, r):
    """An explicit grid in log price, with distance dx between the nodes.
    vols: the volatility at each node. T: time to expiry. r: interest rate.
    Give back the smallest number of time steps for which no weight at any
    node is negative, or None if no number of time steps can do it."""
    raise NotImplementedError


print(steps_needed(np.array([0.2, 0.2, 0.2]), 0.02, 1.0, 0.05))
print(steps_needed(np.array([0.2, 0.3, 0.4]), 0.02, 1.0, 0.05))
print(steps_needed(np.array([0.02, 0.02]), 0.02, 1.0, 0.05))`,
  check: String.raw`import numpy as np
f = steps_needed
a = f(np.array([0.2, 0.2, 0.2]), 0.02, 1.0, 0.05)
expect(a is not None, "For a volatility of 20% and dx = 0.02 there is such a number. Compare dx with sigma^2 / |r - sigma^2/2|, which is 1.33 here.")
expect(np.size(a) == 1, "Give back one number for the whole grid.")
expect(float(a) == int(a), "The number of steps must be whole.")
expect(int(a) != 100, "With 100 steps the middle weight is a little below zero, because of the interest. Is r in your condition? And did you round up?")
expect(int(a) != 50, "Look at the middle weight again: 1 - sigma^2 dt / dx^2 - r dt.")
expect(int(a) == 101, f"For a volatility of 20%, dx = 0.02, one year and r = 5% it is 101. Yours: {a}.")
b = f(np.array([0.2, 0.3, 0.4]), 0.02, 1.0, 0.05)
expect(b is not None and int(b) == 401, f"With volatilities of 20%, 30% and 40% it is 401. The node with the highest one sets the limit. Yours: {b}.")
expect(int(f(np.array([0.2, 0.2]), 0.02, 0.5, 0.05)) == 51, "Wrong for half a year. Is T in your answer?")
expect(int(f(np.array([0.2]), 0.02, 1.0, 0.0)) in (100, 101), "Without interest it is 100, since a weight of zero is allowed.")
c = f(np.array([0.02, 0.02]), 0.02, 1.0, 0.05)
expect(c is None, "With a volatility of 2% the weight of one neighbour is negative for every time step. The drift is too strong for this dx. Give back None.")
d = f(np.array([0.5, 0.02]), 0.02, 1.0, 0.05)
expect(d is None, "One node with a volatility of 2% is enough to make a weight negative.")
e = f(np.array([0.5]), 0.5, 1.0, 0.0)
expect(e is not None and int(e) == 1, "The drift is r - sigma^2/2. For sigma = 50%, r = 0 and dx = 0.5 the outer weights are fine, and one step is enough.")
expect(f(np.array([0.5]), 2.5, 1.0, 0.0) is None, "The drift can also be negative. Then the other neighbour gets the negative weight. Use the absolute value.")`,
  solution: String.raw`import numpy as np


def steps_needed(vols, dx, T, r):
    """No negative weight at any node of an explicit grid in log price."""
    s2 = np.asarray(vols) ** 2
    if np.any(np.abs(r - s2 / 2) * dx > s2):
        return None                             # the drift is too strong
    longest = 1 / (s2.max() / dx**2 + r)
    return int(np.ceil(T / longest - 1e-9))


print(steps_needed(np.array([0.2, 0.2, 0.2]), 0.02, 1.0, 0.05))
print(steps_needed(np.array([0.2, 0.3, 0.4]), 0.02, 1.0, 0.05))
print(steps_needed(np.array([0.02, 0.02]), 0.02, 1.0, 0.05))`,
};

export const cells = { scheme, check, sensitivity, fit, first };
