import type { Cell } from "@/lib/python/types";

const count: Cell = {
  id: "2.4/count",
  title: "How many bad days are normal?",
  prints: ["Expected bad days a year: 2.52", "Standard deviation:       1.58", "A year with 7 is 2.8 standard deviations above"],
  code: String.raw`import numpy as np

n = 252            # trading days in a year
p = 0.01           # chance that a day breaks the limit, if the limit is right
seen = 7           # what we counted this year

# The formulas for a sum of n independent indicators
mean = n * p
sd = np.sqrt(n * p * (1 - p))
print(f"Expected bad days a year: {mean:.2f}")
print(f"Standard deviation:       {sd:.2f}")
print(f"A year with {seen} is {(seen - mean) / sd:.1f} "
      "standard deviations above")

# The same by simulation: one row per year, one column per day.
# "< p" turns each random number into True (a bad day) or False.
rng = np.random.default_rng(seed=5)
years = 20_000
bad = rng.random((years, n)) < p
N = bad.sum(axis=1)            # True counts as 1, so this counts bad days
print(f"Simulated years with {seen} or more: {(N >= seen).mean():.1%}")`,
};

const check: Cell = {
  id: "2.4/check",
  title: "Three checks",
  prints: ["Check 1. Average 2.5", "Check 2. Years with none", "exact 7.9%", "exact 2.77"],
  code: String.raw`rng = np.random.default_rng(seed=21)
# Check 1: does the simulation agree with n * p?
error = N.std() / np.sqrt(years)
print(f"Check 1. Average {N.mean():.3f}, formula {mean:.3f}, "
      f"{(N.mean() - mean) / error:+.1f} standard errors apart")

# Check 2: a year with no bad day at all is n lucky days in a row
print(f"Check 2. Years with none {(N == 0).mean():.1%}, "
      f"exact {(1 - p)**n:.1%}")

# Check 3: now let bad days come in clusters. One month in 20 is wild.
def clustered(years, rng, p=0.01, wild_share=0.05, wild_p=0.15):
    """Bad days (True or False) in months of 21 days, some of them wild."""
    calm_p = (p - wild_share * wild_p) / (1 - wild_share)
    wild = rng.random((years, 12)) < wild_share      # one per month
    chance = np.where(wild, wild_p, calm_p)
    chance = np.repeat(chance, 21, axis=1)           # one per day
    return rng.random((years, 252)) < chance

def sd_clustered(p=0.01, wild_share=0.05, wild_p=0.15):
    """The exact standard deviation of the count in one year."""
    calm_p = (p - wild_share * wild_p) / (1 - wild_share)
    square = wild_share * wild_p**2 + (1 - wild_share) * calm_p**2
    return np.sqrt(252 * (p - square) + 12 * 21**2 * (square - p**2))

M = clustered(years, rng).sum(axis=1)
print("Check 3. With clusters:")
print(f"         average {M.mean():.2f}, formula {mean:.2f}")
print(f"         standard deviation {M.std():.2f}, "
      f"exact {sd_clustered():.2f}")
print(f"         years with {seen} or more: {(M >= seen).mean():.1%}")`,
};

const sensitivity: Cell = {
  id: "2.4/sensitivity",
  title: "What moves the average, and what moves the spread?",
  prints: ["chance of a bad day", "chance in a wild month"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {                        # a sensible low and high for each input
    "chance of a bad day": ("p", np.linspace(0.008, 0.02, 25)),
    "share of wild months": ("wild_share", np.linspace(0.01, 0.06, 25)),
    "chance in a wild month": ("wild_p", np.linspace(0.01, 0.20, 25)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    average = 252 * (values if key == "p" else np.full(25, 0.01))
    spread = np.array([sd_clustered(**{key: v}) for v in values])
    ax.plot(values, average, color="C0", linewidth=2, label="Average")
    ax.plot(values, spread, color="C1", linewidth=2,
            label="Standard deviation")
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], average[0], average[-1],
                 spread[0], spread[-1]])
axes[0].set_ylabel("Bad days a year")
axes[0].legend()
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "mean at low", "mean at high",
           "sd at low", "sd at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.4/fit",
  title: "Ten years of bad days",
  prints: ["SYNTHETIC", "Chance of a bad day", "Variance over average"],
  code: String.raw`# SYNTHETIC record: ten years, made with clusters. The question is whether
# a model with independent days would notice.
maker = np.random.default_rng(seed=14)
record = clustered(10, maker)
print(f"SYNTHETIC: 10 years, {record.sum()} bad days in 2,520")

p_hat = record.mean()
naive = np.sqrt(p_hat * (1 - p_hat) / record.size)

# The same with months as the unit, so clusters inside a month are allowed.
# reshape(120, 21) cuts the long row of days into 120 rows of 21 days.
monthly = record.reshape(120, 21).sum(axis=1)
by_month = monthly.std(ddof=1) / 21 / np.sqrt(120)
print(f"Chance of a bad day: {p_hat:.2%}")
print(f"  ± {1.96 * naive:.2%} if days are independent")
print(f"  ± {1.96 * by_month:.2%} if only months are independent")

# Independent days: the variance of a monthly count is almost its average.
# sim holds 2,000 made-up records, each with 120 months of 21 days.
ratio = monthly.var(ddof=1) / monthly.mean()
sim = np.random.default_rng(seed=9).random((2000, 120, 21)) < p_hat
counts = sim.sum(axis=2)
ratios = counts.var(axis=1, ddof=1) / counts.mean(axis=1)
print(f"Variance over average, by month: {ratio:.2f}")
print(f"  independent days give {np.quantile(ratios, 0.025):.2f} "
      f"to {np.quantile(ratios, 0.975):.2f}")

# Months with 0, 1, 2, ... bad days, beside the independent model
k = np.arange(monthly.max() + 1)
real = [(monthly == j).sum() for j in k]
model = [(counts == j).mean() * 120 for j in k]
fig, ax = plt.subplots(figsize=(8, 3.6))
ax.bar(k - 0.2, real, width=0.4, color="C1", label="The record")
ax.bar(k + 0.2, model, width=0.4, color="C2", label="Independent days")
ax.set_yscale("symlog", linthresh=1)      # so that small counts show
ax.set_yticks([0, 1, 10, 100], ["0", "1", "10", "100"])
ax.set_xlabel("Bad days in one month")
ax.set_ylabel("Number of months")
ax.legend()
plt.show()`,
};

const profit: Cell = {
  id: "2.4/profit",
  title: "Your turn: expected_profit",
  code: String.raw`import numpy as np

def expected_profit(baked, demand, chance, cost, price):
    """Average profit of a day on which this many cakes are baked.

    demand: the possible numbers of customers. chance: their probabilities.
    Every cake costs the same to make. Unsold cakes are thrown away.
    """
    raise NotImplementedError


demand, chance = [40, 50, 60, 70], [0.2, 0.3, 0.3, 0.2]
for baked in [40, 50, 55, 60, 70]:
    print(baked, expected_profit(baked, demand, chance, cost=1, price=3))`,
  check: String.raw`import numpy as np
demand, chance = [40, 50, 60, 70], [0.2, 0.3, 0.3, 0.2]
out = expected_profit(55, demand, chance, 1, 3)
expect(out is not None, "expected_profit gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number, the average. Yours has {np.size(out)}. Did you multiply by the chances and add up?")
expect(not close(out, 110, 1e-6), "110 is the profit on an average day. Work out the profit for each demand first, and average the profits after that.")
expect(not close(out, 151.5, 1e-6), "That is the money that comes in. Take off the cost of all the cakes that were baked.")
expect(not close(out, 95, 1e-6), "Did you use np.mean? The four cases are not equally likely. Weight each profit with its chance.")
expect(not close(out, 24.125, 1e-6), "The chances are the weights already. Add up the weighted profits, and do not divide by 4 as np.mean does.")
expect(close(out, 96.5, 1e-6), f"With 55 cakes the answer is 96.5. Yours is {out}.")
expect(close(expected_profit(40, demand, chance, 1, 3), 80, 1e-6), "With 40 cakes all of them are always sold, so the profit is 80.")
expect(close(expected_profit(70, demand, chance, 1, 3), 95, 1e-6), "With 70 cakes the answer is 95. You cannot sell more cakes than there are customers.")
expect(close(expected_profit(10, [5, 20], [0.5, 0.5], 2, 6), 25, 1e-6), "Try 10 cakes, demand 5 or 20 with equal chances, cost 2 and price 6. The profits are 10 and 40, so the average is 25.")`,
  solution: String.raw`import numpy as np

def expected_profit(baked, demand, chance, cost, price):
    """Average profit of a day on which this many cakes are baked.

    demand: the possible numbers of customers. chance: their probabilities.
    Every cake costs the same to make. Unsold cakes are thrown away.
    """
    sold = np.minimum(demand, baked)         # one number for each case
    profit = price * sold - cost * baked     # the profit in each case
    return float(np.sum(profit * chance))    # weighted with the chances


demand, chance = [40, 50, 60, 70], [0.2, 0.3, 0.3, 0.2]
for baked in [40, 50, 55, 60, 70]:
    value = expected_profit(baked, demand, chance, cost=1, price=3)
    print(baked, round(value, 2))`,
};

const faces: Cell = {
  id: "2.4/faces",
  title: "Your turn: different_faces",
  code: String.raw`import numpy as np

def different_faces(rolls, games, rng):
    """Average number of different faces when a die is rolled this often.

    Play the game many times with random numbers from rng.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=4)
print(different_faces(6, 5000, rng), "against 3.99 by hand")`,
  check: String.raw`import numpy as np
out = different_faces(6, 4000, np.random.default_rng(1))
expect(out is not None, "different_faces gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number, the average over all games. Yours has {np.size(out)}.")
expect(out <= 6, f"A die has only six faces, and you return {out:.4g}. Did you divide the total by the number of games?")
expect(not close(out, 3.5, 0.06), "3.5 is the average number on the die. Count how many different numbers come up in one game.")
expect(not close(out, 3.69, 0.06), "One face seems to be missing. rng.integers leaves the end out, so the numbers 1 to 6 need rng.integers(1, 7).")
expect(close(out, 3.99, 0.06), f"Six rolls show 3.99 different faces on average. Yours is {out:.3f}. Start each game with six new rolls.")
expect(close(different_faces(1, 50, np.random.default_rng(2)), 1, 1e-9), "With one roll there is always exactly one face. Do you use the number of rolls that you are given?")
expect(close(different_faces(2, 4000, np.random.default_rng(3)), 11 / 6, 0.04), "With two rolls the average is 1.83. Do you use the number of rolls that you are given?")`,
  solution: String.raw`import numpy as np

def different_faces(rolls, games, rng):
    """Average number of different faces when a die is rolled this often.

    Play the game many times with random numbers from rng.
    """
    total = 0
    for game in range(games):
        dice = rng.integers(1, 7, size=rolls)    # 1 to 6, the 7 is left out
        total = total + len(np.unique(dice))     # different numbers
    return total / games


rng = np.random.default_rng(seed=4)
print(different_faces(6, 5000, rng), "against 3.99 by hand")`,
};

export const cells = { count, check, sensitivity, fit, profit, faces };
