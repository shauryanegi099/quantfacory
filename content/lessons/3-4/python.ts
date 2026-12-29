import type { Cell } from "@/lib/python/types";

const skill: Cell = {
  id: "3.4/skill",
  title: "What is the record worth?",
  prints: ["Weight of the record: 13.8%", "true skill: 1.66, spread 1.86", "beats the fee: 43%"],
  code: String.raw`import numpy as np
from scipy.stats import norm

def update(average, se, m=0.0, tau=2.0):
    """Best guess for the true skill after the record, its spread, and the
    weight of the record. Before it, skill is normal: mean m, spread tau."""
    before = 1 / tau**2                    # precision of what we knew
    record = 1 / se**2                     # precision of the record
    w = record / (before + record)
    guess = w * average + (1 - w) * m
    return guess, np.sqrt(1 / (before + record)), w

# All in points a year: a record of 12 over 4 years, and a fee of 2
average, years, risk, fee = 12.0, 4, 10.0, 2.0
se = risk / np.sqrt(years)
guess, spread, w = update(average, se)

print(f"Record {average:.0f}, standard error {se:.1f}")
print(f"p-value of 'no skill': {2 * norm.sf(average / se):.3f}")
print(f"Weight of the record: {w:.1%}")
print(f"Best guess for the true skill: {guess:.2f}, spread {spread:.2f}")
low, high = guess - 1.96 * spread, guess + 1.96 * spread
print(f"95% credible range: {low:.1f} to {high:.1f}")
beats = norm.sf((fee - guess) / spread)
print(f"Chance that the skill beats the fee: {beats:.0%}")`,
};

const check: Cell = {
  id: "3.4/check",
  title: "Three checks: a grid, two million managers, the promises",
  prints: ["Grid:", "Among the best 5% of records", "All passed: True"],
  code: String.raw`# 1. Prior times likelihood on a fine grid, without any formula
grid = np.linspace(-40, 40, 80_001)
belief = norm.pdf(grid, 0, 2) * norm.pdf(average, grid, se)
belief = belief / belief.sum()
mean = np.sum(grid * belief)
sd = np.sqrt(np.sum((grid - mean)**2 * belief))
print(f"Grid: error in the mean {mean - guess:+.1e}, "
      f"in the spread {sd - spread:+.1e}")
good = abs(mean - guess) < 1e-6 and abs(sd - spread) < 1e-6

# 2. Two million managers. Look at those whose record came out near 12
rng = np.random.default_rng(seed=34)
true = rng.normal(0, 2, 2_000_000)
record = rng.normal(true, se)
near = true[np.abs(record - 12) < 0.25]
error = near.std(ddof=1) / np.sqrt(len(near))
off = (near.mean() - guess) / error
print(f"{len(near):,} records near 12. Their true skill averages "
      f"{near.mean():.3f}, {off:+.1f} SE from {guess:.3f}")
good = good and abs(off) < 3

# 3. How often does each 95% range hold the truth?
best = record > np.quantile(record, 0.95)
in_confidence = np.abs(true - record) < 1.96 * se
in_credible = np.abs(true - w * record) < 1.96 * spread
for name, who in (("All managers", best | ~best),
                  ("Among the best 5% of records", best)):
    print(f"{name:<30} confidence {in_confidence[who].mean():.1%}, "
          f"credible {in_credible[who].mean():.1%}")
    good = good and abs(in_credible[who].mean() - 0.95) < 0.003
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "3.4/sensitivity",
  title: "What decides the best guess?",
  prints: ["spread of skill", "years of record", "measured average"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def best_guess(average=12.0, years=4, risk=10.0, tau=2.0, m=0.0):
    return update(average, risk / np.sqrt(years), m, tau)[0]

ranges = {
    "spread of skill": ("tau", np.linspace(0.5, 6, 12)),
    "years of record": ("years", np.linspace(1, 20, 12)),
    "risk, points a year": ("risk", np.linspace(5, 20, 12)),
    "measured average": ("average", np.linspace(4, 20, 12)),
    "typical skill": ("m", np.linspace(-1, 1, 12)),
}

rows = []
fig, axes = plt.subplots(1, 5, figsize=(12, 3), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    guesses = [best_guess(**{key: v}) for v in values]
    ax.plot(values, guesses, color="C2", marker="o", markersize=3)
    ax.axhline(fee, color="C1", linestyle="--")          # the fee
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], guesses[0], guesses[-1]])
axes[0].set_ylabel("Best guess, points a year")
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "guess at low", "guess at high"]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "3.4/fit",
  title: "Learn the prior from 5,000 funds",
  prints: ["SYNTHETIC", "typical error", "The top 100"],
  code: String.raw`# SYNTHETIC funds, not real ones. The truth, which a researcher never sees:
# 92% have no skill at all, and 8% earn 7 points a year.
maker = np.random.default_rng(seed=12)
n = 5000
truth = np.where(maker.random(n) < 0.08, 7.0, 0.0)
first = maker.normal(truth, se)                  # average over 4 years
later = maker.normal(truth, se)                  # over the next 4 years
print("SYNTHETIC: 5,000 funds, two spans of 4 years")

# Records differ for two reasons: skill and luck. We know the size of luck.
m = first.mean()
total = first.var(ddof=1)
tau2 = total - se**2
error = total * np.sqrt(2 / (n - 1))             # for bell-shaped records
print(f"Average {m:.2f}. Variance {total:.1f} = {se**2:.0f} (luck) "
      f"+ {tau2:.1f} (skill)")
print(f"Spread of skill {np.sqrt(tau2):.2f}, 95% range "
      f"{np.sqrt(tau2 - 1.96 * error):.2f} to {np.sqrt(tau2 + 1.96 * error):.2f}")

# Three forecasts for the next 4 years. Take the luck of those years out.
shrunk = update(first, se, m, np.sqrt(tau2))[0]
for name, forecast in (("the record", first), ("everybody alike", m),
                       ("the best guess", shrunk)):
    miss = np.sqrt(np.mean((later - forecast)**2) - se**2)
    print(f"Forecast with {name:<16} typical error {miss:.2f}")

# What does the model fail to explain? Follow groups of funds.
order = np.argsort(first)
groups = np.array_split(order, 50)               # 100 funds in each
x = np.array([first[g].mean() for g in groups])
y = np.array([later[g].mean() for g in groups])
top = groups[-1]
print(f"The top 100: record {first[top].mean():.1f}, best guess "
      f"{shrunk[top].mean():.1f}, next 4 years {later[top].mean():.1f} "
      f"± {1.96 * later[top].std(ddof=1) / 10:.1f}")

fig, ax = plt.subplots()
ax.errorbar(x, y, yerr=1.96 * se / 10, fmt="o", color="C1", markersize=4,
            linewidth=1, label="100 funds each")
line = np.array([x[0], x[-1]])
ax.plot(line, line, color="C4", linestyle="--", label="If records were true")
ax.plot(line, update(line, se, m, np.sqrt(tau2))[0], color="C2",
        label="Best guess")
ax.set_xlabel("Record, first 4 years")
ax.set_ylabel("Average, next 4 years")
ax.set_ylim(-4, 8)
ax.legend()
plt.show()`,
};

const better: Cell = {
  id: "3.4/better",
  title: "Your turn: chance_a_is_better",
  code: String.raw`import numpy as np

def chance_a_is_better(good_a, all_a, good_b, all_b, a=12, b=4):
    """Chance that café A pleases a larger share of its guests than café B.
    Before the reviews, both shares follow a beta(a, b) distribution."""
    rng = np.random.default_rng(seed=1)
    raise NotImplementedError


print(f"{chance_a_is_better(4, 4, 176, 200):.1%}")`,
  check: String.raw`import numpy as np
out = chance_a_is_better(4, 4, 176, 200)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number, a chance. Yours has {np.size(out)}.")
out = float(out)
expect(not close(out, 0.4799, 0.007), "The first belief is missing. Add a to the good reviews and b to the bad ones.")
expect(not close(out, 0.7681, 0.012), "That is the chance that B is better.")
expect(not close(out, 0.9658, 0.01), "Almost certain? The second number of the beta counts the bad reviews: all minus good.")
expect(not (close(out, 0.4971, 0.007) or close(out, 0.2088, 0.006)), "Only one of the cafés has the first belief in it. Both start from beta(a, b).")
expect(out not in (0.0, 1.0), "That compares two single numbers. Draw many shares for each café and count how often A's is larger.")
expect(close(out, 0.2319, 0.01), f"The chance is 23.2%. Yours is {out:.1%}. Use at least 100,000 draws for each café.")
expect(close(float(chance_a_is_better(30, 40, 30, 40)), 0.5, 0.01), "Two cafés with the same reviews should give 50%. Do both use the same draws?")
expect(close(float(chance_a_is_better(1, 2, 0, 2, a=1, b=1)), 0.8, 0.01), "It fails for another first belief. Do you use a and b, and not 12 and 4?")`,
  solution: String.raw`import numpy as np

def chance_a_is_better(good_a, all_a, good_b, all_b, a=12, b=4):
    """Chance that café A pleases a larger share of its guests than café B.
    Before the reviews, both shares follow a beta(a, b) distribution."""
    rng = np.random.default_rng(seed=1)
    draws = 200_000
    share_a = rng.beta(a + good_a, b + all_a - good_a, draws)
    share_b = rng.beta(a + good_b, b + all_b - good_b, draws)
    return np.mean(share_a > share_b)


print(f"{chance_a_is_better(4, 4, 176, 200):.1%}")`,
};

export const cells = { skill, check, sensitivity, fit, better };
