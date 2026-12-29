import type { Cell } from "@/lib/python/types";

const units: Cell = {
  id: "11.7/units",
  title: "One right, counted in money and in shares",
  prints: ["Money as the unit", "Share B as the unit", "A above B"],
  code: String.raw`import numpy as np

A0, B0, T = 100.0, 100.0, 1.0
r, vol_a, vol_b, rho = 0.05, 0.20, 0.30, 0.5

def two_shares(growth_a, growth_b, n, seed):
    """Prices of A and B at T, for given growth rates per year."""
    rng = np.random.default_rng(seed=seed)
    Z1 = rng.normal(0, 1, n)
    Z2 = rho * Z1 + np.sqrt(1 - rho**2) * rng.normal(0, 1, n)
    A = A0 * np.exp((growth_a - vol_a**2 / 2) * T + vol_a * np.sqrt(T) * Z1)
    B = B0 * np.exp((growth_b - vol_b**2 / 2) * T + vol_b * np.sqrt(T) * Z2)
    return A, B

def report(name, value, chance):
    se = value.std() / np.sqrt(len(value))
    print(f"{name:<21}{value.mean():7.3f} +/- {2 * se:.3f}"
          f"   A above B: {chance:.1%}")

n = 400_000
# Money as the unit: both shares grow at the bank rate, and we discount
A, B = two_shares(r, r, n, seed=1)
in_money = np.exp(-r * T) * np.maximum(A - B, 0)
report("Money as the unit", in_money, np.mean(A > B))

# Share B as the unit: other growth rates, count in shares, no discount
A, B = two_shares(r + rho * vol_a * vol_b, r + vol_b**2, n, seed=2)
in_shares = np.maximum(A / B - 1, 0)
report("Share B as the unit", B0 * in_shares, np.mean(A > B))`,
};

const check: Cell = {
  id: "11.7/check",
  title: "Four tests",
  prints: ["Average weight", "error in SE", "minus", "ordinary call"],
  code: String.raw`import numpy as np

def se(x):
    return x.std() / np.sqrt(len(x))

# 1. Futures with the weights of money, and the weights that belong to B
A, B = two_shares(r, r, n, seed=3)
weight = (B / B0) / np.exp(r * T)
print(f"Average weight: {weight.mean():.4f} +/- {2 * se(weight):.4f}")

# 2. With these weights A in shares of B is a fair game, and the
#    price is the same, although no new futures were drawn
fair = weight * A / B * B0 / A0
print(f"A in shares of B, weighted: error in SE "
      f"{(fair.mean() - 1) / se(fair):+.1f}. Without weights: "
      f"{np.mean(A / B):.4f}")
again = B0 * weight * np.maximum(A / B - 1, 0)
print(f"Price with weighted futures: {again.mean():.3f} "
      f"+/- {2 * se(again):.3f}")

# 3. Get A for B, minus get B for A: that is A minus B, for certain
A, B = two_shares(r + rho * vol_a * vol_b, r + vol_b**2, n, seed=4)
gap = B0 * (np.maximum(A / B - 1, 0) - np.maximum(1 - A / B, 0))
print(f"Right to A minus right to B: {gap.mean():+.3f} "
      f"+/- {2 * se(gap):.3f}, exact {A0 - B0:+.3f}")

# 4. Let "B" be a bond that pays 100 in a year. It has no volatility, and
#    the right to give it for A is an ordinary call with strike 100.
bond = 100 * np.exp(-r * T)
rng = np.random.default_rng(seed=5)
ratio = A0 / bond * np.exp(-vol_a**2 / 2 + vol_a * rng.normal(0, 1, n))
call = bond * np.maximum(ratio - 1, 0)
print(f"With a bond as B, the ordinary call: {call.mean():.3f} "
      f"+/- {2 * se(call):.3f}, known 10.451")`,
};

const sensitivity: Cell = {
  id: "11.7/sensitivity",
  title: "What moves the price of a swap right?",
  prints: ["interest", "correlation", "both 1.5 times"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

z = np.linspace(-8, 8, 4001)
mass = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

def swap_right(A0=100, B0=100, T=1.0, r=0.05, vol_a=0.2, vol_b=0.3, rho=0.5):
    """Average over a grid of outcomes, with share B as the unit.
    The interest rate r is an input, and it is never used."""
    s = np.sqrt((vol_a**2 + vol_b**2 - 2 * rho * vol_a * vol_b) * T)
    ratio = A0 / B0 * np.exp(-s**2 / 2 + s * z)
    return B0 * np.sum(np.maximum(ratio - 1, 0) * mass)

print(f"base case: {swap_right():.2f}")
for name, key, low, high in (("interest", "r", 0.0, 0.10),
                             ("correlation", "rho", 0.3, 0.7),
                             ("volatility of A", "vol_a", 0.15, 0.25),
                             ("volatility of B", "vol_b", 0.25, 0.35),
                             ("years", "T", 0.5, 2.0)):
    print(f"{name:<16}{low:>5} to {high:<5} price "
          f"{swap_right(**{key: low}):6.2f} to {swap_right(**{key: high}):.2f}")
print(f"both 1.5 times as volatile: {swap_right(vol_a=0.3, vol_b=0.45):.2f}")

rhos = 1 - np.linspace(0.01, np.sqrt(2), 80)**2   # more points near 1
for a, color in ((0.2, "C2"), (0.3, "C0")):
    plt.plot(rhos, [swap_right(rho=x, vol_a=a) for x in rhos], color=color,
             label=f"volatilities {a:.0%} and 30%")
plt.xlabel("Correlation of the two shares")
plt.ylabel("Right to swap, one year")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "11.7/fit",
  title: "Which volatility does the ratio have?",
  prints: ["SYNTHETIC", "Two years", "First year", "Second year"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC prices of two shares, 504 days. Volatilities 20% and 30% all
# the time. The correlation is 0.8 in the first year and 0.2 in the second.
rng = np.random.default_rng(seed=24)
days = 252
link = np.repeat([0.8, 0.2], days)
z1, z2 = rng.normal(0, 1, (2, 2 * days))
move_a = 0.20 / np.sqrt(days) * z1
move_b = 0.30 / np.sqrt(days) * (link * z1 + np.sqrt(1 - link**2) * z2)

def study(name, a, b):
    """Volatility of the ratio, straight from the moves of log(A/B)."""
    s = np.std(a - b, ddof=1) * np.sqrt(days)
    error = 2 * s / np.sqrt(2 * len(a))
    low, mid, high = (swap_right(vol_a=x, vol_b=0) for x in
                      (s - error, s, s + error))
    print(f"{name:<13} correlation {np.corrcoef(a, b)[0, 1]:.2f}, ratio "
          f"{s:.1%} +/- {error:.1%}, price {mid:.2f} ({low:.2f} to {high:.2f})")
    return s

print("SYNTHETIC record of two shares")
study("Two years", move_a, move_b)
study("First year", move_a[:days], move_b[:days])
study("Second year", move_a[days:], move_b[days:])

window = 63
roll = [np.std((move_a - move_b)[i - window:i], ddof=1) * np.sqrt(days)
        for i in range(window, 2 * days + 1)]
plt.plot(np.arange(window, 2 * days + 1), 100 * np.array(roll), color="C1",
         label="last 63 days")
truth = np.sqrt(0.04 + 0.09 - 2 * link * 0.06)
plt.plot(np.arange(2 * days), 100 * truth, color="C2", label="truth")
plt.xlabel("Day")
plt.ylabel("Volatility of the ratio, percent")
plt.legend()
plt.show()`,
};

const anyClaim: Cell = {
  id: "11.7/any-claim",
  title: "Your turn: price any claim in shares of B",
  code: String.raw`import numpy as np

def price_in_b(payment, r, vol_a, vol_b, rho, T, Z1, Z2,
               A0=100.0, B0=100.0):
    """Price today of a claim that pays payment(A, B) in money at T, with
    share B as the unit. Z1 and Z2 are independent standard normal numbers,
    one of each per future. A moves with Z1, and B with
    rho * Z1 + sqrt(1 - rho^2) * Z2. Neither share pays dividends."""
    raise NotImplementedError


rng = np.random.default_rng(seed=8)
Z1, Z2 = rng.normal(0, 1, (2, 400_000))
market = dict(r=0.05, vol_a=0.2, vol_b=0.3, rho=0.5, T=1.0, Z1=Z1, Z2=Z2)
for name, payment in (("right to swap", lambda A, B: np.maximum(A - B, 0)),
                      ("the better one", lambda A, B: np.maximum(A, B)),
                      ("100 in money", lambda A, B: 100 + 0 * A)):
    print(f"{name:<15}{price_in_b(payment, **market):8.2f}")`,
  check: String.raw`import numpy as np
rng = np.random.default_rng(seed=901)
n = 200_000
z1, z2 = rng.normal(0, 1, (2, n // 2))
z1, z2 = np.r_[z1, -z1], np.r_[z2, -z2]
m = dict(r=0.04, vol_a=0.25, vol_b=0.35, rho=0.6, T=2.0, Z1=z1, Z2=z2)
b = price_in_b(lambda A, B: B, **m)
expect(b is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(b) == 0, "Give back one number, the average over all futures.")
expect(abs(float(b) - 100 * np.exp(-0.08)) > 1e-6, "You discounted with the interest rate as well. In shares of B nothing is discounted: dividing by B at T has done it.")
expect(abs(float(b) - 100) < 1e-6, f"A claim that pays one share of B is worth exactly B0 = 100 in this unit, whatever the random numbers are. Yours gives {float(b):.3f}. Divide each payment by B at T, take the average, and multiply by B0.")
one = float(price_in_b(lambda A, B: 100 + 0 * A, **m))
expect(abs(one - 100 * np.exp(-0.08 + 0.35**2 * 2)) > 1.5, "B grows at r + vol_b^2 when B is the unit. You used r.")
expect(abs(one - 100 * np.exp(-0.08)) < 0.6, f"100 in money after two years at 4% is worth 92.31. Yours is {one:.2f}. How fast does B grow when B is the unit?")
a = float(price_in_b(lambda A, B: A, **m))
expect(abs(a - 100 * np.exp(-0.6 * 0.25 * 0.35 * 2)) > 1.0, "A claim that pays one share of A must be worth 100. You let A grow at r. With B as the unit it grows at r + rho * vol_a * vol_b.")
expect(abs(a - 100) < 1.0, f"A claim that pays one share of A must be worth 100. Yours is {a:.2f}. Look at the growth rate of A, and at how Z1 enters both shares.")
s = float(price_in_b(lambda A, B: np.maximum(A - B, 0), **m))
expect(abs(s - 15.85) < 0.5, f"With volatilities 25% and 35%, correlation 0.6 and two years, the right to swap is worth 15.85. Yours is {s:.2f}.")
k = float(price_in_b(lambda A, B: B, **{**m, "B0": 50.0}))
expect(abs(k - 50) < 1e-6, "With B0 = 50 one share of B is worth 50. Is the 100 written into your function?")`,
  solution: String.raw`import numpy as np

def price_in_b(payment, r, vol_a, vol_b, rho, T, Z1, Z2,
               A0=100.0, B0=100.0):
    """Price today of a claim that pays payment(A, B) in money at T, with
    share B as the unit. Z1 and Z2 are independent standard normal numbers,
    one of each per future. A moves with Z1, and B with
    rho * Z1 + sqrt(1 - rho^2) * Z2. Neither share pays dividends."""
    Zb = rho * Z1 + np.sqrt(1 - rho**2) * Z2
    growth_a = r + rho * vol_a * vol_b          # with the weights of B
    growth_b = r + vol_b**2
    A = A0 * np.exp((growth_a - vol_a**2 / 2) * T + vol_a * np.sqrt(T) * Z1)
    B = B0 * np.exp((growth_b - vol_b**2 / 2) * T + vol_b * np.sqrt(T) * Zb)
    return B0 * np.mean(payment(A, B) / B)      # shares of B, then money


rng = np.random.default_rng(seed=8)
Z1, Z2 = rng.normal(0, 1, (2, 400_000))
market = dict(r=0.05, vol_a=0.2, vol_b=0.3, rho=0.5, T=1.0, Z1=Z1, Z2=Z2)
for name, payment in (("right to swap", lambda A, B: np.maximum(A - B, 0)),
                      ("the better one", lambda A, B: np.maximum(A, B)),
                      ("100 in money", lambda A, B: 100 + 0 * A)):
    print(f"{name:<15}{price_in_b(payment, **market):8.2f}")`,
};

export const cells = { units, check, sensitivity, fit, anyClaim };
