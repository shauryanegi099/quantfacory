import type { Cell } from "@/lib/python/types";

const cost: Cell = {
  id: "9.1/cost",
  title: "Walk through the book",
  prints: ["Taken from each level: [200 300 300 200   0]", "Average price: 100.034", "Cost above the middle: 34.00"],
  code: String.raw`import numpy as np

# The sellers in an invented order book, best price first
price = np.array([100.01, 100.02, 100.04, 100.07, 100.12])
size = np.array([200, 300, 300, 400, 600])
middle = 100.00                      # halfway between 99.99 and 100.01

def fill(size, q):
    """How many shares an order for q takes from each level."""
    before = np.cumsum(size) - size  # shares waiting at better prices
    return np.clip(q - before, 0, size)

def cost(q, price, size, middle):
    """Money paid for q shares above what they cost at the middle price."""
    x = fill(size, q)
    return np.sum(x * price) - q * middle

q = 1000
x = fill(size, q)
print("Shares ahead of each level:", np.cumsum(size) - size)
print("Taken from each level:", x)
print(f"Average price: {np.sum(x * price) / q:.3f}")
print(f"Cost above the middle: {cost(q, price, size, middle):.2f}")`,
};

const check: Cell = {
  id: "9.1/check",
  title: "Three checks",
  prints: ["Check 1. One by one 34.00, formula 34.00", "Check 2. Small order 2.00", "never falls: True"],
  code: String.raw`# Check 1: buy the shares one at a time, always from the cheapest seller
waiting = np.repeat(price, size)     # one number for each share on offer
one_by_one = np.sum(waiting[:q] - middle)
formula = cost(q, price, size, middle)
print(f"Check 1. One by one {one_by_one:.2f}, formula {formula:.2f}, "
      f"difference {abs(one_by_one - formula):.1e}")

# Check 2: a small order pays half the spread on each share, 0.01 here
print(f"Check 2. Small order {cost(200, price, size, middle):.2f}, "
      f"by hand {0.01 * 200:.2f}")

# Check 3: the theorem says that the average price never falls with size
orders = np.arange(1, size.sum() + 1)
average = np.array([cost(n, price, size, middle) / n for n in orders])
print("Check 3. The average cost per share never falls:",
      bool(np.all(np.diff(average) > -1e-9)))
print(f"         from {average[0]:.4f} for one share "
      f"to {average[-1]:.4f} for all {size.sum():,}")`,
};

const sensitivity: Cell = {
  id: "9.1/sensitivity",
  title: "What makes trading expensive?",
  prints: ["order size", "shares waiting"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def cost_bp(q=1000, half_spread=0.01, depth=1.0):
    """Cost of one order in basis points: hundredths of a percent."""
    shift = half_spread - 0.01       # move all sellers up or down together
    paid = cost(q, price + shift, size * depth, middle)
    return 10_000 * paid / (q * middle)

ranges = {                           # a sensible low and high for each input
    "order size": ("q", np.linspace(100, 1800, 35)),
    "half the spread": ("half_spread", np.linspace(0.005, 0.03, 35)),
    "shares waiting (times)": ("depth", np.linspace(0.6, 4, 35)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    costs = [cost_bp(**{key: v}) for v in values]
    ax.plot(values, costs, color="C1", linewidth=2)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], costs[0], costs[-1]])
axes[0].set_ylabel("Cost in basis points")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "cost at low", "cost at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "9.1/fit",
  title: "Learn the cost from your own trades",
  prints: ["SYNTHETIC", "Half the spread", "Each extra 1,000 shares"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC trades, not a real market: 400 orders. For each one a new book is
# made. Its levels are 0.01 apart, and about 300 shares wait at each.
rng = np.random.default_rng(seed=4)
levels = 100 + 0.01 * np.arange(1, 81)
quantity = np.exp(rng.normal(6.6, 0.7, size=400)).round(-1)
per_share = np.empty(400)
for i, n in enumerate(quantity):
    busy = np.exp(rng.normal(0, 0.4))            # some hours are thinner
    waiting = rng.exponential(300 * busy, size=80)
    per_share[i] = cost(n, levels, waiting, 100.0) / n
print("SYNTHETIC: 400 orders, half the spread is 0.0100 in truth")

# A straight line: cost per share = a + b * quantity
(b, a), table = np.polyfit(quantity, per_share, 1, cov=True)
error_b, error_a = np.sqrt(np.diag(table))
print(f"Half the spread:          {a:.4f} ± {1.96 * error_a:.4f}")
print(f"Each extra 1,000 shares: +{1000 * b:.4f} ± {1960 * error_b:.4f}")

# What the line does not explain
left = per_share - (a + b * quantity)
large = quantity > 1500
print(f"Typical miss, small orders: {left[~large].std():.4f}")
print(f"Typical miss, large orders: {left[large].std():.4f}")
print(f"Worst miss:                 {np.abs(left).max():.4f}")

fig, ax = plt.subplots()
ax.scatter(quantity, per_share, s=12, color="C1", alpha=0.6, label="Orders")
line = np.array([0, quantity.max()])
ax.plot(line, a + b * line, color="C2", linewidth=2, label="Fitted line")
ax.set_xlabel("Shares in the order")
ax.set_ylabel("Cost per share")
ax.legend()
plt.show()`,
};

const limit: Cell = {
  id: "9.1/limit",
  title: "Your turn: buy_with_limit",
  code: String.raw`import numpy as np

def buy_with_limit(price, size, q, limit):
    """Buy up to q shares, but never pay more than limit for any of them.

    price: the sellers' prices, best first. size: shares at each price.
    Returns two numbers: the shares bought, and the average price paid.
    If nothing can be bought, the average price is 0.
    """
    raise NotImplementedError


price = np.array([100.01, 100.02, 100.04, 100.07, 100.12])
size = np.array([200, 300, 300, 400, 600])
bought, average = buy_with_limit(price, size, q=1000, limit=100.04)
print(f"Bought {bought} at an average of {average:.4f}")`,
  check: String.raw`import numpy as np
p = np.array([100.01, 100.02, 100.04, 100.07, 100.12])
s = np.array([200, 300, 300, 400, 600])
out = buy_with_limit(p.copy(), s.copy(), 1000, 100.04)
expect(out is not None, "buy_with_limit gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Return two numbers: the shares bought and the average price.")
n, a = out
expect(not close(n, 1000, 1e-6), "You bought all 1,000. The sellers at 100.07 ask more than the limit of 100.04, so only 800 are on offer.")
expect(not close(n, 500, 1e-6), "You bought 500. A seller who asks exactly the limit is still acceptable. Use <= and not <.")
expect(close(n, 800, 1e-6), f"With a limit of 100.04 you can buy 200 + 300 + 300 = 800 shares. You bought {n}.")
expect(not close(a, 80.02, 1e-6), "Divide the money by the 800 shares you bought, not by the 1,000 you wanted.")
expect(not close(a, np.mean(p[:3]), 1e-6), "That is the plain average of three prices. More shares trade at some prices than at others, so weight each price with its shares.")
expect(close(a, 100.025, 1e-6), f"The average price is (200 x 100.01 + 300 x 100.02 + 300 x 100.04) / 800 = 100.025. Yours is {a}.")
n, a = buy_with_limit(p.copy(), s.copy(), 300, 101)
expect(close(n, 300, 1e-6), f"300 shares with a high limit: you should buy exactly 300. You bought {n}. Stop when the order is full.")
expect(close(a, (200 * 100.01 + 100 * 100.02) / 300, 1e-6), f"300 shares cost 200 at 100.01 and 100 at 100.02. Your average is {a}.")
n, a = buy_with_limit(p.copy(), s.copy(), 300, 99.5)
expect(close(n, 0, 1e-9) and close(a, 0, 1e-9), "With a limit of 99.50 nobody sells to you. Return 0 shares and an average price of 0.")`,
  solution: String.raw`import numpy as np

def buy_with_limit(price, size, q, limit):
    """Buy up to q shares, but never pay more than limit for any of them.

    price: the sellers' prices, best first. size: shares at each price.
    Returns two numbers: the shares bought, and the average price paid.
    If nothing can be bought, the average price is 0.
    """
    offered = np.where(price <= limit, size, 0)   # sellers we accept
    before = np.cumsum(offered) - offered
    taken = np.clip(q - before, 0, offered)
    bought = taken.sum()
    if bought == 0:
        return 0, 0
    return bought, np.sum(taken * price) / bought


price = np.array([100.01, 100.02, 100.04, 100.07, 100.12])
size = np.array([200, 300, 300, 400, 600])
bought, average = buy_with_limit(price, size, q=1000, limit=100.04)
print(f"Bought {bought} at an average of {average:.4f}")`,
};

export const cells = { cost, check, sensitivity, fit, limit };
