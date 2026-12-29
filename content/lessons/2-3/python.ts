import type { Cell } from "@/lib/python/types";

const cash: Cell = {
  id: "2.3/cash",
  title: "From a density to an amount of cash",
  prints: ["Chance of no payout:    71.9%", "95% of months cost at most   8.7", "99% of months cost at most  12.2"],
  code: String.raw`import numpy as np

low, top, high = 80, 100, 120     # lowest, most likely and highest price
strike = 105                      # the option pays what is above this

# A grid: 40,001 prices from low to high, all 0.001 apart
price = np.linspace(low, high, 40_001)
step = price[1] - price[0]

# The density: a tent with its top at 100 and an area of 1
half_width = (high - low) / 2
density = (half_width - np.abs(price - top)) / half_width**2

# The distribution function is the area so far. np.cumsum adds up as it goes.
F = np.cumsum(density * step)

# Read the curve forwards: which probability belongs to this price?
no_payout = np.interp(strike, price, F)
print(f"Chance of no payout:    {no_payout:.1%}")

# Read it backwards: which price belongs to this probability?
def cash_needed(level):
    """The payout that is not exceeded with this probability."""
    price_then = np.interp(level, F, price)       # the quantile of the price
    return max(price_then - strike, 0)            # what we would have to pay

for level in [0.50, 0.95, 0.99]:
    print(f"{level:.0%} of months cost at most {cash_needed(level):5.1f}")`,
};

const check: Cell = {
  id: "2.3/check",
  title: "Three checks",
  prints: ["Check 1. Area under the density: 1.000000", "Check 2. Exact 12.1716", "No payout in 71.9%"],
  code: String.raw`# Check 1: a density must have an area of 1
print(f"Check 1. Area under the density: {F[-1]:.6f}")

# Check 2: the exact answer, from the area of a triangle. The price passes
# s with probability (120 - s)**2 / 800 when s is above 100.
exact = 120 - np.sqrt(0.01 * 800) - strike
ours = cash_needed(0.99)
print(f"Check 2. Exact {exact:.4f}, grid {ours:.4f}, error {ours - exact:+.5f}")

# Check 3: simulate months and count. Evenly spread random numbers go in,
# prices come out, because we read the curve backwards.
rng = np.random.default_rng(seed=28)
months = 200_000
u = rng.random(months)                    # even between 0 and 1
prices = np.interp(u, F, price)           # the inverse transform
payout = np.maximum(prices - strike, 0)
covered = (payout <= ours).mean()
error = np.sqrt(0.99 * 0.01 / months)
print(f"Check 3. Covered in {covered:.2%} of months, "
      f"{(covered - 0.99) / error:+.1f} standard errors from 99%")
print(f"         No payout in {(payout == 0).mean():.1%} of months")
print(f"         Average payout {payout.mean():.2f}")`,
};

const sensitivity: Cell = {
  id: "2.3/sensitivity",
  title: "What decides the cash?",
  prints: ["half-width of the tent", "confidence level"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def cash_exact(half_width=20, strike=105, level=0.99):
    """Cash for a tent-shaped price around 100, by the area of a triangle.

    Good for levels of 50% and more, where the price is above 100.
    """
    price_then = 100 + half_width * (1 - np.sqrt(2 * (1 - level)))
    return np.maximum(price_then - strike, 0)

ranges = {                        # a sensible low and high for each input
    "half-width of the tent": ("half_width", np.linspace(10, 30, 21)),
    "strike": ("strike", np.linspace(100, 115, 21)),
    "confidence level": ("level", np.linspace(0.90, 0.999, 41)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    needed = cash_exact(**{key: values})
    ax.plot(values, needed, color="C2", linewidth=2)
    ax.axhline(cash_exact(), color="C0", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], needed[0], needed[-1]])
axes[0].set_ylabel("Cash needed")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "cash at low", "cash at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.3/fit",
  title: "Fit the tent to past months",
  prints: ["SYNTHETIC", "Half-width of the tent", "Months that cost more"],
  code: String.raw`# SYNTHETIC month-end prices, 100 at the start of each month. They come from
# a distribution with fatter ends than the tent, and the same spread as a
# tent with a half-width of 20.
maker = np.random.default_rng(seed=11)
n = 600
spread = 20 / np.sqrt(6)          # the standard deviation of such a tent
# Draws from standard_t(4) have fat ends and a standard deviation of sqrt(2)
seen = 100 + spread * maker.standard_t(4, n) / np.sqrt(2)
print("SYNTHETIC: 600 months. The tent is the wrong shape, on purpose")

# A tent with half-width w has a standard deviation of w / sqrt(6)
sd = seen.std(ddof=1)
w_hat = np.sqrt(6) * sd
# The error of a measured spread. Wild months make it larger, and the fourth
# powers measure that. Take these two lines on trust.
fourth = np.mean((seen - seen.mean())**4) / sd**4
w_error = w_hat * np.sqrt((fourth - 1) / (4 * n))
print(f"Half-width of the tent: {w_hat:.1f} ± {1.96 * w_error:.1f}")

# How often did the fitted tent promise too little?
cash_fit = cash_exact(half_width=w_hat)
cost = np.maximum(seen - strike, 0)
over = int((cost > cash_fit).sum())
print(f"The tent says {cash_fit:.1f} in cash covers 99% of months")
print(f"Months that cost more: {over}, where 1% would be {0.01 * n:.0f}")
print(f"Worst month: {cost.max():.1f}")
print(f"The data's own 99% quantile: {np.quantile(cost, 0.99):.1f}")

# The share of months at or below each price, beside the fitted curve
x = np.linspace(seen.min(), seen.max(), 500)
z = np.clip((x - 100) / w_hat, -1, 1)
tent = np.where(z < 0, (1 + z)**2 / 2, 1 - (1 - z)**2 / 2)
fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
for ax in axes:
    ax.step(np.sort(seen), np.arange(1, n + 1) / n, color="C1",
            label="Share of months")
    ax.plot(x, tent, color="C2", label="Fitted tent")
    ax.set_xlabel("Price at the end of the month")
axes[0].set_ylabel("Probability up to this price")
axes[0].legend()
axes[1].set_xlim(110, seen.max())
axes[1].set_ylim(0.90, 1.004)
axes[1].set_title("The upper end")
plt.tight_layout()
plt.show()`,
};

const quantile: Cell = {
  id: "2.3/quantile",
  title: "Your turn: quantile",
  code: String.raw`import numpy as np

def quantile(values, probs, level):
    """Smallest value whose cumulative probability reaches the level.

    values: what can happen, in any order. probs: their probabilities.
    """
    raise NotImplementedError


loss = [0, 50, 10, 200]
chance = [0.70, 0.04, 0.25, 0.01]
print(quantile(loss, chance, 0.97))`,
  check: String.raw`import numpy as np
loss = [0, 50, 10, 200]
chance = [0.70, 0.04, 0.25, 0.01]
out = quantile(loss, chance, 0.97)
expect(out is not None, "quantile gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one value. Yours has {np.size(out)}.")
expect(not close(out, 200, 1e-9) , "Too high. Are the values put in order, together with their probabilities, before you add up?")
expect(not close(out, 10, 1e-9), "The losses up to 10 have a probability of 0.95 only. That does not reach 0.97.")
expect(not (0 < float(out) < 1), "That looks like a probability. Return the value that belongs to it.")
expect(close(out, 50, 1e-9), f"At 97% the answer is 50. Yours is {out}.")
expect(close(quantile(loss, chance, 0.5), 0, 1e-9), "At 50% the answer is 0, because a loss of 0 alone has probability 0.70.")
expect(close(quantile(loss, chance, 0.995), 200, 1e-9), "At 99.5% only the largest loss reaches the level.")
expect(close(quantile([3, 1, 2], [0.5, 0.2, 0.3], 0.4), 2, 1e-9), "Try [3, 1, 2] with chances [0.5, 0.2, 0.3] at 0.4. In order, the sums are 0.2, 0.5 and 1, so the answer is 2.")
expect(close(quantile([1, 2], [0.5, 0.5], 0.5), 1, 1e-9), "A sum that is exactly the level has reached it. Compare with >= and not with >.")`,
  solution: String.raw`import numpy as np

def quantile(values, probs, level):
    """Smallest value whose cumulative probability reaches the level.

    values: what can happen, in any order. probs: their probabilities.
    """
    values, probs = np.array(values), np.array(probs)
    order = np.argsort(values)              # positions, smallest value first
    F = np.cumsum(probs[order])             # the distribution function
    first = np.argmax(F >= level)           # position of the first True
    return values[order][first]


loss = [0, 50, 10, 200]
chance = [0.70, 0.04, 0.25, 0.01]
print(quantile(loss, chance, 0.97))`,
};

export const cells = { cash, check, sensitivity, fit, quantile };
