import type { Cell } from "@/lib/python/types";

const price: Cell = {
  id: "9.4/price",
  title: "What does later cost?",
  prints: ["Fair price: 105.13", "sell forward, buy now", "6.87", "Three-month future on the index: 1972.25"],
  code: String.raw`import numpy as np

def forward_price(S, r, q, T):
    """The price for delivery at T. Income arrives steadily at the rate q."""
    return S * np.exp((r - q) * T)

def forward_with_dividends(S, r, T, times, amounts):
    """The same when the income is a list of payments on known dates."""
    today = np.sum(np.asarray(amounts) * np.exp(-r * np.asarray(times)))
    return (S - today) * np.exp(r * T)

fair = forward_price(100, r=0.05, q=0.0, T=1)
print(f"Fair price: {fair:.2f}")

# What a quoted price other than the fair one is worth, per share
for quoted in [112.0, 105.13, 102.0]:
    gain = quoted - fair
    plan = "sell forward, buy now" if gain > 0 else "buy forward, sell short now"
    if abs(gain) < 0.005:
        plan = "nothing to do"
    print(f"Quoted {quoted:6.2f}: {plan}, {abs(gain):.2f} without risk")

F = forward_with_dividends(2000, 0.065, 0.25, [0.08, 0.15, 0.19], [36, 10, 14])
print(f"Three-month future on the index: {F:.2f}")`,
};

const check: Cell = {
  id: "9.4/check",
  title: "Three checks",
  prints: ["The sale alone: average -0.1, spread 22.6", "With the share: average +6.87, spread 0.00", "Limits: 100.00 100.00"],
  code: String.raw`rng = np.random.default_rng(seed=4)

# Check 1: simulate a year in which everybody is right to expect 112
vol, paths = 0.20, 200_000
end = 112 * np.exp(vol * rng.normal(size=paths) - 0.5 * vol**2)
sale = 112 - end                           # sold at 112, bought at the end
share = end - 100 * np.exp(0.05)           # a share bought with a loan
both = sale + share
print(f"The sale alone: average {sale.mean():+.1f}, spread {sale.std():.1f}")
print(f"With the share: average {both.mean():+.2f}, spread {both.std():.2f}")

# Check 2: no time, or income as large as the interest: nothing to add
print(f"Limits: {forward_price(100, 0.05, 0.02, 0):.2f} "
      f"{forward_price(100, 0.05, 0.05, 3):.2f}")

# Check 3: a list of many small dividends must agree with a steady yield
days = np.arange(1, 366) / 365
S, r, q = 2000, 0.065, 0.02
# each day pays q/365 of the forward price for that day
small = q / 365 * forward_price(S, r, q, days)
print(f"Steady yield {forward_price(S, r, q, 1):.2f}, "
      f"daily list {forward_with_dividends(S, r, 1, days, small):.2f}")`,
};

const sensitivity: Cell = {
  id: "9.4/sensitivity",
  title: "What moves the gap?",
  prints: ["Base case: 8.69 points above the index"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

base = dict(S=2000, r=0.065, q=0.013, T=1 / 12)
print(f"Base case: {forward_price(**base) - 2000:.2f} points above the index")

ranges = {"interest rate": ("r", 0.03, 0.10), "dividend yield": ("q", 0.0, 0.05),
          "time in years": ("T", 1 / 52, 1.0), "index": ("S", 1800, 2200)}
rows = []
for name, (key, low, high) in ranges.items():
    gaps = [forward_price(**{**base, key: v}) - {**base, key: v}["S"]
            for v in (low, high)]
    rows.append([name, low, high, *gaps])

fig, ax = plt.subplots()
T = np.linspace(0, 1, 100)
for q, color in zip([0.0, 0.03, 0.065, 0.09], ["C0", "C2", "0.5", "C1"]):
    ax.plot(T, forward_price(2000, 0.065, q, T) - 2000, color=color,
            label=f"dividend yield {q:.1%}")
ax.set_xlabel("Years until delivery")
ax.set_ylabel("Points above the index")
ax.legend()
plt.show()

columns = ["input", "low", "high", "points at low", "points at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "9.4/fit",
  title: "Reading the carry from futures",
  prints: ["SYNTHETIC", "One carry for all", "One-week future alone"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.optimize import curve_fit

# SYNTHETIC futures on an index at 2,000. The interest rate is 6.5%. The
# companies pay 48 points a year, most of it in the fifth and sixth month.
rng = np.random.default_rng(seed=8)
T = np.array([1 / 52, 1 / 12, 2 / 12, 3 / 12, 4 / 12, 6 / 12, 9 / 12, 1.0])
when = (np.arange(12) + 0.5) / 12
points = np.array([1, 1, 1, 1, 17, 17, 4, 2, 1, 1, 1, 1.0])
true = np.array([forward_with_dividends(2000, 0.065, t, when[when < t],
                                        points[when < t]) for t in T])
seen = true + rng.normal(0, 1.0, size=T.size)     # an error of about 1 point
print("SYNTHETIC: 8 futures, prices with an error of about 1 point")

def steady(T, b):                                 # b stands for r - q
    return 2000 * np.exp(b * T)

(b,), table = curve_fit(steady, T, seen, p0=[0.05])
miss = seen - steady(T, b)
print(f"One carry for all: {b:.2%} ± {1.96 * np.sqrt(table[0, 0]):.2%}")
print(f"Largest miss: {np.abs(miss).max():.1f} points")

# Each future alone: log(F/S)/T. An error of 1 point is 1/2000 of the price
alone = np.log(seen / 2000) / T
error = 1.96 / 2000 / T
print(f"One-week future alone: {alone[0]:.1%} ± {error[0]:.1%}")
print(f"One-year future alone: {alone[-1]:.1%} ± {error[-1]:.1%}")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.4))
axes[0].errorbar(12 * T, 100 * alone, yerr=100 * error, fmt="o", color="C1")
axes[0].axhline(100 * b, color="C2", linestyle="--")
axes[0].set_xlabel("Months until delivery")
axes[0].set_ylabel("Carry from one future, % a year")
axes[1].axhline(0, color="0.6", linewidth=1)
axes[1].plot(12 * T, miss, "o-", color="C1")
axes[1].set_xlabel("Months until delivery")
axes[1].set_ylabel("Price minus model, points")
plt.tight_layout()
plt.show()`,
};

const margin: Cell = {
  id: "9.4/margin",
  title: "Your turn: margin_account",
  code: String.raw`import numpy as np

def margin_account(prices, size, deposit, minimum):
    """Follow a buyer of one future through the days.

    prices[0] is the price at which the future was bought, and the rest are the
    prices at the end of each day. Every evening the account changes by
    size * (today's price - yesterday's price). If it is then below minimum,
    the buyer pays in enough to bring it back up to deposit.

    Return two numbers: the money in the account at the end, and the money
    paid in altogether, including the first deposit.
    """
    raise NotImplementedError


prices = np.array([2000, 1980, 1950, 1900, 1960])
print(margin_account(prices, size=50, deposit=10_000, minimum=7_500))`,
  check: String.raw`import numpy as np
p = np.array([2000, 1980, 1950, 1900, 1960])
out = margin_account(p, 50, 10_000, 7_500)
expect(out is not None, "margin_account gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Return two numbers: the money in the account and the money paid in.")
end, paid = float(out[0]), float(out[1])
expect(not close(paid, 5_000, 1e-6), "The first deposit is also money paid in. Start counting at the deposit.")
one = margin_account(np.array([2000, 1950, 1960]), 50, 10_000, 7_500)
expect(not close(float(one[1]), 12_500, 1e-6), "You ask for money when the account is at exactly 7,500. The rule says below the minimum, not at it.")
expect(not close(paid, 12_500, 1e-6), "You bring the account back to the minimum. It has to go back up to the deposit.")
expect(not close(end, 8_000, 1e-6), "You never pay in anything. On day 3 the account is at 5,000, below the minimum of 7,500.")
expect(close(end, 13_000, 1e-6) and close(paid, 15_000, 1e-6), f"The account goes 9,000, 7,500, then 5,000 and back up to 10,000, then 13,000. So the answer is 13,000 and 15,000. Yours is {end:,.0f} and {paid:,.0f}.")
rng = np.random.default_rng(3)
q = 2000 * np.exp(np.cumsum(np.append(0, rng.normal(0, 0.02, 80))))
end, paid = margin_account(q, 50, 10_000, 7_500)
expect(close(end - paid, 50 * (q[-1] - q[0]), 1e-4), "On a longer path, the money at the end minus the money paid in must be size times (last price minus first price).")
end, paid = margin_account(np.array([100.0, 101.0]), 1, 10, 5)
expect(close(end, 11, 1e-9) and close(paid, 10, 1e-9), "If the price only rises, nothing is paid in after the first deposit.")`,
  solution: String.raw`import numpy as np

def margin_account(prices, size, deposit, minimum):
    """Follow a buyer of one future through the days.

    Return two numbers: the money in the account at the end, and the money
    paid in altogether, including the first deposit.
    """
    balance = deposit
    paid_in = deposit
    for change in np.diff(prices):         # today's price minus yesterday's
        balance = balance + size * change
        if balance < minimum:
            paid_in = paid_in + (deposit - balance)
            balance = deposit
    return float(balance), float(paid_in)


prices = np.array([2000, 1980, 1950, 1900, 1960])
print(margin_account(prices, size=50, deposit=10_000, minimum=7_500))`,
};

export const cells = { price, check, sensitivity, fit, margin };
