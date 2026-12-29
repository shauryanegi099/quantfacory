import type { Cell } from "@/lib/python/types";

const audit: Cell = {
  id: "14.4/audit",
  title: "Two curves, one of them harmful",
  prints: ["harmful", "smallest g"],
  code: String.raw`import numpy as np

T = 30 / 365
# a, b, rho, m, s
slices = {"calm":    (-0.0004, 0.040, -0.80, -0.04, 0.06),
          "harmful": (-0.0033, 0.065, -0.75, -0.07, 0.10)}

def svi(k, a, b, rho, m, s):
    """Total variance, its slope and its bend."""
    x = k - m
    root = np.sqrt(x**2 + s**2)
    return (a + b * (rho * x + root), b * (rho + x / root),
            b * s**2 / root**3)

def test_g(k, *p):
    w, slope, bend = svi(k, *p)
    return ((1 - k * slope / (2 * w))**2
            - slope**2 / 4 * (1 / w + 1 / 4) + bend / 2)

strikes = np.array([-0.10, -0.08, -0.06, -0.04, -0.02, 0, 0.02, 0.04])
seen = np.array([24.5, 21.4, 18.4, 15.6, 13.5, 12.1, 11.4, 11.2])
print("log(K/F)  " + "".join(f"{k:7.0%}" for k in strikes))
print("quotes    " + "".join(f"{v:7.1f}" for v in seen))

wide = np.linspace(-0.6, 0.4, 2001)
for name, p in slices.items():
    vols = 100 * np.sqrt(svi(strikes, *p)[0] / T)
    print(f"{name:10s}" + "".join(f"{v:7.1f}" for v in vols))
for name, (a, b, rho, m, s) in slices.items():
    g = test_g(wide, a, b, rho, m, s)
    print(f"{name:8s} smallest g {g.min():6.3f} at {wide[g.argmin()]:.0%},"
          f"  b(1 + |rho|) = {b * (1 + abs(rho)):.3f} (Lee allows 2)")
bad = wide[test_g(wide, *slices["harmful"]) < 0]
print(f"harmful: g is below 0 from {bad[0]:.1%} to {bad[-1]:.1%}")`,
};

const check: Cell = {
  id: "14.4/check",
  title: "Does the slice have a law?",
  prints: ["adds up to", "butterfly"],
  code: String.raw`F, D = 25_000, np.exp(-0.065 * T)
k = np.linspace(-8, 2, 100_001)
S = F * np.exp(k)

def density(p):
    """Density of log(S / F) that belongs to a slice."""
    w = svi(k, *p)[0]
    bell = np.exp(-(k + w / 2)**2 / (2 * w)) / np.sqrt(2 * np.pi * w)
    return test_g(k, *p) * bell

def put(K, law):
    """Discounted average payoff."""
    return D * np.trapezoid(np.maximum(K - S, 0) * law, k)

for name, p in slices.items():
    law = density(p)
    total = np.trapezoid(law, k)
    mean = np.trapezoid(law * S, k)
    print(f"{name}: adds up to {total:.4f}, mean {mean:.0f}, "
          f"negative part {np.trapezoid(np.minimum(law, 0), k):.4f}")
    for level in (19_000, 21_500):
        below = np.trapezoid(np.where(S < level, law, 0), k)
        print(f"   chance of ending below {level}: {below:.2%}")
    low, middle, high = (put(K, law) for K in (19_500, 20_500, 21_500))
    print(f"   puts 19,500 / 20,500 / 21,500: {low:.2f} {middle:.2f} {high:.2f},"
          f"  butterfly {low - 2 * middle + high:.2f}\n")`,
};

const sensitivity: Cell = {
  id: "14.4/sensitivity",
  title: "How much of the allowed area is harmless?",
  prints: ["largest harmless b"],
  code: String.raw`import matplotlib.pyplot as plt

# 12% at the forward, tilt -0.8, corner 4% below the forward. Three expiries.
rho, m = -0.8, -0.04
rounds, opens = np.linspace(0.01, 0.10, 19), np.linspace(0.002, 0.2, 100)
view = np.linspace(-1, 1, 401)[:, None]              # one column for every b

def largest(s, days):
    """Open the curve until the rule breaks. The level at the forward stays."""
    a = 0.12**2 * days / 365 - opens * (rho * (0 - m) + np.hypot(m, s))
    positive = a + opens * s * np.sqrt(1 - rho**2) > 0
    fine = positive & (test_g(view, a, opens, rho, m, s).min(axis=0) >= 0)
    return opens[np.argmin(fine) - 1]            # the last one before it breaks

for days, color in ((365, "C2"), (91, "C0"), (30, "C1")):
    limit = [largest(s, days) for s in rounds]
    plt.plot(rounds, limit, color=color, label=f"{days} days")
    print(f"{days:3d} days: largest harmless b at s = 0.02 is {limit[2]:.3f}, "
          f"at s = 0.06 {limit[10]:.3f}")

lee = 2 / (1 + abs(rho))
print(f"Lee's bound alone would allow {lee:.2f}, for every expiry and every s")
plt.axhline(lee, color="C4", linestyle="--", label="Lee's bound")
plt.yscale("log")
plt.xlabel("Roundness s")
plt.ylabel("Largest harmless b")
plt.ylim(0.015, 6)
plt.legend(ncols=2)
plt.show()`,
};

const fit: Cell = {
  id: "14.4/fit",
  title: "One set of numbers, several fits",
  prints: ["without a rule", "with a penalty"],
  code: String.raw`from scipy.optimize import least_squares

# SYNTHETIC: the calm slice, seen on three mornings. The market is the same,
# and every number is off by an error of 0.1 points.
rng = np.random.default_rng(seed=3)
truth = np.sqrt(svi(strikes, *slices["calm"])[0] / T)
mornings = truth + rng.normal(0, 0.001, (3, len(strikes)))

low = [-0.05, 0.001, -0.999, -0.3, 0.002]
high = [0.01, 1.0, 0.999, 0.2, 0.6]
start = (-0.0005, 0.05, -0.7, -0.05, 0.08)
grid = np.linspace(-0.5, 0.3, 81)

def miss(p, seen, penalty):
    """Distance to the numbers in points, and a price for g below 0."""
    gap = 100 * (np.sqrt(np.maximum(svi(strikes, *p)[0], 1e-9) / T) - seen)
    floor = p[0] + p[1] * p[4] * np.sqrt(1 - p[2]**2)
    return np.concatenate([gap, penalty * np.minimum(test_g(grid, *p), 0),
                           [1e5 * min(floor - 1e-5, 0)]])

for penalty in (0, 100):
    print("without a rule" if penalty == 0 else "\nwith a penalty for g < 0")
    print("      b    rho      m      s   typical miss  smallest g  at -30%")
    for seen in mornings:
        p = least_squares(miss, start, args=(seen, penalty), bounds=(low, high),
                          x_scale=[1e-3, 0.03, 0.3, 0.03, 0.05], ftol=1e-6).x
        gap = 100 * (np.sqrt(svi(strikes, *p)[0] / T) - seen)
        print(f"{p[1]:7.3f} {p[2]:6.2f} {p[3]:6.3f} {p[4]:6.3f} "
              f"{np.sqrt(np.mean(gap**2)):10.2f} {test_g(grid, *p).min():13.3f}"
              f" {100 * np.sqrt(svi(-0.3, *p)[0] / T):9.1f}")
print(f"\ntruth at -30%: "
      f"{100 * np.sqrt(svi(-0.3, *slices['calm'])[0] / T):.1f}")`,
};

const exercise: Cell = {
  id: "14.4/exercise",
  title: "Your turn: the test line without a formula for the curve",
  code: String.raw`import numpy as np

def test_line(k, w):
    """The line g for any curve of total variance, given as numbers.

    k: log(K / F), evenly spaced
    w: total implied variance at these k, all above 0

    Return g at all points except the first and the last. Use
      slope = (right neighbour - left neighbour) / (2 * step)
      bend  = (left neighbour - 2 * middle + right neighbour) / step**2
    """
    raise NotImplementedError

k = np.linspace(-0.2, 0.1, 7)
print(test_line(k, np.full(7, 0.0012)))            # a flat smile
print(test_line(k, 0.0012 + 0.1 * k**2))`,
  check: String.raw`k = np.linspace(-0.2, 0.1, 7)
g = np.asarray(test_line(k, np.full(7, 0.0012)), dtype=float)
expect(g.shape == (5,), f"Seven points have five inner ones, but you return the shape {g.shape}.")
expect(np.allclose(g, 1), "On a flat smile slope and bend are 0, and g is 1 everywhere.")
line = np.array([0.03, 0.02, 0.01])
g = np.asarray(test_line(np.array([-0.3, -0.2, -0.1]), line), dtype=float)
target = (1 - (-0.2) * (-0.1) / (2 * 0.02)) ** 2 - 0.01 / 4 * (1 / 0.02 + 0.25)
expect(close(g[0], target, 1e-9), f"At k = -0.2 with w = 0.02, slope -0.1 and no bend, g is {target:.4f}, but you return {g[0]:.4f}. Is k the one of the middle point, and does the slope cost 1/w + 1/4?")
g = np.asarray(test_line(np.array([-0.1, 0.0, 0.1]), np.array([0.02, 0.01, 0.02])), dtype=float)
expect(abs(g[0] - 2) < 1e-9, f"At k = 0 with slope 0 and bend 2, g is 1 + 2/2 = 2, but you return {g[0]}.")
k = np.linspace(-0.4, 0.2, 1201)
def curve(a, b, rho, m, s):
    return a + b * (rho * (k - m) + np.hypot(k - m, s))
g = np.asarray(test_line(k, curve(-0.0033, 0.065, -0.75, -0.07, 0.10)), dtype=float)
expect(abs(g.min() + 0.0387) < 0.001, f"For the harmful slice the smallest value is about -0.039, but you find {g.min():.4f}.")
g = np.asarray(test_line(k, curve(-0.0004, 0.04, -0.8, -0.04, 0.06)), dtype=float)
expect(g.min() > 0.03, "The calm slice has no value below 0.")`,
  solution: String.raw`import numpy as np

def test_line(k, w):
    k, w = np.asarray(k, dtype=float), np.asarray(w, dtype=float)
    step = k[1] - k[0]
    slope = (w[2:] - w[:-2]) / (2 * step)
    bend = (w[:-2] - 2 * w[1:-1] + w[2:]) / step**2
    k, w = k[1:-1], w[1:-1]
    return ((1 - k * slope / (2 * w))**2
            - slope**2 / 4 * (1 / w + 1 / 4) + bend / 2)`,
};

export const cells = { audit, check, sensitivity, fit, exercise };
