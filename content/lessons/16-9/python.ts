import type { Cell } from "@/lib/python/types";

const cap: Cell = {
  id: "16.9/cap",
  title: "A lid for every year",
  prints: ["cap", "floor"],
  code: String.raw`import numpy as np

z = np.linspace(-9, 9, 20_001)                     # surprises
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def average(payoff, ends, D):
    """Average payoff in today's money, as in lesson 11.6. D is the unit."""
    return D * np.trapezoid(payoff(ends) * bell, z)

def in_points(F, move, T):
    return F + move * np.sqrt(T) * z

def above(K):
    return lambda rate: np.maximum(rate - K, 0)

def below(K):
    return lambda rate: np.maximum(K - rate, 0)

# Made-up market: five yearly rates, for years 3 to 7
tau, loan = 1.0, 10_000_000
forward = np.array([0.030, 0.033, 0.036, 0.038, 0.040])
fixed = np.array([2, 3, 4, 5, 6])                  # the rate becomes known
bonds = 0.94 / np.cumprod(1 + tau * forward)       # it is paid one year later
move, K = 0.009, 0.035                             # 0.9 points a year, lid 3.5%

print("year  forward   known after   lid (caplet)   ground (floorlet)"
      "   difference   swap")
lids, grounds = [], []
for F, T, D in zip(forward, fixed, bonds):
    ends = in_points(F, move, T)
    lids.append(loan * tau * average(above(K), ends, D))
    grounds.append(loan * tau * average(below(K), ends, D))
    swap = loan * tau * D * (F - K)
    print(f"{T + 1:3d}{F:9.1%}{T:10d} years{lids[-1]:14,.0f}{grounds[-1]:18,.0f}"
          f"{lids[-1] - grounds[-1]:15,.0f}{swap:9,.0f}")
print(f"cap   {sum(lids):10,.0f}")
print(f"floor {sum(grounds):10,.0f}")`,
};

const swaption: Cell = {
  id: "16.9/swaption",
  title: "One decision for all five years",
  prints: ["swap rate", "payer less receiver"],
  code: String.raw`apart = np.abs(np.subtract.outer(np.arange(5), np.arange(5)))
corr = np.exp(-0.1 * apart)                        # correlation of the rates

annuity = tau * bonds.sum()
weights = tau * bonds / annuity
S = weights @ forward                              # the forward swap rate
swap_move = move * np.sqrt(weights @ corr @ weights)

ends = in_points(S, swap_move, 2)                  # decided after two years
payer = loan * average(above(K), ends, annuity)
receiver = loan * average(below(K), ends, annuity)
print(f"swap rate {S:.3%}, annuity {annuity:.4f}, "
      f"moves by {1e4 * swap_move:.1f} basis points a year")
print(f"right to pay 3.5%      {payer:10,.0f}")
print(f"right to receive 3.5%  {receiver:10,.0f}")
print(f"payer less receiver    {payer - receiver:10,.0f}")
print(f"the swap itself        {loan * annuity * (S - K):10,.0f}")`,
};

const check: Cell = {
  id: "16.9/check",
  title: "The same prices from 40,000 joint futures",
  prints: ["All passed: True"],
  code: String.raw`def futures(n, seed, years=2, steps=24):
    """The five rates after two years, counted in the last bond (lesson 16.8,
    with moves in points)."""
    rng = np.random.default_rng(seed)
    dt, root = years / steps, np.linalg.cholesky(corr)
    later = np.triu(np.ones((5, 5)), 1)            # rates that end later
    F = np.tile(forward, (n, 1))
    for _ in range(steps):
        pull = move * tau / (1 + tau * F)
        F = F - move * (pull @ (later * corr).T) * dt
        F = F + move * np.sqrt(dt) * rng.standard_normal((n, 5)) @ root.T
    return F

n = 40_000
F = futures(n, seed=169)
grow = np.cumprod(np.c_[np.ones(n), 1 + tau * F], axis=1)
in_last = grow[:, [-1]] / grow[:, 1:]              # bonds, counted in the last
A = tau * in_last.sum(axis=1)                      # the annuity, in the same unit
rate = (grow[:, -1] - 1) / A                       # the swap rate

def show(name, values, known, scale=1.0):
    mean, se = scale * values.mean(), scale * values.std() / np.sqrt(n)
    print(f"{name:38s}{mean:12,.4f} ± {se:8,.4f}{known:12,.4f}")
    return abs(mean - known) < 4 * se

unit = bonds[-1]                                   # price of the last bond today
print(f"{'':38s}{'simulated':>12s}{'':11s}{'expected':>12s}")
show("swap rate in %, counted in last bond", 100 * rate, 100 * S)
ok = [show("the same, counted in the annuity", 100 * rate * A, 100 * S,
           unit / annuity),
      show("right to pay 3.5%, in thousands",
           loan / 1e3 * A * np.maximum(rate - K, 0), payer / 1e3, unit),
      show("right to receive 3.5%, in thousands",
           loan / 1e3 * A * np.maximum(K - rate, 0), receiver / 1e3, unit)]
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "16.9/sensitivity",
  title: "Percent, percent with a shift, or points",
  prints: ["floor at 0%"],
  code: String.raw`def in_percent(F, sigma, T):
    return F * np.exp(-sigma**2 * T / 2 + sigma * np.sqrt(T) * z)

def shifted(F, sigma, T, shift):
    """The rate plus a shift moves in percent."""
    return in_percent(F + shift, sigma, T) - shift

# A floor at 0% on 100 million, for one year of interest, known in two years.
# In every model the rate moves by about 0.8 points a year near today's level.
size, T, D = 100_000_000, 2.0, 0.95
print("floor at 0%, one year, on 100 million")
print("forward     percent   percent, shift 3%     points")
for F in (0.03, 0.02, 0.01, 0.005, 0.002, -0.005):
    models = [in_percent(F, 0.008 / F, T) if F > 0 else None,
              shifted(F, 0.008 / (F + 0.03), T, 0.03), in_points(F, 0.008, T)]
    line = ["no price" if m is None else f"{size * average(below(0), m, D):,.0f}"
            for m in models]
    print(f"{F:7.1%}{line[0]:>12s}{line[1]:>20s}{line[2]:>11s}")

F = 0.02
print("\noptions on a forward rate of 2.0%, same size, prices in thousands")
print("strike      percent   percent, shift 3%     points")
for K_ in (0.005, 0.01, 0.02, 0.03, 0.04):
    side = above(K_) if K_ >= F else below(K_)
    models = [in_percent(F, 0.008 / F, T),
              shifted(F, 0.008 / (F + 0.03), T, 0.03), in_points(F, 0.008, T)]
    row = [size / 1e3 * average(side, m, D) for m in models]
    print(f"{K_:6.1%}{row[0]:13.0f}{row[1]:20.0f}{row[2]:11.0f}")`,
};

const fit: Cell = {
  id: "16.9/fit",
  title: "Do moves shrink with the rate?",
  prints: ["SYNTHETIC", "exponent"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC weekly swap rates over 15 years. In one world a move is 0.8 points
# a year at every level. In the other it is 27% of the rate. We ask the data
# for the exponent g in: move = c * rate^g.
rng = np.random.default_rng(seed=1690)
weeks = np.arange(781)
falling = 0.05 * np.exp(-weeks / 480)              # from 5% to about 1%
steady = 0.03 + 0 * weeks                          # near 3% all the time

def history(size, trend):
    rate, path = trend[0], [trend[0]]
    for goal in trend[1:]:
        shock = size(rate) / np.sqrt(52) * rng.standard_normal()
        rate = max(rate + 0.05 * (goal - rate) + shock, 0.002)
        path.append(rate)
    return np.array(path)

def exponent(path, buckets=10):
    """Sort the weeks by the level of the rate and compare the moves."""
    level, change = path[:-1], np.diff(path)
    groups = np.array_split(np.argsort(level), buckets)
    x = np.array([np.log(level[g].mean()) for g in groups])
    y = np.array([np.log(change[g].std() * np.sqrt(52)) for g in groups])
    slope, start = np.polyfit(x, y, 1)
    rest = y - slope * x - start
    error = np.sqrt(rest @ rest / (buckets - 2) / ((x - x.mean())**2).sum())
    return slope, error, np.exp(x), np.exp(y)

print("SYNTHETIC: exponent 0 means points, 1 means percent")
print("true moves      rates fell from 5% to 1%      rates stayed near 3%")
fig, ax = plt.subplots()
for name, size, color in (("in points", lambda r: 0.008, "C0"),
                          ("in percent", lambda r: 0.27 * r, "C1")):
    g, error, x, y = exponent(history(size, falling))
    h, wide, _, _ = exponent(history(size, steady))
    print(f"{name:12s}{g:15.2f} ± {error:.2f}{h:21.2f} ± {wide:.2f}")
    ax.plot(100 * x, 100 * y, "o", color=color, label="moves " + name)
ax.set_xlabel("Level of the rate, % (synthetic)")
ax.set_ylabel("Size of the moves, points a year")
ax.set_xlim(0)
ax.set_ylim(0)
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "16.9/exercise",
  title: "Your turn: cap_price",
  code: String.raw`import numpy as np

z = np.linspace(-9, 9, 20_001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def cap_price(K, forward, bonds, dates, move):
    """Cap with strike K, for interest on 1. Moves are in points.
    Period i runs from dates[i] to dates[i + 1]. Its rate has the
    forward value forward[i] and is known at the START of the
    period. bonds[i] pays 1 at the END of it.
    Add up averages over z, with the weights bell."""
    raise NotImplementedError


print(round(1e4 * cap_price(0.03, [0.03, 0.03], [0.95, 0.92],
                            [1.0, 2.0, 3.0], 0.01), 2), "basis points")`,
  check: String.raw`import numpy as np
f, b, d, m, k = [0.02, 0.028, 0.031], [0.97, 0.95, 0.92], [0.5, 1.0, 1.5, 2.5], 0.011, 0.025
def one(F, T, D, length):
    return D * length * np.trapezoid(np.maximum(F + m * np.sqrt(T) * z - k, 0) * bell, z)
want = sum(one(f[i], d[i], b[i], d[i + 1] - d[i]) for i in range(3))
out = cap_price(k, f, b, d, m)
expect(out is not None, "cap_price gives nothing back. Does it end with a return line?")
out = float(np.squeeze(out))
expect(not close(out, sum(one(f[i], d[i + 1], b[i], d[i + 1] - d[i]) for i in range(3)), 1e-9), "The rate is known at the start of its period. Use dates[i] for the time in which it can move.")
expect(not close(out, sum(one(f[i], d[i], b[i], 1.0) for i in range(3)), 1e-9), "The periods here are not one year long. Multiply by dates[i + 1] - dates[i].")
expect(not close(out, sum(one(f[i], d[i], 1.0, d[i + 1] - d[i]) for i in range(3)), 1e-9), "Each payment needs its bond. The averages are not in today's money yet.")
expect(not close(out, sum(b[i] * (d[i + 1] - d[i]) * max(f[i] - k, 0) for i in range(3)), 1e-9), "This is the cap in a world where all rates stay where they are. Average over z.")
expect(close(out, want, 2e-7), f"For the test case the cap costs {1e4 * want:.3f} basis points. Yours costs {1e4 * out:.3f}.")
now = float(cap_price(0.015, [0.02], [0.98], [0.0, 1.0], 0.01))
expect(close(now, 0.98 * 0.005, 1e-6), "A period that begins today has a rate that is already known. The lid is then worth its payment, 0.0049 in the test.")`,
  solution: String.raw`import numpy as np

z = np.linspace(-9, 9, 20_001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def cap_price(K, forward, bonds, dates, move):
    """Cap with strike K, for interest on 1. Moves are in points.
    Period i runs from dates[i] to dates[i + 1]. Its rate has the
    forward value forward[i] and is known at the START of the
    period. bonds[i] pays 1 at the END of it.
    Add up averages over z, with the weights bell."""
    total = 0.0
    for i, (F, D) in enumerate(zip(forward, bonds)):
        length = dates[i + 1] - dates[i]
        rate = F + move * np.sqrt(dates[i]) * z
        gain = length * np.maximum(rate - K, 0)
        total += D * np.trapezoid(gain * bell, z)
    return total


print(round(1e4 * cap_price(0.03, [0.03, 0.03], [0.95, 0.92],
                            [1.0, 2.0, 3.0], 0.01), 2), "basis points")`,
};

export const cells = { cap, swaption, check, sensitivity, fit, exercise };
