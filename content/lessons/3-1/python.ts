import type { Cell } from "@/lib/python/types";

const window20: Cell = {
  id: "3.1/window",
  title: "Volatility from twenty days",
  prints: ["One month of data", "Average estimate", "Typical error"],
  code: String.raw`import numpy as np

true_vol, per_year = 0.20, 252
days = 20
rng = np.random.default_rng(seed=6)

def volatility(r):
    """Yearly volatility from daily returns, along the last axis."""
    return r.std(axis=-1, ddof=1) * np.sqrt(per_year)

def make_returns(shape):
    return true_vol / np.sqrt(per_year) * rng.standard_normal(shape)

# One month of returns, one estimate, and its standard error
estimate = volatility(make_returns(days))
se = estimate / np.sqrt(2 * days)
low, high = estimate - 1.96 * se, estimate + 1.96 * se
print(f"One month of data: {estimate:.1%}")
print(f"95% range: {low:.1%} to {high:.1%}")

# The same rule in 50,000 other months
many = volatility(make_returns((50_000, days)))
bias = many.mean() - true_vol
spread = many.std()
error = np.sqrt(np.mean((many - true_vol) ** 2))
print(f"\nAverage estimate {many.mean():.2%}, so the bias is {bias:+.2%}")
print(f"Spread           {spread:.2%}, formula {true_vol/np.sqrt(2*days):.2%}")
print(f"Typical error    {error:.2%}")
print(f"One month in 20 is below {np.quantile(many, 0.05):.1%}")`,
};

const check: Cell = {
  id: "3.1/check",
  title: "Three exact results to compare with",
  prints: ["Check 1.", "Check 2.", "Check 3."],
  code: String.raw`from scipy.special import gammaln

rng = np.random.default_rng(seed=21)
# Check 1: bias squared plus variance is the mean squared error
print(f"Check 1. {bias**2 + spread**2:.8f} and {error**2:.8f}")

# Check 2: dividing by n - 1 makes the VARIANCE right on average
ratio = np.mean(many**2) / true_vol**2
noise = np.std(many**2) / true_vol**2 / np.sqrt(len(many))
print(f"Check 2. Average variance / truth: {ratio:.4f} +- {1.96*noise:.4f}")

# Check 3: its square root is a little too small. For normal returns
# the average is known exactly, and so is the spread.
print("Check 3. Days   average/truth  exact    spread  exact   1/sqrt(2n)")
for n in [5, 20, 60, 250]:
    v = volatility(make_returns((20_000, n))) / true_vol
    c = np.exp(gammaln(n / 2) - gammaln((n - 1) / 2)) * np.sqrt(2 / (n - 1))
    exact = np.sqrt(1 - c**2)
    print(f"        {n:5} {v.mean():12.3f} {c:8.3f} {v.std():9.3f}"
          f" {exact:6.3f} {1 / np.sqrt(2 * n):9.3f}")`,
};

const sensitivity: Cell = {
  id: "3.1/sensitivity",
  title: "How long should the window be?",
  prints: ["window", "smallest error"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

# Now the true volatility moves. Its logarithm wanders around 20% and
# forgets about half of a shock in 23 days.
paths, horizon, keep, size = 4_000, 260, 0.97, 0.35
wander = np.empty((paths, horizon))
rng = np.random.default_rng(seed=22)
wander[:, 0] = size * rng.standard_normal(paths)
for d in range(1, horizon):
    push = size * np.sqrt(1 - keep**2) * rng.standard_normal(paths)
    wander[:, d] = keep * wander[:, d - 1] + push
true_path = 0.20 * np.exp(wander)
r = true_path / np.sqrt(per_year) * rng.standard_normal(true_path.shape)
today = true_path[:, -1]

windows = np.array([5, 8, 12, 16, 20, 25, 30, 40, 60, 90, 130, 190, 250])
moving = [np.sqrt(np.mean((volatility(r[:, -w:]) - today) ** 2))
          for w in windows]
constant = 0.20 / np.sqrt(2 * windows)

# Fat tails: Student's t with 5 degrees of freedom, volatility constant
fat = []
for w in windows:
    shocks = rng.standard_t(5, (4_000, w)) / np.sqrt(5 / 3)
    fat.append(volatility(0.20 / np.sqrt(per_year) * shocks).std())

fig, ax = plt.subplots()
ax.plot(windows, 100 * constant, "C2", label="Constant, normal (formula)")
ax.plot(windows, 100 * np.array(fat), "C0", label="Constant, fat tails")
ax.plot(windows, 100 * np.array(moving), "C1", label="Volatility moves")
ax.set_xscale("log")
ax.set_xlabel("Days in the window")
ax.set_ylabel("Typical error, in points")
ax.set_ylim(0)
ax.legend()
plt.show()

best = windows[np.argmin(moving)]
print(f"When volatility moves, the smallest error is at {best} days")
rows = {"window": windows, "constant": constant, "fat tails": fat,
        "moving": moving}
pd.DataFrame(rows).round(3)`,
};

const fit: Cell = {
  id: "3.1/fit",
  title: "Is it the market that moves, or only the estimate?",
  prints: ["months", "Spread of the monthly estimates", "Luck alone"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, taken as one per day")
    returns = np.diff(np.log(prices))
else:
    # SYNTHETIC returns, not a real market: ten years in which the true
    # volatility wanders around 20%, with fat tails as well
    maker = np.random.default_rng(seed=14)
    total = 2520
    log_vol = np.zeros(total)
    for d in range(1, total):
        log_vol[d] = 0.98 * log_vol[d - 1] + 0.06 * maker.standard_normal()
    shocks = maker.standard_t(6, total) / np.sqrt(6 / 4)
    returns = 0.20 / np.sqrt(per_year) * np.exp(log_vol) * shocks
    print("SYNTHETIC returns: ten years, true volatility wanders")

# One estimate for every block of 20 days, with no day used twice
months = len(returns) // days
blocks = returns[-months * days:].reshape(months, days)
monthly = volatility(blocks)
overall = np.sqrt(np.mean(monthly**2))
luck = overall / np.sqrt(2 * days)
print(f"{months} months, volatility {overall:.1%} overall")
print(f"Spread of the monthly estimates: {monthly.std(ddof=1):.1%}")
print(f"Luck alone would give:           {luck:.1%}")

outside = np.mean(np.abs(monthly - overall) > 1.96 * luck)
print(f"Months outside the 95% band: {outside:.0%}")

fig, ax = plt.subplots()
ax.plot(100 * monthly, "C1o-", markersize=3, linewidth=1,
        label="Estimate for each month")
ax.axhline(100 * overall, color="C0", label="Whole sample")
ax.axhspan(100 * (overall - 1.96 * luck), 100 * (overall + 1.96 * luck),
           color="C2", alpha=0.2, label="95% band from luck alone")
ax.set_xlabel("Month")
ax.set_ylabel("Volatility, % a year")
ax.set_ylim(0, 135 * monthly.max())
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "3.1/vol_with_error",
  title: "Your turn: vol_with_error",
  code: String.raw`import numpy as np

def vol_with_error(returns, per_year=252):
    """Return (yearly volatility, its standard error)
    from a list of daily returns."""
    raise NotImplementedError


rng = np.random.default_rng(seed=3)
r = 0.0126 * rng.standard_normal(60)       # true volatility 20%
vol, se = vol_with_error(r)
print(f"{vol:.1%} +- {1.96 * se:.1%}")`,
  check: String.raw`import numpy as np
x = np.array([0.01, -0.02, 0.015, 0.0, -0.005, 0.02])
out = vol_with_error(x)
expect(out is not None, "vol_with_error gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Return two numbers: the volatility and its standard error.")
v, e = float(out[0]), float(out[1])
s, n = x.std(ddof=1), len(x)
expect(not close(v, s, 1e-6), "That is the volatility of one day. Multiply by the square root of the days in a year.")
expect(not close(v, s * 252, 1e-6), "Variances grow with time, so volatility grows with the square root of 252, not with 252.")
expect(not close(v, x.std() * 252**0.5, 1e-6), "Use ddof=1. The mean was estimated from the same returns.")
expect(close(v, s * 252**0.5, 1e-6), f"For my six returns the volatility should be {s * 252**0.5:.4f}. You get {v:.4f}.")
expect(not close(e, v / n**0.5, 1e-6), "That would be the error of an average. For a volatility it is smaller: divide by the square root of 2n.")
expect(not close(e, s / (2 * n)**0.5, 1e-6), "The error must be per year too. Start from the yearly volatility.")
expect(close(e, v / (2 * n)**0.5, 1e-6) or close(e, v / (2 * (n - 1))**0.5, 1e-6), f"The standard error should be {v / (2 * n)**0.5:.4f}. You get {e:.4f}.")
monthly = vol_with_error(x, per_year=12)
expect(close(float(monthly[0]), s * 12**0.5, 1e-6), "It should also work for monthly returns. Use the argument per_year and not 252.")
m = float(monthly[0])
expect(close(float(monthly[1]), m / (2 * n)**0.5, 1e-6) or close(float(monthly[1]), m / (2 * (n - 1))**0.5, 1e-6), "The volatility is right for monthly returns, but its error is not. Use per_year in both.")`,
  solution: String.raw`import numpy as np

def vol_with_error(returns, per_year=252):
    """Return (yearly volatility, its standard error)
    from a list of daily returns."""
    returns = np.asarray(returns)
    n = len(returns)
    vol = returns.std(ddof=1) * np.sqrt(per_year)
    return vol, vol / np.sqrt(2 * n)


rng = np.random.default_rng(seed=3)
r = 0.0126 * rng.standard_normal(60)       # true volatility 20%
vol, se = vol_with_error(r)
print(f"{vol:.1%} +- {1.96 * se:.1%}")`,
};

export const cells = { window: window20, check, sensitivity, fit, exercise };
