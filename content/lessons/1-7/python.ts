import type { Cell } from "@/lib/python/types";

const bills: Cell = {
  id: "1.7/bills",
  title: "Five bills, one line",
  prints: ["44.50 for coming, 33.50 for each hour", "227.50", "103.8"],
  code: String.raw`import numpy as np

hours = np.array([1, 2, 3, 4, 5])
bills = np.array([80, 105, 155, 170, 215])


def best_line(x, y):
    """Height a and slope b of the line with the smallest squared misses."""
    dx, dy = x - x.mean(), y - y.mean()
    b = (dx * dy).sum() / (dx**2).sum()
    return y.mean() - b * x.mean(), b


def log_likelihood(a, b, s, x, y):
    """How well a line and a spread s explain the data, for normal misses."""
    miss = y - (a + b * x)
    n = len(y)
    return -n * np.log(s * np.sqrt(2 * np.pi)) - (miss**2).sum() / (2 * s**2)


a, b = best_line(hours, bills)
miss = bills - (a + b * hours)
s = np.sqrt((miss**2).mean())

print(f"The line: {a:.2f} for coming, {b:.2f} for each hour")
print("Misses:", miss)
print(f"Sum of their squares: {(miss**2).sum():.2f}, spread {s:.2f}")

best = log_likelihood(a, b, s, hours, bills)
print("\nper hour   log-likelihood   times less likely")
for slope in [33.5, 36, 40, 48.3]:
    height = bills.mean() - slope * hours.mean()
    value = log_likelihood(height, slope, s, hours, bills)
    print(f"{slope:8}   {value:14.2f}   {np.exp(best - value):17,.1f}")`,
};

const check: Cell = {
  id: "1.7/check",
  title: "Four roads to one line",
  prints: ["Formula        44.500000  33.500000", "Largest gap", "in simulation"],
  code: String.raw`from scipy.optimize import minimize


def walk_downhill(x, y, step, rounds):
    """Start at the line 0 + 0x and follow the slope of the sum of squares."""
    a = b = 0.0
    for _ in range(rounds):
        miss = y - (a + b * x)
        a += step * 2 * miss.sum()
        b += step * 2 * (miss * x).sum()
    return a, b


def minus_log_likelihood(v):
    a, b, log_s = v
    return -log_likelihood(a, b, np.exp(log_s), hours, bills)


X = np.column_stack([np.ones(5), hours])      # a column of ones for the height
search = minimize(minus_log_likelihood, x0=[0, 40, 3])
roads = {
    "Formula": best_line(hours, bills),
    "lstsq": np.linalg.lstsq(X, bills, rcond=None)[0],
    "Downhill": walk_downhill(hours, bills, step=0.015, rounds=2000),
    "Likelihood": search.x[:2],
}
for name, (a_, b_) in roads.items():
    print(f"{name:12}{a_:12.6f}{b_:11.6f}")
gap = max(abs(v[0] - a) + abs(v[1] - b) for v in roads.values())
print(f"Largest gap: {gap:.0e}")
print(f"Spread from the likelihood: {np.exp(search.x[2]):.4f}, "
      f"formula {s:.4f}")

# How uncertain is the slope? Draw 20,000 fresh sets of five bills
rng = np.random.default_rng(seed=3)
truth = 44.5 + 33.5 * hours
fresh = truth + 8.7 * rng.standard_normal((20_000, 5))
dx = hours - hours.mean()
slopes = fresh @ dx / (dx**2).sum()
print(f"\nSpread of the slope: {slopes.std():.3f} in simulation, "
      f"{8.7 / np.sqrt((dx**2).sum()):.3f} by formula")`,
};

const sensitivity: Cell = {
  id: "1.7/sensitivity",
  title: "One strange value, three ideas about misses",
  prints: ["normal", "Laplace", "Student t"],
  code: String.raw`from scipy import stats


def fit_line(x, y, kind):
    """The most likely line for misses of the given kind: a, b, their
    spread s, and the log-likelihood that it reaches."""
    def badness(v):
        a, b, log_s = v
        z = (y - a - b * x) / np.exp(log_s)
        return len(y) * log_s - kind.logpdf(z).sum()

    starts = [best_line(x, y), (np.median(y), 0.0)]
    found = [minimize(badness, [*line, 1.0], method="Nelder-Mead",
                      options={"maxiter": 2000}) for line in starts]
    winner = min(found, key=lambda result: result.fun)
    a, b, log_s = winner.x
    return a, b, np.exp(log_s), -winner.fun


kinds = {"normal": stats.norm, "Laplace": stats.laplace, "Student t": stats.t(3)}

# SYNTHETIC trades: size in % of the daily volume, cost in basis points
rng = np.random.default_rng(seed=11)
size = np.linspace(0.5, 10, 40)
cost = 2 + 1.5 * size + 1.5 * rng.standard_normal(40)

print("SYNTHETIC: 40 trades, true slope 1.50. Fitted slope when")
print("one trade costs too much by" + "".join(f"{k:>11}" for k in kinds))
for where, row in [("largest", 39), ("middle", 20)]:
    for extra in [0, 10, 50, 250]:
        y = cost.copy()
        y[row] += extra
        slopes = [fit_line(size, y, kind)[1] for kind in kinds.values()]
        print(f"{where:>8} trade{extra:7} bp   "
              + "".join(f"{b_:11.2f}" for b_ in slopes))`,
};

const fit: Cell = {
  id: "1.7/fit",
  title: "The price of trading, from 400 trades",
  prints: ["SYNTHETIC", "log-likelihood", "truth                   5.0    14.9    26.3", "3.98 ± 0.12"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC trades. The true curve bends, and a few misses are very large
rng = np.random.default_rng(seed=21)
size = np.exp(rng.uniform(np.log(0.2), np.log(16), 400))
cost = 1 + 4 * np.sqrt(size) + 2 * rng.standard_t(3, 400)

fat = stats.t(3)
models = {
    "line, normal misses": (lambda q: q, stats.norm, 1.0),
    "line, fat tails": (lambda q: q, fat, np.sqrt(1.5)),
    "root, fat tails": (np.sqrt, fat, np.sqrt(1.5)),
}
order = np.argsort(size)
groups = np.array_split(order, 5)              # from the smallest to the largest
print("SYNTHETIC: 400 trades, true cost 1 + 4 times the root of the size")
print("\nCost in basis points for a trade of")
print("                        1%     12%     40%   log-likelihood        slope")
curves = {}
for name, (bend, kind, factor) in models.items():
    x = bend(size)
    a_, b_, s_, height = fit_line(x, cost, kind)
    row = "".join(f"{a_ + b_ * bend(q):7.1f} " for q in [1, 12, 40])
    error = factor * s_ / np.sqrt(((x - x.mean())**2).sum())
    print(f"{name:20}{row}{height:12.1f}    {b_:6.2f} ± {error:.2f}")
    curves[name] = a_ + b_ * x
row = "".join(f"{1 + 4 * np.sqrt(q):7.1f} " for q in [1, 12, 40])
print(f"{'truth':20}{row}")

print("\nMiddle miss of each fifth of the trades, smallest trades first")
for name, curve in curves.items():
    row = [np.median(cost[g] - curve[g]) for g in groups]
    print(f"{name:20}" + "".join(f"{v:7.1f} " for v in row))

plt.plot(size, cost, "o", markersize=3, color="C1", alpha=0.5, label="Trades")
for (name, curve), style in zip(curves.items(), ["C0--", "C0-", "C2-"]):
    plt.plot(size[order], curve[order], style, label=name)
plt.ylim(-10, 40)
plt.xlabel("Size of the trade, % of the daily volume")
plt.ylabel("Cost, basis points")
plt.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "1.7/weighted",
  title: "Your turn: weighted_line",
  code: String.raw`import numpy as np


def weighted_line(x, y, s):
    """Height a and slope b of the most likely line, when the miss of
    point i is normal with its own known spread s[i]."""
    raise NotImplementedError


x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([10.0, 12.0, 14.0, 26.0])
s = np.array([1.0, 1.0, 1.0, 10.0])        # the last point is a rough guess
a, b = weighted_line(x, y, s)
print(f"{a:.3f} + {b:.3f} x")`,
  check: String.raw`import numpy as np
x = np.array([1.0, 2.0, 3.0, 4.0]); y = np.array([10.0, 12.0, 14.0, 26.0]); s = np.array([1.0, 1.0, 1.0, 10.0])
out = weighted_line(x, y, s)
expect(out is not None, "weighted_line gives nothing back. Does it end with a return line?")
expect(len(out) == 2, "Return two numbers: the height a and the slope b.")
a, b = float(out[0]), float(out[1])
def line(w, ws=None):
    ws = w if ws is None else ws
    mx, my = (ws * x).sum() / ws.sum(), (ws * y).sum() / ws.sum()
    k = (w * (x - mx) * (y - my)).sum() / (w * (x - mx) ** 2).sum()
    return my - k * mx, k
right = line(1 / s**2)
def same(p): return abs(a - p[0]) < 1e-6 and abs(b - p[1]) < 1e-6
expect(not same(right[::-1]), "You have the right numbers in the wrong order. Return the height a first, then the slope b.")
expect(not same(line(np.ones(4))), "This is the ordinary line. All points count the same, and the rough last point pulls the slope up. Where do the spreads s come in?")
expect(not same(line(1 / s)), "You used the weights 1/s. In the exponent of the bell curve the miss is divided by s and then squared.")
expect(not same(line(s)) and not same(line(s**2)), "A large spread should make a point count less. Your weights grow with s.")
expect(not same(line(1 / s**2, np.ones(4))), "The weights are right in the sums, but the two averages must be weighted too.")
expect(abs(a - right[0]) < 1e-6 and abs(b - right[1]) < 1e-6, f"The line should be {right[0]:.4f} + {right[1]:.4f} x. Yours is {a:.4f} + {b:.4f} x.")
t = weighted_line(np.array([0.0, 1.0, 2.0]), np.array([1.0, 3.0, 4.0]), np.array([2.0, 2.0, 2.0]))
expect(abs(t[0] - 7 / 6) < 1e-6 and abs(t[1] - 1.5) < 1e-6, "With equal spreads the answer should be the ordinary line of problem 1.")`,
  solution: String.raw`import numpy as np


def weighted_line(x, y, s):
    """Height a and slope b of the most likely line, when the miss of
    point i is normal with its own known spread s[i]."""
    w = 1 / s**2
    mx = (w * x).sum() / w.sum()
    my = (w * y).sum() / w.sum()
    b = (w * (x - mx) * (y - my)).sum() / (w * (x - mx)**2).sum()
    return my - b * mx, b


x = np.array([1.0, 2.0, 3.0, 4.0])
y = np.array([10.0, 12.0, 14.0, 26.0])
s = np.array([1.0, 1.0, 1.0, 10.0])        # the last point is a rough guess
a, b = weighted_line(x, y, s)
print(f"{a:.3f} + {b:.3f} x")`,
};

export const cells = { bills, check, sensitivity, fit, exercise };
