import type { Cell } from "@/lib/python/types";

const twoWays: Cell = {
  id: "8.5/two-ways",
  title: "One matrix, read forward and backward",
  prints: ["Forward, one start", "Backward, one level", "every step"],
  code: String.raw`import numpy as np

def rate_matrix(push, luck, x):
    """Generator on a grid. Row = where the path is, column = where it goes."""
    dx = x[1] - x[0]
    up = luck(x)**2 / (2 * dx**2) + push(x) / (2 * dx)
    down = luck(x)**2 / (2 * dx**2) - push(x) / (2 * dx)
    G = np.diag(up[:-1], 1) + np.diag(down[1:], -1)
    return G - np.diag(G.sum(axis=1))      # each row adds up to zero

# Variance of a share: dV = 2 (0.04 - V) dt + 0.4 sqrt(V) dB
kappa, theta, xi = 2.0, 0.04, 0.4
v = np.arange(0.002, 0.6, 0.004)           # middles of 150 cells
G = rate_matrix(lambda v: kappa * (theta - v), lambda v: xi * np.sqrt(v), v)

T = 0.25                                   # a quarter of a year
steps = int(1.1 * T * np.max(-G.diagonal()))
dt = T / steps

p = np.where(np.isclose(v, 0.09), 1.0, 0)  # all chance on one start
u = np.where(v > 0.12, 1.0, 0)             # the question: above 0.12?
for _ in range(steps):
    p = p + dt * (G.T @ p)                 # forward: every end
    u = u + dt * (G @ u)                   # backward: every start

print(f"Total chance after {steps} steps: {p.sum():.6f} (1 after every step)")
print("Forward, one start (0.09), chance to end above")
for level in (0.04, 0.08, 0.12, 0.16, 0.20):
    print(f"   {level:.2f}: {p[v > level].sum():.1%}")
print("Backward, one level (0.12), chance from the start")
for start in (0.018, 0.042, 0.090, 0.150):
    print(f"   {start:.3f}: {u[np.isclose(v, start)][0]:.1%}")`,
};

const check: Cell = {
  id: "8.5/check",
  title: "Against simulated paths, and against the long run",
  prints: ["exact draws", "All within 3 SE: True", "Long run"],
  code: String.raw`import numpy as np

# Exact draws of V after a quarter, from the recipe of lesson 8.4
rng = np.random.default_rng(seed=85)
n = 200_000
c = xi**2 * (1 - np.exp(-kappa * T)) / (4 * kappa)
V = c * rng.noncentral_chisquare(
    4 * kappa * theta / xi**2, 0.09 * np.exp(-kappa * T) / c, n)

good = True
print("above   equation   exact draws   difference")
for level in (0.04, 0.08, 0.12, 0.16, 0.20):
    a, b = p[v > level].sum(), np.mean(V > level)
    e = (a - b) / np.sqrt(b * (1 - b) / n)
    good = good and abs(e) < 3
    print(f"{level:.2f}  {a:9.2%}  {b:12.2%}  {e:+9.1f} SE")
print("All within 3 SE:", bool(good))

# Long run: solve "nothing changes", G.T @ q = 0, together with sum(q) = 1
A = np.vstack([G.T, np.ones(len(v))])
q = np.linalg.lstsq(A, np.append(np.zeros(len(v)), 1), rcond=None)[0]
for level in (0.04, 0.12, 0.20):
    print(f"Long run, above {level:.2f}: grid {q[v > level].sum():.2%}, "
          f"formula {np.exp(-level / theta):.2%}")`,
};

const sensitivity: Cell = {
  id: "8.5/sensitivity",
  title: "What moves the chance of a high variance?",
  prints: ["size of the luck", "start", "after a quarter"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy.linalg import expm

def chance_above(level=0.12, start=0.09, kappa=2.0, theta=0.04, xi=0.4):
    """Chance after a quarter and after two years, from one backward run."""
    v = np.arange(0.002, 0.72, 0.004)
    G = rate_matrix(lambda v: kappa * (theta - v),
                    lambda v: xi * np.sqrt(v), v)
    quarter = expm(0.25 * G)       # all the tiny steps of a quarter at once
    u, out = np.where(v > level, 1.0, 0), []
    for i in range(1, 9):
        u = quarter @ u
        if i in (1, 8):
            out.append(np.interp(start, v, u))
    return out

ranges = {
    "start": ("start", [0.02, 0.04, 0.06, 0.09, 0.12]),
    "speed of return": ("kappa", [1, 1.5, 2, 3, 4]),
    "usual level": ("theta", [0.03, 0.035, 0.04, 0.045, 0.05]),
    "size of the luck": ("xi", [0.2, 0.3, 0.4, 0.5, 0.55]),
}
fig, axes = plt.subplots(1, 4, figsize=(11, 3.2), sharey=True)
print("Chance that the variance is above 0.12")
print(f"{'input':<18}{'from':>7}{'to':>7}   after a quarter    after two years")
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    soon, late = np.array([chance_above(**{key: x}) for x in values]).T
    ax.plot(values, soon, "o-", color="C1", label="after a quarter")
    ax.plot(values, late, "s--", color="C0", label="after two years")
    ax.set_xlabel(name)
    print(f"{name:<18}{values[0]:>7}{values[-1]:>7}   "
          f"{soon[0]:6.1%} to {soon[-1]:5.1%}   "
          f"{late[0]:6.1%} to {late[-1]:5.1%}")
axes[0].set_ylabel("Chance to be above 0.12")
axes[0].legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "8.5/fit",
  title: "Which law does a record follow in the long run?",
  prints: ["SYNTHETIC", "power", "below 0.01", "above 0.12"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def records(n, years=12, seed=12):
    """SYNTHETIC daily variances. Truth: dV = 4(0.04 - V)dt + 1.414 V dB."""
    rng = np.random.default_rng(seed=seed)
    dt, y = 1 / 252, np.full(n, np.log(0.04))
    out = [y]
    for _ in range(252 * years):
        y = y + (4 * (0.04 * np.exp(-y) - 1) - 1) * dt
        y = y + np.sqrt(2 * dt) * rng.normal(0, 1, n)
        out.append(y)
    return np.exp(np.array(out))

def long_run_law(push, luck, v):
    q = 2 * push(v) / luck(v)**2
    area = np.append(0, np.cumsum((q[1:] + q[:-1]) / 2 * np.diff(v)))
    p = np.exp(area - area.max()) / luck(v)**2
    return p / np.sum((p[1:] + p[:-1]) / 2 * np.diff(v))

V = records(1, seed=1)[:, 0]
print("SYNTHETIC record of 12 years, one variance a day")
m, s = V.mean(), V.std()
moves2 = np.diff(V)**2 * 252                 # each estimates luck(V)^2
bins = np.quantile(V[:-1], np.linspace(0, 1, 11))
which = np.clip(np.searchsorted(bins, V[:-1]) - 1, 0, 9)
at = np.array([V[:-1][which == k].mean() for k in range(10)])
size = np.array([moves2[which == k].mean() for k in range(10)])
power, _ = np.polyfit(np.log(at), np.log(size), 1)
print(f"Mean {m:.3f}, sd {s:.3f}. Squared luck grows like V to the "
      f"power {power:.2f}")

w = np.linspace(0.0005, 1.5, 30_000)
kappa_fit = 4.0                              # it cancels: see the text
root = np.sqrt(2 * kappa_fit * s**2 / m)     # luck = root * sqrt(V)
full = np.sqrt(2 * kappa_fit * s**2 / (m**2 + s**2))      # luck = full * V
laws = {"luck like sqrt(V)": lambda v: root * np.sqrt(v),
        "luck like V": lambda v: full * v}
many = records(400, seed=13)
fig, ax = plt.subplots(figsize=(8, 3.6))
ax.hist(V, bins=80, range=(0, 0.2), density=True, color="C1", alpha=0.6,
        label="record")
print(f"{'':<20}below 0.01   above 0.12")
print(f"{'record':<20}{(V < 0.01).mean():10.1%}{(V > 0.12).mean():13.1%}")
for (name, luck), color in zip(laws.items(), ("C4", "C2")):
    p = long_run_law(lambda v: kappa_fit * (m - v), luck, w)
    ax.plot(w, p, color=color, label=name)
    share = lambda part: p[part].sum() * (w[1] - w[0])
    print(f"{name:<20}{share(w < 0.01):10.1%}{share(w > 0.12):13.1%}")
low, high = np.quantile((many > 0.12).mean(axis=0), [0.05, 0.95])
print(f"Other records of 12 years: above 0.12 for {low:.1%} to {high:.1%}")
ax.set_xlim(0, 0.2)
ax.set_ylim(0, 42)
ax.set_xlabel("Variance")
ax.set_yticks([])
ax.legend()
plt.tight_layout()
plt.show()`,
};

const longRun: Cell = {
  id: "8.5/long-run",
  title: "Your turn: the long-run density of any push and luck",
  code: String.raw`import numpy as np

def long_run(push, luck, x):
    """Stationary density of dX = push(X) dt + luck(X) dB on the grid x,
    for a path that loses nothing at the ends:
        p = C / luck^2 * exp( integral of 2 push / luck^2 ),
    with C chosen so that the area under p is 1."""
    raise NotImplementedError


# The deer of lesson 8.1
x = np.linspace(1, 6000, 60_000)
p = long_run(lambda x: 0.2 * x * (1 - x / 1000), lambda x: 0.3 * x, x)
dx = x[1] - x[0]
print(f"Average herd: {np.sum(x * p) * dx:.0f}")
print(f"Chance of fewer than 300 deer: {np.sum(p[x < 300]) * dx:.1%}")`,
  check: String.raw`import numpy as np
x = np.linspace(-6, 6, 4001)
dx = x[1] - x[0]
p = long_run(lambda x: 2.0 * (1.0 - x), lambda x: 1.2 + 0 * x, x)
expect(p is not None, "The function gives nothing back. Does it end with a return line?")
p = np.asarray(p, float)
expect(p.shape == x.shape, "Give back one number for each point of the grid.")
expect(np.all(np.isfinite(p)), "Some values are not finite. Subtract the largest exponent before you call np.exp.")
expect(abs(p.sum() * dx - 1) < 5e-3, f"The area under the density must be 1. Yours is {p.sum() * dx:.3f}. Divide by the sum of p times the grid step.")
mean = (x * p).sum() * dx
var = ((x - mean)**2 * p).sum() * dx
expect(abs(mean - 1) < 0.02, f"Pull towards 1: the mean must be 1. Yours is {mean:.3f}. Is the sign of the exponent right?")
expect(not abs(var - 0.72) < 0.02, "The spread is too wide. The exponent has 2 * push / luck^2, with the 2.")
expect(abs(var - 0.36) < 0.01, f"The variance must be luck^2 / (2 * 2) = 0.36. Yours is {var:.3f}.")
y = np.linspace(0.0005, 1.5, 6000)
dy = y[1] - y[0]
g = np.asarray(long_run(lambda v: 2 * (0.08 - v), lambda v: 0.4 * np.sqrt(v), y), float)
expect(np.all(np.isfinite(g)), "It works for constant luck and gives values that are not finite for luck 0.4 sqrt(v).")
m = (y * g).sum() * dy
expect(abs(m - 0.12) > 0.003, "The factor 1 / luck^2 in front is missing. It matters when the luck depends on the place.")
expect(abs(m - 0.08) < 0.002, f"With luck 0.4 sqrt(v) and pull towards 0.08 the mean must be 0.08. Yours is {m:.4f}.")`,
  solution: String.raw`import numpy as np

def long_run(push, luck, x):
    """Stationary density of dX = push(X) dt + luck(X) dB on the grid x,
    for a path that loses nothing at the ends:
        p = C / luck^2 * exp( integral of 2 push / luck^2 ),
    with C chosen so that the area under p is 1."""
    rate = 2 * push(x) / luck(x)**2
    steps = (rate[1:] + rate[:-1]) / 2 * np.diff(x)     # trapezoids
    exponent = np.append(0, np.cumsum(steps))
    p = np.exp(exponent - exponent.max()) / luck(x)**2  # no overflow
    return p / (np.sum(p) * (x[1] - x[0]))


# The deer of lesson 8.1
x = np.linspace(1, 6000, 60_000)
p = long_run(lambda x: 0.2 * x * (1 - x / 1000), lambda x: 0.3 * x, x)
dx = x[1] - x[0]
print(f"Average herd: {np.sum(x * p) * dx:.0f}")
print(f"Chance of fewer than 300 deer: {np.sum(p[x < 300]) * dx:.1%}")`,
};

export const cells = { twoWays, check, sensitivity, fit, longRun };
