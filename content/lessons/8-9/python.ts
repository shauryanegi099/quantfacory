import type { Cell } from "@/lib/python/types";

const decide: Cell = {
  id: "8.9/decide",
  title: "Try every speed, from the end backward",
  prints: ["Expected bill", "hours left", "position 6"],
  code: String.raw`import numpy as np

def best_rule(effort, final, speeds, hours=5.0, sigma=1.0, steps=50):
    """Best speed for every position and every step, found from the end.
    effort(u) is the cost per hour of speed u, final(x) the cost at the end."""
    x = np.arange(-16, 16.01, 0.02)
    h, jump = hours / steps, sigma * np.sqrt(hours / steps)
    value, rule = final(x), []
    for _ in range(steps):
        best, action = np.full(len(x), np.inf), np.zeros(len(x))
        for u in speeds:
            up = np.interp(x + u * h + jump, x, value)
            down = np.interp(x + u * h - jump, x, value)
            bill = effort(u) * h + (up + down) / 2      # now + later
            better = bill < best
            best[better], action[better] = bill[better], u
        value = best
        rule.append(action)
    return x, value, rule[::-1]                # first entry: start of day

# A desk holds 6 lots five hours before the close. Clients move the position
# by about 1 lot per root hour. Trading at speed u costs u^2 per hour,
# and x lots left at the close cost x^2.
speeds = np.linspace(-4, 4, 81)
x, value, rule = best_rule(lambda u: u**2, lambda x: x**2, speeds)
print(f"Expected bill from 6 lots: {np.interp(6, x, value):.2f}")
print("lots to trade per hour:")
print("hours left   position 6   position 3   position -2")
for step in (0, 20, 40):
    row = [np.interp(p, x, rule[step]) for p in (6, 3, -2)]
    print(f"{5 - step / 10:>10.0f}" + "".join(f"{u:>13.1f}" for u in row))`,
};

const check: Cell = {
  id: "8.9/check",
  title: "Three tests of the rule",
  prints: ["formula", "The rule, played", "half as fast", "fixed plan"],
  code: String.raw`import numpy as np

# 1. The formula of the text, for finer and finer steps
exact = 6**2 / (1 + 5) + np.log(1 + 5)
print(f"Expected bill by the formula: {exact:.3f}")
for steps in (25, 50, 100):
    grid, v, _ = best_rule(lambda u: u**2, lambda x: x**2, speeds, steps=steps)
    print(f"   from the end backward, {steps:>3} steps: "
          f"{np.interp(6, grid, v):.3f}")

# 2. Play the rule, and other rules, on the same 40,000 days
def play(speed, effort=lambda u: u**2, n=40_000, steps=50, seed=5):
    """Bill of each day for a rule speed(position, hours left)."""
    rng = np.random.default_rng(seed=seed)
    h = 5 / steps
    position, bill = np.full(n, 6.0), np.zeros(n)
    for i in range(steps):
        u = speed(position, 5 - i * h)
        bill += effort(u) * h
        position = position + u * h + np.sqrt(h) * rng.normal(0, 1, n)
    return bill + position**2

rules = {
    "best rule": lambda p, left: -p / (1 + left),
    "twice as fast": lambda p, left: -2 * p / (1 + left),
    "half as fast": lambda p, left: -0.5 * p / (1 + left),
    "best fixed plan": lambda p, left: -1.0 + 0 * p,
    "always to zero": lambda p, left: -p / left,
}
print("The rule, played      average bill")
for name, speed in rules.items():
    bill = play(speed)
    print(f"{name:<20}{bill.mean():>9.2f} +/- "
          f"{2 * bill.std() / np.sqrt(len(bill)):.2f}")`,
};

const sensitivity: Cell = {
  id: "8.9/sensitivity",
  title: "What moves the bill, and what moves the rule?",
  prints: ["price of trading", "size of the luck", "30% too fast"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def bill(k=1.0, sigma=1.0, hours=5.0, factor=1.0, steps=2000):
    """Expected bill of the rule factor * x / (k + hours left), from 6 lots.
    Position: mean m, variance s2. The average of x^2 is m^2 + s2."""
    h, m, s2, total = hours / steps, 6.0, 0.0, 0.0
    for i in range(steps):
        a = factor / (k + hours - i * h)
        total += k * a**2 * (m**2 + s2) * h
        m, s2 = m * (1 - a * h), s2 * (1 - a * h)**2 + sigma**2 * h
    return total + m**2 + s2

print(f"{'input':<18}{'from':>6}{'to':>6}   first speed      bill")
for name, key, low, high in (("price of trading", "k", 0.5, 2.0),
                             ("size of the luck", "sigma", 0.5, 2.0),
                             ("hours to the close", "hours", 2.5, 10.0)):
    first = [6 / (inputs["k"] + inputs["hours"]) for inputs in
             ({"k": 1.0, "hours": 5.0} | {key: z} for z in (low, high))]
    b = [bill(**{key: z}) for z in (low, high)]
    print(f"{name:<18}{low:>6}{high:>6}   {first[0]:.2f} to {first[1]:.2f}"
          f"   {b[0]:.1f} to {b[1]:.1f}")

factors = np.linspace(0.3, 2.5, 45)
bills = np.array([bill(factor=f, steps=500) for f in factors])
best = bills.min()
for f, words in ((0.7, "30% too slow"), (1.3, "30% too fast")):
    print(f"{words}: the bill is {bill(factor=f) / bill() - 1:.1%} higher")
plt.plot(factors, bills, color="C0")
plt.axhline(best, color="C2", label="best rule")
plt.xlabel("Speed, as a multiple of the best speed")
plt.ylabel("Expected bill")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "8.9/fit",
  title: "What does trading really cost?",
  prints: ["SYNTHETIC", "Square law", "Any power", "true bill"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy.optimize import curve_fit

# SYNTHETIC record: 300 hours of trading at different speeds. In this
# world the true cost per hour is |u|^1.5, and each hour adds other gains
# and losses with standard deviation 0.8.
rng = np.random.default_rng(seed=12)
speed = rng.uniform(0.1, 3.0, 300)
paid = speed**1.5 + rng.normal(0, 0.8, 300)

square = lambda u, k: k * np.abs(u)**2
power = lambda u, k, p: k * np.abs(u)**p
(k2,), cov2 = curve_fit(square, speed, paid)
(k, p), cov = curve_fit(power, speed, paid, p0=(1, 2))
print("SYNTHETIC record of 300 hours")
print(f"Square law: cost = {k2:.2f} u^2, +/- {2 * np.sqrt(cov2[0, 0]):.2f}")
print(f"Any power:  cost = {k:.2f} u^p, p = {p:.2f} "
      f"+/- {2 * np.sqrt(cov[1, 1]):.2f}")
slow = speed < 1
print(f"Slow hours: paid {paid[slow].mean():.2f} on average, "
      f"square law says {square(speed[slow], k2).mean():.2f}")

# The best rule for each belief, then played in the true world
final = lambda x: x**2
beliefs = {"square law": lambda u: square(u, k2),
           "fitted power": lambda u: power(u, k, p),
           "true cost": lambda u: abs(u)**1.5}
print("Belief          speed at 6 and 2 lots    expected bill    true bill")
for name, belief in beliefs.items():
    grid, v, r = best_rule(belief, final, np.linspace(-6, 6, 121))
    def follow(position, left, r=r, grid=grid):
        return np.interp(position, grid, r[int(round((5 - left) * 10))])
    bill = play(follow, effort=lambda u: np.abs(u)**1.5)
    print(f"{name:<14}{np.interp(6, grid, r[0]):>10.1f}"
          f"{np.interp(2, grid, r[0]):>8.1f}{np.interp(6, grid, v):>18.2f}"
          f"{bill.mean():>12.2f} +/- "
          f"{2 * bill.std() / np.sqrt(len(bill)):.2f}")

u = np.linspace(0, 3, 100)
plt.plot(speed, paid, ".", color="C1", alpha=0.4, label="hours")
plt.plot(u, square(u, k2), color="C0", label="square law")
plt.plot(u, power(u, k, p), color="C2", label="any power")
plt.xlabel("Speed, lots per hour")
plt.ylabel("Cost of the hour")
plt.legend()
plt.show()`,
};

const patience: Cell = {
  id: "8.9/patience",
  title: "Your turn: a right without a last day",
  code: String.raw`import numpy as np

def patient_value(payoff, q, D):
    """Value of a right that can be used at any step, with no last step.
    The share sits at one of len(payoff) places. In each step it moves one
    place up with weight q or one place down with weight 1 - q, and D is
    the discount factor of one step. At the two end places the right is
    used at once. Start with the payoff and repeat "the better of now and
    later" until nothing changes by more than 1e-10."""
    raise NotImplementedError


# A put with strike 100, interest 5%, volatility 20%
r, sigma, dt = 0.05, 0.20, 0.02
u = np.exp(sigma * np.sqrt(dt))
S = 100 * u ** np.arange(-120, 241)
q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
payoff = np.maximum(100 - S, 0)
V = patient_value(payoff, q, np.exp(-r * dt))
used = (V <= payoff) & (payoff > 0)
print(f"Value at 100: {V[120]:.2f}.  Act at {S[used].max():.1f} or below.")`,
  check: String.raw`import numpy as np
g = np.array([0.0, 6.0, 0.0, 0.0, 4.0])
kept = g.copy()
v = patient_value(g, 0.5, 0.9)
expect(v is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.shape(v) == (5,), "Give back one value for each place, so an array as long as the payoff.")
v = np.asarray(v, float)
expect(np.allclose(g, kept), "The function changed the payoff that it was given. Work on a copy: payoff.copy().")
expect(np.all(v >= g - 1e-9), "Somewhere the value is below the payoff. The owner can always act now, so take the larger of the two numbers.")
expect(abs(v[0]) < 1e-9 and abs(v[4] - 4) < 1e-9, "At the two end places the value must stay the payoff.")
# places 2 and 3: a = 0.45 (6 + b), b = 0.45 (a + 4)
b = 0.45 * (0.45 * 6 + 4) / (1 - 0.45**2)
a = 0.45 * (6 + b)
expect(not np.allclose(v[2:4], [2.7, 1.8]), "You did only one round. Repeat until nothing changes any more.")
expect(not np.allclose(v[1], 0.45 * (0 + a)), "At the second place acting now pays 6 and waiting less. Keep the larger one.")
expect(np.allclose(v, [0, 6, a, b, 4], atol=1e-7), f"With payoff [0, 6, 0, 0, 4], q = 0.5 and D = 0.9 the values are 0, 6, {a:.3f}, {b:.3f}, 4. Yours: {np.round(v, 3)}.")
w = np.asarray(patient_value(g, 0.8, 0.9), float)
c3 = (0.9 * 0.8 * 4 + 0.18 * 0.18 * 6) / (1 - 0.72 * 0.18)
c2 = 0.72 * c3 + 0.18 * 6
expect(np.allclose(w[2:4], [c2, c3], atol=1e-7), "With q = 0.8 the result is wrong. The weight q belongs to the place above, which is the next entry of the array.")
def put(r, sigma, dt=0.02):
    u = np.exp(sigma * np.sqrt(dt))
    S = 100 * u ** np.arange(-120, 241)
    pay = np.maximum(100 - S, 0)
    V = np.asarray(patient_value(pay, (np.exp(r * dt) - 1 / u) / (u - 1 / u), np.exp(-r * dt)), float)
    return V[120], S[(V <= pay) & (pay > 0)].max()
x, level = put(0.05, 0.2)
expect(abs(x - 12.32) < 0.05, f"The put of the text is worth 12.32. Yours gives {x:.2f}. Did the loop run until nothing changed?")
expect(abs(level - 71.4) < 3, f"One should act near 71.4. In your solution it is {level:.1f}. Is the value exactly the payoff where one acts?")`,
  solution: String.raw`import numpy as np

def patient_value(payoff, q, D):
    """Value of a right that can be used at any step, with no last step.
    The share sits at one of len(payoff) places. In each step it moves one
    place up with weight q or one place down with weight 1 - q, and D is
    the discount factor of one step. At the two end places the right is
    used at once. Start with the payoff and repeat "the better of now and
    later" until nothing changes by more than 1e-10."""
    V = payoff.astype(float)                       # astype makes a copy
    while True:
        later = D * (q * V[2:] + (1 - q) * V[:-2])
        new = V.copy()
        new[1:-1] = np.maximum(payoff[1:-1], later)
        if np.max(np.abs(new - V)) < 1e-10:
            return new
        V = new


# A put with strike 100, interest 5%, volatility 20%
r, sigma, dt = 0.05, 0.20, 0.02
u = np.exp(sigma * np.sqrt(dt))
S = 100 * u ** np.arange(-120, 241)
q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
payoff = np.maximum(100 - S, 0)
V = patient_value(payoff, q, np.exp(-r * dt))
used = (V <= payoff) & (payoff > 0)
print(f"Value at 100: {V[120]:.2f}.  Act at {S[used].max():.1f} or below.")`,
};

export const cells = { decide, check, sensitivity, fit, patience };
