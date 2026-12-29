import type { Cell } from "@/lib/python/types";

const slips: Cell = {
  id: "3.7/slips",
  title: "How sure is a median?",
  prints: ["Median  25.0", "21 to 44", "s / √n says 4.68"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=7)
times = np.array([18, 21, 22, 24, 25, 27, 31, 44, 62.0])   # minutes

def bootstrap(data, statistic, draws=10_000):
    """The statistic of many new samples, drawn from the data."""
    n = len(data)
    picks = rng.integers(0, n, size=(draws, n))   # n slips for each draw
    return statistic(data[picks], axis=1)

for name, statistic in [("Median", np.median), ("Average", np.mean)]:
    stars = bootstrap(times, statistic)
    low, high = np.quantile(stars, [0.025, 0.975])
    print(f"{name:7} {statistic(times):.1f}, standard error {stars.std():.2f}, "
          f"95% range {low:.0f} to {high:.0f}")
print(f"For the average, s / √n says {times.std(ddof=1) / 3:.2f}")`,
};

const check: Cell = {
  id: "3.7/check",
  title: "Three checks of the bootstrap",
  prints: ["Check 1. Exact 4.414", "Check 2. Median is 25: exact 0.269", "Check 3. 50 deliveries"],
  code: String.raw`from scipy.stats import binom

rng = np.random.default_rng(seed=21)
# Check 1: for an average the answer is known, the spread of the slips / √n
draws = 10_000
stars = bootstrap(times, np.mean, draws)
exact = times.std() / 3
noise = exact / np.sqrt(2 * draws)
print(f"Check 1. Exact {exact:.3f}, simulated {stars.std():.3f}, "
      f"{(stars.std() - exact) / noise:+.1f} noise units apart")

# Check 2: the median of nine draws is at most the k-th value when
# five or more of the draws come from the lowest k values
below = 1 - binom.cdf(4, 9, np.arange(10) / 9)
chance = np.diff(below)
share = np.mean(bootstrap(times, np.median, draws) == 25)
print(f"Check 2. Median is 25: exact {chance[4]:.3f}, simulated {share:.3f}")

# Check 3: does the 95% range keep its promise? Deliveries from a world
# we know, with a long right tail: 25 minutes times exp(normal)
truth = 25 * np.exp(0.5**2 / 2)                   # its true average, 28.3
for n in (9, 50):
    hits = 0
    for _ in range(1_000):
        data = 25 * np.exp(0.5 * rng.standard_normal(n))
        stars = bootstrap(data, np.mean, 400)
        low, high = np.quantile(stars, [0.025, 0.975])
        hits += low <= truth <= high
    print(f"Check 3. {n:2} deliveries: the range holds the true average in "
          f"{hits / 1_000:.0%} of worlds")`,
};

const sensitivity: Cell = {
  id: "3.7/sensitivity",
  title: "How long should a block be?",
  prints: ["Single days find 33%", "Blocks of 20 find"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=22)
def block_picks(n, block, draws):
    """Which days to take for new series of n days, laid in blocks."""
    pieces = int(np.ceil(n / block))
    starts = rng.integers(0, n, size=(draws, pieces))
    days = starts[:, :, None] + np.arange(block)   # a start and the next days
    return days.reshape(draws, -1)[:, :n] % n      # past the end: go to day 0

def linked(records, n, keep=0.8):
    """Series with average 0 and spread 1. Each day keeps 80% of the last."""
    x = rng.standard_normal((records, n))
    for i in range(1, n):
        x[:, i] = keep * x[:, i - 1] + np.sqrt(1 - keep**2) * x[:, i]
    return x

n = 250
truth = linked(20_000, n).mean(axis=1).std()       # from 20,000 records
records = linked(120, n)
lengths = [1, 2, 5, 10, 20, 40, 80, 125]
found = np.array([[x[block_picks(n, b, 200)].mean(axis=1).std() / truth
                   for x in records] for b in lengths])
print(f"True standard error of the average: {truth:.3f}")
print(f"Single days find {found[0].mean():.0%} of it")
print(f"Blocks of 20 find {found[4].mean():.0%}, blocks of 125 find "
      f"{found[7].mean():.0%}")

fig, ax = plt.subplots()
low, high = np.quantile(found, [0.1, 0.9], axis=1)
ax.fill_between(lengths, low, high, color="C1", alpha=0.2,
                label="8 records in 10")
ax.plot(lengths, found.mean(axis=1), "o-", color="C1", label="Average record")
ax.axhline(1, color="C2", label="Truth")
ax.set_xscale("log")
ax.set_xticks(lengths, [str(b) for b in lengths])
ax.set_ylim(0, 1.5)
ax.set_xlabel("Days in a block")
ax.set_ylabel("Error found / true error")
ax.legend(loc="lower right")
plt.show()`,
};

const fit: Cell = {
  id: "3.7/fit",
  title: "Error bars for a volatility and a Sharpe ratio",
  prints: ["Volatility", "Sharpe", "Worst day"],
  code: String.raw`import os
import pandas as pd

def made_up_returns(worlds, days, maker):
    """SYNTHETIC daily returns in %, with calm and wild spells."""
    mood = 0.5 * maker.standard_normal(worlds)
    out = np.empty((worlds, days))
    for i in range(days):
        z, new = maker.standard_normal((2, worlds))
        out[:, i] = 0.05 + 1.25 * np.exp(mood - 0.25) * z
        mood = 0.95 * mood + 0.5 * np.sqrt(1 - 0.95**2) * new
    return out

def volatility(r, axis):
    return np.sqrt(252) * r.std(axis=axis)

def sharpe(r, axis):
    return np.sqrt(252) * r.mean(axis=axis) / r.std(axis=axis)

maker = np.random.default_rng(seed=8)
own_file = os.path.exists("prices.csv")
if own_file:
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = 100 * np.diff(np.log(prices))
    print(f"Your file: {len(returns):,} returns, taken as one per trading day")
else:
    returns = made_up_returns(1, 1_500, maker)[0]
    print("SYNTHETIC returns, 1,500 days with calm and wild spells")

n = len(returns)
rng = np.random.default_rng(seed=23)
single = returns[rng.integers(0, n, size=(1_000, n))]
blocks = returns[block_picks(n, 50, 1_000)]
for name, statistic in [("Volatility, %", volatility), ("Sharpe ratio", sharpe)]:
    one, many = statistic(single, 1).std(), statistic(blocks, 1).std()
    line = (f"{name:14}{statistic(returns, 0):6.2f}   error with single days "
            f"{one:.2f}, blocks {many:.2f}")
    if not own_file:                      # we can repeat the made-up world
        worlds = made_up_returns(1_000, n, maker)
        line += f", true {statistic(worlds, 1).std():.2f}"
    print(line)

# What no bootstrap can show: a day worse than any in the record
print(f"Worst day {returns.min():.1f}%, worst in 1,000 new series "
      f"{blocks.min():.1f}%")`,
};

const gap: Cell = {
  id: "3.7/gap",
  title: "Your turn: gap_draws",
  code: String.raw`import numpy as np

def gap_draws(a, b, draws, rng):
    """Bootstrap the difference of two Sharpe ratios, a minus b.

    a and b hold the daily returns of two funds on the SAME days.
    In each draw, take len(a) days with replacement and use these
    days for both funds. A daily Sharpe ratio is average / spread.
    Multiply it by the root of 252 to get the yearly one.
    Return an array with one difference for each draw.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=1)
market = rng.standard_normal(1260)
a = 0.06 + market + 0.3 * rng.standard_normal(1260)
b = 0.03 + market + 0.3 * rng.standard_normal(1260)
print(np.quantile(gap_draws(a, b, 2_000, rng), [0.025, 0.975]))`,
  check: String.raw`import numpy as np
_r = np.random.default_rng(3)
_m = _r.standard_normal(1000)
_a = 0.09 + _m + 0.25 * _r.standard_normal(1000)
_b = 0.02 + _m + 0.25 * _r.standard_normal(1000)
def _ratio(v): return np.sqrt(252) * v.mean() / v.std()
_gap = _ratio(_a) - _ratio(_b)
_out = gap_draws(_a.copy(), _b.copy(), 1500, np.random.default_rng(4))
expect(_out is not None, "gap_draws gives nothing back. Does it end with a return line?")
expect(np.shape(_out) == (1500,), f"Return one number for each draw, 1500 here. Yours has shape {np.shape(_out)}.")
_out = np.asarray(_out, dtype=float)
_mean, _sd = _out.mean(), _out.std()
expect(_sd > 1e-9, "All draws are equal. Did you draw with replacement?")
expect(not close(_mean * np.sqrt(252), _gap, 0.06), "These are daily Sharpe ratios. Multiply them by the root of 252.")
expect(not close(_mean, -_gap, 0.06), "The sign is the wrong way round. Take a minus b.")
expect(close(_mean, _gap, 0.06), f"The draws should lie around {_gap:.2f}, the measured difference. Yours lie around {_mean:.2f}.")
expect(_sd < 0.45, f"Your draws have a spread of {_sd:.2f}, and it should be near 0.17. You drew different days for the two funds. Draw the days once and use them for both.")
expect(0.13 < _sd < 0.21, f"The spread of the draws should be near 0.17. Yours is {_sd:.2f}. Does each draw take as many days as the record has?")`,
  solution: String.raw`import numpy as np

def gap_draws(a, b, draws, rng):
    """Bootstrap the difference of two Sharpe ratios, a minus b.

    a and b hold the daily returns of two funds on the SAME days.
    In each draw, take len(a) days with replacement and use these
    days for both funds. A daily Sharpe ratio is average / spread.
    Multiply it by the root of 252 to get the yearly one.
    Return an array with one difference for each draw.
    """
    days = rng.integers(0, len(a), size=(draws, len(a)))
    new_a, new_b = a[days], b[days]              # the same days for both
    ratio_a = new_a.mean(axis=1) / new_a.std(axis=1)
    ratio_b = new_b.mean(axis=1) / new_b.std(axis=1)
    return np.sqrt(252) * (ratio_a - ratio_b)


rng = np.random.default_rng(seed=1)
market = rng.standard_normal(1260)
a = 0.06 + market + 0.3 * rng.standard_normal(1260)
b = 0.03 + market + 0.3 * rng.standard_normal(1260)
print(np.quantile(gap_draws(a, b, 2_000, rng), [0.025, 0.975]))`,
};

export const cells = { slips, check, sensitivity, fit, gap };
