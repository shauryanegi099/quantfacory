import type { Cell } from "@/lib/python/types";

const twoRoutes: Cell = {
  id: "8.6/two-routes",
  title: "One bond, priced by an equation and by an average",
  prints: ["By the equation", "By 100,000 paths", "Average rate"],
  code: String.raw`import numpy as np

def by_equation(push, luck, cost, payoff, x, T):
    """Value today at every start x, solved backward from the payoff."""
    dx = x[1] - x[0]
    up = np.maximum(luck(x)**2 / (2 * dx**2) + push(x) / (2 * dx), 0)
    down = np.maximum(luck(x)**2 / (2 * dx**2) - push(x) / (2 * dx), 0)
    M = np.diag(up[:-1], 1) + np.diag(down[1:], -1)
    M = M - np.diag(M.sum(axis=1)) - np.diag(cost(x))
    steps = int(1.1 * T * np.max(-M.diagonal())) + 1
    v = payoff(x)
    for _ in range(steps):
        v = v + T / steps * (M @ v)
    return v

def by_paths(push, luck, cost, payoff, x0, T, n=100_000, steps=100, seed=8):
    """Value today at one start x0, as an average, with its standard error."""
    rng = np.random.default_rng(seed=seed)
    dt = T / steps
    X, area = np.full(n, float(x0)), np.zeros(n)
    for _ in range(steps):
        before = cost(X)
        X = X + push(X) * dt + luck(X) * np.sqrt(dt) * rng.normal(0, 1, n)
        area += (before + cost(X)) / 2 * dt        # area under the cost
    value = np.exp(-area) * payoff(X)
    return value.mean(), value.std() / np.sqrt(n)

# Interest rate under Q: dr = 0.5 (0.04 - r) dt + 0.01 dB, 3% today.
# A zero-coupon bond pays 1 in five years.
kappa, level, sigma, T = 0.5, 0.04, 0.01, 5.0
push, luck = lambda r: kappa * (level - r), lambda r: sigma + 0 * r
cost, payoff = lambda r: r, lambda r: 1 + 0 * r

r = np.linspace(-0.05, 0.13, 181)
v = by_equation(push, luck, cost, payoff, r, T)
mean, se = by_paths(push, luck, cost, payoff, 0.03, T)
print(f"By the equation:   {np.interp(0.03, r, v):.4f}, and {len(r)} starts")
print(f"By 100,000 paths:  {mean:.4f} +/- {2 * se:.4f}, one start")
area = level * T + (0.03 - level) * (1 - np.exp(-kappa * T)) / kappa
print(f"Average rate only: {np.exp(-area):.4f}")`,
};

const check: Cell = {
  id: "8.6/check",
  title: "Three tests",
  prints: ["Constant cost", "All starts within", "Four times the paths"],
  code: String.raw`import numpy as np

# 1. A constant cost must give exp(-cT), whatever the path does
flat = lambda x: 0.05 + 0 * x
a = np.interp(0.03, r, by_equation(push, luck, flat, payoff, r, T))
b, _ = by_paths(push, luck, flat, payoff, 0.03, T, n=1000)
print(f"Constant cost 5%: equation {a:.6f}, paths {b:.6f}, "
      f"exact {np.exp(-0.25):.6f}")

# 2. The formula for this bond, at many starts
beta = (1 - np.exp(-kappa * T)) / kappa
exact = np.exp((level - sigma**2 / (2 * kappa**2)) * (beta - T)
               - sigma**2 * beta**2 / (4 * kappa) - beta * r)
inside = (r > -0.005) & (r < 0.085)
worst = np.max(np.abs(v - exact)[inside])
print(f"All starts within {worst:.6f} of the formula")

# 3. The error of the average
print("paths     average    error in SE    SE")
for n in (6_250, 25_000, 100_000):
    m, s = by_paths(push, luck, cost, payoff, 0.03, T, n=n, seed=n)
    print(f"{n:>7}   {m:.5f}   {(m - np.interp(0.03, r, exact)) / s:+8.1f}"
          f"      {s:.5f}")
print("Four times the paths: half the error.")`,
};

const sensitivity: Cell = {
  id: "8.6/sensitivity",
  title: "What moves the price of the bond?",
  prints: ["usual level", "yield", "size of the luck"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def bond(start=0.03, kappa=0.5, level=0.04, sigma=0.01, T=5.0):
    r = np.linspace(-0.08, 0.16, 121)
    v = by_equation(lambda r: kappa * (level - r), lambda r: sigma + 0 * r,
                    lambda r: r, lambda r: 1 + 0 * r, r, T)
    return np.interp(start, r, v)

ranges = {
    "rate today": ("start", [0.01, 0.02, 0.03, 0.04, 0.05]),
    "usual level": ("level", [0.02, 0.03, 0.04, 0.05, 0.06]),
    "speed of return": ("kappa", [0.25, 0.35, 0.5, 0.75, 1.0]),
    "size of the luck": ("sigma", [0.006, 0.01, 0.015, 0.02, 0.025]),
}
fig, axes = plt.subplots(1, 4, figsize=(11, 3.2), sharey=True)
print(f"{'input':<18}{'from':>7}{'to':>7}   price of the bond     yield")
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    price = np.array([bond(**{key: x}) for x in values])
    y = -np.log(price) / 5
    ax.plot(values, price, "o-", color="C2")
    ax.set_xlabel(name)
    print(f"{name:<18}{values[0]:>7}{values[-1]:>7}   "
          f"{price[0]:.4f} to {price[-1]:.4f}   {y[0]:.2%} to {y[-1]:.2%}")
axes[0].set_ylabel("Price of a bond that pays 1")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "8.6/fit",
  title: "Which usual level belongs in the average?",
  prints: ["SYNTHETIC", "From the record", "From the prices", "seven years"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy.optimize import curve_fit

def bond_formula(T, kappa, level, sigma=0.01, start=0.03):
    beta = (1 - np.exp(-kappa * T)) / kappa
    return np.exp((level - sigma**2 / (2 * kappa**2)) * (beta - T)
                  - sigma**2 * beta**2 / (4 * kappa) - beta * start)

# SYNTHETIC world. In the record (P) the rate returns to 2.5%.
# The bonds are priced with a level of 4% (Q). The speed is 0.5 in both.
rng = np.random.default_rng(seed=62)
keep = np.exp(-0.5 / 12)
x, record = 0.03, []
for _ in range(12 * 20):
    x = 0.025 + keep * (x - 0.025)
    x = x + 0.01 * np.sqrt(1 - keep**2) * rng.normal()
    record.append(x)
record = np.array(record)
years = np.array([1.0, 2, 3, 4, 5, 6, 8, 9, 10])
bonds = bond_formula(years, 0.5, 0.04) + rng.normal(0, 0.0004, len(years))

print("SYNTHETIC: 20 years of monthly rates, and nine bonds of one day")
n_eff = 20 * 0.5 / 2                 # years * kappa / 2: independent values
print(f"From the record: usual level {record.mean():.2%} "
      f"+/- {2 * record.std() / np.sqrt(n_eff):.2%}")
(speed, usual), cov = curve_fit(bond_formula, years, bonds, p0=(0.4, 0.03))
print(f"From the prices: usual level {usual:.2%} "
      f"+/- {2 * np.sqrt(cov[1, 1]):.2%}, speed {speed:.2f} "
      f"+/- {2 * np.sqrt(cov[0, 0]):.2f}")
true7 = bond_formula(7.0, 0.5, 0.04)
print(f"Bond of seven years (not used above): fair {true7:.4f}")
print(f"   average with the record's level: "
      f"{bond_formula(7.0, 0.5, record.mean()):.4f}")
print(f"   average with the level from prices: "
      f"{bond_formula(7.0, speed, usual):.4f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.4))
axes[0].plot(np.arange(240) / 12, 100 * record, color="C1")
axes[0].axhline(100 * record.mean(), color="C0", label="average")
axes[0].axhline(100 * usual, color="C2", label="level in the prices")
axes[0].set_xlabel("Years of record")
axes[0].set_ylabel("Rate, percent")
axes[0].legend()
t = np.linspace(0.5, 10, 100)
axes[1].plot(years, -100 * np.log(bonds) / years, "o", color="C1",
             label="nine bonds")
axes[1].plot(t, -100 * np.log(bond_formula(t, speed, usual)) / t, color="C2",
             label="level from the prices")
axes[1].plot(t, -100 * np.log(bond_formula(t, 0.5, record.mean())) / t,
             color="C0", label="level from the record")
axes[1].set_xlabel("Years to maturity")
axes[1].set_ylabel("Yield, percent")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const survivors: Cell = {
  id: "8.6/survivors",
  title: "Your turn: price by counting survivors",
  code: String.raw`import numpy as np

def by_survivors(push, luck, cost, payoff, x0, T, n=50_000, steps=200, seed=1):
    """Average of payoff(X_T) over ALL n paths, where a path that has been
    removed on the way pays 0. A path at x is removed at the rate cost(x):
    draw one threshold E = rng.exponential(1, n) for each path, and remove
    it when the area under its cost has reached E."""
    raise NotImplementedError


# The five-year bond: each path is a bond that may vanish at the rate r
value = by_survivors(lambda r: 0.5 * (0.04 - r), lambda r: 0.01 + 0 * r,
                     lambda r: r, lambda r: 1 + 0 * r, 0.03, 5.0)
print(f"Share of the bonds that survive five years: {value:.3f}")`,
  check: String.raw`import numpy as np
zero, one = lambda x: 0 * x, lambda x: 1 + 0 * x
n = 40_000
v = by_survivors(zero, one, lambda x: 0.5 + 0 * x, one, 0.0, 1.0, n=n, steps=50, seed=3)
expect(v is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(v) == 0, "Give back one number, the average over all paths.")
v = float(v)
expect(abs(v - 1) > 1e-9, "The result is exactly 1. Either no path was removed, or you divided by the number of survivors. Divide by all n paths.")
expect(abs(v - (1 - np.exp(-0.5))) > 0.01, "You averaged the paths that were removed. The survivors are those whose area is still below the threshold.")
expect(abs(v * n - round(v * n)) < 1e-6 * n / 100, "With a payoff of 1 the result must be a count of survivors divided by n. Did you weight the paths with exp(-area) in place of removing some?")
expect(abs(v - np.exp(-0.5)) < 4 * 0.49 / np.sqrt(n), f"At a constant rate of 0.5 a share of exp(-0.5) = 0.607 survives one year. Yours is {v:.3f}.")
m = float(by_survivors(lambda x: 1 + 0 * x, one, lambda x: 0.5 + 0 * x, lambda x: x, 0.0, 1.0, n=n, steps=50, seed=4))
expect(abs(m - 1) > 0.03, "Divide by all n paths, not only by the survivors. A removed path pays 0.")
expect(abs(m - np.exp(-0.5)) < 4 * 1.0 / np.sqrt(n), f"Push 1, payoff x, constant rate 0.5: the answer is exp(-0.5) = 0.607. Yours is {m:.3f}. Do the paths move with push * dt + luck * sqrt(dt) * Z?")
c = float(by_survivors(zero, one, lambda x: x**2 / 2, one, 0.0, 1.0, n=n, steps=100, seed=5))
expect(abs(c - np.exp(-0.25)) > 0.013, "The cost depends on the place of each path. Did you use an average path?")
expect(abs(c - np.cosh(1.0)**-0.5) < 0.012, f"With cost x^2 / 2 along a Brownian motion the answer is 0.805. Yours is {c:.3f}. Add up cost(X) * dt along each path.")`,
  solution: String.raw`import numpy as np

def by_survivors(push, luck, cost, payoff, x0, T, n=50_000, steps=200, seed=1):
    """Average of payoff(X_T) over ALL n paths, where a path that has been
    removed on the way pays 0. A path at x is removed at the rate cost(x):
    draw one threshold E = rng.exponential(1, n) for each path, and remove
    it when the area under its cost has reached E."""
    rng = np.random.default_rng(seed=seed)
    E = rng.exponential(1, n)
    dt = T / steps
    X, area = np.full(n, float(x0)), np.zeros(n)
    alive = np.ones(n, dtype=bool)
    for _ in range(steps):
        before = cost(X)
        X = X + push(X) * dt + luck(X) * np.sqrt(dt) * rng.normal(0, 1, n)
        area += (before + cost(X)) / 2 * dt
        alive &= area < E                # once removed, always removed
    return np.mean(payoff(X) * alive)


# The five-year bond: each path is a bond that may vanish at the rate r
value = by_survivors(lambda r: 0.5 * (0.04 - r), lambda r: 0.01 + 0 * r,
                     lambda r: r, lambda r: 1 + 0 * r, 0.03, 5.0)
print(f"Share of the bonds that survive five years: {value:.3f}")`,
};

export const cells = { twoRoutes, check, sensitivity, fit, survivors };
