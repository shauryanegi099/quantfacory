import type { Cell } from "@/lib/python/types";

const overload: Cell = {
  id: "2.5/overload",
  title: "How often is the system overloaded?",
  prints: ["More than 6 orders: 3.35% of minutes", "13.1 minutes a day"],
  code: String.raw`from math import exp, factorial

rate = 3                # orders a minute, on average
capacity = 6            # orders the system can take in one minute
minutes = 390           # minutes in a trading day

def poisson(k, rate):
    """Chance of exactly k arrivals when this many are expected."""
    return exp(-rate) * rate**k / factorial(k)

# Add up the good cases, 0 to capacity. The rest is overload.
fine = sum(poisson(k, rate) for k in range(capacity + 1))
over = 1 - fine

for k in range(5):
    print(f"{k} orders: {poisson(k, rate):6.2%} of minutes")
print(f"More than {capacity} orders: {over:.2%} of minutes")
print(f"That is {minutes * over:.1f} minutes a day")`,
};

const check: Cell = {
  id: "2.5/check",
  title: "Three checks",
  prints: ["Check 1.", "60 slices", "6,000 slices", "Check 3."],
  code: String.raw`from math import comb
import numpy as np

# Check 1: all probabilities add up to 1
total = sum(poisson(k, rate) for k in range(60))
print(f"Check 1. Sum of the probabilities: {total:.10f}")

# Check 2: cut the minute into n slices, each with a chance of rate / n.
# That is a binomial count, and it should come close as n grows.
def binomial(k, n, p):
    """Chance of exactly k successes in n independent tries."""
    return comb(n, k) * p**k * (1 - p)**(n - k)

print(f"Check 2. Overload by the Poisson formula: {over:.3%}")
for n in [60, 600, 6000]:
    sliced = 1 - sum(binomial(k, n, rate / n) for k in range(capacity + 1))
    print(f"         with {n:5,} slices: {sliced:.3%}")

# Check 3: simulate slices and count. Average and variance should agree.
rng = np.random.default_rng(seed=2)
trials = 30_000
arrived = rng.random((trials, 200)) < rate / 200    # 200 slices a minute
counts = arrived.sum(axis=1)
share = (counts > capacity).mean()
error = np.sqrt(share * (1 - share) / trials)
print(f"Check 3. Simulated overload: {share:.2%} ± {1.96 * error:.2%}")
print(f"         Average {counts.mean():.2f}, "
      f"variance {counts.var():.2f}")`,
};

const sensitivity: Cell = {
  id: "2.5/sensitivity",
  title: "What makes the overload grow?",
  prints: ["orders a minute", "orders at open and close"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def minutes_over(rate=3.0, capacity=6, peak=1.0):
    """Expected overloaded minutes in a day.

    In the first and last 30 minutes the rate is 'peak' times the average.
    The other 330 minutes are quieter, so the day's total stays the same.
    """
    busy, quiet = peak * rate, rate * (390 - 60 * peak) / 330
    def over(r):
        return 1 - sum(poisson(k, r) for k in range(int(capacity) + 1))
    return 60 * over(busy) + 330 * over(quiet)

ranges = {                        # a sensible low and high for each input
    "orders a minute": ("rate", np.linspace(2, 5, 25)),
    "capacity": ("capacity", np.arange(5, 11)),
    "orders at open and close": ("peak", np.linspace(1, 4, 25)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    result = [minutes_over(**{key: v}) for v in values]
    ax.plot(values, result, color="C2", linewidth=2,
            marker="o" if key == "capacity" else None)
    ax.axhline(minutes_over(), color="C0", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], result[0], result[-1]])
axes[0].set_ylabel("Overloaded minutes a day")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "minutes at low", "minutes at high"]
pd.DataFrame(rows, columns=columns).round(1)`,
};

const fit: Cell = {
  id: "2.5/fit",
  title: "Fit one rate to a day of orders",
  prints: ["SYNTHETIC", "Orders a minute", "Variance over average"],
  code: String.raw`# SYNTHETIC orders for one day. The true rate is 8 a minute in the first and
# last half hour, and 2 in between. We fit one rate, which is wrong.
maker = np.random.default_rng(seed=4)
true_rate = np.full(390, 2.0)
true_rate[:30] = true_rate[-30:] = 8.0
seen = maker.poisson(true_rate)          # one Poisson count for each minute
print(f"SYNTHETIC: {seen.sum():,} orders in 390 minutes")

# The average count is the natural estimate of the rate. The variance of
# a Poisson count equals its rate, so the error is sqrt(rate / minutes).
rate_hat = seen.mean()
rate_error = np.sqrt(rate_hat / 390)
print(f"Orders a minute: {rate_hat:.2f} ± {1.96 * rate_error:.2f}")
print(f"Variance over average: {seen.var(ddof=1) / rate_hat:.2f} "
      "(a Poisson count gives about 1)")

model = 390 * (1 - sum(poisson(k, rate_hat) for k in range(7)))
print(f"Minutes with more than 6: model {model:.0f}, "
      f"seen {(seen > 6).sum()}")

# The same test inside each part of the day. np.r_ joins two pieces.
edge = np.r_[seen[:30], seen[-30:]]
middle = seen[30:-30]
for name, part in [("Open and close", edge), ("Middle", middle)]:
    print(f"{name}: rate {part.mean():.2f}, "
          f"variance over average {part.var(ddof=1) / part.mean():.2f}")

k = np.arange(seen.max() + 1)
fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
axes[0].bar(k, [(seen == j).sum() for j in k], color="C1", alpha=0.6,
            label="Minutes seen")
axes[0].plot(k, [390 * poisson(j, rate_hat) for j in k], "o-", color="C2",
             label="One Poisson rate")
axes[0].set_xlabel("Orders in one minute")
axes[0].set_ylabel("Number of minutes")
axes[0].legend()
axes[1].plot(np.arange(390), seen, color="C1", linewidth=0.8)
axes[1].axhline(6, color="C0", linestyle="--", label="Capacity")
axes[1].set_xlabel("Minute of the day")
axes[1].set_ylabel("Orders in that minute")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const capacity: Cell = {
  id: "2.5/capacity",
  title: "Your turn: capacity_needed",
  code: String.raw`from math import exp

def capacity_needed(rate, share):
    """Smallest whole number c with P(more than c arrivals) <= share.

    rate: expected arrivals. share: the overload we accept, such as 0.01.
    """
    raise NotImplementedError


print(capacity_needed(3, 0.05))
print(capacity_needed(3, 1 / 390))`,
  check: String.raw`from math import exp
out = capacity_needed(3, 0.05)
expect(out is not None, "capacity_needed gives nothing back. Does it end with a return line?")
expect(out != 7, "One too many. With a capacity of 6, overload happens in 3.4% of minutes, which is already below 5%.")
expect(out != 5, "One too few. With a capacity of 5, overload happens in 8.4% of minutes. Do you compare what is left after adding up to c, with c included?")
expect(out == 6, f"For a rate of 3 and a share of 0.05 the answer is 6. Yours is {out}.")
expect(capacity_needed(3, 1 / 390) == 9, "For a rate of 3 and a share of 1/390 the answer is 9.")
expect(capacity_needed(0.01, 0.05) == 0, "With 0.01 expected arrivals, a capacity of 0 is enough. Do you test c = 0 as well?")
expect(capacity_needed(200, 0.01) == 234, "For a rate of 200 the answer is 234. If you use factorials, build each probability from the one before instead.")`,
  solution: String.raw`from math import exp

def capacity_needed(rate, share):
    """Smallest whole number c with P(more than c arrivals) <= share.

    rate: expected arrivals. share: the overload we accept, such as 0.01.
    """
    c = 0
    chance = exp(-rate)             # probability of exactly 0 arrivals
    covered = chance                # probability of at most c arrivals
    while 1 - covered > share:
        c += 1
        chance *= rate / c          # from c - 1 arrivals to c
        covered += chance
    return c


print(capacity_needed(3, 0.05))
print(capacity_needed(3, 1 / 390))`,
};

export const cells = { overload, check, sensitivity, fit, capacity };
