import type { Cell } from "@/lib/python/types";

const touch: Cell = {
  id: "5.1/touch",
  title: "What may you book for the contract?",
  prints: ["Lowest close: 90.8", "Touched 90 in 38.3%", "Book 6.17"],
  code: String.raw`import numpy as np

closes = np.array([93, 91.1, 90.8, 91.5, 92.2, 93])
level = 90.0       # the contract pays 10 if the price never touched this
daily = 1.2        # size of an ordinary day's move (standard deviation)

def lowest_prices(closes, daily, looks, n, seed):
    """Lowest price in each of n weeks that all have the same closes.
    Between two closes the path is followed in 'looks' small steps."""
    rng = np.random.default_rng(seed)
    part = np.arange(1, looks + 1) / looks           # share of the day gone
    low = np.full(n, closes[0])
    for a, b in zip(closes[:-1], closes[1:]):
        z = rng.standard_normal((n, looks))
        walk = daily / np.sqrt(looks) * z.cumsum(axis=1)
        # bend the walk so that it starts at a and ends at b
        path = a + walk + part * (b - a - walk[:, -1:])
        low = np.minimum(low, path.min(axis=1))
    return low

n = 20_000
low = lowest_prices(closes, daily, looks=200, n=n, seed=51)
touched = low <= level
p = touched.mean()
se = np.sqrt(p * (1 - p) / n)

print(f"Lowest close: {closes.min()}")
print(f"Weeks with these closes: {n:,}")
print(f"Touched 90 in {p:.1%} ± {1.96 * se:.1%} of them")
print(f"Book {10 * (1 - p):.2f} for the contract, not 10.00")`,
};

const check: Cell = {
  id: "5.1/check",
  title: "The exact chance, and the price of looking rarely",
  prints: ["Exact chance 43.95%", "looks a day", "The error halves"],
  code: String.raw`def chance(closes, daily=1.2, level=90.0):
    """Exact chance that a path through these closes touched the level."""
    a = np.asarray(closes)[:-1] - level         # distance at the start
    b = np.asarray(closes)[1:] - level          # and at the end of each day
    if min(a.min(), b.min()) <= 0:
        return 1.0                              # a close is a touch
    per_day = np.exp(-2 * a * b / daily**2)
    return 1 - np.prod(1 - per_day)             # not "no touch on any day"

exact = chance(closes)
print(f"Exact chance {exact:.2%}")
print("looks a day   simulated   error    standard error")
for looks in (6, 25, 100, 400):
    low = lowest_prices(closes, daily, looks, n=20_000, seed=looks)
    q = (low <= level).mean()
    se = np.sqrt(q * (1 - q) / 20_000)
    print(f"{looks:>11} {q:>11.1%} {q - exact:>+8.1%} {se:>13.1%}")
print("The error halves when you look four times as often.")

# Two cases that need no calculation
print("A close below the level:", chance([93, 89, 93]))
print(f"Closes far above it:     {chance([110, 111, 112]):.6f}")`,
};

const sensitivity: Cell = {
  id: "5.1/sensitivity",
  title: "What moves the chance, and what settles it?",
  prints: ["lowest close", "ordinary day", "prices known a day"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def with_low(x):
    week = closes.copy()
    week[2] = x                                 # move only the lowest close
    return chance(week)

lows = np.linspace(90.2, 92.0, 10)
days = np.linspace(0.6, 1.8, 13)
fig, axes = plt.subplots(1, 3, figsize=(10, 3.3), sharey=True)
axes[0].plot(lows, [with_low(x) for x in lows], color="C2")
axes[0].set_xlabel("lowest close")
axes[1].plot(days, [chance(closes, s) for s in days], color="C2")
axes[1].set_xlabel("size of an ordinary day")

# Six true weeks with the same closes. How does the chance move as you
# learn more prices of each day?
rng = np.random.default_rng(seed=8)
fine = 256
looks = [1, 2, 4, 8, 16, 32, 64, 128, 256]
part = np.arange(fine + 1) / fine
last = []
for _ in range(6):
    week = []
    for a, b in zip(closes[:-1], closes[1:]):
        z = rng.standard_normal(fine) * daily / np.sqrt(fine)
        w = np.concatenate([[0], z.cumsum()])
        week.append((a + w + part * (b - a - w[-1]))[:-1])
    week = np.append(np.concatenate(week), closes[-1])
    seen = [chance(week[:: fine // k], daily / np.sqrt(k)) for k in looks]
    axes[2].plot(looks, seen, marker="o", markersize=3, color="C1")
    last.append(seen[-1])
axes[2].set_xscale("log")
axes[2].minorticks_off()
axes[2].set_xticks([1, 4, 16, 64, 256], ["1", "4", "16", "64", "256"])
axes[2].set_xlabel("prices known a day")
axes[0].set_ylabel("Chance that 90 was touched")
plt.tight_layout()
plt.show()

rows = [["lowest close", "90.2 to 92.0", with_low(90.2), with_low(92.0)],
        ["ordinary day", "0.6 to 1.8", chance(closes, 0.6), chance(closes, 1.8)],
        ["prices known a day", "1 to 256", min(last), max(last)]]
print(pd.DataFrame(rows, columns=["input", "range", "from", "to"]).round(3)
      .to_string(index=False))`,
};

const fit: Cell = {
  id: "5.1/fit",
  title: "Four years of closes, with the truth hidden",
  prints: ["SYNTHETIC", "touched   89", "touched   62", "touched    9"],
  code: String.raw`# SYNTHETIC prices, not a real market. 1,000 days in 400 steps each. Four
# days in five are calm (0.9 a day), one in five is wild (2.0 a day).
rng = np.random.default_rng(seed=17)
n_days, steps = 1000, 400
size = np.where(rng.random(n_days) < 0.2, 2.0, 0.9)
moves = rng.standard_normal((n_days, steps)) * size[:, None] / np.sqrt(steps)
inside = moves.cumsum(axis=1)                    # path within each day
change = inside[:, -1]                           # all that the closes show

# The model has one volatility, measured from the closes
sigma = change.std(ddof=1)
error = sigma / np.sqrt(2 * n_days)              # if moves were normal
print("SYNTHETIC days:", n_days)
print(f"Daily move from the closes: {sigma:.3f} ± {1.96 * error:.3f}")

# Question for each day: did the price touch the level that lies 1.0 below
# the lower of its two closes?
below = np.minimum(0, change) - 1.0
model = np.exp(-2 * (0 - below) * (change - below) / sigma**2)

# What really happened. The path may touch between two steps as well. The
# formula gives the chance, with the true size of the day, and a draw decides.
start = np.column_stack([np.zeros(n_days), inside[:, :-1]]) - below[:, None]
end = inside - below[:, None]
room = np.maximum(start, 0) * np.maximum(end, 0)  # 0 once the level is passed
step_touch = np.exp(-2 * room * steps / size[:, None]**2)
truth = rng.random(n_days) < 1 - np.prod(1 - step_touch, axis=1)

groups = {"All days": np.full(n_days, True),
          "Quiet closes (under 1)": np.abs(change) < 1,
          "Large moves (over 2)": np.abs(change) > 2}
for name, g in groups.items():
    noise = np.sqrt(np.sum(model[g] * (1 - model[g])))
    print(f"{name:<23} days {g.sum():>5}  model expects {model[g].sum():6.1f}"
          f" ± {1.96 * noise:4.1f}  touched {truth[g].sum():>4}")

fig, ax = plt.subplots()
edges = np.quantile(np.abs(change), np.linspace(0, 1, 9))
which = np.clip(np.digitize(np.abs(change), edges) - 1, 0, 7)
middle = [np.abs(change)[which == g].mean() for g in range(8)]
ax.plot(middle, [model[which == g].mean() for g in range(8)], "o-", color="C2",
        label="Model, from the closes")
ax.plot(middle, [truth[which == g].mean() for g in range(8)], "o-", color="C1",
        label="What happened")
ax.set_xlabel("Size of the move from close to close")
ax.set_ylabel("Share of days that touched the level")
ax.legend()
plt.show()`,
};

const answer: Cell = {
  id: "5.1/answer",
  title: "Your turn: can_answer",
  code: String.raw`def can_answer(info, event):
    """info[i]  is what you see if outcome i happens, such as "abroad".
    event[i] is True if outcome i belongs to the event.
    Give back True if what you see always settles the question."""
    raise NotImplementedError


page = ["abroad", "abroad", "inland", "inland", "inland", "inland",
        "van", "delivered"]
customs = [False, False, True, False, False, False, False, False]
here = [False, False, True, True, True, True, True, True]
print("Is it at customs?   ", can_answer(page, customs))
print("Is it in the country?", can_answer(page, here))`,
  check: String.raw`page = ["a", "a", "b", "b", "b", "c"]
out = can_answer(page, [False, False, True, True, True, False])
expect(out is not None, "can_answer gives nothing back. Does it end with a return line?")
expect(out in (True, False), "Give back one True or False for the whole question.")
expect(bool(out), "Everything you see as b is a yes, and all the rest is a no. This question is settled. Do you ask for the same answer everywhere, instead of the same answer for each thing you see?")
expect(not can_answer(page, [False, False, True, False, False, False]), "Three outcomes look like b, and only one of them is a yes. If you see b you cannot tell.")
expect(not can_answer(page, [False, False, False, False, True, False]), "The last outcome that looks like b differs from the first two. Compare all outcomes with the same label, not only the first ones.")
expect(not can_answer(page, [False, True, True, True, True, True]), "The two outcomes that look like a have different answers. Check every label, not only the ones that are all yes.")
expect(can_answer(page, [False] * 6), "The empty event is always answered: no. It belongs to every sigma-algebra.")
expect(can_answer(page, [True] * 6), "The event that holds every outcome is always answered: yes.")
expect(can_answer(["x", "y", "x", "y"], [True, False, True, False]), "Outcomes that look the same need not stand side by side in the list.")
expect(not can_answer(["x", "y", "x"], [True, False, False]), "Outcomes 1 and 3 look the same and have different answers. Compare all outcomes with the same label, not only neighbours in the list.")
expect(not can_answer(["same", "same"], [True, False]), "If you always see the same thing, you can settle only \"all\" and \"nothing\".")`,
  solution: String.raw`def can_answer(info, event):
    """info[i]  is what you see if outcome i happens, such as "abroad".
    event[i] is True if outcome i belongs to the event.
    Give back True if what you see always settles the question."""
    for seen in set(info):                       # each different message once
        answers = {bool(e) for i, e in zip(info, event) if i == seen}
        if len(answers) > 1:                     # a yes and a no behind it
            return False
    return True


page = ["abroad", "abroad", "inland", "inland", "inland", "inland",
        "van", "delivered"]
customs = [False, False, True, False, False, False, False, False]
here = [False, False, True, True, True, True, True, True]
print("Is it at customs?   ", can_answer(page, customs))
print("Is it in the country?", can_answer(page, here))`,
};

export const cells = { touch, check, sensitivity, fit, answer };
