import type { Cell } from "@/lib/python/types";

const names: Cell = {
  id: "1.1/names",
  title: "Three months, by hand",
  prints: ["Interest per month: 0.004166666666666667", "After month 1: 200.0", "After month 3: 602.50347"],
  code: String.raw`# Everything after a # is a note for people. Python skips it.
deposit = 200        # paid in at the end of every month
rate = 0.05          # interest per year. 5% is written 0.05
i = rate / 12        # interest per month

print("Interest per month:", i)

balance = 0                                # an empty account
balance = balance * (1 + i) + deposit      # month 1
print("After month 1:", balance)
balance = balance * (1 + i) + deposit      # month 2
balance = balance * (1 + i) + deposit      # month 3
print("After month 3:", balance)`,
};

const loop: Cell = {
  id: "1.1/loop",
  title: "360 months, in a loop",
  prints: ["In the account   166,451.73", "Paid in           72,000.00", "Interest          94,451.73"],
  code: String.raw`balance = 0
for month in range(360):               # month is 0, then 1, ... up to 359
    interest = balance * i             # these two lines are indented,
    balance = balance + interest + deposit     # so they are repeated

# Back at the left edge: this runs once, after the loop
paid_in = 360 * deposit
print(f"In the account {balance:12,.2f}")
print(f"Paid in        {paid_in:12,.2f}")
print(f"Interest       {balance - paid_in:12,.2f}")`,
};

const account: Cell = {
  id: "1.1/account",
  title: "A machine with four inputs",
  prints: ["30 years at 5%      166,452", "30 years at 4%      138,810", "Older sister        138,752"],
  code: String.raw`def final_balance(deposit=200, rate=0.05, years=30, start=0):
    """Money in the account right after the last deposit."""
    i = rate / 12
    balance = start
    for month in range(round(years * 12)):
        balance = balance * (1 + i) + deposit
    return balance


print(f"30 years at 5%   {final_balance():10,.0f}")
print(f"30 years at 4%   {final_balance(rate=0.04):10,.0f}")
print(f"40 years at 5%   {final_balance(years=40):10,.0f}")

# The older sister pays for 10 years, then leaves the money alone for 30
after_ten = final_balance(years=10)
older = final_balance(deposit=0, years=30, start=after_ten)
print(f"Older sister     {older:10,.0f}")`,
};

const check: Cell = {
  id: "1.1/check",
  title: "The loop against the formula",
  prints: ["Exactly equal? False", "deposit  rate  years", "200  0.00     30     72,000.00", "Largest difference"],
  code: String.raw`def by_formula(deposit, rate, years, start=0):
    """The same amount, from the formula in the maths part."""
    i = rate / 12
    n = round(years * 12)
    if i == 0:                         # the formula divides by i,
        return start + n * deposit     # so a rate of 0 needs its own line
    growth = (1 + i)**n
    return start * growth + deposit * (growth - 1) / i


# A list of cases. The first two can be checked in your head.
cases = [
    (200, 0.05, 1 / 12),      # one month: only the deposit is there
    (200, 0.00, 30),          # no interest: 360 times 200
    (200, 0.05, 30),
    (350, 0.08, 40),
]

largest = 0
print("deposit  rate  years          loop    difference")
for d, r, y in cases:                  # take each case apart into three names
    a = final_balance(d, r, y)
    b = by_formula(d, r, y)
    largest = max(largest, abs(a - b) / b)
    print(f"{d:7}  {r:.2f}  {y:5.3g}  {a:12,.2f}    {a - b:+.1e}")

print(f"Largest difference, as a share of the balance: {largest:.0e}")
print("Exactly equal?", final_balance() == by_formula(200, 0.05, 30))`,
};

const sensitivity: Cell = {
  id: "1.1/sensitivity",
  title: "What matters most?",
  prints: ["deposit      83,226     249,678", "rate         98,545     298,072", "years        82,207     305,204"],
  code: String.raw`import matplotlib.pyplot as plt      # a package that draws charts

deposits = [100, 150, 200, 250, 300]
rates = [0.02, 0.035, 0.05, 0.065, 0.08]
years = [20, 25, 30, 35, 40]

# The long way to fill a list: start empty, and append in a loop
by_deposit = []
for d in deposits:
    by_deposit.append(final_balance(deposit=d))

# The short way, which does the same in one line
by_rate = [final_balance(rate=r) for r in rates]
by_years = [final_balance(years=y) for y in years]

# [0] is the first number of a list, [-1] is the last
print("input        lowest     highest")
print(f"deposit  {by_deposit[0]:10,.0f}  {by_deposit[-1]:10,.0f}")
print(f"rate     {by_rate[0]:10,.0f}  {by_rate[-1]:10,.0f}")
print(f"years    {by_years[0]:10,.0f}  {by_years[-1]:10,.0f}")

fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
axes[0].plot(deposits, by_deposit, marker="o")
axes[0].set_xlabel("deposit per month")
axes[1].plot(rates, by_rate, marker="o")
axes[1].set_xlabel("interest rate")
axes[2].plot(years, by_years, marker="o")
axes[2].set_xlabel("years")
axes[0].set_ylabel("Final balance")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "1.1/fit",
  title: "Which rate did the bank really pay?",
  prints: ["SYNTHETIC", "Best single rate:", "Spread over 60 repeats", "Largest miss"],
  code: String.raw`import numpy as np

def statement(maker):
    """SYNTHETIC balances for 120 months. The saver pays in about 200, not
    exactly. The bank pays 5% for five years and then cuts it to 2%."""
    balances = []
    balance = 0
    for month in range(120):
        true_rate = 0.05 if month < 60 else 0.02
        paid = 200 + 10 * maker.standard_normal()     # one random number
        balance = balance * (1 + true_rate / 12) + paid
        balances.append(balance)
    return balances

def misfit(rate, balances):
    """Add up the squared misses of an account with one constant rate."""
    model = 0
    total = 0
    for real in balances:
        model = model * (1 + rate / 12) + 200
        total = total + (real - model)**2
    return total

def best_rate(balances):
    """Try every rate from 0% to 8% in steps of 0.05%. Keep the best."""
    best, smallest = 0, misfit(0, balances)
    for k in range(1, 161):
        rate = k * 0.0005
        miss = misfit(rate, balances)
        if miss < smallest:
            best, smallest = rate, miss
    return best

maker = np.random.default_rng(seed=5)
mine = statement(maker)
found = best_rate(mine)
others = [best_rate(statement(maker)) for k in range(60)]
print("SYNTHETIC bank statement, 120 months")
print(f"Best single rate: {found:.2%} a year")
print(f"Spread over 60 repeats: ± {1.96 * np.std(others):.2%}")

# What does one constant rate fail to explain? Look at the misses.
misses, model = [], 0
for real in mine:
    model = model * (1 + found / 12) + 200
    misses.append(real - model)
biggest = max(misses, key=abs)               # ignoring the sign
# index gives its place in the list, counted from 0
print(f"Largest miss: {biggest:,.0f} in month {misses.index(biggest) + 1}")

fig, ax = plt.subplots()
ax.bar(range(1, 121), misses, color="C1", width=1.0)
ax.axvline(60.5, color="C2", linestyle="--", label="The bank cuts its rate")
ax.set_xlabel("Month")
ax.set_ylabel("Statement minus model")
ax.legend()
plt.show()`,
};

const goal: Cell = {
  id: "1.1/goal",
  title: "Your turn: months_to_goal",
  code: String.raw`def months_to_goal(goal, deposit, rate):
    """How many monthly deposits until the balance reaches the goal?"""
    raise NotImplementedError


print("Months until 100,000:", months_to_goal(100_000, 200, 0.05))`,
  check: String.raw`one = months_to_goal(200, 200, 0.05)
expect(one is not None, "months_to_goal gives nothing back. Does it end with a return line?")
expect(one != 0, "A single deposit of 200 reaches a goal of 200, so the answer is 1. Yours is 0. Do you count the month in which you pay?")
expect(one != 2, "One deposit of 200 reaches a goal of 200. Yours says 2. The loop should go on only while the balance is below the goal, so use < and not <=.")
expect(one == 1, f"One deposit of 200 reaches a goal of 200, so the answer is 1. Yours is {one}.")
none = months_to_goal(1000, 100, 0.0)
expect(none == 10, f"Without interest, 1,000 takes ten deposits of 100. Yours says {none}.")
out = months_to_goal(100_000, 200, 0.05)
expect(not (20 < out < 24), "That looks like years. Count months.")
expect(out != 500, "That is the answer without interest. Does the balance grow before each deposit?")
expect(out > 100, f"{out} months is far too fast. The rate is per year, so divide it by 12 before you use it for a month.")
expect(out != 270, "One month short: after 270 deposits there are 99,505 in the account.")
expect(out == 271, f"For 100,000 with 200 a month at 5% the answer is 271 months. Yours is {out}.")
expect(months_to_goal(401, 200, 0.05) == 3, "Two deposits give 400.83, so a goal of 401 takes three. Add the interest first, on the old balance, and then the deposit.")`,
  solution: String.raw`def months_to_goal(goal, deposit, rate):
    """How many monthly deposits until the balance reaches the goal?"""
    balance = 0
    months = 0
    while balance < goal:            # repeat as long as this is true
        balance = balance * (1 + rate / 12) + deposit
        months = months + 1
    return months


print("Months until 100,000:", months_to_goal(100_000, 200, 0.05))`,
};

export const cells = { names, loop, account, check, sensitivity, fit, goal };
