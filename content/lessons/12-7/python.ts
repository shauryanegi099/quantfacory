import type { Cell } from "@/lib/python/types";

const report: Cell = {
  id: "12.7/report",
  title: "The evening report of a small book",
  prints: ["all options", "7 days     -115.3    -44.2", "with shares"],
  code: String.raw`import numpy as np

r = 0.05
z = np.linspace(-8, 8, 8001)
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

# number, strike, days left, kind. Sold positions have a minus.
book = [(-4000, 88, 30, "put"), (2560, 100, 30, "call"),
        (-1000, 102, 7, "call"), (-1140, 105, 91, "call")]
shares = -740

def one(S, sigma, K, days, kind):
    """Average payoff of one option, brought back to today."""
    sign = 1 if kind == "call" else -1
    if days <= 0:
        return max(sign * (S - K), 0.0)
    T = days / 365
    end = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.sum(np.maximum(sign * (end - K), 0) * weight)

def value(lines, S, sigma, gone=0):
    return sum(n * one(S, sigma, K, d - gone, kind) for n, K, d, kind in lines)

def greeks(lines, S=100, sigma=0.2):
    """Delta, gamma, vega per point, vanna and volga, by small changes."""
    h, k = 0.25, 0.002
    v = {(i, j): value(lines, S + i * h, sigma + j * k)
         for i in (-1, 0, 1) for j in (-1, 0, 1)}
    delta = (v[1, 0] - v[-1, 0]) / (2 * h)
    gamma = (v[1, 0] - 2 * v[0, 0] + v[-1, 0]) / h**2
    vega = (v[0, 1] - v[0, -1]) / (2 * k)
    vanna = (v[1, 1] - v[1, -1] - v[-1, 1] + v[-1, -1]) / (4 * h * k)
    volga = (v[0, 1] - 2 * v[0, 0] + v[0, -1]) / k**2
    return np.array([delta, gamma, vega / 100, vanna, volga])

print("line                    value     delta     gamma  vega/point")
for line in book:
    n, K, days, kind = line
    g = greeks([line])
    print(f"{n:+6d} {kind:<4} {K:4d} {days:3d}d{value([line], 100, 0.2):8.0f}"
          f"{g[0]:10.0f}{g[1]:10.1f}{g[2]:12.1f}")
g = greeks(book)
print(f"{'all options':<20}{value(book, 100, 0.2):8.0f}"
      f"{g[0]:10.0f}{g[1]:10.1f}{g[2]:12.1f}")
print(f"with shares: delta {g[0] + shares:.0f}\n")
print("by expiry     gamma  vega/point")
for d in (7, 30, 91):
    b = greeks([line for line in book if line[2] == d])
    print(f"{d:2d} days  {b[1]:9.1f}{b[2]:9.1f}")`,
};

const check: Cell = {
  id: "12.7/check",
  title: "Do the parts add up to the book?",
  prints: ["All passed: True"],
  code: String.raw`passed = True

# 1. Greeks of the lines, added, against the Greeks of the whole book
parts = sum(greeks([line]) for line in book)
passed &= np.allclose(parts, g, rtol=1e-6, atol=1e-4)
print("sum of the lines = the book:", np.allclose(parts, g, rtol=1e-6, atol=1e-4))

# 2. A small move, explained by the Greeks
d, ga, v, va, vo = g
S, x = 0.5, 0.01
true = value(book, 100 + S, 0.2 + x) - value(book, 100, 0.2)
told = d * S + ga * S**2 / 2 + 100 * v * x + va * S * x + vo * x**2 / 2
print(f"share +0.5, volatility +1 point: true {true:.1f}, told {told:.1f}")
passed &= abs(true - told) < 3

# 3. Netting: the worst field of the book, and of each line alone
moves, points = (-15, -10, -5, 0, 5, 10, 15), (-5, 0, 5, 10)

def table(lines, hedge):
    start = value(lines, 100, 0.2)
    return np.array([[value(lines, 100 + m, 0.2 + p / 100) - start + hedge * m
                      for m in moves] for p in points])

alone = [table([line], -greeks([line])[0]).min() for line in book]
together = table(book, shares).min()
print("worst field, each line hedged alone:", np.round(alone).astype(int))
print(f"added {sum(alone):.0f}, the book together {together:.0f}")
passed &= together >= sum(alone)
print("All passed:", bool(passed))`,
};

const scenarios: Cell = {
  id: "12.7/scenarios",
  title: "Two maps of the same book",
  prints: ["-10263", "largest loss without the puts -2426"],
  code: String.raw`import matplotlib.pyplot as plt

def told(m, p):
    """What the Greeks of today say about a field."""
    x = p / 100
    return ((g[0] + shares) * m + g[1] * m**2 / 2 + 100 * g[2] * x
            + g[3] * m * x + g[4] * x**2 / 2)

def show(title, rows):
    print(title + "\n       " + "".join(f"{m:+8d}" for m in moves))
    for p, row in list(zip(points, rows))[::-1]:
        print(f"{p:+4d}   " + "".join(f"{x:8.0f}" for x in row))

full = table(book, shares)
show("from the Greeks", [[told(m, p) for m in moves] for p in points])
show("\npriced again", full)

rest = book[1:]                                  # buy the puts at 88 back
fixed = table(rest, -greeks(rest)[0])
print(f"\nputs cost {-value(book[:1], 100, 0.2):.0f}, "
      f"largest loss without the puts {fixed.min():.0f}")

line = np.linspace(-16, 16, 65)
start = value(book, 100, 0.2)
fig, ax = plt.subplots()
for p, color in ((0, "C0"), (10, "C1")):
    y = [value(book, 100 + m, 0.2 + p / 100) - start + shares * m for m in line]
    ax.plot(line, y, color=color, label=f"priced again, volatility +{p}")
ax.plot(line, [told(m, 10) for m in line], color="C2", ls="--",
        label="from the Greeks, volatility +10")
ax.axhline(0, color="C4", lw=1)
ax.set_xlabel("Move of the share")
ax.set_ylabel("Result of the book")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "12.7/fit",
  title: "How much does a vega of zero move?",
  prints: ["SYNTHETIC", "the report says"],
  code: String.raw`# SYNTHETIC: 250 days of volatility changes, in points, for three expiries.
# One common shock, stronger for short expiries, and each one's own luck.
rng = np.random.default_rng(seed=127)
common = rng.standard_normal(250)
own = rng.standard_normal((3, 250)) * np.array([[0.4], [0.3], [0.2]])
change = np.array([[1.8], [1.0], [0.6]]) * common + own

rows = np.array([greeks([x for x in book if x[2] == d])[2]
                 for d in (7, 30, 91)])               # vega per point
result = rows @ change
C = np.cov(change)
print("SYNTHETIC. Spread per day, points: ", np.sqrt(np.diag(C)).round(2))
print("vega by expiry:", rows.round(1), " total:", rows.sum().round(1))
print(f"\nspread of the vega result per day   {result.std(ddof=1):6.0f}")
print(f"from the table of covariances       {np.sqrt(rows @ C @ rows):6.0f}")
total = abs(rows.sum()) * np.sqrt(C[1, 1])
print(f"the report says, from the total     {total:6.1f}")
print(f"limit: 3 points apart cost at most  {3 * np.abs(rows).sum():6.0f}")

# Each expiry against the one-month quote
slope = C[:, 1] / C[1, 1]
print("\nmove for 1 point of the one-month quote:", slope.round(2))
print("vega in one-month points:", (slope @ rows).round(0))`,
};

const exercise: Cell = {
  id: "12.7/exercise",
  title: "Your turn: make three numbers zero",
  code: String.raw`import numpy as np

def flatten(book, first, second):
    """What to trade so that delta, gamma and vega are all zero.

    book:          its (delta, gamma, vega)
    first, second: the same for ONE option of each kind
    Return (n1, n2, shares), what to buy (negative: sell).
    Return (nan, nan, nan) if the two options cannot do it.
    """
    raise NotImplementedError


book = (-540.0, -40.0, -200.0)               # vega per point
month = (0.54, 0.070, 0.114)
year = (0.64, 0.019, 0.375)
print(flatten(book, month, year))`,
  check: String.raw`import numpy as np
b, f, s = (120.0, 30.0, -80.0), (0.5, 0.08, 0.10), (0.6, 0.02, 0.40)
out = flatten(b, f, s)
expect(out is not None, "flatten gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, "Give back three numbers: options of the first kind, of the second kind, shares.")
n1, n2, h = (float(x) for x in out)
t1, t2 = np.linalg.solve([[0.08, 0.02], [0.10, 0.40]], [-30.0, 80.0])
th = -(120.0 + 0.5 * t1 + 0.6 * t2)
expect(not (close(n1, -t1, 1e-6) and close(n2, -t2, 1e-6)), "The signs are turned around. Your trades should bring minus the gamma and minus the vega of the book.")
expect(not (close(n1, t2, 1e-6) and close(n2, t1, 1e-6)), "The two kinds are in the wrong order.")
expect(close(n1, t1, 1e-6) and close(n2, t2, 1e-6), f"In the test you need {t1:.1f} and {t2:.1f} options. You have {n1:.1f} and {n2:.1f}. Two equations: one for the gamma, one for the vega.")
expect(not close(h, -120.0, 1e-6), "The options that you buy have a delta, too. Compute the shares after them.")
expect(close(h, th, 1e-6), f"The shares should be {th:.1f}. Yours are {h:.1f}. Minus the delta of the book with both hedges inside.")
out = flatten(b, (0.5, 0.08, 0.16), (0.3, 0.04, 0.08))
expect(out is not None and np.size(out) == 3 and all(np.isnan(float(x)) for x in out), "Two options with the same ratio of vega to gamma cannot do it, for example two of the same expiry. Give back three nan.")`,
  solution: String.raw`import numpy as np

def flatten(book, first, second):
    """What to trade so that delta, gamma and vega are all zero."""
    (d, g, v), (da, ga, va), (db, gb, vb) = book, first, second
    area = ga * vb - gb * va                 # zero: same ratio of vega to gamma
    if abs(area) < 1e-12 * (abs(ga * vb) + abs(gb * va)):
        return (float("nan"),) * 3
    n1 = (-g * vb + v * gb) / area
    n2 = (-v * ga + g * va) / area
    return n1, n2, -(d + n1 * da + n2 * db)  # the shares come last


book = (-540.0, -40.0, -200.0)               # vega per point
month = (0.54, 0.070, 0.114)
year = (0.64, 0.019, 0.375)
print(flatten(book, month, year))`,
};

export const cells = { report, check, scenarios, fit, exercise };
