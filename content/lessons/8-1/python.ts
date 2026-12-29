import type { Cell } from "@/lib/python/types";

const herd: Cell = {
  id: "8.1/herd",
  title: "How many deer should the island plan for?",
  prints: ["Without luck, after 100 years: 1000", "The formula says: 775", "below 200"],
  code: String.raw`import numpy as np

def herds(years, start=400, r=0.2, K=1000, sigma=0.3, n=4000, seed=81):
    """Follow the rule in monthly steps. Row = month, column = herd."""
    rng = np.random.default_rng(seed=seed)
    h = 1 / 12                                    # one month, in years
    X = np.full(n, float(start))
    path = [X]
    for _ in range(round(years / h)):
        push = r * X * (1 - X / K)                # deer per year, on average
        luck = sigma * X                          # size of the luck
        dB = rng.normal(0, np.sqrt(h), n)         # the noise of this month
        X = X + push * h + luck * dB
        path.append(X)
    return np.array(path)

calm = herds(100, sigma=0.0, n=1)
path = herds(100)
late = path[12 * 60:]                             # years 60 to 100
lowest = path[:12 * 20 + 1].min(axis=0)           # in the first 20 years
print(f"Without luck, after 100 years: {calm[-1, 0]:.0f}")
print(f"With luck, average of years 60 to 100: {late.mean():.0f}")
print(f"The formula says: {1000 * (1 - 0.3**2 / (2 * 0.2)):.0f}")
print(f"Herds that fall below 200 in 20 years: {(lowest < 200).mean():.0%}")`,
};

const check: Cell = {
  id: "8.1/check",
  title: "Does the path settle when the steps get finer?",
  prints: ["The herd, against its exact solution", "Halving the steps again and again", "4096"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=18)
n, fine = 500, 4096
noise = rng.normal(0, np.sqrt(1 / fine), (n, fine))     # time from 0 to 1

def follow_herd(moves, T=20):
    X, h = np.full(n, 400.0), T / moves.shape[1]
    for dB in np.sqrt(T) * moves.T:                     # stretched to T years
        X = X + 0.2 * X * (1 - X / 1000) * h + 0.3 * X * dB
    return X

def follow_street(moves):
    X, path = np.zeros(n), []
    for dB in moves.T:
        X = X + np.where(X >= 0, 100, -100) * dB        # further, or closer
        path.append(X)
    return np.array(path)

def exact_herd(moves, T=20):
    """The solution from problem 5: free growth over 1 + what it eats."""
    h, B = T / fine, np.sqrt(T) * moves.cumsum(axis=1)
    t = h * np.arange(1, fine + 1)
    free = np.exp((0.2 - 0.3**2 / 2) * t + 0.3 * B)
    area = h * (free.sum(axis=1) - free[:, -1] / 2 + 1 / 2)
    return 400 * free[:, -1] / (1 + 0.2 * 400 / 1000 * area)

print("The herd, against its exact solution")
for steps in (64, 256, 1024, 4096):
    moves = noise.reshape(n, steps, -1).sum(axis=2)     # same noise, coarser
    gap = np.abs(follow_herd(moves) - exact_herd(noise))
    print(f"{steps:>6} steps: average error {gap.mean():5.1f} deer")

print("The street. Halving the steps again and again:")
before = follow_street(noise.reshape(n, 32, -1).sum(axis=2))
for steps in (64, 256, 1024, 4096):
    if steps > 64:
        before = follow_street(noise.reshape(n, steps // 2, -1).sum(axis=2))
    after = follow_street(noise.reshape(n, steps, -1).sum(axis=2))[1::2]
    move = np.abs(after - before).max(axis=0).mean()
    size = np.abs(np.abs(after) - np.abs(before)).max(axis=0).mean()
    side = (after * before > 0).mean()
    print(f"{steps:>6} steps: position moved {move:4.0f} m, "
          f"distance {size:4.1f} m, same side {side:.0%} of the time")`,
};

const sensitivity: Cell = {
  id: "8.1/sensitivity",
  title: "Which number of the rule matters most?",
  prints: ["long run", "below 200", "luck"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

base = {"r": 0.2, "K": 1000, "sigma": 0.3}
names = {"r": "growth", "K": "what the island feeds", "sigma": "luck"}

def risk(**inputs):
    """Share of herds that fall below 200 deer in 20 years."""
    return (herds(20, **inputs).min(axis=0) < 200).mean()

rows, spread = [], {}
for key, name in names.items():
    low, high = [dict(base, **{key: base[key] * f}) for f in (0.8, 1.2)]
    average = [p["K"] * (1 - p["sigma"]**2 / (2 * p["r"])) for p in (low, high)]
    danger = [100 * risk(**p) for p in (low, high)]
    rows.append([name, *average, *danger])
    spread[name] = danger
columns = ["input", "long run -20%", "+20%", "below 200 -20%", "+20% "]
print(pd.DataFrame(rows, columns=columns).round(1).to_string(index=False))

fig, axes = plt.subplots(1, 2, figsize=(9, 3.2), sharey=True)
now = [1000 * (1 - 0.3**2 / 0.4), 100 * risk(**base)]
titles = ["Average herd in the long run", "Herds below 200 in 20 years, %"]
for ax, columns, middle, title in zip(axes, [(1, 2), (3, 4)], now, titles):
    for row in rows:
        ends = [row[c] for c in columns]
        ax.plot(ends, [row[0]] * 2, color="C4", linewidth=6, alpha=0.4)
        ax.plot(ends[0], row[0], "o", color="C0")
        ax.plot(ends[1], row[0], "o", color="C1")
    ax.axvline(middle, color="C2")
    ax.set_xlabel(title)
axes[1].plot([], [], "o", color="C0", label="20% less")
axes[1].plot([], [], "o", color="C1", label="20% more")
axes[1].legend(loc="center right")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "8.1/fit",
  title: "Reading the rule from forty years of counts",
  prints: ["SYNTHETIC counts", "luck", "Largest surprise"],
  code: String.raw`import numpy as np
import matplotlib.pyplot as plt

# SYNTHETIC counts of a herd, one a year. They follow the rule with
# growth 0.2, room for 1000 and luck 0.3, and one thing the rule does not
# know: in the winter of year 18, six of ten deer die at once.
maker = np.random.default_rng(seed=5)
X, counts = 700.0, [700.0]
for week in range(1, 40 * 52 + 1):
    dB = maker.normal(0, np.sqrt(1 / 52))
    X = X + 0.2 * X * (1 - X / 1000) / 52 + 0.3 * X * dB
    if week == 18 * 52:
        X = 0.4 * X
    if week % 52 == 0:
        counts.append(X)
counts = np.array(counts)
print("SYNTHETIC counts: 40 years, truth 0.20, 1000, 0.30")

# Itô: d log X = (r - sigma^2/2 - r X/K) dt + sigma dB, a straight line in X
growth, size = np.diff(np.log(counts)), counts[:-1]
A = np.column_stack([np.ones(40), size])
line = np.linalg.solve(A.T @ A, A.T @ growth)
rest = growth - A @ line
sigma = np.sqrt(rest @ rest / 38)
error = sigma * np.sqrt(np.diag(np.linalg.inv(A.T @ A)))
r = line[0] + sigma**2 / 2
print(f"growth r: {r:.2f}, give or take {2 * error[0]:.2f}")
print(f"room K:   {-r / line[1]:.0f}")
print(f"luck:     {sigma:.2f}, give or take {2 * sigma / np.sqrt(76):.2f}")
worst = np.argmin(rest)
print(f"Largest surprise: year {worst + 1}, {rest[worst] / sigma:.1f} sd")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.6))
grid = np.linspace(size.min(), size.max(), 50)
G = np.column_stack([np.ones(50), grid])
cov = sigma**2 * np.linalg.inv(A.T @ A)
half = 2 * np.sqrt(np.sum((G @ cov) * G, axis=1))
axes[0].plot(size, growth, "o", color="C1", markersize=4)
axes[0].fill_between(grid, G @ line - half, G @ line + half, alpha=0.2)
axes[0].plot(grid, 0.155 - 0.0002 * grid, color="C2", label="truth")
axes[0].plot(grid, G @ line, color="C0", label="fitted")
axes[0].set_xlabel("Deer at the start of the year")
axes[0].set_ylabel("Growth of the logarithm")
axes[0].legend()
axes[1].bar(np.arange(1, 41), rest / sigma, color="C1")
axes[1].axhline(0, color="C3", linewidth=1)
axes[1].set_xlabel("Year")
axes[1].set_ylabel("What the rule leaves over, in sd")
plt.tight_layout()
plt.show()`,
};

const follow: Cell = {
  id: "8.1/follow",
  title: "Your turn: follow any rule",
  code: String.raw`import numpy as np

def follow(a, b, x0, dB, h):
    """Paths of dX = a(t, X) dt + b(t, X) dB in steps of length h.
    dB has one row for each path and one column for each step, and holds
    the Brownian moves. Give back an array with one column more than dB.
    Column 0 is x0."""
    raise NotImplementedError


# The volatility rule dv = v^3 dt + v^2 dB, from 20%, five years, daily
rng = np.random.default_rng(seed=82)
dB = rng.normal(0, np.sqrt(1 / 252), (1000, 5 * 252))
with np.errstate(all="ignore"):                  # let the numbers overflow
    v = follow(lambda t, x: x**3, lambda t, x: x**2, 0.2, dB, 1 / 252)
end = v[:, -1]
lost = ~np.isfinite(end)
print(f"Paths without a number at the end: {lost.sum()} of 1000")
print(f"Average of the others: {end[~lost].mean():.3f}")`,
  check: String.raw`import numpy as np
moves = np.array([[0.1, -0.2, 0.3], [0.0, 0.4, -0.1]])
out = follow(lambda t, x: 0 * x, lambda t, x: 0 * x + 1, 2.0, moves, 0.5)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape != (2, 3), "One column is missing. Column 0 holds the starting value, before any step.")
expect(out.shape == (2, 4), f"For 2 paths and 3 steps the result has 2 rows and 4 columns. Yours has the shape {out.shape}.")
expect(np.allclose(out[:, 0], 2.0), "Column 0 must hold the starting value x0.")
expect(not np.allclose(out[:, 1], 2 + np.sqrt(0.5) * moves[:, 0]), "The moves dB are already Brownian moves over a step. Do not multiply them by the square root of h again.")
expect(np.allclose(out[:, 1:], 2 + np.cumsum(moves, axis=1)), "With push 0 and luck 1, the path is x0 plus the sum of the moves so far. Yours is not.")
out = np.asarray(follow(lambda t, x: 0 * x + 3, lambda t, x: 0 * x, 0.0, moves, 0.5), dtype=float)
expect(not np.allclose(out[:, 1], 3.0), "The push is per unit of time. Multiply it by h.")
expect(np.allclose(out, [[0, 1.5, 3, 4.5]] * 2), "With push 3 and no luck, the path climbs by 1.5 in each step of 0.5. Yours does not.")
out = np.asarray(follow(lambda t, x: 0 * x + t, lambda t, x: 0 * x, 0.0, moves, 0.5), dtype=float)
expect(not np.allclose(out[0], [0, 0.5 * 0.5, 0.75, 1.5]), "You used the time at the end of each step. The rule reads the time at its beginning: 0, h, 2h.")
expect(np.allclose(out[0], [0, 0, 0.25, 0.75]), "The rule must be given the time at the beginning of each step: 0, h, 2h.")
out = np.asarray(follow(lambda t, x: x, lambda t, x: x, 1.0, moves, 0.5), dtype=float)
expect(np.allclose(out[0], [1, 1.6, 2.08, 3.744]), "Push and luck must both read the value at the beginning of the step, before anything is added.")`,
  solution: String.raw`import numpy as np

def follow(a, b, x0, dB, h):
    """Paths of dX = a(t, X) dt + b(t, X) dB in steps of length h.
    dB has one row for each path and one column for each step, and holds
    the Brownian moves. Give back an array with one column more than dB.
    Column 0 is x0."""
    paths, steps = dB.shape
    X = np.full((paths, steps + 1), float(x0))
    for k in range(steps):
        t, now = k * h, X[:, k]                  # known before the step
        X[:, k + 1] = now + a(t, now) * h + b(t, now) * dB[:, k]
    return X


# The volatility rule dv = v^3 dt + v^2 dB, from 20%, five years, daily
rng = np.random.default_rng(seed=82)
dB = rng.normal(0, np.sqrt(1 / 252), (1000, 5 * 252))
with np.errstate(all="ignore"):                  # let the numbers overflow
    v = follow(lambda t, x: x**3, lambda t, x: x**2, 0.2, dB, 1 / 252)
end = v[:, -1]
lost = ~np.isfinite(end)
print(f"Paths without a number at the end: {lost.sum()} of 1000")
print(f"Average of the others: {end[~lost].mean():.3f}")`,
};

export const cells = { herd, check, sensitivity, fit, follow };
