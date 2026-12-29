import type { Project } from "./types";

const data = String.raw`import numpy as np

SHARES, DAYS = 24, 2520                 # four groups of six, ten years
LEARN, TRADE = 504, 126                 # learn on two years, trade half a year
PAIRS = np.array([(i, j) for i in range(SHARES) for j in range(i + 1, SHARES)])


def made_up_market(seed, ropes=True):
    """SYNTHETIC daily logarithms of prices, and the pairs tied by a rope."""
    rng = np.random.default_rng(seed)
    group = np.arange(SHARES) // 6
    moves = (0.0002 + 0.009 * rng.normal(size=(DAYS, 1))
             + 0.007 * rng.normal(size=(DAYS, 4))[:, group]
             + 0.010 * rng.normal(size=(DAYS, SHARES)))
    logs = np.log(50) + np.cumsum(moves, axis=0)
    tied = []
    for g in range(4 if ropes else 0):
        a, b = np.sort(rng.choice(6, 2, replace=False)) + 6 * g
        gap, keep = np.zeros(DAYS), 0.5 ** (1 / 12)     # half gone in 12 days
        shocks = 0.03 * np.sqrt(1 - keep**2) * rng.normal(size=DAYS)
        for t in range(1, DAYS):
            gap[t] = keep * gap[t - 1] + shocks[t]
        logs[:, b] = logs[:, a] + gap
        tied.append((a, b))
    return logs, tied


logs, tied = made_up_market(7)
print("SYNTHETIC: 24 made-up shares for ten years.")
print(f"{len(PAIRS)} pairs could be traded. In {len(tied)} of them "
      "a rope ties the two prices together.")
together = np.corrcoef(np.diff(logs, axis=0).T)
same = [together[i, j] for i, j in PAIRS if i // 6 == j // 6]
print(f"Correlation of daily moves within a group: median {np.median(same):.2f}")
`;

const fitShow = String.raw`def limit_by_simulation(days, runs, seed):
    """5% limit of the statistic for two shares that have nothing in common."""
    rng = np.random.default_rng(seed)
    out = []
    for _ in range(runs):
        x, y = np.cumsum(rng.normal(size=(2, days)), axis=1)
        out.append(pull(fit_gap(y, x)[0]))
    return np.quantile(out, 0.05)


LIMIT = limit_by_simulation(LEARN, 2000, seed=1)
print(f"Two strangers get below {LIMIT:.2f} with a chance of 5%")
past = logs[:LEARN]
for name, (a, b) in [("tied by a rope", tied[0]), ("same group only", (0, 1))]:
    gap, slope, level, width = fit_gap(past[:, b], past[:, a])
    print(f"{name:<16s} slope {slope:.2f}, width {width:.1%}, "
          f"statistic {pull(gap):.1f}")
`;
const fitCode = String.raw`def fit_gap(y, x):
    slope = np.cov(x, y, ddof=0)[0, 1] / np.var(x)
    level = y.mean() - slope * x.mean()
    gap = y - level - slope * x
    return gap, slope, level, gap.std()


def pull(gap):
    change, before = np.diff(gap), gap[:-1] - gap[:-1].mean()
    k = before @ change / (before @ before)
    rest = change - change.mean() - k * before
    error = np.sqrt(rest @ rest / (len(change) - 2) / (before @ before))
    return k / error
`;
const scanShow = String.raw`def report(past, ropes):
    found = scan(past)
    best = PAIRS[np.argsort(found)[:5]]
    real = sum((a, b) in ropes for a, b in best)
    return (found < LIMIT).sum(), real


passed, real = report(logs[:LEARN], tied)
print(f"Your market: {passed} of {len(PAIRS)} pairs pass, "
      f"{real} of the best five are real")
print("Ten markets without any rope, pairs that pass:")
print("  ", [int(report(made_up_market(seed, ropes=False)[0][:LEARN], [])[0])
             for seed in range(101, 111)])
`;
const ruleShow = String.raw`import matplotlib.pyplot as plt
a, b = tied[3]
_, slope, level, width = fit_gap(logs[:LEARN, b], logs[:LEARN, a])
days = np.arange(LEARN, LEARN + TRADE)
z = (logs[days, b] - level - slope * logs[days, a]) / width
held = hold_gap(z)
fig, ax = plt.subplots(figsize=(8, 3.4))
ax.plot(days, z, label="gap, in widths")
ax.step(days, held, where="post", label="held")
ax.axhline(2, color="0.6", lw=0.8)
ax.axhline(-2, color="0.6", lw=0.8)
ax.set(xlabel="day", ylabel="widths", ylim=(-2.6, 3.6))
ax.legend()
plt.show()
print(f"Days with a position: {np.mean(held != 0):.0%}, "
      f"trades opened: {np.sum((held != 0) & (np.r_[0, held[:-1]] == 0))}")
`;
const machineStart = String.raw`def backtest(logs, cost, peek=False, count=5):
    """Daily gains before costs, daily costs, and the pairs that were chosen."""
    raw, paid = np.zeros(DAYS), np.zeros(DAYS)
    chosen = []
    for start in range(LEARN, DAYS, TRADE):
        past = logs[start - LEARN:start]
        seen = logs[start - LEARN:start + TRADE] if peek else past
        now = logs[start - 1:start + TRADE]        # the evening before, and on
        for a, b in PAIRS[np.argsort(scan(past))[:count]]:
            _, slope, level, width = fit_gap(seen[:, b], seen[:, a])
            held = hold_gap((now[:, b] - level - slope * now[:, a]) / width)
            held[-1] = 0                           # closed on the last evening
            r, c = gains(held, now[:, b], now[:, a], slope, cost)
            raw[start:start + TRADE] += r / count
            paid[start:start + TRADE] += c / count
            chosen.append((a, b))
    return raw[LEARN:], paid[LEARN:], chosen


def ratio(x):
    return x.mean() / x.std() * np.sqrt(252)
`;
const moneyShow = String.raw`COST = 0.001                    # 10 basis points on everything that is traded
raw, paid, chosen = backtest(logs, COST)
net = raw - paid
print(f"Before costs {252 * raw.mean():.1%} a year, ratio {ratio(raw):.2f}")
print(f"After costs  {252 * net.mean():.1%} a year, ratio {ratio(net):.2f}")
real = sum((a, b) in tied for a, b in chosen)
print(f"{len(chosen)} pairs chosen in 16 half-years, {real} of them real")
fee = backtest(logs, 0.0)[1]                 # what remains is the lending fee
nothing_left = COST * (raw - fee).mean() / (paid - fee).mean()
print(f"Nothing is left at a cost of {1e4 * nothing_left:.0f} basis points")
`;
const spyShow = String.raw`def honest(logs):
    raw, paid, _ = backtest(logs, COST)
    return raw - paid


def peeking(logs):
    raw, paid, _ = backtest(logs, COST, peek=True)
    return raw - paid


for name, machine in [("honest", honest), ("peeking", peeking)]:
    empty = [ratio(machine(made_up_market(seed, ropes=False)[0]))
             for seed in range(101, 107)]
    print(f"{name:<8s} knows the future: {knows_the_future(machine, logs)}")
    print(f"         ratio in your market {ratio(machine(logs)):.2f}, "
          f"average of six empty markets {np.mean(empty):+.2f}")
`;
const sureShow = String.raw`print(f"Ratio after costs {ratio(net):.2f}")
for block in (1, 20, 60):
    low, high = ratio_range(net, block, 2000, seed=1)
    print(f"  blocks of {block:>2d} days: {low:.2f} to {high:.2f}")
`;
const luckShow = String.raw`EMPTY = ratios(range(200, 240), ropes=False)
print(f"40 empty markets: average {EMPTY.mean():+.2f}, spread {EMPTY.std():.2f}, "
      f"best {EMPTY.max():.2f}")
print(f"Yours: {ratio(net):.2f}. As good or better by luck: "
      f"{chance_of_luck(ratio(net), EMPTY):.1%}")
FULL = ratios(range(300, 340), ropes=True)
bar = np.quantile(EMPTY, 0.95)
print(f"40 markets with ropes: average {FULL.mean():.2f}, "
      f"from {FULL.min():.2f} to {FULL.max():.2f}")
print(f"  above {bar:.2f}, which luck passes in 5% of cases: "
      f"{np.mean(FULL > bar):.0%}")
`;

export const pairs: Project = {
  slug: "pairs-trading",
  letter: "E",
  title: "A pairs-trading backtest",
  question: "Your backtest makes money. How do you find out whether it found anything?",
  about: [
    "Two shares of the same kind drift through the years side by side. When the gap between them is unusually wide, you sell the dear one, buy the cheap one, and wait. It sounds like a machine for money. It is also one of the easiest ways to fool yourself.",
    "You will build the whole machine: the search for pairs, the trading rule, the costs. Then you turn against it. You test it for knowledge of the future, give its result an error bar, and let it loose in markets where there is nothing to find.",
  ],
  hours: "10 hours",
  needs: ["3.10", "19.2", "19.3", "19.5"],
  data: {
    intro: [
      "The market is made up, with 24 shares in four groups. Shares of a group move together. In each group one pair is more than that: a rope ties the two prices, so that their gap always comes back.",
      "The search will not be told which pairs have a rope. You can look at the end, because in a made-up market the truth can be known.",
    ],
    cell: {
      id: "projects/pairs/data",
      title: "Ten made-up years",
      code: data,
      prints: ["SYNTHETIC", "276 pairs could be traded. In 4 of them"],
    },
  },
  milestones: [
    {
      title: "The gap and its pull",
      task: [
        "Write `fit_gap(y, x)`. It draws the least-squares line of `y` on `x` and returns four things: the gap `y - level - slope * x`, the slope, the level, and the standard deviation of the gap.",
        "Write `pull(gap)`, the statistic from lesson 3.10. Regress the daily change of the gap on its value the day before, with a constant. Return the slope divided by its standard error. The more negative, the stronger the pull back.",
        "The usual limit of $-1.65$ does not hold here. The cell finds the right one by simulation: it runs your two functions on pairs of strangers.",
      ],
      cell: {
        id: "projects/pairs/gap",
        title: "Your gap and your test",
        code: `def fit_gap(y, x):
    raise NotImplementedError


def pull(gap):
    change, before = np.diff(gap), gap[:-1] - gap[:-1].mean()
    raise NotImplementedError


${fitShow}`,
        solution: `${fitCode}

${fitShow}`,
        check: String.raw`rng = np.random.default_rng(8)
x = np.cumsum(rng.normal(size=300)); e = rng.normal(size=300)
gap, slope, level, width = fit_gap(3 + 0.5 * x + 0 * e, x)
expect(close(slope, 0.5, 1e-9) and close(level, 3, 1e-9), "For y = 3 + 0.5 x the slope is 0.5 and the level 3. Are x and y the right way round?")
gap, slope, level, width = fit_gap(3 + 0.5 * x + e, x)
expect(close(np.mean(gap), 0, 1e-9) and close(width, np.std(gap), 0.01), "The gap must have the average zero, and the width is its standard deviation.")
X = np.column_stack([np.ones(299), e[:-1]]); d = np.diff(e)
c, r = np.linalg.lstsq(X, d, rcond=None)[:2]
t = c[1] / np.sqrt(r[0] / 297 * np.linalg.inv(X.T @ X)[1, 1])
p = pull(e)
expect(not close(p, c[1], 1e-3), "That is the slope alone. Divide it by its standard error.")
expect(close(p, t, 0.15), f"For this series the statistic is {t:.2f}. You return {p:.2f}.")
`,
        prints: ["Two strangers get below -3.3", "tied by a rope", "same group only"],
      },
      comment: [
        "The limit is near $-3.4$. The usual $-1.65$ would have let 70% of all strangers pass, because the line was chosen to make the gap look calm.",
        "The daily moves of the two pairs have correlations of 0.83 and 0.59. Both would look like a good pair to somebody who only checks correlation. The statistic tells them apart, at least here.",
      ],
    },
    {
      title: "Search all pairs",
      task: [
        "Write `scan(past)`: for every row `(a, b)` of `PAIRS` the statistic of the gap of share `b` on share `a`. `past` has one row for each day and one column for each share. A loop is fine. The rest of the project calls this function often, so make it quick if you like: all gaps can be computed at once.",
        "Before you run the cell, guess how many of the 276 pairs pass the 5% limit in a market **without** any rope.",
      ],
      cell: {
        id: "projects/pairs/scan",
        title: "Your search",
        code: `def scan(past):
    raise NotImplementedError


${scanShow}`,
        solution: `def scan(past):
    x = past - past.mean(axis=0)
    cov, (a, b) = x.T @ x, PAIRS.T
    gap = x[:, b] - cov[a, b] / cov[a, a] * x[:, a]      # days x pairs
    change, before = np.diff(gap, axis=0), gap[:-1] - gap[:-1].mean(axis=0)
    size = (before**2).sum(axis=0)
    k = (before * change).sum(axis=0) / size
    rest = change - change.mean(axis=0) - k * before
    return k / np.sqrt((rest**2).sum(axis=0) / (len(change) - 2) / size)


${scanShow}`,
        check: String.raw`p = np.cumsum(np.random.default_rng(4).normal(size=(120, SHARES)), axis=0)
s = np.asarray(scan(p), float)
expect(s.shape == (len(PAIRS),), "Return one number for each pair, in the order of PAIRS.")
want = [pull(fit_gap(p[:, b], p[:, a])[0]) for a, b in PAIRS[:12]]
back = [pull(fit_gap(p[:, a], p[:, b])[0]) for a, b in PAIRS[:12]]
expect(not np.allclose(s[:12], back, atol=1e-6), "You explain share a by share b. The task asks for b explained by a.")
expect(np.allclose(s[:12], want, atol=1e-6), "The numbers differ from pull(fit_gap(...)) for the same pairs.")
`,
        prints: ["Your market:", "Ten markets without any rope, pairs that pass:"],
      },
      comment: [
        "Twenty pairs pass in your market, and only four have a rope. In markets without any rope up to twenty pass as well.",
        "With a limit of 5%, 276 worthless pairs give about 14 false finds on average. The number jumps from 0 to 20 because the pairs share their shares. If one share happens to come back to where it was, many of its pairs pass together.",
        "So a pass is no proof. It is a reason to look closer. Taking the five lowest helps, and still two of your five are strangers.",
      ],
    },
    {
      title: "The rule",
      task: [
        "Write `hold_gap(z, enter=2, stop=4)`, the rule of lesson 19.5 for one gap. `z` is the gap in widths from its level, one value for each evening. Return what is held after each evening: $+1$ if the gap was bought because it was low, $-1$ if it was sold because it was high, 0 otherwise.",
        "Open when the distance is at least `enter` and less than `stop`. Close when the gap has reached or crossed its level. Close as well when the distance reaches `stop`, and then wait until the gap has crossed its level before you open again.",
      ],
      cell: {
        id: "projects/pairs/rule",
        title: "Your trading rule",
        code: `def hold_gap(z, enter=2, stop=4):
    held = np.zeros(len(z))
    raise NotImplementedError


${ruleShow}`,
        solution: `def hold_gap(z, enter=2, stop=4):
    held = np.zeros(len(z))
    now, barred = 0, 0                         # barred: side of the last stop
    for t, gap in enumerate(z):
        if barred * gap <= 0:
            barred = 0
        if now != 0 and abs(gap) >= stop:
            now, barred = 0, np.sign(gap)
        elif now * gap >= 0:                   # home again, or nothing held
            now = 0
        if now == 0 and barred == 0 and enter <= abs(gap) < stop:
            now = -np.sign(gap)
        held[t] = now
    return held


${ruleShow}`,
        check: String.raw`h = np.asarray(hold_gap(np.array([0.5, 2.1, 1.5, 0.3, -0.1, -1.0])), float)
expect(h.shape == (6,), "Return one value for each evening.")
expect(h[1] == -1, "The gap is 2.1 widths too high, so it is sold. That is -1.")
expect(h[2] == -1 and h[3] == -1, "Once open, the position stays until the gap reaches its level.")
expect(h[4] == 0, "The gap has crossed its level, so the position is closed.")
expect(np.array_equal(hold_gap(np.array([-2.5, -1.0, 0.2, 2.2])), [1, 1, 0, -1]), "A low gap is bought (+1), closed when it crosses zero, and a high one can be sold afterwards.")
expect(np.array_equal(hold_gap(np.array([2.5, 4.2, 3.0, 2.2, -0.1, 2.3])), [-1, 0, 0, 0, 0, -1]), "After the stop the gap must cross its level before a new position is opened.")
expect(np.array_equal(hold_gap(np.array([4.5, 0.0])), [0, 0]), "Beyond the stop nothing is opened.")
`,
        prints: ["Days with a position:"],
      },
      comment: [
        "Read the picture from left to right with a finger on the line. The position begins on the evening on which the gap is seen beyond 2, and it earns from the next day on.",
        "The rule decides with slope, level and width from the two years before. If the gap finds a new level, the rule does not know that. That is what the stop is for.",
      ],
    },
    {
      title: "From positions to money",
      task: [
        "Write `gains(held, y, x, slope, cost)` for one pair. All lists have one value for each evening, and `y` and `x` are logarithms of prices. What is held after one evening earns the move until the next. Return two lists that are one shorter: gains before costs, and costs.",
        "For $+1$ you own 1 of `y` and owe `slope` of `x`. Divide everything by the money at work, $1+|\\text{slope}|$. The gain of a share over a day is $e^{\\text{change}}-1$.",
        "Two things cost. `cost` is paid on every change of what is held, measured in units of the money at work, on the evening of the change. And the share that you owe was borrowed, for 1% a year on half of the money at work. The first evening counts as a change from 0.",
      ],
      cell: {
        id: "projects/pairs/money",
        title: "Your gains, and the whole machine",
        code: `def gains(held, y, x, slope, cost):
    raise NotImplementedError


${machineStart}

${moneyShow}`,
        solution: `def gains(held, y, x, slope, cost):
    move = np.expm1(np.diff(y)) - slope * np.expm1(np.diff(x))
    raw = held[:-1] * move / (1 + abs(slope))
    change = np.abs(np.diff(held, prepend=0))
    paid = cost * change[:-1] + np.abs(held[:-1]) * 0.01 / 252 / 2
    paid[-1] += cost * change[-1]              # closing on the last evening
    return raw, paid


${machineStart}

${moneyShow}`,
        check: String.raw`y, x = np.log(np.array([100.0, 110.0, 110.0, 99.0])), np.log(np.array([50.0, 50.0, 55.0, 55.0]))
r, c = gains(np.array([1.0, 1.0, 0.0, 0.0]), y, x, 1.0, 0.0)
expect(np.shape(r) == (3,) and np.shape(c) == (3,), "Four evenings have three days between them. Return three gains and three costs.")
expect(not close(r[0], 0.10, 1e-9), "Divide by the money at work: 1 plus the size of the slope.")
expect(close(r[0], 0.05, 1e-9), f"Share y rises by 10% while the gap is held. With slope 1 that earns 5% of the money at work. You return {r[0]:.4f}.")
expect(close(r[1], -0.05, 1e-9), "On the second day the share that you owe rises by 10%, so you lose 5%.")
expect(close(r[2], 0, 1e-12), "After the second evening nothing is held, so the last day earns nothing.")
r, c = gains(np.array([1.0, 1.0, 0.0, 0.0]), y, x, 1.0, 0.01)
expect(close(np.sum(c), 0.02 + 2 * 0.01 / 252 / 2, 1e-9), "Opening and closing cost 0.01 each, and the loan costs for two days.")
r, c = gains(np.array([0.0, 0.0, -1.0, 0.0]), y, x, 1.0, 0.01)
expect(close(np.sum(c), 0.02 + 0.01 / 252 / 2, 1e-9), "A position that is closed on the last evening still pays for closing.")
`,
        prints: ["Before costs", "After costs", "Nothing is left at a cost of"],
      },
      comment: [
        "Of 80 chosen pairs 47 are real, and they earn everything. The other 33 together earn nothing: before costs they are games of chance, and then they pay.",
        "Trading costs 0.6% a year and the loan 0.2%. Nothing is left at 83 basis points, so the result does not hang on the last basis point. For a rule that trades every day this test ends differently.",
        "A ratio of 1.18 looks good. Before you enjoy it, turn against it. The next three steps do that.",
      ],
    },
    {
      title: "Does the machine know the future?",
      task: [
        "Look at `peek` in the machine. With `peek=True` slope, level and width are fitted on the learning days **and** the half-year that is then traded. The choice of pairs stays honest. It is one word in one line, and such lines are written by accident.",
        "Write a test that finds this without reading the code. `knows_the_future(machine, logs)`: run the machine, then change all prices after some day, run it again, and compare the gains before that day. An honest machine cannot know the difference. The gains start with day `LEARN`. Choose a day in the middle of a trading period.",
      ],
      cell: {
        id: "projects/pairs/spy",
        title: "Your lie detector",
        code: `def knows_the_future(machine, logs):
    raise NotImplementedError


${spyShow}`,
        solution: `def knows_the_future(machine, logs):
    cut = LEARN + 5 * TRADE + TRADE // 2       # in the middle of a period
    other = logs.copy()
    shocks = np.random.default_rng(0).normal(size=(DAYS - cut, SHARES))
    other[cut:] += np.cumsum(0.02 * shocks, axis=0)
    before = cut - LEARN
    return not np.allclose(machine(logs)[:before], machine(other)[:before])


${spyShow}`,
        check: String.raw`good = lambda p: np.r_[0.0, np.diff(p[LEARN:, 0])]
bad = lambda p: np.r_[0.0, np.diff(p[LEARN:, 0])] * np.sign(p[-1, 0] - p[LEARN, 0] - 1e9 * (p[-1, 1] > logs[-1, 1]))
half = lambda p: np.concatenate([p[s:s + TRADE, 0] - p[s:s + TRADE, 0].mean() for s in range(LEARN, DAYS, TRADE)])
expect(not knows_the_future(good, logs), "This machine only uses prices up to each day, and you accuse it. Compare only the gains before the change.")
expect(knows_the_future(half, logs), "A machine that uses the average of the current half-year slipped through. Is your cut in the middle of a trading period?")
`,
        prints: ["honest   knows the future: False", "peeking  knows the future: True"],
      },
      comment: [
        "The peeking machine finds a ratio of about 1.4 in markets where there is **nothing** to find. If the level is fitted with the half-year that is traded, the gap has to come back to it, because the level was put there.",
        "The numbers alone would not have warned you. A ratio of 2.19 looks like good work. The detector found it without knowing where to look, and it works for every machine that takes prices and returns daily gains. Keep it for your own projects.",
      ],
    },
    {
      title: "An error bar for the result",
      task: [
        "Write `ratio_range(gain, block, runs, seed)`. Build new histories from blocks of `block` neighbouring days, drawn with replacement, as in lesson 19.2. Take the `ratio` of each one, and return the 2.5% and the 97.5% quantile.",
      ],
      cell: {
        id: "projects/pairs/sure",
        title: "Your error bar",
        code: `def ratio_range(gain, block, runs, seed):
    rng = np.random.default_rng(seed)
    raise NotImplementedError


${sureShow}`,
        solution: `def ratio_range(gain, block, runs, seed):
    rng = np.random.default_rng(seed)
    pieces = int(np.ceil(len(gain) / block))
    start = rng.integers(0, len(gain) - block + 1, size=(runs, pieces))
    days = (start[:, :, None] + np.arange(block)).reshape(runs, -1)
    found = [ratio(gain[d[:len(gain)]]) for d in days]
    return np.quantile(found, [0.025, 0.975])


${sureShow}`,
        check: String.raw`g = np.random.default_rng(3).normal(0.05, 1, 1000)
low, high = ratio_range(g, 1, 2000, 7)
expect(low < ratio(g) < high, "The range should hold the ratio itself.")
expect(close((high - low) / 2, 1.96 * np.sqrt(252 / 1000), 0.08), f"For 1,000 independent days the range reaches about 0.98 to each side. Yours reaches {(high - low) / 2:.2f}.")
w = np.repeat(np.random.default_rng(4).normal(size=100), 10)
a, b = ratio_range(w, 1, 1000, 7), ratio_range(w, 50, 1000, 7)
expect(b[1] - b[0] > 1.5 * (a[1] - a[0]), "If days repeat in groups of ten, long blocks must give a much wider range. Do the days of a block stay together?")
`,
        prints: ["Ratio after costs", "blocks of 60 days:"],
      },
      comment: [
        "The range goes from about 0.5 to 1.9. Zero lies outside, so eight years are enough to say that this is probably not nothing. They are not enough to say whether it is good or very good.",
        "The length of the blocks matters little here. Positions last for days or weeks, and the market has no moods.",
      ],
    },
    {
      title: "Let it loose where there is nothing",
      task: [
        "The error bar asks how much the result would shake. The better question is what the machine reports when there is nothing to find. Write `ratios(seeds, ropes)`: for each seed make a market, run the honest machine, and return the ratios after costs.",
        "Write `chance_of_luck(value, empty)`: the share of empty markets that do as well as `value` or better. Count your own market as one more, so $(1+\\text{as good})/(1+n)$. Otherwise the answer could be zero, and no list of 40 markets can prove that.",
      ],
      cell: {
        id: "projects/pairs/luck",
        title: "Your empty markets",
        code: `def ratios(seeds, ropes):
    raise NotImplementedError


def chance_of_luck(value, empty):
    raise NotImplementedError


${luckShow}`,
        solution: `def ratios(seeds, ropes):
    return np.array([ratio(honest(made_up_market(seed, ropes)[0]))
                     for seed in seeds])


def chance_of_luck(value, empty):
    return (1 + np.sum(np.asarray(empty) >= value)) / (1 + len(empty))


${luckShow}`,
        check: String.raw`expect(close(chance_of_luck(2.0, np.array([0.0, 1.0, 2.0, 3.0])), 0.6, 1e-9), "Two of these four are as good as 2.0. With your own market that is 3 of 5.")
expect(close(chance_of_luck(9.0, np.zeros(19)), 0.05, 1e-9), "If none of 19 is as good, the answer is 1 in 20, not zero.")
r = np.asarray(ratios([501, 502], False), float)
expect(r.shape == (2,), "Return one ratio for each seed.")
expect(close(r[0], ratio(honest(made_up_market(501, False)[0])), 1e-9), "Use the honest machine, after costs, in a market without ropes.")
expect(not close(ratios([501], True)[0], r[0], 1e-6), "'ropes' has no effect. Pass it on to the market.")
`,
        prints: ["40 empty markets: average", "As good or better by luck:", "40 markets with ropes: average"],
      },
      comment: [
        "None of 40 empty markets does as well as yours. The 2.4% is 1 in 41, the smallest number that 40 markets can give. With more markets it could fall further.",
        "The average of the empty markets is below zero, which is the cost of trading for nothing. The best of them reaches 0.90. Somebody who had only seen that one would have written a report about it.",
        "Now the other side. With real ropes the ratio is 0.89 on average, so your market was a kind one. And in about one of eight such markets the machine stays below the bar. It would be right, and you would have thrown it away.",
        "One warning remains. You ran one set of rules, with 2, 4, five pairs and two years. If you try twelve sets and keep the best, the empty markets have to be allowed the same twelve.",
        "Try it with `enter`. Opening at 2 widths is a habit and not a result: for costs as low as these, lesson 19.5 opens much nearer. In the 40 markets with ropes a band of 1 gives 1.11 on average, against 0.89 for a band of 2.",
        "In your own market 1.5 looks best, with 1.76. But if you choose the best of the bands 0.75, 1, 1.5, 2 and 2.5 **after** you have seen the results, the bar that luck passes in 5% of cases moves from 0.53 to 0.71. So work the band out beforehand, as the lesson does.",
      ],
    },
  ],
  report: [
    "What does the machine do on a single evening, in words that need no formula?",
    "How many of the chosen pairs were real, and what did the others do to the result?",
    "How much is left after costs, and at what cost is nothing left?",
    "How do you know that no number from the future slipped in?",
    "What is the ratio, with its range, and what does the range say about zero?",
    "What does the machine report in markets where there is nothing to find?",
    "What would you want to know about a real market before you believed this result there?",
  ],
  marking: [
    { name: "Gap and search", points: 15, full: "The limit comes from simulation, and you explain why so many worthless pairs pass it.", half: "The search runs, and you believe every pair that passes." },
    { name: "Rule and money", points: 20, full: "Tested by hand on short lists, with costs and the loan, and earning only from the next day on.", half: "It passes the hidden checks." },
    { name: "The future", points: 20, full: "Your detector finds the peeking machine, and you can say how a real project would slip into it.", half: "You know the word look-ahead, and tested nothing." },
    { name: "Error bar", points: 15, full: "A range from blocks, and a sentence on what eight years can show.", half: "A range from single days." },
    { name: "Empty markets", points: 20, full: "The result stands beside the results of luck, and you report the chance.", half: "Empty markets are mentioned, without a number." },
    { name: "The write-up", points: 10, full: "Two pages that would let somebody decide to stop, not only to go on.", half: "A curve that rises." },
  ],
};
