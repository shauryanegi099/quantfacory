import type { Cell } from "@/lib/python/types";

const evaluation: Cell = {
  id: "4.2/evaluation",
  title: "Who passes the evaluation?",
  prints: ["no skill", "38.5%", "58.0%", "of those who pass"],
  code: String.raw`import numpy as np

def up_chance(sharpe):
    """Chance of an up day. The average day is then Sharpe / sqrt(252)
    times the size of a day."""
    return 0.5 * (1 + sharpe / np.sqrt(252))

def chance_and_days(p, start, goal):
    """From every point between 0 and goal: the chance to reach the goal
    first, and the average number of steps. One equation for each point."""
    n = goal - 1                               # the points 1 to goal - 1
    A = np.eye(n) - p * np.eye(n, k=1) - (1 - p) * np.eye(n, k=-1)
    ends = np.zeros(n)
    ends[-1] = p                               # the step onto the goal
    h = np.linalg.solve(A, ends)
    days = np.linalg.solve(A, np.ones(n))
    return h[start - 1], days[start - 1]

def evaluation(sharpe, size, up=8, down=5):
    """Pass at +up %, fail at -down %. Every day moves size %, up or down."""
    return chance_and_days(up_chance(sharpe), round(down / size),
                           round((up + down) / size))

passed = {}
for name, sharpe in [("no skill", 0), ("Sharpe 1", 1)]:
    h, days = evaluation(sharpe, size=1)
    passed[name] = h
    print(f"{name}: passes {h:.1%}, after {days:.0f} days on average")

# Suppose one candidate in ten has the skill
skilled = 0.1 * passed["Sharpe 1"]
lucky = 0.9 * passed["no skill"]
print(f"Skilled, of those who pass: {skilled / (skilled + lucky):.0%}")`,
};

const check: Cell = {
  id: "4.2/check",
  title: "Three ways to the same number",
  prints: ["formula 0.11917", "largest difference", "simulated"],
  code: String.raw`def formula(p, a, goal):
    if p == 0.5:
        return a / goal
    r = (1 - p) / p
    return (1 - r**a) / (1 - r**goal)

# 1. The café: from 50 to 100, with 49% good days
h, days = chance_and_days(0.49, 50, 100)
print(f"equations {h:.5f}, formula {formula(0.49, 50, 100):.5f}")

# 2. Many cases at once
worst = 0
for p in (0.3, 0.45, 0.5, 0.51, 0.7):
    for goal in (5, 20, 60):
        for a in range(1, goal):
            worst = max(worst, abs(chance_and_days(p, a, goal)[0]
                                   - formula(p, a, goal)))
print(f"largest difference {worst:.1e}")

# 3. Follow 20,000 candidates day by day (Sharpe 1, 1% a day)
rng = np.random.default_rng(seed=42)
people = 20_000
place = np.full(people, 5)
took = np.zeros(people)
inside = np.arange(people)
while len(inside):
    step = np.where(rng.random(len(inside)) < up_chance(1), 1, -1)
    place[inside] += step
    took[inside] += 1
    inside = inside[(place[inside] > 0) & (place[inside] < 13)]
h, days = evaluation(1, 1)
z = (np.mean(place == 13) - h) / np.sqrt(h * (1 - h) / people)
print(f"simulated {np.mean(place == 13):.4f}, exact {h:.4f}, {z:+.1f} SE")
z = (took.mean() - days) / (took.std() / np.sqrt(people))
print(f"days {took.mean():.1f}, exact {days:.1f}, {z:+.1f} SE")`,
};

const sensitivity: Cell = {
  id: "4.2/sensitivity",
  title: "Size and skill",
  prints: ["size of a day", "Skilled, of those who pass"],
  code: String.raw`import matplotlib.pyplot as plt

sizes = np.array([0.125, 0.25, 0.5, 1.0])
sharpes = [-1, 0, 1, 2]
fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.5))
print("size of a day " + "".join(f"  Sharpe {s:+d}" for s in sharpes))
table = np.array([[evaluation(s, x)[0] for s in sharpes] for x in sizes])
for x, row in zip(sizes, table):
    print(f"{x:>12}% " + "".join(f"{h:>11.1%}" for h in row))
for s, shade, column in zip(sharpes, [0.3, 0.55, 0.8, 1.0], table.T):
    axes[0].plot(sizes, 100 * column, "o-", color="C0", alpha=shade)
    axes[0].text(1.03, 100 * column[-1], f"{s:+d}", va="center")
axes[0].set_xlabel("Size of a day, % (labels: Sharpe ratio)")
axes[0].set_ylabel("Candidates who pass, %")

# What does a pass tell you, if one candidate in ten has Sharpe 1?
rule_up = np.arange(2, 41, 2)
share = []
for up in rule_up:
    good, luck = evaluation(1, 1, up=up)[0], evaluation(0, 1, up=up)[0]
    share.append(0.1 * good / (0.1 * good + 0.9 * luck))
axes[1].plot(rule_up, 100 * np.array(share), "o-", color="C1", markersize=4)
axes[1].set_xlabel("Gain needed to pass, %")
axes[1].set_ylabel("Skilled among them, %")
plt.tight_layout()
plt.show()
for up in (8, 20, 40):
    print(f"Goal +{up}%. Skilled, of those who pass: "
          f"{share[list(rule_up).index(up)]:.0%}")`,
};

const fit: Cell = {
  id: "4.2/fit",
  title: "One year of one candidate",
  prints: ["SYNTHETIC", "95% range", "past the floor"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    x = 100 * np.diff(np.log(prices))
    print(f"Your file: {len(x):,} daily moves")
else:
    # SYNTHETIC, not a real trader: a true Sharpe ratio of 1, moves of 1%,
    # and a few days that are much larger than the rest
    maker = np.random.default_rng(seed=12)
    x = maker.standard_t(3, 250) / np.sqrt(3) + 1 / np.sqrt(252)
    print("SYNTHETIC: 250 days of one candidate")

n, m, s = len(x), x.mean(), x.std(ddof=1)
wide = 1.96 * s / np.sqrt(n)

def smooth(m, s, up=8, down=5):
    """The formula for very small steps with mean m and spread s."""
    if abs(m) < 1e-9:
        return down / (up + down)
    k = 2 * m / s**2
    return (1 - np.exp(-k * down)) / (1 - np.exp(-k * (up + down)))

year = np.sqrt(252) / s
print(f"Sharpe ratio  {m * year:.2f} ± {wide * year:.2f}")
print(f"Chance to pass {smooth(m, s):.0%}, "
      f"95% range {smooth(m - wide, s):.0%} to {smooth(m + wide, s):.0%}")

# The same days in random order, 10,000 times: no formula needed
rng = np.random.default_rng(seed=3)
place = np.zeros(10_000)
inside = np.arange(len(place))
while len(inside):
    place[inside] += rng.choice(x, len(inside))
    inside = inside[(place[inside] > -5) & (place[inside] < 8)]
print(f"Days drawn from the record: {np.mean(place >= 8):.0%} pass")
print(f"Those who fail stop at {place[place <= -5].mean():.1f}%, "
      f"past the floor of -5%. The worst: {place.min():.1f}%")`,
};

const goal: Cell = {
  id: "4.2/goal",
  title: "Your turn: reach_goal",
  code: String.raw`import numpy as np

def reach_goal(p, a, goal):
    """Chance that a walk from a reaches goal before 0. A step goes up by 1
    with chance p, and down by 1 otherwise. 0 < p < 1, 0 <= a <= goal."""
    raise NotImplementedError


for p in (0.49, 0.50, 0.51):
    print(f"{p:.2f}  {reach_goal(p, 50, 100):.4f}")`,
  check: String.raw`import numpy as np
import warnings
first = reach_goal(0.6, 1, 3)
expect(first is not None, "reach_goal gives nothing back. Does it end with a return line?")
expect(not close(first, 1 - 0.473684, 1e-4), "You give the chance of reaching 0 first. The question is the goal, so take 1 minus this.")
expect(not close(first, 0.210526, 1e-4), "It looks as if up and down are exchanged. The ratio is (1 - p) / p, the chance of a step down over the chance of a step up.")
expect(close(first, 0.473684, 1e-5), f"From 1 to 3 with p = 0.6 the chance is 0.4737. Yours is {first:.4f}.")
with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    try:
        fair = reach_goal(0.5, 50, 200)
    except ZeroDivisionError:
        fair = np.nan
expect(not np.isnan(fair), "For p = 0.5 the ratio is 1, and the formula divides 0 by 0. This case needs a line of its own.")
expect(close(fair, 0.25, 1e-9), f"With p = 0.5, from 50 to 200, the chance is 50 / 200 = 0.25. Yours is {fair:.4f}.")
expect(close(reach_goal(0.49, 50, 100), 0.1191749, 1e-6), "For p = 0.49, from 50 to 100, the chance is 0.1192.")
expect(close(reach_goal(0.7, 0, 9), 0, 1e-12) and close(reach_goal(0.7, 9, 9), 1, 1e-12), "At 0 the chance is 0, and at the goal it is 1.")
with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    try:
        far = reach_goal(0.3, 1999, 2000)
    except OverflowError:
        far = np.nan
expect(not np.isnan(far), "For p = 0.3 and a goal of 2,000 the powers get too large for the computer. Divide top and bottom by the largest power when p is below 0.5.")
expect(close(far, 3 / 7, 1e-6), f"From 1,999 to 2,000 with p = 0.3 the chance is 3/7 = 0.4286. Yours is {far:.4f}.")`,
  solution: String.raw`import numpy as np

def reach_goal(p, a, goal):
    """Chance that a walk from a reaches goal before 0. A step goes up by 1
    with chance p, and down by 1 otherwise. 0 < p < 1, 0 <= a <= goal."""
    if p == 0.5:
        return a / goal
    if p > 0.5:
        r = (1 - p) / p                        # below 1: powers stay small
        return (1 - r**a) / (1 - r**goal)
    r = p / (1 - p)                            # also below 1
    return (r**(goal - a) - r**goal) / (1 - r**goal)


for p in (0.49, 0.50, 0.51):
    print(f"{p:.2f}  {reach_goal(p, 50, 100):.4f}")`,
};

export const cells = { evaluation, check, sensitivity, fit, goal };
