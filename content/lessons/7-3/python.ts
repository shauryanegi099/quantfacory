import type { Cell } from "@/lib/python/types";

const rules: Cell = {
  id: "7.3/rules",
  title: "Three desks, one price without direction",
  prints: ["-26   20,067   20,000", "-47   28,137   28,206", "14,421   14,098"],
  code: String.raw`import numpy as np

nu, T = 20.0, 1.0                   # spread of the price after a year, years
days, paths = 252, 10_000           # moves in a year, simulated years
h = T / days

rng = np.random.default_rng(seed=73)
dB = np.sqrt(h) * rng.standard_normal((paths, days))
B = np.cumsum(dB, axis=1) - dB      # the path BEFORE each move

# Shares held over each move. Each rule may use B, which is known by then.
positions = {
    "always 1,000 shares": np.full((paths, days), 1000.0),
    "0 or 2,000 shares": np.where(B > 0, 2000.0, 0.0),
    "1,000 for every move of 20": 1000 * B,
}

def gain(H):
    return (H * nu * dB).sum(axis=1)

def size_by_theory(H):
    """Root of the average of (position times nu) squared, over time."""
    return np.sqrt((H**2 * nu**2 * h).sum(axis=1).mean())

print(f"{'':28}{'average':>9}{'spread':>9}{'theory':>9}")
for name, H in positions.items():
    g = gain(H)
    print(f"{name:28}{g.mean():9,.0f}{g.std(ddof=1):9,.0f}"
          f"{size_by_theory(H):9,.0f}")`,
};

const check: Cell = {
  id: "7.3/check",
  title: "Are both theorems right, and where do they stop?",
  prints: ["average -0.2, square -0.3", "0 or 2,000 shares            10.2%", "average 30,445, typical size 38,825"],
  code: String.raw`# Check 1: average 0, and average square = theory, in standard errors
print("Check 1. Distance from the theory, in standard errors:")
for name, H in positions.items():
    g = gain(H)
    off_mean = g.mean() / (g.std(ddof=1) / np.sqrt(paths))
    # gain squared minus its variance so far: its average must be 0
    d = g**2 - (H**2 * nu**2 * h).sum(axis=1)
    off_size = d.mean() / (d.std(ddof=1) / np.sqrt(paths))
    print(f"  {name:28}average {off_mean:+.1f}, square {off_size:+.1f}")

# Check 2: a plan fixed in advance gives a normal gain, a random rule does not
t = np.arange(days) * h
plan = np.broadcast_to(1000 * t, (paths, days))
print("Check 2. Share of gains below minus one spread (normal: 15.9%):")
for name, H in (("plan 1,000 t", plan), *positions.items()):
    g = gain(H)
    print(f"  {name:28}{(g < -g.std(ddof=1)).mean():6.1%}")

# Check 3: let the rule know its own move, and both theorems fail
after = np.where(B + dB > 0, 2000.0, 0.0)
g = gain(after)
print(f"Check 3. Position read after the move: average {g.mean():,.0f}, "
      f"typical size {np.sqrt((g**2).mean()):,.0f}")
print(f"         For honest rules the theory says 0 and "
      f"{size_by_theory(after):,.0f}")`,
};

const sensitivity: Cell = {
  id: "7.3/sensitivity",
  title: "Same average position, different risk",
  prints: ["share of the time   0.5         28,660 28,284", "share of the time   0.1", "moves in a year"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def spread_of_gain(share=0.5, nu=20.0, days=252, paths=4_000):
    """Hold 1,000 / share for this share of the days, and nothing else."""
    rng = np.random.default_rng(seed=11)
    step = np.sqrt(1 / days) * rng.standard_normal((paths, days))
    on = rng.random((paths, days)) < share       # drawn before each move
    H = np.where(on, 1000 / share, 0.0)
    return (H * nu * step).sum(axis=1).std(ddof=1)

ranges = {
    "share of the time": ("share", [1, 0.5, 0.25, 0.1]),
    "spread of the price": ("nu", [10, 20, 40]),
    "moves in a year": ("days", [52, 252, 1000]),
}
rows = []
for name, (key, values) in ranges.items():
    for v in values:
        s = spread_of_gain(**{key: v})
        exact = 1000 * (v if key == "nu" else 20)
        exact = exact / np.sqrt(v if key == "share" else 0.5)
        rows.append([name, f"{v:g}", f"{s:,.0f}", f"{exact:,.0f}"])
print(pd.DataFrame(rows, columns=["input", "value", "spread of gain", "theory"])
      .to_string(index=False))

fig, ax = plt.subplots(figsize=(7, 3.6))
shares = np.linspace(0.05, 1, 200)
ax.plot(shares, 20 * 1000 / np.sqrt(shares), color="C2", label="Theory")
points = [1, 0.7, 0.5, 0.35, 0.25, 0.15, 0.1]
ax.plot(points, [spread_of_gain(p) for p in points], "o", color="C1",
        label="Simulated")
ax.axhline(20_000, color="C4", linestyle="--",
           label="If only the average position counted")
ax.set_xlabel("Share of the time with a position (average is 1,000 shares)")
ax.set_ylabel("Spread of a year's gain")
ax.set_ylim(0)
ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "7.3/fit",
  title: "How risky is this desk?",
  prints: ["SYNTHETIC", "True spread of a year:      37,556", "Position and price apart:   31,437", "38,108 ± 3,160"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC record of a desk over two years, so that we know the truth.
# Calm and wild days come in blocks. The desk holds more on wild days.
maker = np.random.default_rng(seed=731)
n = 504
wild = np.zeros(n, dtype=bool)
for i in range(1, n):
    stay = maker.random() < 0.97
    wild[i] = wild[i - 1] if stay else not wild[i - 1]
day_nu = np.where(wild, 2.0, 0.8)                 # spread of one day's move
held = np.where(wild, 1500.0, 500.0) * maker.uniform(0.7, 1.3, n)
move = day_nu * maker.standard_normal(n)
gains = held * move

def year(square):
    """Average square of a day's gain, turned into the spread of a year."""
    return np.sqrt(252 * np.mean(square))

def range95(square):
    """The same, with a range from the scatter of the daily squares."""
    se = np.std(square, ddof=1) / np.sqrt(len(square))
    s = year(square)
    return s, 1.96 * 252 * se / (2 * s)

print("SYNTHETIC desk, 504 days")
print(f"True spread of a year:     {year((held * day_nu)**2):7,.0f}")
apart = year(np.mean(held**2) * np.mean(move**2))
print(f"Position and price apart:  {apart:7,.0f}")
s, e = range95(gains**2)
print(f"Position times move:       {s:7,.0f} ± {e:,.0f}")

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
axes[0].plot(gains.cumsum(), color="C1")
axes[0].axhline(0, color="C3", linewidth=1)
axes[0].set_xlabel("Day")
axes[0].set_ylabel("Gain so far")
axes[1].plot((gains**2).cumsum(), color="C1", label="Squared gains, added up")
axes[1].plot((held**2 * np.mean(move**2)).cumsum(), color="C4", linestyle="--",
             label="One spread for all days")
axes[1].plot((held**2 * day_nu**2).cumsum(), color="C2", label="Truth")
axes[1].set_xlabel("Day")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const gainSd: Cell = {
  id: "7.3/gain-sd",
  title: "Your turn: gain_sd",
  code: String.raw`import numpy as np

def gain_sd(positions, nu, dt):
    """Standard deviation of the total gain, from the isometry.
    positions: one row per path, one column per move of length dt.
    nu: spread of the price after one unit of time."""
    raise NotImplementedError


# Four equally likely years with two half-years each
H = np.array([[1000, 2000], [1000, 2000], [1000, 0], [1000, 0]])
print(round(gain_sd(H, nu=20.0, dt=0.5)))`,
  check: String.raw`import numpy as np
P = np.array([[1.0, 3.0, 2.0], [1.0, 0.0, -4.0]])
out = gain_sd(P, 10.0, 0.25)          # squares: 14 and 17, average 15.5
expect(out is not None, "gain_sd gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number for all paths together. Yours has {np.size(out)}.")
right = 10 * np.sqrt(15.5 * 0.25)
expect(not close(out, right**2, 1e-6), "That is the variance. The standard deviation is its square root.")
expect(not close(out, 10 * np.sqrt(15.5), 1e-6), "Each squared position lasts for a time dt. Multiply by dt before the root.")
expect(not close(out, 10 * np.sqrt(15.5 / 3 * 0.25), 1e-6), "You averaged over time. Squared positions times dt are added up over time and averaged over paths.")
expect(not close(out, 10 * np.sqrt(31 * 0.25), 1e-6), "You added up over the paths as well. Take the average over the rows.")
m = P.mean(axis=0)
expect(not close(out, 10 * np.sqrt((m**2).sum() * 0.25), 1e-6), "You squared the average position. Square each position first, then average.")
expect(not close(out, right / 10, 1e-6), "The spread nu of the price is missing.")
expect(close(out, right, 1e-6), f"The squares add up to 14 and 17 on the two paths, 15.5 on average. That makes {right:.3f}. Yours is {float(out):.4g}.")
expect(close(gain_sd(np.full((3, 4), 2.0), 5.0, 1.0), 20, 1e-6), "Holding 2 units for 4 units of time with a spread of 5 must give 2 * 5 * 2 = 20.")`,
  solution: String.raw`import numpy as np

def gain_sd(positions, nu, dt):
    """Standard deviation of the total gain, from the isometry.
    positions: one row per path, one column per move of length dt.
    nu: spread of the price after one unit of time."""
    per_path = np.sum(positions**2, axis=1) * dt     # squares over time
    return nu * np.sqrt(np.mean(per_path))           # average over the paths


# Four equally likely years with two half-years each
H = np.array([[1000, 2000], [1000, 2000], [1000, 0], [1000, 0]])
print(round(gain_sd(H, nu=20.0, dt=0.5)))`,
};

export const cells = { rules, check, sensitivity, fit, gainSd };
