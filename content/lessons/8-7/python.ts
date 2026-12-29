import type { Cell } from "@/lib/python/types";

const copies: Cell = {
  id: "8.7/copies",
  title: "Two schemes on the same luck",
  prints: ["Euler", "Milstein", "Order"],
  code: String.raw`import numpy as np

def euler(push, luck, x0, T, dB):
    """Ends of Euler's paths. dB has one row of luck for each step."""
    h = T / len(dB)
    X = np.full(dB.shape[1], float(x0))
    for step in dB:
        X = X + push(X) * h + luck(X) * step
    return X

def fund_milstein(mu, sigma, x0, T, dB):
    """Milstein's rule for dX = mu X dt + sigma X dB."""
    h = T / len(dB)
    return x0 * np.prod(1 + mu * h + sigma * dB
                        + sigma**2 / 2 * (dB**2 - h), axis=0)

def longer_steps(dB, n):
    """The same luck, added up to n longer steps."""
    return dB.reshape(n, -1, dB.shape[1]).sum(axis=1)

# A fund: 100 today, growth 10%, volatility 30%, three years
mu, sigma, T, x0 = 0.10, 0.30, 3.0, 100.0
rng = np.random.default_rng(seed=4)
fine = rng.normal(0, np.sqrt(T / 256), (256, 20_000))
exact = x0 * np.exp((mu - sigma**2 / 2) * T + sigma * fine.sum(axis=0))

steps = np.array([4, 8, 16, 32, 64, 128, 256])
miss = {"Euler": [], "Milstein": []}
for n in steps:
    dB = longer_steps(fine, n)
    e = euler(lambda x: mu * x, lambda x: sigma * x, x0, T, dB)
    miss["Euler"].append(np.abs(e - exact))
    miss["Milstein"].append(np.abs(fund_milstein(mu, sigma, x0, T, dB) - exact))

def order(errors, groups=20):
    """Slope on log axes, and its standard error from separate groups."""
    parts = np.array(errors).reshape(len(errors), groups, -1).mean(axis=2)
    slopes = np.polyfit(np.log(T / steps), np.log(parts), 1)[0]
    return slopes.mean(), slopes.std(ddof=1) / np.sqrt(groups)

print("Strong error:" + "".join(f"{n:>8}" for n in steps) + " steps")
for name, errors in miss.items():
    print(f"{name:<13}" + "".join(f"{e.mean():8.3f}" for e in errors))
for name, errors in miss.items():
    slope, se = order(errors)
    print(f"Order of {name}: {slope:.3f} +/- {2 * se:.3f}")`,
};

const check: Cell = {
  id: "8.7/check",
  title: "Four tests",
  prints: ["Constant push and luck", "No luck", "error in SE", "miss of the average"],
  code: String.raw`import numpy as np

# 1. Constant push and luck: one step or many, the end must be the same
a, b = lambda x: 2 + 0 * x, lambda x: 3 + 0 * x
one = euler(a, b, 5, T, longer_steps(fine, 1))
many = euler(a, b, 5, T, fine)
print(f"Constant push and luck: largest gap {np.max(np.abs(one - many)):.1e}")

# 2. No luck: this is Euler's method of lesson 0.8, with order one
calm = [euler(lambda x: mu * x, lambda x: 0 * x, x0, T, np.zeros((n, 1)))[0]
        for n in (64, 128)]
gap = x0 * np.exp(mu * T) - np.array(calm)
print(f"No luck: twice the steps, error divided by {gap[0] / gap[1]:.3f}")

# 3. The mean square of the miss has an exact formula for the fund
print("steps   root mean square: simulated   exact   error in SE")
for n in (4, 16, 64):
    h = T / n
    own = (1 + mu * h)**2 + sigma**2 * h
    cross = np.exp(mu * h) * (1 + mu * h + sigma**2 * h)
    true = np.exp((2 * mu + sigma**2) * h)
    square = x0**2 * (own**n - 2 * cross**n + true**n)
    m = (euler(lambda x: mu * x, lambda x: sigma * x, x0, T,
               longer_steps(fine, n)) - exact)**2
    z = (m.mean() - square) / (m.std() / np.sqrt(len(m)))
    print(f"{n:>5}{np.sqrt(m.mean()):>27.3f}{np.sqrt(square):>9.3f}{z:>+13.1f}")

# 4. The average of Euler's paths is known too
print("steps   miss of the average: exact   simulated")
for n in (4, 16, 64):
    e = euler(lambda x: mu * x, lambda x: sigma * x, x0, T,
              longer_steps(fine, n)) - exact
    print(f"{n:>5}{x0 * ((1 + mu * T / n)**n - np.exp(mu * T)):>27.3f}"
          f"{e.mean():>12.3f} +/- {2 * e.std() / np.sqrt(len(e)):.3f}")`,
};

const sensitivity: Cell = {
  id: "8.7/sensitivity",
  title: "When does the order change?",
  prints: ["volatility", "three times the time", "square root"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def study(push, luck, x0, T, seed, paths=4_000, finest=1024):
    """Strong error of Euler against 1,024 steps, as a share of x0."""
    rng = np.random.default_rng(seed=seed)
    dB = rng.normal(0, np.sqrt(T / finest), (finest, paths))
    def ends(rows):                  # a negative end is counted as 0
        return np.maximum(euler(push, luck, x0, T, rows), 0)
    best = ends(dB)
    counts = np.array([4, 8, 16, 32, 64])
    miss = np.array([np.abs(ends(longer_steps(dB, n)) - best)
                     for n in counts]) / x0
    parts = miss.reshape(5, 20, -1).mean(axis=2)
    slopes = np.polyfit(np.log(T / counts), np.log(parts), 1)[0]
    return counts, miss.mean(axis=1), slopes.mean(), slopes.std() / np.sqrt(19)

def fund(vol):
    return lambda x: 0.1 * x, lambda x: vol * x, 100

def variance(xi):        # lesson 8.4: the root is taken of max(x, 0)
    return (lambda x: 2 * (0.04 - np.maximum(x, 0)),
            lambda x: xi * np.sqrt(np.maximum(x, 0)), 0.04)

cases = [("fund, volatility 30%", fund(0.3), 1.0),
         ("fund, volatility 60%", fund(0.6), 1.0),
         ("fund, three times the time", fund(0.3), 3.0),
         ("square root, xi = 0.2", variance(0.2), 1.0),
         ("square root, xi = 0.6", variance(0.6), 1.0)]
print(f"{'case':<28}{'miss with 16 steps':>19}      order")
for i, (name, (push, luck, x0), T1) in enumerate(cases):
    counts, miss16, slope, se = study(push, luck, x0, T1, seed=i)
    print(f"{name:<28}{miss16[2]:>18.1%}{slope:>10.2f} +/- {2 * se:.2f}")
    plt.loglog(counts, miss16, "o-", label=name)
plt.xticks([4, 8, 16, 32, 64], ["4", "8", "16", "32", "64"])
plt.xlabel("Number of steps")
plt.ylabel("Strong error, share of the start")
plt.ylim(1.5e-3, 1)               # room for the legend
plt.legend(fontsize=8, loc="lower left", ncol=2)
plt.show()`,
};

const fit: Cell = {
  id: "8.7/fit",
  title: "A small run plans the large one",
  prints: ["SYNTHETIC", "Error per year of step", "Plan", "Large run", "Two steps"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy.optimize import curve_fit

# SYNTHETIC market. Under Q: dS = 0.05 S dt + 2 sqrt(S) dB, so the
# volatility is 20% at a price of 100 and rises when the price falls.
# There is no exact step. A call with strike 100 pays in one year.
def paid(rows, h):
    S = np.full(rows.shape[1], 100.0)
    for dB in rows:
        S = S + 0.05 * S * h + 2 * np.sqrt(np.maximum(S, 0)) * dB
    return np.exp(-0.05) * np.maximum(S - 100, 0)

print("SYNTHETIC. Small runs: n steps against 2n steps, same luck")
counts, gaps, errors = np.array([1, 2, 4, 8]), [], []
for n in counts:
    rng = np.random.default_rng(seed=[7, n])
    dB = rng.normal(0, np.sqrt(1 / (2 * n)), (2 * n, 100_000))
    small = paid(dB, 1 / (2 * n))
    gap = small - paid(dB[::2] + dB[1::2], 1 / n)
    gaps.append(gap.mean())
    errors.append(gap.std() / np.sqrt(len(gap)))
    print(f"  {n} against {2 * n:>2}: {gaps[-1]:.4f} +/- {2 * errors[-1]:.4f}")

# If the error is c h, then the gap between n and 2n steps is c h / 2
half = lambda h, c: c * h / 2
(c,), cov = curve_fit(half, 1 / counts, gaps, p0=[0.1],
                      sigma=errors, absolute_sigma=True)
s = small.std()
print(f"Error per year of step: c = {c:.3f} +/- {2 * np.sqrt(cov[0, 0]):.3f}")
print(f"Standard deviation of one payment: s = {s:.1f}")

target = 0.03
n = int(np.ceil(np.sqrt(3) * c / target))
N = int(1.5 * s**2 / target**2)
print(f"Plan for an error of {target}: {n} steps, {N:,} paths")

rng = np.random.default_rng(seed=87)
S = np.full(N, 100.0)
for _ in range(n):
    dB = rng.normal(0, np.sqrt(1 / n), N)
    S = S + 0.05 * S / n + 2 * np.sqrt(np.maximum(S, 0)) * dB
pay = np.exp(-0.05) * np.maximum(S - 100, 0)
print(f"Large run: {pay.mean():.3f}. True value, by a fine grid: 10.454")
print(f"Two steps, any number of paths: about {10.454 - c / 2:.3f}")

plt.errorbar(1 / counts, gaps, yerr=2 * np.array(errors), fmt="o", color="C1",
             label="small runs")
h = np.linspace(0, 1.05, 50)
plt.plot(h, half(h, c), color="C2", label="c h / 2")
plt.xlabel("Length of the longer step, years")
plt.ylabel("Gap between n and 2n steps")
plt.legend()
plt.show()`,
};

const milstein: Cell = {
  id: "8.7/milstein",
  title: "Your turn: Milstein's rule for any luck",
  code: String.raw`import numpy as np

def milstein(push, luck, slope, x0, T, dB):
    """Ends of Milstein's paths for dX = push(X) dt + luck(X) dB.
    slope(x) is the derivative of luck(x). dB has one row of luck for
    each step, and one column for each path."""
    raise NotImplementedError


# dX = X/2 dt + sqrt(1 + X^2) dB from 0 has the exact solution sinh(B)
rng = np.random.default_rng(seed=6)
dB = rng.normal(0, np.sqrt(1 / 256), (256, 10_000))
exact = np.sinh(dB.sum(axis=0))
for n in (16, 64, 256):
    rows = dB.reshape(n, -1, 10_000).sum(axis=1)
    X = milstein(lambda x: x / 2, lambda x: np.sqrt(1 + x**2),
                 lambda x: x / np.sqrt(1 + x**2), 0, 1, rows)
    print(f"{n:>4} steps: strong error {np.mean(np.abs(X - exact)):.4f}")`,
  check: String.raw`import numpy as np
one = np.array([[0.3, -0.2, 0.0]])
v = milstein(lambda x: 0 * x, lambda x: 2 + 0 * x, lambda x: 0 * x, 1.0, 0.25, one)
expect(v is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.shape(v) == (3,), "Give back one end for each path, so one number for each column of dB.")
expect(np.allclose(v, 1 + 2 * one[0]), "With constant luck the slope is 0, and the rule must be Euler's: X + luck(X) * dB.")
p = milstein(lambda x: 3 * x, lambda x: 0 * x, lambda x: 0 * x, 2.0, 0.5, np.zeros((2, 3)))
expect(np.allclose(p, 2 * 1.75**2), "Without luck, two steps of length 0.25 with push 3x take 2 to 2 * 1.75^2 = 6.125. Is h = T / len(dB)?")
w = milstein(lambda x: 0 * x, lambda x: 0.5 * x, lambda x: 0.5 + 0 * x, 4.0, 0.25, one)
right = 4 * (1 + 0.5 * one[0] + 0.125 * (one[0]**2 - 0.25))
expect(not np.allclose(w, 4 * (1 + 0.5 * one[0])), "This is still Euler's rule. The term with the slope is missing.")
expect(not np.allclose(w, 4 * (1 + 0.5 * one[0] + 0.125 * one[0]**2)), "The new term needs dB**2 - h. Without the - h it pushes every path upward.")
expect(not np.allclose(w, 4 * (1 + 0.5 * one[0] + 0.25 * (one[0]**2 - 0.25))), "The factor one half is missing in the new term.")
expect(np.allclose(w, right), "One step from 4 with luck 0.5 x is wrong. The new term is luck * slope / 2 * (dB**2 - h).")
q = milstein(lambda x: 0 * x, lambda x: x**2, lambda x: 2 * x, 1.0, 0.25, one)
expect(np.allclose(q, 1 + one[0] + (one[0]**2 - 0.25)), "With luck x^2 and slope 2x the new term is x^2 * 2x / 2 * (dB**2 - h). Did you use luck**2 in place of luck * slope?")
two = np.array([[0.3, -0.2], [0.1, 0.4]])
x, h = np.ones(2), 0.25
for r in two:
    x = x + 0.1 * x * h + np.sin(x) * r + np.sin(x) * np.cos(x) / 2 * (r**2 - h)
y = milstein(lambda x: 0.1 * x, np.sin, np.cos, 1.0, 0.5, two)
expect(np.allclose(y, x), "Two steps with luck sin(x) go wrong. Push, luck and slope must all be taken at the X from before the step.")`,
  solution: String.raw`import numpy as np

def milstein(push, luck, slope, x0, T, dB):
    """Ends of Milstein's paths for dX = push(X) dt + luck(X) dB.
    slope(x) is the derivative of luck(x). dB has one row of luck for
    each step, and one column for each path."""
    h = T / len(dB)
    X = np.full(dB.shape[1], float(x0))
    for step in dB:
        b = luck(X)
        X = (X + push(X) * h + b * step
             + b * slope(X) / 2 * (step**2 - h))
    return X


# dX = X/2 dt + sqrt(1 + X^2) dB from 0 has the exact solution sinh(B)
rng = np.random.default_rng(seed=6)
dB = rng.normal(0, np.sqrt(1 / 256), (256, 10_000))
exact = np.sinh(dB.sum(axis=0))
for n in (16, 64, 256):
    rows = dB.reshape(n, -1, 10_000).sum(axis=1)
    X = milstein(lambda x: x / 2, lambda x: np.sqrt(1 + x**2),
                 lambda x: x / np.sqrt(1 + x**2), 0, 1, rows)
    print(f"{n:>4} steps: strong error {np.mean(np.abs(X - exact)):.4f}")`,
};

export const cells = { copies, check, sensitivity, fit, milstein };
