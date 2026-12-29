import type { Cell } from "@/lib/python/types";

const price: Cell = {
  id: "6.7/price",
  title: "Twelve steps, with and without the bridge",
  prints: ["only the month ends", "month ends and bridges", "Investor pays:"],
  code: String.raw`import numpy as np

# Pays 100 after one year if the share never touches 80 on the way.
S0, barrier, pays, ask = 100, 80, 100, 76
r, vol, T = 0.03, 0.20, 1.0

def no_touch(steps, rng, paths=200_000, vol=vol):
    """Value today under Q: looking at the steps only, and with bridges.
    rng: the generator that draws the random numbers."""
    dt = T / steps
    x = np.full(paths, np.log(S0 / barrier))   # distance above it, as a log
    seen_ok = np.ones(paths, dtype=bool)
    safe = np.ones(paths)                      # chance of no touch in between
    for _ in range(steps):
        z = rng.standard_normal(paths)
        y = x + (r - vol**2 / 2) * dt + vol * np.sqrt(dt) * z
        seen_ok &= y > 0
        touched = np.exp(-2 * np.maximum(x, 0) * np.maximum(y, 0)
                         / (vol**2 * dt))
        safe *= 1 - touched
        x = y
    D = np.exp(-r * T)
    return D * pays * seen_ok, D * pays * safe

only_steps, bridged = no_touch(12, np.random.default_rng(seed=67))
for name, v in (("only the month ends", only_steps),
                ("month ends and bridges", bridged)):
    print(f"{name:24s}{v.mean():7.2f}  "
          f"(error {v.std() / np.sqrt(len(v)):.2f})")
print(f"Investor pays:          {ask:7.2f}")`,
};

const check: Cell = {
  id: "6.7/check",
  title: "One step for a whole year",
  prints: ["Exact chance of a touch: 0.2645", "1 step"],
  code: String.raw`from scipy.stats import norm

# A case with a known answer: no drift in the log price. Then the chance to
# touch a level is twice the chance to end beyond it (reflection, lesson 6.6).
rng = np.random.default_rng(seed=68)
a = np.log(S0 / barrier)
exact = 2 * norm.cdf(-a / vol)
print(f"Exact chance of a touch: {exact:.4f}")

for steps in (1, 12, 100):
    paths, dt = 100_000, T / steps
    x, safe = np.full(paths, a), np.ones(paths)
    seen = np.zeros(paths, dtype=bool)
    for _ in range(steps):
        y = x + vol * np.sqrt(dt) * rng.standard_normal(paths)
        seen |= y <= 0
        safe *= 1 - np.exp(-2 * np.maximum(x, 0) * np.maximum(y, 0)
                           / (vol**2 * dt))
        x = y
    print(f"{steps:3d} step{'s' if steps > 1 else ' '}  "
          f"with bridges {1 - safe.mean():.4f}   steps only {seen.mean():.4f}")`,
};

const sensitivity: Cell = {
  id: "6.7/sensitivity",
  title: "How many steps, and which volatility?",
  prints: ["steps only", "with bridges", "volatility 25%"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=69)
counts = [1, 4, 12, 52, 250]
runs = [no_touch(n, rng, paths=40_000) for n in counts]
print("steps a year ", "".join(f"{n:8d}" for n in counts))
print("steps only   ", "".join(f"{s.mean():8.2f}" for s, _ in runs))
print("with bridges ", "".join(f"{b.mean():8.2f}" for _, b in runs))

print()
for v in (0.15, 0.20, 0.25):
    print(f"volatility {v:.0%}: {no_touch(12, rng, 40_000, v)[1].mean():.2f}")

fig, ax = plt.subplots()
ax.plot(counts, [s.mean() for s, _ in runs], "o-", color="C1",
        label="Looking at the steps only")
ax.plot(counts, [b.mean() for _, b in runs], "o-", color="C0",
        label="With bridges")
ax.axhline(ask, color="C4", linestyle="--", label="Asked: 76")
ax.set_xscale("log")
ax.set_xticks(counts, counts)
ax.set_xlabel("Steps a year")
ax.set_ylabel("Value of the certificate")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "6.7/fit",
  title: "Closing prices against the lows of the day",
  prints: ["SYNTHETIC", "every day alike", "wild days"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC prices, not a real market: 2,500 days of 390 minutes, with one
# price every five seconds. In the first market every day has a volatility of
# 1.2%. In the second, one day in five is wild (2.2%), the others calm (0.77%).
maker = np.random.default_rng(seed=5)
days, ticks, below = 2500, 390 * 12, 0.02

def market(vols):
    """Close-to-close log returns and the lowest point of each day."""
    close, low = np.empty(days), np.empty(days)
    for d in range(days):
        move = maker.standard_normal(ticks) * vols[d] / np.sqrt(ticks)
        path = move.cumsum()
        close[d], low[d] = path[-1], path.min()
    return close, low

def expected(close, vol):
    """Sum of the bridge chances: a touch 2% below, given both closes."""
    end = np.maximum(close + below, 0)
    return np.sum(np.exp(-2 * below * end / vol**2) * (end > 0))

one = np.full(days, 0.012)
wild = maker.random(days) < 0.2
mixed = np.where(wild, 0.022, 0.0077)

rows = {}
for name, vols, groups in (
    ("one volatility", one, {"every day alike": one > 0}),
    ("calm and wild", mixed, {"calm days": ~wild, "wild days": wild}),
):
    close, low = market(vols)
    for group, pick in groups.items():
        counted = np.sum((low[pick] <= -below) & (close[pick] > -below))
        rows[group] = (counted, expected(close[pick], close.std()),
                       expected(close[pick], vols[pick]))

print("SYNTHETIC: days that touched a level 2% under the last close,")
print("and closed above it")
print("                  counted   bridges,   bridges,")
print("                            one vol.   right vol.")
for group, (c, b, right) in rows.items():
    print(f"{group:16s}{c:9d}{b:10.0f}{right:12.0f}")

fig, ax = plt.subplots()
labels = ("Counted in the lows", "Bridges, one volatility",
          "Bridges, right volatility each day")
for k, (label, color) in enumerate(zip(labels, ("C1", "C0", "C2"))):
    ax.bar(np.arange(3) + 0.27 * (k - 1), [v[k] for v in rows.values()],
           0.25, color=color, label=label)
ax.set_xticks(range(3), list(rows))
ax.set_ylim(0, 190)
ax.set_ylabel("Hidden touches in 2,500 days")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "6.7/exercise",
  title: "Your turn: add_midpoints",
  code: String.raw`import numpy as np

def add_midpoints(path, h, z):
    """One round of Levy's construction. path holds the values of a standard
    Brownian path at times that are h apart. z holds one standard normal
    number for each gap. Gives back the path with all midpoints put in."""
    raise NotImplementedError


rng = np.random.default_rng(seed=1)
path = np.array([0.0, rng.standard_normal()])       # start and end
for level in range(10):
    path = add_midpoints(path, 0.5**level, rng.standard_normal(2**level))
print(len(path), "points, end at", path[-1].round(3))
print("Sum of the squared moves:", np.sum(np.diff(path) ** 2).round(2))`,
  check: String.raw`import numpy as np
path, z = np.array([0.0, 2.0, 1.0]), np.array([1.0, -2.0])
out = add_midpoints(path, 9.0, z)
expect(out is not None, "add_midpoints gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.size != 2, "You gave back the midpoints alone. The old points must stay in the list, with the new ones between them.")
expect(out.size == 5, f"Three points have two gaps, so five points should come back. Yours has {out.size}.")
expect(np.abs(out[::2] - path).max() < 1e-12, "The old points must not move. They belong at the places 0, 2, 4 and so on.")
mid = out[1::2]
expect(np.abs(mid - np.array([1.0, 1.5])).max() > 1e-12, "Your midpoints lie on the straight lines. Add the random part.")
def spread_is(s):
    return np.abs(mid - np.array([1.0 + s, 1.5 - 2 * s])).max() < 1e-9
expect(not spread_is(9 / 4), "Your spread is h/4. That is the variance of a midpoint. The spread is its square root.")
expect(not spread_is(9), "Your spread is h itself. The variance of a midpoint is h/4, and the spread is the square root of that.")
expect(not spread_is(3), "Your spread is the square root of h. For a midpoint the variance is h/4, so the spread is half of that.")
expect(not spread_is(4.5 ** 0.5), "Your variance is h/2. That is right when only the left point is known. The right point halves it once more, to h/4.")
expect(spread_is(1.5), f"For the path 0, 2, 1 with h = 9 and z = 1, -2 the midpoints are 2.5 and -1.5. Yours are {mid.round(3)}.")
one = add_midpoints(np.array([0.0, 1.0]), 1.0, np.array([0.0]))
expect(np.abs(np.asarray(one) - np.array([0, 0.5, 1])).max() < 1e-12, "It fails for a path with one gap.")
rng = np.random.default_rng(0)
many = np.array([add_midpoints(np.array([0.0, 0.0]), 0.25, rng.standard_normal(1))[1] for _ in range(4000)])
expect(abs(many.std() - 0.25) < 0.02, f"For h = 0.25 the spread of a midpoint is 0.25. Yours is {many.std():.3f}.")`,
  solution: String.raw`import numpy as np

def add_midpoints(path, h, z):
    """One round of Levy's construction. path holds the values of a standard
    Brownian path at times that are h apart. z holds one standard normal
    number for each gap. Gives back the path with all midpoints put in."""
    path = np.asarray(path, dtype=float)
    out = np.empty(2 * len(path) - 1)
    out[::2] = path                                       # old points stay
    out[1::2] = (path[:-1] + path[1:]) / 2 + np.sqrt(h) / 2 * np.asarray(z)
    return out


rng = np.random.default_rng(seed=1)
path = np.array([0.0, rng.standard_normal()])       # start and end
for level in range(10):
    path = add_midpoints(path, 0.5**level, rng.standard_normal(2**level))
print(len(path), "points, end at", path[-1].round(3))
print("Sum of the squared moves:", np.sum(np.diff(path) ** 2).round(2))`,
};

export const cells = { price, check, sensitivity, fit, exercise };
