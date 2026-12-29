import type { Cell } from "@/lib/python/types";

const slopes: Cell = {
  id: "12.1/slopes",
  title: "Delta and gamma without a formula",
  prints: ["1 year        0.6368   0.0188", "1 week        0.5194   0.143", "the put, 1 year: delta -0.3632, gamma 0.0188"],
  code: String.raw`import numpy as np

r, sigma, K = 0.05, 0.20, 100
z = np.linspace(-8, 8, 100_001)                 # outcomes of one normal draw
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

def growth(T, sigma=sigma):
    """What 1 invested in the share becomes, in each outcome, under Q."""
    return np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def delta(S, T, K=K, kind="call", sigma=sigma):
    G = growth(T, sigma)
    if kind == "call":
        slope = np.where(S * G > K, G, 0)       # one more in S adds G here
    else:
        slope = np.where(S * G < K, -G, 0)
    return np.exp(-r * T) * np.sum(slope * weight)

def gamma(S, T, K=K, kind="call", sigma=sigma):
    h = 0.05 * S * sigma * np.sqrt(T)           # 5% of a typical move
    up = delta(S + h, T, K, kind, sigma)
    down = delta(S - h, T, K, kind, sigma)
    return (up - down) / (2 * h)

lives = {"1 year": 1, "3 months": 1 / 4, "1 month": 1 / 12, "1 week": 1 / 52}
print("call at 100    delta    gamma")
for name, T in lives.items():
    print(f"{name:<12} {delta(100, T):7.4f}  {gamma(100, T):7.4f}")

d, g = delta(100, 1, kind="put"), gamma(100, 1, kind="put")
print(f"the put, 1 year: delta {d:.4f}, gamma {g:.4f}")`,
};

const check: Cell = {
  id: "12.1/check",
  title: "Three checks",
  prints: ["gamma 0.01876, error 0.00001", "area under gamma, 1 week: 1.000", "All passed: True"],
  code: String.raw`# 1. The reference values of the call: 0.63683 and 0.018762
d, g = delta(100, 1), gamma(100, 1)
print(f"delta {d:.4f}, error {abs(d - 0.63683):.5f}")
print(f"gamma {g:.5f}, error {abs(g - 0.018762):.5f}")

# 2. A second way: price the call at three share prices, and take differences
def price(S, T):
    payoff = np.maximum(S * growth(T) - K, 0)
    return np.exp(-r * T) * np.sum(payoff * weight)

h = 0.5
low, mid, high = [price(s, 1) for s in (100 - h, 100, 100 + h)]
print(f"from prices: slope {(high - low) / (2 * h):.4f}, "
      f"bend {(high - 2 * mid + low) / h**2:.5f}")

# 3. The delta climbs from 0 to 1. So the area under the gamma must be 1
areas = []
for name, T in lives.items():
    S = 100 * np.exp(np.linspace(-5, 5, 101) * sigma * np.sqrt(T))
    areas.append(np.trapezoid([gamma(s, T) for s in S], S))
    print(f"area under gamma, {name}: {areas[-1]:.3f}")

passed = (abs(d - 0.63683) < 1e-4 and abs(g - 0.018762) < 1e-4
          and abs((high - low) / (2 * h) - d) < 1e-3
          and max(abs(a - 1) for a in areas) < 0.005)
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "12.1/sensitivity",
  title: "Where is a hedge nervous?",
  prints: ["shares to trade for 1,000 calls when the share moves by 1", "1 week            0      30     144      27       0", "20%: 1 year   19, 1 week  144"],
  code: String.raw`import matplotlib.pyplot as plt

print("shares to trade for 1,000 calls when the share moves by 1")
print("share at   " + "".join(f"{S:8d}" for S in (90, 95, 100, 105, 110)))
for name, T in lives.items():
    row = [1000 * gamma(S, T) for S in (90, 95, 100, 105, 110)]
    print(f"{name:<11}" + "".join(f"{x:8.0f}" for x in row))
print()
for vol in (0.10, 0.20, 0.40):
    year, week = gamma(100, 1, sigma=vol), gamma(100, 1 / 52, sigma=vol)
    print(f"volatility {vol:.0%}: 1 year {1000 * year:4.0f}, "
          f"1 week {1000 * week:4.0f}")

S = np.arange(70, 131, 2.0)
fig, (a, b) = plt.subplots(1, 2, figsize=(9, 3.6))
looks = {"1 year": "C0", "3 months": "C4", "1 week": "C1"}
for name, color in looks.items():
    T = lives[name]
    a.plot(S, [delta(s, T) for s in S], color=color, label=name)
    b.plot(S, [gamma(s, T) for s in S], color=color, label=name)
a.set_xlabel("Share price")
a.set_ylabel("Delta of the call")
a.legend()
b.set_xlabel("Share price")
b.set_ylabel("Gamma")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "12.1/fit",
  title: "How well do you know your delta?",
  prints: ["SYNTHETIC", "volatility of the past: 21.6% ± 1.9%", "2 weeks at the strike  527 (526 to  528)"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    if len(prices) < 100:
        raise ValueError("This needs at least 100 daily prices.")
    print(f"Your file: {len(prices)} prices, one per trading day.")
    truth = None
else:
    truth = 0.22                            # we know it, because we made it
    maker = np.random.default_rng(seed=5)
    moves = truth / np.sqrt(252) * maker.standard_normal(252)
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: one year, volatility 22%")

past = np.diff(np.log(prices))
vol = past.std(ddof=1) * np.sqrt(252)
error = 1.96 * vol / np.sqrt(2 * len(past))
print(f"volatility of the past: {vol:.1%} ± {error:.1%}")

print("1,000 calls         shares to hold    more if the share gains 1%")
for name, T in {"1 year": 1, "2 weeks": 2 / 52}.items():
    for place, share in {"at the strike": 100, "10% above it": 110}.items():
        held = [1000 * delta(share, T, sigma=v)
                for v in (vol, vol - error, vol + error)]
        more = [1000 * gamma(share, T, sigma=v) * share / 100
                for v in (vol, vol + error, vol - error)]
        print(f"{name:<8}{place:<14}{held[0]:4.0f}"
              f" ({min(held[1:]):3.0f} to {max(held[1:]):4.0f})"
              f"      {more[0]:4.0f} ({min(more[1:]):3.0f} to "
              f"{max(more[1:]):3.0f})")
        if truth:
            print(f"{'the truth':<22}{1000 * delta(share, T, sigma=truth):4.0f}"
                  f"                    "
                  f"{10 * share * gamma(share, T, sigma=truth):4.0f}")`,
};

const book: Cell = {
  id: "12.1/book",
  title: "Your turn: the Greeks of a book",
  code: String.raw`def book_greeks(book, S, h):
    """Delta and gamma of a whole book at the share price S.

    book: a list of pairs (amount, value). amount is the number of
          contracts, negative if they were sold. value is a function:
          value(S) gives the value of one contract at the share price S.
    h:    the step for the differences
    Give back two numbers: delta, gamma
    """
    raise NotImplementedError


# a check by hand: 3 contracts worth S**2 each, sold, and 700 shares
print(book_greeks([(-3, lambda s: s**2), (700, lambda s: s)], 100, 0.5))`,
  check: String.raw`import numpy as np
S, h = 50.0, 0.25
cube, square, share = (lambda s: s**3 / 1000), (lambda s: s**2 / 10), (lambda s: s)
book = [(2, cube), (-5, square), (30, share)]
out = book_greeks(book, S, h)
expect(out is not None, "book_greeks gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: delta, gamma.")
d, g = [float(x) for x in np.ravel(out)]
def slope(f, two=2): return (f(S + h) - f(S - h)) / (two * h)
def bend(f): return (f(S + h) - 2 * f(S) + f(S - h)) / h**2
D = sum(n * slope(f) for n, f in book)
G = sum(n * bend(f) for n, f in book)
expect(not close(d, sum(abs(n) * slope(f) for n, f in book), 1e-6), "Sold contracts count as negative. Keep the sign of the amount.")
expect(not close(d, sum(slope(f) for n, f in book), 1e-6), "Multiply the slope of each contract by its amount.")
expect(not close(d, 2 * D, 1e-6), "Your delta is twice as large as it should be. The two prices lie 2h apart, not h.")
expect(not close(d, sum(n * (f(S + h) - f(S)) / h for n, f in book), 1e-6), "Step to both sides, S + h and S - h. A step to one side only mixes some of the bend into the slope.")
expect(not close(g, G * h, 1e-6) and not close(g, G * h**2, 1e-6), "Divide the second difference by h squared.")
expect(close(d, D, 1e-5), f"In the test the delta is {D:.4f}. Yours is {d:.4f}.")
expect(close(g, G, 1e-5), f"In the test the gamma is {G:.4f}. Yours is {g:.4f}.")
d0, g0 = [float(x) for x in np.ravel(book_greeks([(10, share)], 80.0, 0.5))]
expect(close(d0, 10, 1e-6) and close(g0, 0, 1e-6), "10 shares alone have a delta of 10 and a gamma of 0.")`,
  solution: String.raw`def book_greeks(book, S, h):
    """Delta and gamma of a whole book at the share price S."""
    def worth(s):
        return sum(amount * value(s) for amount, value in book)

    low, mid, high = worth(S - h), worth(S), worth(S + h)
    delta = (high - low) / (2 * h)
    gamma = (high - 2 * mid + low) / h**2
    return delta, gamma


print(book_greeks([(-3, lambda s: s**2), (700, lambda s: s)], 100, 0.5))`,
};

export const cells = { slopes, check, sensitivity, fit, book };
