import type { Cell } from "@/lib/python/types";

const names: Cell = {
  id: "12.4/names",
  title: "Three new slopes, from prices alone",
  prints: ["call 100, 1 year       -0.280    -0.281       9.8    -0.065", "All passed: True"],
  code: String.raw`import numpy as np

r = 0.05
z = np.linspace(-8, 8, 20_001)
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

def value(S, sigma, T, K, kind="call", r=r):
    """The average payoff under Q, brought back to today."""
    end = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    sign = 1 if kind == "call" else -1
    return np.exp(-r * T) * np.sum(np.maximum(sign * (end - K), 0) * weight)

def slope(f, x, h):
    return (f(x + h) - f(x - h)) / (2 * h)

def delta(S, sigma, T, K, kind="call", r=r):
    return slope(lambda s: value(s, sigma, T, K, kind, r), S, 0.05)

def vega(S, sigma, T, K, kind="call", r=r):
    return slope(lambda v: value(S, v, T, K, kind, r), sigma, 0.001)

def new_three(S, sigma, T, K, kind="call", r=r):
    """Vanna in two ways, volga, charm. Per 1.00 and per year."""
    one = slope(lambda v: delta(S, v, T, K, kind, r), sigma, 0.002)
    two = slope(lambda s: vega(s, sigma, T, K, kind, r), S, 0.2)
    volga = slope(lambda v: vega(S, v, T, K, kind, r), sigma, 0.002)
    charm = -slope(lambda t: delta(S, sigma, t, K, kind, r), T, T / 200)
    return one, two, volga, charm

print("                      vanna of  vanna of")
print("                     the delta  the vega     volga     charm")
passed = True
for name, K, T, kind in (("call 80, 1 year", 80, 1, "call"),
                         ("call 100, 1 year", 100, 1, "call"),
                         ("call 130, 1 year", 130, 1, "call"),
                         ("put 95, 1 month", 95, 1 / 12, "put"),
                         ("call 105, 1 month", 105, 1 / 12, "call")):
    a, b, c, d = new_three(100, 0.2, T, K, kind)
    print(f"{name:<20}{a:9.3f}{b:10.3f}{c:10.1f}{d:10.3f}")
    passed &= abs(a - b) < 0.002
print("All passed:", bool(passed))`,
};

const check: Cell = {
  id: "12.4/check",
  title: "The 29 that were missing in lesson 0.5",
  prints: ["the gap             28.7", "All passed: True"],
  code: String.raw`# 1,000 one-year calls. The share +1, the volatility -3 points, one day.
S, sigma, T, K, day = 100, 0.20, 1, 100, 1 / 252
dS, dv = 1, -0.03
after = value(S + dS, sigma + dv, T - day, K)
total = 1000 * (after - value(S, sigma, T, K))

theta = -slope(lambda t: value(S, sigma, t, K), T, 0.001)
first = 1000 * (delta(S, sigma, T, K) * dS + vega(S, sigma, T, K) * dv
                + theta * day)
gamma = slope(lambda s: delta(s, sigma, T, K), S, 0.5)
vanna, _, volga, charm = new_three(S, sigma, T, K)
vega_fades = -slope(lambda t: vega(S, sigma, t, K), T, 0.005)
parts = {"gamma": gamma * dS**2 / 2, "vanna": vanna * dS * dv,
         "volga": volga * dv**2 / 2,
         "with the time": charm * dS * day + vega_fades * dv * day}
print(f"priced again     {total:7.1f}\nthree slopes     {first:7.1f}")
print(f"the gap          {total - first:7.1f}\n")
for name, part in parts.items():
    print(f"{name:<17}{1000 * part:7.1f}")
left = total - first - 1000 * sum(parts.values())
print(f"{'third order':<17}{left:7.1f}")

# Less time works like less volatility: exact without interest
a, _, _, c = new_three(100, 0.2, 0.25, 108, r=0.0)
print(f"\ncharm {c:.4f}, minus sigma / (2 T) times vanna "
      f"{-0.2 / (2 * 0.25) * a:.4f}")
# A put and a call with the same strike have the same three
p, q = new_three(100, 0.2, 0.25, 108, "put"), new_three(100, 0.2, 0.25, 108)
same = np.allclose(p, q, atol=1e-3)
print("put and call agree:", same)
print("All passed:", bool(same and abs(left) < 6
                          and abs(c + 0.4 * a) < 3e-3))`,
};

const sensitivity: Cell = {
  id: "12.4/sensitivity",
  title: "A flat report, and two moves at once",
  prints: ["vanna 2119", "-229"],
  code: String.raw`import matplotlib.pyplot as plt

T = 1 / 12
def book(S, sigma):
    """Long 808 calls at 105, short 1,000 puts at 95."""
    return (808 * value(S, sigma, T, 105)
            - 1000 * value(S, sigma, T, 95, "put"))

d = slope(lambda s: book(s, 0.2), 100, 0.05)
g = (book(100.5, 0.2) - 2 * book(100, 0.2) + book(99.5, 0.2)) / 0.25
v = slope(lambda x: book(100, x), 0.2, 0.001)
va = slope(lambda x: slope(lambda s: book(s, x), 100, 0.05), 0.2, 0.002)
print(f"shares sold {d:.0f}, gamma {g:.2f}, vega {v / 100:.2f} per point, "
      f"vanna {va:.0f}")

def result(move, points):
    return book(100 + move, 0.2 + points / 100) - book(100, 0.2) - d * move

print("\nrows: share, columns: volatility in points")
points = (-3, 0, 3)
print("      " + "".join(f"{p:+9d}" for p in points) + "     cross part")
for move in (-3, -1, 0, 1, 3):
    row = [result(move, p) for p in points]
    cross = result(move, 3) - result(move, 0) - result(0, 3)
    print(f"{move:+5d} " + "".join(f"{x:9.0f}" for x in row)
          + f"{cross:10.0f}, vanna says {va * move * 0.03:.0f}")

strikes = np.linspace(75, 135, 61)
fig, (left, right) = plt.subplots(1, 2, figsize=(8, 3.4))
for t, color, name in ((1 / 12, "C1", "1 month"), (1, "C0", "1 year")):
    both = np.array([new_three(100, 0.2, t, K)[1:3] for K in strikes])
    left.plot(strikes, both[:, 0] / 100, color=color, label=name)
    right.plot(strikes, both[:, 1] / 10_000, color=color, label=name)
left.set_ylabel("Vanna, per point")
right.set_ylabel("Volga, per point squared")
for ax in (left, right):
    ax.axhline(0, color="C4", lw=1)
    ax.set_xlabel("Strike")
left.legend()
fig.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "12.4/fit",
  title: "Two years of days: a better number of shares",
  prints: ["SYNTHETIC", "out of sample"],
  code: String.raw`# SYNTHETIC: 500 days. The volatility tends to rise when the share falls.
rng = np.random.default_rng(seed=124)
n = 500
move = 0.2 / np.sqrt(252) * rng.standard_normal(n)        # share, relative
own = 0.008 * rng.standard_normal(n)                      # its own luck
change = -0.8 * move + own                                # volatility

# First year: how many points per 1% of the share?
x, y = move[:250], change[:250]
b = np.sum(x * y) / np.sum(x**2)
error = np.std(y - b * x) / np.sqrt(np.sum(x**2))
print(f"SYNTHETIC. Volatility per 1% of the share: {b:.2f} points "
      f"+- {error:.2f}")

# Second year: each day a fresh three-month call, sold and hedged
def day(m, c):
    return value(100 * (1 + m), 0.2 + c, 0.25 - 1 / 252, 100)

start = value(100, 0.2, 0.25, 100)
change_call = np.array([day(m, c) for m, c in zip(move[250:], change[250:])])
change_call -= start
d, v = delta(100, 0.2, 0.25, 100), vega(100, 0.2, 0.25, 100)
print(f"delta {d:.3f}, vega {v:.2f}, extra shares {b * v / 100:.3f}")
print("\nout of sample: spread of the hedged day")
for name, h in (("no hedge", 0), ("delta", d),
                ("delta + b vega", d + b * v / 100)):
    rest = 100 * move[250:] * h - change_call
    print(f"{name:<16}{rest.std():6.3f}")
print(f"{'own luck x vega':<16}{0.008 * v:6.3f}   no share can hedge this")`,
};

const exercise: Cell = {
  id: "12.4/exercise",
  title: "Your turn: vanna and volga of any price",
  code: String.raw`import numpy as np

def vanna_volga(value, S, sigma, h=0.5, k=0.005):
    """Vanna and volga of a pricing function, per 1.00.

    value: a function of (S, sigma)
    h, k:  step in the share price, step in the volatility

    Return (vanna, volga).
    Vanna: four prices, at the corners S +- h, sigma +- k.
    Volga: three prices, all at the share price S.
    """
    raise NotImplementedError


# exact: 2 v, and 2 S
print(vanna_volga(lambda S, v: S * v**2, 100, 0.2))`,
  check: String.raw`import numpy as np
f = lambda S, v: 3 * S**2 * v + 7 * S + 5 * v**2 * S
out = vanna_volga(f, 10.0, 0.3, 0.5, 0.01)
expect(out is not None, "vanna_volga gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: vanna, volga.")
a, b = (float(x) for x in out)
va, vo = 60 + 10 * 0.3, 10 * 10.0
expect(not (close(a, vo, 1e-6) and close(b, va, 1e-6)), "The two are in the wrong order. First vanna, then volga.")
expect(not close(a, 2 * va, 1e-6), "Vanna is twice as large as it should be. The corners are 2h and 2k apart, so divide by 4 h k.")
expect(not close(a, 4 * va, 1e-6), "Divide by 4 h k: each side of the rectangle is two steps long.")
expect(not close(a, -va, 1e-6), "The sign of vanna is turned around. Plus for (up, up) and (down, down), minus for the other two corners.")
expect(close(a, va, 1e-6), f"In the test vanna is {va:.2f}. Yours is {a:.4f}. Take f(S+h, v+k) - f(S+h, v-k) - f(S-h, v+k) + f(S-h, v-k).")
expect(not close(b, vo / 4, 1e-6), "For volga the three points are one step k apart. Divide by k squared, not by (2k) squared.")
expect(close(b, vo, 1e-5), f"In the test volga is {vo:.2f}. Yours is {b:.4f}.")
g = lambda S, v: np.exp(0.02 * S) * np.sin(4 * v)
a, b = (float(x) for x in vanna_volga(g, 40.0, 0.25, 0.01, 0.001))
expect(close(a, 0.08 * np.exp(0.8) * np.cos(1.0), 1e-4) and close(b, -16 * np.exp(0.8) * np.sin(1.0), 1e-3), "Right for the first test, but not for another function and other steps. Are h and k used everywhere?")`,
  solution: String.raw`import numpy as np

def vanna_volga(value, S, sigma, h=0.5, k=0.005):
    """Vanna and volga of a pricing function, per 1.00."""
    corners = (value(S + h, sigma + k) - value(S + h, sigma - k)
               - value(S - h, sigma + k) + value(S - h, sigma - k))
    bend = (value(S, sigma + k) - 2 * value(S, sigma) + value(S, sigma - k))
    return corners / (4 * h * k), bend / k**2


# exact: 2 v, and 2 S
print(vanna_volga(lambda S, v: S * v**2, 100, 0.2))`,
};

export const cells = { names, check, sensitivity, fit, exercise };
