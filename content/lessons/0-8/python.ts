import type { Cell } from "@/lib/python/types";

const grid: Cell = {
  id: "0.8/grid",
  title: "Let the payoff spread for a year",
  prints: ["lambda = 0.250", "Value of the option: 7.9739", "Same thing, as an average: 7.9788"],
  code: String.raw`import numpy as np

sigma = 20.0          # typical size of the price move in one year
K = 100.0             # the option pays what the price is above K
T = 1.0               # years until it pays
D = sigma**2 / 2      # how fast values spread

dx = 2.0              # distance between neighbouring prices on the grid
dt = 0.005            # length of one step in time, in years
lam = D * dt / dx**2  # how far a point follows its neighbours in one step
print(f"lambda = {lam:.3f}")

# Start: the payoff, for prices 0, 2, 4, ..., 200
x = np.arange(0, 200 + dx, dx)
u = np.maximum(x - K, 0)

# One step at a time, every value moves towards its two neighbours.
# u[:-2] are the left neighbours, u[2:] the right ones, u[1:-1] the middle.
for step in range(round(T / dt)):
    bend = u[:-2] - 2 * u[1:-1] + u[2:]
    u[1:-1] = u[1:-1] + lam * bend

value = np.interp(100, x, u)       # read the curve at a price of 100
print(f"Value of the option: {value:.4f}")

# The theorem says: the same number is an average with bell-shaped weights
z = np.linspace(-8, 8, 4001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
paid = np.maximum(100 + sigma * np.sqrt(T) * z - K, 0)
average = np.trapezoid(paid * bell, z)
print(f"Same thing, as an average: {average:.4f}")`,
};

const check: Cell = {
  id: "0.8/check",
  title: "Finer grids, and one step too far",
  prints: ["Exact value 7.978846", "error falls by 4.0", "0.50   7.9589"],
  code: String.raw`def spread(dx=2.0, lam=0.25, sigma=20.0, T=1.0, S=100.0, K=100.0):
    """Value of the option at price S, from the grid."""
    dt = lam * dx**2 / (sigma**2 / 2)
    steps = max(1, round(T / dt))
    lam = sigma**2 / 2 * (T / steps) / dx**2    # so that the steps fit into T
    x = np.arange(K - 100, K + 100 + dx, dx)
    u = np.maximum(x - K, 0)
    for step in range(steps):
        u[1:-1] = u[1:-1] + lam * (u[:-2] - 2 * u[1:-1] + u[2:])
    return np.interp(S, x, u)

# At a price of exactly K the average can be done by hand
exact = 20 / np.sqrt(2 * np.pi)
print(f"Exact value {exact:.6f}")

# Check 1: halve the distance on the grid, and the error should fall by 4
last = None
for dx in [10, 5, 2.5, 1.25]:
    error = spread(dx=dx) - exact
    note = "" if last is None else f"   error falls by {last / error:.2f}"
    print(f"dx = {dx:5}:  error {error:+.6f}{note}")
    last = error

# Check 2: how large may lambda be?
print("lambda   value")
for lam in [0.40, 0.50, 0.55, 0.60]:
    print(f"  {lam:.2f}   {spread(lam=lam):,.4f}")`,
};

const sensitivity: Cell = {
  id: "0.8/sensitivity",
  title: "What decides the value?",
  prints: ["price today", "typical yearly move", "years to run"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {
    "price today": ("S", np.linspace(80, 120, 9)),
    "typical yearly move": ("sigma", np.linspace(5, 35, 9)),
    "years to run": ("T", np.linspace(0.1, 2.0, 9)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, tries)) in zip(axes, ranges.items()):
    values = [spread(**{key: v}) for v in tries]
    ax.plot(tries, values, marker="o", markersize=4)
    ax.axhline(spread(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, tries[0], tries[-1], values[0], values[-1]])
axes[0].set_ylabel("Value of the option")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "value at low", "value at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "0.8/fit",
  title: "Does a price really spread like heat?",
  prints: ["SYNTHETIC", "   1    20.2 ± 0.4", "  60    14.7 ± 2.2", "from 1-day moves: 3.94", "from 60-day moves: 2.85"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, taken as one per trading day.")
else:
    # SYNTHETIC prices, not a real market: 20 years of days. The yearly move
    # is 20, and on purpose the price is pulled back a little towards 100.
    maker = np.random.default_rng(seed=8)
    noise = 20 / np.sqrt(252) * maker.standard_normal(20 * 252)
    prices = np.empty(len(noise) + 1)
    prices[0] = 100
    for day, luck in enumerate(noise):
        pull = 0.02 * (100 - prices[day])
        prices[day + 1] = prices[day] + pull + luck
    print("SYNTHETIC prices: true yearly move 20, with a hidden pull to 100")

# The heat equation says: the variance of a move over h days is h times as
# large as over one day. So every h must give the same yearly move.
spans = [1, 2, 5, 10, 20, 40, 60]
estimate, error = [], []
print("days   yearly move")
for h in spans:
    moves = np.diff(prices[::h])                 # every h-th price, no overlap
    sigma_h = moves.std(ddof=1) * np.sqrt(252 / h)
    estimate.append(sigma_h)
    error.append(1.96 * sigma_h / np.sqrt(2 * len(moves)))
    print(f"{h:4d}   {sigma_h:5.1f} ± {error[-1]:.1f}")

print("Average payout after 60 days")
for h, sigma_h in [(1, estimate[0]), (60, estimate[-1])]:
    payout = spread(dx=1, sigma=sigma_h, T=60 / 252)
    print(f"  from {h}-day moves: {payout:.2f}")

fig, ax = plt.subplots()
ax.errorbar(spans, estimate, yerr=error, color="C1", marker="o", capsize=3,
            label="Measured from the prices")
ax.axhline(estimate[0], color="C2", linestyle="--",
           label="What the heat equation says")
ax.set_ylim(0)
ax.set_xlabel("Length of the move, in days")
ax.set_ylabel("Typical yearly move")
ax.legend(loc="lower left")
plt.show()`,
};

const cool: Cell = {
  id: "0.8/cool",
  title: "Your turn: cool",
  code: String.raw`def cool(start, room, k, minutes, steps):
    """Follow dT/dt = -k (T - room) in equal steps. Return the last T."""
    raise NotImplementedError


print("Exact answer    62.457")
for steps in [1, 10, 1000]:
    print(f"{steps:5d} steps  {cool(90, 20, 0.05, 10, steps):8.3f}")`,
  check: String.raw`import math
one = cool(90, 20, 0.05, 10, 1)
expect(one is not None, "cool gives nothing back. Does it end with a return line?")
expect(not close(one, 86.5, 1e-9), "Your step lasts one minute, whatever the number of steps. The length of a step is minutes / steps.")
expect(not close(one, 125, 1e-9), "The coffee gets hotter. A cup that is warmer than the room must lose heat, so check the sign.")
expect(not close(one, 45, 1e-9), "It cools towards 0 and not towards the room. The speed depends on T - room.")
expect(not close(one, 20 + 70 * math.exp(-0.5), 1e-6), "That is the exact solution. This function should follow the rule in steps, as you must when no formula exists.")
expect(close(one, 55, 1e-9), f"One step of 10 minutes at the starting speed of 3.5 a minute should give 55. Yours gives {float(one):.3f}.")
two = cool(90, 20, 0.05, 10, 2)
expect(not close(two, 55, 1e-9), "Two steps give the same as one. The speed must be worked out again before every step, from the new temperature.")
expect(close(two, 59.375, 1e-9), f"Two steps of 5 minutes should give 72.5 and then 59.375. Yours ends at {float(two):.3f}.")
expect(close(cool(20, 20, 0.3, 60, 7), 20, 1e-9), "Coffee at room temperature should stay there.")
expect(abs(cool(90, 20, 0.05, 10, 20_000) - (20 + 70 * math.exp(-0.5))) < 1e-3, "With very many steps the answer should close in on 62.457.")`,
  solution: String.raw`def cool(start, room, k, minutes, steps):
    """Follow dT/dt = -k (T - room) in equal steps. Return the last T."""
    dt = minutes / steps              # length of one step
    T = start
    for step in range(steps):
        speed = -k * (T - room)       # the rule, at the temperature right now
        T = T + speed * dt
    return T


print("Exact answer    62.457")
for steps in [1, 10, 1000]:
    print(f"{steps:5d} steps  {cool(90, 20, 0.05, 10, steps):8.3f}")`,
};

export const cells = { grid, check, sensitivity, fit, cool };
