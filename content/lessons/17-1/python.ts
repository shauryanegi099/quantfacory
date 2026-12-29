import type { Cell } from "@/lib/python/types";

const curve: Cell = {
  id: "17.1/curve",
  title: "From hazard rates to a bond",
  prints: ["5     0.905       0.0247", "Price of the bond, for 100:  81.16", "Spread it pays:               1.18%", "under P: 0.30%"],
  code: String.raw`import numpy as np

# Made-up hazard rates for years 1 to 5. Q: read from prices. P: from records
hazard_Q = np.array([0.010, 0.015, 0.020, 0.025, 0.030])
hazard_P = hazard_Q / 4
R, r = 0.40, 0.03              # share recovered, interest rate

def area(t, hazard):
    """Area under yearly steps from 0 to t. The last step goes on."""
    starts = np.arange(len(hazard))
    lengths = np.append(np.ones(len(hazard) - 1), np.inf)
    inside = np.clip(np.subtract.outer(t, starts), 0, lengths)
    return inside @ hazard

def survival(t, hazard):
    return np.exp(-area(t, hazard))

def bond_price(T, hazard, R=R, r=r):
    """Pays 1 at T, or R at T if the firm has failed by then."""
    alive = survival(T, hazard)
    return np.exp(-r * T) * (alive + R * (1 - alive))

def spread(T, hazard, R=R):
    return -np.log(bond_price(T, hazard, R, r)) / T - r

print("year  survives Q  fails by then P")
for t in range(1, 6):
    print(f"{t:<6}{survival(t, hazard_Q):.3f}"
          f"{1 - survival(t, hazard_P):13.4f}")

print(f"\nPrice of the bond, for 100: {100 * bond_price(5, hazard_Q):6.2f}")
print(f"The same without default:   {100 * np.exp(-r * 5):6.2f}")
print(f"Spread it pays:             {spread(5, hazard_Q):7.2%}")
print(f"Spread that covers the average loss under P:"
      f" {spread(5, hazard_P):.2%}")`,
};

const check: Cell = {
  id: "17.1/check",
  title: "Two ways to simulate a default time",
  prints: ["All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=173)
n = 200_000

# Recipe 1. Wait until the area under the hazard rate reaches E
E = rng.exponential(size=n)
grid = np.linspace(0, 400, 400_001)
first = np.interp(E, area(grid, hazard_Q), grid)

# Recipe 2. Shocks at a rate of 0.05. Each is deadly with hazard / 0.05
top = 0.05
second = np.full(n, np.inf)
now = np.zeros(n)
for _ in range(25):                          # more than enough for 5 years
    now += rng.exponential(1 / top, size=n)
    step = np.minimum(now.astype(int), 4)
    deadly = rng.random(n) < hazard_Q[step] / top
    second = np.where(deadly, np.minimum(second, now), second)

ok = []
print("year   exact    area recipe      shock recipe")
for t in (1, 2.5, 5):
    p = survival(t, hazard_Q)
    se = np.sqrt(p * (1 - p) / n)
    row = f"{t:<6}{p:.4f}"
    for times in (first, second):
        share = np.mean(times > t)
        ok.append(abs(share - p) < 3.5 * se)
        row += f"   {share:.4f} ({(share - p) / se:+.1f} SE)"
    print(row)

# A constant hazard rate must give the exponential of lesson 2.6
flat = np.full(5, 0.02)
gap = survival(5, flat) - np.exp(-0.1)
ok.append(abs(gap) < 1e-12)
print(f"Constant rate against exp(-0.1): error {gap:.1e}")
print("All passed:", bool(np.all(ok)))`,
};

const sensitivity: Cell = {
  id: "17.1/sensitivity",
  title: "What moves the spread, and when the short rule fails",
  prints: ["hazard rate", "0.300       12.55%         18.00%"],
  code: String.raw`import matplotlib.pyplot as plt

def flat_spread(hazard=0.02, R=0.40, T=5):
    return -np.log(R + (1 - R) * np.exp(-hazard * T)) / T

ranges = {"hazard rate": ("hazard", np.linspace(0.005, 0.04, 8)),
          "recovery": ("R", np.linspace(0.1, 0.7, 7)),
          "years": ("T", np.linspace(1, 15, 8))}
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    ys = [100 * flat_spread(**{key: v}) for v in values]
    ax.plot(values, ys, marker="o", markersize=4)
    ax.axhline(100 * flat_spread(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    print(f"{name:<13}{values[0]:6.3f} to {values[-1]:6.3f}: "
          f"spread {ys[0]:.2f}% to {ys[-1]:.2f}%")
axes[0].set_ylabel("Spread, % a year")
plt.tight_layout()
plt.show()

print("\nhazard   exact spread   hazard x (1 - R)")
for h in (0.005, 0.02, 0.10, 0.30):
    print(f"{h:.3f}{flat_spread(h):13.2%}{0.6 * h:15.2%}")`,
};

const fit: Cell = {
  id: "17.1/fit",
  title: "A hazard rate from the records of 500 firms",
  prints: ["45 failures, 2,107 firm-years", "Failures per firm-year:  2.14% ± 0.62%", "True average rate:       2.07%", "Misfit 76"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC records, not real firms: 500 firms, 12 calendar years.
# The true hazard rate is 1% in ordinary years and 6% in years 5 and 9.
rng = np.random.default_rng(seed=27)
rate = np.full(12, 0.01)
rate[[4, 8]] = 0.06
n = 500
enter = rng.uniform(0, 8, n)                 # firms join the records late
leave = np.minimum(enter + rng.uniform(1, 9, n), 12)       # and leave early
dies = np.interp(area(enter, rate) + rng.exponential(size=n),
                 area(grid, rate), grid)     # area recipe, from entry on
failed = dies < leave
end = np.where(failed, dies, leave)
watched = end - enter

d, total = failed.sum(), watched.sum()
h = d / total
print(f"SYNTHETIC records: {n} firms, {d} failures, {total:,.0f} firm-years")
print(f"Failures per firm:       {d / n:.2%}, which is no yearly rate")
print(f"Failures per firm-year:  {h:.2%} ± {1.96 * h / np.sqrt(d):.2%}")
true = np.sum(area(end, rate) - area(enter, rate)) / total
print(f"True average rate:       {true:.2%}")

years = np.arange(12)
at_risk = np.array([np.clip(np.minimum(end, y + 1) - np.maximum(enter, y),
                            0, 1).sum() for y in years])
seen = np.array([np.sum(failed & (end >= y) & (end < y + 1)) for y in years])
expect = h * at_risk
print("\nfailures seen in each year    ", seen)
print("expected each year, one rate  ", expect.round(1))
odd = np.sum((seen - expect)**2 / expect)
print(f"Misfit {odd:.0f}, where one constant rate gives about 11 ± 5")

fig, ax = plt.subplots(figsize=(7, 3.4))
ax.bar(years + 1, seen, color="C1", label="Failures")
ax.plot(years + 1, expect, color="C2", marker="o", label="One constant rate")
ax.set_xlabel("Calendar year")
ax.set_ylabel("Failures")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "17.1/exercise",
  title: "Your turn: hazard_from_records",
  code: String.raw`import numpy as np

def hazard_from_records(watched, failed):
    """watched: years for which each firm was in the records.
    failed: True if it failed at the end of that time, False if it was
    still alive then. Give back the hazard rate and its standard error."""
    raise NotImplementedError


rate, error = hazard_from_records([5, 2, 5, 1, 5, 2], [0, 1, 0, 1, 0, 0])
print(f"{rate:.1%} a year, standard error {error:.1%}")`,
  check: String.raw`import numpy as np
w = np.array([5, 2, 5, 1, 5, 2.0])
f = np.array([False, True, False, True, False, False])
out = hazard_from_records(w, f)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: return rate, error.")
rate, error = [float(x) for x in out]
expect(not close(rate, 1 / 3, 1e-9), "That is failures per firm. A firm watched for one year counts there as much as one watched for five. Divide by the years.")
expect(not close(rate, 2 / 3, 1e-9), "You divided by the years of the failed firms only. The years in which the others did not fail are information too.")
expect(not close(rate, 1 / 1.5, 1e-9), "That is one over the average time to failure of the failed firms. It forgets the firms that lived.")
expect(close(rate, 0.1, 1e-9), f"Two failures in 20 firm-years make 0.1. Yours is {rate:.4f}.")
expect(not close(error, np.sqrt(0.1 * 0.9 / 6), 1e-6) and not close(error, np.sqrt(0.1 * 0.9 / 20), 1e-6), "That is the error of a share. For a rate it is the rate divided by the square root of the number of failures.")
expect(not close(error, 0.1 / np.sqrt(6), 1e-9), "Divide by the square root of the number of failures, not of the number of firms.")
expect(close(error, 0.1 / np.sqrt(2), 1e-9), f"The error is the rate over the square root of the failures, 0.0707. Yours is {error:.4f}.")
rate, error = [float(x) for x in hazard_from_records([10.0] * 50, [1] * 4 + [0] * 46)]
expect(close(rate, 0.008, 1e-12) and close(error, 0.004, 1e-12), "It fails for 50 firms watched for ten years each with 4 failures: 0.008 and 0.004.")`,
  solution: String.raw`import numpy as np

def hazard_from_records(watched, failed):
    """watched: years for which each firm was in the records.
    failed: True if it failed at the end of that time, False if it was
    still alive then. Give back the hazard rate and its standard error."""
    d = np.sum(failed)                    # number of failures
    rate = d / np.sum(watched)            # all years count, also of survivors
    return rate, rate / np.sqrt(d)


rate, error = hazard_from_records([5, 2, 5, 1, 5, 2], [0, 1, 0, 1, 0, 0])
print(f"{rate:.1%} a year, standard error {error:.1%}")`,
};

export const cells = { curve, check, sensitivity, fit, exercise };
