import type { Cell } from "@/lib/python/types";

const slopes: Cell = {
  id: "1.3/slopes",
  title: "Smaller and smaller steps",
  prints: ["0.1 + 0.2 == 0.3? False", "1e-08     -6.6e-09", "1e-16     -2.7e+00"],
  code: String.raw`import numpy as np

print("0.1 + 0.2 == 0.3?", 0.1 + 0.2 == 0.3)
print(f"0.1 + 0.2 = {0.1 + 0.2:.20f}")


def forward(f, x, h):
    """Slope from a point and its right neighbour."""
    return (f(x + h) - f(x)) / h


def second(f, x, h):
    """Bend from a point and both neighbours."""
    return (f(x + h) - 2 * f(x) + f(x - h)) / h**2


# The slope and the bend of exp(x) at x = 1 are both e = 2.71828...
true = np.exp(1.0)
print("\n    h   error slope    error bend")
for k in range(1, 17):
    h = 10.0**(-k)
    slope_miss = forward(np.exp, 1.0, h) - true
    bend_miss = second(np.exp, 1.0, h) - true
    print(f"{h:.0e} {slope_miss:12.1e} {bend_miss:13.1e}")`,
};

const check: Cell = {
  id: "1.3/check",
  title: "Does the error behave as the theorem says?",
  prints: ["slope: halving h divides the error by 2.0", "bend:  halving h divides the error by 4.0", "Number of steps above the bound: 0"],
  code: String.raw`# Check 1: large steps. Here only the neglected Taylor terms count.
for name, rule in [("slope:", forward), ("bend: ", second)]:
    wide = abs(rule(np.exp, 1.0, 0.02) - true)
    narrow = abs(rule(np.exp, 1.0, 0.01) - true)
    print(f"{name} halving h divides the error by {wide / narrow:.1f}")

# Check 2: all steps. The error must stay below the bound of the theorem.
u = 2.0**-53                                # half a unit in the last place
eta = 2 * u * true                          # a safe limit for one value of exp
steps = 2.0**-np.arange(1, 50)              # powers of 2, so x + h is exact
error = np.abs(forward(np.exp, 1.0, steps) - true)
bound = np.exp(1.0 + steps) * steps / 2 + 2 * eta / steps
print("Number of steps above the bound:", (error > 1.001 * bound).sum())

best = steps[error.argmin()]
print(f"Best step found:   {best:.1e}   error {error.min():.1e}")
print(f"Best step, theory: {2 * np.sqrt(eta / true):.1e}   "
      f"error at most {2 * np.sqrt(eta * true):.1e}")`,
};

const sensitivity: Cell = {
  id: "1.3/sensitivity",
  title: "What limits you: the step or the prices?",
  prints: ["Price 10.45", "0.01"],
  code: String.raw`import matplotlib.pyplot as plt


def price_by_averaging(S, K=100, T=1.0, sigma=0.2, r=0.05, points=4001):
    """Average payoff of a call at expiry, discounted to today."""
    z = np.linspace(-8, 8, points)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(np.maximum(S_T - K, 0) * density, z)


print(f"Price {price_by_averaging(100.0):.4f}")
bumps = np.geomspace(0.05, 25, 60)
spots = np.linspace(99, 101, 40)     # many places, so that one lucky
                                     # rounding decides nothing
def fine(S):
    return price_by_averaging(S, points=40_001)

truth = np.array([second(fine, S, 0.5) for S in spots])
print(f"Gamma {truth.mean():.4f}")

fig, ax = plt.subplots()
print("rounded to   best bump   typical error   at bump 0.1")
for tick, color in [(0.01, "C1"), (0.001, "C0"), (0.0001, "C2")]:
    def listed(S):
        return np.round(price_by_averaging(S) / tick) * tick

    typical = []
    for h in bumps:
        gammas = np.array([second(listed, S, h) for S in spots])
        typical.append(np.sqrt(np.mean((gammas - truth)**2)))
    k = np.argmin(typical)
    at = np.interp(0.1, bumps, typical)
    print(f"{tick:<10}  {bumps[k]:9.1f}  {typical[k]:14.5f}  {at:12.3f}")
    ax.loglog(bumps, typical, color=color, label=f"prices rounded to {tick}")
ax.axhline(truth.mean(), color="black", linestyle=":", label="gamma itself")
ax.set_xlabel("Bump")
ax.set_ylabel("Typical error of gamma")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "1.3/fit",
  title: "Gamma from a list in cents",
  prints: ["SYNTHETIC", "three neighbours: gamma 0.0200", "± 30"],
  code: String.raw`# SYNTHETIC price list: one call, share prices 70 to 130, in whole cents.
# It was made with gamma = 0.0188 at 100. We pretend not to know that.
S_list = np.arange(70, 131)
prices = np.array([np.round(price_by_averaging(S), 2) for S in S_list])
print("SYNTHETIC list:", prices[29:32], "at 99, 100, 101")

i = 30                                             # the place of 100
three = prices[i + 1] - 2 * prices[i] + prices[i - 1]
print(f"three neighbours: gamma {three:.4f}")

print("\nparabola through all prices within ...")
for width in [2, 5, 10, 20, 30]:
    near = np.abs(S_list - 100) <= width
    x = S_list[near] - 100
    curve, cov = np.polyfit(x, prices[near], 2, cov=True)
    print(f"± {width:2}: gamma {2 * curve[0]:.4f} "
          f"± {1.96 * 2 * np.sqrt(cov[0, 0]):.4f}   delta {curve[1]:.4f}")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.4))
for ax, width in zip(axes, [5, 20]):
    near = np.abs(S_list - 100) <= width
    x = S_list[near] - 100
    curve = np.polyfit(x, prices[near], 2)
    miss = 100 * (prices[near] - np.polyval(curve, x))
    ax.bar(S_list[near], miss, color="C1")
    ax.axhline(0, color="C2")
    ax.set_title(f"Within {width} of 100")
    ax.set_xlabel("Share price")
axes[0].set_ylabel("Miss of the parabola, cents")
plt.tight_layout()
plt.show()`,
};

const centralCell: Cell = {
  id: "1.3/central",
  title: "Your turn: central_difference",
  code: String.raw`import numpy as np


def central_difference(f, x, h):
    """Slope of f at x, from one point on each side."""
    raise NotImplementedError


for h in [0.1, 0.01, 0.001]:
    miss = central_difference(np.exp, 1.0, h) - np.exp(1.0)
    print(f"h = {h:<6} error {miss:.1e}")`,
  check: String.raw`import numpy as np
def square(x):
    return x**2
out = central_difference(square, 3.0, 0.5)
expect(out is not None, "central_difference gives nothing back. Does it end with a return line?")
expect(abs(out - 12) > 1e-9, "Your answer is twice too large. The two points are 2h apart, not h.")
expect(abs(out - 1.5) > 1e-9, "Your answer is h² times too small or too large. In Python, a / 2 * h is not a / (2 * h). Use brackets.")
expect(abs(out - 6.5) > 1e-9, "That is the forward difference. Use x - h as the second point, not x itself.")
expect(abs(out - 5.5) > 1e-9, "That is the backward difference. Use x + h as the first point, not x itself.")
expect(abs(out + 6) > 1e-9, "The sign is wrong. Take the value on the right minus the value on the left.")
expect(abs(out - 2) > 1e-9, "That is the bend. The slope needs f(x + h) - f(x - h).")
expect(abs(out - 6) < 1e-9, f"The slope of x² at 3 is 6, and this rule gets it exactly. Yours is {out}.")
wide = abs(central_difference(np.exp, 1.0, 0.02) - np.exp(1.0))
narrow = abs(central_difference(np.exp, 1.0, 0.01) - np.exp(1.0))
expect(3.9 < wide / narrow < 4.1, "Halving h should divide the error by 4. Yours does not.")`,
  solution: String.raw`import numpy as np


def central_difference(f, x, h):
    """Slope of f at x, from one point on each side."""
    return (f(x + h) - f(x - h)) / (2 * h)


for h in [0.1, 0.01, 0.001]:
    miss = central_difference(np.exp, 1.0, h) - np.exp(1.0)
    print(f"h = {h:<6} error {miss:.1e}")`,
};

export const cells = { slopes, check, sensitivity, fit, central: centralCell };
