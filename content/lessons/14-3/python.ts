import type { Cell } from "@/lib/python/types";

const rulers: Cell = {
  id: "14.3/rulers",
  title: "Which expiry has the steepest smile?",
  prints: ["one typical", "typical moves"],
  code: String.raw`import numpy as np
from scipy.interpolate import CubicSpline

# SYNTHETIC smiles of one made-up market, implied volatility in percent
k = np.arange(-10, 9, 2) / 100                       # log(K / F)
smiles = {
    7:  [18.84, 17.99, 17.07, 16.09, 15.03, 13.89, 12.76, 11.85, 11.41, 11.33],
    30: [18.41, 17.57, 16.68, 15.72, 14.69, 13.59, 12.50, 11.63, 11.20, 11.12],
    91: [17.41, 16.64, 15.83, 14.97, 14.08, 13.17, 12.29, 11.55, 11.05, 10.82],
}

def three_numbers(k, vol, days):
    """Level, skew and curvature at 0 and at one typical move to each side."""
    smile = CubicSpline(k, vol)
    level = smile(0)
    move = level / 100 * np.sqrt(days / 365)
    low, high = smile(-move), smile(move)
    return float(level), float(low - high), float((low + high) / 2 - level)

print("        one typical   3% below     skew over two")
print("days    move, %       minus ATM    typical moves   curvature")
for days, vol in smiles.items():
    level, skew, curvature = three_numbers(k, vol, days)
    below = float(CubicSpline(k, vol)(np.log(0.97))) - level
    move = level * np.sqrt(days / 365)
    print(f"{days:4d} {move:9.2f} {below:13.2f} {skew:14.2f} {curvature:13.2f}")`,
};

const check: Cell = {
  id: "14.3/check",
  title: "Making 30 days from 14 and 42",
  prints: ["volatility known in advance", "total variance"],
  code: String.raw`def at_30(vol14, vol42, line):
    """30 days from two expiries: a straight line in variance or in volatility."""
    share = (30 - 14) / (42 - 14)
    v14, v42 = np.asarray(vol14), np.asarray(vol42)
    if line == "volatility":
        return v14 + share * (v42 - v14)
    w14, w42 = v14**2 * 14, v42**2 * 42              # total variance
    return np.sqrt((w14 + share * (w42 - w14)) / 30)

# 1. Volatility known in advance: 16% for 14 days, then 12.88% a year
later = 12.88
exact = np.sqrt((16**2 * 14 + later**2 * 16) / 30)
vol42 = np.sqrt((16**2 * 14 + later**2 * 28) / 42)
print(f"volatility known in advance: 42 days at {vol42:.2f}%, "
      f"30 days exactly {exact:.2f}%")
print(f"   line in total variance {at_30(16, vol42, 'variance'):.2f}%,"
      f"  line in volatility {at_30(16, vol42, 'volatility'):.2f}%")

# 2. Two made-up markets (SYNTHETIC), where the 30-day smile is known
where = [-0.06, -0.03, 0.00, 0.03]                   # log(K / F)
tables = {"random volatility": ([16.95, 15.46, 13.80, 12.17],
                                [16.49, 15.05, 13.47, 11.95],
                                [16.68, 15.22, 13.59, 12.02]),
          "jumps": ([17.34, 14.20, 12.90, 12.51],
                    [14.53, 13.72, 13.20, 12.89],
                    [15.04, 13.80, 13.12, 12.77])}
print("\nerror at k =          ", "  ".join(f"{x:6.2f}" for x in where))
for name, (v14, v42, v30) in tables.items():
    for line in ("variance", "volatility"):
        error = at_30(v14, v42, line) - np.array(v30)
        print(f"{name:18s} {line:10s}", "  ".join(f"{e:+.2f}" for e in error))`,
};

const sensitivity: Cell = {
  id: "14.3/sensitivity",
  title: "What if the forward is a little wrong?",
  prints: ["forward 0.3% too high"],
  code: String.raw`import matplotlib.pyplot as plt

errors = np.linspace(-0.005, 0.005, 41)              # -0.5% to +0.5%
fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
print("forward 0.3% too high: change of level and skew, points")
for days, color in ((7, "C1"), (91, "C0")):
    # A forward that is too high makes every strike look lower than it is
    seen = np.array([three_numbers(k - e, smiles[days], days) for e in errors])
    right = np.array(three_numbers(k, smiles[days], days))
    change = seen - right
    axes[0].plot(100 * errors, change[:, 0], color=color, label=f"{days} days")
    axes[1].plot(100 * errors, change[:, 1], color=color, label=f"{days} days")
    level, skew, _ = np.array(three_numbers(k - 0.003, smiles[days], days))
    level, skew = level - right[0], skew - right[1]
    print(f"{days:4d} days   level {level:+.2f}   skew {skew:+.2f}")

for ax, name in zip(axes, ("level", "skew")):
    ax.axhline(0, color="C4", linewidth=1)
    ax.set_xlabel("Error in the forward, %")
    ax.set_ylabel(f"Change of the {name}, points")
    ax.set_ylim(-0.7, 0.7)
    ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "14.3/fit",
  title: "A date in a market where nothing happens",
  prints: ["SYNTHETIC", "nearest expiry", "fixed 30 days"],
  code: String.raw`# SYNTHETIC: 120 days in which nothing changes. The smile is fixed in
# k = log(K / F). Expiries every 30 days. Each quote is off by 0.15 points.
noise = np.random.default_rng(seed=143)
grid = np.linspace(-0.08, 0.08, 33)
truth = 13.5 - 50 * grid + 100 * grid**2

def noisy_smile():
    """A parabola through 33 quotes of one day and one expiry."""
    return np.polyfit(grid, truth + 0.15 * noise.standard_normal(33), 2)

def skew(variance, days):
    """Skew over two typical moves, from total variance as a function of k."""
    move = np.sqrt(variance(0.0)) / 100
    low, high = np.sqrt(variance(-move) / days), np.sqrt(variance(move) / days)
    return 365**0.5 * (low - high)

nearest, fixed = [], []
for day in range(120):
    left = 30 - day % 30                             # days to the nearest expiry
    one, two = noisy_smile(), noisy_smile()
    w1 = lambda x: np.polyval(one, x)**2 * left / 365
    w2 = lambda x: np.polyval(two, x)**2 * (left + 30) / 365
    w30 = lambda x: w1(x) + (30 - left) / 30 * (w2(x) - w1(x))
    nearest.append(skew(w1, left))
    fixed.append(skew(w30, 30))

print("SYNTHETIC: nothing happened. 15 days before and after a date:")
for date in (60, 75):
    for name, x in (("nearest expiry", nearest), ("fixed 30 days ", fixed)):
        before, after = np.array(x[date - 15:date]), np.array(x[date:date + 15])
        change = after.mean() - before.mean()
        error = np.sqrt((before.var(ddof=1) + after.var(ddof=1)) / 15)
        print(f"day {date}, {name}: change {change:+.2f} points, "
              f"{change / error:+.1f} standard errors")

plt.figure(figsize=(9, 3.6))
plt.plot(nearest, color="C1", label="nearest expiry")
plt.plot(fixed, color="C0", label="fixed 30 days")
for date in (60, 75):
    plt.axvline(date - 0.5, color="C4", linestyle="--")
plt.ylim(0)
plt.xlabel("Day")
plt.ylabel("Skew, points")
plt.legend(loc="lower left")
plt.show()`,
};

const between: Cell = {
  id: "14.3/between",
  title: "Your turn: vol_between",
  code: String.raw`import numpy as np

def vol_between(days1, vol1, days2, vol2):
    """The implied volatility up to days1 is vol1, up to days2 it is vol2.
    days1 < days2, and 0.16 means 16%. Return the volatility of the days in
    between that fits both prices. Return nan if there is none."""
    raise NotImplementedError


print(vol_between(14, 0.16, 42, 0.14))
print(vol_between(14, 0.20, 42, 0.11))`,
  check: String.raw`import numpy as np
import warnings
out = vol_between(14, 0.16, 42, 0.14)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = float(out)
right = np.sqrt((0.14**2 * 42 - 0.16**2 * 14) / 28)
expect(not close(out, (0.14 * 42 - 0.16 * 14) / 28, 1e-6), "You used volatilities where variances are needed. Square first, and take the root at the end.")
expect(not close(out, 0.15, 1e-6), "The average of the two volatilities is not the volatility in between. The 42 days contain the 14 days.")
expect(not close(out, right**2, 1e-6), "That is the variance per year in between. Take the root.")
expect(not close(out, np.sqrt(0.14**2 * 42 - 0.16**2 * 14), 1e-6), "That is the total variance in between. Divide by the number of days in between.")
expect(not close(out, np.sqrt((0.14**2 * 42 - 0.16**2 * 14) / 42), 1e-6), "Divide by the days in between, 28, not by all 42.")
expect(close(out, right, 1e-6), f"For 14 days at 16% and 42 days at 14% the answer is {right:.4f}. Yours is {out:.4f}.")
expect(close(float(vol_between(10, 0.2, 40, 0.2)), 0.2, 1e-9), "If both expiries have 20%, the days in between have 20% too.")
with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    none = vol_between(14, 0.20, 42, 0.11)
expect(none is not None and np.isscalar(none) and np.isreal(none), "When total variance falls, the difference is negative. Return nan for that case.")
expect(np.isnan(float(none)), "With 20% for 14 days and 11% for 42 days, the longer expiry holds less variance than the shorter one. No volatility fits. Return nan.")
expect(close(float(vol_between(10, 0.2, 40, 0.1)), 0.0, 1e-9), "10 days at 20% and 40 days at 10% hold the same variance. Then nothing moves in between, and the answer is 0, not nan.")`,
  solution: String.raw`import numpy as np

def vol_between(days1, vol1, days2, vol2):
    """The implied volatility up to days1 is vol1, up to days2 it is vol2.
    days1 < days2, and 0.16 means 16%. Return the volatility of the days in
    between that fits both prices. Return nan if there is none."""
    extra = vol2**2 * days2 - vol1**2 * days1       # variance in between
    if extra < -1e-12:                              # less for more time
        return np.nan
    return np.sqrt(max(extra, 0.0) / (days2 - days1))


print(vol_between(14, 0.16, 42, 0.14))
print(vol_between(14, 0.20, 42, 0.11))`,
};

export const cells = { rulers, check, sensitivity, fit, between };
