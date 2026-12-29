import type { Cell } from "@/lib/python/types";

const puzzles: Cell = {
  id: "21.5/puzzles",
  title: "Six puzzles, simulated",
  prints: ["first ace", "stick, two cuts", "stick, longer piece", "wait for HTH", "HTH before HTT", "full set", "gambler", "always change", "random limit"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=2026)
n = 40_000
table = []

def add(name, x, exact):
    x = np.asarray(x, float)
    table.append((name, exact, x.mean(), 1.96 * x.std(ddof=1) / np.sqrt(len(x))))

# The place of the first ace in a shuffled deck: the smallest of four places
places = rng.random((n, 52)).argsort(axis=1)[:, :4] + 1
add("first ace, card number", places.min(axis=1), 53 / 5)

# A stick in three pieces: a triangle needs every piece below one half
u, v = rng.random((2, n))
add("stick, two cuts", np.maximum(np.maximum(np.minimum(u, v), abs(u - v)),
                                  1 - np.maximum(u, v)) < 0.5, 1 / 4)
long = np.maximum(u, 1 - u)                         # break the longer piece
add("stick, longer piece again", (long * np.maximum(v, 1 - v)) < 0.5,
    2 * np.log(2) - 1)

# Two patterns in the same tosses
tosses = rng.integers(0, 2, (n, 220))               # 1 is heads, 0 is tails
a, b, c = tosses[:, :-2], tosses[:, 1:-1], tosses[:, 2:]
hth = ((a == 1) & (b == 0) & (c == 1)).argmax(axis=1) + 3
htt = ((a == 1) & (b == 0) & (c == 0)).argmax(axis=1) + 3
add("wait for HTH", hth, 10)
add("wait for HTT", htt, 8)
add("HTH before HTT", hth < htt, 1 / 2)

# Six different stickers: how many packs for a full set? (lesson 2.5)
packs = rng.integers(0, 6, (n, 150))
seen = np.stack([(packs == k).argmax(axis=1) + 1 for k in range(6)])
add("full set of six", seen.max(axis=0), 6 * sum(1 / k for k in range(1, 7)))

# A gambler with 3 wants 10, fair game (lesson 4.2)
money, alive = np.full(n, 3), np.ones(n, bool)
while alive.any():
    money[alive] += 2 * rng.integers(0, 2, alive.sum()) - 1
    alive = (money > 0) & (money < 10)
add("gambler reaches 10 from 3", money == 10, 3 / 10)

# Two envelopes with the amounts 1 and 2, and what you hold in the end (Problem 4)
mine = rng.integers(1, 3, n)
add("envelopes, always change", 3 - mine, 3 / 2)
limit = rng.exponential(2, n)                       # drawn before you look
add("envelopes, random limit", np.where(mine < limit, 3 - mine, mine) == 2,
    (1 + np.exp(-1 / 2) - np.exp(-1)) / 2)

print(f"{'puzzle':<28}{'exact':>9}{'simulated':>12}")
for name, exact, mean, half in table:
    flag = "" if abs(mean - exact) < 1.6 * half else "   look again"
    print(f"{name:<28}{exact:9.4f}{mean:12.4f} ± {half:.4f}{flag}")`,
};

const offers: Cell = {
  id: "21.5/offers",
  title: "Look at some, then take the first that beats them",
  prints: ["best number to skip", "simulated"],
  code: String.raw`import numpy as np

def chance(skip, n):
    """Chance to end with the best of n offers in a random order."""
    if skip == 0:
        return 1 / n
    k = np.arange(skip + 1, n + 1)         # the place of the best offer
    return np.sum(skip / (k - 1)) / n

def play(offers, skip):
    """Which column does the rule take, in each row? The last one if none."""
    mark = offers[:, :skip].max(axis=1) if skip else np.full(len(offers), -np.inf)
    better = offers[:, skip:] > mark[:, None]
    better[:, -1] = True                   # somebody has to be taken at the end
    return skip + better.argmax(axis=1)

rng = np.random.default_rng(seed=37)
for n in (3, 10, 100):
    chances = [chance(s, n) for s in range(n)]
    skip = int(np.argmax(chances))
    x = rng.random((20_000, n))
    won = play(x, skip) == x.argmax(axis=1)
    half = 1.96 * won.std() / np.sqrt(len(won))
    print(f"{n:3} offers: best number to skip {skip:2}, "
          f"chance {max(chances):.4f}, simulated {won.mean():.4f} ± {half:.4f}")`,
};

const check: Cell = {
  id: "21.5/check",
  title: "All orders, one by one",
  prints: ["agree"],
  code: String.raw`from itertools import permutations

good = True
for n in range(2, 8):
    orders = np.array(list(permutations(range(n))), float)    # n! rows
    exact = [np.mean(play(orders, s) == orders.argmax(axis=1)) for s in range(n)]
    ours = [chance(s, n) for s in range(n)]
    good = good and np.allclose(exact, ours)
    print(f"{n} offers, {len(orders):5} orders:",
          "  ".join(f"{e:.3f}" for e in exact))
print("counting and formula agree:", good)`,
};

const sensitivity: Cell = {
  id: "21.5/sensitivity",
  title: "The best, or a good one?",
  prints: ["skip", "steps down"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=11)
n = 20
x = rng.random((40_000, n))                   # quality between 0 and 1
rows = np.arange(len(x))
skips = np.arange(n)
best = np.array([chance(s, n) for s in skips])
value = np.array([x[rows, play(x, s)].mean() for s in skips])

# If the range of offers is known: take one that beats what waiting is worth
worth = [0.5]                                 # one offer left
for _ in range(n - 1):
    worth.append((1 + worth[-1]**2) / 2)
limits = np.array([0] + worth[:-1])[::-1]     # one limit for each offer
steps = x[rows, (x >= limits).argmax(axis=1)]

print("skip   chance of the best   average quality")
for s in (0, 1, 2, 3, 4, 5, 7, 10, 14):
    print(f"{s:4}{best[s]:21.3f}{value[s]:18.3f}")
print(f"limits that go steps down: {np.mean(steps == x.max(axis=1)):.3f}, "
      f"average quality {steps.mean():.3f}")

fig, ax = plt.subplots()
ax.plot(skips, best, "o-", color="C1", label="chance of the very best")
ax.plot(skips, value, "o-", color="C0", label="average quality")
ax.set(xlabel="Offers only looked at, of 20", ylim=(0, 1),
       xticks=range(0, 20, 5))
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "21.5/fit",
  title: "Are the offers really in a random order?",
  prints: ["SYNTHETIC", "tilt", "the model promises"],
  code: String.raw`# SYNTHETIC records of 400 searches with 10 offers each. Good offers tend to
# come early here: each later place costs 0.12 standard deviations of quality
rng = np.random.default_rng(seed=8)
records = rng.standard_normal((400, 10)) - 0.12 * np.arange(10)
where = records.argmax(axis=1)                     # place of the best, 0 to 9
counts = np.bincount(where, minlength=10)
print("SYNTHETIC: 400 searches. Place of the best offer, first to last:")
print(" ", counts, " expected 40 each in a random order")

# Fit: the chance of place k is proportional to exp(-tilt * k)
def log_likelihood(tilt):
    p = np.exp(-tilt * np.arange(10))
    return counts @ np.log(p / p.sum())

tilts = np.linspace(-0.2, 0.6, 8001)
ll = np.array([log_likelihood(t) for t in tilts])
tilt = tilts[ll.argmax()]
inside = tilts[ll > ll.max() - 1.92]                # 95% range
print(f"tilt {tilt:.3f}, from {inside[0]:.3f} to {inside[-1]:.3f}\n")

print("skip   the model promises   the records give")
for s in range(6):
    won = play(records, s) == where
    half = 1.96 * won.std() / np.sqrt(len(won))
    print(f"{s:4}{chance(s, 10):21.3f}{won.mean():15.3f} ± {half:.3f}")`,
};

const waiting: Cell = {
  id: "21.5/waiting",
  title: "Your turn: the wait for any pattern",
  code: String.raw`import numpy as np

def expected_wait(pattern):
    """Mean number of tosses of a fair coin until 'pattern'
    comes up, for example 'HTH'. State j: the last tosses are
    the first j signs of the pattern, and no longer start fits.
    Each state gives one linear equation."""
    raise NotImplementedError

for pattern in ("H", "HH", "HT", "HTH", "HTT"):
    print(pattern, expected_wait(pattern))`,
  check: String.raw`for _p, _w in {"H": 2, "T": 2, "HT": 4, "HH": 6, "HTT": 8, "HTH": 10, "HHH": 14, "TTH": 8, "HTHT": 20, "HHTT": 16, "HHHHH": 62}.items():
    _got = expected_wait(_p)
    expect(_got is not None, "The function returns nothing.")
    expect(close(float(_got), _w, 1e-6), f"For {_p} the mean is {_w}, and you return {_got}. After a wrong toss, how much of the pattern is still there?")`,
  solution: String.raw`import numpy as np

def expected_wait(pattern):
    n = len(pattern)

    def state(tosses):
        """The longest start of the pattern that ends the tosses."""
        for j in range(min(n, len(tosses)), 0, -1):
            if tosses.endswith(pattern[:j]):
                return j
        return 0

    A, b = np.eye(n), np.ones(n)    # m[j] = 1 + mean of the next m
    for j in range(n):
        for toss in "HT":
            k = state(pattern[:j] + toss)
            if k < n:               # at n we are done, and m is 0
                A[j, k] -= 0.5
    return float(np.linalg.solve(A, b)[0])

for pattern in ("H", "HH", "HT", "HTH", "HTT"):
    print(pattern, round(expected_wait(pattern), 6))`,
};

export const cells = { puzzles, offers, check, sensitivity, fit, waiting };
