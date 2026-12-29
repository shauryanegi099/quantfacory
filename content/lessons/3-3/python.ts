import type { Cell } from "@/lib/python/types";

const test: Cell = {
  id: "3.3/test",
  title: "Did the display slow the cars?",
  prints: ["Before 54.0, after 52.6", "Change   -1.40 km/h, standard error 0.80", "z = -1.75, p-value 0.080", "95% range: -2.97 to 0.17"],
  code: String.raw`import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(seed=12)

def survey(mean, spread, cars):
    """Made-up speeds whose average and spread are exactly these."""
    x = rng.standard_normal(cars)
    return mean + spread * (x - x.mean()) / x.std(ddof=1)

before = survey(54.0, 8.0, 200)       # the numbers from School Road
after = survey(52.6, 8.0, 200)

def compare(before, after):
    """Change of the average, its standard error, z and the p-value."""
    change = after.mean() - before.mean()
    se = np.sqrt(before.var(ddof=1) / len(before)
                 + after.var(ddof=1) / len(after))
    z = change / se
    p = 2 * norm.sf(abs(z))           # sf(z) is the chance above z
    return change, se, z, p

change, se, z, p = compare(before, after)
low, high = change - 1.96 * se, change + 1.96 * se
print(f"Before {before.mean():.1f}, after {after.mean():.1f}")
print(f"Change   {change:.2f} km/h, standard error {se:.2f}")
print(f"z = {z:.2f}, p-value {p:.3f}")
print(f"95% range: {low:.2f} to {high:.2f}")`,
};

const check: Cell = {
  id: "3.3/check",
  title: "Three checks that need no bell curve",
  prints: ["Check 1. Shuffled labels", "Check 2. Ranges that hold the truth: 9", "Check 3. Nothing changed: p < 5% in "],
  code: String.raw`# Check 1: if the display did nothing, the labels "before" and "after" mean
# nothing. So shuffle them, many times, and see how often the gap is as large.
speeds = np.concatenate([before, after])
rng = np.random.default_rng(seed=21)
shuffled = rng.permuted(np.tile(speeds, (5_000, 1)), axis=1)
gaps = shuffled[:, 200:].mean(axis=1) - shuffled[:, :200].mean(axis=1)
p_shuffle = np.mean(np.abs(gaps) >= abs(change))
noise = np.sqrt(p * (1 - p) / len(gaps))
print(f"Check 1. Shuffled labels {p_shuffle:.3f}, formula {p:.3f}, "
      f"{(p_shuffle - p) / noise:+.1f} standard errors apart")

def many_surveys(effect, runs, cars=200, spread=8.0):
    """Repeat the whole study: changes, standard errors and p-values."""
    b = 54 + spread * rng.standard_normal((runs, cars))
    a = 54 + effect + spread * rng.standard_normal((runs, cars))
    d = a.mean(axis=1) - b.mean(axis=1)
    e = np.sqrt((a.var(axis=1, ddof=1) + b.var(axis=1, ddof=1)) / cars)
    return d, e, 2 * norm.sf(np.abs(d / e))

# Check 2: a display that really slows cars by 1 km/h, in 5,000 studies
d, e, _ = many_surveys(-1.0, 5_000)
holds = np.mean(np.abs(d + 1.0) <= 1.96 * e)
print(f"Check 2. Ranges that hold the truth: {holds:.1%}")

# Check 3: a display that does nothing. All p-values are equally likely.
_, _, ps = many_surveys(0.0, 5_000)
print(f"Check 3. Nothing changed: p < 5% in {np.mean(ps < 0.05):.1%}, "
      f"p < 50% in {np.mean(ps < 0.5):.1%} of studies")`,
};

const sensitivity: Cell = {
  id: "3.3/sensitivity",
  title: "What decides whether you find a real effect?",
  prints: ["cars needed", "1005"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def power(effect, cars, spread=8.0, limit=1.96):
    """Chance that the test finds a real change of this size."""
    se = spread * np.sqrt(2 / cars)
    d = abs(effect) / se                  # size in standard errors
    return norm.cdf(d - limit) + norm.cdf(-d - limit)

def cars_needed(effect, spread=8.0):
    """Cars before (and after) for a chance of 80%."""
    needed = 2 * ((norm.ppf(0.975) + norm.ppf(0.8)) * spread / effect)**2
    return int(np.ceil(needed))

cars = np.geomspace(20, 20_000, 200)
fig, ax = plt.subplots()
for effect, color in [(2.0, "C2"), (1.0, "C0"), (0.5, "C1")]:
    ax.plot(cars, power(effect, cars), color=color, linewidth=2,
            label=f"{effect} km/h")
ax.axhline(0.8, color="C4", linestyle="--")
ax.axvline(200, color="C4", linestyle=":")
ax.set_xscale("log")
ax.set_xlabel("Cars before, and as many after")
ax.set_ylabel("Chance of finding the change")
ax.legend(title="True change")
plt.show()

rows = []
for effect, spread in [(1.0, 8.0), (2.0, 8.0), (0.5, 8.0), (1.0, 4.0),
                       (1.0, 12.0)]:
    rows.append([effect, spread, power(effect, 200, spread),
                 cars_needed(effect, spread)])
names = ["change", "spread", "chance with 200", "cars needed"]
pd.DataFrame(rows, columns=names).round(2)`,
};

const fit: Cell = {
  id: "3.3/fit",
  title: "Twenty streets, and a year in which nothing happened",
  prints: ["SYNTHETIC", "Placebo weeks", "Honest standard error"],
  code: String.raw`# SYNTHETIC town. All cars of one week share the weather, and it moves
# the average speed of the week by about 0.6 km/h. The test does not know.
maker = np.random.default_rng(seed=21)
WEATHER = 0.6

def study(effect):
    """One street: a week before and a week after, 200 cars each."""
    weeks = 54 + np.array([0, effect]) + WEATHER * maker.standard_normal(2)
    cars = weeks[:, None] + 8 * maker.standard_normal((2, 200))
    return compare(cars[0], cars[1])

# Placebo: 300 pairs of weeks from before there was any display
fake = np.array([study(0.0) for _ in range(300)])
alarms = np.mean(fake[:, 3] < 0.05)
print("SYNTHETIC data")
print(f"Placebo weeks with p < 5%: {alarms:.0%}, and it should be 5%")
honest = fake[:, 0].std(ddof=1)
error = honest / np.sqrt(2 * 300)
print(f"Standard error by formula: {fake[:, 1].mean():.2f}")
print(f"Honest standard error:     {honest:.2f} ± {1.96 * error:.2f}")

# Now the real thing: 20 streets, and the displays work on the first 5
effects = np.where(np.arange(20) < 5, -3.0, 0.0)
real = np.array([study(e) for e in effects])
p_formula = real[:, 3]
p_honest = 2 * norm.sf(np.abs(real[:, 0]) / honest)
for name, hit in [
    ("p < 5%, formula", p_formula < 0.05),
    ("p < 5%, honest error", p_honest < 0.05),
    ("p < 5% / 20, honest error", p_honest < 0.05 / 20),
]:
    print(f"{name:26} right {hit[:5].sum()} of 5, wrong {hit[5:].sum()} of 15")

order = np.argsort(real[:, 0])
colors = np.where(order < 5, "C0", "C4")
fig, ax = plt.subplots(figsize=(8, 3.8))
for place, k in enumerate(order):
    ax.plot([place, place], real[k, 0] + 1.96 * honest * np.array([-1, 1]),
            color=colors[place], linewidth=2)
    ax.plot(place, real[k, 0], "o", color=colors[place])
ax.axhline(0, color="C3", linewidth=1)
ax.set_xticks(range(20), [str(k + 1) for k in order])
ax.set_xlabel("Street (1 to 5 have displays that work)")
ax.set_ylabel("Measured change, km/h")
plt.show()`,
};

const holm: Cell = {
  id: "3.3/holm",
  title: "Your turn: holm",
  code: String.raw`import numpy as np

def holm(p, level=0.05):
    """Which p-values are finds, by Holm's rule?

    Sort them. Compare the smallest with level / m, the next one with
    level / (m - 1), and so on. Stop at the first one that is too large.
    Return True or False for each p-value, in the order they came in.
    """
    raise NotImplementedError


print(holm(np.array([0.020, 0.004, 0.300, 0.012])))`,
  check: String.raw`import numpy as np
given = np.array([0.020, 0.004, 0.300, 0.012])
out = holm(given.copy())
expect(out is not None, "holm gives nothing back. Does it end with a return line?")
expect(np.shape(out) == (4,), f"Return one True or False for each of the 4 p-values. Yours has shape {np.shape(out)}.")
got = [bool(v) for v in np.asarray(out)]
expect(got != [False, True, False, False], "That is Bonferroni: every p-value was compared with 5% / 4. After the first find, the next one is compared with 5% / 3.")
expect(got != [True, True, False, False] and got != [True, True, True, False], "The answers are in sorted order. Put them back in the order in which the p-values came in.")
expect(got == [True, True, False, True], f"0.004, 0.012 and 0.020 are below 5%/4, 5%/3 and 5%/2, so the answer is [True, True, False, True]. Yours is {got}.")
stop = [bool(v) for v in np.asarray(holm(np.array([0.030, 0.001, 0.040])))]
expect(stop != [False, True, True], "You went on after a p-value that was too large. 0.030 is above 5%/2, so the rule stops there, and 0.040 is not a find even though it is below 5%/1.")
expect(stop == [False, True, False], f"For [0.030, 0.001, 0.040] only the second is a find. Yours is {stop}.")
expect([bool(v) for v in np.asarray(holm(np.array([0.04])))] == [True], "With one test, Holm is the ordinary test. 0.04 is a find.")
expect(not any(np.asarray(holm(np.array([0.004, 0.012, 0.02, 0.3]), level=0.01))), "Use the argument level, and not 5%.")`,
  solution: String.raw`import numpy as np

def holm(p, level=0.05):
    """Which p-values are finds, by Holm's rule?

    Sort them. Compare the smallest with level / m, the next one with
    level / (m - 1), and so on. Stop at the first one that is too large.
    Return True or False for each p-value, in the order they came in.
    """
    p = np.asarray(p)
    m = len(p)
    found = np.zeros(m, dtype=bool)
    for step, k in enumerate(np.argsort(p)):    # smallest first
        if p[k] > level / (m - step):
            break                               # and nothing after it
        found[k] = True
    return found


print(holm(np.array([0.020, 0.004, 0.300, 0.012])))`,
};

export const cells = { test, check, sensitivity, fit, holm };
