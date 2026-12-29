import type { Cell } from "@/lib/python/types";

const curve: Cell = {
  id: "22.2/curve",
  title: "A curve and a hedge from one pull",
  prints: ["62.14", "81.27", "4.1%", "0.131"],
  code: String.raw`import numpy as np

S0 = 60.0                    # price for delivery now
alpha = np.log(80.0)         # usual level of the log price
kappa = 1.2                  # pull back to it, per year
sigma = 0.45                 # luck, per root of a year

def forward(T, S=S0, kappa=kappa):
    """Futures price for delivery in T years."""
    stays = np.exp(-kappa * T)           # what is left of a gap
    variance = sigma**2 / (2 * kappa) * (1 - stays**2)
    return np.exp(stays * np.log(S) + (1 - stays) * alpha + variance / 2)

def volatility(T, kappa=kappa):
    return sigma * np.exp(-kappa * T)

print("Years    Price    Volatility")
for T in (0, 1/12, 0.5, 1, 2, 3):
    print(f"{T:5.2f}   {forward(T):6.2f}      {volatility(T):5.1%}")

def hedge_units(T, near=1/12, kappa=kappa):
    """Near futures that move like one unit delivered at T."""
    return (forward(T, kappa=kappa) / forward(near, kappa=kappa)
            * volatility(T, kappa) / volatility(near, kappa))

print(f"One unit in two years moves like {hedge_units(2):.3f} near futures")`,
};

const check: Cell = {
  id: "22.2/check",
  title: "Two tests of the formula",
  prints: ["Average price after two years", "81.2", "no hedge", "one for one", "from the model"],
  code: String.raw`rng = np.random.default_rng(seed=222)

# Test 1: walk the log price for two years in small steps, average the end
n, steps = 500_000, 100
x = np.full(n, np.log(S0))
dt = 2 / steps
for _ in range(steps):
    middle = x + kappa * (alpha - x) * dt / 2          # half a step first
    x += kappa * (alpha - middle) * dt + sigma * np.sqrt(dt) * (
        1 - kappa * dt / 2) * rng.standard_normal(n)
end = np.exp(x)
print(f"Average price after two years: {end.mean():.2f} "
      f"± {1.96 * end.std() / np.sqrt(n):.2f}   (formula {forward(2):.2f})")

# Test 2: one week of luck. How well does the near future cover the promise?
week = 1 / 52
s = np.exp(np.log(S0) + kappa * (alpha - np.log(S0)) * week
           + sigma * np.sqrt(week) * rng.standard_normal(n))
near = forward(1/12 - week, s) - forward(1/12)
far = forward(2 - week, s) - forward(2)
print("Typical weekly loss or gain for each unit promised:")
for name, units in (("no hedge", 0), ("one for one", 1),
                    ("from the model", hedge_units(2))):
    print(f"  {name:15s} {(units * near - far).std():6.3f}")`,
};

const sensitivity: Cell = {
  id: "22.2/sensitivity",
  title: "The pull decides",
  prints: ["0.0", "3.0"],
  code: String.raw`import matplotlib.pyplot as plt

print("Pull   Half of a gap is gone after   Near futures for one unit in 2 years")
for k in (1e-9, 0.3, 0.6, 1.2, 2.0, 3.0):
    half = f"{12 * np.log(2) / k:5.1f} months" if k > 0.01 else "       never"
    print(f"{k:4.1f}   {half:>27s}   {hedge_units(2, kappa=k):12.3f}")

T = np.linspace(0, 3, 100)
fig, ax = plt.subplots()
for k, color in ((0.3, "C4"), (1.2, "C0"), (3.0, "C1")):
    ax.plot(T, 100 * volatility(T, k), color=color, label=f"Pull {k}")
ax.set_xlabel("Years to delivery")
ax.set_ylabel("Volatility of the future, %")
ax.set_ylim(0, 48)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "22.2/fit",
  title: "Five years of weekly prices",
  prints: ["SYNTHETIC", "Pull from the first two", "24 months", "Out of sample"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC futures, not a real market: weekly log changes of the prices for
# delivery in 1, 12 and 24 months. A second, lasting kind of luck is built in:
# the usual level itself moves by 8% a year. The model knows nothing about it.
maker = np.random.default_rng(seed=9)
months = np.array([1, 12, 24])
weeks = 520
short = 0.45 * np.sqrt(1 / 52) * maker.standard_normal(weeks)
level = 0.08 * np.sqrt(1 / 52) * maker.standard_normal(weeks)
moves = short[:, None] * np.exp(-1.2 * months / 12) + level[:, None]

old, new = moves[:260], moves[260:]          # five years to learn, five to test
vol = old.std(axis=0) * np.sqrt(52)
pull = np.log(vol[0] / vol[1]) / (11 / 12)
start = vol[0] * np.exp(pull / 12)
print("SYNTHETIC futures, 260 weeks")
print(f"Pull from the first two: {pull:.2f}   (built in: 1.20)")
for m, v in zip(months, vol):
    print(f"{m:2d} months: measured {v:5.1%}   model "
          f"{start * np.exp(-pull * m / 12):5.1%}")

# Hedge the 24-month price, in % of its value, with one of the other two
def slope(y, z):
    return (y * z).mean() / (z * z).mean()

print("Out of sample, yearly risk that is left:")
f = np.exp(-pull * 23 / 12)
for name, left in (
    ("no hedge", new[:, 2]),
    ("1 month, one for one", new[:, 2] - new[:, 0]),
    ("1 month, model", new[:, 2] - f * new[:, 0]),
    ("12 months, measured slope",
     new[:, 2] - slope(old[:, 2], old[:, 1]) * new[:, 1])):
    print(f"  {name:26s} {left.std() * np.sqrt(52):5.1%}")

T = np.linspace(0, 2.2, 80)
fig, ax = plt.subplots()
ax.plot(12 * T, 100 * start * np.exp(-pull * T), color="C0", label="Fitted model")
ax.errorbar(months, 100 * vol, 196 * vol / np.sqrt(2 * 260), fmt="o", color="C1",
            label="Measured, with 95% ranges")
ax.set_xlabel("Months to delivery")
ax.set_ylabel("Volatility, % a year")
ax.set_ylim(0, 52)
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "22.2/exercise",
  title: "Your turn: a gas store",
  code: String.raw`import numpy as np

def store_value(prices, size):
    """Largest gain from a store that is empty at the start and at
    the end. Each month you may buy 1 unit, sell 1 unit, or wait.
    prices are the futures prices of the months, size is a whole
    number of units. No interest and no costs."""
    raise NotImplementedError


curve = [20, 18, 19, 26, 30, 28]
print(store_value(curve, 1))
print(store_value(curve, 2))`,
  check: String.raw`import itertools
import numpy as np

def slow(prices, size):
    best = 0.0
    for plan in itertools.product((-1, 0, 1), repeat=len(prices)):
        held = np.cumsum(plan)
        if held[-1] == 0 and held.min() >= 0 and held.max() <= size:
            best = max(best, -float(np.dot(plan, prices)))
    return best

curve = [20, 18, 19, 26, 30, 28]
out = store_value(curve, 1)
expect(out is not None, "store_value gives nothing back. Does it end with a return line?")
expect(close(out, 12, 1e-9), f"With room for one unit the best plan buys at 18 and sells at 30: 12. Yours gives {out}.")
two = store_value(curve, 2)
expect(not close(two, 24, 1e-9), "You bought both units at 18. Only one unit can go in each month.")
expect(close(two, 21, 1e-9), f"With room for two units, buy at 18 and 19 and sell at 30 and 28: 21. Yours gives {two}.")
expect(close(store_value([30, 25, 20], 2), 0, 1e-9), "If prices only fall, the best plan is to do nothing: 0.")
rng = np.random.default_rng(5)
for _ in range(6):
    p = rng.integers(10, 40, 7).tolist()
    k = int(rng.integers(1, 4))
    expect(close(store_value(p, k), slow(p, k), 1e-9), f"For the prices {p} and size {k} the best gain is {slow(p, k):.0f}. Yours is {store_value(p, k)}. Can the store be filled, emptied and filled again?")`,
  solution: String.raw`import numpy as np

def store_value(prices, size):
    """Largest gain from a store that is empty at the start and at
    the end. Each month you may buy 1 unit, sell 1 unit, or wait.
    prices are the futures prices of the months, size is a whole
    number of units. No interest and no costs."""
    # value[k]: best gain from here on with k units in the store
    value = np.full(size + 1, -np.inf)
    value[0] = 0.0                       # it must end empty
    for price in reversed(prices):
        wait = value
        buy = np.append(value[1:], -np.inf) - price
        sell = np.append(-np.inf, value[:-1]) + price
        value = np.maximum(wait, np.maximum(buy, sell))
    return value[0]


curve = [20, 18, 19, 26, 30, 28]
print(store_value(curve, 1))
print(store_value(curve, 2))`,
};

export const cells = { curve, check, sensitivity, fit, exercise };
