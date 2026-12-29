import type { Cell } from "@/lib/python/types";

const index: Cell = {
  id: "9.3/index",
  title: "An index, one day",
  prints: ["The index goes from 2000.00 to 1982.00: -0.90%", "With equal weights: +0.83%"],
  code: String.raw`import numpy as np
import pandas as pd

names = list("ABCDEF")                                  # invented companies
shares = np.array([900, 500, 1000, 2000, 100, 40])      # in millions
before = np.array([200.0, 140, 60, 20, 300, 500])       # price of one share
moves = np.array([-0.04, 0.01, 0.02, 0.01, 0.03, 0.02])
after = before * (1 + moves)
divisor = 200.0                                         # makes the level 2,000

def level(shares, prices, divisor):
    """The index: the value of all companies, divided by a fixed number."""
    return np.sum(shares * prices) / divisor

start, end = level(shares, before, divisor), level(shares, after, divisor)
weight = shares * before / np.sum(shares * before)

print(f"The index goes from {start:.2f} to {end:.2f}: {end / start - 1:+.2%}")
print(f"With equal weights: {moves.mean():+.2%}")

table = pd.DataFrame({"company": names, "weight %": 100 * weight,
                      "move %": 100 * moves, "effect %": 100 * weight * moves})
table.round(3)`,
};

const check: Cell = {
  id: "9.3/check",
  title: "Three checks",
  prints: ["added up -0.900000%", "level after the swap: 2000.00", "falls by 36.00 points"],
  code: String.raw`# Check 1: weights times moves must give the move of the level
print(f"Check 1. From the levels {100 * (end / start - 1):.6f}%, "
      f"added up {100 * np.sum(weight * moves):.6f}%")

# Check 2: company F leaves, and G (150 million shares at 400) joins.
# Nobody has gained or lost anything, so the index must not move.
new_shares = np.append(shares[:-1], 150)
new_prices = np.append(before[:-1], 400.0)
jump = level(new_shares, new_prices, divisor)
new_divisor = divisor * np.sum(new_shares * new_prices) / np.sum(shares * before)
print(f"Check 2. Old divisor: the index would jump to {jump:.2f}")
print(f"         New divisor {new_divisor:.1f}, level after the swap: "
      f"{level(new_shares, new_prices, new_divisor):.2f}")

# Check 3: A pays its owners 8 per share. Its price drops by 8, nothing else.
paid = np.array([8.0, 0, 0, 0, 0, 0])
drop = start - level(shares, before - paid, divisor)
print(f"Check 3. The index falls by {drop:.2f} points, and the owners "
      f"receive {np.sum(shares * paid) / divisor:.2f} points in cash")`,
};

const sensitivity: Cell = {
  id: "9.3/sensitivity",
  title: "What decides how many shares you end up with?",
  prints: ["yearly payment", "340.3", "how often it is paid"],
  code: String.raw`import matplotlib.pyplot as plt

def shares_after(paid=0.04, years=30, per_year=1):
    """Shares grown out of 100 when every payment buys more of them."""
    each = paid / per_year                      # part of the price, each time
    return 100 / (1 - each) ** (years * per_year)

ranges = {"yearly payment": ("paid", [0.02, 0.06]),
          "years": ("years", [10, 40]),
          "how often it is paid": ("per_year", [1, 12])}
rows = [[name, low, high, shares_after(**{key: low}), shares_after(**{key: high})]
        for name, (key, (low, high)) in ranges.items()]
print(f"Base case: {shares_after():.1f} shares")

time = np.arange(0, 41)
fig, ax = plt.subplots()
for paid, color in zip([0.02, 0.04, 0.06], ["C2", "C0", "C1"]):
    grown = shares_after(paid, time)
    ax.plot(time, grown, color=color, label=f"{paid:.0%} a year")
ax.set_xlabel("Years")
ax.set_ylabel("Shares grown out of 100")
ax.legend()
plt.show()

columns = ["input", "low", "high", "shares at low", "shares at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "9.3/fit",
  title: "One yield for the whole year?",
  prints: ["SYNTHETIC", "Estimated yield", "Paid in month 5"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.optimize import curve_fit

# SYNTHETIC index with 40 equal companies over 5 years of 250 days. Each pays
# once a year, 0.5% to 5% of its price. Three out of four pay in month 5 or 6.
rng = np.random.default_rng(seed=5)
days, companies = 5 * 250, 40
month = np.where(rng.random(companies) < 0.75, rng.integers(4, 6, companies),
                 rng.integers(0, 12, companies))
day = (month * 250) // 12 + rng.integers(0, 20, companies)
part = rng.uniform(0.005, 0.05, companies)
yields = np.zeros(250)
np.add.at(yields, day, part / companies)       # index yield on each day
paid = np.tile(yields, 5)
print(f"SYNTHETIC: {companies} companies, true yield {yields.sum():.2%} a year")

# What we observe: an index with payments reinvested, and one without
noise = rng.normal(0.0003, 0.01, days)
with_payments = 100 * np.exp(np.cumsum(noise))
price_only = with_payments * np.cumprod(1 - paid)
t = np.arange(1, days + 1) / 250
ratio = np.log(with_payments / price_only)

def steady(t, q):                               # the usual model: q all year
    return q * t

(q,), table = curve_fit(steady, t, ratio)
miss = ratio - steady(t, q)
print(f"Estimated yield: {q:.2%} a year")
print(f"Largest miss: {np.abs(miss).max():.2%} of the index")

starts = np.arange(13) * 250 // 12              # first day of each month
by_month = [yields[a:b].sum() for a, b in zip(starts, starts[1:])]
print(f"Paid in month 5: {by_month[4]:.2%}, the model says {q / 12:.2%}")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.4))
axes[0].plot(t, 100 * ratio, color="C1", label="Observed")
axes[0].plot(t, 100 * steady(t, q), color="C2", linestyle="--", label="Steady")
axes[0].set_xlabel("Years")
axes[0].set_ylabel("Payments so far, % of the index")
axes[0].legend()
axes[1].bar(np.arange(1, 13), 100 * np.array(by_month), color="C1")
axes[1].axhline(100 * q / 12, color="C2", linestyle="--")
axes[1].set_xlabel("Month")
axes[1].set_ylabel("Paid in this month, %")
plt.tight_layout()
plt.show()`,
};

const swap: Cell = {
  id: "9.3/swap",
  title: "Your turn: new_divisor",
  code: String.raw`import numpy as np

def new_divisor(shares, prices, divisor, leaves, joins_shares, joins_price):
    """The divisor that keeps the index level when one member is replaced.

    leaves is the position of the company that goes (0 is the first).
    joins_shares and joins_price describe the company that takes its place.
    """
    raise NotImplementedError


shares = np.array([900, 500, 1000, 2000, 100, 40])
prices = np.array([200.0, 140, 60, 20, 300, 500])
print(new_divisor(shares, prices, 200.0, 5, 150, 400.0))`,
  check: String.raw`import numpy as np
s = np.array([900, 500, 1000, 2000, 100, 40])
p = np.array([200.0, 140, 60, 20, 300, 500])
s0, p0 = s.copy(), p.copy()
out = new_divisor(s, p, 200.0, 5, 150, 400.0)
expect(out is not None, "new_divisor gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number, the divisor. Yours has {np.size(out)}.")
expect(not close(out, 200 * 400 / 440, 1e-6), "Upside down. The new list is worth more, so the divisor must rise to keep the level.")
expect(not close(out, 230.0, 1e-6), "You add the company that joins and forget to take out the one that leaves.")
expect(not close(out, 2200.0, 1e-6), "That is the level with the old divisor. Return the divisor that brings the level back to 2,000.")
expect(close(out, 220.0, 1e-6), f"Before, the companies are worth 400,000 and the level is 2,000. After, they are worth 440,000. The divisor must be 220, yours is {float(out):.4f}.")
expect(np.array_equal(s, s0) and np.array_equal(p, p0), "Your function changes the lists it was given. Work on a copy: shares.copy().")
expect(close(new_divisor(s, p, 200.0, 0, 900, 200.0), 200.0, 1e-6), "If the new company is worth exactly as much as the old one, the divisor stays.")
expect(close(new_divisor(np.array([10, 20]), np.array([5.0, 10.0]), 2.5, 0, 30, 20.0), 8.0, 1e-6), "Try two companies worth 50 and 200 with divisor 2.5, where the first is replaced by one worth 600. The level is 100 and must stay 100.")`,
  solution: String.raw`import numpy as np

def new_divisor(shares, prices, divisor, leaves, joins_shares, joins_price):
    """The divisor that keeps the index level when one member is replaced.

    leaves is the position of the company that goes (0 is the first).
    joins_shares and joins_price describe the company that takes its place.
    """
    old_value = np.sum(shares * prices)
    gone = shares[leaves] * prices[leaves]
    new_value = old_value - gone + joins_shares * joins_price
    return divisor * new_value / old_value


shares = np.array([900, 500, 1000, 2000, 100, 40])
prices = np.array([200.0, 140, 60, 20, 300, 500])
print(new_divisor(shares, prices, 200.0, 5, 150, 400.0))`,
};

export const cells = { index, check, sensitivity, fit, swap };
