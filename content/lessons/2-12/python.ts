import type { Cell } from "@/lib/python/types";

const limits: Cell = {
  id: "2.12/limits",
  title: "Three buffers for the same spread",
  prints: ["Bell curve            23,263", "Fat tails (t with 3)  26,216", "Any shape at all      99,499"],
  code: String.raw`import numpy as np
from scipy import stats

value = 1_000_000      # what the position is worth
sd = 0.01 * value      # spread of one day's profit: 1% of it
chance = 0.01          # we accept one bad day in a hundred

# How many standard deviations must the buffer cover?
k_bell = stats.norm.ppf(1 - chance)

# Student t with 3 degrees of freedom has spread sqrt(3), so we rescale it
k_fat = stats.t.ppf(1 - chance, df=3) / np.sqrt(3)

# Cantelli: P(loss >= k sd) <= 1 / (1 + k^2). Set that equal to 'chance'.
k_any = np.sqrt(1 / chance - 1)

print("Buffer that is passed on at most 1 day in 100")
print(f"Bell curve           {k_bell * sd:7,.0f}")
print(f"Fat tails (t with 3) {k_fat * sd:7,.0f}")
print(f"Any shape at all     {k_any * sd:7,.0f}")`,
};

const check: Cell = {
  id: "2.12/check",
  title: "Can the cap be reached? Can it be broken?",
  prints: ["Mean +0.000000, spread 1.000000", "Chance of the jump 0.0100", "Highest share of the cap used: 0.27"],
  code: String.raw`# Check 1: a shape that uses the whole cap. Nearly always a tiny gain,
# and with chance p one loss of exactly k_any standard deviations.
p = chance
values = np.array([k_any, -np.sqrt(p / (1 - p))])     # loss, small gain
weights = np.array([p, 1 - p])
mean = np.sum(weights * values)
spread = np.sqrt(np.sum(weights * values**2) - mean**2)
print(f"Check 1. Mean {mean:+.6f}, spread {spread:.6f}")
cap = 1 / (1 + k_any**2)
print(f"         Chance of the jump {weights[0]:.4f}, cap {cap:.4f}")

# Check 2: five ordinary shapes, all with mean 0 and spread 1.
# Not one of them may pass the cap, at any distance.
rng = np.random.default_rng(seed=2)
n = 400_000
draws = {
    "bell": rng.standard_normal(n),
    "t with 3": rng.standard_t(3, n) / np.sqrt(3),
    "waiting": rng.standard_exponential(n) - 1,
    "uniform": rng.uniform(-np.sqrt(3), np.sqrt(3), n),
    "coin": rng.choice([-1.0, 1.0], n),       # each with chance one half
}
print("\nCheck 2. Share of draws at least k above the mean")
print("k       cap " + "".join(f"{name:>10}" for name in draws))
used = 0
for k in [1.5, 2, 3, 4]:
    cap = 1 / (1 + k**2)
    shares = [np.mean(x >= k) for x in draws.values()]
    used = max(used, max(shares) / cap)
    print(f"{k:<4}{cap:8.4f} " + "".join(f"{s:10.4f}" for s in shares))
print(f"Highest share of the cap used: {used:.2f}")`,
};

const sensitivity: Cell = {
  id: "2.12/sensitivity",
  title: "What does not knowing the shape cost?",
  prints: ["bell curve", "any shape", "2.650", "10.228"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

chances = np.array([0.05, 0.02, 0.01, 0.005, 0.001])
bell = stats.norm.ppf(1 - chances)
fat = stats.t.ppf(1 - chances, df=3) / np.sqrt(3)
anything = np.sqrt(1 / chances - 1)

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
axes[0].plot(chances, bell, "C0o-", label="bell curve")
axes[0].plot(chances, fat, "C1o-", label="t with 3")
axes[0].plot(chances, anything, "C2o--", label="any shape")
axes[0].set_xscale("log")
axes[0].set_xlabel("Chance of passing the buffer")
axes[0].set_ylabel("Buffer, in standard deviations")
axes[0].legend()

# The other input: the spread itself, in % of the value per day
spreads = np.linspace(0.5, 2, 7)
axes[1].plot(spreads, bell[2] * spreads, "C0o-", label="bell curve")
axes[1].plot(spreads, anything[2] * spreads, "C2o--", label="any shape")
axes[1].set_xlabel("Daily spread, %")
axes[1].set_ylabel("1-in-100 buffer, % of value")
axes[1].legend()
plt.tight_layout()
plt.show()

table = {"chance": chances, "bell curve": bell, "t with 3": fat,
         "any shape": anything, "any / bell": anything / bell}
pd.DataFrame(table).round(3)`,
};

const fit: Cell = {
  id: "2.12/fit",
  title: "The spread is an estimate too",
  prints: ["SYNTHETIC", "Days beyond the bell-curve buffer", "Smallest and largest"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC losses, not a real market. The true shape is a Student t with
# 3 degrees of freedom and the true spread is 1% a day.
maker = np.random.default_rng(seed=30)

def losses(days):
    return 0.01 * maker.standard_t(3, days) / np.sqrt(3)

# Two years to estimate from, then twenty years to live through
past, future = losses(500), losses(5000)
print("SYNTHETIC losses: true spread 1.00% a day")

sd_hat = past.std(ddof=1)
print(f"Estimated spread {sd_hat:.2%} from 500 days")
for name, k in [("bell-curve", k_bell), ("any-shape", k_any)]:
    beyond = np.mean(future > past.mean() + k * sd_hat)
    print(f"Days beyond the {name} buffer: {beyond:.2%}. Promised: 1%")

# What the cap does not cover: it needs the TRUE spread, and we only have
# an estimate. How far apart are the estimates from 200 other histories?
others = np.array([losses(500).std(ddof=1) for _ in range(200)])
print(f"Smallest and largest of 200 estimates: "
      f"{others.min():.2%} and {others.max():.2%}")

fig, ax = plt.subplots()
ax.hist(100 * others, bins=30, color="C1", alpha=0.7, label="200 estimates")
ax.axvline(1, color="C2", linestyle="--", label="True spread")
ax.set_xlabel("Estimated daily spread from 500 days, %")
ax.set_ylabel("Number of histories")
ax.legend()
plt.show()`,
};

const gap: Cell = {
  id: "2.12/gap",
  title: "Your turn: jensen_gap",
  code: String.raw`import numpy as np

def jensen_gap(f, x):
    """The average of f over the values x, minus f at the average of x."""
    raise NotImplementedError


def minutes(speed):
    return 60 * 60 / speed            # minutes needed for 60 km

speeds = np.array([30.0, 90.0])
print("Extra minutes per 60 km:", jensen_gap(minutes, speeds))`,
  check: String.raw`import numpy as np
square = lambda v: v**2
x = np.array([1.0, 2.0, 6.0])
out = jensen_gap(square, x)
expect(out is not None, "jensen_gap gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}. Take the average of f(x).")
expect(not close(out, -(41 / 3 - 9), 1e-9), "The size is right and the sign is not. Put the average of f(x) first.")
expect(not close(out, 41 / 3, 1e-9), "That is the average of f(x). Take f at the average of x away from it.")
expect(not close(out, 9, 1e-9), "That is f at the average of x. It is the part to take away.")
expect(close(out, 41 / 3 - 9, 1e-9), f"For x² over 1, 2, 6 the gap is 13.667 - 9 = 4.667. Yours is {float(out):.3f}.")
expect(close(jensen_gap(lambda v: 3 * v - 1, x), 0, 1e-9), "For a straight line the gap must be 0.")
call = lambda s: np.maximum(s - 100, 0)
expect(close(jensen_gap(call, np.array([80.0, 120.0])), 10, 1e-9), "A call with strike 100 over the prices 80 and 120 should give 10.")
expect(jensen_gap(np.log, x) < 0, "The logarithm bends downwards, so its gap must be negative.")`,
  solution: String.raw`import numpy as np

def jensen_gap(f, x):
    """The average of f over the values x, minus f at the average of x."""
    return np.mean(f(x)) - f(np.mean(x))


def minutes(speed):
    return 60 * 60 / speed            # minutes needed for 60 km

speeds = np.array([30.0, 90.0])
print("Extra minutes per 60 km:", jensen_gap(minutes, speeds))`,
};

export const cells = { limits, check, sensitivity, fit, gap };
