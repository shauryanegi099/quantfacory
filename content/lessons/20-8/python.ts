import type { Cell } from "@/lib/python/types";

const exact: Cell = {
  id: "20.8/exact",
  title: "The exact rule, from the last day backwards",
  prints: ["best rule", "best fixed plan"],
  code: String.raw`import itertools
import numpy as np

# Ten lots of 10,000 shares, five days. Money in units of the price.
LOTS, DAYS = 10, 5
IMPACT = np.array([150.0, 450.0])   # per lot squared: busy day, quiet day
RISK = 80.0                         # per squared lot that stays overnight
MOVE = 20_000.0                     # a typical daily move of one lot
MIX = np.full((2, 2), 0.5)          # tomorrow's kind of day, given today's

def solve(impact=IMPACT, risk=RISK, mix=MIX):
    """Bellman equation. Returns the best rule and its average score."""
    value = np.zeros((2, LOTS + 1))
    rule = np.zeros((DAYS, 2, LOTS + 1), int)
    for i in reversed(range(DAYS)):
        later, value = mix @ value, np.zeros((2, LOTS + 1))
        for m in range(2):
            for left in range(LOTS + 1):
                sell = np.arange(left + 1)
                if i == DAYS - 1:
                    sell = sell[-1:]            # the last day sells the rest
                keep = left - sell
                q = impact[m] * sell**2 + risk * keep**2 + later[m, keep]
                rule[i, m, left] = sell[q.argmin()]
                value[m, left] = q.min()
    return rule, value[:, LOTS].mean()

def judge(rule, impact=IMPACT, risk=RISK, mix=MIX):
    """Average score of any rule, without drawing random numbers."""
    left, value = np.arange(LOTS + 1), np.zeros((2, LOTS + 1))
    for i in reversed(range(DAYS)):
        later = mix @ value
        sell = left if i == DAYS - 1 else np.minimum(rule[i], left)
        keep = np.broadcast_to(left - sell, value.shape)
        value = (impact[:, None] * sell**2 + risk * keep**2
                 + np.take_along_axis(later, keep, axis=1))
    return value[:, LOTS].mean()

def fixed(plan):
    """A plan made in the morning of the first day, as a rule."""
    return np.array(plan)[:, None, None] * np.ones((1, 2, LOTS + 1), int)

best, best_score = solve()
plans = [p for p in itertools.product(range(LOTS + 1), repeat=DAYS - 1)
         if sum(p) <= LOTS]
plan = min(plans, key=lambda p: judge(fixed(p + (0,))))
rng = np.random.default_rng(seed=208)
luck = [judge(rng.integers(0, np.arange(LOTS + 1) + 1, (DAYS, 2, LOTS + 1)))
        for _ in range(300)]

print("Average score: impact bill plus price of risk")
for name, score in [("best rule", judge(best)),
                    (f"best fixed plan {plan}", judge(fixed(plan + (0,)))),
                    ("two lots every day", judge(fixed([2] * DAYS))),
                    ("everything on day 1", judge(fixed([LOTS] * DAYS))),
                    ("a random rule", np.mean(luck))]:
    print(f"  {name:30}{score:9,.0f}   {score / best_score - 1:+7.1%}")
print("\nLots to sell on day 1 to 4, if this many are left")
print("left       " + "".join(f"{x:4d}" for x in range(1, LOTS + 1)))
for m, name in enumerate(["busy", "quiet"]):
    for i in (0, 3):
        print(f"{name:6}day {i + 1}"
              + "".join(f"{a:4d}" for a in best[i, m, 1:]))`,
};

const check: Cell = {
  id: "20.8/check",
  title: "Change one decision, play it, compare with lesson 19.9",
  prints: ["single changes", "played"],
  code: String.raw`# 1. Change the rule in one single state. Is it ever cheaper?
worse, equal, better = 0, 0, 0
for i, m in itertools.product(range(DAYS - 1), range(2)):
    for left in range(1, LOTS + 1):
        for a in range(left + 1):
            other = best.copy()
            other[i, m, left] = a
            if a != best[i, m, left]:
                gap = judge(other) - best_score
                worse += gap > 1e-6
                equal += abs(gap) <= 1e-6
                better += gap < -1e-6
print(f"single changes: {better} cheaper, {worse} dearer, "
      f"{equal} without effect")

# 2. Play the rule on simulated markets, with the moves of the price
def play(rule, sales, seed):
    rng = np.random.default_rng(seed)
    left = np.full(sales, LOTS)
    impact, risk, market = np.zeros((3, sales))
    for i in range(DAYS):
        m = rng.integers(0, 2, sales)
        sell = left if i == DAYS - 1 else rule[i, m, left]
        left = left - sell
        impact += IMPACT[m] * sell**2 * rng.uniform(0.5, 1.5, sales)
        risk += RISK * left**2
        market -= MOVE * left * rng.normal(size=sales)
    return impact, risk, market

impact, risk, market = play(best, 200_000, seed=209)
def error(x):
    return 1.96 * x.std() / np.sqrt(len(x))
print(f"exact {best_score:,.0f}, played {(impact + risk).mean():,.0f} "
      f"± {error(impact + risk):,.0f}")
print(f"with the moves of the price {(impact + risk + market).mean():,.0f} "
      f"± {error(impact + risk + market):,.0f}")
print(f"one sale: impact {impact.mean():,.0f}, "
      f"and the price adds ±{market.std():,.0f}")

# 3. Every day alike: this must be the schedule of lesson 19.9
rule, score = solve(impact=np.array([300.0, 300.0]))
left, lots = LOTS, []
for i in range(DAYS):
    lots.append(int(rule[i, 0, left]))
    left -= lots[-1]
kappa = np.arccosh(1 + RISK / 600)
t = np.arange(DAYS + 1)
smooth = LOTS * np.sinh(kappa * (DAYS - t)) / np.sinh(kappa * DAYS)
print("every day alike:   ", lots)
print("schedule of 19.9:  ", np.round(-np.diff(smooth), 2))`,
};

const learn: Cell = {
  id: "20.8/learn",
  title: "Q-learning: practise, note, repeat",
  prints: ["practice sales", "market part"],
  code: String.raw`import matplotlib.pyplot as plt

def practise(sales, marks, noise, explore=0.3, learners=30, seed=210):
    """Q-learning, many learners side by side. Extra score at the marks."""
    rng = np.random.default_rng(seed)
    who = np.arange(learners)
    q = np.zeros((learners, DAYS, 2, LOTS + 1, LOTS + 1))
    for left in range(LOTS + 1):
        q[..., left, left + 1:] = np.inf        # cannot sell what is not there
        q[:, -1, :, left, :left] = np.inf       # the last day sells the rest
    tried = np.zeros(q.shape)
    extra = []
    for k in range(1, sales + 1):
        left = np.full(learners, LOTS)
        kind = rng.integers(0, 2, (DAYS + 1, learners))
        luck, test, pick = rng.random((3, DAYS, learners))
        move = noise * rng.normal(size=(DAYS, learners))
        for i in range(DAYS):
            m, m2 = kind[i], kind[i + 1]
            sell = q[who, i, m, left].argmin(axis=1)
            if i < DAYS - 1:                    # sometimes try something else
                other = (pick[i] * (left + 1)).astype(int)
                sell = np.where(test[i] < explore, other, sell)
            keep = left - sell
            bill = (IMPACT[m] * sell**2 * (0.5 + luck[i])
                    + RISK * keep**2 + move[i] * keep)
            if i < DAYS - 1:
                bill = bill + q[who, i + 1, m2, keep].min(axis=1)
            here = (who, i, m, left, sell)
            tried[here] += 1
            q[here] += (bill - q[here]) / tried[here]**0.7
            left = keep
        if k in marks:
            rules = q.argmin(axis=-1)
            extra.append([judge(r) / best_score - 1 for r in rules])
    return np.array(extra)

marks = [10, 30, 100, 300, 1000, 3000]
raw = practise(3000, marks, noise=MOVE)
clean = practise(3000, marks, noise=0.0)
print("Extra score of the learned rule (30 learners, average ± error)")
print("practice sales   sees the whole bill   market part taken out")
def half(x):
    return 1.96 * x.std() / np.sqrt(len(x))
for k, a, b in zip(marks, raw, clean):
    print(f"{k:14,}   {a.mean():10.0%} ± {half(a):4.0%}   "
          f"{b.mean():14.1%} ± {half(b):5.1%}")
print(f"for comparison: two lots every day "
      f"{judge(fixed([2] * DAYS)) / best_score - 1:.0%}")

fig, ax = plt.subplots(figsize=(6.4, 3.8))
ax.semilogx(marks, 100 * raw.mean(axis=1), "o-", color="C1",
            label="sees the whole bill")
ax.semilogx(marks, 100 * clean.mean(axis=1), "o-", color="C0",
            label="market part taken out")
ax.axhline(40.2, color="C4", linestyle="--", label="two lots every day")
ax.axhline(0, color="C2", linestyle="--", label="exact rule")
ax.set_xlabel("practice sales")
ax.set_ylabel("extra score, %")
ax.legend(fontsize=8)
plt.show()`,
};

const wrong: Cell = {
  id: "20.8/wrong",
  title: "A perfect pupil of a wrong simulator",
  prints: ["impact in the simulator", "first day"],
  code: String.raw`# The pupil solves the simulator exactly. Then the rule meets the real market.
print("impact in the simulator   first day   it promises   it costs   extra")
for factor in (0.0, 0.1, 0.25, 0.5, 1.0, 2.0, 4.0):
    rule, promise = solve(impact=factor * IMPACT)
    cost = judge(rule)
    day1 = rule[0, :, LOTS].mean()
    print(f"{factor:12.2f} of real {day1:12.1f} {promise:13,.0f} "
          f"{cost:10,.0f} {cost / best_score - 1:+7.0%}")

print("\nchance that tomorrow is like today, in the simulator (real: 0.5)")
for stay in (0.1, 0.3, 0.7, 0.9):
    mix = np.array([[stay, 1 - stay], [1 - stay, stay]])
    cost = judge(solve(mix=mix)[0])
    print(f"{stay:12.1f}  extra {cost / best_score - 1:+6.1%}")

print("\nexploration: how often the learner tries something else")
for explore in (0.02, 0.1, 0.3, 1.0):
    late = practise(1000, [1000], noise=0.0, explore=explore)[0]
    print(f"{explore:12.2f}  extra after 1,000 sales {late.mean():6.1%} "
          f"± {half(late):.1%}")`,
};

const fit: Cell = {
  id: "20.8/fit",
  title: "Learning from a replay of old prices",
  prints: ["the replay promises to save", "without any pattern"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    moves = np.diff(np.log(prices))
    print(f"Your file: {len(moves):,} days")
else:
    # SYNTHETIC days, not a real market: no pattern at all
    maker = np.random.default_rng(seed=80)
    moves = 0.02 * maker.standard_t(4, 2016) * np.sqrt(2 / 4)
    print("SYNTHETIC: 2,016 days without any pattern, 2% a day")
moves = 100 * moves / moves.std() * 0.02       # a share of 100, sigma = 2

ALIKE = np.array([300.0, 300.0])               # all days cost the same
def pupil(old):
    """State: did the price fall (0) or rise (1) yesterday? The learner
    knows impact and risk, and averages the next move over the replay."""
    up = (old[:-1] > 0).astype(int)
    mean = np.array([old[1:][up == s].mean() for s in (0, 1)])
    error = np.array([old[1:][up == s].std() / np.sqrt((up == s).sum())
                      for s in (0, 1)])
    return mean, 1.96 * error

def solve_with(mean):
    """Bellman equation again. Waiting now earns the mean of the next move."""
    value = np.zeros((2, LOTS + 1))
    rule = np.zeros((DAYS, 2, LOTS + 1), int)
    for i in reversed(range(DAYS)):
        later, new = value.mean(axis=0), np.zeros((2, LOTS + 1))
        for s, left in itertools.product(range(2), range(LOTS + 1)):
            sell = np.arange(left + 1) if i < DAYS - 1 else np.array([left])
            keep = left - sell
            q = (300 * sell**2 + RISK * keep**2
                 - 10_000 * keep * mean[s] + later[keep])
            rule[i, s, left], new[s, left] = sell[q.argmin()], q.min()
        value = new
    return rule, value[:, LOTS].mean()

plain = judge(fixed(plan + (0,)), impact=ALIKE)
nights = 6 + 4 + 2 + 1                         # lots times nights in this plan
def promised(mean, promise):
    """Saving against the fixed plan, inside the replay."""
    return plain - 10_000 * nights * mean.mean() - promise
early = moves[:len(moves) // 2]
mean, error = pupil(early)
rule, promise = solve_with(mean)
for s, name in enumerate(["a fall", "a rise"]):
    print(f"after {name}: next move {mean[s]:+.2f} ± {error[s]:.2f} a share")
print(f"the replay promises to save {promised(mean, promise):,.0f} "
      f"against the fixed plan {plan}")

late = moves[len(moves) // 2:]
starts = np.arange(1, len(late) - DAYS, DAYS)
def replay(rule):
    left, score = np.full(len(starts), LOTS), np.zeros(len(starts))
    for i in range(DAYS):
        s = (late[starts + i - 1] > 0).astype(int)
        sell = left if i == DAYS - 1 else np.minimum(rule[i, s, left], left)
        left = left - sell
        score += (300 * sell**2 + RISK * left**2
                  - 10_000 * left * late[starts + i])
    return score
gain = replay(fixed(plan + (0,))) - replay(rule)
print(f"on {len(starts)} later sales it saves {gain.mean():,.0f} "
      f"± {half(gain):,.0f}")

maker = np.random.default_rng(seed=81)
both = []
for _ in range(200):
    old = 2.0 * maker.standard_t(4, 1008) * np.sqrt(2 / 4)
    m = pupil(old)[0]
    r, p = solve_with(m)
    both.append([promised(m, p), judge(r, impact=ALIKE) - plain])
both = np.array(both)
print("200 made-up histories without any pattern:")
print(f"  promised saving {both[:, 0].mean():,.0f} ± {half(both[:, 0]):,.0f}")
print(f"  true extra cost {both[:, 1].mean():,.0f} ± {half(both[:, 1]):,.0f}")`,
};

const yours: Cell = {
  id: "20.8/backward",
  title: "Your turn: the Bellman equation",
  code: String.raw`import numpy as np

def backward(impact, risk, lots, days):
    """
    Sell all lots within the days. Every day is alike.
    Selling a lots costs impact * a**2,
    keeping k lots overnight costs risk * k**2.
    On the last day everything must go.
    Returns (value, first): the smallest total cost for
    0, 1, ..., lots left on the first day, and how many
    lots to sell on that day in each case.
    """
    raise NotImplementedError

print(backward(300.0, 80.0, 4, 2))`,
  check: String.raw`import itertools
import numpy as np

def _brute(impact, risk, lots, days):
    best = (np.inf, 0)
    for p in itertools.product(range(lots + 1), repeat=days - 1):
        if sum(p) > lots:
            continue
        p = p + (lots - sum(p),)
        left, cost = lots, 0.0
        for a in p:
            left -= a
            cost += impact * a**2 + risk * left**2
        if cost < best[0] - 1e-9:
            best = (cost, p[0])
    return best

try:
    _out = backward(300.0, 80.0, 4, 2)
except NotImplementedError:
    raise AssertionError("The function is still empty. Replace the last line.")
expect(_out is not None, "Return two arrays: the value and the first sale.")
_v, _f = (np.asarray(x, dtype=float) for x in _out)
expect(_v.shape == (5,) and _f.shape == (5,),
       "Both arrays need one entry for each number of lots, from 0 to lots.")
_one = np.asarray(backward(300.0, 80.0, 4, 1)[0], dtype=float)
expect(np.allclose(_one, 300.0 * np.arange(5)**2),
       "With one day left everything must be sold: the value is "
       "impact * lots**2.")
if close(_v[4], 2400.0, 1e-6):
    raise AssertionError("The lots that stay overnight cost risk * k**2. "
                         "This part is missing.")
for _case in [(300.0, 80.0, 4, 2), (300.0, 80.0, 7, 4), (150.0, 40.0, 6, 5),
              (100.0, 900.0, 5, 3), (500.0, 0.0, 6, 3)]:
    _v, _f = (np.asarray(x, dtype=float) for x in backward(*_case))
    for _n in range(_case[2] + 1):
        _c, _ = _brute(_case[0], _case[1], _n, _case[3])
        expect(close(_v[_n], _c, 1e-6),
               f"For {_n} lots and {_case[3]} days the smallest cost is "
               f"{_c:,.0f}, and you have {_v[_n]:,.0f}.")
        _k = _n - _f[_n]
        expect(0 <= _k <= _n, "You cannot sell more lots than are left.")
        _rest = _brute(_case[0], _case[1], int(_k), _case[3] - 1)[0]
        expect(close(_case[0] * _f[_n]**2 + _case[1] * _k**2 + _rest, _c, 1e-6),
               "The values are right, but the first sale does not reach them.")`,
  solution: String.raw`import numpy as np

def backward(impact, risk, lots, days):
    value = impact * np.arange(lots + 1.0)**2
    first = np.arange(lots + 1)
    for _ in range(days - 1):
        new = np.zeros(lots + 1)
        for left in range(lots + 1):
            sell = np.arange(left + 1)
            keep = left - sell
            q = (impact * sell**2 + risk * keep**2
                 + value[keep])
            first[left] = sell[q.argmin()]
            new[left] = q.min()
        value = new
    return value, first

print(backward(300.0, 80.0, 4, 2))`,
};

export const cells = { exact, check, learn, wrong, fit, yours };
