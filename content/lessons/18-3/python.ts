import type { Cell } from "@/lib/python/types";

const market: Cell = {
  id: "18.3/market",
  title: "Prices of risk in a market of four funds",
  prints: ["shares       45%   1.60    72%      5.87%", "metals        5%   0.28     1%      1.01%", "Market: 3.66% above cash"],
  code: String.raw`import numpy as np

names = ["shares", "bonds", "property", "metals"]
vol = np.array([16.0, 6.0, 14.0, 15.0])     # made-up volatilities, % a year
link = np.array([[1.0, 0.1, 0.8, 0.1],
                 [0.1, 1.0, 0.2, 0.0],
                 [0.8, 0.2, 1.0, 0.1],
                 [0.1, 0.0, 0.1, 1.0]])
cov = np.outer(vol, vol) * link             # %² a year
supply = np.array([0.45, 0.35, 0.15, 0.05])  # shares of the whole market
aversion = 4.0                              # of all investors together

def line(cov, supply, aversion):
    """Average returns above cash at which every piece has an owner."""
    with_market = cov @ supply              # covariance with the market
    variance = supply @ with_market
    beta = with_market / variance
    premium = aversion * variance / 100     # of the market, in %
    return beta, premium, beta * premium

beta, premium, excess = line(cov, supply, aversion)
print(f"{'':<10} {'supply':>6} {'beta':>6} {'risk':>6} {'above cash':>10}")
for i, n in enumerate(names):
    print(f"{n:<10} {supply[i]:>5.0%} {beta[i]:>6.2f} "
          f"{supply[i] * beta[i]:>6.0%} {excess[i]:>9.2f}%")
print(f"Market: {premium:.2f}% above cash, volatility "
      f"{np.sqrt(supply @ cov @ supply):.2f}%")`,
};

const check: Cell = {
  id: "18.3/check",
  title: "Does every piece find an owner?",
  prints: ["Wanted by all five", "Slopes from 400,000 draws", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=183)
# 1. Five investors, each with the best holdings of lesson 18.2
money = np.array([1.0, 2.0, 5.0, 3.0, 9.0])
own_aversion = np.array([2.0, 3.0, 4.0, 6.0, 8.0])
together = money.sum() / (money / own_aversion).sum()
_, _, fair = line(cov, supply, together)
wanted = sum(m / g * 100 * np.linalg.solve(cov, fair)
             for m, g in zip(money, own_aversion))
print("Wanted by all five:", (wanted / money.sum()).round(4),
      " there is:", supply)

# 2. Beta is the slope of a regression: simulate and measure
z = rng.multivariate_normal(excess, cov, size=400_000)
m = z @ supply
slopes = np.array([np.cov(z[:, i], m)[0, 1] / m.var(ddof=1)
                   for i in range(4)])
print("Slopes from 400,000 draws:", slopes.round(3), " exact:",
      beta.round(3))

# 3. The market has the best ratio of all mixes
best = np.sqrt(excess @ np.linalg.solve(cov, excess))
ours = supply @ excess / np.sqrt(supply @ cov @ supply)
print(f"Ratio of the market {ours:.4f}, best possible {best:.4f}")
print("All passed:", bool(np.allclose(wanted / money.sum(), supply)
      and np.abs(slopes - beta).max() < 0.01 and np.isclose(ours, best)))`,
};

const sensitivity: Cell = {
  id: "18.3/sensitivity",
  title: "What if the market is measured wrongly?",
  prints: ["All four funds", "Shares only", "Equal weights"],
  code: String.raw`import matplotlib.pyplot as plt

def alphas(proxy):
    """True alphas against a proxy, if the line holds for the market."""
    slope = cov @ proxy / (proxy @ cov @ proxy)
    return slope, excess - slope * (proxy @ excess)

proxies = {"All four funds": supply,
           "Shares only": np.array([1.0, 0, 0, 0]),
           "Shares and bonds": np.array([0.45, 0.35, 0, 0]) / 0.80,
           "Equal weights": np.full(4, 0.25)}
print(f"{'Measured with':<18}" + "".join(f"{n:>10}" for n in names))
fig, ax = plt.subplots(figsize=(7, 3.6))
for k, (name, proxy) in enumerate(proxies.items()):
    slope, gap = alphas(proxy)
    print(f"{name:<18}" + "".join(f"{abs(g) * np.sign(g.round(6)):>9.2f}%"
                                  for g in gap))
    ax.scatter(slope, excess / (proxy @ excess), color=f"C{k}", label=name)
ax.plot([0, 2], [0, 2], color="C4", linewidth=1)
ax.set_xlabel("Beta against the proxy")
ax.set_ylabel("Average above cash,\nproxy = 1")
ax.legend(fontsize=8)
plt.tight_layout()
plt.show()

print("\nAverages above cash if the aversion changes:")
for g in (2, 4, 8):
    print(f"  aversion {g}:", line(cov, supply, g)[2].round(2))`,
};

const fit: Cell = {
  id: "18.3/fit",
  title: "Forty funds and twenty years",
  prints: ["SYNTHETIC", "whole market", "listed firms only", "Correlation of the residuals"],
  code: String.raw`import numpy as np

# SYNTHETIC returns above cash, not real ones. The market that people hold
# is half listed firms (x) and half everything else (y). Every fund is
# priced exactly by the line, so no fund has any alpha.
maker = np.random.default_rng(seed=8)
months, funds = 240, 40
sx, sy, own = 16.0, 12.0, 8.0               # % a year
x = 5.12 / 12 + sx / np.sqrt(12) * maker.normal(size=months)
y = 2.88 / 12 + sy / np.sqrt(12) * maker.normal(size=months)
a = maker.uniform(0.3, 1.5, funds)          # exposure to listed firms
b = maker.uniform(-0.6, 1.2, funds)         # exposure to the rest
noise = own / np.sqrt(12) * maker.normal(size=(months, funds))
returns = np.outer(x, a) + np.outer(y, b) + noise

def regress(r, m):
    """Alpha a year, beta, standard error of alpha, and residuals."""
    X = np.column_stack([np.ones(len(m)), m])
    coef, *_ = np.linalg.lstsq(X, r, rcond=None)
    left = r - X @ coef
    s2 = (left**2).sum(axis=0) / (len(m) - 2)
    se = np.sqrt(s2 * np.linalg.inv(X.T @ X)[0, 0])
    return 12 * coef[0], coef[1], 12 * se, left

print(f"SYNTHETIC: {funds} funds, {months} months, true alphas all zero")
for name, m in (("whole market", (x + y) / 2), ("listed firms only", x)):
    alpha, slope, se, left = regress(returns, m)
    far = np.abs(alpha) > 2 * se
    pairs = np.corrcoef(left.T)[np.triu_indices(funds, 1)]
    print(f"\nMeasured with the {name}")
    print(f"  alphas from {alpha.min():.1f}% to {alpha.max():.1f}%, "
          f"average standard error {se.mean():.1f}")
    print(f"  beyond two standard errors: {far.sum()} of {funds}")
    print(f"  Correlation of the residuals of two funds: middle size "
          f"{np.median(np.abs(pairs)):.2f}, largest "
          f"{np.abs(pairs).max():.2f}")
print(f"\nPure chance would give a middle size of about "
      f"{0.6745 / np.sqrt(months):.2f}")`,
};

const yours: Cell = {
  id: "18.3/yours",
  title: "Your turn: alpha_beta",
  code: String.raw`import numpy as np

def alpha_beta(fund, market):
    """Regress the monthly returns above cash of a fund on those of the
    market. Give back alpha per year, beta, and the ordinary standard
    error of alpha per year."""
    raise NotImplementedError


rng = np.random.default_rng(seed=18)
market = 0.4 + 4.0 * rng.normal(size=120)      # % a month, made up
fund = 0.1 + 1.3 * market + 2.0 * rng.normal(size=120)
print("alpha, beta, error:", np.round(alpha_beta(fund, market), 2))`,
  check: String.raw`import numpy as np
rng = np.random.default_rng(seed=77)
m = 0.5 + 4.5 * rng.normal(size=90)
f = 0.2 + 0.7 * m + 3.0 * rng.normal(size=90)
out = alpha_beta(f, m)
expect(hasattr(out, "__len__") and len(out) == 3, "Give back three numbers: alpha, beta and the standard error of alpha.")
X = np.column_stack([np.ones(90), m])
co = np.linalg.solve(X.T @ X, X.T @ f)
s2 = ((f - X @ co)**2).sum() / 88
se = 12 * np.sqrt(s2 * np.linalg.inv(X.T @ X)[0, 0])
expect(not close(out[1], (f @ m) / (m @ m), 1e-6), "Your beta has no constant in the regression. Subtract the averages first, or add a column of ones.")
expect(close(out[1], co[1], 1e-8), "Beta is the covariance of the two returns divided by the variance of the market. Use the same divisor in both.")
expect(not close(out[0], co[0], 1e-9), "Your alpha is per month. Multiply by 12.")
expect(close(out[0], 12 * co[0], 1e-8), "Alpha is the average of the fund minus beta times the average of the market, times 12.")
expect(not close(out[2], se / np.sqrt(12), 1e-9), "An error of an average per year is 12 times the one per month, like the average itself. You used the root of 12.")
expect(not close(out[2], 12 * np.sqrt(s2 / 90), 1e-9), "Almost. That leaves out that beta is measured too. Use the first entry on the diagonal of s² (X'X)⁻¹.")
expect(not close(out[2], se * np.sqrt(88 / 90), 1e-9) and not close(out[2], se * np.sqrt(88 / 89), 1e-9), "Two numbers were fitted, so divide the sum of squared residuals by n - 2.")
expect(close(out[2], se, 1e-8), "Not yet. The error is 12 times the root of the first diagonal entry of s² (X'X)⁻¹, with s² the sum of squared residuals over n - 2.")`,
  solution: String.raw`import numpy as np

def alpha_beta(fund, market):
    """Regress the monthly returns above cash of a fund on those of the
    market. Give back alpha per year, beta, and the ordinary standard
    error of alpha per year."""
    fund, market = np.asarray(fund), np.asarray(market)
    X = np.column_stack([np.ones(len(market)), market])
    coef = np.linalg.solve(X.T @ X, X.T @ fund)
    left = fund - X @ coef
    s2 = left @ left / (len(fund) - 2)
    error = np.sqrt(s2 * np.linalg.inv(X.T @ X)[0, 0])
    return 12 * coef[0], coef[1], 12 * error


rng = np.random.default_rng(seed=18)
market = 0.4 + 4.0 * rng.normal(size=120)      # % a month, made up
fund = 0.1 + 1.3 * market + 2.0 * rng.normal(size=120)
print("alpha, beta, error:", np.round(alpha_beta(fund, market), 2))`,
};

export const cells = { market, check, sensitivity, fit, yours };
