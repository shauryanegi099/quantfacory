import type { Cell } from "@/lib/python/types";

const dual: Cell = {
  id: "15.10/dual",
  title: "Numbers that carry their slope",
  prints: ["13.2058", "1.0833", "32.4986", "95.1229"],
  code: String.raw`import numpy as np

class Dual:
    """A value and its slope. It obeys the rules of a + b*e with e*e = 0."""
    def __init__(self, value, slope=0.0):
        self.value, self.slope = value, slope

    def __add__(self, other):
        if not isinstance(other, Dual):
            other = Dual(other)
        return Dual(self.value + other.value, self.slope + other.slope)

    def __mul__(self, other):
        if not isinstance(other, Dual):
            other = Dual(other)
        return Dual(self.value * other.value,
                    self.slope * other.value + self.value * other.slope)

    def exp(self):
        e = np.exp(self.value)
        return Dual(e, e * self.slope)

    def above_zero(self):
        return Dual(np.maximum(self.value, 0), (self.value > 0) * self.slope)

def one_path(S, sigma, r, z=0.5):
    """Discounted payoff of a call, strike 100, one year, on the path of z."""
    growth = (r + sigma * sigma * -0.5 + sigma * z).exp()
    paid = (S * growth + -100).above_zero()
    return paid * (r * -1).exp()

inputs = {"S": 100.0, "sigma": 0.20, "r": 0.05}
print("one walk forwards for each input:")
for moved in inputs:
    x = one_path(*[Dual(v, 1.0 * (name == moved)) for name, v in inputs.items()])
    print(f"  slope in {moved:<6}{x.slope:9.4f}     value {x.value:.4f}")`,
};

const tape: Cell = {
  id: "15.10/tape",
  title: "One walk back",
  prints: ["S 1.0833", "sigma 32.4986", "r 95.1229"],
  code: String.raw`class Var:
    """A value that remembers what it was made from, and with which slopes."""
    tape = []
    __array_ufunc__ = None            # lets a NumPy array stand on the left

    def __init__(self, value, made_from=()):
        self.value, self.made_from, self.bar = value, made_from, 0.0
        self.many = isinstance(value, np.ndarray)       # one value per path?
        Var.tape.append(self)

    def __add__(self, other):
        if isinstance(other, Var):
            return Var(self.value + other.value, ((self, 1.0), (other, 1.0)))
        return Var(self.value + other, ((self, 1.0),))

    def __mul__(self, other):
        if isinstance(other, Var):
            return Var(self.value * other.value,
                       ((self, other.value), (other, self.value)))
        return Var(self.value * other, ((self, other),))

    __radd__, __rmul__ = __add__, __mul__

    def exp(self):
        e = np.exp(self.value)
        return Var(e, ((self, e),))

    def above_zero(self):
        return Var(np.maximum(self.value, 0), ((self, self.value > 0),))

    def mean(self):
        share = np.full(self.value.shape, 1 / self.value.size)
        return Var(self.value.mean(), ((self, share),))

def start(*values):
    """Empty the tape and put the inputs on it."""
    Var.tape.clear()
    return [Var(v) for v in values]

def sweep(result):
    """From the result back to the inputs. Each arrow is used once."""
    result.bar = 1.0
    for step in reversed(Var.tape):
        for source, slope in step.made_from:
            part = step.bar * slope
            if step.many and not source.many:
                part = part.sum()             # one input moves all the paths
            source.bar = source.bar + part

S, sigma, r = start(100.0, 0.20, 0.05)
x = one_path(S, sigma, r)             # the same function as before
sweep(x)
print("line      value   slope of the result in this line")
for k, step in enumerate(Var.tape):
    print(f"{k:>4}{step.value:11.4f}{step.bar:14.4f}")
print(f"S {S.bar:.4f}   sigma {sigma.bar:.4f}   r {r.bar:.4f}")`,
};

const asian: Cell = {
  id: "15.10/asian",
  title: "Fourteen slopes from one walk back",
  prints: ["price", "delta", "vega of month 1 ", "sum of the twelve"],
  code: String.raw`def average_call(S, r, vols, z, K=100):
    """Call on the average of twelve month ends. One volatility per month."""
    dt, log, total = 1 / 12, 0.0, 0.0
    for m, vol in enumerate(vols):
        log = log + (r + vol * vol * -0.5) * dt + vol * (np.sqrt(dt) * z[:, m])
        total = total + S * log.exp()
    return ((total * dt + -K).above_zero() * (r * -1).exp()).mean()

rng = np.random.default_rng(seed=15)
z = rng.standard_normal((100_000, 12))
S, r, *vols = start(100.0, 0.05, *[0.20] * 12)
price = average_call(S, r, vols, z)
sweep(price)

print(f"price {price.value:.3f}, delta {S.bar:.3f}, rho {r.bar:.2f}")
for m in (0, 5, 11):
    print(f"vega of month {m + 1:<3}{vols[m].bar:7.3f}")
print(f"sum of the twelve {sum(v.bar for v in vols):.2f}")

steps = len(Var.tape) - 14
arrows = sum(len(step.made_from) for step in Var.tape)
memory = sum(np.size(step.value) for step in Var.tape) * 8 / 1e6
print(f"\n{steps} steps forwards, {arrows} arrows to walk back")
print(f"the tape holds {memory:.0f} MB")`,
};

const order: Cell = {
  id: "15.10/order",
  title: "Which end first?",
  prints: ["120,000", "11,010,000", "largest difference"],
  code: String.raw`import numpy as np

def multiply(tables, from_result=True):
    """Multiply a chain of tables. Also count the products of two numbers."""
    tables, count = list(tables), 0
    while len(tables) > 1:
        k = 0 if from_result else len(tables) - 2
        a, b = tables[k], tables[k + 1]
        count += a.shape[0] * a.shape[1] * b.shape[1]
        tables[k:k + 2] = [a @ b]
    return tables[0], count

rng = np.random.default_rng(seed=16)
row = rng.standard_normal((1, 100))
chain = [row] + [rng.standard_normal((100, 100)) / 10 for _ in range(12)]
back, few = multiply(chain, from_result=True)
forth, many = multiply(chain, from_result=False)
print(f"from the result:  {few:>12,} multiplications")
print(f"from the inputs:  {many:>12,} multiplications")
print(f"largest difference: {np.abs(back - forth).max():.0e}")`,
};

const check: Cell = {
  id: "15.10/check",
  title: "Exact, compared with what?",
  prints: ["sweep back", "largest difference", "bet"],
  code: String.raw`def payoff(sigma):
    return one_path(Dual(100.0), Dual(sigma), Dual(0.05)).value

# By hand, as in lesson 15.4: exp(-r) * S_T * (z - sigma)
right = np.exp(-0.05) * 100 * np.exp(0.05 - 0.02 + 0.2 * 0.5) * (0.5 - 0.2)
print("slope in sigma on one path, size of the error")
for h in (1e-1, 1e-2, 1e-3, 1e-5, 1e-7, 1e-9, 1e-11):
    error = (payoff(0.2 + h) - payoff(0.2 - h)) / (2 * h) - right
    print(f"  bump {h:<8.0e}{abs(error):10.0e}")
S, sigma, r = start(100.0, 0.20, 0.05)
sweep(one_path(S, sigma, r))
print(f"  sweep back   {abs(sigma.bar - right):10.0e}")

# All fourteen slopes of the average call against bumps with the same paths
rng = np.random.default_rng(seed=151)
z = rng.standard_normal((20_000, 12))
base = np.array([100.0, 0.05] + [0.20] * 12)
def value(x):
    S, r, *vols = start(*x)
    return average_call(S, r, vols, z)
S, r, *vols = start(*base)
sweep(average_call(S, r, vols, z))
swept = np.array([v.bar for v in (S, r, *vols)])
h = 1e-4 * base
bumped = [(value(base + h * e).value - value(base - h * e).value) / (2 * h @ e)
          for e in np.eye(14)]
print(f"largest difference of 14 slopes: {np.abs(swept - bumped).max():.0e}")

# The bet: 10 if the share ends above 100. The step has the slope 0 everywhere
S, r = start(100.0, 0.05)
z = np.random.default_rng(seed=152).standard_normal(100_000)
p = S * (r + -0.02 + 0.2 * z).exp()
hit = Var(1.0 * (p.value > 100), ((p, 0.0),))
sweep((hit * 10 * (r * -1).exp()).mean())
print(f"delta of the bet: {S.bar:.4f}, true value 0.1876")`,
};

const sensitivity: Cell = {
  id: "15.10/sensitivity",
  title: "A ramp in the place of the jump",
  prints: ["half width", "0.1876"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=153)
z = rng.standard_normal(100_000)
widths = np.array([0.1, 0.3, 1, 3, 10, 20, 30])
middle, half = [], []
print("delta of the bet, true value 0.1876")
print("half width of the ramp    delta")
for w in widths:
    # Forwards, because a dual number keeps the slope of every single path
    p = Dual(100.0, 1.0) * np.exp(0.05 - 0.02 + 0.2 * z)
    ramp = (p + -(100 - w)).above_zero() + (p + -(100 + w)).above_zero() * -1
    x = (ramp * (10 / (2 * w)) * np.exp(-0.05)).slope
    middle.append(x.mean())
    half.append(1.96 * x.std(ddof=1) / np.sqrt(len(x)))
    print(f"{w:>18.1f}   {middle[-1]:10.4f} ± {half[-1]:.4f}")

fig, ax = plt.subplots(figsize=(8, 4))
ax.errorbar(widths, middle, yerr=half, fmt="o-", color="C0", capsize=4,
            label="ramp, with 95% range")
ax.axhline(0.1876, color="C2", ls="--", label="the bet itself")
ax.set_xscale("log")
ax.set_xlabel("Half width of the ramp (log scale)")
ax.set_ylabel("Delta")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "15.10/fit",
  title: "A fit that asks for its slopes",
  prints: ["SYNTHETIC", "with slopes", "without", "alpha"],
  code: String.raw`import math
import os
import pandas as pd
from scipy.optimize import minimize

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    series = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = 100 * np.diff(np.log(series))[-750:]
    print(f"Your file: {len(r):,} daily log returns, in percent")
else:
    # SYNTHETIC returns, not a real market: omega 0.05, alpha 0.10, beta 0.85
    maker, v, r = np.random.default_rng(seed=70), 1.0, []
    for shock in maker.standard_t(6, 750) / np.sqrt(6 / 4):
        r.append(np.sqrt(v) * shock)
        v = 0.05 + 0.10 * r[-1]**2 + 0.85 * v
    r = np.array(r)
    print("SYNTHETIC daily returns in percent, 750 days")

def day(v, square):
    """What one day adds to the loss: log(v) + square / v. A new step."""
    if not isinstance(v, Var):
        return math.log(v) + square / v              # plain numbers, no tape
    ratio = square / v.value
    return Var(math.log(v.value) + ratio, ((v, (1 - ratio) / v.value),))

squares, first = (r**2).tolist(), float(r.var())
def loss(x, slopes=True):
    """Minus twice the log-likelihood of lesson 3.11 per day, and its slopes."""
    omega, alpha, beta = map(float, x)
    if slopes:
        omega, alpha, beta = start(omega, alpha, beta)
    v, total = omega * 0.0 + first, 0.0
    for square in squares:
        total = total + day(v, square)
        v = omega + alpha * square + beta * v
    n = len(squares)
    if not slopes:
        return total / n
    sweep(total)
    return total.value / n, np.array([omega.bar, alpha.bar, beta.bar]) / n

guess, limits = [0.1 * first, 0.05, 0.85], [(1e-4, 5), (0, 0.5), (0, 0.98)]
found = minimize(loss, guess, jac=True, bounds=limits, method="L-BFGS-B")
print(f"with slopes:    {found.nfev:3} runs of the program, loss {found.fun:.5f}")
bumps = minimize(loss, guess, args=(False,), bounds=limits, method="L-BFGS-B")
print(f"without slopes: {bumps.nfev:3} runs of the program, loss {bumps.fun:.5f}")

# Uncertainty: the bend of the loss, from slopes at neighbouring points
h = 1e-4 * np.eye(3)
bend = np.array([(loss(found.x + e)[1] - loss(found.x - e)[1]) / 2e-4 for e in h])
errors = np.sqrt(np.diag(np.linalg.inv(len(r) / 2 * bend)))
for name, x, e in zip(("omega", "alpha", "beta"), found.x, errors):
    print(f"  {name:<6}{x:7.3f} ± {1.96 * e:.3f}")

# What is left: shocks in units of the spread that the fit expected that day
v, shocks = first, []
for move in r:
    shocks.append(move / np.sqrt(v))
    v = found.x[0] + found.x[1] * move**2 + found.x[2] * v
fourth = np.mean(np.power(shocks, 4))
print(f"average fourth power of the shocks {fourth:.1f}, for a bell 3")`,
};

const exercise: Cell = {
  id: "15.10/exercise",
  title: "Your turn: slopes_back",
  code: String.raw`import numpy as np

def slopes_back(steps):
    """steps[i] lists the sources of line i as pairs (number of the source line,
    slope on the arrow). An input has the empty list. A source always has a
    smaller number than its step. The last line is the result.
    Give back the slope of the result in every line."""
    raise NotImplementedError


# The sheet of the school trip: km, cost per km, hours, wage, pupils, entry,
# then fuel, driver, coach, share, price
trip = [[], [], [], [], [], [],
        [(0, 0.90), (1, 200)], [(2, 30), (3, 8)], [(6, 1), (7, 1)],
        [(8, 1 / 30), (4, -420 / 900)], [(9, 1), (5, 1)]]
print(np.round(slopes_back(trip), 3))`,
  check: String.raw`import numpy as np
trip = [[], [], [], [], [], [], [(0, 0.90), (1, 200)], [(2, 30), (3, 8)], [(6, 1), (7, 1)], [(8, 1 / 30), (4, -420 / 900)], [(9, 1), (5, 1)]]
right = [0.03, 200 / 30, 1, 8 / 30, -420 / 900, 1, 1 / 30, 1 / 30, 1 / 30, 1, 1]
out = slopes_back(trip)
expect(out is not None and np.size(out) == 11, "Give back one slope for each of the eleven lines.")
out = [float(v) for v in out]
expect(close(out[10], 1, 1e-9), "Start with the result itself. Its slope in itself is 1.")
expect(not np.allclose(out[:10], 0), "Only the last line has a slope. Walk from the last step to the first and hand the slopes on.")
expect(np.allclose(out, right), f"For the trip the first line should have the slope 0.03 and the second 6.667. Yours are {out[0]:.3f} and {out[1]:.3f}. Is each step finished before you hand its slope on?")
twice = [[], [(0, 3.0)], [(0, 2.0)], [(1, 1.0), (2, 5.0)]]
out = [float(v) for v in slopes_back(twice)]
expect(not close(out[0], 3, 1e-9) and not close(out[0], 10, 1e-9), "Line 0 is used by two steps. Add the two parts. Do not overwrite the first one.")
expect(np.allclose(out, [13, 1, 5, 1]), "A line that is used twice gets the sum of both parts: 1 * 3 + 5 * 2 = 13.")
square = [[], [(0, 7.0), (0, 7.0)]]
expect(close(float(slopes_back(square)[0]), 14, 1e-9), "x * x with x = 7 has the source x twice. The slope is 14.")
expect(trip[6] == [(0, 0.90), (1, 200)] and len(trip) == 11, "The function changes the list that it was given. Leave it as it is.")`,
  solution: String.raw`import numpy as np

def slopes_back(steps):
    """steps[i] lists the sources of line i as pairs (number of the source line,
    slope on the arrow). An input has the empty list. A source always has a
    smaller number than its step. The last line is the result.
    Give back the slope of the result in every line."""
    bar = np.zeros(len(steps))
    bar[-1] = 1.0
    for i in range(len(steps) - 1, -1, -1):
        for source, slope in steps[i]:
            bar[source] += bar[i] * slope
    return bar


# The sheet of the school trip: km, cost per km, hours, wage, pupils, entry,
# then fuel, driver, coach, share, price
trip = [[], [], [], [], [], [],
        [(0, 0.90), (1, 200)], [(2, 30), (3, 8)], [(6, 1), (7, 1)],
        [(8, 1 / 30), (4, -420 / 900)], [(9, 1), (5, 1)]]
print(np.round(slopes_back(trip), 3))`,
};

export const cells = { dual, tape, asian, order, check, sensitivity, fit, exercise };
