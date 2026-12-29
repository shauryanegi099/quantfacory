import type { Cell } from "@/lib/python/types";

const trade: Cell = {
  id: "8.3/trade",
  title: "Two gaps, equally wide: which one to trade?",
  prints: ["Fast gap", "Slow gap", "after 44 days"],
  code: String.raw`import numpy as np

def gap_paths(x0, kappa, sigma, days, n=40_000, seed=83, dt=1/252):
    """Exact daily paths of dX = -kappa X dt + sigma dB, one per column."""
    rng = np.random.default_rng(seed=seed)
    keep = np.exp(-kappa * dt)                    # share left after a day
    shock = sigma * np.sqrt((1 - keep**2) / (2 * kappa))
    X = np.full(n, float(x0))
    path = [X]
    for _ in range(days):
        X = keep * X + shock * rng.normal(0, 1, n)
        path.append(X)
    return np.array(path)

# Both have the long-run standard deviation 0.5 and stand at 1.0 today.
# Holding a position costs 0.0024 a day.
hold, cost = 44, 0.0024
for name, kappa, sigma in (("Fast gap", 8.0, 2.0), ("Slow gap", 1.0, 0.7071)):
    X = gap_paths(1.0, kappa, sigma, hold)
    gain = 1.0 - X[-1] - hold * cost
    print(f"{name}: long-run sd {sigma / np.sqrt(2 * kappa):.2f}, "
          f"half-life {252 * np.log(2) / kappa:.0f} days")
    print(f"   after {hold} days the average gap is {X[-1].mean():.2f}, "
          f"gain {gain.mean():+.2f}, loss in {(gain < 0).mean():.0%}")`,
};

const check: Cell = {
  id: "8.3/check",
  title: "Against the formulas, and with long steps",
  prints: ["All within 3 SE: True", "Rough step", "Exact step"],
  code: String.raw`import numpy as np

kappa, sigma, x0 = 8.0, 2.0, 1.0
X = gap_paths(x0, kappa, sigma, 126)
n, good = X.shape[1], True
print("  day   mean   exact   error      sd   exact   error")
for day in (5, 22, 63, 126):
    t = day / 252
    mean = x0 * np.exp(-kappa * t)
    sd = np.sqrt(sigma**2 / (2 * kappa) * (1 - np.exp(-2 * kappa * t)))
    e1 = (X[day].mean() - mean) / (sd / np.sqrt(n))
    e2 = (X[day].std() - sd) / (sd / np.sqrt(2 * n))
    good = good and abs(e1) < 3 and abs(e2) < 3
    print(f"{day:>5} {X[day].mean():6.3f}  {mean:6.3f} {e1:+5.1f} SE "
          f"{X[day].std():6.3f}  {sd:6.3f} {e2:+5.1f} SE")
print("All within 3 SE:", bool(good))

# Five years in steps of a quarter: exact step against rough step
rng = np.random.default_rng(seed=38)
dt, exact, rough = 0.25, np.ones(n), np.ones(n)
keep = np.exp(-kappa * dt)
for _ in range(20):
    Z = rng.normal(0, 1, n)
    exact = keep * exact + 0.5 * np.sqrt(1 - keep**2) * Z
    rough = rough - kappa * rough * dt + sigma * np.sqrt(dt) * Z
print(f"Exact step of a quarter: sd {exact.std():.2f}, should be 0.50")
print(f"Rough step of a quarter: sd {rough.std():.2f}, "
      f"it keeps {1 - kappa * dt:.0f} times the gap in each step")`,
};

const sensitivity: Cell = {
  id: "8.3/sensitivity",
  title: "What decides whether the trade pays?",
  prints: ["half-life", "luck", "average gain"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def result(x0=1.0, half_life=22.0, sigma=2.0, hold=44, cost=0.0024):
    X = gap_paths(x0, 252 * np.log(2) / half_life, sigma, hold, n=10_000)
    gain = x0 - X[-1] - hold * cost
    return gain.mean(), 100 * (gain < 0).mean()

ranges = {
    "half-life, days": ("half_life", [5, 11, 22, 44, 88, 175]),
    "luck sigma": ("sigma", [0.5, 1, 1.5, 2, 3, 4]),
    "gap at the start": ("x0", [0.25, 0.5, 0.75, 1, 1.25, 1.5]),
    "days held": ("hold", [5, 11, 22, 44, 88, 175]),
}
rows = []
fig, axes = plt.subplots(1, 4, figsize=(11, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    gain, loss = np.array([result(**{key: v}) for v in values]).T
    ax.plot(values, gain, "o-", color="C0", markersize=4)
    ax.axhline(0, color="C3", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], gain[0], gain[-1],
                 loss[0], loss[-1]])
axes[0].set_ylabel("Average gain after costs")
plt.tight_layout()
plt.show()
columns = ["input", "low", "high", "average gain at low", "at high",
           "loss % at low", "at high "]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "8.3/fit",
  title: "Measuring the speed of return",
  prints: ["SYNTHETIC", "first two years", "all three years", "No pull"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def speed(X, dt=1/252):
    """Regress each day on the day before. Slope -> speed of return."""
    a, b = X[:-1] - X[:-1].mean(axis=0), X[1:] - X[1:].mean(axis=0)
    slope = (a * b).sum(axis=0) / (a * a).sum(axis=0)
    return -np.log(np.minimum(slope, 1)) / dt

# SYNTHETIC gap, three years. Truth: speed 8 (half-life 22 days), level 0.
# After two years something happens, and the level moves to 1.5.
gap = gap_paths(0.0, 8.0, 2.0, 756, n=1, seed=3)[:, 0]
pull_up = 1 - np.exp(-8.0 * np.arange(1, 253) / 252)
gap[505:] += 1.5 * pull_up
print("SYNTHETIC gap, true speed 8, true half-life 22 days")
for name, part in (("first two years", gap[:505]), ("all three years", gap)):
    T = (len(part) - 1) / 252
    k = speed(part)
    print(f"{name}: speed {k:.1f}, give or take {2 * np.sqrt(2 * k / T):.1f}, "
          f"half-life {252 * np.log(2) / k:.0f} days")

# What do gaps without any pull show? 4,000 random walks of two years
steps = np.random.default_rng(seed=5).normal(0, 2 / np.sqrt(252), (505, 4000))
nothing = speed(steps.cumsum(axis=0))
found = speed(gap[:505])
print(f"No pull at all, two years: half of them show a half-life "
      f"below {252 * np.log(2) / np.median(nothing):.0f} days")
print(f"As fast as our gap: {(nothing >= found).mean():.1%} of them")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.4))
axes[0].plot(np.arange(757) / 252, gap, color="C1", linewidth=0.8)
axes[0].axhline(gap.mean(), color="C0", label="average of all years")
axes[0].plot([0, 2, 2, 3], [0, 0, 1.5, 1.5], color="C2", label="true level")
axes[0].set_xlabel("Years")
axes[0].set_ylabel("Gap")
axes[0].legend(loc="upper left")
axes[1].hist(nothing, bins=60, color="C4", label="no pull, two years")
axes[1].axvline(found, color="C1", label="our gap, two years")
axes[1].set_xlabel("Measured speed of return")
axes[1].set_yticks([])
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const yearly: Cell = {
  id: "8.3/yearly",
  title: "Your turn: from a regression to the model",
  code: String.raw`import numpy as np

def to_yearly(phi, s, dt):
    """A series sampled every dt years follows
        X[i+1] - level = phi * (X[i] - level) + s * Z.
    Give back three numbers: the speed kappa, the luck sigma, and the
    long-run standard deviation of X."""
    raise NotImplementedError


# The same gap, measured by two people
for name, phi, s, dt in (("daily ", 0.968753, 0.124015, 1 / 252),
                         ("weekly", 0.857404, 0.257322, 1 / 52)):
    kappa, sigma, width = to_yearly(phi, s, dt)
    print(f"{name}: kappa {kappa:.2f}, sigma {sigma:.2f}, sd {width:.3f}, "
          f"half-life {np.log(2) / kappa * 252:.0f} trading days")`,
  check: String.raw`import numpy as np
true_k, true_s = 3.0, 0.6
def sampled(dt):
    keep = np.exp(-true_k * dt)
    return keep, true_s * np.sqrt((1 - keep**2) / (2 * true_k))
phi, s = sampled(0.25)
out = to_yearly(phi, s, 0.25)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, "Give back three numbers: kappa, sigma and the long-run standard deviation.")
k, sig, width = [float(v) for v in out]
expect(not close(k, (1 - phi) / 0.25, 1e-6), "(1 - phi) / dt is right only for very short steps. The exact link is phi = exp(-kappa dt).")
expect(not close(k, -np.log(phi), 1e-6), "That is the speed per step. Divide by dt to get the speed per year.")
expect(not close(k, np.log(phi) / 0.25, 1e-6), "The sign is wrong. For phi below 1 the logarithm is negative, and kappa is positive.")
expect(close(k, true_k, 1e-6), f"For phi = {phi:.4f} and dt = 0.25 the speed is 3. Yours is {k:.4f}.")
expect(not close(width, s, 1e-6), "s is the size of one shock. The long-run variance is s^2 / (1 - phi^2).")
expect(not close(width, true_s**2 / (2 * true_k), 1e-6), "That is the long-run variance. Give back its square root.")
expect(close(width, true_s / np.sqrt(2 * true_k), 1e-6), f"The long-run standard deviation is s / sqrt(1 - phi^2) = {true_s / np.sqrt(2 * true_k):.4f}. Yours is {width:.4f}.")
expect(not close(sig, s / np.sqrt(0.25), 1e-6), "s / sqrt(dt) ignores that part of each shock is pulled back within the step. Use the long-run standard deviation: it equals sigma / sqrt(2 kappa).")
expect(close(sig, true_s, 1e-6), f"Sigma is 0.6 here. Yours is {sig:.4f}.")
k, sig, width = [float(v) for v in to_yearly(*sampled(1 / 252), 1 / 252)]
expect(close(k, true_k, 1e-6) and close(sig, true_s, 1e-6), "It works for quarters and fails for days. Does the function use dt everywhere?")`,
  solution: String.raw`import numpy as np

def to_yearly(phi, s, dt):
    """A series sampled every dt years follows
        X[i+1] - level = phi * (X[i] - level) + s * Z.
    Give back three numbers: the speed kappa, the luck sigma, and the
    long-run standard deviation of X."""
    kappa = -np.log(phi) / dt                    # from phi = exp(-kappa dt)
    width = s / np.sqrt(1 - phi**2)              # does not depend on dt
    sigma = width * np.sqrt(2 * kappa)   # since width = sigma / sqrt(2 kappa)
    return kappa, sigma, width


# The same gap, measured by two people
for name, phi, s, dt in (("daily ", 0.968753, 0.124015, 1 / 252),
                         ("weekly", 0.857404, 0.257322, 1 / 52)):
    kappa, sigma, width = to_yearly(phi, s, dt)
    print(f"{name}: kappa {kappa:.2f}, sigma {sigma:.2f}, sd {width:.3f}, "
          f"half-life {np.log(2) / kappa * 252:.0f} trading days")`,
};

export const cells = { trade, check, sensitivity, fit, yearly };
