import type { Cell } from "@/lib/python/types";

const claim: Cell = {
  id: "2.10/claim",
  title: "What is the claim worth now?",
  prints: ["Day 0, price 100: 1.762", "Day 12, price 102: 2.367", "Refuse"],
  code: String.raw`import numpy as np

days = 20                 # the claim pays on day 20

def fair_prices(days=20, strike=100, move=1.0, up=0.5):
    """table[k][j]: fair price of the claim on day k after j up moves."""
    j = np.arange(days + 1)
    final = 100 + move * (2 * j - days)          # possible final prices
    value = np.maximum(final - strike, 0.0)      # what the claim pays
    table = [value]
    for _ in range(days):
        # the day before: average over the two things that can happen next
        value = up * value[1:] + (1 - up) * value[:-1]
        table.insert(0, value)                   # put it in front
    return table

table = fair_prices()
print(f"Day 0, price 100: {table[0][0]:.3f}")

day, price, offer = 12, 102, 2.10
j = int((price - 100 + day) / 2)                 # up moves so far
now = table[day][j]
print(f"Day {day}, price {price}: {now:.3f}")
print(f"Its two values tomorrow: {table[day + 1][j]:.3f} "
      f"and {table[day + 1][j + 1]:.3f}")
print(f"Somebody offers {offer:.2f}.", "Sell" if offer > now else "Refuse")`,
};

const check: Cell = {
  id: "2.10/check",
  title: "Two laws, checked on 200,000 paths",
  prints: ["Day 20", "known", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=210)
n = 200_000
ups = (rng.random((n, days)) < 0.5).cumsum(axis=1)
ups = np.column_stack([np.zeros(n, int), ups])       # day 0: no moves yet
pay = table[days][ups[:, days]]                      # what each path pays
total = pay.var()
good = True

print("        average   known   still open     sum")
for k in (0, 5, 10, 15, 20):
    seen = table[k][ups[:, k]]                       # fair price on day k
    # Law 1: the average of the updated prices is the first price
    se = max(seen.std() / np.sqrt(n), 1e-12)
    good = good and abs(seen.mean() - table[0][0]) < 3 * se + 1e-9
    # Law 2: variance already known + variance still open = total
    known = seen.var()
    still_open = np.mean((pay - seen)**2)            # misses from here on
    good = good and abs(known + still_open - total) < 0.02 * total
    print(f"Day {k:>2}  {seen.mean():7.3f} {known:7.3f} {still_open:12.3f} "
          f"{known + still_open:7.3f}")
print(f"Fair price on day 0: {table[0][0]:.3f}, total variance {total:.3f}")

# Freeze one state and look only at the paths that pass through it
here = ups[:, day] == j
se = pay[here].std() / np.sqrt(here.sum())
gap = pay[here].mean() - now
print(f"{here.sum():,} paths are at {price} on day {day}. "
      f"They pay {pay[here].mean():.3f}, {gap / se:+.1f} SE from {now:.3f}")
print("All passed:", bool(good and abs(gap) < 3 * se))`,
};

const sensitivity: Cell = {
  id: "2.10/sensitivity",
  title: "What moves the fair price?",
  prints: ["size of a move", "days left", "chance of up"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {
    "size of a move": ("move", np.linspace(0.5, 2.0, 7)),
    "days left": ("days", np.arange(4, 41, 4)),
    "chance of up": ("up", np.linspace(0.45, 0.55, 9)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    prices = [fair_prices(**{key: v})[0][0] for v in values]
    ax.plot(values, prices, marker="o", markersize=4)
    ax.axhline(table[0][0], color="C0", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], prices[0], prices[-1]])
axes[0].set_ylabel("Fair price on day 0")
axes[0].set_ylim(0, 4)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "price at low", "price at high"]
print(pd.DataFrame(rows, columns=columns).round(3).to_string(index=False))`,
};

const fit: Cell = {
  id: "2.10/fit",
  title: "What does the past say about tomorrow?",
  prints: ["one day too early", "honest", "Size of a move"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    prices = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = np.diff(np.log(prices))
    print(f"Your file: {len(r):,} daily moves.")
else:
    # SYNTHETIC moves, not a real market: 8 years. The average move is 0
    # on every day, whatever came before. The volatility comes in waves.
    maker = np.random.default_rng(seed=24)
    z = maker.standard_normal((2, 2000))
    wave = np.zeros(2000)
    for t in range(1, 2000):
        wave[t] = 0.97 * wave[t - 1] + 0.15 * z[0, t]
    r = 0.01 * np.exp(wave - 0.38) * z[1]
    print("SYNTHETIC moves. The best guess for the next one is always 0")

five = pd.Series(r).rolling(5).sum().to_numpy()     # last five days, summed
signal = np.sign(five)                              # +1 for up, -1 for down
early = signal[5:] * r[5:]                          # already contains today
honest = signal[4:-1] * r[5:]                       # stops at yesterday
for name, gain in (("one day too early", early), ("honest", honest)):
    se = gain.std(ddof=1) / np.sqrt(len(gain))
    print(f"Rule, {name:<18} {100_000 * 250 * gain.mean():>8,.0f} a year, "
          f"{gain.mean() / se:+.1f} SE from 0")

# Average and size of the next move, given the size of the last five days
past = pd.Series(np.abs(r)).rolling(5).mean().to_numpy()[4:-1]
# np.digitize gives every day the number of its group, 0 (calmest) to 4
group = np.digitize(past, np.quantile(past, [0.2, 0.4, 0.6, 0.8]))
average = np.array([r[5:][group == g].mean() for g in range(5)])
size = np.array([r[5:][group == g].std() for g in range(5)])
error = size / np.sqrt(np.bincount(group))          # bincount: days per group
print(f"Size of a move after calm days {size[0]:.2%}, "
      f"after wild days {size[4]:.2%}")

names = ["calmest", "2", "3", "4", "wildest"]
fig, axes = plt.subplots(1, 2, figsize=(9, 3.6))
axes[0].errorbar(names, 100 * average, yerr=196 * error, fmt="o", color="C1")
axes[0].axhline(0, color="C2")
axes[0].set_ylabel("Average next move, %")
axes[1].bar(names, 100 * size, color="C1")
axes[1].axhline(100 * r.std(), color="C2")
axes[1].set_ylabel("Size of the next move (sd), %")
for ax in axes:
    ax.set_xlabel("The last five days were")
plt.tight_layout()
plt.show()`,
};

const mixture: Cell = {
  id: "2.10/mixture",
  title: "Your turn: mean_and_variance",
  code: String.raw`import numpy as np

def mean_and_variance(chance, mean, sd):
    """Each day is of one type. chance, mean and sd are lists with one
    entry for each type. Give back the mean and variance of a day."""
    raise NotImplementedError


# 90% calm days and 10% wild days, moves in percent
m, v = mean_and_variance([0.9, 0.1], [0.0, -1.0], [0.8, 3.0])
print(f"Mean {m:.2f}%, volatility {np.sqrt(v):.3f}%")`,
  check: String.raw`import numpy as np
out = mean_and_variance([0.9, 0.1], [0.0, -1.0], [0.8, 3.0])
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: return the mean and the variance.")
m, v = [float(x) for x in out]
expect(not close(m, -0.5, 1e-9), "You averaged the two types equally. Weight each one with its chance.")
expect(close(m, -0.1, 1e-9), f"The mean is 0.9 x 0 + 0.1 x (-1) = -0.1. Yours is {m:.4f}.")
expect(not close(v, 1.476, 1e-9), "That is only the average of the variances. The means differ too, and that adds the variance of the means.")
expect(not close(v, 0.09, 1e-9), "That is only the variance of the means. Add the average variance inside the types.")
expect(not close(v, 1.02**2, 1e-9) and not close(v, 1.02**2 + 0.09, 1e-9), "You averaged the standard deviations. Average the variances.")
expect(not close(v, 1.576, 1e-9), "Nearly. That is the average square. Subtract the square of the overall mean.")
expect(not close(v, np.sqrt(1.566), 1e-9), "That is the volatility. Give back the variance.")
expect(close(v, 1.566, 1e-9), f"The variance is 1.476 inside the types plus 0.09 between them, 1.566. Yours is {v:.4f}.")
m, v = mean_and_variance([0.2, 0.3, 0.5], [1.0, 2.0, 4.0], [0.0, 0.0, 0.0])
expect(close(m, 2.8, 1e-9) and close(v, 1.56, 1e-9), "It fails for three types without any spread inside. Then all the variance is between the types: 1.56.")`,
  solution: String.raw`import numpy as np

def mean_and_variance(chance, mean, sd):
    """Each day is of one type. chance, mean and sd are lists with one
    entry for each type. Give back the mean and variance of a day."""
    p, m, s = np.array(chance), np.array(mean), np.array(sd)
    overall = np.sum(p * m)                      # tower property
    inside = np.sum(p * s**2)                    # average of the variances
    between = np.sum(p * (m - overall)**2)       # variance of the averages
    return overall, inside + between


# 90% calm days and 10% wild days, moves in percent
m, v = mean_and_variance([0.9, 0.1], [0.0, -1.0], [0.8, 3.0])
print(f"Mean {m:.2f}%, volatility {np.sqrt(v):.3f}%")`,
};

export const cells = { claim, check, sensitivity, fit, mixture };
