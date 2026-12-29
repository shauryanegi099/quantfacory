import type { Cell } from "@/lib/python/types";

const measure: Cell = {
  id: "18.10/measure",
  title: "Limit and expected shortfall of any list of losses",
  prints: ["Hut A: limit  4, shortfall 30", "Both : limit 33, shortfall 43"],
  code: String.raw`import numpy as np
from scipy.stats import norm, t

def limit(loss, level):
    """Smallest loss x with P(loss <= x) >= level (lesson 18.9)."""
    k = int(np.ceil(level * len(loss) - 1e-9))
    return np.sort(loss)[k - 1]

def shortfall(loss, level):
    """Average of the worst part 1 - level of the outcomes."""
    q = limit(loss, level)
    return q + np.maximum(loss - q, 0).mean() / (1 - level)

a = np.array([2, 3, 2, 4, 3, 2, 3, 4, 30, 3])       # ten days, hut A
b = np.array([3, 2, 3, 2, 4, 3, 2, 3, 3, 40])       # hut B
for name, x in (("Hut A", a), ("Hut B", b), ("Both ", a + b)):
    print(f"{name}: limit {limit(x, 0.9):2}, shortfall {shortfall(x, 0.9):.0f}")

rng = np.random.default_rng(seed=1810)
z = rng.normal(size=1_000_000)
fat = rng.standard_t(4, size=1_000_000) / np.sqrt(2)
worlds = {"shares, bell curve": 10_000 * z,
          "shares, fat tails": 10_000 * fat,
          "options sold, hedged": 10_000 * (z**2 - 1)}
print("One day              limit 99%   shortfall 97.5%   shortfall 99%")
for name, x in worlds.items():
    print(f"{name:20} {limit(x, 0.99):9,.0f}   {shortfall(x, 0.975):15,.0f}"
          f"   {shortfall(x, 0.99):13,.0f}")

def normal_shortfall(level):
    return 10_000 * norm.pdf(norm.ppf(level)) / (1 - level)

print(f"Exact, bell curve    {10_000 * norm.ppf(0.99):9,.0f}   "
      f"{normal_shortfall(0.975):15,.0f}   {normal_shortfall(0.99):13,.0f}")`,
};

const check: Cell = {
  id: "18.10/check",
  title: "Two hundred thousand small worlds",
  prints: ["Worlds in which the sum is larger"],
  code: String.raw`from scipy.optimize import linprog

rng = np.random.default_rng(seed=1811)
worlds, days = 200_000, 20
# Many small days and a few large losses, different in each world
big = rng.random((2, worlds, days)) < 0.05
x = rng.integers(0, 5, (2, worlds, days)) + big * rng.integers(
    20, 100, (2, worlds, days))

def both(x, level):
    """Limit and shortfall along the last axis."""
    x = np.sort(x, axis=-1)
    k = int(np.ceil(level * x.shape[-1] - 1e-9))
    q = x[..., k - 1]
    over = np.maximum(x - q[..., None], 0).mean(axis=-1)
    return q, q + over / (1 - level)

qa, sa = both(x[0], 0.93)
qb, sb = both(x[1], 0.93)
q, s = both(x[0] + x[1], 0.93)
print("Worlds in which the sum is larger than the parts added:")
print(f"  limit      {(q > qa + qb).mean():.1%}")
print(f"  shortfall  {(s > sa + sb + 1e-9).mean():.1%}")

# The shortfall as a search: weights on the days, none above
# 1 / (1 - level) times its chance, that make the average loss largest
loss = x[0, 0] + x[1, 0]
r = linprog(-loss, A_eq=np.ones((1, days)), b_eq=[1],
            bounds=(0, 1 / days / 0.07))
print(f"One world: shortfall {s[0]:.3f}, best weights {-r.fun:.3f}")`,
};

const tests: Cell = {
  id: "18.10/tests",
  title: "Three questions to a year of results",
  prints: ["The right model", "Restless spells", "Deep breaks"],
  code: String.raw`from functools import lru_cache
from scipy.stats import binom

Z99, SHORT = norm.ppf(0.99), normal_shortfall(0.99) / 10_000

@lru_cache
def by_luck(count, n, draws=4000):
    """What a right model gives with this many breaks on n days:
    breaks within ten days of the last one, and their average depth."""
    rng = np.random.default_rng(seed=count)
    day = np.sort(rng.random((draws, n)).argsort(axis=1)[:, :count], axis=1)
    near = (np.diff(day, axis=1) <= 10).sum(axis=1)
    tail = norm.isf(0.01 * rng.random((draws, count))) / SHORT
    return near, tail.mean(axis=1)

def three_tests(loss, line, promised):
    """Chances, if the model is right, of a result at least this bad.
    loss: one number a day. line and promised: limit and shortfall."""
    broke = loss > line
    count = int(broke.sum())
    p_count = binom.sf(count - 1, len(loss), 0.01)
    if count < 2:
        return p_count, 1.0, 1.0
    near, depth = by_luck(count, len(loss))
    close_by = (np.diff(np.flatnonzero(broke)) <= 10).sum()
    deep = (loss / promised)[broke].mean()
    return p_count, (near >= close_by).mean(), (depth >= deep).mean()

def year(kind, rng, n=250):
    """Losses in units of the daily spread that the model believes in."""
    z = rng.normal(size=n)
    if kind == "The right model":
        return z
    if kind == "Spread 20% too small":
        return 1.25 * z
    if kind == "Restless spells":                # 1 day in 10, in spells
        wild, state = np.zeros(n, bool), rng.random() < 0.1
        for i in range(n):
            wild[i] = state
            state = rng.random() < (0.95 if state else 0.05 / 9)
        return np.where(wild, 1.78, 0.7) * z
    x = rng.standard_t(4, size=n) / np.sqrt(2)   # deep breaks, but the
    return x * Z99 / 2.6495                      # limit is right

rng = np.random.default_rng(seed=1812)
kinds = ["The right model", "Spread 20% too small", "Restless spells",
         "Deep breaks"]
print("Alarms at 5%, in 600 years     how many   when   how deep   breaks")
for kind in kinds:
    p, breaks = [], 0
    for _ in range(600):
        x = year(kind, rng)
        breaks += (x > Z99).sum()
        p.append(three_tests(x, np.full(250, Z99), np.full(250, SHORT)))
    alarm = (np.array(p) <= 0.05).mean(axis=0)
    print(f"{kind:28} {alarm[0]:10.0%} {alarm[1]:6.0%} {alarm[2]:10.0%}"
          f"   {breaks / 600:6.1f}")`,
};

const sensitivity: Cell = {
  id: "18.10/sensitivity",
  title: "How long until a wrong limit is found out?",
  prints: ["days until"],
  code: String.raw`import matplotlib.pyplot as plt

def power(days, p, true):
    """Chance that a test at 5% finds the true chance of a break."""
    line = binom.isf(0.05, days, p) + 1     # alarm from this many breaks
    return binom.sf(line - 1, days, true)

print("limit   true chance   days until 90% of wrong limits are found")
n = np.arange(50, 6001, 5)
for p in (0.01, 0.025, 0.05):
    for times in (1.5, 2, 3):
        weak = np.flatnonzero(power(n, p, times * p) < 0.9)
        first = n[weak[-1] + 1]             # from here on always 90%
        print(f"{1 - p:5.1%}   {times * p:11.2%}   {first:6}  "
              f"({first / 250:.1f} years)")

days = np.arange(50, 2001, 10)
for p, colour in ((0.01, "C1"), (0.025, "C0"), (0.05, "C2")):
    plt.plot(days / 250, 100 * power(days, p, 2 * p), colour,
             label=f"{1 - p:.1%} limit")
plt.axhline(90, color="C4", ls="--", lw=1)
plt.xlabel("Years of daily results")
plt.ylabel("Chance to find it, %")
plt.title("The true chance of a break is twice the promised one")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "18.10/fit",
  title: "Two limits on the synthetic record of lesson 18.9",
  prints: ["SYNTHETIC record", "sorted 250 days", "last 20 days"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=3)              # SYNTHETIC, 2,000 days
wild = np.zeros(2000, bool)
for start in (600, 1150, 1700):
    wild[start:start + 60] = True
loss = 10_000 * rng.normal(size=2000) * np.where(wild, 2.5, 0.8)

ahead = np.arange(250, 2000)                     # days that are tested
line, promised = {}, {}
past = np.array([np.sort(loss[i - 250:i]) for i in ahead])
line["sorted 250 days"] = past[:, 247]
promised["sorted 250 days"] = np.array(
    [shortfall(row, 0.99) for row in past])
spread = np.array([loss[i - 20:i].std() for i in ahead])
line["last 20 days"] = Z99 * spread
promised["last 20 days"] = SHORT * spread

print(f"SYNTHETIC record, {len(ahead)} tested days, "
      f"{0.01 * len(ahead):.1f} breaks promised")
print("Limit from        breaks  in restless days   how many    when   deep")
for name in line:
    p = three_tests(loss[ahead], line[name], promised[name])
    broke = loss[ahead] > line[name]
    print(f"{name:16} {broke.sum():7} {(broke & wild[ahead]).sum():17}"
          f"   {p[0]:8.4f} {p[1]:7.4f} {p[2]:6.4f}")

fig, axes = plt.subplots(2, 1, sharex=True, figsize=(7, 5))
for ax, name in zip(axes, line):
    broke = loss[ahead] > line[name]
    ax.plot(ahead, loss[ahead] / 1000, color="C4", lw=0.5)
    ax.plot(ahead, line[name] / 1000, "C0", lw=1.5, label=f"limit, {name}")
    ax.plot(ahead[broke], loss[ahead][broke] / 1000, "o", color="C1", ms=4)
    ax.set_ylabel("Loss, thousands")
    ax.legend(loc="upper left")
axes[1].set_xlabel("Day of the record")
plt.show()`,
};

const yours: Cell = {
  id: "18.10/yours",
  title: "Your turn: breaks in a row",
  code: String.raw`from math import comb

def pairs_chance(n, breaks, pairs):
    """Chance of at least this many pairs of breaks on days in a row, if
    the breaks lie at random on n days (every placement equally likely)."""
    # your code here
    raise NotImplementedError

print(pairs_chance(250, 7, 2))`,
  check: String.raw`from itertools import combinations

def brute(n, breaks, pairs):
    hits = total = 0
    for days in combinations(range(n), breaks):
        total += 1
        hits += sum(b - a == 1 for a, b in zip(days, days[1:])) >= pairs
    return hits / total

out = pairs_chance(250, 7, 0)
expect(out is not None, "pairs_chance gives nothing back. Does it end with a return line?")
expect(close(out, 1, 1e-12), "At least 0 pairs is certain")
for case in ((10, 3, 1), (12, 4, 2), (14, 5, 3), (9, 4, 1), (15, 2, 1)):
    expect(close(pairs_chance(*case), brute(*case), 1e-9),
           f"{case}: listing all placements gives {brute(*case):.4f}. "
           "With j pairs the breaks form (breaks - j) blocks")
expect(close(pairs_chance(6, 6, 5), 1, 1e-12),
       "Six breaks on six days always make five pairs")`,
  solution: String.raw`from math import comb

def pairs_chance(n, breaks, pairs):
    good = 0
    for j in range(pairs, breaks):          # j pairs make breaks - j blocks
        blocks = breaks - j
        inside = comb(breaks - 1, blocks - 1)     # sizes of the blocks
        places = comb(n - breaks + 1, blocks)     # gaps between quiet days
        good += inside * places
    return good / comb(n, breaks)

print(pairs_chance(250, 7, 2))`,
};

export const cells = { measure, check, tests, sensitivity, fit, yours };
