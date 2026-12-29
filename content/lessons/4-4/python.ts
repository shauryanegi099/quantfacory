import type { Cell } from "@/lib/python/types";

const cushion: Cell = {
  id: "4.4/cushion",
  title: "One week in a share that can jump",
  prints: ["Weeks with a jump:           3.8%", "the normal curve says"],
  code: String.raw`import numpy as np

week = 7 / 365                      # in years

def moves(years, rate=2.0, mean=-0.04, sd=0.03, calm=0.15,
          paths=400_000, seed=44):
    """Log moves over a time span, and the number of jumps on each path.

    rate: jumps a year. mean, sd: of one log jump. calm: yearly
    volatility of the ordinary moves in between.
    """
    rng = np.random.default_rng(seed=seed)
    N = rng.poisson(rate * years, paths)
    # N independent jumps add up to N * mean, and their variances add too
    jumps = N * mean + np.sqrt(N) * sd * rng.standard_normal(paths)
    ordinary = calm * np.sqrt(years) * rng.standard_normal(paths)
    return ordinary + jumps, N

R, N = moves(week)
typical = R.std()
cushion = 3 * typical
over = np.mean(R < -cushion)

print(f"Weeks with a jump:           {np.mean(N > 0):.1%}")
print(f"Typical move in a week:      {typical:.2%}")
print(f"Cushion, 3 typical moves:    {cushion:.2%}")
print(f"Weeks that lose more:        {over:.2%}")
print("the normal curve says        0.13%")
print(f"Average loss in those weeks: {-R[R < -cushion].mean():.1%}")`,
};

const check: Cell = {
  id: "4.4/check",
  title: "Three facts about the process",
  prints: ["Check 1", "exact 0.1658", "exact 0.6762", "Check 3"],
  code: String.raw`# Check 1: average and variance over a year against the formulas
R, N = moves(1.0)
n = len(R)
exact_mean = 2 * (-0.04)
exact_sd = np.sqrt(0.15**2 + 2 * (0.04**2 + 0.03**2))
z = (R.mean() - exact_mean) / (R.std() / np.sqrt(n))
print(f"Check 1. Average {R.mean():.4f}, exact {exact_mean:.4f}, {z:+.1f} SE")
print(f"         Spread  {R.std():.4f}, exact {exact_sd:.4f}")

# Check 2: the fire station. 14 calls fall at random in a week.
rng = np.random.default_rng(seed=4)
trials = 100_000
calls = np.sort(rng.random((trials, 14)) * 168, axis=1)      # hours
close = np.diff(calls, axis=1).min(axis=1) < 1
exact = 1 - (1 - 13 / 168)**14
z = (close.mean() - exact) / np.sqrt(exact * (1 - exact) / trials)
print(f"Check 2. Two within an hour {close.mean():.4f}, "
      f"exact {exact:.4f}, {z:+.1f} SE")

# Check 3: lay exponential gaps end to end. Is the count Poisson?
times = rng.exponential(1 / 2, (trials, 40)).cumsum(axis=1)  # days
counts = (times <= 7).sum(axis=1)
print(f"Check 3. Calls a week: average {counts.mean():.2f}, "
      f"variance {counts.var():.2f}, both should be 14")`,
};

const sensitivity: Cell = {
  id: "4.4/sensitivity",
  title: "What makes a bad week likely?",
  prints: ["average jump", "Horizon", "times as often"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {
    "jumps a year": ("rate", np.linspace(0.5, 6, 7)),
    "average jump": ("mean", np.linspace(-0.08, 0.0, 7)),
    "spread of a jump": ("sd", np.linspace(0.0, 0.06, 7)),
    "ordinary volatility": ("calm", np.linspace(0.08, 0.30, 7)),
}
rows = []
fig, axes = plt.subplots(1, 4, figsize=(11, 3), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    bad = [100 * np.mean(moves(week, **{key: v})[0] < -0.05) for v in values]
    ax.plot(values, bad, marker="o", markersize=4, color="C1")
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], bad[0], bad[-1]])
axes[0].set_ylabel("Weeks that lose over 5%, in %")
plt.tight_layout()
plt.show()
names = ["input", "low", "high", "at low, %", "at high, %"]
print(pd.DataFrame(rows, columns=names).round(2).to_string(index=False))

# How far do jumps lift the tail above a normal curve with the same spread?
print()
for days in (7, 30, 90, 365, 3650):
    R, _ = moves(days / 365)
    share = np.mean(R < R.mean() - 3 * R.std())
    print(f"Horizon {days:>4} days: a loss beyond 3 standard deviations "
          f"{share / 0.00135:.1f} times as often")`,
};

const fit: Cell = {
  id: "4.4/fit",
  title: "Finding the jumps in ten years of prices",
  prints: ["SYNTHETIC", "Jumps a year", "within 5 days"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = np.diff(np.log(prices))
    print(f"Your file: {len(r):,} daily moves")
else:
    # SYNTHETIC, not a real market: 10 years of days. Every jump makes more
    # jumps likely for some days. The model we fit does not know that.
    maker = np.random.default_rng(seed=21)
    r = 0.15 / np.sqrt(252) * maker.standard_normal(2520)
    extra, true_jumps = 0.0, 0
    for t in range(2520):
        if maker.random() < 3 / 252 + extra:
            r[t] += -0.04 + 0.03 * maker.standard_normal()
            true_jumps += 1
            extra += 0.10
        extra *= 0.8
    print(f"SYNTHETIC: 10 years with {true_jumps} true jumps")

years = len(r) / 252
# The size of an ordinary day, from the middle of the data. Jumps hardly
# touch the median, while they would blow up the standard deviation.
ordinary = np.median(np.abs(r - np.median(r))) / 0.6745
day = np.flatnonzero(np.abs(r - np.median(r)) > 4 * ordinary)
size = r[day]
n = len(day)
rate = n / years
print(f"Ordinary volatility {ordinary * np.sqrt(252):.1%}, "
      f"moves beyond 4 ordinary days: {n}")
print(f"Jumps a year  {rate:.1f} ± {1.96 * np.sqrt(n) / years:.1f}")
print(f"Average jump  {size.mean():.1%} "
      f"± {1.96 * size.std(ddof=1) / np.sqrt(n):.1%}")

# Is a steady rate enough? Count gaps of up to 5 trading days.
gaps = np.diff(day)
expected = (n - 1) * (1 - np.exp(-rate * 5 / 252))
print(f"Gaps within 5 days: {np.sum(gaps <= 5)}, "
      f"a steady rate gives {expected:.1f} ± {1.96 * expected**0.5:.1f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
axes[0].plot(100 * r, color="C0", linewidth=0.5)
axes[0].plot(day, 100 * size, "o", color="C1", markersize=4)
axes[0].set_xlabel("Day")
axes[0].set_ylabel("Daily move, %")
x = np.arange(0, 201)
axes[1].step(np.sort(gaps), 1 - np.arange(1, n) / (n - 1), where="post",
             color="C1", label="Record")
axes[1].plot(x, np.exp(-rate * x / 252), color="C2", label="Steady rate")
axes[1].set_xlim(0, 200)
axes[1].set_xlabel("Days since the last jump")
axes[1].set_ylabel("Share of gaps that are longer")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const arrivals: Cell = {
  id: "4.4/arrivals",
  title: "Your turn: arrival_times",
  code: String.raw`import numpy as np

def arrival_times(rate, end, rng):
    """The times of all events of a Poisson process between 0 and end,
    in order. 'rate' events come in one unit of time, on average."""
    raise NotImplementedError


rng = np.random.default_rng(seed=1)
print("Calls in one week, in days:")
print(arrival_times(2, 7, rng).round(2))`,
  check: String.raw`import numpy as np
rng = np.random.default_rng(12)
one = arrival_times(3.0, 10.0, rng)
expect(one is not None, "arrival_times gives nothing back. Does it end with a return line?")
runs = [np.asarray(arrival_times(3.0, 10.0, rng), dtype=float) for _ in range(1500)]
counts = np.array([len(x) for x in runs])
pooled = np.concatenate(runs)
expect(pooled.max() <= 10.0, f"One event comes at {pooled.max():.2f}, after the end at 10. Leave out the times that are too late.")
ordered = all(np.all(np.diff(x) >= 0) for x in runs)
expect(ordered or counts.var() == 0 or pooled.mean() > 2, "The numbers are not in order and all are small. Did you give back the waiting times? Add them up to get the times of the events.")
expect(ordered, "The times are not in order. Sort them, or build them up by adding one waiting time after the other.")
expect(abs(counts.mean() - 10 / 3) > 0.5, "About 3 events in 10 units of time, and it should be 30. rng.exponential wants the average wait, which is 1 / rate.")
expect(counts.var() > 1, "Every run has the same number of events. In a Poisson process the number itself is random.")
expect(abs(counts.mean() - 30) < 0.6, f"With a rate of 3, a stretch of 10 should hold 30 events on average. Yours holds {counts.mean():.1f}.")
expect(abs(counts.var() - 30) < 6, f"The variance of the count should be 30 as well. Yours is {counts.var():.1f}. Are the waiting times exponential?")
expect(abs(pooled.mean() - 5) < 0.12, f"Events should be spread evenly over the stretch, with an average time of 5. Yours is {pooled.mean():.2f}.")`,
  solution: String.raw`import numpy as np

def arrival_times(rate, end, rng):
    """The times of all events of a Poisson process between 0 and end,
    in order. 'rate' events come in one unit of time, on average."""
    times = []
    t = rng.exponential(1 / rate)          # the first wait
    while t <= end:
        times.append(t)
        t += rng.exponential(1 / rate)     # the next wait starts here
    return np.array(times)


rng = np.random.default_rng(seed=1)
print("Calls in one week, in days:")
print(arrival_times(2, 7, rng).round(2))`,
};

export const cells = { cushion, check, sensitivity, fit, arrivals };
