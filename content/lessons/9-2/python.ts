import type { Cell } from "@/lib/python/types";

const price: Cell = {
  id: "9.2/price",
  title: "The price of a bond",
  prints: ["Added up as promised: 150.00", "Worth today at 4%:    107.42", "Rent worth 11,782.78 today at 4%", "Rent worth 11,064.56 today at 18%"],
  code: String.raw`import numpy as np

def present_value(times, amounts, r):
    """What certain payments are worth today. Times are in years."""
    D = np.exp(-r * np.asarray(times))      # one discount factor for each
    return np.sum(np.asarray(amounts) * D)

def bond_price(r, coupon, years, face=100):
    """A bond with one coupon a year and the face value at the end."""
    times = np.arange(1, years + 1)         # 1, 2, ..., years
    amounts = np.full(years, float(coupon))
    amounts[-1] += face                     # the last payment is larger
    return present_value(times, amounts, r)

print(f"Added up as promised: {10 * 5 + 100:.2f}")
print(f"Worth today at 4%:    {bond_price(0.04, coupon=5, years=10):.2f}")

# The same function answers the question about the rent
months = np.arange(12) / 12                 # the first payment is due now
rent = np.full(12, 1000.0)
for r in [0.04, 0.18]:
    worth = present_value(months, rent, r)
    print(f"Rent worth {worth:,.2f} today at {r:.0%}, the offer is 11,700")`,
};

const check: Cell = {
  id: "9.2/check",
  title: "Three checks",
  prints: ["Left after the last payment: 0.00", "30 years 100.000000", "difference 0.0e+00"],
  code: String.raw`# Check 1: put the price into a savings account at 4%, and pay every coupon
# out of it. If the price is right, the account ends at exactly zero.
account = bond_price(0.04, coupon=5, years=10)
for year in range(1, 11):
    account = account * np.exp(0.04)        # a year of interest
    account = account - 5                   # the coupon
    if year == 10:
        account = account - 100             # and the face value
print(f"Check 1. Left after the last payment: {abs(account):.2f} "
      f"(error {abs(account):.1e})")

# Check 2: with the right coupon a bond costs 100, however long it runs
par = 100 * (np.exp(0.04) - 1)
costs = [f"{n} years {bond_price(0.04, par, n):.6f}" for n in [2, 10, 30]]
print(f"Check 2. Coupon {par:.4f}:", ", ".join(costs))

# Check 3: without coupons only one payment is left
single = bond_price(0.07, coupon=0, years=30)
print(f"Check 3. {single:.4f}, by hand {100 * np.exp(-2.1):.4f}, "
      f"difference {abs(single - 100 * np.exp(-0.07 * 30)):.1e}")`,
};

const sensitivity: Cell = {
  id: "9.2/sensitivity",
  title: "What moves the price of a bond?",
  prints: ["interest rate", "years to run"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {                        # a sensible low and high for each input
    "interest rate": ("r", np.linspace(0.02, 0.08, 25)),
    "coupon": ("coupon", np.linspace(3, 7, 25)),
    "years to run": ("years", np.arange(1, 31)),
}
base = dict(r=0.04, coupon=5, years=10)

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    prices = [bond_price(**{**base, key: v}) for v in values]
    ax.plot(values, prices, color="C0", linewidth=2)
    ax.axhline(bond_price(**base), color="C2", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], prices[0], prices[-1]])
axes[0].set_ylabel("Price")
plt.tight_layout()
plt.show()

# How much one percentage point on the rate takes away, by length
for n in [2, 10, 30]:
    before, after = bond_price(0.04, 5, n), bond_price(0.05, 5, n)
    print(f"{n:2d} years: one point up costs {1 - after / before:.1%}")

columns = ["input", "low", "high", "price at low", "price at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "9.2/fit",
  title: "One rate for all bonds?",
  prints: ["SYNTHETIC", "One rate for all", "Typical miss with one rate"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.optimize import curve_fit

# SYNTHETIC bond prices, not a real market. In truth the rate depends on how
# long you lend: 2.0% for the shortest loans, rising towards 5.0%.
def true_rate(t):
    return 0.05 - 0.03 * np.exp(-t / 6)

rng = np.random.default_rng(seed=3)
years = np.array([1, 2, 3, 4, 5, 7, 10, 12, 15, 20, 25, 30])
coupons = rng.choice([2.0, 3.0, 4.0, 5.0, 6.0], size=12)
true = np.array([bond_price(true_rate(np.arange(1, n + 1)), c, n)
                 for c, n in zip(coupons, years)])
seen = true + rng.normal(0, 0.15, size=12)       # prices are a little off
print("SYNTHETIC: 12 bonds, prices with an error of about 0.15")

# Model 1: the same rate for every payment
def one_rate(_, r):
    return np.array([bond_price(r, c, n) for c, n in zip(coupons, years)])

(r1,), table = curve_fit(one_rate, years, seen, p0=[0.04])
miss1 = seen - one_rate(None, r1)
print(f"One rate for all: {r1:.2%} ± {1.96 * np.sqrt(table[0, 0]):.2%}")
print(f"Typical miss with one rate:    {miss1.std():.2f}")

# Model 2: the rate moves from a short level to a long level. How fast it
# moves (the 6) is taken as known here. Lesson 16.2 estimates such things too.
def two_levels(_, short, long):
    t = np.arange(1, 31)
    r = long - (long - short) * np.exp(-t / 6)
    return np.array([bond_price(r[:n], c, n) for c, n in zip(coupons, years)])

(short, long), table = curve_fit(two_levels, years, seen, p0=[0.03, 0.04])
miss2 = seen - two_levels(None, short, long)
e = 1.96 * np.sqrt(np.diag(table))
print(f"Two levels: {short:.2%} ± {e[0]:.2%} and {long:.2%} ± {e[1]:.2%}")
print(f"Typical miss with two levels:  {miss2.std():.2f}")

fig, ax = plt.subplots()
ax.axhline(0, color="0.6", linewidth=1)
ax.plot(years, miss1, "o-", color="C1", label="One rate for all")
ax.plot(years, miss2, "s-", color="C2", label="Rate depends on the time")
ax.set_xlabel("Years to run")
ax.set_ylabel("Price minus model")
ax.legend()
plt.show()`,
};

const loan: Cell = {
  id: "9.2/loan",
  title: "Your turn: monthly_payment",
  code: String.raw`import numpy as np

def monthly_payment(amount, r, months):
    """The equal monthly payment that pays back a loan.

    r is the continuously compounded rate per year.
    The first payment is due one month from now. The rate may be zero.
    """
    raise NotImplementedError


print(f"{monthly_payment(10_000, 0.06, 36):.2f} a month for 36 months")`,
  check: String.raw`import numpy as np
out = monthly_payment(10_000, 0.06, 36)
expect(out is not None, "monthly_payment gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number, the payment. Yours has {np.size(out)}.")
t = np.arange(1, 37) / 12
expect(not close(out, 10_000 / 36, 0.01), "That pays back the loan without any interest.")
expect(not close(out, 10_000 / np.sum(np.exp(-0.06 * (t - 1 / 12))), 0.01), "You start with a payment today. The first one is due after one month, so the times are 1/12, 2/12, and so on.")
expect(not close(out, 10_000 / np.sum(np.exp(-0.06 * np.arange(1, 37))), 0.01), "You treat the payments as yearly. Payment number k comes after k/12 years.")
expect(not close(out, 10_000 * np.exp(0.18) / 36, 0.01), "You charge three years of interest on the whole loan. Part of it is paid back every month.")
expect(close(out, 10_000 / np.sum(np.exp(-0.06 * t)), 0.005), f"The payments must be worth 10,000 today. The answer is 304.29, yours is {float(out):.2f}.")
try:
    free = monthly_payment(1200, 0.0, 12)
except ZeroDivisionError:
    free = None
expect(close(free, 100, 1e-6), "With a rate of zero, 1,200 over 12 months is 100 a month. A formula with e^(r/12) - 1 below the line fails there. Adding up discount factors does not.")
expect(close(monthly_payment(5000, 0.1, 1), 5000 * np.exp(0.1 / 12), 1e-6), "Try a loan that is paid back with one payment after one month.")`,
  solution: String.raw`import numpy as np

def monthly_payment(amount, r, months):
    """The equal monthly payment that pays back a loan.

    r is the continuously compounded rate per year.
    The first payment is due one month from now. The rate may be zero.
    """
    times = np.arange(1, months + 1) / 12
    one_a_month = np.sum(np.exp(-r * times))   # value today of 1 a month
    return amount / one_a_month


print(f"{monthly_payment(10_000, 0.06, 36):.2f} a month for 36 months")`,
};

export const cells = { price, check, sensitivity, fit, loan };
