import type { Cell } from "@/lib/python/types";

const trade: Cell = {
  id: "21.8/trade",
  title: "One line, four people",
  prints: ["Sold at 22%: 4.386", "The line for the head: 6000", "Shares to buy tonight: 5219"],
  code: String.raw`import numpy as np

SHARE, DAYS, YEAR, N = 100.0, 63, 252, 10_000
z = np.linspace(-8, 8, 1601)
weight = np.exp(-z**2 / 2)
weight = weight / weight.sum()

def outcomes(vol, years):
    """Growth of the share until the end, at each point of the grid."""
    return np.exp(-vol**2 * years / 2 + vol * np.sqrt(years) * z)

def option(S, vol, years):
    """Average payoff of a call with strike 100. No interest."""
    end = np.multiply.outer(S, outcomes(vol, years))
    return np.maximum(end - 100, 0) @ weight

def shares(S, vol, years):
    """Shares that make one sold call safe against a small move."""
    growth = outcomes(vol, years)
    return (growth * (np.multiply.outer(S, growth) > 100)) @ weight

T = DAYS / YEAR
sold, forecast = 0.22, 0.19
price, cost = option(SHARE, sold, T), option(SHARE, forecast, T)
print(f"Sold at 22%: {price:.3f}, worth at 19%: {cost:.3f}")
print(f"Average money, exact: {N * (price - cost):.0f}")
# A rough rule, only for a strike at the forward price (lesson 21.7)
point = 0.4 * SHARE * np.sqrt(T)
print(f"The line for the head: {N * point * (sold - forecast):.0f}")
print(f"Shares to buy tonight: {N * shares(SHARE, sold, T):.0f}")
print(f"The clock wrong, 63/365: {option(SHARE, sold, 63 / 365):.3f}")

print("Money on the first day if the share moves, hedged in the evening before:")
for move in (-0.10, -0.05, 0.05, 0.10):
    after = option(SHARE * (1 + move), sold, T - 1 / YEAR)
    hedge = shares(SHARE, sold, T) * SHARE * move
    print(f"  {move:+.0%}: {N * (hedge - (after - price)):8.0f}")`,
};

const check: Cell = {
  id: "21.8/check",
  title: "What does the hedge do?",
  prints: ["every day", "every week", "never", "Exact average: 5976"],
  code: String.raw`levels = np.linspace(40, 200, 641)
# Shares per call at each price, for each evening
tables = [shares(levels, sold, (DAYS - day) / YEAR) for day in range(DAYS)]

def quarters(rng, runs, every=1, real=0.19, clock=252, jump=0.0):
    """Money of the desk in many quarters, hedged at the volatility sold."""
    dt = 1 / YEAR
    S, held = np.full(runs, SHARE), np.zeros(runs)
    money = np.full(runs, float(option(SHARE, sold, DAYS / clock)))
    jump_day = rng.integers(0, DAYS, runs)
    way = rng.choice([-1, 1], runs)
    for day in range(DAYS):
        if every and day % every == 0:
            held = np.interp(S, levels, tables[day])
        step = -real**2 * dt / 2 + real * np.sqrt(dt) * rng.standard_normal(runs)
        new = S * np.exp(step) * (1 + jump * way * (day == jump_day))
        money += held * (new - S)
        S = new
    return N * (money - np.maximum(S - 100, 0))

def line(name, money):
    error = 1.96 * money.std() / np.sqrt(len(money))
    return (f"{name:<20s}{money.mean():9.0f} ± {error:5.0f}{money.std():9.0f}"
            f"{np.quantile(money, 0.05):10.0f}{np.mean(money < 0):8.0%}")

print("hedge                 average           spread   worst 5%    loss")
for name, every in (("every day", 1), ("every week", 5), ("never", 0)):
    rng = np.random.default_rng(seed=5)
    print(line(name, quarters(rng, 10_000, every)))
print(f"Exact average: {N * (price - cost):.0f}")`,
};

const wrong: Cell = {
  id: "21.8/wrong",
  title: "One of the four is wrong",
  prints: ["nobody is wrong", "trader: no hedge", "developer: 63/365", "validator: 10% day"],
  code: String.raw`import matplotlib.pyplot as plt

cases = {"nobody is wrong": {}, "trader: no hedge": {"every": 0},
         "researcher: 25%": {"real": 0.25}, "developer: 63/365": {"clock": 365},
         "validator: 10% day": {"jump": 0.10}}
print("who                   average           spread   worst 5%    loss")
fig, ax = plt.subplots()
for k, (name, change) in enumerate(cases.items()):
    rng = np.random.default_rng(seed=6)
    money = quarters(rng, 10_000, **change)
    print(line(name, money))
    low, high = np.quantile(money, [0.05, 0.95]) / 1000
    ax.plot([low, high], [k, k], color="C1", linewidth=5, alpha=0.6)
    ax.plot(money.mean() / 1000, k, "o", color="C0")
ax.axvline(0, color="C3", linewidth=1)
ax.set_xlim(-60, 45)
ax.set_yticks(range(len(cases)), cases)
ax.invert_yaxis()
ax.set_xlabel("Money of a quarter in thousands: average, and 90% of quarters")
plt.show()`,
};

const fit: Cell = {
  id: "21.8/fit",
  title: "Forty quarters of a gap",
  prints: ["SYNTHETIC", "Average gap", "Worst quarter"],
  code: String.raw`from math import erf

rng = np.random.default_rng(seed=33)

# SYNTHETIC record of 40 quarters: volatility at which the options were sold,
# minus the volatility that followed, in points. The truth has two kinds of
# quarters: calm ones, and one in ten in which the share moves far more.
# The seed was picked so that the average comes out near 3.
m = 40
bad = rng.random(m) < 0.1
gap = np.where(bad, rng.normal(-10, 4, m), rng.normal(4.5, 3.5, m))

mean, spread = gap.mean(), gap.std(ddof=1)
error = 1.96 * spread / np.sqrt(m)
print(f"SYNTHETIC record of {m} quarters")
print(f"Average gap {mean:.1f} ± {error:.1f} points, spread {spread:.1f}")
per_point = N * 0.4 * SHARE * np.sqrt(T) / 100
print(f"In money: {per_point * mean:.0f}, from {per_point * (mean - error):.0f}"
      f" to {per_point * (mean + error):.0f}")

# The validator asks: does a normal distribution describe the bad quarters?
def below(x):
    return 0.5 * (1 + erf((x - mean) / spread / np.sqrt(2)))
worst = gap.min()
print(f"Worst quarter: {worst:.1f} points, {per_point * worst:.0f} in money")
chance = 1 - (1 - below(worst))**m
print(f"Chance of one as bad in {m} quarters, if normal: {chance:.1%}")

fig, ax = plt.subplots()
ax.bar(np.arange(1, m + 1), gap, color=np.where(gap < 0, "C1", "C0"))
ax.axhline(mean, color="C2")
ax.axhspan(mean - error, mean + error, color="C2", alpha=0.2)
ax.set_xlabel("Quarter")
ax.set_ylabel("Gap in points of volatility")
plt.show()`,
};

const dates: Cell = {
  id: "21.8/dates",
  title: "Six tests for one mistake",
  prints: ["quarter in the head", "PASSES"],
  code: String.raw`def desk_price(S, vol, trading_days, clock):
    """What the program of the desk does: turn days into years, then price."""
    return float(option(S, vol, trading_days / clock))

def tests(clock):
    p = lambda S, vol, days: desk_price(S, vol, days, clock)
    return {
        "never below zero": p(60, 0.22, 63) >= 0,
        "never above the share": p(100, 0.22, 63) <= 100,
        "more at a higher volatility": p(100, 0.25, 63) > p(100, 0.22, 63),
        "more with more time": p(100, 0.22, 126) > p(100, 0.22, 63),
        "pricer alone, 0.25 years": abs(option(100, 0.22, 0.25) - 4.386) < 0.001,
        "quarter in the head, 4.40": abs(p(100, 0.22, 63) - 4.40) < 0.05,
    }

right, bug = tests(252), tests(365)
print(f"{'test':32s}{'63/252':>8s}{'63/365':>9s}")
for name in right:
    print(f"{name:32s}{'passes' if right[name] else 'fails':>8s}"
          f"{'PASSES' if bug[name] else 'fails':>9s}")`,
};

const size: Cell = {
  id: "21.8/size",
  title: "Your turn: largest_size",
  code: String.raw`import numpy as np

def largest_size(per_option, limit):
    """The largest whole number of options within the limit.

    per_option: money of one hedged option in each scenario,
                negative if it loses.
    limit:      the most that the desk may lose in any of them.
    """
    raise NotImplementedError


day = np.array([-1.753, -0.426, 0.032, -0.402, -1.600])
print(largest_size(day, 10_000))`,
  check: String.raw`import numpy as np
day = np.array([-1.753, -0.426, 0.032, -0.402, -1.600])
out = largest_size(day, 10_000)
expect(out is not None, "largest_size gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1 and np.isfinite(out), "Here some scenarios lose money, so the answer is one ordinary number. Which scenario is the worst?")
expect(not close(out, 10_000 / 4.181, 1), "You added the losses. The share makes only one of these moves in a day, so the worst one counts.")
expect(not close(out, 10_000 / 0.032, 10), "You took the scenario with the gain. Losses are the negative numbers.")
expect(out == int(out), "Give back a whole number of options.")
expect(int(out) != 5705, "One option too many: 5,705 of them lose 10,000.87. Round down.")
expect(int(out) == 5704, f"The worst scenario costs 1.753 per option, so 5704 options fit. Yours is {out}.")
gain = largest_size(np.array([-0.5, 3.0]), 100)
expect(close(gain, 200, 1e-9), "A large gain is not a loss. With -0.5 and +3.0 and a limit of 100 the answer is 200.")
none = largest_size(np.array([0.2, 0.0]), 100)
expect(none == np.inf, "If no scenario loses, the limit does not bind. Give back np.inf.")`,
  solution: String.raw`import numpy as np

def largest_size(per_option, limit):
    """The largest whole number of options within the limit."""
    worst = -np.min(per_option)
    if worst <= 0:
        return np.inf              # no scenario loses money
    return int(np.floor(limit / worst))


day = np.array([-1.753, -0.426, 0.032, -0.402, -1.600])
print(largest_size(day, 10_000))`,
};

export const cells = { trade, check, wrong, fit, dates, size };
