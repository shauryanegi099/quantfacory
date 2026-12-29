import type { Cell } from "@/lib/python/types";

const alarm: Cell = {
  id: "6.3/alarm",
  title: "How often does a fixed speed limit fire on a calm day?",
  prints: ["8.49", "23.9%", "0.304%"],
  code: String.raw`import numpy as np
from scipy.stats import norm

sigma = 0.01                          # a typical move of one day: 1%
day = 360                             # minutes of trading in a day (assumed)
limit = 0.10                          # alarm above a speed of 10% a day

def typical_move(minutes):
    return sigma * np.sqrt(minutes / day)

def typical_speed(minutes):
    return typical_move(minutes) / (minutes / day)

def level(minutes, share=0.01):
    """Size of move that only this share of calm windows exceeds."""
    return norm.ppf(1 - share / 2) * typical_move(minutes)

windows = np.array([1, 5, 15, 60, 360])
fires = 2 * norm.sf(limit / typical_speed(windows))

print("window   typical    typical      limit of 10%    level for")
print("(min)    move       speed/day    fires in        1% of windows")
for m, share in zip(windows, fires):
    print(f"{m:4d}     {typical_move(m):.3%}     "
          f"{100 * typical_speed(m):5.2f}%       {share:7.1%}         "
          f"{level(m):.3%}")`,
};

const check: Cell = {
  id: "6.3/check",
  title: "Zoom into simulated days",
  prints: ["all within", "Average range of a path over 1"],
  code: String.raw`rng = np.random.default_rng(seed=63)
days = 4000
minute = sigma / np.sqrt(day) * rng.standard_normal((days, day))

# Check 1: the levels fire in 1% of the windows, whatever their length
worst = 0
for m in windows:
    blocks = minute.reshape(days, day // m, m).sum(axis=2).ravel()
    share = np.mean(np.abs(blocks) > level(m))
    error = np.sqrt(0.01 * 0.99 / len(blocks))
    worst = max(worst, abs(share - 0.01) / error)
    print(f"{m:3d} min: {share:.2%} of {len(blocks):7,d} windows, "
          f"{(share - 0.01) / error:+.1f} SE")
print(f"all within {worst:.1f} standard errors of 1%")

# Check 2: a path over a time h, stretched by 1 / sqrt(h), looks like
# a path over 1. Compare the average range, high minus low.
def average_range(h, paths=4000, points=2000):
    steps = np.sqrt(h / points) * rng.standard_normal((paths, points))
    B = steps.cumsum(axis=1)
    high = np.maximum(B.max(axis=1), 0)
    low = np.minimum(B.min(axis=1), 0)
    out = (high - low) / np.sqrt(h)
    return out.mean(), out.std() / np.sqrt(paths)

for h in (1, 0.01, 0.0001):
    r, error = average_range(h)
    print(f"Average range of a path over {h:g}, stretched: "
          f"{r:.3f} (SE {error:.3f})")
print(f"Exact, for a path seen at every moment: {np.sqrt(8 / np.pi):.3f}")`,
};

const sensitivity: Cell = {
  id: "6.3/sensitivity",
  title: "Which mistake spoils the alarm?",
  prints: ["exponent 0.4", "volatility 1.5%"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

z = norm.ppf(0.995)
m = np.geomspace(1, 360, 60)

def share_that_fires(minutes, exponent=0.5, true_sigma=sigma, base=60):
    """The level is right for 60 minutes and carried over by a power."""
    move = z * sigma * np.sqrt(base / day) * (minutes / base)**exponent
    return 2 * norm.sf(move / (true_sigma * np.sqrt(minutes / day)))

cases = {
    "as planned": {},
    "exponent 0.4": {"exponent": 0.4},
    "exponent 0.6": {"exponent": 0.6},
    "exponent 1 (speed limit)": {"exponent": 1.0},
    "volatility 1.5%": {"true_sigma": 0.015},
}
styles = ["C2-", "C0--", "C0:", "C1-", "C3-."]
for (name, args), style in zip(cases.items(), styles):
    plt.plot(m, 100 * share_that_fires(m, **args), style, label=name)
plt.xscale("log")
plt.xticks([1, 5, 15, 60, 360], ["1", "5", "15", "60", "360"])
plt.minorticks_off()
plt.ylim(0, 40)
plt.xlabel("Window, minutes")
plt.ylabel("Calm windows that fire, %")
plt.legend()
plt.show()

table = {name: [100 * share_that_fires(w, **args) for w in (1, 5, 60, 360)]
         for name, args in cases.items()}
print("Calm windows that fire, in %. Wanted: 1.")
print(pd.DataFrame(table, index=["1 min", "5 min", "1 h", "1 day"])
      .T.round(2).to_string())`,
};

const fit: Cell = {
  id: "6.3/fit",
  title: "A made-up year with six jumps",
  prints: ["SYNTHETIC", "Slope of the median move", "Largest"],
  code: String.raw`# SYNTHETIC, not a real market: 250 days of 360 minutes, volatility 1%
# a day, and six sudden jumps of 1.5% in one direction or the other.
maker = np.random.default_rng(seed=36)
year = sigma / np.sqrt(day) * maker.standard_normal((250, day))
where = maker.choice(250 * day, size=6, replace=False)
year.ravel()[where] += 0.015 * maker.choice([-1, 1], size=6)
print("SYNTHETIC: 250 days with six jumps of 1.5%")

sizes = np.array([1, 2, 3, 5, 10, 15, 20, 30, 40, 60, 90, 120, 180, 360])

def moves(days, m):
    return np.abs(days.reshape(len(days), day // m, m).sum(axis=2)).ravel()

def slope(days):
    medians = [np.median(moves(days, m)) for m in sizes]
    return np.polyfit(np.log(sizes), np.log(medians), 1)[0]

# Ten blocks of 25 days give the uncertainty of the slope
blocks = [slope(year[i:i + 25]) for i in range(0, 250, 25)]
error = np.std(blocks, ddof=1) / np.sqrt(10)
print(f"Slope of the median move against time, log scales: "
      f"{slope(year):.3f}, SE {error:.3f}")

counts = 250 * day / sizes
median = np.array([np.median(moves(year, m)) for m in sizes])
largest = np.array([moves(year, m).max() for m in sizes])
# In n calm windows, half of the time the largest move is below this
calm = norm.ppf((1 + 0.5**(1 / counts)) / 2) * typical_move(sizes)
for i in (0, 9, 13):
    print(f"Largest move in {sizes[i]:3d} min: {largest[i]:.2%}, "
          f"without jumps about {calm[i]:.2%}")

plt.loglog(sizes, 100 * median, "o", color="C1", label="median move")
plt.loglog(sizes, 100 * norm.ppf(0.75) * typical_move(sizes), color="C2",
           label="Brownian motion")
plt.loglog(sizes, 100 * largest, "s", color="C3", label="largest move")
plt.loglog(sizes, 100 * calm, color="C2")
plt.xlabel("Window, minutes")
plt.ylabel("Move, %")
plt.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "6.3/magnify",
  title: "Your turn: magnify",
  code: String.raw`import numpy as np

def magnify(path, c):
    """path: values of a Brownian path at equally spaced times on [0, 1],
    the first one at time 0. Return the first 1/c of it, stretched so
    that it has the law of a Brownian path on [0, 1] again."""
    raise NotImplementedError


print(magnify([0, 1, 2, 1, 0, -1, -2, -1, 0], 4))`,
  check: String.raw`import numpy as np
demo = [0.0, 1.0, 2.0, 1.0, 0.0, -1.0, -2.0, -1.0, 0.0]
out = magnify(demo, 4)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, float)
expect(out.ndim == 1 and len(out) > 0, "Return a list of heights, one for each time in the piece.")
expect(len(out) != 9, "You kept the whole path. Take only the part from time 0 to time 1/c.")
expect(len(out) != 2, "A path with 8 steps has 9 points. The first quarter has 2 steps, and so 3 points, with both ends.")
expect(len(out) == 3, f"With 8 steps and c = 4, the first quarter has 2 steps and 3 points. Yours has {len(out)}.")
same = lambda other: bool(np.allclose(out, other, atol=1e-9))
expect(not same([0, 4, 8]), "You stretched the height by c, as much as the time. The size of moves changes with the square root.")
expect(not same([0, 1, 2]), "The piece is right, but the height is not stretched. Its moves are too small for a path on [0, 1].")
expect(not same([0, 0.5, 1]), "You divided by the root of c. A shorter time has smaller moves, so they must be made larger.")
expect(same([0, 2, 4]), f"For c = 4 the points 0, 1, 2 must become 0, 2, 4. Yours are {np.round(out, 3).tolist()}.")
rng = np.random.default_rng(3)
long = np.concatenate([[0], np.cumsum(rng.standard_normal(1000)) / np.sqrt(1000)])
expect(np.allclose(magnify(long, 10), long[:101] * np.sqrt(10)), "It fails for 1,000 steps and c = 10: the piece must have 101 points, stretched by the root of 10.")`,
  solution: String.raw`import numpy as np

def magnify(path, c):
    """path: values of a Brownian path at equally spaced times on [0, 1],
    the first one at time 0. Return the first 1/c of it, stretched so
    that it has the law of a Brownian path on [0, 1] again."""
    path = np.asarray(path, float)
    steps = len(path) - 1                   # n + 1 points make n steps
    keep = round(steps / c)                 # steps in the first 1/c
    return path[:keep + 1] * np.sqrt(c)     # stretch by the root of c


print(magnify([0, 1, 2, 1, 0, -1, -2, -1, 0], 4))`,
};

export const cells = { alarm, check, sensitivity, fit, exercise };
