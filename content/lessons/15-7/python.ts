import type { Cell } from "@/lib/python/types";

const grid: Cell = {
  id: "15.7/grid",
  title: "Three equations at a time: implicit, Crank-Nicolson, early exercise",
  prints: ["European", "American", "explicit limit"],
  code: String.raw`import numpy as np

K, r = 100.0, 0.05


def solve3(low, mid, up, d, floor=None):
    """Solve low[i] x[i-1] + mid[i] x[i] + up[i] x[i+1] = d[i] for x.
    With a floor, x is held at or above it. This is right if the floor
    is reached at the lowest nodes only, as for a put."""
    n, mid, d = len(d), mid.tolist(), d.tolist()
    low, up = low.tolist(), up.tolist()
    for i in range(n - 2, -1, -1):              # from the top node down
        w = up[i] / mid[i + 1]
        mid[i] -= w * low[i + 1]
        d[i] -= w * d[i + 1]
    x = [0.0] * n
    for i in range(n):                          # and back up
        x[i] = (d[i] - (low[i] * x[i - 1] if i else 0)) / mid[i]
        if floor is not None:
            x[i] = max(x[i], floor[i])
    return np.array(x)


def plan(steps, theta=0.5, start=4, T=1.0, sigma=0.20):
    """Time steps from expiry back: (length, theta, volatility).
    The first steps are cut in half and made implicit."""
    dt = T / steps
    return ([(dt / 2, 1.0, sigma)] * start
            + [(dt, theta, sigma)] * (steps - start // 2))


def march(schedule, early="no", dx=0.01, reach=1.2):
    """A put on a grid of log prices. early: "no", "after" (the larger of
    value and payoff after each step) or "inside" (part of the solving).
    Gives the prices S, the values today and the exercise line."""
    n = int(round(reach / dx))
    S = K * np.exp(np.arange(-n, n + 1) * dx)
    pays = np.maximum(K - S, 0)
    V, tau, line = pays.copy(), 0.0, []
    for dt, theta, sigma in schedule:
        spread = dt * sigma**2 / (2 * dx**2)
        drift = dt * (r - sigma**2 / 2) / (2 * dx)
        a, c = spread - drift, spread + drift   # weights of the neighbours
        b = -2 * spread - r * dt
        tau += dt
        d = V.copy()                            # the part that is known
        d[1:-1] += (1 - theta) * (a * V[:-2] + b * V[1:-1] + c * V[2:])
        low, mid, up = (np.full(len(S), v) for v in
                        (-theta * a, 1 - theta * b, -theta * c))
        low[[0, -1]] = up[[0, -1]] = 0          # the edges are given
        mid[[0, -1]] = 1
        d[0] = K * np.exp(-r * tau) - S[0] if early == "no" else K - S[0]
        d[-1] = 0
        V = solve3(low, mid, up, d, pays if early == "inside" else None)
        if early == "after":
            V = np.maximum(V, pays)
        if early != "no":
            line.append(S[(V <= pays + 1e-9) & (S < K)].max())
    return S, V, np.array(line)


def middle(schedule, early="no", dx=0.01):
    V = march(schedule, early, dx)[1]
    return V[len(V) // 2]


steps = 40
print(f"{steps} time steps, explicit limit for this grid: "
      f"{int(np.ceil(0.2**2 / 0.01**2 + r))}")
print(f"European {middle(plan(steps)):.4f}   reference 5.5735")
print(f"American {middle(plan(steps), 'inside'):.4f}   reference 6.0904")`,
};

const check: Cell = {
  id: "15.7/check",
  title: "The solver, the orders, and three conditions",
  prints: ["All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=157)
good = True

# 1. The solver against a general one
n = 200
a, c, d = rng.uniform(-1, 0, (3, n))
full = np.diag(np.full(n, 2.5)) + np.diag(a[1:], -1) + np.diag(c[:-1], 1)
gap = np.abs(solve3(a, np.full(n, 2.5), c, d) - np.linalg.solve(full, d)).max()
print(f"three diagonals against a general solver: largest gap {gap:.1e}")
good &= gap < 1e-12

# 2. The error of the time steps alone: the same nodes, many steps
fine = middle(plan(1280))
print("\nEuropean put   implicit   before/now   Crank-Nicolson,   before/now")
print("time steps      error                  4 implicit halves")
last = None
for steps in (10, 20, 40, 80):
    now = (middle(plan(steps, theta=1.0)) - fine, middle(plan(steps)) - fine)
    ratios = [x / y for x, y in zip(last, now)] if last else [np.nan] * 2
    show = [f"{x:.1f}" if last else "" for x in ratios]
    print(f"{steps:10}{now[0]:+12.4f}{show[0]:>12}{now[1]:+18.5f}{show[1]:>13}")
    last = now
good &= abs(ratios[0] - 2) < 0.2 and abs(ratios[1] - 4) < 0.5

# 3. The three conditions of an American option, for one implicit step
S, before, _ = march(plan(20, 1.0, 0)[:-1], "inside")
S, V, _ = march(plan(20, 1.0, 0), "inside")
pays = np.maximum(K - S, 0)
dt, dx, m = 1 / 20, 0.01, r - 0.02
V_xx = (V[2:] - 2 * V[1:-1] + V[:-2]) / dx**2
V_x = (V[2:] - V[:-2]) / (2 * dx)
waiting = ((V - before)[1:-1] / dt - 0.02 * V_xx - m * V_x + r * V[1:-1])
over = (V - pays)[1:-1]
print("\nsmallest value less payoff   ", f"{over.min():.1e}")
print("smallest cost of waiting     ", f"{waiting.min():.1e}")
print("largest product of the two   ", f"{np.abs(over * waiting).max():.1e}")
good &= over.min() > -1e-9 and waiting.min() > -1e-7
good &= np.abs(over * waiting).max() < 1e-7
error = middle(plan(160), "inside") - 6.0904
print(f"\nAmerican put, 160 steps: error {error:+.4f}")
print("All passed:", bool(good and abs(error) < 0.005))`,
};

const sensitivity: Cell = {
  id: "15.7/sensitivity",
  title: "Wiggles, and where the maximum is taken",
  prints: ["gamma at 100", "inside"],
  code: String.raw`import matplotlib.pyplot as plt


def gamma(S, V):
    left, right = S[1:-1] - S[:-2], S[2:] - S[1:-1]
    return 2 * ((V[2:] - V[1:-1]) / right
                - (V[1:-1] - V[:-2]) / left) / (left + right)


schemes = {"Crank-Nicolson": (0.5, 0), "with 2 implicit halves": (0.5, 2),
           "with 4 implicit halves": (0.5, 4), "implicit": (1.0, 0)}
print("European, 20 steps        price at 100   gamma at 100")
fig, ax = plt.subplots()
for (name, how), color in zip(schemes.items(), ("C1", "C3", "C0", "C4")):
    S, V, _ = march(plan(20, *how))
    G = gamma(S, V)
    print(f"{name:24}{V[len(V) // 2]:12.4f}{G[len(G) // 2]:15.4f}")
    on = (S[1:-1] > 88) & (S[1:-1] < 114)
    if color in ("C1", "C0"):
        ax.plot(S[1:-1][on], G[on], color=color, label=name)
print(f"{'reference':24}{5.5735:12.4f}{0.01876:15.4f}")
ax.set_xlabel("Share price")
ax.set_ylabel("Gamma of the European put, 20 time steps")
ax.legend()
plt.show()

print("\nAmerican, error at 100   maximum after the step   inside the solving")
for steps in (10, 20, 40, 80, 160):
    after, inside = (middle(plan(steps), e) - 6.0904
                     for e in ("after", "inside"))
    print(f"{steps:4} steps{after:+30.4f}{inside:+21.4f}")`,
};

const fit: Cell = {
  id: "15.7/fit",
  title: "Weeks after a report",
  prints: ["SYNTHETIC", "calm days", "after a report"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC: three years of a share that reports every 63 days. On the five
# days after a report its volatility is 55%, on all other days 17%
rng = np.random.default_rng(seed=1571)
days = np.arange(756)
loud = (days % 63) < 5
sigma = np.where(loud, 0.55, 0.17)
moves = 0.0002 + sigma / np.sqrt(252) * rng.standard_normal(756)


def measure(x):
    v = x.std(ddof=1) * np.sqrt(252)
    return v, 1.96 * v / np.sqrt(2 * len(x))


one, calm, wild = measure(moves), measure(moves[~loud]), measure(moves[loud])
print("SYNTHETIC share, 756 days, 12 reports")
for name, (v, e) in (("all days", one), ("calm days", calm),
                     ("after a report", wild)):
    print(f"{name:16}{v:.3f} +- {e:.3f}")

# one year from today, the next report comes in 30 days
ahead = ((np.arange(252) - 30) % 63) < 5


def year(quiet, noisy):
    """One implicit step a day, from the last day back."""
    vols = np.where(ahead, noisy, quiet)[::-1]
    return [(1 / 252, 1.0, v) for v in vols]


def american(quiet, noisy):
    S, V, line = march(year(quiet, noisy), "inside")
    return V[len(V) // 2], line[::-1]


p1, line1 = american(one[0], one[0])
p2, line2 = american(calm[0], wild[0])
p3, _ = american(0.17, 0.55)
wide = np.hypot(american(calm[0] + calm[1], wild[0])[0] - p2,
                american(calm[0], wild[0] + wild[1])[0] - p2)
print(f"\nAmerican put: one volatility {p1:.2f},"
      f" two {p2:.2f} +- {wide:.2f}, truth {p3:.2f}")
for day in (20, 29, 36):
    print(f"day {day}: use it below {line1[day]:.0f} with one volatility,"
          f" below {line2[day]:.0f} with two")

fig, ax = plt.subplots()
ax.plot(line1, color="C1", label="one volatility")
ax.plot(line2, color="C0", label="calm days and report weeks")
for first in np.flatnonzero(np.diff(ahead.astype(int)) == 1):
    ax.axvspan(first + 1, first + 6, color="C4", alpha=0.3)
ax.set_xlabel("Trading day (grey: the five days after a report)")
ax.set_ylabel("Exercise line")
ax.legend()
plt.show()`,
};

const first: Cell = {
  id: "15.7/first",
  title: "Your turn: sweep",
  code: String.raw`import numpy as np


def sweep(x, low, mid, up, d, floor, omega=1.0):
    """One pass over the nodes 1, 2, ..., n-2 of the system
        low[i] x[i-1] + mid[i] x[i] + up[i] x[i+1] = d[i].
    At each node: solve its equation for x[i], with the newest values of both
    neighbours. Go omega times the way from the old value to this one. Then
    put the result back on the floor if it is below it.
    Change x in place and give it back. The first and last node stay."""
    raise NotImplementedError


# one implicit step of a quarter of a year for a put with strike 100
dt, dx, r, sigma = 0.25, 0.02, 0.05, 0.2
S = 100 * np.exp(np.arange(-60, 61) * dx)
pays = np.maximum(100 - S, 0)
spread, drift = dt * sigma**2 / 2 / dx**2, dt * (r - sigma**2 / 2) / 2 / dx
low, up = np.full(121, drift - spread), np.full(121, -spread - drift)
mid = np.full(121, 1 + 2 * spread + r * dt)
for omega in (1.0, 1.3, 1.6, 1.9):
    x, count, change = pays.copy(), 0, 1.0
    while change > 1e-6:
        old = x.copy()
        x = sweep(x, low, mid, up, pays, pays, omega)
        count, change = count + 1, np.abs(x - old).max()
    print(f"omega {omega}: {count:4} sweeps, value at 100: {x[60]:.4f}")`,
  check: String.raw`import numpy as np
n = 7
low, mid, up = np.full(n, -1.0), np.full(n, 3.0), np.full(n, -1.5)
d = np.array([1.0, 2.0, -4.0, 3.0, 1.0, 2.0, 0.5])
nofloor = np.full(n, -100.0)
start = np.array([1.0, 0.0, 2.0, -1.0, 0.0, 1.0, 0.5])
def right(x, fl, om, new=True, order=1):
    x = x.copy(); old = x.copy()
    for i in range(1, n - 1)[::order]:
        left = x[i - 1] if new else old[i - 1]
        y = (d[i] - low[i] * left - up[i] * x[i + 1]) / mid[i]
        x[i] = max(fl[i], x[i] + om * (y - x[i]))
    return x
out = sweep(start.copy(), low, mid, up, d, nofloor, 1.0)
expect(out is not None, "Give x back at the end.")
out = np.asarray(out, dtype=float)
expect(out.shape == (n,), "The result must have one value for each node.")
expect(close(out[0], start[0], 1e-12) and close(out[-1], start[-1], 1e-12), "The first and the last node must keep their values.")
expect(not np.allclose(out, right(start, nofloor, 1.0, new=False)), "You use the old value of the left neighbour. In a sweep each node already uses the new one.")
expect(not np.allclose(out, right(start, nofloor, 1.0, order=-1)), "You go from the top node down. Start at node 1 and go up.")
expect(np.allclose(out, right(start, nofloor, 1.0)), "Without a floor and with omega = 1 the values are wrong. Solve equation i for x[i]: subtract both neighbour terms from d[i] and divide by mid[i].")
out = np.asarray(sweep(start.copy(), low, mid, up, d, nofloor, 1.5), dtype=float)
expect(np.allclose(out, right(start, nofloor, 1.5)), "Wrong for omega = 1.5. The new value is old + omega * (solution - old).")
fl = np.array([0.0, 0.9, 0.2, 0.1, 0.8, 0.3, 0.0])
out = np.asarray(sweep(start.copy(), low, mid, up, d, fl, 1.0), dtype=float)
late = np.maximum(right(start, nofloor, 1.0), fl)
expect(not np.allclose(out[1:-1], late[1:-1]) or np.allclose(late, right(start, fl, 1.0)), "The floor comes too late. Put each node back on the floor before you go on to the next one.")
expect(np.allclose(out, right(start, fl, 1.0)), "Wrong with a floor. Each new value is the larger of the result and floor[i].")
out = np.asarray(sweep(start.copy(), low, mid, up, d, fl, 1.5), dtype=float)
expect(np.allclose(out, right(start, fl, 1.5)), "Wrong with a floor and omega = 1.5. First go omega times the way, then compare with the floor.")`,
  solution: String.raw`import numpy as np


def sweep(x, low, mid, up, d, floor, omega=1.0):
    """One projected sweep, in place."""
    for i in range(1, len(x) - 1):
        y = (d[i] - low[i] * x[i - 1] - up[i] * x[i + 1]) / mid[i]
        x[i] = max(floor[i], x[i] + omega * (y - x[i]))
    return x


# one implicit step of a quarter of a year for a put with strike 100
dt, dx, r, sigma = 0.25, 0.02, 0.05, 0.2
S = 100 * np.exp(np.arange(-60, 61) * dx)
pays = np.maximum(100 - S, 0)
spread, drift = dt * sigma**2 / 2 / dx**2, dt * (r - sigma**2 / 2) / 2 / dx
low, up = np.full(121, drift - spread), np.full(121, -spread - drift)
mid = np.full(121, 1 + 2 * spread + r * dt)
for omega in (1.0, 1.3, 1.6, 1.9):
    x, count, change = pays.copy(), 0, 1.0
    while change > 1e-6:
        old = x.copy()
        x = sweep(x, low, mid, up, pays, pays, omega)
        count, change = count + 1, np.abs(x - old).max()
    print(f"omega {omega}: {count:4} sweeps, value at 100: {x[60]:.4f}")`,
};

export const cells = { grid, check, sensitivity, fit, first };
