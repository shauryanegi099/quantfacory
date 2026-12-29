import type { Cell } from "@/lib/python/types";

const area: Cell = {
  id: "0.4/area",
  title: "The average refund as an area",
  prints: ["All probabilities together  1.0000", "Average delay               6.00", "Average refund              2.27"],
  code: String.raw`import numpy as np

def area(f, a, b, n=20_000):
    """Area under f from a to b, with n strips measured in their middle."""
    width = (b - a) / n
    middles = a + width * (np.arange(n) + 0.5)
    return np.sum(f(middles)) * width

mean = 6.0            # average delay in minutes
free = 10.0           # no refund for the first 10 minutes
rate = 2.0            # refund per minute after that

def density(x):
    """How likely a delay near x is, per minute."""
    return np.exp(-x / mean) / mean

def refund(x):
    return rate * np.maximum(x - free, 0)

end = 200             # far enough: hardly any train is later than this
total = area(density, 0, end)
average_delay = area(lambda x: x * density(x), 0, end)
average_refund = area(lambda x: refund(x) * density(x), 0, end)

print(f"All probabilities together  {total:.4f}")
print(f"Average delay               {average_delay:.2f}")
print(f"Average refund              {average_refund:.2f}")
print(f"Refund of the average train {refund(average_delay):.2f}")
print(f"Budget for a million tickets {1e6 * average_refund:,.0f}")`,
};

const check: Cell = {
  id: "0.4/check",
  title: "Is the area right?",
  prints: ["Error", "4.0", "Call option as an area  10.4506"],
  code: String.raw`import pandas as pd

# Check 1: the exact answer, worked out by hand in this lesson
exact = rate * mean * np.exp(-free / mean)
print(f"Exact   {exact:.6f}")
print(f"Strips  {average_refund:.6f}")
print(f"Error   {average_refund - exact:+.1e}")

# Check 2: twice the strips should leave a quarter of the error
cost = lambda x: refund(x) * density(x)
rows = []
for n in [100, 200, 400, 800]:
    rows.append([n, area(cost, free, end, n) - exact])
table = pd.DataFrame(rows, columns=["strips", "error"])
table["times smaller"] = (table["error"].shift() / table["error"]).round(1)
print()
print(table.to_string(index=False, na_rep=""))

# Check 3: the same function on another problem with a known answer.
# A call on a stock at 100, strike 100, 5% interest, 20% volatility, 1 year
def payoff_today(z):
    stock = 100 * np.exp(0.05 - 0.20**2 / 2 + 0.20 * z)
    return np.exp(-0.05) * np.maximum(stock - 100, 0)

bell = lambda z: np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
price = area(lambda z: payoff_today(z) * bell(z), -8, 8)
print(f"\nCall option as an area  {price:.4f}   (known value 10.4506)")`,
};

const sensitivity: Cell = {
  id: "0.4/sensitivity",
  title: "What drives the bill?",
  prints: ["average delay", "free minutes", "refund per minute"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def bill(mean=6.0, free=10.0, rate=2.0):
    """Average refund per ticket."""
    f = lambda x: rate * np.maximum(x - free, 0) * np.exp(-x / mean) / mean
    return area(f, free, free + 30 * mean, 4000)

ranges = {
    "average delay": ("mean", np.linspace(3, 9, 13)),
    "free minutes": ("free", np.linspace(5, 15, 11)),
    "refund per minute": ("rate", np.linspace(1, 3, 9)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    bills = [bill(**{key: v}) for v in values]
    ax.plot(values, bills, marker="o", markersize=3)
    ax.axhline(bill(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], bills[0], bills[-1]])
axes[0].set_ylabel("Average refund per ticket")
plt.tight_layout()
plt.show()

columns = ["input, half to one and a half times", "low", "high",
           "bill at low", "bill at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "0.4/fit",
  title: "Fit the delays, and compare the bill",
  prints: ["SYNTHETIC", "Average delay", "Refund from the model", "Refund in the data", "Over 30 minutes"],
  code: String.raw`maker = np.random.default_rng(seed=11)

# SYNTHETIC delays, not a real railway. On most days trains are 5 minutes
# late on average. On one day in twenty something breaks, and it is 25.
n = 20_000
broken = maker.random(n) < 0.05
delays = maker.exponential(np.where(broken, 25.0, 5.0))
print(f"SYNTHETIC delays of {n:,} trains")

# The model has one parameter, the average delay. Estimate it.
m = delays.mean()
m_error = delays.std(ddof=1) / np.sqrt(n)
print(f"Average delay          {m:.2f} ± {1.96 * m_error:.2f}")

paid = 2.0 * np.maximum(delays - 10, 0)
p_error = paid.std(ddof=1) / np.sqrt(n)
print(f"Refund from the model  {bill(mean=m):.2f}")
print(f"Refund in the data     {paid.mean():.2f} ± {1.96 * p_error:.2f}")
print(f"Over 30 minutes: model {np.exp(-30 / m):.2%}, "
      f"data {np.mean(delays > 30):.2%}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.5))
x = np.linspace(0, 80, 400)
for ax in axes:
    ax.hist(delays, bins=np.arange(0, 82, 2), density=True, color="C1",
            alpha=0.5, label="Delays (synthetic)")
    ax.plot(x, np.exp(-x / m) / m, color="C2", label="Fitted model")
    ax.set_xlabel("Minutes late")
axes[0].set_ylabel("Share of trains per minute")
axes[0].legend()
axes[1].set_yscale("log")
axes[1].set_ylim(1e-5, 0.3)
axes[1].yaxis.set_major_formatter("{x:.3%}")
axes[1].set_title("The same picture with a log scale")
plt.tight_layout()
plt.show()`,
};

const average: Cell = {
  id: "0.4/average",
  title: "Your turn: average_payoff",
  code: String.raw`import numpy as np

def average_payoff(payoff, density, a, b, n=10_000):
    """
    The average of payoff(x) when x has the given density between a and b.
    Use n strips, with the height taken in the middle of each strip.
    """
    raise NotImplementedError


# A bus comes every 20 minutes and you arrive at a random moment.
# You pay 3 for every minute that you wait longer than 12.
wait_density = lambda x: np.full_like(x, 1 / 20)
cost = lambda x: 3 * np.maximum(x - 12, 0)
print(f"Average cost {average_payoff(cost, wait_density, 0, 20):.3f}")`,
  check: String.raw`import numpy as np
flat = lambda x: np.full_like(np.asarray(x, dtype=float), 1 / 20)
cost = lambda x: 3 * np.maximum(np.asarray(x) - 12, 0)
out = average_payoff(cost, flat, 0, 20, 2000)
expect(out is not None, "average_payoff gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}. Add the strips up.")
expect(not close(out, 480, 1), "You added the heights and forgot the width of a strip. Multiply the sum by (b - a) / n.")
expect(not close(out, 96, 0.5), "That is the area under the payoff alone. Each outcome has to be multiplied by how likely it is.")
expect(not close(out, 0.24, 0.01), "That is the average height of the strips. Multiply it by b - a, the length of the whole range.")
expect(not close(out, 0.0024, 1e-4), "You divided by n once too often. The width (b - a) / n already contains it.")
expect(close(out, 4.8, 0.01), f"For the bus the average cost is 4.80. Yours is {float(out):.3f}.")
square = average_payoff(lambda x: x**2, lambda x: np.ones_like(x), 0.0, 1.0, 10)
expect(not close(square, 0.285, 1e-6), "You take the height at the left edge of each strip. The task asks for the middle: a + width * (i + 0.5).")
expect(not close(square, 0.385, 1e-6), "You take the height at the right edge of each strip. The task asks for the middle: a + width * (i + 0.5).")
expect(close(square, 0.3325, 1e-6), f"With 10 strips, x squared on 0 to 1 should give 0.3325. Yours is {float(square):.4f}. Are there exactly n strips, each measured in its middle?")
shifted = average_payoff(lambda x: x, lambda x: np.full_like(x, 0.5), 4.0, 6.0, 100)
expect(close(shifted, 5, 1e-6), f"Between 4 and 6 with equal chances the average is 5. Yours is {float(shifted):.3f}. Do your strips start at a?")`,
  solution: String.raw`import numpy as np

def average_payoff(payoff, density, a, b, n=10_000):
    """
    The average of payoff(x) when x has the given density between a and b.
    Use n strips, with the height taken in the middle of each strip.
    """
    width = (b - a) / n
    middles = a + width * (np.arange(n) + 0.5)
    return np.sum(payoff(middles) * density(middles)) * width


# A bus comes every 20 minutes and you arrive at a random moment.
# You pay 3 for every minute that you wait longer than 12.
wait_density = lambda x: np.full_like(x, 1 / 20)
cost = lambda x: 3 * np.maximum(x - 12, 0)
print(f"Average cost {average_payoff(cost, wait_density, 0, 20):.3f}")`,
};

export const cells = { area, check, sensitivity, fit, average };
