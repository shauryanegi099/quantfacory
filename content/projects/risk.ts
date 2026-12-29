import type { Project } from "./types";

const data = String.raw`import numpy as np
from scipy.stats import binom, norm

NAMES = ["shares A", "shares B", "bond", "gold"]
VALUES = np.array([4.0, 3.0, 2.0, 1.0]) * 1e6
DAYS = 2500
rng = np.random.default_rng(18)

# How nervous the market is: near 1 on a normal day, and slow to change.
nerves = np.ones(DAYS)
for t in range(1, DAYS):
    nerves[t] = nerves[t - 1]**0.975 * np.exp(0.10 * rng.normal())

# On nervous days the things in the book move together more closely.
calm = np.array([[1, .55, -.2, .05], [.55, 1, -.15, .05],
                 [-.2, -.15, 1, .2], [.05, .05, .2, 1]])
wild = np.array([[1, .85, .35, .1], [.85, 1, .3, .1],
                 [.35, .3, 1, .2], [.1, .1, .2, 1]])
draws = rng.normal(size=(DAYS, 4))
moves = np.where(nerves[:, None] > 1.5,
                 draws @ np.linalg.cholesky(wild).T,
                 draws @ np.linalg.cholesky(calm).T)
size = nerves / np.sqrt(rng.chisquare(6, size=DAYS) / 4)    # fat tails
returns = np.array([.0095, .0115, .0035, .008]) * size[:, None] * moves
returns += [.0003, .0003, .0001, .0001]

losses = -returns @ VALUES           # what today's book would have lost
print("SYNTHETIC: ten made-up years of daily returns.")
print(f"Book worth {VALUES.sum():,.0f}, {np.mean(nerves > 1.5):.0%} nervous days")
print(f"Typical day: {losses.std():,.0f}. Worst day: {losses.max():,.0f}")
`;

const tailShow = String.raw`big = 10_000 * np.random.default_rng(3).normal(size=1_000_000)
print("Known world, 1,000,000 with a spread of 1% a day")
print(f"  99% limit       {var(big, 0.99):>9,.0f}   exact 23,263")
print(f"  97.5% shortfall {es(big, 0.975):>9,.0f}   exact 23,378")
print("The book")
print(f"  99% limit       {var(losses, 0.99):>9,.0f}")
print(f"  97.5% shortfall {es(losses, 0.975):>9,.0f}")
`;
const shareShow = String.raw`for name, days in [("all days", nerves > 0), ("nervous days", nerves > 1.5)]:
    parts = contributions(VALUES, np.cov(returns[days].T), 0.99)
    print(f"{name}: limit {parts.sum():,.0f}")
    for who, part in zip(NAMES, parts):
        print(f"  {who:<9s}{part:>9,.0f}   {part / parts.sum():.0%}")
`;
const limitStart = String.raw`def bell_var(x, level):
    return x.mean() + norm.ppf(level) * x.std(ddof=1)


def bell_es(x, level):
    tail = norm.pdf(norm.ppf(level)) / (1 - level)
    return x.mean() + tail * x.std(ddof=1)


def pace(losses):
    """How large the losses have been lately, known the evening before."""
    out, seen = np.empty(len(losses)), np.mean(losses[:50]**2)
    for t in range(len(losses)):
        out[t] = np.sqrt(seen)
        seen = 0.94 * seen + 0.06 * losses[t]**2
    return out
`;
const limitShow = String.raw`WAYS = {"bell curve": (bell_var, bell_es, False),
        "history": (var, es, False),
        "scaled history": (var, es, True)}
limit99 = {name: limits(losses, v, 0.99, scaled)
           for name, (v, e, scaled) in WAYS.items()}

import matplotlib.pyplot as plt
fig, ax = plt.subplots(figsize=(8, 3.6))
days = np.arange(900, 1700)
ax.bar(days, losses[days] / 1e3, width=1, color="0.75")
for name, line in limit99.items():
    ax.plot(days, line[days] / 1e3, label=name)
ax.set(xlabel="day", ylabel="loss, in thousands", ylim=(-300, 1000))
ax.legend()
plt.show()
for name, line in limit99.items():
    print(f"{name:<15s} average limit {np.nanmean(line):>8,.0f}, "
          f"from {np.nanmin(line):,.0f} to {np.nanmax(line):,.0f}")
`;
const trialShow = String.raw`recent = pace(losses)
restless = recent > np.median(recent[500:])
print("99% limits on 2,000 days: 20 breaks expected")
for name, line in limit99.items():
    count, chance = trial(losses, line, 0.99)
    broken = losses > line
    print(f"{name:<15s}{count:>3d} breaks, chance {chance:.4f}. Quiet days "
          f"{broken[500:][~restless[500:]].mean():.1%}, "
          f"restless {broken[500:][restless[500:]].mean():.1%}")
`;
const depthShow = String.raw`for name, (v, e, scaled) in WAYS.items():
    line = limits(losses, v, 0.975, scaled)
    told = limits(losses, e, 0.975, scaled)
    count, _ = trial(losses, line, 0.975)
    print(f"{name:<15s}{count:>3d} breaks, loss / promised "
          f"{depth(losses, line, told):.2f}")
`;
const optionStart = String.raw`Z = np.linspace(-6, 6, 1201)
WEIGHTS = np.exp(-Z**2 / 2) / np.exp(-Z**2 / 2).sum()


def put_price(S, tau, sigma, strike=95.0):
    """An average over a grid, rate zero. S may be a list of prices."""
    spread = sigma * np.sqrt(tau)
    end = np.atleast_1d(S)[:, None] * np.exp(spread * Z - spread**2 / 2)
    return np.maximum(strike - end, 0) @ WEIGHTS


# The desk has also sold 200,000 puts on A. A stands at 100 today,
# the strike is 95, 21 trading days are left, the volatility is 20%.
SOLD, SIGMA = 200_000, 0.20
TODAY = put_price(100, 21 / 252, SIGMA)[0]
SLOPE = (put_price(100.01, 21 / 252, SIGMA)
         - put_price(99.99, 21 / 252, SIGMA))[0] / 0.02
`;
const optionShow = String.raw`print(f"Money taken for the puts: {SOLD * TODAY:,.0f}")
straight = SOLD * SLOPE * 100 * returns[:, 0]     # as if the price were a line
bent = option_loss(returns[:, 0])
for name, x in [("without the puts", losses),
                ("straight line", losses + straight),
                ("full value", losses + bent)]:
    print(f"{name:<17s} limit {var(x, 0.99):>8,.0f}   "
          f"shortfall {es(x, 0.975):>8,.0f}   worst {x.max():>10,.0f}")
`;
const stressShow = String.raw`print("Both shares fall. Volatility of the puts rises by one point per 1%.")
for fall in (0.03, 0.05, 0.10, 0.15, 0.20):
    shares, puts = stress(fall, 1.0)
    print(f"  {fall:.0%} down: shares {shares:>9,.0f}   puts {puts:>9,.0f}   "
          f"together {shares + puts:>9,.0f}")
for capital in (500_000, 1_000_000, 2_000_000):
    print(f"{capital:>9,d} is gone after a fall of "
          f"{breaking_point(capital, 1.0):.0%}, "
          f"or {breaking_point(capital, 0.0):.0%} with quotes that stand still")
`;
const sureShow = String.raw`limit, shortfall = lambda x: var(x, 0.99), lambda x: es(x, 0.975)
print("95% ranges in thousands, by length of the blocks")
for block in (1, 20, 60, 125):
    a = block_range(losses, limit, block, 1000, 4) / 1e3
    b = block_range(losses, shortfall, block, 1000, 4) / 1e3
    print(f"{block:>4d} days: limit {a[0]:.0f} to {a[1]:.0f}, "
          f"shortfall {b[0]:.0f} to {b[1]:.0f}")
`;

export const risk: Project = {
  slug: "risk-system",
  letter: "F",
  title: "A portfolio risk system",
  question: "How much can this book lose in a day, and how would you notice that your answer is wrong?",
  about: [
    "Every evening a bank asks one question about every book: how bad could tomorrow be? The answer is a number, and people act on it. They cut positions when it is too high and take more risk when it is low. So a wrong number is not a small thing.",
    "You will build the system that gives this number, put it on trial against ten made-up years, add options that break its assumptions, and ask what happens on a day that is not in the record. Losses count as positive throughout, as in lesson 18.9.",
  ],
  hours: "10 hours",
  needs: ["18.9", "18.10", "12.1", "3.7"],
  data: {
    intro: [
      "The book holds shares, a bond and gold, together worth ten million. You get ten years of daily returns, and with them the losses that today's book would have made on each of those days.",
      "Read how the data are made. The market has moods that last for weeks, and on nervous days the shares fall together, and the bond with them.",
    ],
    cell: {
      id: "projects/risk/data",
      title: "Ten made-up years",
      code: data,
      prints: ["SYNTHETIC", "Book worth 10,000,000, 19% nervous days", "Typical day: 86,381. Worst day: 641,155"],
    },
  },
  milestones: [
    {
      title: "Two numbers for one tail",
      task: [
        "Write `var(x, level)`, the smallest loss that a share `level` of the losses in `x` stays at or below. It is the limit from lesson 18.9, and one of the losses in the list.",
        "Write `es(x, level)`, the expected shortfall: the average of the worst losses, those that make up the share `1 - level`. The number of them need not be whole. With 250 losses and 97.5% it is 6.25, so the six worst count fully and the seventh with a weight of 0.25.",
        "The cell tests both on a bell curve, where the answers are known.",
      ],
      cell: {
        id: "projects/risk/tail",
        title: "Your limit and your shortfall",
        code: `def var(x, level):
    x = np.sort(x)
    raise NotImplementedError


def es(x, level):
    worst = np.sort(x)[::-1]
    raise NotImplementedError


${tailShow}`,
        solution: `def var(x, level):
    x = np.sort(x)
    return x[int(np.ceil(level * len(x) - 1e-9)) - 1]


def es(x, level):
    worst = np.sort(x)[::-1]
    share = (1 - level) * len(x)
    weight = np.clip(share - np.arange(len(x)), 0, 1)
    return worst @ weight / share


${tailShow}`,
        check: String.raw`x = np.random.default_rng(5).permutation(np.arange(1.0, 101.0))
v = var(x, 0.95)
expect(not close(v, 5, 1.01), "That is the other end of the list. Losses are positive here, so the bad ones are the large ones.")
expect(close(v, 95, 1e-9), f"In the losses 1 to 100, 95 of them are at or below 95. So the 95% limit is 95. You return {v:g}.")
expect(close(var(x[:0].tolist() + list(range(1, 11)), 0.95), 10, 1e-9), "With ten losses, 95% of them means at least 9.5, so all ten. Round the place upwards.")
e = es(x, 0.95)
expect(not close(e, 98.5, 1e-9), "You left out one of the five worst losses.")
expect(close(e, 98, 1e-9), f"The five worst of 1 to 100 are 96 to 100, with the average 98. You return {e:g}.")
e = es(np.arange(1.0, 251.0), 0.975)
expect(close(e, (250 + 249 + 248 + 247 + 246 + 245 + 0.25 * 244) / 6.25, 1e-9), f"With 250 losses the seventh worst counts with a weight of 0.25, which gives 247.36. You return {e:.2f}.")
`,
        prints: ["99% limit          23,281", "97.5% shortfall    23,391", "99% limit         278,473", "97.5% shortfall   285,551"],
      },
      comment: [
        "On a bell curve the 97.5% shortfall and the 99% limit are almost the same number, 23,378 and 23,263. On the book the shortfall is 2.5% larger, a first and weak sign of fat tails. The worst day is a stronger one: it lies more than seven typical days out.",
        "The two numbers answer different questions. The limit says what is passed on one day in a hundred. It says nothing about how far. If the worst day had cost ten times as much, the limit would be the same.",
      ],
    },
    {
      title: "Who brings the risk?",
      task: [
        "On a bell curve with average zero the limit is $z_\\alpha\\sqrt{v^\\top\\Sigma v}$, with the values $v$ of the positions and the covariance matrix $\\Sigma$ of their returns. Write `contributions(values, cov, level)`, which splits this number between the positions: position $i$ gets $z_\\alpha\\, v_i(\\Sigma v)_i/\\sqrt{v^\\top\\Sigma v}$.",
        "The parts add up to the whole. Before you run the cell, guess: the shares are 70% of the money. How much of the risk are they?",
      ],
      cell: {
        id: "projects/risk/parts",
        title: "Your split of the risk",
        code: `def contributions(values, cov, level):
    raise NotImplementedError


${shareShow}`,
        solution: `def contributions(values, cov, level):
    with_book = cov @ values                  # covariance with the whole book
    return norm.ppf(level) * values * with_book / np.sqrt(values @ with_book)


${shareShow}`,
        check: String.raw`v, c = np.array([3.0, 4.0]), np.diag([1.0, 1.0])
p = np.asarray(contributions(v, c, 0.99), float)
expect(p.shape == (2,), "Return one number for each position.")
expect(not close(p.sum(), 2.326348 * 7, 1e-3), "That adds the two risks as if they always came together. Use the covariance with the whole book.")
expect(close(p.sum(), 2.326348 * 5, 1e-4), f"Two independent positions of 3 and 4, each with a spread of 1, have a joint spread of 5. The parts must add up to 11.63. Yours add up to {p.sum():.2f}.")
expect(close(p[0] / p.sum(), 9 / 25, 1e-6), "The sum is right, but the split is not. For independent positions the parts go with the squares: 9 to 16.")
p = contributions(np.array([1.0, -1.0]), np.array([[1.0, 0.9], [0.9, 1.0]]), 0.99)
expect(np.allclose(p, 2.326348 * 0.1 / np.sqrt(0.2)), "A position that is held against another one should be handled with its sign.")
`,
        prints: ["all days: limit 200,993", "shares A   103,438   51%", "bond         4,001   2%", "nervous days: limit 368,047"],
      },
      comment: [
        "The shares are 70% of the money and 97% of the risk. The bond, a fifth of the money, brings 2%. A list of positions by value tells you little about where the danger is.",
        "A contribution also tells you what helps. Sell shares A for 100,000 and the limit falls by about 2,600, which is their part divided by their value. Sell the bond for the same money and it falls by 200.",
        "On nervous days the limit is 1.8 times as high. The part of the bond has more than tripled, because it no longer balances the shares.",
      ],
    },
    {
      title: "A limit for every day",
      task: [
        "Write `limits(losses, measure, level, scaled=False, window=500)`. For each day from 500 on it applies `measure` to the 500 losses **before** that day. The first 500 values are `nan`.",
        "With `scaled=True`, first bring the old losses to today's mood: divide each one by the pace of its own day and multiply it by the pace of today. The function `pace` is given. Its value for a day uses only the days before.",
        "Three ways then compete: a bell curve with the spread of the window, plain history, and scaled history.",
      ],
      cell: {
        id: "projects/risk/limits",
        title: "Your daily limits",
        code: `${limitStart}

def limits(losses, measure, level, scaled=False, window=500):
    out = np.full(len(losses), np.nan)
    now = pace(losses)
    raise NotImplementedError


${limitShow}`,
        solution: `${limitStart}

def limits(losses, measure, level, scaled=False, window=500):
    out = np.full(len(losses), np.nan)
    now = pace(losses)
    for t in range(window, len(losses)):
        past = losses[t - window:t]
        if scaled:
            past = past / now[t - window:t] * now[t]
        out[t] = measure(past, level)
    return out


${limitShow}`,
        check: String.raw`x = np.random.default_rng(2).normal(size=60)
biggest = lambda p, level: p.max()
a = np.asarray(limits(x, biggest, 0.99, window=20), float)
expect(a.shape == (60,), "Return one limit for every day.")
expect(np.isnan(a[:20]).all() and not np.isnan(a[20:]).any(), "The first 'window' days have no limit yet, and every later day has one.")
y = x.copy(); y[40] = 1000.0
b = np.asarray(limits(y, biggest, 0.99, window=20), float)
expect(b[40] < 100, "The limit for day 40 already knows the loss of day 40. Use only the days before.")
expect(b[41] == 1000.0, "The limit for day 41 does not know the loss of day 40. The window should end the evening before.")
expect(b[59] == 1000.0 or b[60 - 1] == 1000.0, "The window is shorter than 20 days.")
expect(np.allclose(a[20:], [x[t - 20:t].max() for t in range(20, 60)]), "The window does not hold the last 20 losses.")
s = np.asarray(limits(x, biggest, 0.99, True, 20), float)
p = pace(x)
expect(np.allclose(s[20:], [(x[t - 20:t] / p[t - 20:t] * p[t]).max() for t in range(20, 60)]), "Scaled: divide each old loss by the pace of its own day, and multiply by the pace of the day you set the limit for.")
`,
        prints: ["bell curve      average limit  201,626", "history         average limit  266,469", "scaled history  average limit  223,311"],
      },
      comment: [
        "Look at the picture. Plain history moves in steps: the limit jumps when a bad day enters the window and falls 500 days later when it leaves, for no reason that has to do with today. The scaled limit breathes with the market. It can also overshoot. After the wildest days it asks for 946,000, more than the book has ever lost.",
        "Which of the three is right? The picture cannot say. That takes a trial.",
      ],
    },
    {
      title: "Put the limits on trial",
      task: [
        "A 99% limit should be broken on one day in a hundred. Write `trial(losses, limit, level)`. It counts the days on which the loss is larger than the limit, skips days without a limit, and returns two numbers: the count, and the chance of that many breaks **or more** if the limit were right and the days independent.",
        "The cell then splits the days in two halves, quiet and restless, by the pace of the days before. A good limit is broken equally often in both.",
      ],
      cell: {
        id: "projects/risk/trial",
        title: "Your trial",
        code: `def trial(losses, limit, level):
    raise NotImplementedError


${trialShow}`,
        solution: `def trial(losses, limit, level):
    ready = ~np.isnan(limit)
    count = int(np.sum(losses[ready] > limit[ready]))
    return count, float(binom.sf(count - 1, ready.sum(), 1 - level))


${trialShow}`,
        check: String.raw`x = np.r_[np.zeros(95), np.full(5, 9.0)]
line = np.full(100, 1.0)
c, p = trial(x, line, 0.99)
expect(c == 5, f"Five of these losses are above the limit. You count {c}.")
expect(not close(p, 0.00053, 2e-5), "That is the chance of MORE than five. Five itself belongs to it.")
expect(not close(p, 0.99947, 1e-4) and not close(p, 0.99657, 1e-4), "That is the chance of so few breaks. The question is the chance of so many.")
expect(close(p, 0.00343, 2e-5), f"Five or more breaks in 100 days at a chance of 1% have the probability 0.0034. You return {p:.4f}.")
line = np.r_[np.full(50, np.nan), np.full(50, 1.0)]
c, p = trial(x, line, 0.99)
expect(c == 5 and close(p, 0.00015, 2e-5), "Days without a limit count neither as breaks nor as days.")
expect(close(trial(np.zeros(100), np.full(100, 1.0), 0.99)[1], 1.0, 1e-9), "Zero or more breaks happen for certain, so the chance is 1.")
`,
        prints: ["bell curve      45 breaks, chance 0.0000. Quiet days 0.4%, restless 4.1%", "history         25 breaks, chance 0.1557. Quiet days 0.1%, restless 2.4%", "scaled history  21 breaks, chance 0.4409. Quiet days 0.7%, restless 1.4%"],
      },
      comment: [
        "The bell curve is out: 45 breaks where 20 are expected.",
        "Plain history passes the count, 25 against 20, and still it is a bad limit. Of its 25 breaks 24 fall on restless days. It is too high when nothing happens and too low when it matters. A trial that only counts does not see that.",
        "Scaled history is not perfect either, 0.7% against 1.4%. With 21 breaks in all, 7 and 14, that could still be luck.",
        "One doubt about the method: the chance assumes independent days. Breaks that come in groups make large counts more likely than it says, so it is too strict with the first two.",
      ],
    },
    {
      title: "When the limit breaks, how bad is it?",
      task: [
        "The shortfall makes a promise as well: if the loss passes the 97.5% limit, it is this large on average. Write `depth(losses, limit, shortfall)`: the average of loss divided by promised shortfall, over the days on which the limit is broken. A result of 1 means that the promise was kept.",
        "Guess the number for the bell curve first.",
      ],
      cell: {
        id: "projects/risk/depth",
        title: "Your test of the shortfall",
        code: `def depth(losses, limit, shortfall):
    raise NotImplementedError


${depthShow}`,
        solution: `def depth(losses, limit, shortfall):
    broken = losses > limit                   # nan compares as False
    return np.mean(losses[broken] / shortfall[broken])


${depthShow}`,
        check: String.raw`x = np.array([1.0, 5.0, 2.0, 12.0])
line, told = np.full(4, 3.0), np.array([4.0, 5.0, 4.0, 6.0])
d = depth(x, line, told)
expect(not close(d, 17 / 11, 1e-6), "Divide day by day and average afterwards, so that calm and wild days count the same.")
expect(close(d, 1.5, 1e-9), f"The two breaks are 5 against a promise of 5, and 12 against 6. The average ratio is 1.5. You return {d:.3f}.")
line[1] = np.nan
expect(close(depth(x, line, told), 2.0, 1e-9), "A day without a limit is no break.")
`,
        prints: ["bell curve      59 breaks, loss / promised 1.43", "history         57 breaks, loss / promised 1.07", "scaled history  52 breaks, loss / promised 1.00"],
      },
      comment: [
        "With 97.5%, 50 breaks are expected, and the bell curve has 59. That looks almost fine. But when its limit breaks, the loss is 43% larger than it promised. The count at one level can look healthy while the tail behind it is wrong.",
        "This is why a level of 99% and a level of 97.5% can lead to different verdicts on the same method, and why the shortfall needs a test of its own.",
      ],
    },
    {
      title: "Now with options",
      task: [
        "The desk has sold 200,000 puts on share A. Write `option_loss(move, vol_move=0.0)`: what the desk loses on them by tomorrow evening if A moves by `move` (0.01 is one percent, and `move` may be a list) and the volatility in the option price changes by `vol_move`. One day has passed by then, so 20 trading days are left.",
        "The cell compares two ways to put the puts into the risk system: as a straight line, with today's delta, and with their full new value on every day of the record.",
      ],
      cell: {
        id: "projects/risk/options",
        title: "Your options in the book",
        code: `${optionStart}

def option_loss(move, vol_move=0.0):
    raise NotImplementedError


${optionShow}`,
        solution: `${optionStart}

def option_loss(move, vol_move=0.0):
    price = 100 * (1 + np.asarray(move))
    return SOLD * (put_price(price, 20 / 252, SIGMA + vol_move) - TODAY)


${optionShow}`,
        check: String.raw`q = np.asarray(option_loss(np.array([0.0, -0.10, 0.10])), float).ravel()
expect(q.shape == (3,), "'move' may be a list. Return one loss for each move.")
expect(q[1] > 0 > q[2], "The desk has sold the puts. If the share falls they cost more, and that is a loss, so a positive number.")
expect(not close(q[0], 0, 1), "If nothing moves, a day still passes, and the puts lose a little value. Price them with 20 days left.")
expect(close(q[0], -7217, 60), f"If nothing moves the desk gains about 7,200 from the passing day. You return {q[0]:,.0f}.")
expect(close(q[1], 978_259, 2_000), f"After a fall of 10% the desk loses about 978,000 on the puts. You return {q[1]:,.0f}.")
expect(float(np.ravel(option_loss(-0.10, 0.10))[0]) > q[1] + 50_000, "If the volatility rises as well, the loss must be larger.")
`,
        prints: ["Money taken for the puts: 115,418", "limit  278,473", "limit  413,152", "limit  494,805", "1,439,797"],
      },
      comment: [
        "The puts brought in 115,000. They raise the 99% limit from 278,000 to 495,000. The straight line sees only part of it, 413,000, because its slope is that of today. When the share falls, the puts start to behave like more and more shares.",
        "On the worst day of the record the straight line says 949,000 and the full value 1,440,000. For a book with sold options, the shortcut is wrong exactly where it matters.",
        "One thing is still too kind: the volatility in the option price stood still in all of these days. The next step moves it.",
      ],
    },
    {
      title: "Days that are not in the record",
      task: [
        "A record knows only what has happened. Write `stress(fall, nervous)`. Both shares fall by the share `fall`, bond and gold stand still, and the volatility of the puts rises by `nervous` points for each percent of the fall. Return two losses: that of the shares held, and that of the puts.",
        "Then turn the question around. Write `breaking_point(capital, nervous)`: the smallest fall, in whole percents from 1% to 40%, at which the two losses together are larger than `capital`. Return `None` if there is none.",
      ],
      cell: {
        id: "projects/risk/stress",
        title: "Your stress test",
        code: `def stress(fall, nervous):
    raise NotImplementedError


def breaking_point(capital, nervous):
    raise NotImplementedError


${stressShow}`,
        solution: `def stress(fall, nervous):
    shares = fall * (VALUES[0] + VALUES[1])
    puts = option_loss(-fall, nervous * fall)
    return float(shares), float(np.ravel(puts)[0])


def breaking_point(capital, nervous):
    for percent in range(1, 41):
        if sum(stress(percent / 100, nervous)) > capital:
            return percent / 100
    return None


${stressShow}`,
        check: String.raw`a, b = stress(0.10, 0.0)
expect(close(a, 700_000, 1), f"Shares A and B are worth seven million, so a fall of 10% costs 700,000. You return {a:,.0f}.")
expect(close(b, float(np.ravel(option_loss(-0.10))[0]), 1), "With nervous = 0 the puts lose what option_loss says for a fall of 10%.")
b = stress(0.10, 1.0)[1]
expect(close(b, float(np.ravel(option_loss(-0.10, 0.10))[0]), 1), "One point for each percent: a fall of 10% lifts the volatility by 0.10.")
p = breaking_point(500_000, 1.0)
expect(p is not None and sum(stress(p, 1.0)) > 500_000 >= sum(stress(p - 0.01, 1.0)), "This is not the smallest fall that uses up 500,000.")
expect(breaking_point(10**9, 1.0) is None, "If no fall up to 40% is enough, return None.")
`,
        prints: ["5% down", "20% down", "is gone after a fall of"],
      },
      comment: [
        "Without the puts, a million is gone when the shares fall by 15%. With them, 7% is enough. In the record the shares never fell by more than 9.5% in a day, so the table asks about days that history cannot show.",
        "The rise in volatility adds 153,000 to the loss at 10%. Here it moves the breaking point only a little, because the fall itself does most of the damage. For puts with a strike far below the price that can be the other way round.",
        "A stress test has no probability. It does not say how likely a fall of 7% is. It says what you have to believe to sleep well with this book. That is why it stands beside the limit and does not replace it.",
      ],
    },
    {
      title: "How sure are you of the number?",
      task: [
        "The 99% limit of ten years rests on 25 days beyond it. Write `block_range(x, measure, block, runs, seed)`. It builds new records by drawing blocks of `block` neighbouring days with replacement, until the record is full again, and applies `measure` to each. Return the 2.5% and the 97.5% quantile of the results.",
        "With `block=1` this is the ordinary bootstrap from lesson 3.7, which treats days as independent. Longer blocks keep the moods of the market together.",
      ],
      cell: {
        id: "projects/risk/sure",
        title: "Your error bar",
        code: `def block_range(x, measure, block, runs, seed):
    rng = np.random.default_rng(seed)
    raise NotImplementedError


${sureShow}`,
        solution: `def block_range(x, measure, block, runs, seed):
    rng = np.random.default_rng(seed)
    pieces = int(np.ceil(len(x) / block))
    start = rng.integers(0, len(x) - block + 1, size=(runs, pieces))
    days = start[:, :, None] + np.arange(block)
    days = days.reshape(runs, -1)[:, :len(x)]
    found = [measure(x[d]) for d in days]
    return np.quantile(found, [0.025, 0.975])


${sureShow}`,
        check: String.raw`x = np.arange(200.0)
seen = []
block_range(x, lambda r: seen.append(np.array(r)) or r.mean(), 10, 5, 1)
expect(len(seen) == 5 and all(len(r) == 200 for r in seen), "Each new record should be as long as the old one, and there should be one for each run.")
expect(all(np.all(np.diff(r)[np.arange(199) % 10 != 9] == 1) for r in seen), "Inside a block the days must stay neighbours, in their order.")
expect(any(not np.array_equal(r, seen[0]) for r in seen), "Every run should draw other blocks.")
z = np.random.default_rng(1).normal(2, 3, 400)
low, high = block_range(z, np.mean, 1, 2000, 5)
expect(close((high - low) / 2, 1.96 * z.std() / 20, 0.04), f"For the average of 400 independent values with spread 3 the range reaches about 0.29 to each side. Yours reaches {(high - low) / 2:.2f}.")
`,
        prints: ["1 days: limit 2", "125 days: limit 1"],
      },
      comment: [
        "Ten years of data, and the limit could be 200,000 or 350,000. The ranges grow with the length of the blocks, because bad days come together: 25 days beyond the limit are far fewer than 25 separate pieces of news.",
        "In this made-up world the truth can be found, by letting it run for two million days. The true limit is about 240,000 and the true shortfall about 254,000. Your record gave 278,000 and 286,000. Nothing was wrong with your code. The ten years were a little wilder than usual.",
        "The ranges can be tested in the same way. In 60 other worlds of ten years, the range from single days caught the true limit 42 times, and the one from blocks of 125 days 53 times. Neither reaches the 95% that is printed on it. An error bar needs a trial as well.",
      ],
    },
  ],
  report: [
    "How much can this book lose in a day? Which number would you give, with which range, and for what kind of day?",
    "Which position would you cut first, and how do you know?",
    "Which of the three limits would you use, and what did the other two do wrong? Which test showed it?",
    "Why did plain history pass one test and fail another?",
    "What did the puts do to the risk? What did the straight line miss?",
    "Which day would ruin the book, and is there a day like it in the record?",
    "What does your system still not see?",
  ],
  marking: [
    { name: "Limit and shortfall", points: 10, full: "Both pass, and you can explain the difference to somebody who has never heard of either.", half: "Both pass, but you describe only the limit." },
    { name: "Who brings the risk", points: 10, full: "The parts add up, and you use them to say what a sale would change.", half: "The parts add up, and you leave it there." },
    { name: "Daily limits", points: 15, full: "No limit knows its own day, and you tested that with a changed record.", half: "It passes the hidden check, and you did not test it yourself." },
    { name: "The trial", points: 20, full: "You report the count, the split into quiet and restless days, and the depth of the breaks.", half: "You report the count only." },
    { name: "Options", points: 15, full: "Full value in the main result, and you explain why the straight line falls short.", half: "Both numbers, without a reason." },
    { name: "Stress", points: 15, full: "You name the fall that uses up the capital, and say what you assumed about volatility.", half: "A table of scenarios without a conclusion." },
    { name: "Error bar and write-up", points: 15, full: "Two pages for a manager. The number comes with its range and with what the system cannot see.", half: "The number stands alone." },
  ],
};
