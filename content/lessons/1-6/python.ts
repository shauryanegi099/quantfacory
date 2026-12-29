import type { Cell } from "@/lib/python/types";

const luck: Cell = {
  id: "1.6/luck",
  title: "The first five rounds",
  prints: ["Seed 7 again:  [0.625 0.897 0.776 0.225 0.3  ]", "Money: [75.   56.25 42.19 54.84 71.3 ]"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=7)      # open the list that belongs to 7
print("First five:   ", rng.random(5).round(3))
print("The next five:", rng.random(5).round(3))

rng = np.random.default_rng(seed=7)      # open the same list again
u = rng.random(5)
print("Seed 7 again: ", u.round(3))

heads = u < 0.5                          # below one half counts as heads
factor = np.where(heads, 1.30, 0.75)     # 1.30 where True, 0.75 where False
print("Heads? ", heads)
print("Factor:", factor)
print("Money:", (100 * factor.cumprod()).round(2))`,
};

const game: Cell = {
  id: "1.6/game",
  title: "Ten thousand players",
  prints: ["Players who lost     66.5% ± 0.9%", "Average money        309 ± 25", "Player in the middle 53.1", "Richest player       67,699"],
  code: String.raw`def play(rng, players, rounds=50, share=0.25, odds=1.2):
    """Final money of each player. All start with 100 and stake the same
    share of what they have, round after round."""
    heads = rng.random((players, rounds)) < 0.5
    factor = np.where(heads, 1 + odds * share, 1 - share)
    return 100 * factor.prod(axis=1)       # multiply along each row


def with_error(results):
    """The average of the runs, and half the width of its 95% range."""
    return results.mean(), 1.96 * results.std(ddof=1) / np.sqrt(len(results))


rng = np.random.default_rng(seed=16)
money = play(rng, players=10_000)

lost, lost_error = with_error(money < 100)
average, error = with_error(money)
print(f"Players who lost     {lost:.1%} ± {lost_error:.1%}")
print(f"Average money        {average:.0f} ± {error:.0f}")
print(f"Player in the middle {np.median(money):.1f}")
print(f"Richest player       {money.max():,.0f}")

rich = np.sort(money)[-100:]               # the last 100 of 10,000
print(f"The richest 1% own   {rich.sum() / money.sum():.0%} of all money")`,
};

const check: Cell = {
  id: "1.6/check",
  title: "The simulation against exact numbers",
  prints: ["Players who lost  66.41%", "Average money     343.71", "Player in the middle 53.10", "Ranges that hold the truth", "Same seed, same players: True"],
  code: String.raw`from math import comb


def exact(rounds=50, share=0.25, odds=1.2):
    """Share of losers, average and middle, from counting all sequences."""
    k = np.arange(rounds + 1)                         # number of heads
    chance = np.array([comb(rounds, j) / 2**rounds for j in k])
    end = 100 * (1 + odds * share)**k * (1 - share)**(rounds - k)
    return chance[end < 100].sum(), chance @ end, end[rounds // 2]


p, m, middle = exact()
print(f"Players who lost  {p:.2%}   simulation is "
      f"{(lost - p) / (lost_error / 1.96):+.1f} standard errors away")
print(f"Average money     {m:.2f}   simulation is "
      f"{(average - m) / (error / 1.96):+.1f} standard errors away")
print(f"Player in the middle {middle:.2f}")

# Is the ± honest? Repeat a simulation of 1,000 players 400 times.
hits = np.zeros(2)
for child in np.random.default_rng(seed=60).spawn(400):
    few = play(child, players=1_000)
    for i, (x, truth) in enumerate([(few < 100, p), (few, m)]):
        value, half = with_error(x)
        hits[i] += abs(value - truth) < half
print(f"Ranges that hold the truth: losers {hits[0] / 400:.0%}, "
      f"average money {hits[1] / 400:.0%}")

again = play(np.random.default_rng(seed=16), players=10_000)
print("Same seed, same players:", np.array_equal(money, again))`,
};

const compare: Cell = {
  id: "1.6/compare",
  title: "Two rules: own luck, or the same luck",
  prints: ["Exact difference:     +0.432", "Each with its own luck: -0.278 ± 0.539", "Both on the same luck:  +0.380 ± 0.086"],
  code: String.raw`def growth(rng, share):
    """Log return of each of 100 players over the whole game."""
    return np.log(play(rng, players=100, share=share) / 100)


a, b = np.random.default_rng(seed=1).spawn(2)     # two streams, one seed
quarter = growth(a, share=0.25)
fifth = growth(b, share=0.20)
gap = fifth.mean() - quarter.mean()
half = 1.96 * np.sqrt((quarter.var(ddof=1) + fifth.var(ddof=1)) / 100)

a = np.random.default_rng(seed=1).spawn(2)[0]     # stream a from its start
same_luck = growth(a, share=0.20) - quarter       # player by player

exact_gap = 25 * np.log(1.24 * 0.80) - 25 * np.log(1.30 * 0.75)
print("Does a stake of 20% grow better than one of 25%?")
print(f"Exact difference:     {exact_gap:+.3f}")
print(f"Each with its own luck: {gap:+.3f} ± {half:.3f}")
value, half = with_error(same_luck)
print(f"Both on the same luck:  {value:+.3f} ± {half:.3f}")`,
};

const sensitivity: Cell = {
  id: "1.6/sensitivity",
  title: "What decides who loses?",
  prints: ["share staked", "odds", "rounds"],
  code: String.raw`import matplotlib.pyplot as plt

print("input          value   losers   average    middle")
for name, values in [("share", [0.05, 0.25, 0.40]),
                     ("odds", [1.0, 1.2, 1.4]),
                     ("rounds", [10, 50, 100])]:
    for v in values:
        p_lose, mean, mid = exact(**{name: v})
        label = "share staked" if name == "share" else name
        print(f"{label:<13} {v:>6} {p_lose:8.0%} {mean:9,.0f} {mid:9,.1f}")

shares = np.linspace(0.01, 0.40, 40)
curves = np.array([exact(share=s) for s in shares])
dots = np.array([0.05, 0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40])
sims = [play(np.random.default_rng(seed=16), 10_000, share=s) for s in dots]

fig, ax = plt.subplots()
ax.plot(shares, curves[:, 1], color="C0", label="Average, exact")
ax.plot(shares, curves[:, 2], color="C2", label="Middle, exact")
ax.plot(dots, [x.mean() for x in sims], "s", color="C1",
        label="Average of 10,000 players")
ax.plot(dots, [np.median(x) for x in sims], "o", color="C1",
        label="Middle of 10,000 players")
ax.axhline(100, color="C4", linestyle="--")
ax.set_yscale("log")
ax.set_xlabel("Share of the money staked in each round")
ax.set_ylabel("Money after 50 rounds")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "1.6/fit",
  title: "Does the weather toss a coin?",
  prints: ["SYNTHETIC", "Dry days: 52.0% ± 6.9%", "Changes in the record: 60", "95% between 85 and 113", "one in 20 ends below 0.38"],
  code: String.raw`import matplotlib.pyplot as plt


def weather(rng, records, days, stay=0.7):
    """Dry (True) or wet days. Each day is like the day before with the
    chance 'stay'. With stay = 0.5 every day is a coin toss of its own."""
    dry = np.zeros((records, days), dtype=bool)
    dry[:, 0] = rng.random(records) < 0.5
    for day in range(1, days):
        keep = rng.random(records) < stay
        dry[:, day] = np.where(keep, dry[:, day - 1], ~dry[:, day - 1])
    return dry


def changes(dry):
    """How often each row turns from dry to wet or back."""
    return (dry[:, 1:] != dry[:, :-1]).sum(axis=1)


for_data, for_model, for_risk = np.random.default_rng(seed=39).spawn(3)
record = weather(for_data, records=1, days=200)
print("SYNTHETIC record: 200 days on which the stall was open")
dry, half = with_error(record[0])
print(f"Dry days: {dry:.1%} ± {half:.1%}")

# What would 200 separate coin tosses with this share of dry days look like?
fake = for_model.random((10_000, 200)) < dry
low, high = np.quantile(changes(fake), [0.025, 0.975])
print(f"Changes in the record: {changes(record)[0]}")
print(f"Changes in 10,000 fakes: 95% between {low:.0f} and {high:.0f}")

# What does it mean for the money?
for stay in [0.5, 0.7]:
    days = weather(for_risk.spawn(1)[0], records=50_000, days=50, stay=stay)
    end = 100 * np.where(days, 1.30, 0.75).prod(axis=1)
    print(f"stay {stay}: losers {(end < 100).mean():.0%}, middle "
          f"{np.median(end):.0f}, one in 20 ends below "
          f"{np.quantile(end, 0.05):.2f}")

fig, ax = plt.subplots()
ax.hist(changes(fake), bins=np.arange(55.5, 130), color="C2",
        label="Separate tosses")
ax.axvline(changes(record)[0], color="C1", linewidth=3, label="The record")
ax.set_xlabel("Changes between dry and wet in 200 days")
ax.set_ylabel("Number of fakes")
ax.legend(loc="upper right")
plt.show()`,
};

const exercise: Cell = {
  id: "1.6/runs-needed",
  title: "Your turn: runs_needed",
  code: String.raw`import numpy as np


def runs_needed(pilot, half_width):
    """How many independent runs give a 95% range of ± half_width for the
    average? 'pilot' holds the results of a few first runs."""
    raise NotImplementedError


rng = np.random.default_rng(seed=3)
pilot = 100 + 15 * rng.standard_normal(200)
print(runs_needed(pilot, half_width=0.5))`,
  check: String.raw`import numpy as np
x = np.array([90.0, 110.0, 95.0, 105.0, 100.0, 120.0, 80.0, 100.0])
s = x.std(ddof=1)
kept = x.copy()
out = runs_needed(x, 0.5)
expect(out is not None, "runs_needed gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Return one number.")
out = float(out)
right = (1.96 * s / 0.5)**2
def near(v):
    return abs(out - v) <= 1.0 + 1e-9
expect(not near(1.96 * s / 0.5), "Square it. The error shrinks with the square root of the number of runs.")
expect(not near((s / 0.5)**2), "That makes one standard error equal to half_width. A 95% range is 1.96 standard errors to each side.")
expect(not near((2 * 1.96 * s / 0.5)**2), "Four times too many. half_width is the distance to one side, not the width of the whole range.")
expect(not near((1.96 * s / 0.5 / 2)**2), "Four times too few. half_width is the distance to one side already. Do not halve anything.")
expect(not near((1.96 * s / np.sqrt(len(x)) / 0.5)**2), "You used the standard error of the pilot. The formula needs the standard deviation of a single run.")
expect(not near(1.96**2 * s / 0.25), "You left the standard deviation without its square. The bracket is squared as a whole.")
expect(not near(8 * right), "The number of pilot runs does not belong in the answer.")
expect(abs(out - right) < 0.2 * right, f"For this pilot about {right:.0f} runs are needed. Yours says {out:.0f}.")
expect(out == int(out), "Half a run cannot be made. Round up with np.ceil.")
tens = np.array([0.0, 1.0, 0.0, 1.0, 1.0, 0.0, 1.0, 0.0, 1.0, 1.0])
want = {int(np.ceil((1.96 * tens.std(ddof=d) / 0.1)**2)) for d in (0, 1)}
expect(int(runs_needed(tens, 0.1)) in want, f"For a pilot of 0s and 1s and ± 0.1 the answer is {max(want)}. Yours is {runs_needed(tens, 0.1)}. Do you use 1.96, and do you round up?")
expect(np.array_equal(x, kept), "Your function has changed the pilot. Work on a copy.")`,
  solution: String.raw`import numpy as np


def runs_needed(pilot, half_width):
    """How many independent runs give a 95% range of ± half_width for the
    average? 'pilot' holds the results of a few first runs."""
    s = np.std(pilot, ddof=1)                    # spread of single runs
    return int(np.ceil((1.96 * s / half_width)**2))


rng = np.random.default_rng(seed=3)
pilot = 100 + 15 * rng.standard_normal(200)
print(runs_needed(pilot, half_width=0.5))`,
};

export const cells = { luck, game, check, compare, sensitivity, fit, exercise };
