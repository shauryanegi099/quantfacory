import type { Cell } from "@/lib/python/types";

const terms: Cell = {
  id: "0.3/terms",
  title: "Slope and bend of an option price",
  prints: ["delta (slope)  0.6368", "gamma (bend)   0.01876", "with the bend            -938", "true                   -1,009"],
  code: String.raw`import numpy as np

z = np.linspace(-8, 8, 20_001)
density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def option(S, K=100, T=1.0, sigma=0.20, r=0.05):
    """A call, as the average of its payoff over all prices at expiry."""
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    payoff = np.maximum(S_T - K, 0)
    return np.exp(-r * T) * np.trapezoid(payoff * density, z)

def slope(f, x, h=0.5):
    return (f(x + h) - f(x - h)) / (2 * h)

def bend(f, x, h=0.5):
    """Second derivative: how much the slope changes per unit of x."""
    return (f(x + h) - 2 * f(x) + f(x - h)) / h**2

S0 = 100
delta = slope(option, S0)
gamma = bend(option, S0)
print(f"price          {option(S0):.4f}")
print(f"delta (slope)  {delta:.4f}")
print(f"gamma (bend)   {gamma:.5f}")

# You sold 1,000 options and hold 1,000 x delta shares. The stock falls by 10.
dS = -10
shares = 1000 * delta
by_slope = shares * dS - 1000 * delta * dS
by_bend = by_slope - 1000 * gamma * dS**2 / 2
true = shares * dS - 1000 * (option(S0 + dS) - option(S0))
print("\nGain or loss when the stock falls by 10")
print(f"by the slope alone {by_slope:10,.0f}")
print(f"with the bend      {by_bend:10,.0f}")
print(f"true               {true:10,.0f}")`,
};

const check: Cell = {
  id: "0.3/check",
  title: "Do the errors shrink the way Taylor says?",
  prints: ["error in delta  +0.0000", "error in gamma  +0.00000", "slope only"],
  code: String.raw`import pandas as pd

# Check 1: against known values for this option (lesson 12.1 derives them)
print(f"error in delta  {delta - 0.6368:+.4f}")
print(f"error in gamma  {gamma - 0.01876:+.5f}")

# Check 2: double the move. The first error should grow about 4 times,
# the second about 8 times, because they start with dS^2 and dS^3.
rows = []
for dS in [1, 2, 4, 8]:
    true = option(S0 + dS) - option(S0)
    first = true - delta * dS
    second = true - delta * dS - gamma * dS**2 / 2
    rows.append([dS, first, second])
table = pd.DataFrame(rows, columns=["move", "slope only", "with bend"])
table["ratio 1"] = table["slope only"] / table["slope only"].shift()
table["ratio 2"] = table["with bend"] / table["with bend"].shift()
print("\nError of the estimate, and how many times larger than the row above")
print(table.round(5).to_string(index=False, na_rep=""))`,
};

const sensitivity: Cell = {
  id: "0.3/sensitivity",
  title: "What makes the leftover loss large?",
  prints: ["size of the move", "years to expiry", "volatility"],
  code: String.raw`import matplotlib.pyplot as plt

def leftover(dS=5, years=1.0, sigma=0.20, S=100):
    """Loss of a hedged seller of 1,000 options after a move dS."""
    f = lambda s: option(s, T=years, sigma=sigma)
    step = 0.2 * sigma * np.sqrt(years) * S / 4
    hedge = slope(f, S, step)
    return 1000 * (f(S + dS) - f(S) - hedge * dS)

ranges = {
    "size of the move": ("dS", np.linspace(0, 10, 11)),
    "years to expiry": ("years", np.array([0.05, 0.1, 0.25, 0.5, 1, 1.5, 2])),
    "volatility": ("sigma", np.linspace(0.10, 0.50, 9)),
    "stock price": ("S", np.linspace(70, 130, 13)),
}

rows = []
fig, axes = plt.subplots(1, 4, figsize=(11, 3.1), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    losses = [leftover(**{key: v}) for v in values]
    ax.plot(values, losses, marker="o", markersize=3)
    ax.axhline(leftover(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], losses[0], losses[-1]])
axes[0].set_ylabel("Loss of the hedged seller")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "loss at low", "loss at high"]
pd.DataFrame(rows, columns=columns).round(2)`,
};

const fit: Cell = {
  id: "0.3/fit",
  title: "Read the bend out of a year of results",
  prints: ["SYNTHETIC", "bend from the data", "true bend", "time cost per day", "three jumps"],
  code: String.raw`import matplotlib.pyplot as plt

maker = np.random.default_rng(seed=7)

# SYNTHETIC days: a hedged owner of one option, one year from expiry each day
dS = 100 * 0.20 / np.sqrt(252) * maker.standard_normal(250)
dS[[60, 130, 200]] = [-14, 13, -15]                # three jumps
tomorrow = np.array([option(100 + m, T=1 - 1 / 252) for m in dS])
result = tomorrow - option(100) - delta * dS
result = result + 0.01 * maker.standard_normal(250)  # quotes are not exact
print("SYNTHETIC: 250 daily results of one hedged option")

# Model: result = a + gamma x dS^2 / 2. Least squares on the normal days.
half_square = dS**2 / 2
normal = np.abs(dS) < 10
X = np.column_stack([np.ones(normal.sum()), half_square[normal]])
(a, g), *_ = np.linalg.lstsq(X, result[normal], rcond=None)

left = result - (a + g * half_square)
spread = left[normal].std(ddof=2)
error = spread * np.sqrt(np.diag(np.linalg.inv(X.T @ X)))
print(f"true bend           {gamma:.5f}")
print(f"bend from the data  {g:.5f} ± {1.96 * error[1]:.5f}")
print(f"time cost per day   {a:.4f} ± {1.96 * error[0]:.4f}")
print("left over on the three jumps:", left[~normal].round(2))

fig, ax = plt.subplots()
ax.scatter(dS, result, color="C1", s=10, label="Days (synthetic)")
grid = np.linspace(-16, 16, 200)
ax.plot(grid, a + g * grid**2 / 2, color="C0", label="Fitted bend")
ax.axhline(0, color="C2", linewidth=1, linestyle="--")
ax.set_xlabel("Move of the stock in one day")
ax.set_ylabel("Result of the hedged option")
ax.legend()
plt.show()`,
};

const series: Cell = {
  id: "0.3/series",
  title: "Your turn: log_series",
  code: String.raw`import numpy as np

def log_series(R, terms):
    """R - R^2/2 + R^3/3 - ... with the given number of terms."""
    raise NotImplementedError


for n in [1, 2, 3, 10]:
    print(f"{n:2d} terms: {log_series(0.10, n):.6f}")
print(f"np.log:   {np.log(1.10):.6f}")`,
  check: String.raw`import numpy as np
out = log_series(0.10, 1)
expect(out is not None, "log_series gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}. Add the terms up.")
expect(not close(out, 0, 1e-12), "With one term the answer should be R itself. Yours is 0. Does your loop start at 1 and include the last term?")
expect(close(out, 0.10, 1e-12), f"With one term the answer is R, so 0.10. Yours is {float(out):.4f}.")
two = log_series(0.10, 2)
expect(not close(two, 0.105, 1e-9), "The signs should alternate: plus, minus, plus. Your second term is added.")
expect(not close(two, 0.09, 1e-9), "Each term is divided by its power. The second is R squared over 2.")
expect(not close(log_series(0.10, 3), 0.1 - 0.005 + 0.001 / 6, 1e-9), "The third term is divided by 3 and not by 3! = 6. The factorials cancel for the logarithm.")
expect(close(two, 0.095, 1e-9), f"With two terms and R = 0.10 the answer is 0.095. Yours is {float(two):.5f}.")
expect(close(log_series(-0.20, 40), np.log(0.8), 1e-9), "It works for a gain and fails for a loss of 20%. What happens to the signs when R is negative?")
expect(close(log_series(0.10, 12), np.log(1.1), 1e-12), "With 12 terms you should be at np.log(1.1). Something goes wrong in the later terms.")`,
  solution: String.raw`import numpy as np

def log_series(R, terms):
    """R - R^2/2 + R^3/3 - ... with the given number of terms."""
    total = 0.0
    for k in range(1, terms + 1):            # k = 1, 2, ..., terms
        total = total + (-1)**(k + 1) * R**k / k
    return total


for n in [1, 2, 3, 10]:
    print(f"{n:2d} terms: {log_series(0.10, n):.6f}")
print(f"np.log:   {np.log(1.10):.6f}")`,
};

export const cells = { terms, check, sensitivity, fit, series };
