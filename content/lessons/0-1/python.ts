import type { Cell } from "@/lib/python/types";

const returns: Cell = {
  id: "0.1/returns",
  title: "Two ways to count five years",
  prints: ["Simple returns: [ 0.3 -0.2  0.3 -0.2  0.3]", "Average simple return: 10.0%", "Growth per year:       7.1%"],
  code: String.raw`import numpy as np

# The value of a fund at the end of each year, starting from 100
prices = np.array([100, 130, 104, 135.2, 108.16, 140.608])

# prices[1:] is every price but the first. prices[:-1] is every one but the last.
# Dividing them gives new price over old price, for all five years at once.
ratio = prices[1:] / prices[:-1]

R = ratio - 1          # simple returns
r = np.log(ratio)      # log returns. np.log is the natural logarithm

print("Simple returns:", R.round(3))
print("Log returns:   ", r.round(3))

# Two ways to sum up five years in one number per year
average_simple = R.mean()
growth = np.exp(r.mean()) - 1

print(f"Average simple return: {average_simple:.1%}")
print(f"Growth per year:       {growth:.1%}")`,
};

const check: Cell = {
  id: "0.1/check",
  title: "Which one rebuilds the final price?",
  prints: ["True end value           140.608", "From the average return  161.051", "From the log returns     140.608"],
  code: String.raw`years = len(R)
start, end = prices[0], prices[-1]

# Check 1: start again from 100 and apply each summary for five years
from_average = start * (1 + average_simple)**years
from_logs = start * np.exp(r.sum())
print(f"True end value           {end:.3f}")
print(f"From the average return  {from_average:.3f}")
print(f"From the log returns     {from_logs:.3f}")

# Check 2: a case we can do in our heads. Up 25% then down 20% changes nothing.
there_and_back = np.log(1.25) + np.log(0.80)
print(f"Up 25%, down 20%:        {there_and_back:+.10f}")

# Check 3: for one small move the two returns must nearly agree
small = 0.01
gap = small - np.log(1 + small)
print(f"Gap for a 1% move:       {gap:.7f}")
print(f"Half the square of it:   {small**2 / 2:.7f}")`,
};

const sensitivity: Cell = {
  id: "0.1/sensitivity",
  title: "What decides where you end up?",
  prints: ["steady growth", "size of the swings"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def end_value(growth=0.06, swing=0.20, years=10):
    """Value of 100. Each year is 'growth' plus or minus 'swing', in turn."""
    R = np.array([growth + swing, growth - swing] * (years // 2))
    return 100 * np.prod(1 + R)       # np.prod multiplies everything together

ranges = {                            # a sensible low and high for each input
    "steady growth": ("growth", np.linspace(0.00, 0.12, 9)),
    "size of the swings": ("swing", np.linspace(0.00, 0.40, 9)),
    "years": ("years", np.arange(2, 21, 2)),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    ends = [end_value(**{key: v}) for v in values]
    ax.plot(values, ends, marker="o", markersize=4)
    ax.axhline(end_value(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], ends[0], ends[-1]])
axes[0].set_ylabel("End value of 100")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "end value at low", "end value at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "0.1/fit",
  title: "Measure the growth of a price history",
  prints: ["SYNTHETIC", "Average simple return", "Growth per year", "Worst distance"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    history = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(history):,} prices, taken as one per trading day.")
else:
    # SYNTHETIC prices, not a real market: 10 years of days, 30% volatility
    maker = np.random.default_rng(seed=18)
    moves = 0.05 / 252 + 0.30 / np.sqrt(252) * maker.standard_normal(2520)
    history = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC prices: 10 years, true growth of the log price 5% a year")

daily = history[1:] / history[:-1]
years = len(daily) / 252

average = (daily - 1).mean() * 252          # simple returns, averaged
steady = np.log(daily).mean() * 252         # log returns, averaged
error = np.log(daily).std(ddof=1) * np.sqrt(252) / np.sqrt(years)

print(f"Average simple return x 252   {average:7.2%}")
print(f"Growth per year (log)         {steady:7.2%} ± {1.96 * error:.2%}")
print(f"Difference                    {average - steady:7.2%}")

# The model "the price grows steadily" as a line, beside what happened
t = np.arange(len(history)) / 252
model = history[0] * np.exp(steady * t)
worst = np.max(np.abs(np.log(history / model)))
print(f"Worst distance from the line  {np.expm1(worst):7.1%}")

fig, ax = plt.subplots()
ax.plot(t, history, color="C1", linewidth=1, label="Price")
ax.plot(t, model, color="C2", linestyle="--", label="Steady growth")
ax.set_yscale("log")
ax.set_xlabel("Years")
ax.set_ylabel("Price, log scale")
ax.legend()
plt.show()`,
};

const steady: Cell = {
  id: "0.1/steady",
  title: "Your turn: steady_return",
  code: String.raw`import numpy as np

def steady_return(simple_returns):
    """The one yearly return that, repeated, gives the same end value."""
    raise NotImplementedError


fund = [0.30, -0.20, 0.30, -0.20]
print(f"{steady_return(fund):.2%} a year")`,
  check: String.raw`import numpy as np
out = steady_return([0.30, -0.20])
expect(out is not None, "steady_return gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(not close(out, 0.05, 1e-9), "That is the plain average, 5%. Two years at 5% would give 110.25 and not 104.")
expect(not close(out, 1.04**0.5, 1e-9), "Nearly. That is what 1 grows to in a year. The return is the part above 1.")
expect(not close(out, 0.04, 1e-9), "That is the return over both years together. What is it per year?")
expect(not close(out, np.log(1.04) / 2, 1e-9), "That is the average log return. Turn it back into a simple return at the end.")
expect(close(out, 1.04**0.5 - 1, 1e-9), f"For +30% and then -20%, the answer is 1.98%. Yours is {float(out):.2%}.")
three = steady_return(np.array([0.10, 0.10, 0.10]))
expect(close(three, 0.10, 1e-9), f"Three years of 10% should give 10%. Yours gives {float(three):.2%}. Does your function use the number of years?")
expect(close(steady_return([0.5, -0.5, 0.0]), 0.75 ** (1 / 3) - 1, 1e-9), "A year with a return of 0 still counts as a year.")`,
  solution: String.raw`import numpy as np

def steady_return(simple_returns):
    """The one yearly return that, repeated, gives the same end value."""
    log_returns = np.log(1 + np.array(simple_returns))   # these add up
    return np.exp(log_returns.mean()) - 1                # and back again


fund = [0.30, -0.20, 0.30, -0.20]
print(f"{steady_return(fund):.2%} a year")`,
};

export const cells = { returns, check, sensitivity, fit, steady };
