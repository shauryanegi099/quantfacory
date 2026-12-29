import type { Cell } from "@/lib/python/types";

const slope: Cell = {
  id: "0.2/slope",
  title: "What one basis point costs",
  prints: ["Price today              91.267", "Slope, by formula       -795.635", "10-year loses 0.0796", "Sell 4.12 of the 2-year"],
  code: String.raw`import numpy as np

def price(y, years=10, coupon=3.0):
    """A bond that pays 'coupon' once a year, and 100 at the end."""
    t = np.arange(1, years + 1)                 # payment dates 1, 2, ..., years
    coupons = np.sum(coupon * np.exp(-y * t))
    return coupons + 100 * np.exp(-y * years)

def exact_slope(y, years=10, coupon=3.0):
    """The derivative of the price, by the chain rule on each payment."""
    t = np.arange(1, years + 1)
    coupons = np.sum(-t * coupon * np.exp(-y * t))
    return coupons - years * 100 * np.exp(-y * years)

def slope(f, x, h=1e-4):
    """Rise over run, from a little below x to a little above x."""
    return (f(x + h) - f(x - h)) / (2 * h)

y0 = 0.04                                       # yield today: 4% a year
print(f"Price today            {price(y0):8.3f}")
print(f"Slope, by formula      {exact_slope(y0):9.3f}")
print(f"Slope, by rise and run {slope(price, y0):9.3f}")

# One basis point is 0.0001. Multiply it by the slope.
print(f"One basis point more: the 10-year loses {-slope(price, y0) * 1e-4:.4f}")

def two_year(y):
    return price(y, years=2)

hedge = slope(price, y0) / slope(two_year, y0)
print(f"Sell {hedge:.2f} of the 2-year for each 10-year bond")`,
};

const check: Cell = {
  id: "0.2/check",
  title: "Is the slope right, and how far does it reach?",
  prints: ["Zero-coupon bond, exact slope     -670.3200", "-7.956  -7.591  0.366"],
  code: String.raw`import pandas as pd

# Check 1: a bond with one payment has a slope we can work out by hand,
# minus the maturity times the price.
def zero(y):
    return 100 * np.exp(-10 * y)

by_hand = -10 * zero(y0)
by_code = slope(zero, y0)
print(f"Zero-coupon bond, exact slope    {by_hand:10.4f}")
print(f"Zero-coupon bond, rise and run   {by_code:10.4f}")
print(f"Error                            {by_code - by_hand:10.4f}")

# Check 2: use the slope to predict, then price the bond again and compare
rows = []
for bp in [1, 10, 100, 200]:
    move = bp * 1e-4
    predicted = exact_slope(y0) * move
    true = price(y0 + move) - price(y0)
    rows.append([f"{bp} bp", predicted, true, true - predicted])
names = ["yield up by", "by the slope", "true", "error"]
table = pd.DataFrame(rows, columns=names)
print()
print(table.round(3).to_string(index=False))`,
};

const sensitivity: Cell = {
  id: "0.2/sensitivity",
  title: "What makes a bond sensitive?",
  prints: ["maturity", "coupon", "yield"],
  code: String.raw`import matplotlib.pyplot as plt

base = {"y": 0.04, "years": 10, "coupon": 3.0}
ranges = {
    "maturity in years": ("years", np.arange(1, 31)),
    "coupon per 100": ("coupon", np.linspace(0, 8, 9)),
    "yield": ("y", np.linspace(0.0, 0.08, 9)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    lost = [-exact_slope(**{**base, key: v}) * 1e-4 for v in values]
    ax.plot(values, lost, marker="o", markersize=3)
    ax.axhline(-exact_slope(**base) * 1e-4, linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], lost[0], lost[-1]])
axes[0].set_ylabel("Lost per basis point")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "lost at low", "lost at high"]
pd.DataFrame(rows, columns=columns).round(4)`,
};

const fit: Cell = {
  id: "0.2/fit",
  title: "Measure a slope from a year of days",
  prints: ["SYNTHETIC", "True slope", "Slope from the data", "five large days"],
  code: String.raw`import matplotlib.pyplot as plt

maker = np.random.default_rng(seed=4)

# SYNTHETIC days, not a real market: 250 changes of the yield, 5 of them large
dy = 0.0006 * maker.standard_normal(250)
dy[[30, 80, 130, 180, 230]] = [0.010, -0.009, 0.008, -0.010, 0.009]
noise = 0.05 * maker.standard_normal(250)       # quotes are never exact
dP = np.array([price(y0 + d) - price(y0) for d in dy]) + noise
print("SYNTHETIC: 250 daily moves of a 10-year bond, starting at 4%")

# The line through zero with the smallest squared errors
small = np.abs(dy) < 0.005
x, z = dy[small], dP[small]
measured = np.sum(x * z) / np.sum(x**2)
left = z - measured * x
error = left.std(ddof=1) / np.sqrt(np.sum(x**2))
print(f"True slope                 {exact_slope(y0):8.1f}")
print(f"Slope from the data        {measured:8.1f} ± {1.96 * error:.1f}")

# What does the line leave unexplained?
missed = dP - measured * dy
print(f"Typical miss, normal days  {missed[small].std(ddof=1):8.3f}")
print(f"Average miss, five large days {missed[~small].mean():+.3f}")

fig, (left_ax, right_ax) = plt.subplots(1, 2, figsize=(10, 3.6))
left_ax.scatter(dy * 1e4, dP, color="C1", s=10, label="Days (synthetic)")
ends = np.array([-0.011, 0.011])
left_ax.plot(ends * 1e4, measured * ends, color="C0", label="Measured slope")
left_ax.set_ylabel("Change of the bond price")
left_ax.legend()
right_ax.scatter(dy * 1e4, missed, color="C1", s=10)
right_ax.axhline(0, color="C0")
right_ax.set_ylabel("What the line misses")
for ax in (left_ax, right_ax):
    ax.set_xlabel("Change of the yield, basis points")
plt.tight_layout()
plt.show()`,
};

const units: Cell = {
  id: "0.2/units",
  title: "Your turn: units_to_sell",
  code: String.raw`import numpy as np

def units_to_sell(f, g, x):
    """
    You own one unit of f. How many units of g must you sell, so that a
    small change of x leaves the two together unchanged?
    """
    raise NotImplementedError


def long_bond(y):
    return 100 * np.exp(-10 * y)

def short_bond(y):
    return 100 * np.exp(-2 * y)

print(f"{units_to_sell(long_bond, short_bond, 0.04):.3f} units")`,
  check: String.raw`import numpy as np
f = lambda y: 100 * np.exp(-10 * y)
g = lambda y: 100 * np.exp(-2 * y)
true = 5 * np.exp(-8 * 0.04)
out = units_to_sell(f, g, 0.04)
expect(out is not None, "units_to_sell gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(not close(out, 1 / true, 1e-3), "Upside down. That is how many units of f protect one unit of g.")
expect(not close(out, f(0.04) / g(0.04), 1e-3), "That is the ratio of the two prices. What must cancel is the change, so compare the slopes.")
expect(not close(out, -true, 1e-3), "The size is right. Both prices fall when x rises, so selling a positive number of g is the protection.")
expect(not close(out, 5, 1e-3), "That is the ratio of the maturities. It gives the ratio in money, and the question asks for units.")
expect(close(out, true, 5e-3), f"For these two bonds the answer is {true:.3f}. Yours is {float(out):.3f}.")
expect(close(units_to_sell(lambda s: s**2, lambda s: s, 3.0), 6, 5e-3), "It works for the bonds and fails for f = x squared, g = x at x = 3, where the answer is 6. Does your function measure the slopes of f and g themselves?")
combined = lambda y: f(y) - out * g(y)
expect(abs(combined(0.0401) - combined(0.04)) < 1e-3, "One basis point still moves the two together. Check the step of your slopes.")`,
  solution: String.raw`import numpy as np

def units_to_sell(f, g, x):
    """
    You own one unit of f. How many units of g must you sell, so that a
    small change of x leaves the two together unchanged?
    """
    h = 1e-4
    slope_f = (f(x + h) - f(x - h)) / (2 * h)
    slope_g = (g(x + h) - g(x - h)) / (2 * h)
    return slope_f / slope_g


def long_bond(y):
    return 100 * np.exp(-10 * y)

def short_bond(y):
    return 100 * np.exp(-2 * y)

print(f"{units_to_sell(long_bond, short_bond, 0.04):.3f} units")`,
};

export const cells = { slope, check, sensitivity, fit, units };
