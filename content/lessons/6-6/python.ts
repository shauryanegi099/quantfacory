import type { Cell } from "@/lib/python/types";

const touch: Cell = {
  id: "6.6/touch",
  title: "Ended below, touched, and seen",
  prints: ["exact 15.87%", "exact 31.73%", "Touched per path that ended below: 2.0"],
  code: String.raw`import numpy as np
from scipy.special import ndtr                 # normal distribution function

def quarters(barrier, looks=63, spread=10.0, paths=100_000, seed=66):
    """Prices from 100 without a drift, over one quarter. Return three
    answers for each: ended below, seen below at a look, touched at all."""
    rng = np.random.default_rng(seed=seed)
    step = spread / np.sqrt(looks)
    S = np.full(paths, 100.0)
    seen = np.zeros(paths, dtype=bool)
    untouched = np.ones(paths)                 # chance of no touch so far
    for _ in range(looks):
        new = S + step * rng.standard_normal(paths)
        seen |= new <= barrier
        # between two looks, both above the barrier: the bridge formula
        a, b = np.maximum(S - barrier, 0), np.maximum(new - barrier, 0)
        untouched *= 1 - np.exp(-2 * a * b / step**2)
        S = new
    touched = rng.random(paths) > untouched
    return S <= barrier, seen, touched

below, seen, touched = quarters(barrier=90.0)
z = (100 - 90) / 10                            # distance in typical moves
print(f"Ended below 90     {below.mean():7.2%}   exact {ndtr(-z):.2%}")
print(f"Touched 90         {touched.mean():7.2%}   exact {2 * ndtr(-z):.2%}")
print(f"Seen at 63 looks   {seen.mean():7.2%}")
print(f"\nTouched per path that ended below: "
      f"{touched.sum() / below.sum():.2f}")
missed = 1 - seen.sum() / touched.sum()
print(f"Of 100 touches, the looks miss {100 * missed:.0f}")`,
};

const check: Cell = {
  id: "6.6/check",
  title: "How long until the station is full or empty?",
  prints: ["Largest error in standard errors", "All within 3: True"],
  code: String.raw`import numpy as np
from scipy.special import ndtr

rng = np.random.default_rng(seed=15)

def exits(down, up, runs=6000, limit=10**9):
    """Steps of a fair walk until it is 'down' below or 'up' above its
    start, or until 'limit' steps. Also: did it reach the top first?"""
    x = np.zeros(runs, dtype=int)
    time = np.full(runs, limit)
    top = np.zeros(runs, dtype=bool)
    open_ = np.arange(runs)                    # runs that still go on
    for k in range(1, limit + 1):
        x[open_] += 2 * rng.integers(0, 2, len(open_)) - 1
        out = (x[open_] <= -down) | (x[open_] >= up)
        time[open_[out]] = k
        top[open_[out]] = x[open_[out]] >= up
        open_ = open_[~out]
        if len(open_) == 0:
            break
    return time, top

errors = []
def report(name, values, exact):
    se = values.std() / np.sqrt(len(values))
    errors.append(abs(values.mean() - exact) / se)
    print(f"{name:<32s}{values.mean():9.3f} {exact:9.3f} {errors[-1]:6.1f}")

print(" " * 32 + "   sample     exact  error/SE")
for down, up in [(10, 10), (20, 20), (10, 30)]:
    time, top = exits(down, up)
    report(f"-{down} to {up}: average steps", time, down * up)
    report(f"-{down} to {up}: top first", top, down / (down + up))

# one side only: the exact law of a walk is close to the Brownian one
time, _ = exits(10**6, 10, runs=4000, limit=4000)
for t in [220, 1000, 4000]:
    report(f"10 not reached before step {t}", time >= t,
           1 - 2 * ndtr(-10.0 / np.sqrt(t)))
print(f"\nLargest error in standard errors: {max(errors):.1f}")
print("All within 3:", max(errors) < 3)`,
};

const sensitivity: Cell = {
  id: "6.6/sensitivity",
  title: "What do the looks miss, and does the rule repair it?",
  prints: ["63", "31.7%", "28.4%"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy.special import ndtr

node, weight = np.polynomial.legendre.leggauss(500)

def seen_chance(z, looks):
    """Exact chance that one of the looks finds the path beyond z typical
    moves: carry the density of the paths not seen there so far."""
    low = -7.0
    x = low + (z - low) * (node + 1) / 2
    w = weight * (z - low) / 2
    s = 1 / np.sqrt(looks)
    bell = lambda d: np.exp(-d**2 / (2 * s**2)) / (s * np.sqrt(2 * np.pi))
    move = bell(x[:, None] - x[None, :]) * w
    density = bell(x)
    for _ in range(looks - 1):
        density = move @ density
    return 1 - w @ density

shift = 0.5826                                 # typical moves between looks
counts = [3, 13, 63, 252]
print("distance    looks     always     at looks    rule")
fig, ax = plt.subplots(figsize=(6.4, 3.8))
for z, colour in zip([0.5, 1.0, 2.0], ["C4", "C0", "C1"]):
    always = 2 * ndtr(-z)
    missed = []
    for n in counts:
        exact = seen_chance(z, n)
        rule = 2 * ndtr(-(z + shift / np.sqrt(n)))
        missed.append(1 - exact / always)
        print(f"{z:8.1f} {n:8d} {always:10.1%} {exact:12.1%} {rule:7.1%}")
    ax.loglog(counts, missed, "o-", color=colour, label=f"distance {z:g}")
ax.set(xlabel="Looks in the period", ylabel="Share of the touches missed")
ax.set_xticks(counts, counts)
ax.set_yticks([0.05, 0.1, 0.2, 0.4], ["5%", "10%", "20%", "40%"])
ax.minorticks_off()
ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "6.6/fit",
  title: "Volatility from the highest and lowest points of a day",
  prints: ["SYNTHETIC", "from closes", "with highs and lows"],
  code: String.raw`import numpy as np

# SYNTHETIC, not real prices: 250 days of log prices, each day seen 390
# times, with a true volatility of 20% a year and 250 trading days
rng = np.random.default_rng(seed=3)
days, looks, true = 250, 390, 0.20
step = true / np.sqrt(250 * looks)
path = np.cumsum(step * rng.standard_normal((days, looks)), axis=1)
close = path[:, -1]
high = np.maximum(path.max(axis=1), 0)         # the open counts as a look
low = np.minimum(path.min(axis=1), 0)

def yearly(daily_variance):
    return np.sqrt(250 * daily_variance.mean(axis=-1))

up = 0.5826 * step                             # what the looks miss on average
top, bottom = high + up, low - up
rows = {
    "from closes": close**2,
    "with highs and lows": high * (high - close) + low * (low - close),
    "the same, looks corrected": top * (top - close) + bottom * (bottom - close),
}
draws = rng.integers(0, days, size=(4000, days))
print(f"SYNTHETIC: {days} days, true volatility {true:.1%}")
for name, v in rows.items():
    a, b = np.quantile(yearly(v[draws]), [0.025, 0.975])
    print(f"{name:<27s}{yearly(v):6.1%}   95% range {a:.1%} to {b:.1%}")

print("\nThe model says: the high and the size of the close have one law")
for q in [0.1, 0.5, 0.9]:
    h, c = np.quantile(high, q), np.quantile(np.abs(close), q)
    print(f"  quantile {q:.0%}:  high {h:7.3%}   size of close {c:7.3%}")`,
};

const chance: Cell = {
  id: "6.6/chance",
  title: "Your turn: the chance of a touch",
  prints: [],
  code: String.raw`import numpy as np
from scipy.special import ndtr

def touch_chance(distance, spread, looks=None):
    """Chance that a price without a drift touches a level.

    distance: how far the level is from the price now, above 0
    spread: standard deviation of the price change over the period
    looks: how often somebody looks, evenly spaced. None: all the time.
    With looks, move the level away by 0.5826 typical moves
    between two looks."""
    raise NotImplementedError

print(touch_chance(10, 10), touch_chance(10, 10, looks=63))`,
  check: String.raw`p = touch_chance(10, 10)
expect(abs(p - 0.158655) > 1e-3, "That is the chance to END beyond the level. A path touches it twice as often.")
expect(abs(p - 1.682689) > 1e-3, "A chance above 1. Use the tail beyond the level, ndtr(-z), and not ndtr(z).")
expect(close(p, 0.317311, 1e-5), "For a level one typical move away the chance is 2 times ndtr(-1), about 0.3173.")
expect(close(touch_chance(3, 2), 0.133614, 1e-5), "Right when distance and spread are equal, wrong for a distance of 3 and a spread of 2. Measure the distance in typical moves: distance / spread.")
q = touch_chance(10, 10, looks=63)
expect(abs(q - 0.35431) > 2e-3, "The level moves AWAY from the price. Looking less often must lower the chance.")
expect(abs(q - 0.317311) > 1e-3, "With looks=63 the chance must be lower than with looking all the time.")
expect(close(q, 0.283092, 2e-4), "The shift for 63 looks has the wrong size. One look covers spread / sqrt(looks), and the level moves by 0.5826 of that.")
expect(abs(touch_chance(3, 2, looks=13) - 0.0964) < 5e-4, "The typical move between two looks is spread / sqrt(looks).")
expect(touch_chance(10, 10, looks=10**8) - p < 1e-9 and p - touch_chance(10, 10, looks=10**8) < 1e-3, "With very many looks the answer must approach the one for looking all the time.")`,
  solution: String.raw`import numpy as np
from scipy.special import ndtr

def touch_chance(distance, spread, looks=None):
    if looks is not None:
        distance = distance + 0.5826 * spread / np.sqrt(looks)
    return 2 * ndtr(-distance / spread)`,
};

export const cells = { touch, check, sensitivity, fit, chance };
