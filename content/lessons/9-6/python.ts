import type { Cell } from "@/lib/python/types";

const strategies: Cell = {
  id: "9.6/strategies",
  title: "What each strategy costs, and when it gains",
  prints: ["straddle          7.98", "92.0 and 108.0", "butterfly         3.69"],
  code: String.raw`import numpy as np

S0, quoted, T = 100.0, 0.20, 0.25    # share, volatility in the quotes, years

def payoff(legs, S):
    """What the legs pay at the final price S. A leg is (count, kind, strike)."""
    total = np.zeros_like(S)
    for count, kind, K in legs:
        if kind == "call":
            total = total + count * np.maximum(S - K, 0)
        elif kind == "put":
            total = total + count * np.maximum(K - S, 0)
        else:                                  # the share itself
            total = total + count * S
    return total

def average(f, sigma=quoted, mean=S0):
    """Average of f(final price) for a lognormal price with this mean."""
    z = np.linspace(-8, 8, 4001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    final = mean * np.exp(-sigma**2 * T / 2 + sigma * np.sqrt(T) * z)
    return np.trapezoid(f(final) * density, z)

def cost(legs):
    """Fair price without interest: the average payoff as the quotes see it."""
    return average(lambda S: payoff(legs, S))

book = {
    "straddle":    [(1, "call", 100), (1, "put", 100)],
    "strangle":    [(1, "put", 95), (1, "call", 105)],
    "call spread": [(1, "call", 100), (-1, "call", 110)],
    "butterfly":   [(1, "call", 90), (-2, "call", 100), (1, "call", 110)],
}

S = np.linspace(60, 140, 80_001)
print("strategy          cost   zero profit at    chance of a gain")
for name, legs in book.items():
    paid = cost(legs)
    profit = payoff(legs, S) - paid
    zero = S[1:][np.sign(profit[1:]) != np.sign(profit[:-1])]   # sign changes
    chance = average(lambda x: payoff(legs, x) > paid)
    where = " and ".join(f"{x:.1f}" for x in zero)
    print(f"{name:<14} {paid:7.2f}   {where:<16} {chance:>10.0%}")`,
};

const check: Cell = {
  id: "9.6/check",
  title: "The parts and the whole",
  prints: ["Call 100: 3.9878", "The V out of cash, shares and calls: largest gap 0.0", "All passed: True"],
  code: String.raw`good = True

# 1. A known price: this site's pricing library gives 3.9878 for both options
for kind in ("call", "put"):
    price = cost([(1, kind, 100)])
    good = good and abs(price - 3.9878) < 5e-5
    print(f"{kind.capitalize()} 100: {price:.4f}")

# 2. The recipe: |S - 100| is 100 in cash, minus one share, plus two calls
whole = payoff(book["straddle"], S)
recipe = 100 + payoff([(-1, "share", None), (2, "call", 100)], S)
gap = np.max(np.abs(whole - recipe))
good = good and gap < 1e-9
print(f"The V out of cash, shares and calls: largest gap {gap:.1f}")
by_recipe = 100 - S0 + 2 * cost([(1, "call", 100)])
print(f"Its cost by the recipe: {by_recipe:.2f}")
good = good and abs(by_recipe - cost(book["straddle"])) < 1e-6

# 3. A strategy costs what its legs cost
for name, legs in book.items():
    apart = sum(count * cost([(1, kind, K)]) for count, kind, K in legs)
    good = good and abs(apart - cost(legs)) < 1e-9

# 4. No profit on average when the share moves as the quotes assume
for name, legs in book.items():
    left = average(lambda x: payoff(legs, x) - cost(legs))
    good = good and abs(left) < 1e-9
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "9.6/sensitivity",
  title: "A bet on size, or a bet on direction?",
  prints: ["straddle      -3.99     3.98", "butterfly      2.41"],
  code: String.raw`import matplotlib.pyplot as plt

def profit(legs, sigma=quoted, mean=S0):
    """Average profit if the share behaves differently from the quotes."""
    return average(lambda x: payoff(legs, x), sigma, mean) - cost(legs)

swings = np.linspace(0.10, 0.30, 9)     # how much the share really swings
means = np.linspace(95, 105, 9)         # where it ends on average

print("average profit    swings 10%  swings 30%   mean 95   mean 105")
fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.8), sharey=True)
for i, (name, legs) in enumerate(book.items()):
    a = [profit(legs, sigma=v) for v in swings]
    b = [profit(legs, mean=m) for m in means]
    print(f"{name:<13} {a[0]:>5.2f}    {a[-1]:>5.2f}      "
          f"{b[0]:>5.2f}     {b[-1]:>5.2f}")
    axes[0].plot(100 * swings, a, color=f"C{i}", label=name)
    axes[1].plot(means, b, color=f"C{i}", label=name)
axes[0].set_xlabel("Real volatility, % (the quotes say 20)")
axes[1].set_xlabel("Average final price (the quotes say 100)")
axes[0].set_ylabel("Average profit")
for ax in axes:
    ax.axhline(0, color="C4", linewidth=1)
axes[0].legend(fontsize=8)
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "9.6/fit",
  title: "Ten years of selling straddles",
  prints: ["SYNTHETIC", "Average profit", "Quarters needed"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC share, not a real market. Its volatility comes in waves.
def quarters(n, seed):
    """Final price after 63 trading days, n times, each from 100."""
    maker = np.random.default_rng(seed)
    wave = maker.standard_normal(n)              # some quarters are wilder
    daily = np.zeros(n)
    for _ in range(63):
        wave = 0.97 * wave + np.sqrt(1 - 0.97**2) * maker.standard_normal(n)
        vol = 0.17 * np.exp(0.45 * wave - 0.10) / np.sqrt(252)
        daily = daily - vol**2 / 2 + vol * maker.standard_normal(n)
    return 100 * np.exp(daily)

straddle = book["straddle"]
price = cost(straddle)                           # quoted with 20%, every time
final = quarters(40, seed=96)                    # ten years
won = price - payoff(straddle, final)            # the seller's side

mean, sd = won.mean(), won.std(ddof=1)
error = 1.96 * sd / np.sqrt(len(won))
many = quarters(400_000, seed=1)                 # so many that luck is gone
truth = np.mean(price - payoff(straddle, many))
print("SYNTHETIC: 40 quarters, one straddle sold in each")
print(f"Average profit {mean:.2f} ± {error:.2f} a quarter "
      f"(the truth is {truth:.2f})")
print(f"Quarters with a gain {np.mean(won > 0):.0%}, "
      f"worst quarter {won.min():.1f}")
print(f"Quarters needed until the truth stands out: "
      f"{(1.96 * sd / truth)**2:.0f}")

# The worst of 40 quarters: in this market, and in a lognormal model with
# the same overall spread but one constant volatility
rng = np.random.default_rng(seed=2)
spread = np.std(np.log(many / 100))
z = rng.standard_normal(400_000)
model = 100 * np.exp(-spread**2 / 2 + spread * z)
worst = [np.median((price - payoff(straddle, x)).reshape(-1, 40).min(axis=1))
         for x in (many, model)]
print(f"Typical worst of 40 quarters: {worst[0]:.1f}, "
      f"in the lognormal model {worst[1]:.1f}")

fig, ax = plt.subplots(figsize=(8, 3.6))
ax.bar(range(1, 41), won, color=["C0" if w > 0 else "C1" for w in won])
ax.plot(range(1, 41), won.cumsum(), color="C2", label="Added up")
ax.set_xlabel("Quarter")
ax.set_ylabel("Profit of the seller")
ax.legend()
plt.show()`,
};

const recipe: Cell = {
  id: "9.6/recipe",
  title: "Your turn: recipe",
  code: String.raw`import numpy as np

def recipe(corners, values, left, right):
    """Build a payoff made of straight pieces out of cash, shares and calls.

    corners  strikes at which the payoff bends, from low to high
    values   the payoff at each corner
    left     slope of the payoff below the first corner
    right    slope of the payoff above the last corner
    Give back (cash, shares, calls), with one number of calls per corner.
    """
    raise NotImplementedError


# A straddle: a V with its tip at 100
cash, shares, calls = recipe([100], [0], left=-1, right=1)
print(cash, shares, calls)`,
  check: String.raw`import numpy as np
def rebuilt(out, S):
    cash, shares, calls, K = out
    return cash + shares * S + sum(n * np.maximum(S - k, 0) for n, k in zip(calls, K))
out = recipe([100], [0], -1, 1)
expect(out is not None, "recipe gives nothing back. Does it end with a return line?")
expect(isinstance(out, (tuple, list)) and len(out) == 3, "Give back three things: cash, shares, calls.")
cash, shares, calls = out
expect(np.size(calls) == 1, f"A straddle has one corner, so one number of calls. Yours has {np.size(calls)}.")
expect(close(shares, -1, 1e-9), f"Below the first corner no call counts, so the shares alone must make the left slope, -1. Yours: {shares}.")
expect(not close(np.ravel(calls)[0], 1, 1e-9), "The slope goes from -1 to +1. That is a change of 2, so it takes 2 calls. You gave the new slope, not the change.")
expect(close(np.ravel(calls)[0], 2, 1e-9), f"The slope changes from -1 to +1 at 100, so 2 calls. Yours: {np.ravel(calls)[0]}.")
expect(not close(cash, 0, 1e-9), "The cash is what the payoff would be at a price of 0, not at the first corner. Follow the left slope down to 0.")
expect(close(cash, 100, 1e-9), f"At a price of 0, the V stands at 100, so the cash is 100. Yours: {cash}.")
S = np.linspace(0, 200, 401)
K, g = [90, 100, 110], [0, 10, 0]
cash, shares, calls = recipe(K, g, 0, 0)
want = np.interp(S, K, g)
expect(np.size(calls) == 3, "The butterfly has three corners. Give one number of calls for each.")
expect(np.allclose(np.ravel(calls), [1, -2, 1]), f"The straddle works, the butterfly with corners at 90, 100, 110 does not. The calls should be 1, -2, 1. Yours: {np.ravel(calls)}.")
expect(np.allclose(rebuilt((cash, shares, np.ravel(calls), K), S), want), f"The calls of the butterfly are right, the rest is not. It pays nothing below 90, so it needs no cash and no shares. Yours: {cash} and {shares}.")
K, g = [80, 100, 130], [5, 5, 20]
cash, shares, calls = recipe(K, g, 2, -1)
want = np.where(S < 80, 5 + 2 * (S - 80), np.where(S > 130, 20 - (S - 130), np.interp(S, K, g)))
expect(np.allclose(rebuilt((cash, shares, np.ravel(calls), K), S), want), "It fails when the corners are not equally far apart. Divide each rise by its own distance.")`,
  solution: String.raw`import numpy as np

def recipe(corners, values, left, right):
    """Build a payoff made of straight pieces out of cash, shares and calls."""
    K = np.array(corners, dtype=float)
    g = np.array(values, dtype=float)
    inside = np.diff(g) / np.diff(K)               # slopes between corners
    slopes = np.concatenate([[left], inside, [right]])
    calls = np.diff(slopes)                        # each bend, one strike
    cash = g[0] - left * K[0]                      # follow the slope to 0
    return cash, left, calls


# A straddle: a V with its tip at 100
cash, shares, calls = recipe([100], [0], left=-1, right=1)
print(cash, shares, calls)`,
};

export const cells = { strategies, check, sensitivity, fit, recipe };
