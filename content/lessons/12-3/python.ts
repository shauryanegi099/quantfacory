import type { Cell } from "@/lib/python/types";

const bumps: Cell = {
  id: "12.3/bumps",
  title: "Vega and rho, by asking a different model",
  prints: ["call 100, 1 year       37.52     37.52     53.23     53.23", "put 100, 1 year        37.52     37.52    -41.89    -41.89", "call 100, 1 month      11.46     11.46      4.29      4.29"],
  code: String.raw`import numpy as np

r, sigma = 0.05, 0.20
z = np.linspace(-8, 8, 20_001)                  # outcomes of one normal draw
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

call = lambda K: lambda end: np.maximum(end - K, 0)
put = lambda K: lambda end: np.maximum(K - end, 0)

def value(payoff, S, T, r=r, sigma=sigma):
    """The average payoff under Q, brought back to today."""
    end = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.sum(payoff(end) * weight)

def slope(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)

def greeks(payoff, S, T, r=r, sigma=sigma):
    """Delta, gamma, vega, rho. The last two per 1.00."""
    h = 0.05 * S * sigma * np.sqrt(T)
    low, mid, high = (value(payoff, s, T, r, sigma) for s in (S - h, S, S + h))
    gamma = (high - 2 * mid + low) / h**2
    delta = slope(lambda s: value(payoff, s, T, r, sigma), S, h / 10)
    vega = slope(lambda x: value(payoff, S, T, r, x), sigma, 0.002)
    rho = slope(lambda x: value(payoff, S, T, x, sigma), r, 0.001)
    return delta, gamma, vega, rho

S = 100
print("                        vega   by gamma      rho   by copy")
for name, payoff, T in (("call 100, 1 year", call(100), 1),
                        ("put 100, 1 year", put(100), 1),
                        ("call 130, 1 year", call(130), 1),
                        ("call 100, 1 month", call(100), 1 / 12)):
    delta, gamma, vega, rho = greeks(payoff, S, T)
    by_gamma = sigma * T * S**2 * gamma
    by_copy = T * (S * delta - value(payoff, S, T))
    print(f"{name:<18}{vega:10.2f}{by_gamma:10.2f}{rho:10.2f}{by_copy:10.2f}")`,
};

const check: Cell = {
  id: "12.3/check",
  title: "Three checks from other directions",
  prints: ["butterfly: vega -8.31, by gamma -8.31", "All passed: True"],
  code: String.raw`S, T = 100, 1

# Check 1: not a call and not a put. The rule should not care.
fly = lambda end: np.maximum(10 - np.abs(end - 100), 0)
_, gamma, vega, _ = greeks(fly, S, T)
rule = sigma * T * S**2 * gamma
print(f"butterfly: vega {vega:.2f}, by gamma {rule:.2f}")

# Check 2: 400,000 simulated final prices. On each path, ask how the
# payoff moves if the volatility had been a little higher.
rng = np.random.default_rng(seed=123)
draws = rng.standard_normal(400_000)
end = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * draws)
end_slope = end * (np.sqrt(T) * draws - sigma * T)      # of the final price
samples = np.exp(-r * T) * np.where(end > 100, end_slope, 0)
mean, error = samples.mean(), samples.std() / np.sqrt(len(samples))
exact = greeks(call(100), S, T)[2]
print(f"simulated vega of the call: {mean:.2f} ± {error:.2f}, "
      f"by prices {exact:.2f}")

# Check 3: the rule needs a claim that is not used early
def tree_put(S, sigma, early, n=400):
    """Put with strike 100, one year, on a tree with n steps."""
    dt = 1 / n
    u = np.exp(sigma * np.sqrt(dt))
    p = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    V = np.maximum(100 - S * u**(2 * np.arange(n + 1.0) - n), 0)
    for i in range(n - 1, -1, -1):
        V = np.exp(-r * dt) * (p * V[1:] + (1 - p) * V[:-1])
        if early:
            V = np.maximum(V, 100 - S * u**(2 * np.arange(i + 1.0) - i))
    return V[0]

for early in (False, True):
    f = lambda s=100, vol=0.2: tree_put(s, vol, early)
    vega_tree = (f(vol=0.21) - f(vol=0.19)) / 0.02
    bend = (f(110) - 2 * f() + f(90)) / 10**2
    name = "American" if early else "European"
    print(f"{name} put on a tree: vega {vega_tree:.1f}, "
          f"by gamma {0.2 * 100**2 * bend:.1f}")
print("All passed:", bool(abs(vega - rule) < 0.01
                          and abs(mean - exact) < 4 * error))`,
};

const sensitivity: Cell = {
  id: "12.3/sensitivity",
  title: "Who has gamma, who has vega?",
  prints: ["1 month          68.7      114.6       42.9", "40%       8.29       6.66      18.02      17.96"],
  code: String.raw`import matplotlib.pyplot as plt

print("1,000 calls at the strike")
print("time left       gamma  vega/point  rho/point")
lives = {"1 week": 1 / 52, "1 month": 1 / 12, "3 months": 0.25,
         "1 year": 1, "5 years": 5}
for name, T in lives.items():
    _, gamma, vega, rho = greeks(call(100), 100, T)
    print(f"{name:<12}{1000 * gamma:9.1f} {10 * vega:10.1f} {10 * rho:10.1f}")

print("\nvalue of a one-year call if the volatility changes from 20%")
print("       strike 130   by vega   strike 100   by vega")
for vol in (0.10, 0.21, 0.30, 0.40):
    row = []
    for K in (130, 100):
        vega = greeks(call(K), 100, 1)[2]
        row += [value(call(K), 100, 1, sigma=vol),
                value(call(K), 100, 1) + vega * (vol - 0.2)]
    print(f"{vol:.0%}" + "".join(f"{x:11.2f}" for x in row))

T = np.linspace(0.1, 1, 30)**2                  # denser near expiry
near = np.array([greeks(call(100), 100, t) for t in T])
far = np.array([greeks(call(115), 100, t) for t in T])
fig, (left, right) = plt.subplots(1, 2, figsize=(8, 3.4))
for ax, i, scale, name in ((left, 1, 1, "Gamma"),
                           (right, 2, 0.01, "Vega for one point")):
    ax.plot(12 * T, near[:, i] * scale, color="C1", label="strike 100")
    ax.plot(12 * T, far[:, i] * scale, color="C0", label="strike 115")
    ax.set_xlabel("Months left")
    ax.set_ylabel(name)
    ax.set_ylim(0)
left.legend()
fig.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "12.3/fit",
  title: "How much does the constant move?",
  prints: ["SYNTHETIC", "itself: 4.6 points, 95% range 3.6 to 5.4"],
  code: String.raw`import os
import pandas as pd

BLOCK = 63                                      # trading days in a quarter
if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    if len(prices) < 8 * BLOCK + 1:
        raise ValueError("This needs at least 505 daily prices.")
    print(f"Your file: {len(prices)} prices, one per trading day.")
else:
    # SYNTHETIC share: a new volatility each quarter, 20% ± 4 points
    maker = np.random.default_rng(seed=31)
    vols = np.repeat(np.maximum(maker.normal(0.20, 0.04, 40), 0.05), BLOCK)
    moves = vols / np.sqrt(252) * maker.standard_normal(40 * BLOCK)
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: the volatility changes each quarter by chance,")
    print("  with a standard deviation of 4 points around 20%")

moves = np.diff(np.log(prices))
moves = moves[len(moves) % BLOCK:].reshape(-1, BLOCK)
measured = 100 * np.sqrt(252) * moves.std(axis=1, ddof=1)
n = len(measured)
print(f"{n} quarters, volatility from {measured.min():.1f}% "
      f"to {measured.max():.1f}%")

# a constant volatility would also look restless, from too few days
noise = np.mean(measured**2) / (2 * BLOCK)      # a variance, in points squared
total = measured.var(ddof=1)
print(f"spread of the measured values: {np.sqrt(total):.1f} points")
print(f"spread from short samples alone: {np.sqrt(noise):.1f} points")

real = np.sqrt(max(total - noise, 0))
pick = np.random.default_rng(seed=7).integers(0, n, (4000, n))
again = measured[pick].var(axis=1, ddof=1)      # draw the quarters again
again = np.sqrt(np.maximum(again - noise, 0))
low, high = np.quantile(again, [0.025, 0.975])
print(f"spread of the volatility itself: {real:.1f} points, "
      f"95% range {low:.1f} to {high:.1f}")

vega = greeks(call(100), 100, 1)[2] / 100
print(f"1,000 one-year calls: {1000 * vega * real:,.0f} "
      f"for a change of that size")`,
};

const quotes: Cell = {
  id: "12.3/quotes",
  title: "Your turn: when the quotes do not move together",
  code: String.raw`import numpy as np

def vega_result(numbers, vegas, lives, move, base=1 / 12):
    """Gain of a book when the quotes change, by vega alone.

    numbers: options of each kind, negative if sold
    vegas:   vega of ONE option of each kind, per 1.00 of volatility
    lives:   time left of each kind, in years
    move:    change of the quote with base years left, in POINTS
    The quote of an option with T years left changes by
    move times the root of base / T.
    """
    raise NotImplementedError


# 3,275 one-month calls bought, 1,000 one-year calls sold
print(vega_result([3275, -1000], [11.458, 37.524], [1 / 12, 1], 4))`,
  check: String.raw`import numpy as np
n = np.array([200.0, -150.0, 40.0]); v = np.array([8.0, 20.0, 33.0]); L = np.array([0.05, 0.25, 0.8])
out = vega_result(list(n), list(v), list(L), 2.5)
expect(out is not None, "vega_result gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number for the whole book.")
out = float(np.ravel(out)[0])
scale = np.sqrt((1 / 12) / L)
true = float(np.sum(n * v * scale) * 2.5 / 100)
expect(not close(out, true * 100, 1e-6 * abs(true) * 100 + 1e-9), "The vegas are per 1.00 and the move is in points. One point is 0.01.")
expect(not close(out, float(np.sum(n * v)) * 2.5 / 100, 1e-6), "You let all quotes move by the same number of points. The change depends on the time left.")
expect(not close(out, float(np.sum(n * v / scale)) * 2.5 / 100, 1e-6), "The root is upside down. Quotes of short options move more, not less.")
expect(not close(out, float(np.sum(n * v * scale**2)) * 2.5 / 100, 1e-6), "Take the root of base / T, not base / T itself.")
expect(close(out, true, 1e-6), f"In the test the gain is {true:.4f}. Yours is {out:.4f}.")
expect(close(float(np.ravel(vega_result([10], [30.0], [1.0], -1, base=1.0))[0]), -3.0, 1e-9), "Use the argument base, not a fixed month, and let the move be negative.")`,
  solution: String.raw`import numpy as np

def vega_result(numbers, vegas, lives, move, base=1 / 12):
    """Gain of a book when the quotes change, by vega alone."""
    numbers, vegas, lives = map(np.asarray, (numbers, vegas, lives))
    points = move * np.sqrt(base / lives)       # change of each quote
    return np.sum(numbers * vegas * points) / 100


print(vega_result([3275, -1000], [11.458, 37.524], [1 / 12, 1], 4))`,
};

export const cells = { bumps, check, sensitivity, fit, quotes };
