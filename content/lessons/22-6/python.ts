import type { Cell } from "@/lib/python/types";

const perpetual: Cell = {
  id: "22.6/perpetual",
  title: "The perpetual, and the trade against it",
  prints: ["Fair price", "a year", "closed by force"],
  code: String.raw`import numpy as np

# The long side pays kappa (F - S) per year. Then F = S kappa / (kappa - gap),
# where gap is the interest on money less the interest on the coin.
kappa, gap = 3 * 365.0, 0.05                 # the premium, paid three times a day
S = 2000.0
F = S * kappa / (kappa - gap)
print(f"Fair price: {F:.3f} with the coin at {S:.0f}")
print(f"The long side pays {kappa * (F - S) / S:.2%} a year")
print(f"The market asks 0.010% every eight hours: {3 * 365 * 0.0001:.2%} a year")

# Own the coin and sell the perpetual: the price does not matter, the payments
# are yours. But the sold contract needs money of its own when the price rises.
rng = np.random.default_rng(seed=226)
sigma, days, hour = 0.80, 30, 1 / (24 * 365)
z = rng.standard_normal((4000, days * 24))
path = np.cumsum(sigma * np.sqrt(hour) * z - sigma**2 * hour / 2, axis=1)
highest = np.exp(path).max(axis=1) - 1
print("\nMoney behind the    closed when      closed by force")
print("sold contract       the coin rises   within 30 days")
for part in (0.50, 0.20, 0.10, 0.05):
    move = part - 0.005                      # the exchange keeps a small rest
    print(f"  {part:4.0%} of its size   {move:10.1%} "
          f"{np.mean(highest > move):17.0%}")`,
};

const pool: Cell = {
  id: "22.6/pool",
  title: "A pool, its lender and its visitors",
  prints: ["You get", "Price in the pool", "Loss against rebalancing"],
  code: String.raw`coins, money = 100.0, 200_000.0              # the pool; the product stays fixed

print(" You sell    You get   per coin   Price in the pool after")
for q in (1, 5, 10, 25):
    out = money - coins * money / (coins + q)
    after = (money - out) / (coins + q)
    print(f"{q:5d} coins {out:10,.0f} {out / q:9,.0f} {after:14,.0f}")

def run_pool(sigma, fee, days=30, per_day=288, n=500, seed=1):
    """Pools of value 1. Arbitrage traders come whenever it pays.
    Gives back: value at the end, what rebalancing earned, fees."""
    rng = np.random.default_rng(seed)
    dt = 1 / 365 / per_day
    P = np.ones(n)
    x, y = np.full(n, 0.5), np.full(n, 0.5)
    rebalance, fees = np.zeros(n), np.zeros(n)
    for _ in range(days * per_day):
        new = P * np.exp(sigma * np.sqrt(dt) * rng.standard_normal(n)
                         - sigma**2 * dt / 2)
        rebalance += x * (new - P)              # the same coins, traded at P
        P, p, k = new, y / x, x * y
        p = np.clip(p, P * (1 - fee), P / (1 - fee))    # a band without trade
        nx, ny = np.sqrt(k / p), np.sqrt(k * p)
        paid = np.maximum(ny - y, 0) + np.maximum(nx - x, 0) * P
        fees += paid * fee / (1 - fee)
        x, y = nx, ny
    return x * P + y, rebalance, fees

sigma = 0.80
V, reb, fees = run_pool(sigma, fee=0.003)
loss = (reb - (V - 1)).mean()
print("\n30 days, volatility 80%, in % of the pool:")
print(f"Loss against rebalancing:      {100 * loss:.3f}")
print(f"sigma^2 / 8 times the time:    {100 * sigma**2 / 8 * 30 / 365:.3f}")
print(f"Fees paid by the arbitrageurs: {100 * fees.mean():.3f}")`,
};

const check: Cell = {
  id: "22.6/check",
  title: "Three tests",
  prints: ["Price path", "Traders", "All passed: True"],
  code: String.raw`# Test 1: without fees the pool has the value sqrt(P) at every price
rng = np.random.default_rng(seed=6)
P = np.exp(np.cumsum(0.02 * rng.standard_normal(1000)))
x, y = 0.5, 0.5
worst = 0.0
for price in P:
    k = x * y
    x, y = np.sqrt(k / price), np.sqrt(k * price)
    worst = max(worst, abs(x * price + y - np.sqrt(price)))
print(f"Price path of 1000 steps: largest error {worst:.1e}")

# Test 2: no trade order can take more out than the curve allows
x, y = 100.0, 200_000.0
for q in rng.normal(0, 5, 500):                  # buyers and sellers at random
    if x + q > 1:
        y, x = x * y / (x + q), x + q
print(f"Traders come 500 times: product {x * y:,.0f} (at first 20,000,000)")

# Test 3: with a tiny fee and small steps, the loss must be sigma^2 / 8
V, reb, _ = run_pool(0.8, fee=1e-9, days=5, per_day=1440, n=2000, seed=3)
each = reb - (V - 1)
error = 1.96 * each.std() / np.sqrt(each.size)
want = 0.8**2 / 8 * 5 / 365
print(f"Loss in 5 days: {each.mean():.6f} ± {error:.6f}, formula {want:.6f}")
print("All passed:", bool(worst < 1e-9 and abs(x * y / 2e7 - 1) < 1e-9
                          and abs(each.mean() - want) < 2 * error + 1e-5))`,
};

const sensitivity: Cell = {
  id: "22.6/sensitivity",
  title: "Which fee, which volatility?",
  prints: ["Volatility", "Fee"],
  code: String.raw`import matplotlib.pyplot as plt

year = 365 / 30
print("In % of the pool per year, arbitrage only")
print("Volatility    loss   back in fees   left to earn from others")
for s in (0.4, 0.8, 1.2):
    V, reb, fees = run_pool(s, 0.003)
    lost, back = (reb - (V - 1)).mean() * year, fees.mean() * year
    print(f"{s:8.0%} {100 * lost:9.1f} {100 * back:12.1f} "
          f"{100 * (lost - back):18.1f}")

print("\nFee       back in fees, volatility 80%")
levels, left = (0.0005, 0.001, 0.003, 0.01), []
for f in levels:
    V, reb, fees = run_pool(0.8, f)
    left.append(1 - fees.mean() / (reb - (V - 1)).mean())
    print(f"{f:.2%} {1 - left[-1]:12.0%} of the loss")

fig, ax = plt.subplots()
g = np.linspace(0.25, 4, 200)
ax.plot(g, 100 * (2 * np.sqrt(g) / (1 + g) - 1), color="C0",
        label="Pool against holding")
ax.axhline(0, color="C2", linestyle="--")
ax.set_xlabel("Price at the end, in units of the first price")
ax.set_ylabel("Difference, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "22.6/fit",
  title: "Was it a good year for the lender?",
  prints: ["SYNTHETIC", "Fees", "break even"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC pool, one year, 5-minute prices. Volatility changes from day to day.
# Ordinary customers trade about 4% of the pool a day, whatever the price does.
maker = np.random.default_rng(seed=260)
level = np.zeros(365)
for d in range(1, 365):
    level[d] = 0.95 * level[d - 1] + 0.16 * maker.standard_normal()
vol = 0.70 * np.exp(level - 0.1)
fee, dt = 0.003, 1 / 365 / 288
x = y = 0.5
P, earned, seen, worth, moved = 1.0, [], [], [1.0], 0.0
for d in range(365):
    today, var = 0.0, 0.0
    size = 0.04 * np.exp(0.5 * maker.standard_normal() - 0.125)
    for z in maker.standard_normal(288):
        step = vol[d] * np.sqrt(dt) * z - vol[d]**2 * dt / 2
        moved += x * P * (np.exp(step) - 1)
        P, var = P * np.exp(step), var + step**2
        k, p = x * y, y / x
        q = min(max(p, P * (1 - fee)), P / (1 - fee))
        nx, ny = (k / q)**0.5, (k * q)**0.5
        today += (max(ny - y, 0) + max(nx - x, 0) * P) * fee / (1 - fee)
        x, y = nx, ny
    value = x * P + y
    earned.append(today / value + size * fee)
    seen.append(var * 365)
    worth.append(value)

earned, seen, worth = np.array(earned), np.array(seen), np.array(worth)
print("SYNTHETIC pool, 365 days")
print(f"Fees: {100 * earned.sum():.1f}% of the pool in the year")
lost = seen.mean() / 8
print(f"Loss against rebalancing by the formula: {100 * lost:.1f}%")
print(f"Left for the lender: {100 * (earned.sum() - lost):+.1f}%")

# Fees per year on a day = a + b * variance of that day
A = np.column_stack([np.ones(365), seen])
(a, b), *_ = np.linalg.lstsq(A, 365 * earned, rcond=None)
print(f"\nFitted: fees = {100 * a:.1f}% + {b:.3f} x variance")
print("The loss against rebalancing is 0.125 x variance")
level = np.sqrt(a / (1 / 8 - b))
print(f"They break even at a volatility of {level:.0%}")

fig, ax = plt.subplots()
g = np.linspace(0, seen.max(), 50)
ax.plot(seen, 36500 * earned, ".", color="C0", label="Fees, one dot per day")
ax.plot(g, 100 * (a + b * g), color="C4", label="Fitted line")
ax.plot(g, 100 * g / 8, color="C1", label="Loss against rebalancing")
ax.set_xlabel("Variance of the day, per year")
ax.set_ylabel("% of the pool, per year")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "22.6/exercise",
  title: "Your turn: the best visit",
  code: String.raw`import numpy as np

def best_visit(coins, money, price, fee=0.003):
    """The market price is "price". What does an arbitrage trader
    gain from one best trade with the pool? Of all that is paid
    in, only the part 1 - fee counts for the fixed product."""
    raise NotImplementedError


print(round(best_visit(100, 200_000, 2100), 2))
print(round(best_visit(100, 200_000, 1900), 2))
print(round(best_visit(100, 200_000, 2004), 2))`,
  check: String.raw`import numpy as np

def right(x, y, P, fee=0.003):
    k, p = x * y, y / x
    if P * (1 - fee) > p:
        q = P * (1 - fee)
        return P * (x - (k / q)**0.5) - ((k * q)**0.5 - y) / (1 - fee)
    if P / (1 - fee) < p:
        q = P / (1 - fee)
        return (y - (k * q)**0.5) - P * ((k / q)**0.5 - x) / (1 - fee)
    return 0.0

a = best_visit(100, 200_000, 2100)
expect(a is not None, "best_visit gives nothing back. Does it end with a return line?")
free = right(100, 200_000, 2100, 0.0)
expect(not close(a, free, 0.05), "That is the gain without a fee. Of the money paid in, only the part 1 - fee counts.")
expect(close(a, right(100, 200_000, 2100), 0.02), f"With the market at 2,100 the best visit gains {right(100, 200_000, 2100):.2f}. Yours is {float(a):.2f}. Buy coins until the pool's price is 2,100 (1 - fee).")
b = best_visit(100, 200_000, 1900)
expect(close(b, right(100, 200_000, 1900), 0.02), f"With the market at 1,900 the trader sells coins to the pool and gains {right(100, 200_000, 1900):.2f}. Yours is {float(b):.2f}. Here the fee is taken from the coins.")
expect(close(best_visit(100, 200_000, 2004), 0, 1e-9), "At 2,004 the gap is smaller than the fee. The best visit is no visit: 0.")
expect(close(best_visit(50, 50, 1.2, 0.01), right(50, 50, 1.2, 0.01), 1e-6), "Another pool and another fee give a wrong gain. Do you use coins, money and fee everywhere?")`,
  solution: String.raw`import numpy as np

def best_visit(coins, money, price, fee=0.003):
    """The market price is "price". What does an arbitrage trader
    gain from one best trade with the pool? Of all that is paid
    in, only the part 1 - fee counts for the fixed product."""
    k, here = coins * money, money / coins
    if price * (1 - fee) > here:             # coins are cheap here: buy
        end = price * (1 - fee)
        got = coins - np.sqrt(k / end)
        paid = (np.sqrt(k * end) - money) / (1 - fee)
        return price * got - paid
    if price / (1 - fee) < here:             # coins are dear here: sell
        end = price / (1 - fee)
        got = money - np.sqrt(k * end)
        paid = (np.sqrt(k / end) - coins) / (1 - fee)
        return got - price * paid
    return 0.0


print(round(best_visit(100, 200_000, 2100), 2))
print(round(best_visit(100, 200_000, 1900), 2))
print(round(best_visit(100, 200_000, 2004), 2))`,
};

export const cells = { perpetual, pool, check, sensitivity, fit, exercise };
