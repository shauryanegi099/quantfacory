import type { Cell } from "@/lib/python/types";

const home: Cell = {
  id: "7.5/home",
  title: "A foreign stock, seen from home",
  prints: ["Average of 4,000 years: corner -1.00, at home 5.19", "corner -1.00, at home 5.00"],
  code: String.raw`import numpy as np

mu_S, mu_X = 0.06, 0.00            # trends a year: stock, exchange rate
sig_S, sig_X, rho = 0.20, 0.10, -0.5
days, years = 252, 4_000

def returns(rho=rho, sig_S=sig_S, sig_X=sig_X, steps=days, paths=years,
            seed=1):
    """Returns of the stock and of the exchange rate in each step of a year."""
    h = 1 / steps
    Z = np.random.default_rng(seed=seed).standard_normal((2, paths, steps))
    dB1 = np.sqrt(h) * Z[0]
    dB2 = rho * dB1 + np.sqrt(1 - rho**2) * np.sqrt(h) * Z[1]
    return mu_S * h + sig_S * dB1, mu_X * h + sig_X * dB2

rS, rX = returns()
at_home = (1 + rS) * (1 + rX) - 1          # return in our own money, exact

print("Sum of the daily returns in one year, in %")
print("  stock  currency  corner   at home")
for i in range(4):
    print(f"{100 * rS[i].sum():7.2f}{100 * rX[i].sum():10.2f}"
          f"{100 * (rS[i] * rX[i]).sum():8.2f}"
          f"{100 * at_home[i].sum():10.2f}")
print(f"Average of 4,000 years: corner {100 * (rS * rX).sum(axis=1).mean():.2f}, "
      f"at home {100 * at_home.sum(axis=1).mean():.2f}")
print(f"Itô's product rule:     corner {100 * rho * sig_S * sig_X:.2f}, "
      f"at home {100 * (mu_S + mu_X + rho * sig_S * sig_X):.2f}")`,
};

const check: Cell = {
  id: "7.5/check",
  title: "Three checks of the product rule",
  prints: ["Largest miss in 4,000 years: 0.0000000000", "105.35 ± 0.57, formula 105.13", "Volatility at home 17.30%, formula 17.32%"],
  code: String.raw`# Check 1: with money amounts, the three parts give the change exactly
S = 100 * np.cumprod(np.c_[np.ones(years), 1 + rS], axis=1)   # foreign money
X = 1.0 * np.cumprod(np.c_[np.ones(years), 1 + rX], axis=1)   # home per foreign
dS, dX = np.diff(S), np.diff(X)
parts = X[:, :-1] * dS + S[:, :-1] * dX + dS * dX
miss = np.abs(parts.sum(axis=1) - (S[:, -1] * X[:, -1] - 100)).max()
print(f"Check 1. Largest miss in 4,000 years: {miss:.10f}")

# Check 2: the average value at home after a year
V = S[:, -1] * X[:, -1]
se = V.std(ddof=1) / np.sqrt(years)
print(f"Check 2. Average of 100 after a year: {V.mean():.2f} "
      f"± {1.96 * se:.2f}, formula {100 * np.exp(0.05):.2f}, "
      f"without the corner {100 * np.exp(0.06):.2f}")

# Check 3: the volatility at home, and how sure the corners are
vol = np.sqrt(252) * at_home.std(ddof=1)
formula = np.sqrt(sig_S**2 + sig_X**2 + 2 * rho * sig_S * sig_X)
print(f"Check 3. Volatility at home {vol:.2%}, formula {formula:.2%}, "
      f"the two added up {sig_S + sig_X:.0%}")
for steps in (12, 252, 2520):
    a, b = returns(steps=steps, paths=1_000, seed=9)
    corner = (a * b).sum(axis=1)
    print(f"  {steps:5} steps: corners {corner.mean():6.2%} a year, "
          f"spread between years {corner.std(ddof=1):.2%}")`,
};

const sensitivity: Cell = {
  id: "7.5/sensitivity",
  title: "What moves the drift and the risk at home?",
  prints: ["rho  -0.90            -1.80                  11.8", "sig_X   0.20            -2.00                  20.0"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

rows = []
base = dict(rho=-0.5, sig_S=0.20, sig_X=0.10)
for name, values in {"rho": [-0.9, -0.5, 0, 0.5], "sig_S": [0.1, 0.4],
                     "sig_X": [0.05, 0.2]}.items():
    for v in values:
        a, b = returns(**{**base, name: v}, paths=1_000, seed=6)
        r = a + b + a * b
        rows.append([name, v, f"{100 * (a * b).sum(axis=1).mean():.2f}",
                     f"{100 * np.sqrt(252) * r.std(ddof=1):.1f}"])
print(pd.DataFrame(rows, columns=["input", "value", "corner, % a year",
                                  "volatility at home, %"])
      .to_string(index=False))

line = np.linspace(-1, 1, 101)
total = np.sqrt(0.2**2 + 0.1**2 + 2 * line * 0.2 * 0.1)
fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
axes[0].plot(line, 100 * line * 0.2 * 0.1, color="C0")
axes[0].axhline(0, color="C4", linewidth=1)
axes[0].set_ylabel("Corner, % a year")
axes[1].plot(line, 100 * total, color="C1", label="At home")
axes[1].axhline(20, color="C4", linestyle="--", label="Stock alone")
axes[1].set_ylabel("Volatility, %")
axes[1].legend()
for ax in axes:
    ax.set_xlabel("Correlation of stock and exchange rate")
    ax.set_xticks([-1, -0.5, 0, 0.5, 1])
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "7.5/fit",
  title: "Measure the corner from prices",
  prints: ["SYNTHETIC", "1 days       -0.52 ± 0.09", "5 days       -1.05 ± 0.22"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

table = None
if os.path.exists("prices.csv"):
    # Your own file: the first two columns of numbers are taken as the price
    # of a foreign stock and as the exchange rate, one row per trading day
    table = pd.read_csv("prices.csv").select_dtypes("number").dropna()
if table is not None and table.shape[1] >= 2:
    S, X = table.iloc[:, 0].to_numpy(), table.iloc[:, 1].to_numpy()
    print(f"Your file: {len(S):,} days of a stock and an exchange rate.")
else:
    # SYNTHETIC prices, not a real market: 8 years with a true corner of
    # 0.2 * 0.1 * (-0.5) = -1% a year. The stock is noted at noon, and the
    # exchange rate of the same day only at midnight.
    n, h = 2 * 252 * 8, 1 / 504                        # half days
    Z = np.random.default_rng(seed=7).standard_normal((2, n))
    a = 0.20 * np.sqrt(h) * Z[0]
    b = 0.10 * np.sqrt(h) * (-0.5 * Z[0] + np.sqrt(0.75) * Z[1])
    S = 100 * np.exp(np.cumsum(a))[0::2]               # noon
    X = 1.0 * np.exp(np.cumsum(b))[1::2]               # midnight
    print("SYNTHETIC prices: 8 years, true corner -1.00% a year")

def corner(S, X, every):
    """Sum of return times return, per year, with its 95% range."""
    s, x = S[::every], X[::every]
    r = (s[1:] / s[:-1] - 1) * (x[1:] / x[:-1] - 1)
    per_year = 252 / every
    return (100 * per_year * r.mean(),
            196 * per_year * r.std(ddof=1) / np.sqrt(len(r)))

lags = [1, 2, 5, 10, 21]
found = [corner(S, X, k) for k in lags]
print("prices every   corner, % a year")
for k, (c, half) in zip(lags, found):
    print(f"{k:4} days      {c:6.2f} ± {half:.2f}")

plt.figure(figsize=(6.5, 3.6))
plt.errorbar(lags, [c for c, _ in found], yerr=[e for _, e in found],
             fmt="o", color="C0", capsize=4)
plt.axhline(0, color="C4", linewidth=1)
plt.xlabel("Days between two prices")
plt.ylabel("Corner, % a year")
plt.tight_layout()
plt.show()`,
};

const parts: Cell = {
  id: "7.5/parts",
  title: "Your turn: product_parts",
  code: String.raw`import numpy as np

def product_parts(x, y):
    """Split the change of x * y along two paths into three totals:
    (from x, from y, corner). x and y are arrays of the same length.
    Each step uses the values known when the step begins."""
    raise NotImplementedError


# One fisher: catch 100, 110, 90 and price 10, 9, 11
catch, price = np.array([100., 110., 90.]), np.array([10., 9., 11.])
print([float(v) for v in product_parts(catch, price)])`,
  check: String.raw`import numpy as np
x, y = np.array([1., 2., 4.]), np.array([3., 5., 4.])
# from x: 3*1 + 5*2 = 13. from y: 1*2 + 2*(-1) = 0. corner: 1*2 + 2*(-1) = 0
u, v = np.array([1., 2., 4.]), np.array([3., 6., 7.])
# from x: 3*1 + 6*2 = 15. from y: 1*3 + 2*1 = 5. corner: 1*3 + 2*1 = 5. Sum 25
p, q = np.array([2., 5., 4.]), np.array([1., 3., 8.])
# from x: 1*3 + 3*(-1) = 0. from y: 2*2 + 5*5 = 29. corner: 3*2 + (-1)*5 = 1
out = product_parts(p, q)
expect(out is not None, "product_parts gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, f"Return three numbers: from x, from y, corner. Yours has {np.size(out)}.")
a, b, c = [float(t) for t in out]
expect(not (close(a, 29, 1e-9) and close(b, 0, 1e-9)), "The first two parts are swapped. 'From x' is y times the change of x.")
expect(close(a + b + c, 30, 1e-9), f"The three parts must add up to the whole change, 4*8 - 2*1 = 30. Yours add up to {a + b + c:.4g}. Are the values taken at the start of each step?")
expect(close(c, 1, 1e-9), f"The corner is the sum of dx times dy: 3*2 + (-1)*5 = 1. Yours is {c:.4g}. Multiply step by step, then add up.")
expect(close(a, 0, 1e-9) and close(b, 29, 1e-9), f"From x: 1*3 + 3*(-1) = 0. From y: 2*2 + 5*5 = 29. Yours: {a:.4g} and {b:.4g}.")
got = [float(t) for t in product_parts(u, v)]
expect(all(close(g, w, 1e-9) for g, w in zip(got, (15, 5, 5))), f"For x = 1, 2, 4 and y = 3, 6, 7 the parts are 15, 5, 5. Yours: {got}.")
got = [float(t) for t in product_parts(x, y)]
expect(all(close(g, w, 1e-9) for g, w in zip(got, (13, 0, 0))), f"For x = 1, 2, 4 and y = 3, 5, 4 the parts are 13, 0, 0. Yours: {got}.")`,
  solution: String.raw`import numpy as np

def product_parts(x, y):
    """Split the change of x * y along two paths into three totals:
    (from x, from y, corner). x and y are arrays of the same length.
    Each step uses the values known when the step begins."""
    dx, dy = np.diff(x), np.diff(y)
    return np.sum(y[:-1] * dx), np.sum(x[:-1] * dy), np.sum(dx * dy)


# One fisher: catch 100, 110, 90 and price 10, 9, 11
catch, price = np.array([100., 110., 90.]), np.array([10., 9., 11.])
print([float(v) for v in product_parts(catch, price)])`,
};

export const cells = { home, check, sensitivity, fit, parts };
