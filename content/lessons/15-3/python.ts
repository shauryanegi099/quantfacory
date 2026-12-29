import type { Cell } from "@/lib/python/types";

const points: Cell = {
  id: "15.3/points",
  title: "Points that keep their distance",
  prints: ["0.5", "empty plots", "Halton"],
  code: String.raw`import numpy as np

PRIMES = [p for p in range(2, 140) if all(p % q for q in range(2, p))]

def one_base(n, base, first=1):
    """Write the counter in this base and mirror its digits at the point."""
    counter = np.arange(first, first + n)
    mirrored, size = np.zeros(n, dtype=np.int64), 1
    while counter.any():
        mirrored = mirrored * base + counter % base      # the last digit first
        counter = counter // base
        size *= base
    return mirrored / size

def halton(n, d, first=1):
    """n points in d dimensions, with one prime number for each dimension."""
    return np.column_stack([one_base(n, p, first) for p in PRIMES[:d]])

print("base 2:", one_base(7, 2))
print("base 3:", one_base(8, 3).round(3))

rng = np.random.default_rng(seed=15)
sets = {"random": rng.random((72, 2)), "Halton": halton(72, 2)}
for name, u in sets.items():
    # Cut the square into 8 x 9 plots and count the points in each
    plot = np.floor(u[:, 0] * 8 + 1e-9) * 9 + np.floor(u[:, 1] * 9 + 1e-9)
    print(f"{name}: {72 - len(np.unique(plot))} empty plots of 72")`,
};

const koksma: Cell = {
  id: "15.3/koksma",
  title: "The bound, and the error",
  prints: ["1024", "largest gap"],
  code: String.raw`from scipy.special import ndtri         # turns a share u into a normal number

def largest_gap(x):
    """Star discrepancy in one dimension: share of points below u, against u."""
    x, i, n = np.sort(x), np.arange(1, len(x) + 1), len(x)
    return max((i / n - x).max(), (x - (i - 1) / n).max())

def last_price(u, sigma=0.20):
    return 100 * np.exp(0.05 - sigma**2 / 2 + sigma * ndtri(u))

def put(u):
    return np.exp(-0.05) * np.maximum(100 - last_price(u), 0)

# From u = 0 to u = 1 the payoff falls from 95.12 to 0 and never rises
way = 100 * np.exp(-0.05)
rng = np.random.default_rng(seed=30)
print("              largest gap         spread points          random points")
print("     n     spread    random      bound     error      typical error")
for n in (16, 64, 256, 1000, 1024, 4096):
    u = one_base(n, 2)
    gap = largest_gap(u)
    chance = np.mean([largest_gap(rng.random(n)) for _ in range(200)])
    error = abs(put(u).mean() - 5.5735)
    print(f"{n:>6}{gap:11.5f}{chance:10.4f}{way * gap:11.4f}{error:10.4f}"
          f"{8.66 / np.sqrt(n):15.4f}")`,
};

const shifts: Cell = {
  id: "15.3/shifts",
  title: "An error bar for points that are not random",
  prints: ["usual formula", "16 shifts", "ranges that hold"],
  code: String.raw`from scipy.stats import t as student

def call(u):
    return np.exp(-0.05) * np.maximum(last_price(u) - 100, 0)

def shifted(rng, points, payoff, repeats=16):
    """One average per random shift. Each shift moves all points together."""
    results = []
    for _ in range(repeats):
        u = (points + rng.random(points.shape[1])) % 1  # over the edge, back in
        results.append(payoff(np.clip(u, 1e-15, 1 - 1e-15)).mean())
    return np.array(results)

def small_range(results):
    """95% range from a few independent results: Student t, not 1.96."""
    k = len(results)
    half = student.ppf(0.975, k - 1) * results.std(ddof=1) / np.sqrt(k)
    return results.mean(), half

points = halton(1024, 1)
x = call(points[:, 0])
print(f"1,024 points, usual formula: {x.mean():.3f} ± "
      f"{1.96 * x.std() / 32:.3f}   true error {x.mean() - 10.4506:+.3f}")

def one_column(u):
    return call(u[:, 0])

rng = np.random.default_rng(seed=16)
price, half = small_range(shifted(rng, points, one_column))
print(f"the same points, 16 shifts:  {price:.3f} ± {half:.3f}")
x = call(rng.random(16 * 1024))
print(f"16 x 1,024 random points:    {x.mean():.3f} ± "
      f"{1.96 * x.std() / np.sqrt(len(x)):.3f}")

# Does the range from 16 shifts hold what it promises?
held = 0
for _ in range(400):
    price, half = small_range(shifted(rng, points, one_column))
    held += abs(price - 10.4506) < half
print(f"\n{held / 4:.1f}% of 400 ranges that hold the price")`,
};

const order: Cell = {
  id: "15.3/order",
  title: "Which random number does what?",
  prints: ["month after month", "end first", "4,096"],
  code: String.raw`def steps(m):
    """Row k says how month k is made from the normals: one step per month."""
    return np.tril(np.ones((m, m))) / np.sqrt(m)

def end_first(m):
    """Lesson 6.7: first the end, then the middle, then middles of the halves."""
    t = np.arange(m + 1) / m
    table = np.zeros((m + 1, m))
    table[m, 0], used, gaps = 1.0, 1, [(0, m)]
    while gaps:
        a, b = gaps.pop(0)
        if b - a < 2:
            continue
        c = (a + b) // 2
        w = (t[c] - t[a]) / (t[b] - t[a])
        table[c] = (1 - w) * table[a] + w * table[b]
        table[c, used] = np.sqrt(w * (1 - w) * (t[b] - t[a]))
        used += 1
        gaps += [(a, c), (c, b)]
    return table[1:]

def average_call(u, table):
    m = len(table)
    noise = ndtri(u) @ table.T                            # the path of each row
    prices = 100 * np.exp(0.03 * np.arange(1, m + 1) / m + 0.20 * noise)
    return np.exp(-0.05) * np.maximum(prices.mean(axis=1) - 100, 0)

tables = {"month after month": steps(12), "end first": end_first(12)}
for name, a in tables.items():
    share = a.mean(axis=0)**2 / np.sum(a.mean(axis=0)**2)
    print(f"{name}: the first two numbers explain {share[:2].sum():.0%}")

print("\nError of the price, one standard deviation. Reference value 6.156")
print("     n    random    month after month    end first")
for n in (256, 1024, 4096, 16384):
    line = f"{n:>6,}{8.52 / np.sqrt(n):10.4f}"
    for a in tables.values():
        rng = np.random.default_rng(seed=12)
        runs = shifted(rng, halton(n, 12), lambda u: average_call(u, a), 40)
        line += f"{runs.std(ddof=1):17.4f}"
    print(line)`,
};

const sobol: Cell = {
  id: "15.3/sobol",
  title: "The same with SciPy",
  prints: ["Sobol", "price"],
  code: String.raw`from scipy.stats import qmc

results = []
for seed in range(16):
    points = qmc.Sobol(d=12, scramble=True, seed=seed).random_base2(m=10)
    results.append(average_call(points, end_first(12)).mean())
price, half = small_range(np.array(results))
print(f"16 scrambled Sobol sets of 1,024 points: price {price:.4f} ± {half:.4f}")`,
};

const sensitivity: Cell = {
  id: "15.3/sensitivity",
  title: "More dates, and a payoff that jumps",
  prints: ["dates", "jump"],
  code: String.raw`import matplotlib.pyplot as plt

def average_bet(u, table):
    """Pays 10 if the average ends above 100, else nothing."""
    return np.exp(-0.05) * 10 * (average_call(u, table) > 0)

counts = [1, 2, 4, 8, 16, 32]
n = 4096
gain = {}
cases = [("call, month after month", average_call, steps),
         ("call, end first", average_call, end_first),
         ("bet with a jump, end first", average_bet, end_first)]
for label, payoff, build in cases:
    gain[label] = []
    for d in counts:
        rng = np.random.default_rng(seed=44)
        a = build(d)
        runs = shifted(rng, halton(n, d), lambda u: payoff(u, a), 24)
        plain = payoff(rng.random((40_000, d)), a).std() / np.sqrt(n)
        gain[label].append(plain / runs.std(ddof=1))

print("dates                        " + "".join(f"{d:>7}" for d in counts))
fig, ax = plt.subplots(figsize=(8, 4))
for colour, (label, values) in zip(("C1", "C0", "C2"), gain.items()):
    print(f"{label:<29}" + "".join(f"{v:7.1f}" for v in values))
    ax.plot(counts, values, "o-", color=colour, label=label)
ax.axhline(1, color="grey", linestyle="--")
ax.set_xscale("log", base=2)
ax.set_yscale("log")
ax.set_xlabel("Number of dates (log scale)")
ax.set_ylabel("Random error / error of the shifts (log)")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "15.3/fit",
  title: "Days from a file in the place of a bell",
  prints: ["SYNTHETIC", "random", "shifted Halton"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    series = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = np.diff(np.log(series))
    print(f"Your file: {len(returns):,} daily log returns")
else:
    # SYNTHETIC returns, not a real market: volatility 20%, fat tails
    maker = np.random.default_rng(seed=50)
    returns = 0.20 / np.sqrt(252) * maker.standard_t(5, 1000) / np.sqrt(5 / 3)
    print("SYNTHETIC daily returns")

# Under Q a day must earn the bank rate on average. A share u picks a day
days = np.sort(returns - np.log(np.exp(returns).mean()) + 0.05 / 252)

def week_put(u):
    """Put with strike 98 over five trading days, each picked from the file."""
    day = days[np.floor(u * len(days)).astype(int)]
    paid = np.maximum(98 - 100 * np.exp(day.sum(axis=1)), 0)
    return np.exp(-0.05 * 5 / 252) * paid

n, k = 1024, 16
rng = np.random.default_rng(seed=51)
x = week_put(rng.random((n * k, 5)))
half = 1.96 * x.std(ddof=1) / np.sqrt(len(x))
print(f"{n * k:,} random points:       {x.mean():.4f} ± {half:.4f}")
price, small = small_range(shifted(rng, halton(n, 5), week_put, k))
print(f"{k} x {n:,} shifted Halton:   {price:.4f} ± {small:.4f}")
print(f"the range is {half / small:.1f} times smaller for the same work")`,
};

const exercise: Cell = {
  id: "15.3/exercise",
  title: "Your turn: van_der_corput",
  code: String.raw`import numpy as np

def van_der_corput(n, base):
    """The first n points: write 1, 2, ..., n in the given base and mirror
    the digits at the point. In base 2: 1 is 1, so 0.1 = 1/2. 2 is 10,
    so 0.01 = 1/4. 3 is 11, so 0.11 = 3/4. Give back an array."""
    raise NotImplementedError


print(van_der_corput(7, 2))`,
  check: String.raw`import numpy as np
out = van_der_corput(7, 2)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (7,), f"For n = 7 you need seven points. Yours has the shape {out.shape}.")
expect(not np.isclose(out[0], 0), "Start with the counter 1, not with 0.")
expect(not np.allclose(out, np.arange(1, 8) / 8), "These are the right points in the wrong order. The digits still have to be mirrored: 1 gives 1/2, 2 gives 1/4.")
expect(np.allclose(out, [0.5, 0.25, 0.75, 0.125, 0.625, 0.375, 0.875]), f"Base 2 should start with 0.5, 0.25, 0.75, 0.125. Yours is {out[:4].round(4)}.")
three = np.asarray(van_der_corput(9, 3), dtype=float)
expect(np.allclose(three, [1/3, 2/3, 1/9, 4/9, 7/9, 2/9, 5/9, 8/9, 1/27]), f"Base 3 should start with 1/3, 2/3, 1/9, 4/9. Yours is {three[:4].round(4)}. Does the function use its base?")
big = np.sort(np.asarray(van_der_corput(1023, 2), dtype=float))
expect(np.allclose(big, np.arange(1, 1024) / 1024), "The first 1,023 points in base 2 should be all the multiples of 1/1024, each once.")`,
  solution: String.raw`import numpy as np

def van_der_corput(n, base):
    """The first n points: write 1, 2, ..., n in the given base and mirror
    the digits at the point. In base 2: 1 is 1, so 0.1 = 1/2. 2 is 10,
    so 0.01 = 1/4. 3 is 11, so 0.11 = 3/4. Give back an array."""
    points = []
    for counter in range(1, n + 1):
        value, place = 0.0, 1 / base
        while counter:
            value += place * (counter % base)
            counter //= base
            place /= base
        points.append(value)
    return np.array(points)


print(van_der_corput(7, 2))`,
};

export const cells = { points, koksma, shifts, order, sobol, sensitivity, fit, exercise };
