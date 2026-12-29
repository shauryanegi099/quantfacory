import type { Cell } from "@/lib/python/types";

const forecast: Cell = {
  id: "4.6/forecast",
  title: "Two analysts and 4,000 deals",
  prints: ["Average change", "Movement", "Against the last move"],
  code: String.raw`import numpy as np

weeks = 21

def chance_table():
    """table[k][j]: chance that the deal goes through, in week k after j
    good weeks. It needs more good weeks than bad ones out of 21."""
    j = np.arange(weeks + 1)
    now = (2 * j > weeks).astype(float)          # in the end it is 0 or 1
    table = [now]
    for _ in range(weeks):
        # the week before: average over good news and bad news
        now = 0.5 * now[1:] + 0.5 * now[:-1]
        table.insert(0, now)
    return table

table = chance_table()

def forecasts(deals, too_much=0.0, seed=46):
    """What an analyst says every week. too_much = 0 is honest. With 0.4
    the analyst adds 40% of the latest change on top."""
    rng = np.random.default_rng(seed=seed)
    good = (rng.random((deals, weeks)) < 0.5).cumsum(axis=1)
    good = np.column_stack([np.zeros(deals, int), good])
    M = np.column_stack([table[k][good[:, k]] for k in range(weeks + 1)])
    F = M.copy()
    F[:, 1:-1] += too_much * np.diff(M, axis=1)[:, :-1]
    return np.clip(F, 0, 1)

def report(F):
    move = np.diff(F, axis=1)
    movement = (move**2).sum(axis=1)             # one number for each deal
    against = (-move[:, :-1] * move[:, 1:]).sum(axis=1)
    return move.mean(axis=1), movement, against

for name, too_much in [("Honest", 0.0), ("Excited", 0.4)]:
    change, movement, against = report(forecasts(4000, too_much))
    print(f"{name} analyst")
    print(f"   Average change in a week   {change.mean():+.4f}")
    print(f"   Movement                   {movement.mean():.3f}")
    print(f"   Against the last move      {against.mean():+.3f}")`,
};

const check: Cell = {
  id: "4.6/check",
  title: "The three tests against exact values",
  prints: ["Fair at every point: True", "exact 0.2500", "All stakes earn nothing: True"],
  code: String.raw`# Check 1: from every point of the table, next week's average is today's value
worst = max(np.abs(0.5 * table[k + 1][1:] + 0.5 * table[k + 1][:-1]
                   - table[k]).max() for k in range(weeks))
print(f"Fair at every point: {worst < 1e-12}")

# Check 2: the movement has to average p (1 - p)
many = 100_000
F = forecasts(many, seed=7)
change, movement, against = report(F)
se = movement.std() / np.sqrt(many)
p = table[0][0]
print(f"Movement {movement.mean():.4f}, exact {p * (1 - p):.4f}, "
      f"{(movement.mean() - 0.25) / se:+.1f} SE")

# Check 3: stakes that use only what is known
move = np.diff(F, axis=1)
rules = {
    "always 1": np.ones_like(move),
    "only if the chance is above 60%": (F[:, :-1] > 0.6) * 1.0,
    "larger after a fall": 1 + 5 * np.maximum(0.5 - F[:, :-1], 0),
}
good = True
for name, H in rules.items():
    G = (H * move).sum(axis=1)
    z = G.mean() / (G.std() / np.sqrt(many))
    good = good and abs(z) < 3
    print(f"{name:<34}average gain {G.mean():+.4f}, {z:+.1f} SE")
print("All stakes earn nothing:", good)`,
};

const sensitivity: Cell = {
  id: "4.6/sensitivity",
  title: "How much excitement can you see?",
  prints: ["deals needed"],
  code: String.raw`import matplotlib.pyplot as plt

levels = np.array([-0.4, -0.2, 0, 0.1, 0.2, 0.4, 0.6, 0.8])
rows = [report(forecasts(20_000, x)) for x in levels]
movement = np.array([r[1].mean() for r in rows])
gain = np.array([r[2].mean() for r in rows])

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.4))
axes[0].plot(levels, movement, "o-", color="C1", label="Movement")
axes[0].axhline(0.25, color="C2", linestyle="--", label="Honest: p(1 - p)")
axes[0].set_ylabel("Movement")
axes[0].legend()
axes[1].plot(levels, gain, "o-", color="C1")
axes[1].axhline(0, color="C2", linestyle="--")
axes[1].set_ylabel("Gain against the last move")
for ax in axes:
    ax.set_xlabel("Share of the last change added on top")
plt.tight_layout()
plt.show()

print("share   movement test   betting test     (deals needed)")
for x, (_, m, a) in zip(levels, rows):
    if x != 0:
        by_movement = (2 * m.std() / (m.mean() - 0.25))**2
        by_betting = (2 * a.std() / a.mean())**2
        print(f"{x:+.1f} {by_movement:14.0f} {by_betting:14.0f}")`,
};

const fit: Cell = {
  id: "4.6/fit",
  title: "Judge an analyst by the record",
  prints: ["SYNTHETIC", "Average change", "Share added on top"],
  code: String.raw`# SYNTHETIC, not real deals: 300 records of an analyst who is honest for
# ten weeks and excited after that. We pretend not to know this.
record = forecasts(300, too_much=np.repeat([0.0, 0.5], 10), seed=99)
n = len(record)
move = np.diff(record, axis=1)

def line(name, x, fair):
    se = x.std(ddof=1) / np.sqrt(n)
    print(f"{name:<22}{x.mean():+.3f} ± {1.96 * se:.3f}   fair: {fair}")

change, movement, against = report(record)
print("SYNTHETIC: 300 deals")
line("Average change", change, "0")
p = record[:, 0]
line("Movement - p(1 - p)", movement - p * (1 - p), "0")
line("Against the last move", against, "0")

# How much is added on top? Try many values and compare the movement.
levels = np.linspace(-0.3, 0.9, 25)
curve = [report(forecasts(4000, x))[1].mean() for x in levels]
se = movement.std(ddof=1) / np.sqrt(n)
low, best, high = np.interp(movement.mean() + np.array([-1.96, 0, 1.96]) * se,
                            curve, levels)
print(f"Share added on top     {best:.2f}, 95% range {low:.2f} to {high:.2f}")

# One share for all weeks: does that describe both halves of a deal?
def halves(F):
    move = np.diff(F, axis=1)
    against = -move[:, :-1] * move[:, 1:]
    return against[:, :10].sum(axis=1), against[:, 10:].sum(axis=1)

model = halves(forecasts(20_000, best))
print("Against the last move, by time")
for name, seen, says in zip(["weeks 1 to 11", "weeks 11 to 21"],
                            halves(record), model):
    se = seen.std(ddof=1) / np.sqrt(n)
    print(f"   {name:<19}{seen.mean():+.3f} ± {1.96 * se:.3f}"
          f"   model: {says.mean():+.3f}")`,
};

const running: Cell = {
  id: "4.6/running",
  title: "Your turn: running_gain",
  code: String.raw`import numpy as np

def running_gain(M, H):
    """Gain so far of the stakes H on the game M.

    M has one row for each path and columns 0 to n. H has columns
    0 to n-1: H[:, t] is held from time t to t+1. Give back an array of
    the shape of M whose first column is 0."""
    raise NotImplementedError


M = np.array([[100.0, 101, 100, 102]])
H = np.array([[1.0, 2, 3]])
print(running_gain(M, H))`,
  check: String.raw`import numpy as np
M = np.array([[100.0, 101, 100, 102], [100.0, 99, 98, 99]])
H = np.array([[1.0, 2, 3], [0.0, 1, 5]])
got = running_gain(M, H)
expect(got is not None, "running_gain gives nothing back. Does it end with a return line?")
got = np.asarray(got, dtype=float)
expect(got.shape != (2, 3), "Your answer has 3 columns, and M has 4. The gain at time 0 is 0 and needs a column of its own.")
expect(got.shape == (2, 4), f"M has the shape (2, 4), and so should the gain. Yours has {got.shape}.")
expect(np.allclose(got[:, 0], 0), "The first column should be 0: nothing has been won or lost yet.")
expect(not np.allclose(got[0], [0, 1, 0, 2]), "This is the gain of holding 1 all the time. Multiply each change of M by the stake H.")
expect(not np.allclose(got[0], [0, 1, -2, 6]), "These are the gains of single steps. Add them up along each row.")
expect(np.allclose(got[0], [0, 1, -1, 5]), f"In the first row the gains so far are 0, 1, -1 and 5. Yours are {got[0]}.")
expect(np.allclose(got[1], [0, 0, -1, 4]), f"In the second row the gains so far are 0, 0, -1 and 4. Yours are {got[1]}. Did you add across the rows?")
rng = np.random.default_rng(3)
S = np.column_stack([np.zeros(50_000), rng.choice([-1.0, 1.0], (50_000, 30)).cumsum(axis=1)])
G = np.asarray(running_gain(S, np.sign(S[:, :-1])), dtype=float)
expect(np.abs(G.mean(axis=0)).max() < 0.12, "On a fair walk the average gain should stay near 0 at every time, and yours does not.")`,
  solution: String.raw`import numpy as np

def running_gain(M, H):
    """Gain so far of the stakes H on the game M.

    M has one row for each path and columns 0 to n. H has columns
    0 to n-1: H[:, t] is held from time t to t+1. Give back an array of
    the shape of M whose first column is 0."""
    steps = np.asarray(H) * np.diff(M, axis=1)     # gain of each round
    G = np.zeros(np.shape(M))
    G[:, 1:] = steps.cumsum(axis=1)
    return G


M = np.array([[100.0, 101, 100, 102]])
H = np.array([[1.0, 2, 3]])
print(running_gain(M, H))`,
};

export const cells = { forecast, check, sensitivity, fit, running };
