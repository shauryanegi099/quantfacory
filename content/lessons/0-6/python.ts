import type { Cell } from "@/lib/python/types";

const risk: Cell = {
  id: "0.6/risk",
  title: "The risk of a fund with four investments",
  prints: ["Volatility of the fund   10.31%", "Volatilities, averaged   15.00%", "70.1%"],
  code: String.raw`import numpy as np

names = ["stocks", "bonds", "property", "gold"]
w = np.array([0.40, 0.30, 0.20, 0.10])          # shares of the money
vols = np.array([0.20, 0.08, 0.15, 0.16])       # yearly volatilities

corr = np.array([                               # correlations, made up
    [ 1.0, -0.2,  0.6,  0.0],
    [-0.2,  1.0,  0.1,  0.2],
    [ 0.6,  0.1,  1.0,  0.1],
    [ 0.0,  0.2,  0.1,  1.0],
])

cov = np.outer(vols, vols) * corr               # the covariance matrix
variance = w @ cov @ w                          # weights, matrix, weights
fund_vol = np.sqrt(variance)

print(f"Volatility of the fund   {fund_vol:.2%}")
print(f"Volatilities, averaged   {w @ vols:.2%}")

# Who brings the risk? Each investment's part of the variance
parts = w * (cov @ w) / variance
print("\nShare of the money and share of the risk")
for name, money, part in zip(names, w, parts):
    print(f"{name:9s} {money:6.0%} {part:8.1%}")
print(f"{'sum':9s} {w.sum():6.0%} {parts.sum():8.1%}")`,
};

const check: Cell = {
  id: "0.6/check",
  title: "Four ways to test the matrix",
  prints: ["11.87%", "Two loops", "In step: 15.00% and 15.00%"],
  code: String.raw`def portfolio(w, vols, corr):
    w, vols = np.array(w), np.array(vols)
    return np.sqrt(w @ (np.outer(vols, vols) * corr) @ w)

# Check 1: two investments, worked out by hand in this lesson
two = np.array([[1, -0.2], [-0.2, 1]])
print(f"60/40, by hand 11.87%, by code "
      f"{portfolio([0.6, 0.4], [0.2, 0.1], two):.2%}")

# Check 2: the double sum written out, without any matrix
total = 0
for i in range(4):
    for j in range(4):
        total += w[i] * w[j] * vols[i] * vols[j] * corr[i, j]
print(f"Two loops, difference {np.sqrt(total) - fund_vol:+.1e}")

# Check 3: if everything moves in step, nothing cancels
in_step = portfolio(w, vols, np.ones((4, 4)))
print(f"In step: {in_step:.2%} and {w @ vols:.2%}")

# Check 4: simulate years, and compare with the standard error
maker = np.random.default_rng(seed=8)
years = 20_000
R = maker.multivariate_normal(np.zeros(4), cov, size=years)
seen = (R @ w).std(ddof=1)
error = seen / np.sqrt(2 * years)
print(f"Simulated {seen:.2%}, standard error {error:.2%}, "
      f"off by {(seen - fund_vol) / error:+.1f} errors")`,
};

const sensitivity: Cell = {
  id: "0.6/sensitivity",
  title: "What moves the risk of the fund?",
  prints: ["stocks", "bonds", "property", "gold"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

# Each volatility at half and at one and a half times its value
rows = []
for i, name in enumerate(names):
    low, high = vols.copy(), vols.copy()
    low[i], high[i] = 0.5 * vols[i], 1.5 * vols[i]
    rows.append([name, portfolio(w, low, corr), portfolio(w, high, corr)])
table = pd.DataFrame(rows, columns=["volatility of", "halved", "times 1.5"])
table["difference"] = table["times 1.5"] - table["halved"]

# All correlations pulled towards 1, from 0 (as they are) to 1 (in step)
pull = np.linspace(0, 1, 21)
fund = [portfolio(w, vols, corr + (1 - corr) * p) for p in pull]

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
axes[0].barh(table["volatility of"], 100 * table["difference"],
             left=100 * table["halved"], color="C0")
axes[0].axvline(100 * fund_vol, color="C2", linestyle="--")
axes[0].invert_yaxis()
axes[0].set_xlim(6, 15)
axes[0].set_xlabel("Risk of the fund, %")
axes[0].set_title("One volatility, halved to times 1.5")
axes[1].plot(pull, 100 * np.array(fund), color="C2")
axes[1].axhline(12, color="grey", linestyle="--", linewidth=1)
axes[1].set_xlabel("Correlations pulled towards 1 by")
axes[1].set_ylabel("Risk of the fund, %")
axes[1].set_title("The limit of 12% as a grey line")
plt.tight_layout()
plt.show()

table.round(4)`,
};

const fit: Cell = {
  id: "0.6/fit",
  title: "Estimate the matrix from two years of days",
  prints: ["SYNTHETIC", "All days", "Calm days", "Storm days", "Stocks and bonds"],
  code: String.raw`maker = np.random.default_rng(seed=1)

# SYNTHETIC days: 460 calm ones with the matrix above, and 40 stormy ones
# with volatilities 2.5 times as high and correlations pulled towards 1.
storm_corr = corr + (1 - corr) * 0.75
storm_cov = np.outer(2.5 * vols, 2.5 * vols) * storm_corr
calm_days = maker.multivariate_normal(np.zeros(4), cov / 252, size=460)
storm_days = maker.multivariate_normal(np.zeros(4), storm_cov / 252, size=40)
days = np.vstack([calm_days, storm_days])
print(f"SYNTHETIC returns, {len(days)} days")

def yearly_risk(rows):
    estimated = np.cov(rows, rowvar=False) * 252     # one matrix from the data
    return np.sqrt(w @ estimated @ w)

for label, rows in [("All days", days), ("Calm days", calm_days),
                    ("Storm days", storm_days)]:
    v = yearly_risk(rows)
    print(f"{label:10s}  {v:6.1%} ± {1.96 * v / np.sqrt(2 * len(rows)):.1%}")

pair_calm = np.corrcoef(calm_days, rowvar=False)[0, 1]
pair_storm = np.corrcoef(storm_days, rowvar=False)[0, 1]
print(f"Stocks and bonds, correlation: calm {pair_calm:.2f}, "
      f"storm {pair_storm:.2f}")

daily = yearly_risk(days) / np.sqrt(252)
fund_days = days @ w
print(f"Days beyond 3 volatilities: {np.sum(np.abs(fund_days) > 3 * daily)}, "
      f"a normal curve expects {500 * 0.0027:.1f}")

plt.figure(figsize=(9, 3.6))
plt.plot(100 * fund_days, color="C1", linewidth=1)
for sign in (-3, 3):
    plt.axhline(sign * 100 * daily, color="C2", linestyle="--")
plt.xlabel("Day (the storm is at the end)")
plt.ylabel("Return of the fund, %")
plt.title("One matrix for all days: too wide first, too narrow later")
plt.show()`,
};

const exercise: Cell = {
  id: "0.6/portfolio-vol",
  title: "Your turn: portfolio_vol",
  code: String.raw`import numpy as np

def portfolio_vol(w, vols, corr):
    """
    Volatility of a portfolio.
    w and vols are lists of the same length, corr is the table of correlations.
    """
    raise NotImplementedError


corr = [[1.0, -0.2],
        [-0.2, 1.0]]
print(f"60/40 portfolio: {portfolio_vol([0.6, 0.4], [0.2, 0.1], corr):.4f}")`,
  check: String.raw`import numpy as np
two = [[1.0, -0.2], [-0.2, 1.0]]
out = portfolio_vol([0.6, 0.4], [0.2, 0.1], two)
expect(out is not None, "portfolio_vol gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has the shape {np.shape(out)}. Use @ and not * for the products with w.")
expect(not close(out, 0.01408, 1e-6), "That is the variance. The volatility is its square root.")
expect(not close(out, 0.16, 1e-6), "That is the average of the volatilities. It ignores the correlations.")
expect(not close(out, np.sqrt(0.36 + 0.16 - 0.4 * 0.24), 1e-6), "You used the correlations as if they were covariances. Multiply each one by both volatilities first.")
expect(close(out, 0.118659, 1e-5), f"For the 60/40 portfolio the answer is 0.1187. Yours is {float(out):.4f}.")
one = portfolio_vol([1.0, 0.0], [0.2, 0.1], two)
expect(close(one, 0.2, 1e-9), f"With all the money in the first investment you should get its own volatility, 0.2. Yours is {float(one):.4f}.")
three = np.full((3, 3), 0.25) + 0.75 * np.eye(3)
equal = portfolio_vol([1/3, 1/3, 1/3], [0.3, 0.3, 0.3], three)
expect(close(equal, 0.212132, 1e-5), f"With three investments of 30% and correlations of 0.25 the answer is 0.2121. Yours is {float(equal):.4f}. Does your function work for more than two?")`,
  solution: String.raw`import numpy as np

def portfolio_vol(w, vols, corr):
    """
    Volatility of a portfolio.
    w and vols are lists of the same length, corr is the table of correlations.
    """
    w, vols = np.array(w), np.array(vols)
    cov = np.outer(vols, vols) * np.array(corr)
    return np.sqrt(w @ cov @ w)


corr = [[1.0, -0.2],
        [-0.2, 1.0]]
print(f"60/40 portfolio: {portfolio_vol([0.6, 0.4], [0.2, 0.1], corr):.4f}")`,
};

export const cells = { risk, check, sensitivity, fit, exercise };
