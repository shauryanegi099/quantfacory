import type { Cell } from "@/lib/python/types";

const charge: Cell = {
  id: "8.4/charge",
  title: "What is a year of variance worth?",
  prints: ["paths lost", "Naive steps", "Floor steps"],
  code: String.raw`import numpy as np

def simulate(v0, kappa, theta, xi, floor=True, steps=252, n=40_000, seed=84):
    """One year of dv = kappa (theta - v) dt + xi sqrt(v) dB, under Q.
    Gives back the average variance of each path and its last value."""
    rng = np.random.default_rng(seed=seed)
    dt = 1 / steps
    v, total = np.full(n, float(v0)), np.zeros(n)
    for _ in range(steps):
        seen = np.maximum(v, 0) if floor else v
        total += seen * dt
        with np.errstate(invalid="ignore"):       # the root of a negative
            luck = xi * np.sqrt(seen * dt)        # number becomes nan
        v = v + kappa * (theta - seen) * dt + luck * rng.normal(0, 1, n)
    return total, np.maximum(v, 0) if floor else v

# Volatility is 30% today and usually 20%. Pull 2 a year, luck 0.6.
now, kappa, theta, xi = 0.09, 2.0, 0.04, 0.6
for name, floor in (("Naive steps", False), ("Floor steps", True)):
    average, _ = simulate(now, kappa, theta, xi, floor)
    kept = average[np.isfinite(average)]
    fair = kept.mean()
    print(f"{name}: {1 - len(kept) / len(average):.0%} of the paths lost, "
          f"fair variance {fair:.4f}, a volatility of {np.sqrt(fair):.1%}")
print("Offered: 0.0750, a volatility of 27.4%")`,
};

const check: Cell = {
  id: "8.4/check",
  title: "Against three exact answers",
  prints: ["All within 3 SE: True", "average over the year", "below 0.01"],
  code: String.raw`import numpy as np
from scipy.stats import ncx2

now, kappa, theta, xi = 0.09, 2.0, 0.04, 0.6
average, last = simulate(now, kappa, theta, xi)
n, e = len(last), np.exp(-kappa)

fair = theta + (now - theta) * (1 - e) / kappa
mean = theta + (now - theta) * e
var = now * xi**2 / kappa * (e - e**2) + theta * xi**2 / (2 * kappa) * (1 - e)**2
c = xi**2 * (1 - e) / (4 * kappa)
low = ncx2.cdf(0.01 / c, 4 * kappa * theta / xi**2, now * e / c)

rows = [("average over the year", average.mean(), fair,
         average.std() / np.sqrt(n)),
        ("mean after a year", last.mean(), mean, np.sqrt(var / n)),
        ("share below 0.01", (last < 0.01).mean(), low,
         np.sqrt(low * (1 - low) / n))]
print(f"{'':<22} simulated   exact    error")
good = True
for name, found, exact, se in rows:
    good = good and abs(found - exact) < 3 * se
    print(f"{name:<22} {found:9.4f} {exact:7.4f} {(found - exact) / se:+5.1f} SE")
print(f"{'sd after a year':<22} {last.std():9.4f} {np.sqrt(var):7.4f}")
print("All within 3 SE:", bool(good))

print("Steps a year, and the fair variance they give:")
for steps in (12, 52, 252):
    found = simulate(now, kappa, theta, xi, steps=steps)[0].mean()
    print(f"{steps:>4} {found:.4f}, error {found - fair:+.4f}")`,
};

const sensitivity: Cell = {
  id: "8.4/sensitivity",
  title: "What moves the fair value, and what moves the risk?",
  prints: ["usual variance", "luck xi", "fair vol"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def result(now=0.09, kappa=2.0, theta=0.04, xi=0.6):
    average, _ = simulate(now, kappa, theta, xi, steps=100, n=10_000)
    return 100 * np.sqrt([average.mean(), np.quantile(average, 0.95)])

ranges = {
    "variance today": ("now", [0.01, 0.04, 0.09, 0.16, 0.25]),
    "usual variance": ("theta", [0.01, 0.02, 0.04, 0.06, 0.09]),
    "speed of return": ("kappa", [0.5, 1, 2, 4, 8]),
    "luck xi": ("xi", [0.1, 0.3, 0.6, 0.9, 1.2]),
}
rows = []
fig, axes = plt.subplots(1, 4, figsize=(11, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    fair, bad = np.array([result(**{key: v}) for v in values]).T
    ax.plot(values, fair, "o-", color="C0", markersize=4, label="fair")
    ax.plot(values, bad, "o-", color="C1", markersize=4, label="bad year")
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], fair[0], fair[-1],
                 bad[0], bad[-1]])
axes[0].set_ylabel("Volatility, %")
axes[0].legend()
plt.tight_layout()
plt.show()
columns = ["input", "low", "high", "fair vol at low", "at high",
           "bad year at low", "at high "]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "8.4/fit",
  title: "Measuring a variance that nobody can see",
  prints: ["SYNTHETIC", "variance itself", "monthly returns", "Feller"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def fit_root(v, dt):
    """Regress dv / sqrt(v) on dt / sqrt(v) and sqrt(v) dt, record by record."""
    out = []
    for x in v.T:
        root = np.sqrt(x[:-1])
        A = np.column_stack([dt / root, -root * dt])
        y = np.diff(x) / root
        (push, kappa), *_ = np.linalg.lstsq(A, y, rcond=None)
        luck = (y - A @ [push, kappa]).std() / np.sqrt(dt)
        out.append([kappa, push / kappa, luck, 2 * push / luck**2])
    return np.array(out)

# SYNTHETIC: 300 records of five years. Truth: 2, 0.04, 0.3.
kappa, theta, xi, dt = 2.0, 0.04, 0.3, 1 / 252
rng = np.random.default_rng(seed=48)
c = xi**2 * (1 - np.exp(-kappa * dt)) / (4 * kappa)
v = np.full((1261, 300), theta)
for i in range(1260):                             # exact steps
    v[i + 1] = c * rng.noncentral_chisquare(
        4 * kappa * theta / xi**2, v[i] * np.exp(-kappa * dt) / c)
returns = np.sqrt(v[:-1] * dt) * rng.normal(0, 1, (1260, 300))
monthly = 252 * (returns.reshape(60, 21, 300)**2).mean(axis=1)

print("SYNTHETIC variance, truth: kappa 2, theta 0.040, xi 0.30, Feller 1.78")
print("Middle one of 300 records, and the range of 90% of them")
fits = {"from the variance itself": fit_root(v, dt),
        "from monthly returns": fit_root(monthly, 1 / 12)}
for name, f in fits.items():
    print(name)
    for j, what in enumerate(("kappa", "theta", "xi", "Feller ratio")):
        a, b, d = np.quantile(f[:, j], [0.05, 0.5, 0.95])
        print(f"  {what:<13}{b:6.2f}   {a:5.2f} to {d:5.2f}")
wrong = (fits["from monthly returns"][:, 3] < 1).mean()
print(f"Feller seems to fail, though it holds: {wrong:.0%} of the records")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.4))
axes[0].plot(np.arange(1261) / 252, v[:, 0], color="C2", label="true variance")
axes[0].step(np.arange(61) / 12, np.r_[monthly[:, 0], monthly[-1, 0]],
             where="post", color="C1", label="from 21 returns")
axes[0].set_xlabel("Years")
axes[0].set_ylabel("Variance")
axes[0].legend()
bins = np.linspace(0.2, 0.6, 50)
axes[1].hist(fits["from the variance itself"][:, 2], bins, color="C2")
axes[1].hist(fits["from monthly returns"][:, 2], bins, color="C1", alpha=0.8)
axes[1].axvline(xi, color="C3", linewidth=1)
axes[1].set_xlabel("Measured luck xi (truth 0.30)")
axes[1].set_yticks([])
plt.tight_layout()
plt.show()`,
};

const step: Cell = {
  id: "8.4/step",
  title: "Your turn: a step that survives zero",
  code: String.raw`import numpy as np

def floor_step(v, kappa, theta, xi, dt, z):
    """One step of dv = kappa (theta - v) dt + xi sqrt(v) dB.
    v may be negative. Then the pull and the luck both see 0 in its place,
    and v itself is not changed before the step is added.
    z holds standard normal numbers. Give back the new v, not floored."""
    raise NotImplementedError


rng = np.random.default_rng(seed=4)
v = np.full(40_000, 0.04)
for _ in range(12):                               # one year, monthly
    v = floor_step(v, 2.0, 0.04, 0.6, 1 / 12, rng.normal(0, 1, v.size))
print(f"below zero at the end: {(v < 0).mean():.0%}")
print(f"average of max(v, 0): {np.maximum(v, 0).mean():.4f}, should be 0.0400")`,
  check: String.raw`import numpy as np
v = np.array([0.04, -0.01, -0.01, 0.0])
z = np.array([1.0, 1.0, -2.0, 1.0])
out = floor_step(v.copy(), 2.0, 0.04, 0.6, 0.25, z)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (4,), "Give back one new value for each v.")
expect(np.all(np.isfinite(out)), "There is a nan. The root was taken of a negative v. Use np.maximum(v, 0) inside the root.")
expect(not close(out[0], 0.04 + 0.6 * np.sqrt(0.04) * 0.25, 1e-9), "The luck of a step goes with the root of dt, not with dt.")
expect(close(out[0], 0.10, 1e-9), f"From v = 0.04 with z = 1 the pull is 0 and the luck is 0.6 * 0.2 * 0.5 = 0.06, so the new v is 0.10. Yours is {out[0]:.4f}.")
expect(not close(out[1], 0.02, 1e-9), "You set v to 0 before the step. Then every fall below zero is forgiven, and the average is too high. Add the step to v itself.")
expect(not close(out[1], -0.01 + 2 * 0.05 * 0.25, 1e-9), "The pull still sees the negative v. It should see 0 as well: kappa * (theta - max(v, 0)).")
expect(close(out[1], 0.01, 1e-9), f"From v = -0.01 there is no luck, and the pull adds 2 * 0.04 * 0.25 = 0.02, so the new v is 0.01. Yours is {out[1]:.4f}.")
expect(close(out[2], 0.01, 1e-9), "At v = -0.01 the luck should be 0, so z must not matter.")
low = np.asarray(floor_step(np.array([0.01]), 2.0, 0.04, 0.6, 0.25, np.array([-2.0])), dtype=float)
expect(close(low[0], 0.01 + 0.015 - 0.06, 1e-9), "A step may end below zero. Do not floor or mirror the result: the next step deals with it.")`,
  solution: String.raw`import numpy as np

def floor_step(v, kappa, theta, xi, dt, z):
    """One step of dv = kappa (theta - v) dt + xi sqrt(v) dB.
    v may be negative. Then the pull and the luck both see 0 in its place,
    and v itself is not changed before the step is added.
    z holds standard normal numbers. Give back the new v, not floored."""
    seen = np.maximum(v, 0)
    return v + kappa * (theta - seen) * dt + xi * np.sqrt(seen * dt) * z


rng = np.random.default_rng(seed=4)
v = np.full(40_000, 0.04)
for _ in range(12):                               # one year, monthly
    v = floor_step(v, 2.0, 0.04, 0.6, 1 / 12, rng.normal(0, 1, v.size))
print(f"below zero at the end: {(v < 0).mean():.0%}")
print(f"average of max(v, 0): {np.maximum(v, 0).mean():.4f}, should be 0.0400")`,
};

export const cells = { charge, check, sensitivity, fit, step };
