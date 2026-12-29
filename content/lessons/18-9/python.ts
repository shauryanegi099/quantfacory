import type { Cell } from "@/lib/python/types";

const ways: Cell = {
  id: "18.9/three-ways",
  title: "One limit, three ways",
  prints: ["shares", "options sold and hedged"],
  code: String.raw`import math
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(seed=189)
LEVEL = 0.99

def var_history(losses, level):
    """The smallest loss that a share 'level' of the record stays at or below."""
    k = math.ceil(level * len(losses) - 1e-9)     # place, from the smallest
    return np.sort(losses)[k - 1]

# Loss of today's position for a move of x percent (minus sign: a loss is bad)
positions = {
    "shares for 1,000,000":    (lambda x: -10_000 * x, -10_000),
    "options sold and hedged": (lambda x: 10_000 * (x**2 - 1), 0),
}
# SYNTHETIC record: 500 daily moves in percent, bell curve with spread 1
moves = rng.normal(0.0, 1.0, 500)
sd = moves.std(ddof=1)
print(f"SYNTHETIC record of {len(moves)} days, spread {sd:.3f}%")
print(f"{'99% Value at Risk':25} {'history':>9} {'formula':>9} "
      f"{'simulation':>11}")
for name, (loss, slope) in positions.items():
    history = var_history(loss(moves), LEVEL)     # past moves, today's position
    formula = abs(slope) * sd * norm.ppf(LEVEL)   # straight line, bell curve
    draws = rng.normal(0.0, sd, 200_000)          # invented moves
    simulated = var_history(loss(draws), LEVEL)
    print(f"{name:25} {history:9,.0f} {formula:9,.0f} {simulated:11,.0f}")`,
};

const check: Cell = {
  id: "18.9/check",
  title: "Against the exact numbers, and how much the limit shakes",
  prints: ["Exact", "from sorted losses", "from the formula", "beyond the worst day"],
  code: String.raw`from scipy.stats import chi2

rng = np.random.default_rng(seed=190)
z = norm.ppf(LEVEL)
print(f"Exact, spread 1%: shares {10_000 * z:,.0f}, "
      f"hedged options {10_000 * (chi2.ppf(LEVEL, 1) - 1):,.0f}")

# 20,000 records of n days. The position is shares, the truth is 23,263.
n = 250
records = 10_000 * rng.standard_normal((20_000, n))
k = math.ceil(LEVEL * n - 1e-9)
sorted_way = np.partition(records, k - 1, axis=1)[:, k - 1]
formula_way = z * records.std(axis=1, ddof=1)
by_theory = 10_000 * math.sqrt(LEVEL * (1 - LEVEL) / n) / norm.pdf(z)

print(f"\nStandard error of a limit from {n} days")
print(f"  from sorted losses  {sorted_way.std():7,.0f}   "
      f"long-record formula {by_theory:7,.0f}")
print(f"  from the formula    {formula_way.std():7,.0f}   "
      f"long-record formula {10_000 * z / math.sqrt(2 * n):7,.0f}")
worst = records.max(axis=1)
print(f"Truth beyond the worst day of the record: "
      f"{np.mean(worst < 10_000 * z):.1%} of records, exact {LEVEL**n:.1%}")`,
};

const sensitivity: Cell = {
  id: "18.9/ten-days",
  title: "From one day to ten: when does the square root work?",
  prints: ["independent, bell curve", "hedged options"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=194)

def worlds(days, count, rng):
    """SYNTHETIC daily losses, rows are periods, columns are days."""
    z = rng.standard_normal((count, days))
    echo = np.empty_like(z)                       # each day remembers 20%
    echo[:, 0] = z[:, 0]
    for t in range(1, days):
        echo[:, t] = 0.2 * echo[:, t - 1] + math.sqrt(1 - 0.04) * z[:, t]
    whole = rng.random((count, 1)) < 0.1          # one period in ten is wild
    turn = np.zeros((count, days), bool)          # calm today, may turn wild
    for t in range(1, days):
        turn[:, t] = turn[:, t - 1] | (rng.random(count) < 0.02)
    return {
        "independent, bell curve": z,
        "independent, fat tails": rng.standard_t(4, (count, days)) / 2**0.5,
        "each day keeps 20% of the last": echo,
        "wild for the whole time, or not": z * np.where(whole, 2.3, 0.7),
        "calm today, may turn wild": z * np.where(turn, 2.3, 0.7),
        "independent, average gain 0.1": z - 0.1,
        "hedged options, sold": z**2 - 1,
    }

horizons = np.arange(1, 11)
plt.figure(figsize=(8, 3.8))
print("Ten-day limit divided by root 10 times the one-day limit")
styles = ["C0-", "C1-", "C2-", "C3-", "C4-", "C0--", "C1--"]
for (name, x), style in zip(worlds(10, 60_000, rng).items(), styles):
    total = np.cumsum(x, axis=1)
    limit = np.quantile(total, LEVEL, axis=0)
    ratio = limit / (np.sqrt(horizons) * limit[0])
    print(f"  {name:32} {ratio[-1]:.2f}")
    plt.plot(horizons, ratio, style, marker="o", markersize=3, label=name)
plt.axhline(1, color="C4", linewidth=1)
plt.xlabel("Days")
plt.ylabel("True limit / square-root rule")
plt.legend(fontsize=8)
plt.show()`,
};

const fit: Cell = {
  id: "18.9/fit",
  title: "Live with the limit for seven years",
  prints: ["Expected", "sorted, last 250 days", "95% range"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC results of 2,000 days: calm, with three wild spells of 60 days
rng = np.random.default_rng(seed=3)
days = 2000
wild = np.zeros(days, bool)
for start in (600, 1150, 1700):
    wild[start:start + 60] = True
loss = 10_000 * rng.standard_normal(days) * np.where(wild, 2.5, 0.8)

window = 250
sorted_way, formula, fast = np.full((3, days), np.nan)
recent = np.mean(loss[:window] ** 2)
for t in range(window, days):                     # only days before day t
    past = loss[t - window:t]
    sorted_way[t] = var_history(past, LEVEL)
    formula[t] = norm.ppf(LEVEL) * past.std(ddof=1)
    fast[t] = norm.ppf(LEVEL) * math.sqrt(recent)
    recent = 0.94 * recent + 0.06 * loss[t] ** 2  # forgets in some weeks

test = np.arange(window, days)
print(f"Expected: {0.01 * len(test):.1f} exceptions in {len(test)} days")
for name, limit in [("sorted, last 250 days", sorted_way),
                    ("formula, last 250 days", formula),
                    ("formula, last weeks", fast)]:
    over = loss[test] > limit[test]
    print(f"  {name:23} {over.sum():3} exceptions, "
          f"{(over & wild[test]).sum():2} of them on the 180 wild days")

def redraw(block, times=2000):
    """99% loss of redrawn records, made of blocks of days in a row."""
    starts = rng.integers(0, days, (times, days // block))
    index = (starts[:, :, None] + np.arange(block)) % days
    return np.quantile(loss[index].reshape(times, -1), LEVEL, axis=1)

print(f"\n99% loss of the whole record: {var_history(loss, LEVEL):,.0f}")
for block in (1, 50):
    low, high = np.quantile(redraw(block), [0.025, 0.975])
    print(f"  95% range with blocks of {block:2} days: {low:,.0f} to {high:,.0f}")

plt.figure(figsize=(9, 3.6))
plt.plot(loss, ".", color="C4", markersize=2)
plt.plot(sorted_way, color="C1", label="sorted, last 250 days")
plt.plot(fast, color="C0", linewidth=1, label="formula, last weeks")
plt.xlabel("Day")
plt.ylabel("Loss")
plt.legend()
plt.show()`,
};

const historical: Cell = {
  id: "18.9/historical-var",
  title: "Your turn: historical_var",
  code: String.raw`import math
import numpy as np

def historical_var(pnl, level):
    """Value at Risk from past results.

    pnl:   array of daily results in money, a gain is positive
    level: for example 0.99
    Give back the smallest loss level x such that at least a share 'level' of
    the days has a loss of x or less. A positive answer is a loss.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=3)
pnl = 10_000 * rng.standard_normal(250)
print(f"{historical_var(pnl, 0.99):,.0f}")
print(f"{historical_var(pnl, 0.95):,.0f}")`,
  check: String.raw`import numpy as np
_r = np.random.default_rng(5)
_x = np.where(_r.random(250) < 0.5, 1.0, 1.7) * _r.normal(2.0, 10.0, 250)
_before = _x.copy()
_s = np.sort(-_x)
_v = historical_var(_x, 0.99)
expect(_v is not None, "historical_var gives nothing back. Does it end with a return line?")
expect(np.ndim(_v) == 0, "Give back one number.")
expect(not close(_v, -_s[247], 1e-9), "The sign is turned round. A loss has to come out positive.")
expect(not close(_v, np.sort(_x)[247], 1e-9), "That is the third-best day. The pnl counts gains as positive, so turn its sign first.")
expect(not close(_v, np.quantile(-_x, 0.99), 1e-9), "np.quantile draws a line between two days. The definition wants a loss that is in the record: place ceil(0.99 * 250) = 248 from the smallest.")
expect(not close(_v, _s[248], 1e-9), "That is the second-worst day. Python counts from 0, so place 248 has the index 247.")
expect(not close(_v, _s[246], 1e-9), "That is the fourth-worst day. Only 247 of 250 days are at or below it, which is 98.8%.")
expect(close(_v, _s[247], 1e-9), f"For this record the third-worst day is the answer, {_s[247]:.3f}. Yours is {float(_v):.3f}.")
expect(close(historical_var(_x, 0.95), _s[237], 1e-9), "At 95% the place is ceil(237.5) = 238. Round up, not down.")
expect(not close(historical_var(np.arange(1.0, 101.0), 0.99), -1.0, 1e-9), "For 100 days at 99% the place is exactly 99, the second-worst day. You took the worst one.")
expect(close(historical_var(np.arange(1.0, 101.0), 0.99), -2.0, 1e-9), "A record with gains only has a negative Value at Risk. Do not cut it off at zero.")
expect(close(historical_var(np.array([-100.0] + [0.0] * 99), 0.99), 0.0, 1e-9), "One loss of 100 in 100 days: 99% of the days have a loss of 0 or less, so the answer is 0.")
expect(np.array_equal(_x, _before), "Your function changes the array that it was given. Use np.sort, not pnl.sort().")`,
  solution: String.raw`import math
import numpy as np

def historical_var(pnl, level):
    """Value at Risk from past results.

    pnl:   array of daily results in money, a gain is positive
    level: for example 0.99
    Give back the smallest loss level x such that at least a share 'level' of
    the days has a loss of x or less. A positive answer is a loss.
    """
    losses = np.sort(-np.asarray(pnl))
    place = math.ceil(level * len(losses) - 1e-9)
    return losses[place - 1]


rng = np.random.default_rng(seed=3)
pnl = 10_000 * rng.standard_normal(250)
print(f"{historical_var(pnl, 0.99):,.0f}")
print(f"{historical_var(pnl, 0.95):,.0f}")`,
};

export const cells = { ways, check, sensitivity, fit, historical };
