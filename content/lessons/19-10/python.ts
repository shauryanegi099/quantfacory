import type { Cell } from "@/lib/python/types";

const rule: Cell = {
  id: "19.10/rule",
  title: "The part, the aim, and three plans for the roster",
  prints: ["cost number  2   part 0.500", "cost number 56   part 0.125", "half of the gap each day     144.0", "all at once                  288.0"],
  code: String.raw`import numpy as np

def part(k):
    """Share of the gap to trade each day. Solves k a^2 + a = 1."""
    return 2 / (1 + np.sqrt(1 + 4 * k))

def aim_share(a, keep):
    """How much of today's target to aim at. 'keep' is the share of
    the target that is left, on average, after one day."""
    return a / (1 - (1 - a) * keep)

def follow(aim, a, start=0.0):
    """Close the part a of the gap to the aim, day after day."""
    held, now = np.empty(len(aim)), start
    for day, goal in enumerate(aim):
        now = now + a * (goal - now)
        held[day] = now
    return held

def bill(held, target, k, start=0.0):
    """Daily bill: (distance)^2 + k * (change)^2."""
    change = np.diff(held, prepend=start)
    return (held - target)**2 + k * change**2

for k in [2, 6, 20, 56]:
    a = part(k)
    print(f"cost number {k:2}   part {a:.3f}   "
          f"aim, if 0.70 stays: {aim_share(a, 0.70):.2f}   "
          f"if 0.98 stays: {aim_share(a, 0.98):.2f}")

# The roster: 10 guards today, 22 needed from now on, k = 2
need = np.full(200, 22.0)
print("\nBill until the roster is right")
for name, a in [("all at once", 1.0), ("a third of the gap each day", 1 / 3),
                ("half of the gap each day", part(2))]:
    held = follow(need, a, start=10)
    total = bill(held, need, 2, start=10).sum()
    print(f"{name:28}{total:6.1f}   days 1 to 3: {held[:3].round(1)}")`,
};

const check: Cell = {
  id: "19.10/check",
  title: "Does anything beat the rule?",
  prints: ["best plan 0.00000000", "best of 400 rules: part 0.200, share 0.700", "the formula", "hold nothing"],
  code: String.raw`from scipy.signal import lfilter

# 1. A target that is known in advance. The best plan of all plans
#    solves one linear equation per day. No formula for a is used.
days, k = 300, 20
rng = np.random.default_rng(seed=1910)
target = np.cumsum(rng.standard_normal(days))
A = np.eye(days) * (1 + 2 * k)
A[-1, -1] = 1 + k                                  # no day after the last
A -= k * (np.eye(days, k=1) + np.eye(days, k=-1))
best = np.linalg.solve(A, target)

a = part(k)
aim = target.copy()                                # average of what comes
for day in range(days - 2, -1, -1):
    aim[day] = a * target[day] + (1 - a) * aim[day + 1]
gap = np.abs(follow(aim, a) - best)[:200].max()
print(f"known target: largest difference to the best plan {gap:.8f}")

# 2. A target with surprises. Try 400 pairs of (part, share of target)
keep, n = 0.9, 100_000
shocks = np.sqrt(1 - keep**2) * rng.standard_normal(n)
target = lfilter([1], [1, -keep], shocks)

def average_bill(a, share):
    held = lfilter([a], [1, -(1 - a)], share * target)
    return bill(held, target, k).reshape(200, -1).mean(axis=1)

grid = np.linspace(0.05, 1, 20)
table = np.array([[average_bill(x, s).mean() for s in grid] for x in grid])
i, j = np.unravel_index(table.argmin(), table.shape)
print(f"\nbest of 400 rules: part {grid[i]:.3f}, share {grid[j]:.3f}, "
      f"bill {table.min():.4f}")
for name, x, s in [("the formula", a, aim_share(a, keep)),
                   ("today's target, same part", a, 1),
                   ("one-day answer", 1 / (1 + k), 1),
                   ("all the way", 1, 1), ("hold nothing", 1, 0)]:
    each = average_bill(x, s)
    print(f"{name:26} part {x:.3f}, share {s:.3f}, bill {each.mean():.4f}"
          f" ± {1.96 * each.std() / np.sqrt(200):.4f}")`,
};

const sensitivity: Cell = {
  id: "19.10/sensitivity",
  title: "What does a wrong input cost?",
  prints: ["cost number", "share that stays"],
  code: String.raw`import matplotlib.pyplot as plt

def exact_bill(a, share, keep, k):
    """Long-run average bill, for a target with spread 1."""
    b = 1 - a
    both = a * share / (1 - b * keep)              # held times target
    square = (a * share)**2 * (1 + b * keep) / ((1 - b**2) * (1 - b * keep))
    change = 2 * square - 2 * (b * square + a * share * keep * both)
    return square - 2 * both + 1 + k * change

k, keep = 56, 0.98
a = part(k)
lowest = exact_bill(a, aim_share(a, keep), keep, k)
saved = 1 - lowest                       # holding nothing costs exactly 1
print(f"hold nothing: 1.000   best rule: {lowest:.3f}")

wrong = np.array([1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8])
fig, axes = plt.subplots(1, 2, figsize=(9, 3.6), sharey=True)
print("\nshare of the possible saving that is left if you use")
line = []
for f in wrong:                          # a wrong cost number
    x = part(k * f)
    line.append((1 - exact_bill(x, aim_share(x, keep), keep, k)) / saved)
print("cost number times  ", *[f"{f:7.3f}" for f in wrong])
print("                   ", *[f"{v:7.0%}" for v in line])
axes[0].semilogx(wrong, line, "o-", color="C0")
axes[0].set_xlabel("Cost number used, divided by the true one")
axes[0].set_ylabel("Share of the saving that is left")

believed = np.array([0.7, 0.9, 0.95, 0.98, 0.99, 1.0])
line = [(1 - exact_bill(a, aim_share(a, b), keep, k)) / saved
        for b in believed]
print("share that stays   ", *[f"{b:7.2f}" for b in believed])
print("                   ", *[f"{v:7.0%}" for v in line])
axes[1].plot(believed, line, "o-", color="C1")
axes[1].axvline(keep, color="C2", linestyle="--")
axes[1].set_xlabel("Believed share that stays after a day (truth: 0.98)")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "19.10/fit",
  title: "Eight made-up years with forty shares",
  prints: ["SYNTHETIC", "all the way", "part of the way to the aim", "luck"],
  code: String.raw`KEEP = np.array([0.70, 0.98, 0.90])       # fast, slow, and a useless one
EDGE = np.array([0.03, 0.015, 0.0])       # true correlations, daily
LOAD = np.zeros((40, 5))                  # one market and four industries
LOAD[:, 0] = 0.8
LOAD[np.arange(40), 1 + np.arange(40) % 4] = 0.5
SPREAD = np.sqrt(0.8**2 + 0.5**2 + 1.2**2)
gamma, k = 0.05, 56

def made_up_market(rng, days):
    """SYNTHETIC returns in %, and three signals with spread 1."""
    e = rng.standard_normal((3, days + 200, 40))
    f = np.array([lfilter([1], [1, -p], np.sqrt(1 - p**2) * x, axis=0)
                  for p, x in zip(KEEP, e)])[:, 200:]
    r = rng.standard_normal((days, 5)) @ LOAD.T
    r += 1.2 * rng.standard_normal((days, 40))
    r[1:] += SPREAD * np.tensordot(EDGE, f, 1)[:-1]
    return f, r

def factor_table(r, count=5):
    """Covariances from a few principal components, as in lesson 18.4."""
    cov = np.cov(r.T)
    size, way = np.linalg.eigh(cov)
    common = (way[:, -count:] * size[-count:]) @ way[:, -count:].T
    return common + np.diag(np.diag(cov) - np.diag(common))

def holdings(f, r_old, edge, keep, cap=np.inf):
    """Four rules. All of them use the same forecasts."""
    table, a = factor_table(r_old), part(k)
    turn = np.linalg.inv(gamma * table) * r_old.std(axis=0)[:, None]
    target = np.tensordot(edge, f, 1) @ turn
    aim = np.tensordot(edge * aim_share(a, keep), f, 1) @ turn
    plans = {"all the way": target}
    for name, goal in [("part of the way to the target", target),
                       ("part of the way to the aim", aim)]:
        now, out = np.zeros(40), np.empty_like(goal)
        for day in range(len(goal)):
            now = np.clip(now + a * (goal[day] - now), -cap, cap)
            out[day] = now
        plans[name] = out
    return plans

def daily(held, r):
    """Gain of the next day, and the cost of today's trades."""
    move = np.diff(held, axis=0, prepend=0)
    cost = k * gamma / 2 * ((move @ TRUE) * move).sum(axis=1)
    return (held[:-1] * r[1:]).sum(axis=1), cost[:-1]

def ratio(x):
    return np.sqrt(252) * x.mean() / x.std()

TRUE = LOAD @ LOAD.T + 1.2**2 * np.eye(40)
rng = np.random.default_rng(seed=1913)
f, r = made_up_market(rng, 2016)
old, new = slice(0, 1008), slice(1008, 2016)

# Learn from the first four years only
x = f[:, :1007].reshape(3, -1)
y = (r[1:1008] / r[old].std(axis=0)).ravel()
edge = np.linalg.solve(x @ x.T, x @ y)
keep = np.array([np.corrcoef(s[:1007].ravel(), s[1:1008].ravel())[0, 1]
                 for s in f])
print("SYNTHETIC. Learned from years 1 to 4: correlations",
      edge.round(3), "± 0.010\n           shares that stay", keep.round(2))

print("\nYears 5 to 8                  before costs   after costs")
plans, worth = holdings(f[:, new], r[old], edge, keep), {}
for name, held in plans.items():
    gain, cost = daily(held, r[new])
    print(f"{name:32}{ratio(gain):5.2f}{ratio(gain - cost):14.2f} ± 0.98")
    risk = gamma / 2 * ((held @ TRUE) * held).sum(axis=1)[:-1]
    worth[name] = gain - cost - risk
gap = worth["part of the way to the aim"] - worth["part of the way to the target"]
blocks = gap[:1000].reshape(20, -1).mean(axis=1)         # 50 days each
print(f"aim minus target, worth per day: {blocks.mean():.3f} ± "
      f"{1.96 * blocks.std(ddof=1) / np.sqrt(20):.3f}")

# Luck: the same holdings, moved to days they were not made for
mine = plans["part of the way to the aim"]
lucky = []
for shift in range(100, 900, 5):
    gain, cost = daily(np.roll(mine, shift, axis=0), r[new])
    lucky.append(ratio(gain - cost))
print(f"luck, 160 shifted copies: average {np.mean(lucky):.2f}, "
      f"best {np.max(lucky):.2f}")
size = np.abs(mine).max(axis=1)
print(f"\nlargest holding of a day: {np.median(size):.2f} on a usual day")
for cap in [np.inf, 0.6, 0.3, 0.1]:
    held = holdings(f[:, new], r[old], edge, keep, cap)
    gain, cost = daily(held["part of the way to the aim"], r[new])
    print(f"no holding above {cap:3.1f}: ratio after costs "
          f"{ratio(gain - cost):.2f}, gain {252 * (gain - cost).mean():.0f}"
          " a year")`,
};

const yours: Cell = {
  id: "19.10/trade",
  title: "Your turn: next_holding",
  code: String.raw`import numpy as np

def next_holding(held, forecasts, keep, risk, k, limit):
    """What to hold in one share after today's trade.

    held:      what you hold now
    forecasts: expected return of the next day from each signal
    keep:      share of each forecast that is left after a day
    risk:      gamma times the variance of the return
    k:         cost number
    limit:     the holding must stay between -limit and +limit
    """
    raise NotImplementedError


print(next_holding(0.0, [0.02, 0.02], [0.7, 0.98], 0.04, 56, 5))`,
  check: String.raw`import numpy as np
_a = 2 / (1 + np.sqrt(1 + 4 * 6.0))
_f, _p = np.array([0.03, -0.01]), np.array([0.5, 0.9])
def _z(a): return a / (1 - (1 - a) * _p)
_out = next_holding(0.2, [0.03, -0.01], [0.5, 0.9], 0.05, 6.0, 10)
expect(_out is not None, "next_holding gives nothing back. Does it end with a return line?")
expect(np.size(_out) == 1, "Give back one number: the new holding.")
_out = float(np.squeeze(_out))
_good = 0.2 + _a * ((_z(_a) * _f).sum() / 0.05 - 0.2)
expect(not close(_out, 0.2 + _a * (_f.sum() / 0.05 - 0.2), 1e-9), "You trade towards today's target. Weigh each forecast with the share that its speed allows.")
expect(not close(_out, (_z(_a) * _f).sum() / 0.05, 1e-9), "That is the aim itself. Trade only the part a of the gap.")
expect(not close(_out, _a * (_z(_a) * _f).sum() / 0.05, 1e-9), "You forgot what is already held. Trade a part of the gap between the aim and the holding.")
expect(not close(_out, _good - 0.2, 1e-9), "That is the trade. Give back the holding after the trade.")
_b = 1 / (1 + 6.0)
expect(not close(_out, 0.2 + _b * ((_z(_b) * _f).sum() / 0.05 - 0.2), 1e-9), "1/(1+k) is the answer for one single day. The best part solves k a^2 + a = 1.")
expect(close(_out, _good, 1e-9), f"With k = 6 the part is 1/3. The new holding should be {_good:.4f}. Yours is {_out:.4f}.")
_low = float(np.squeeze(next_holding(0.0, [-5.0], [0.9], 0.05, 6.0, 2)))
expect(close(_low, -2, 1e-9), f"The limit holds on both sides. A very bad forecast should give -2 here. Yours is {_low:.3f}.")
_in = float(np.squeeze(next_holding(1.9, [0.15], [1.0], 0.05, 6.0, 2)))
expect(close(_in, 2, 1e-9), f"Trade first, then apply the limit to the new holding. From 1.9 with an aim of 3 the holding should be 2. Yours is {_in:.3f}.")`,
  solution: String.raw`import numpy as np

def next_holding(held, forecasts, keep, risk, k, limit):
    """What to hold in one share after today's trade.

    held:      what you hold now
    forecasts: expected return of the next day from each signal
    keep:      share of each forecast that is left after a day
    risk:      gamma times the variance of the return
    k:         cost number
    limit:     the holding must stay between -limit and +limit
    """
    a = 2 / (1 + np.sqrt(1 + 4 * k))
    share = a / (1 - (1 - a) * np.asarray(keep))
    aim = (share * np.asarray(forecasts)).sum() / risk
    new = held + a * (aim - held)
    return float(np.clip(new, -limit, limit))


print(next_holding(0.0, [0.02, 0.02], [0.7, 0.98], 0.04, 56, 5))`,
};

export const cells = { rule, check, sensitivity, fit, yours };
