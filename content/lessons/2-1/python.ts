import type { Cell } from "@/lib/python/types";

const records: Cell = {
  id: "2.1/records",
  title: "List every record, then count",
  prints: ["Possible records:          1024", "One named manager, 10 of 10:  0.098%", "Somebody among 1000:          62.4%"],
  code: String.raw`import numpy as np
from itertools import product

years = 10
managers = 1000

# Every possible record: 1 is a good year, 0 is a bad one.
# product([0, 1], repeat=10) writes them all out: 0000000000, 0000000001, ...
records = np.array(list(product([0, 1], repeat=years)))

# axis=1 adds along each row, so we get the good years of each record
good = records.sum(axis=1)

# "good == years" is True or False for each record. The mean of a list of
# True and False is the share that is True: count what we want, over all.
p_perfect = (good == years).mean()
p_eight = (good >= 8).mean()

# Somebody has a perfect record unless all of them miss it
p_somebody = 1 - (1 - p_perfect)**managers

print(f"Possible records:          {len(records)}")
print(f"Records with 8 or more:    {(good >= 8).sum()}")
print(f"One named manager, 10 of 10:  {p_perfect:.3%}")
print(f"One named manager, 8 or more: {p_eight:.1%}")
print(f"Somebody among {managers}:          {p_somebody:.1%}")`,
};

const check: Cell = {
  id: "2.1/check",
  title: "Three checks",
  prints: ["Check 1. Largest gap to C(10, k): 0", "Check 2", "standard errors", "Check 3. All records counted: True"],
  code: String.raw`from math import comb     # comb(n, k) is "n choose k"

# Check 1: does our list agree with the formula, for every number of wins?
listed = np.array([(good == k).sum() for k in range(years + 1)])
formula = np.array([comb(years, k) for k in range(years + 1)])
# A star in front of a list hands its entries to print one by one
print("Good years:", *range(years + 1))
print("Records:   ", *listed)
print("Check 1. Largest gap to C(10, k):", np.abs(listed - formula).max())

# Check 2: play the whole thing 4,000 times. Each manager is handed one of
# the 1,024 records at random: rng.integers(0, 1024) draws a whole number
# from 0 to 1023. Record number 1023 is the perfect one.
rng = np.random.default_rng(seed=4)
worlds = 4000
handed = rng.integers(0, 2**years, size=(worlds, managers))
seen = (handed == 2**years - 1).any(axis=1).mean()   # any: at least one True
error = np.sqrt(p_somebody * (1 - p_somebody) / worlds)
print(f"Check 2. Simulated {seen:.4f}, exact {p_somebody:.4f}")
gap = (seen - p_somebody) / error
print(f"         The gap is {gap:+.1f} standard errors")

# Check 3: the probabilities of all outcomes must add up to 1
print("Check 3. All records counted:", listed.sum() == 2**years)`,
};

const sensitivity: Cell = {
  id: "2.1/sensitivity",
  title: "When does luck alone make a star?",
  prints: ["managers in the field", "chance of a good year"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def somebody(managers=1000, years=10, p=0.5):
    """Chance that at least one manager has only good years."""
    return 1 - (1 - p**years)**managers

ranges = {                      # a sensible low and high for each input
    "managers in the field": ("managers", np.linspace(100, 4000, 14)),
    "years of record": ("years", np.arange(5, 16)),
    "chance of a good year": ("p", np.linspace(0.40, 0.60, 11)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    chance = [somebody(**{key: v}) for v in values]
    ax.plot(values, chance, color="C2", marker="o", markersize=4)
    ax.axhline(somebody(), color="C0", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], chance[0], chance[-1]])
axes[0].set_ylabel("Chance of a perfect record")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "chance at low", "chance at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.1/fit",
  title: "A field of managers, and what counting misses",
  prints: ["SYNTHETIC", "Share of good years", "9 or more good years"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC records, not real managers. Nobody here has any skill.
# Half of them hold small companies and half hold large ones. In this made-up
# decade small companies did well in 8 of the 10 years.
maker = np.random.default_rng(seed=8)
small_did_well = np.array([1, 1, 0, 1, 1, 1, 1, 0, 1, 1], dtype=bool)
holds_small = np.arange(managers) % 2 == 0        # every second manager

# Your kind of share did well: a 70% chance of a good year. If not, 30%.
# [:, None] stands the list upright, so each manager meets every year.
right_kind = holds_small[:, None] == small_did_well
history = maker.random((managers, years)) < np.where(right_kind, 0.7, 0.3)
print("SYNTHETIC: 1,000 managers without skill, 10 years")

# The model has one parameter, the chance of a good year
p_hat = history.mean()
naive_error = np.sqrt(p_hat * (1 - p_hat) / history.size)
print(f"Share of good years: {p_hat:.3f} ± {1.96 * naive_error:.3f}")

# How many managers does counting predict for each number of good years?
wins = history.sum(axis=1)
k = np.arange(years + 1)
seen = np.array([(wins == i).sum() for i in k])
expected = managers * formula / 2**years
top_seen, top_expected = seen[9:].sum(), expected[9:].sum()
print(f"9 or more good years: {top_seen} seen, {top_expected:.1f} expected")

# Look at each kind on its own
for name, group in [("small", holds_small), ("large", ~holds_small)]:
    print(f"Average good years, {name} companies: {wins[group].mean():.2f}")

fig, ax = plt.subplots()
ax.bar(k, seen, color="C1", alpha=0.6, label="Managers in the data")
ax.plot(k, expected, "o--", color="C2", label="Equally likely records")
ax.set_xlabel("Good years out of 10")
ax.set_ylabel("Managers")
ax.legend()
plt.show()`,
};

const birthday: Cell = {
  id: "2.1/birthday",
  title: "Your turn: shared_birthday",
  code: String.raw`import numpy as np

def shared_birthday(n, days=365):
    """Chance that at least two of n people share a birthday."""
    raise NotImplementedError


print(f"{shared_birthday(23):.1%}")`,
  check: String.raw`import numpy as np
out = shared_birthday(23)
expect(out is not None, "shared_birthday gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(not close(out, 0.4927027657, 1e-6), "That is the chance that all birthdays are different. You want the opposite event.")
expect(not close(out, 23 / 365, 1e-6), "Dividing people by days counts matches with one named day only, and even that only roughly.")
expect(not close(out, 253 / 365, 1e-6), "Adding up all pairs counts rooms with two matches twice. Go through the chance of no match.")
expect(not close(out, 1 - (364 / 365)**23, 1e-6), "That is the chance that somebody has one named birthday. Here any two people may match.")
expect(not close(out, 0.5380, 6e-4), "One factor too many: the first person has all 365 days free, so start from 365/365.")
expect(not close(out, 0.4757, 6e-4), "One factor too few: there should be one factor for each of the n people.")
expect(close(out, 0.5072972343, 1e-8), f"For 23 people the answer is 50.7%. Yours is {float(out):.1%}.")
expect(close(shared_birthday(1), 0, 1e-12), "One person alone cannot share a birthday.")
expect(close(shared_birthday(1000, days=1_000_000), 0.3932670286, 1e-6), "Does your function use the number of days it is given?")
expect(close(shared_birthday(400), 1, 1e-12), "With more people than days a match is certain, so the answer is 1.")`,
  solution: String.raw`import numpy as np

def shared_birthday(n, days=365):
    """Chance that at least two of n people share a birthday."""
    # np.arange(n) is 0, 1, 2, ..., n - 1: the days that are already taken
    still_free = (days - np.arange(n)) / days
    return 1 - np.prod(still_free)      # np.prod multiplies them together


print(f"{shared_birthday(23):.1%}")`,
};

export const cells = { records, check, sensitivity, fit, birthday };
