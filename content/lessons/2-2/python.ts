import type { Cell } from "@/lib/python/types";

const belief: Cell = {
  id: "2.2/belief",
  title: "From a passed backtest to a belief",
  prints: ["Pass 0: belief that it is real 2.0%", "Pass 1: belief that it is real 24.6%", "Pass 2: belief that it is real 83.9%"],
  code: String.raw`prior = 0.02          # share of our ideas that have a real edge
hit = 0.80            # a real idea passes the backtest this often
false_alarm = 0.05    # luck passes it this often

def posterior(prior, hit, false_alarm):
    """Belief that an idea is real, after it passes one test."""
    real_and_pass = prior * hit
    luck_and_pass = (1 - prior) * false_alarm
    return real_and_pass / (real_and_pass + luck_and_pass)

# A loop. Each pass on NEW data starts from the belief the last one left.
belief = prior
print(f"Pass 0: belief that it is real {belief:.1%}")
for test in range(1, 4):              # 1, 2, 3
    belief = posterior(belief, hit, false_alarm)
    print(f"Pass {test}: belief that it is real {belief:.1%}")

# The same first step with counts, for 400 ideas
ideas = 400
print(f"\nOf {ideas} ideas, {ideas * prior:.0f} are real")
print(f"Real ideas that pass:  {ideas * prior * hit:.1f}")
print(f"Lucky ideas that pass: {ideas * (1 - prior) * false_alarm:.1f}")`,
};

const check: Cell = {
  id: "2.2/check",
  title: "Play it with 400,000 ideas",
  prints: ["Check 1. One pass:   simulated", "Check 2. A useless test leaves the belief at 2.0%", "Check 3. A test without false alarms gives 100%"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=7)
n = 400_000

# Nature decides which ideas are real. Then every idea is tested.
real = rng.random(n) < prior
chance = np.where(real, hit, false_alarm)     # hit if real, else false_alarm
pass_1 = rng.random(n) < chance
pass_2 = rng.random(n) < chance               # new data, so new luck

def compare(label, kept, exact):
    """Share of real ideas among the kept ones, beside the exact belief."""
    share = real[kept].mean()                 # real[kept]: only the kept ideas
    error = np.sqrt(exact * (1 - exact) / kept.sum())
    gap = (share - exact) / error
    print(f"{label} simulated {share:.1%}, exact {exact:.1%}, "
          f"gap {gap:+.1f} standard errors")

once = posterior(prior, hit, false_alarm)
twice = posterior(once, hit, false_alarm)
compare("Check 1. One pass:  ", pass_1, once)
compare("         Two passes:", pass_1 & pass_2, twice)   # & means "and"

# Two cases we can do in our heads
useless = posterior(prior, 0.3, 0.3)
perfect = posterior(prior, 0.8, 0.0)
print(f"Check 2. A useless test leaves the belief at {useless:.1%}")
print(f"Check 3. A test without false alarms gives {perfect:.0%}")`,
};

const sensitivity: Cell = {
  id: "2.2/sensitivity",
  title: "Which of the three numbers matters most?",
  prints: ["real ideas in the pile", "false alarm rate"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {                       # a sensible low and high for each input
    "real ideas in the pile": ("prior", np.linspace(0.005, 0.20, 40)),
    "hit rate (power)": ("hit", np.linspace(0.30, 0.95, 40)),
    "false alarm rate": ("false_alarm", np.linspace(0.005, 0.10, 40)),
}
base = {"prior": prior, "hit": hit, "false_alarm": false_alarm}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    # {**base, key: v} is a copy of base with one entry changed
    beliefs = [posterior(**{**base, key: v}) for v in values]
    ax.plot(values, beliefs, color="C2", linewidth=2)
    ax.axhline(posterior(**base), color="C0", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], beliefs[0], beliefs[-1]])
axes[0].set_ylabel("Belief after one pass")
axes[0].set_ylim(0, 1)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "belief at low", "belief at high"]
pd.DataFrame(rows, columns=columns).round(3)`,
};

const fit: Cell = {
  id: "2.2/fit",
  title: "How many of our ideas are real?",
  prints: ["SYNTHETIC", "Passed the first test", "Estimated share of real ideas", "Second test"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC research diary of a made-up desk: 3,000 ideas, 4% of them real.
# One thing is hidden from the model: real edges get weaker after they are
# found, so a real idea passes the second test only 40% of the time.
maker = np.random.default_rng(seed=16)
tried = 3000
is_real = maker.random(tried) < 0.04
first = maker.random(tried) < np.where(is_real, 0.80, 0.05)
second = maker.random(tried) < np.where(is_real, 0.40, 0.05)
print("SYNTHETIC diary: 3,000 ideas. True share of real ones: 4%")

# Total probability: pass rate = share * hit + (1 - share) * false_alarm.
# We see the pass rate, so solve for the share.
rate = first.mean()
rate_error = np.sqrt(rate * (1 - rate) / tried)
share = (rate - false_alarm) / (hit - false_alarm)
share_error = rate_error / (hit - false_alarm)
print(f"Passed the first test: {first.sum()} of {tried}, or {rate:.1%}")
print(f"Estimated share of real ideas: {share:.1%} ± {1.96 * share_error:.1%}")

# Does the model predict what happens next?
trust = posterior(share, hit, false_alarm)
predicted = trust * hit + (1 - trust) * false_alarm
survivors = second[first]
seen = survivors.mean()
seen_error = np.sqrt(seen * (1 - seen) / len(survivors))
print(f"Belief in an idea that passed: {trust:.0%}")
print(f"Second test: model predicts {predicted:.0%} will pass,")
print(f"             the diary shows {seen:.0%} ± {1.96 * seen_error:.0%}")

fig, ax = plt.subplots()
bars = ["First test,\nall ideas", "Second test,\nsurvivors"]
ax.bar(bars, [rate, seen], yerr=[1.96 * rate_error, 1.96 * seen_error],
       color="C1", alpha=0.6, capsize=6, label="Diary, with 95% range")
ax.plot(bars, [rate, predicted], "D", color="C2", label="Model")
ax.set_ylabel("Share that pass")
ax.legend()
plt.show()`,
};

const update: Cell = {
  id: "2.2/update",
  title: "Your turn: update",
  code: String.raw`def update(prior, results, hit, false_alarm):
    """Belief after a list of independent tests.

    results holds True for each pass and False for each fail.
    """
    raise NotImplementedError


print(f"{update(0.02, [True, True, False], 0.80, 0.05):.1%}")`,
  check: String.raw`out = update(0.02, [True], 0.80, 0.05)
expect(out is not None, "update gives nothing back. Does it end with a return line?")
expect(not close(out, 0.016, 1e-9), "That is the chance of real AND pass. Divide by the chance of a pass.")
expect(not close(out, 0.80, 1e-9), "That is the chance of a pass if the idea is real. You want it the other way round.")
expect(close(out, 0.2461538462, 1e-8), f"After one pass the belief is 24.6%. Yours is {float(out):.1%}.")
fail = update(0.02, [False], 0.80, 0.05)
expect(not close(fail, 0.02, 1e-9), "A failed test is evidence too. Your belief did not move.")
expect(not close(fail, 0.2461538462, 1e-8), "Your function treats a fail like a pass. For a fail use 1 - hit and 1 - false_alarm.")
expect(close(fail, 0.0042780749, 1e-8), f"After one fail the belief drops to 0.43%. Yours is {float(fail):.2%}.")
two = update(0.02, [True, True], 0.80, 0.05)
expect(not close(two, 0.2461538462, 1e-8), "The second result changed nothing. Start each step from the belief the last one left.")
expect(close(two, 0.8393442623, 1e-8), f"After two passes it is 83.9%. Yours is {float(two):.1%}.")
expect(close(update(0.3, [], 0.80, 0.05), 0.3, 1e-12), "With no results at all, the belief should stay where it was.")
a = update(0.02, [True, False, True], 0.7, 0.1)
b = update(0.02, [True, True, False], 0.7, 0.1)
expect(close(a, b, 1e-12), "The order of the results should not matter.")`,
  solution: String.raw`def update(prior, results, hit, false_alarm):
    """Belief after a list of independent tests.

    results holds True for each pass and False for each fail.
    """
    belief = prior
    for passed in results:
        # How likely is this result if the idea is real, and if it is luck?
        if_real = hit if passed else 1 - hit
        if_luck = false_alarm if passed else 1 - false_alarm
        both = belief * if_real
        belief = both / (both + (1 - belief) * if_luck)
    return belief


print(f"{update(0.02, [True, True, False], 0.80, 0.05):.1%}")`,
};

export const cells = { belief, check, sensitivity, fit, update };
