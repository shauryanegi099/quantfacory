import type { Project } from "./types";

const data = String.raw`import numpy as np

YEAR, DAYS, MONTHS, STRIKE = 252, 21, 240, 100
rng = np.random.default_rng(2024)

# Volatility drifts from month to month around 16%.
log_vol = np.empty(MONTHS)
log_vol[0] = np.log(0.16)
for m in range(1, MONTHS):
    pull = 0.75 * (log_vol[m - 1] - np.log(0.16))
    log_vol[m] = np.log(0.16) + pull + 0.17 * rng.normal()

# Buyers of options see it coming, but not exactly, and pay a little extra.
implied = np.exp(log_vol + 0.10 * rng.normal(size=MONTHS)) + 0.017

daily = np.exp(log_vol)[:, None] / np.sqrt(YEAR)
steps = daily * rng.normal(size=(MONTHS, DAYS)) - daily**2 / 2
crash = rng.uniform(size=MONTHS) < 0.03          # a few months get a crash
when = rng.integers(2, DAYS, size=MONTHS)
size = -rng.uniform(0.06, 0.13, size=MONTHS)
steps[np.arange(MONTHS), when] += np.where(crash, size, 0)
steps += 0.00272 / DAYS      # makes up for the crashes: no drift on average

# One row per month: the price at the start, then after each of 21 days.
prices = 100 * np.exp(np.cumsum(np.c_[np.zeros(MONTHS), steps], axis=1))
moves = np.diff(np.log(prices), axis=1)
realised = np.sqrt(YEAR * np.mean(moves**2, axis=1))

print("SYNTHETIC: every number below is made up.")
print(f"{MONTHS} months of {DAYS} days, {crash.sum()} of them with a crash")
print(f"Implied volatility, average:  {implied.mean():.1%}")
print(f"Realised volatility, average: {realised.mean():.1%}")
print(f"Implied was higher in {np.mean(implied > realised):.0%} of the months")
`;

export const hedging: Project = {
  slug: "delta-hedging-study",
  letter: "B",
  title: "A delta-hedging study",
  question: "When does selling volatility make money?",
  about: [
    "Options often cost more than the share's movement later justifies. So a trader sells one, holds shares against it, and hopes to keep the difference. In most months that works. Then comes a month in which it does not.",
    "You will build the whole study: a pricer, a hedging engine, a test of the engine, twenty years of made-up history, and an honest error bar. The rate is zero throughout, and each option is a one-month call with strike 100 on a share that starts at 100.",
  ],
  hours: "8 hours",
  needs: ["12.1", "12.5", "12.6", "3.7"],
  data: {
    intro: ["Every month gives you two things: the implied volatility at which you sell, and the path of the share for the next 21 trading days. Read how the data are made. You will want to know it when you explain your results."],
    cell: {
      id: "projects/hedging/data",
      title: "Twenty years of made-up months",
      code: data,
      prints: ["SYNTHETIC", "240 months of 21 days, 6 of them with a crash", "average:  18.3%", "average: 16.9%", "77% of the months"],
    },
  },
  milestones: [
    {
      title: "A price and a delta, without a formula",
      task: [
        "Write `price_and_delta(S, K, tau, sigma)` for a call. With a zero rate, the share at expiry is $S\\,e^{\\sigma\\sqrt\\tau\\,z-\\sigma^2\\tau/2}$ with $z$ standard normal, under the pricing measure. Average the payoff over a fine grid of values of $z$.",
        "For the delta, ask what one more unit of $S$ does to the payoff at each grid point. Above the strike the payoff rises by the growth of the share. Below it, nothing changes. Average that.",
        "`S` may be a list of prices. Return two arrays of the same length.",
      ],
      cell: {
        id: "projects/hedging/pricer",
        title: "Your pricer",
        code: String.raw`import numpy as np

NODES = np.linspace(-7, 7, 2801)
WEIGHTS = np.exp(-NODES**2 / 2)
WEIGHTS /= WEIGHTS.sum()             # the normal law on a grid


def price_and_delta(S, K, tau, sigma):
    S = np.atleast_1d(np.asarray(S, float))
    raise NotImplementedError


price, delta = price_and_delta([90, 100, 110], 100, 21 / 252, 0.2)
print(price.round(3), delta.round(3))
`,
        solution: String.raw`import numpy as np

NODES = np.linspace(-7, 7, 2801)
WEIGHTS = np.exp(-NODES**2 / 2)
WEIGHTS /= WEIGHTS.sum()             # the normal law on a grid


def price_and_delta(S, K, tau, sigma):
    S = np.atleast_1d(np.asarray(S, float))
    spread = sigma * np.sqrt(tau)
    growth = np.exp(spread * NODES - spread**2 / 2)
    end = S[:, None] * growth        # one row per price, one column per outcome
    price = np.maximum(end - K, 0) @ WEIGHTS
    delta = np.where(end > K, growth, 0) @ WEIGHTS
    return price, delta


price, delta = price_and_delta([90, 100, 110], 100, 21 / 252, 0.2)
print(price.round(3), delta.round(3))
`,
        check: String.raw`import numpy as np
p, d = price_and_delta([100.0], 100, 1.0, 0.2)
expect(np.shape(p) == (1,) and np.shape(d) == (1,), "Return two arrays, each with one value for every price in S.")
expect(not close(p[0], 11.0, 0.8) , "The average of the share itself is not S. Did you leave out the term with minus half the variance in the exponent?")
expect(close(p[0], 7.9656, 0.01), f"With S = K = 100, one year and 20% volatility the price is 7.966. Yours is {p[0]:.3f}.")
expect(not close(d[0], 0.4602, 0.004), "That is the chance of ending above the strike. Each outcome above it must count with its growth.")
expect(close(d[0], 0.5398, 0.004), f"The delta of the same option is 0.540. Yours is {d[0]:.3f}.")
p, d = price_and_delta([50.0, 200.0], 100, 0.25, 0.3)
expect(p[0] < 0.01 and close(p[1], 100, 0.05), "Far below the strike the price should be near 0, far above it near S - K.")
expect(d[0] < 0.01 and d[1] > 0.99, "Far below the strike the delta should be near 0, far above it near 1.")
`,
        prints: ["[ 0.073  2.303 10.125]", "[0.036 0.512 0.954]"],
      },
      comment: [
        "The grid price is exact to about four digits. The delta is a little rougher, because its payoff jumps at the strike and a grid point sits on one side or the other. For hedging that hardly matters: 0.002 of a share.",
        "The delta here is the average growth over the outcomes above the strike. That is larger than the chance of ending above it, 0.460 for the one-year option against a delta of 0.540. The two are easy to mix up. Lesson 11.5 keeps them apart.",
      ],
    },
    {
      title: "Sell one option and hedge it for a month",
      task: [
        "Write `hedge_month(path, sigma, every=1, cost=0.0)`. You sell the call at the price for volatility `sigma`. On day 0, and then on every day that `every` divides, you change your holding to the delta for the days that are left. Between those days you hold still.",
        "Each trade costs `cost` times the value traded. On the last day you sell the shares, which costs too, and pay the option's payoff. Return your profit.",
      ],
      cell: {
        id: "projects/hedging/engine",
        title: "Your hedging engine",
        code: String.raw`def hedge_month(path, sigma, every=1, cost=0.0):
    days = len(path) - 1
    raise NotImplementedError


print("Nothing moves:   ", round(hedge_month(np.full(22, 100.0), 0.2), 3))
up = np.r_[100, np.full(21, 120.0)]
print("Up 20 overnight: ", round(hedge_month(up, 0.2), 3))
print("First month:     ", round(hedge_month(prices[0], implied[0]), 3))
`,
        solution: String.raw`def hedge_month(path, sigma, every=1, cost=0.0):
    days = len(path) - 1
    premium, _ = price_and_delta(path[0], STRIKE, days / YEAR, sigma)
    profit, held = premium[0], 0.0
    for d in range(days):
        if d % every == 0:
            _, delta = price_and_delta(path[d], STRIKE, (days - d) / YEAR, sigma)
            profit -= cost * abs(delta[0] - held) * path[d]
            held = delta[0]
        profit += held * (path[d + 1] - path[d])
    profit -= cost * held * path[-1]             # sell what is left
    return profit - max(path[-1] - STRIKE, 0)


print("Nothing moves:   ", round(hedge_month(np.full(22, 100.0), 0.2), 3))
up = np.r_[100, np.full(21, 120.0)]
print("Up 20 overnight: ", round(hedge_month(up, 0.2), 3))
print("First month:     ", round(hedge_month(prices[0], implied[0]), 3))
`,
        check: String.raw`import numpy as np
flat = np.full(22, 100.0)
up = np.r_[100.0, np.full(21, 120.0)]
down = np.r_[100.0, np.full(21, 80.0)]
x = hedge_month(flat, 0.2)
expect(not close(x, 0, 0.01), "If the share never moves you keep the whole premium. You seem to have left it out.")
expect(close(x, 2.303, 0.01), f"If the share never moves you keep the premium, 2.303. You report {x:.3f}.")
x = hedge_month(up, 0.2)
expect(not close(x, 12.53, 0.3), "You did not pay the option's payoff at the end.")
expect(close(x, 2.303 + 0.5115 * 20 - 20, 0.08), f"After a jump from 100 to 120 on the first night the result is about -7.47. You report {x:.2f}. The shares held during the jump are the ones you chose before it.")
x = hedge_month(down, 0.2)
expect(close(x, 2.303 - 0.5115 * 20, 0.08), f"After a jump from 100 to 80 the result is about -7.93. You report {x:.2f}.")
zigzag = 100 + 3 * (np.arange(22) % 2)
a, b = hedge_month(zigzag, 0.2, every=1), hedge_month(zigzag, 0.2, every=99)
expect(abs(a - b) > 0.5, "every=99 should trade once, on day 0, and never again.")
expect(close(b, 2.303 + 0.5115 * 3 - 3, 0.05), "With a single trade on day 0, the profit is the premium, plus the first delta times the whole move of the share, minus the payoff.")
c = hedge_month(flat, 0.2, every=99, cost=0.01)
expect(not close(c, 2.303 - 0.5115, 0.02), "You paid to buy the shares, but not to sell them at the end.")
expect(close(c, 2.303 - 2 * 0.5115, 0.02), "Costs: pay cost times the value of what you trade, on the way in and on the way out. Only the change of your holding is a trade.")
`,
        prints: ["Nothing moves:    2.303", "Up 20 overnight:  -7.4", "First month:"],
      },
      comment: [
        "Look at the two jumps. A move of 20 up loses about 7.5, and a move of 20 down loses about 7.9. The hedge protects against direction, but not against size. A seller of options loses from any large move that comes between two trades.",
      ],
    },
    {
      title: "Test the engine in a world where you know the answer",
      task: [
        "Never trust an engine on history before it has passed a test with a known answer. Write `known_world(real, sold, runs, seed)`. It simulates `runs` months of a share with volatility `real`, no drift and no jumps, sells and hedges at volatility `sold`, and returns all the profits.",
        "Two facts are known. The average profit must be the price at `sold` minus the price at `real`. And when both are 20%, the spread of the profits must be near the rule from lesson 12.5, which gives about 0.45 here.",
      ],
      cell: {
        id: "projects/hedging/known",
        title: "Your test of the engine",
        code: String.raw`def known_world(real, sold, runs, seed):
    rng = np.random.default_rng(seed)
    raise NotImplementedError


for real in (0.15, 0.20, 0.25):
    x = known_world(real, 0.20, 1000, 1)
    told = price_and_delta(100, 100, DAYS / YEAR, 0.20)[0][0]
    told -= price_and_delta(100, 100, DAYS / YEAR, real)[0][0]
    error = x.std(ddof=1) / np.sqrt(len(x))
    print(f"real {real:.0%}: average {x.mean():+.3f} +- {2 * error:.3f}, "
          f"theory {told:+.3f}, spread {x.std(ddof=1):.3f}")
`,
        solution: String.raw`def known_world(real, sold, runs, seed):
    rng = np.random.default_rng(seed)
    step = real / np.sqrt(YEAR)
    moves = step * rng.normal(size=(runs, DAYS)) - step**2 / 2
    paths = 100 * np.exp(np.cumsum(np.c_[np.zeros(runs), moves], axis=1))
    return np.array([hedge_month(p, sold) for p in paths])


for real in (0.15, 0.20, 0.25):
    x = known_world(real, 0.20, 1000, 1)
    told = price_and_delta(100, 100, DAYS / YEAR, 0.20)[0][0]
    told -= price_and_delta(100, 100, DAYS / YEAR, real)[0][0]
    error = x.std(ddof=1) / np.sqrt(len(x))
    print(f"real {real:.0%}: average {x.mean():+.3f} +- {2 * error:.3f}, "
          f"theory {told:+.3f}, spread {x.std(ddof=1):.3f}")
`,
        check: String.raw`import numpy as np
x = np.asarray(known_world(0.2, 0.2, 300, 8), float)
expect(x.shape == (300,), "Return one profit for each of the runs.")
expect(np.array_equal(x, known_world(0.2, 0.2, 300, 8)), "The same seed should give the same profits. Make the generator inside the function, from the seed.")
expect(not np.array_equal(x, known_world(0.2, 0.2, 300, 9)), "Another seed should give other profits.")
expect(abs(x.mean()) < 0.12, f"Sold at 20% in a world of 20%, the average profit is zero, give or take. Yours is {x.mean():.3f}. Does your share have a drift?")
expect(0.33 < x.std() < 0.55, f"The spread of the profits should be between 0.35 and 0.5. Yours is {x.std():.3f}. Check that a day is 1/252 of a year in the simulation too.")
expect(abs(known_world(0.25, 0.2, 300, 8).mean() + 0.576) < 0.15, "Sold at 20% in a world of 25%, the average loss is about 0.58.")
`,
        prints: ["real 15%: average +0.604 +- 0.024, theory +0.576", "average +0.025 +- 0.027, theory +0.000, spread 0.433", "average -0.556 +- 0.037, theory -0.576"],
      },
      comment: [
        "All three averages come out a little high, and the first lies just outside its range. Is the engine wrong? The three worlds use the same random draws, so they share the same luck. A run with a million months settles it: the difference shrinks to 0.0004, no more than its own error. Try other seeds and watch the sign change.",
        "The spread at 20% is a little below the rule of thumb, because that rule keeps only the leading term, and 21 trades are not many.",
        "The averages do not depend on how well you hedge. The share has no drift, so holding shares wins or loses nothing on average. Hedging buys you a smaller spread, not a better average.",
      ],
    },
    {
      title: "Twenty years of selling",
      task: [
        "Now the history. Write `history(every=1, cost=0.0)`, which returns the profit of every month, sold at that month's implied volatility.",
        "Then look at the numbers a manager would show, and at the ones a manager would rather not: the share of winning months, the average, the worst months, and what the crash months did to the total.",
      ],
      cell: {
        id: "projects/hedging/history",
        title: "Your twenty years",
        code: String.raw`def history(every=1, cost=0.0):
    raise NotImplementedError


pnl = history()
worst = np.sort(pnl)[:5]
print(f"Winning months:        {np.mean(pnl > 0):.0%}")
print(f"Average a month:       {pnl.mean():+.3f}")
print(f"Spread:                {pnl.std(ddof=1):.3f}")
print(f"Total of 240 months:   {pnl.sum():+.1f}")
print(f"The five worst months: {worst.round(1)}, together {worst.sum():.1f}")
`,
        solution: String.raw`import matplotlib.pyplot as plt


def history(every=1, cost=0.0):
    return np.array([hedge_month(prices[m], implied[m], every, cost)
                     for m in range(MONTHS)])


pnl = history()
worst = np.sort(pnl)[:5]
print(f"Winning months:        {np.mean(pnl > 0):.0%}")
print(f"Average a month:       {pnl.mean():+.3f}")
print(f"Spread:                {pnl.std(ddof=1):.3f}")
print(f"Total of 240 months:   {pnl.sum():+.1f}")
print(f"The five worst months: {worst.round(1)}, together {worst.sum():.1f}")

plt.plot(np.cumsum(pnl))
plt.xlabel("Month")
plt.ylabel("Total profit so far")
plt.show()
`,
        check: String.raw`import numpy as np
x = np.asarray(history(), float)
expect(x.shape == (240,), "Return one profit for each of the 240 months.")
expect(not np.allclose(x, [hedge_month(prices[m], implied.mean()) for m in range(240)]), "Every month has its own implied volatility. You used one for all.")
expect(np.allclose(x, [hedge_month(prices[m], implied[m]) for m in range(240)]), "Some months differ from your own engine run on that month's prices and implied volatility.")
expect(not np.allclose(x, history(cost=0.001)), "history does not pass the cost on to the engine.")
expect(not np.allclose(x, history(every=5)), "history does not pass every on to the engine.")
`,
        prints: ["Winning months:        73%", "Average a month:       +0.133", "Total of 240 months:   ", "+32.0", "together -23.0"],
      },
      comment: [
        "Nearly three months in four win. The average is positive. Then look at the last line: five months out of 240 lost 23, and the total profit of twenty years is 32.",
        "A record like this looks calm until the month that matters. Someone who had only seen five good years would have judged the risk from the wrong sample.",
      ],
    },
    {
      title: "What decides a month?",
      task: [
        "Theory from lesson 12.6: the seller earns roughly the gamma-weighted gap between implied variance and realised variance. So the squared volatilities should explain most of the profit.",
        "Write `explain(pnl, implied, realised)`. Fit a straight line of the profit on `implied**2 - realised**2` by least squares. Return the slope, the intercept and $R^2$, the share of the variance that the line explains.",
      ],
      cell: {
        id: "projects/hedging/explain",
        title: "Your explanation",
        code: String.raw`def explain(pnl, implied, realised):
    raise NotImplementedError


slope, intercept, r2 = explain(pnl, implied, realised)
print(f"slope {slope:.1f}, intercept {intercept:+.3f}, R2 {r2:.0%}")
`,
        solution: String.raw`def explain(pnl, implied, realised):
    gap = implied**2 - realised**2
    slope, intercept = np.polyfit(gap, pnl, 1)
    left = pnl - intercept - slope * gap
    return slope, intercept, 1 - left.var() / pnl.var()


slope, intercept, r2 = explain(pnl, implied, realised)
print(f"slope {slope:.1f}, intercept {intercept:+.3f}, R2 {r2:.0%}")

plt.scatter(implied**2 - realised**2, pnl, s=14)
plt.xlabel("Implied variance minus realised variance")
plt.ylabel("Profit of the month")
plt.show()
`,
        check: String.raw`import numpy as np
g = np.random.default_rng(0)
i, r = 0.15 + 0.1 * g.uniform(size=400), 0.1 + 0.2 * g.uniform(size=400)
clean = 3.0 * (i**2 - r**2) + 0.5
s, c, q = explain(clean, i, r)
expect(not (close(s, 0.5, 1e-6) and close(c, 3.0, 1e-6)), "The slope comes first, then the intercept.")
expect(close(s, 3, 1e-6) and close(c, 0.5, 1e-6), "On data that lie exactly on a line of the squared volatilities, your slope or intercept is off. Did you square both volatilities before you took the difference?")
expect(close(q, 1, 1e-6), "Points exactly on a line have an R2 of 1.")
noisy = clean + g.normal(size=400) * clean.std()
q = explain(noisy, i, r)[2]
expect(0.35 < q < 0.65, f"With as much noise as signal, R2 is near a half. Yours is {q:.2f}. It is one minus the variance left over divided by the variance of the profit.")
`,
        prints: ["slope 32", "R2 90%"],
      },
      comment: [
        "One number, the gap between two variances, explains 90% of the profits. You do not need to know where the share went, only how much it moved compared with what you were paid for.",
        "The remaining tenth is about **when** it moved. Gamma is largest near the strike and near expiry. A large move late in the month at the strike hurts far more than the same move far away from it. The squared daily moves count all days alike, so they miss this.",
      ],
    },
    {
      title: "Costs, and how often to hedge",
      task: [
        "Nothing was charged so far. Write `table(gaps, costs)`. It returns a two-dimensional array with the average monthly profit, one row for each hedging gap in days and one column for each cost.",
        "Then decide: how often would you hedge at a cost of 0.05% of every trade? Say what you gain and what you pay for it.",
      ],
      cell: {
        id: "projects/hedging/costs",
        title: "Your table of costs",
        code: String.raw`def table(gaps, costs):
    raise NotImplementedError


gaps, costs = [1, 2, 5, 21], [0, 0.0005, 0.001]
means = table(gaps, costs)
print("days between trades | no cost | 0.05% | 0.10%")
for gap, row in zip(gaps, means):
    spread = history(gap, 0.0005).std(ddof=1)
    print(f"{gap:19d} | {row[0]:+7.3f} | {row[1]:+5.3f} | {row[2]:+5.3f}"
          f"   spread {spread:.2f}")
`,
        solution: String.raw`def table(gaps, costs):
    return np.array([[history(g, c).mean() for c in costs] for g in gaps])


gaps, costs = [1, 2, 5, 21], [0, 0.0005, 0.001]
means = table(gaps, costs)
print("days between trades | no cost | 0.05% | 0.10%")
for gap, row in zip(gaps, means):
    spread = history(gap, 0.0005).std(ddof=1)
    print(f"{gap:19d} | {row[0]:+7.3f} | {row[1]:+5.3f} | {row[2]:+5.3f}"
          f"   spread {spread:.2f}")
`,
        check: String.raw`import numpy as np
t = np.asarray(table([1, 5], [0, 0.001]), float)
expect(t.shape == (2, 2), "One row for each gap and one column for each cost.")
expect(close(t[0, 0], history(1, 0).mean(), 1e-9), "The first entry should be the average of history() with daily trades and no cost.")
expect(not close(t[0, 1], history(5, 0).mean(), 1e-9), "Rows and columns are swapped: gaps go down, costs go across.")
expect(close(t[1, 1], history(5, 0.001).mean(), 1e-9), "The last entry should use the last gap and the last cost.")
`,
        prints: ["1 |  +0.133 | +0.013", "spread 0.85", "5 |  +0.189 | +0.103"],
      },
      comment: [
        "At 0.05% a trade, daily hedging eats almost the whole profit: 0.133 falls to 0.013. Weekly hedging keeps more of it, with a somewhat larger spread.",
        "Do not read too much into the first column. In this world the share has no drift on average, so without costs every row has the same true average. The differences between the rows are luck. Choosing the row with the highest number, and then reporting it as if it had been planned, is the mistake of lesson 19.3.",
      ],
    },
    {
      title: "How sure are you?",
      task: [
        "Write `mean_range(x, runs, seed)`. It draws months with replacement, as in lesson 3.7, and returns the lower and upper end of a 95% range for the average.",
        "Then answer the question of this project with it, once for daily hedging at 0.05% and once for weekly hedging at 0.05%. The last line says how many months you would need before an average like that stands out from zero.",
      ],
      cell: {
        id: "projects/hedging/sure",
        title: "Your error bar",
        code: String.raw`def mean_range(x, runs, seed):
    rng = np.random.default_rng(seed)
    raise NotImplementedError


for gap in (1, 5):
    x = history(gap, 0.0005)
    low, high = mean_range(x, 4000, 3)
    need = (1.96 * x.std(ddof=1) / x.mean()) ** 2
    print(f"every {gap} days: average {x.mean():+.3f}, "
          f"95% range {low:+.2f} to {high:+.2f}, needs {need:,.0f} months")
`,
        solution: String.raw`def mean_range(x, runs, seed):
    rng = np.random.default_rng(seed)
    x = np.asarray(x)
    pick = rng.integers(0, len(x), size=(runs, len(x)))
    return tuple(np.quantile(x[pick].mean(axis=1), [0.025, 0.975]))


for gap in (1, 5):
    x = history(gap, 0.0005)
    low, high = mean_range(x, 4000, 3)
    need = (1.96 * x.std(ddof=1) / x.mean()) ** 2
    print(f"every {gap} days: average {x.mean():+.3f}, "
          f"95% range {low:+.2f} to {high:+.2f}, needs {need:,.0f} months")
`,
        check: String.raw`import numpy as np
z = np.random.default_rng(1).normal(2, 3, 400)
low, high = mean_range(z, 3000, 5)
expect(low < z.mean() < high, "The average of the data should lie inside the range.")
expect(high - low < 5, "That is the range of single values. The question is about the average of a whole sample.")
half = (high - low) / 2
expect(close(half, 1.96 * z.std() / 20, 0.05), f"For 400 values with spread 3 the range reaches about 0.29 to each side. Yours reaches {half:.2f}.")
`,
        prints: ["every 1 days: average +0.013, 95% range -0.1", "every 5 days: average +0.103, 95% range -0.0"],
      },
      comment: [
        "Both ranges contain zero. After costs, twenty years of months cannot tell this strategy from one that earns nothing, although the data were built with a real premium inside.",
        "The number of months at the end is only a rough guide, because it takes the average as if it were known. But it says why such questions stay open for so long in practice: the effect is small, the months are few, and a handful of crashes decides the answer.",
        "Two doubts remain. The months are drawn as if they were independent, although volatility carries over from one to the next. And weekly hedging was chosen after looking at a table.",
      ],
    },
  ],
  report: [
    "What did you sell, how did you hedge, and what did it cost?",
    "How do you know that your engine is right?",
    "In what kind of month does the strategy make money, and in what kind does it lose? Which single number says so best?",
    "How much of the result comes from the worst few months? What would a report without those months look like?",
    "What changes when costs are counted? Which hedging gap would you choose, and would you have chosen it before you saw the table?",
    "How sure are you that the average is above zero? What would make you surer?",
    "Which parts of this made-up history would you not expect in a real market, and in which direction could they mislead you?",
  ],
  marking: [
    { name: "The pricer", points: 10, full: "Price and delta pass the check, and you can say why the delta is not the chance of ending above the strike.", half: "It passes, but you could not explain the delta to somebody else." },
    { name: "The engine", points: 20, full: "It passes on made-up paths whose answer you worked out by hand, with costs on every trade.", half: "It passes the hidden check, but you tried no path of your own." },
    { name: "The test in a known world", points: 15, full: "You compare the average with theory and its error bar, in at least three worlds.", half: "You compare, but without an error bar." },
    { name: "The history", points: 15, full: "Average, spread, worst months and the effect of the crashes, with a picture.", half: "Averages only." },
    { name: "The explanation", points: 15, full: "You name the gap between implied and realised variance, and you say what the remaining tenth is about.", half: "You report the fit without saying what is left over." },
    { name: "Costs and honesty", points: 15, full: "Costs are in the main result, the range contains what it must, and you say that weekly hedging was chosen after the fact.", half: "Costs are mentioned apart from the main result." },
    { name: "The write-up", points: 10, full: "Two pages that somebody can follow without the code, with every number taken from your output.", half: "Correct, but only for a reader who has seen the code." },
  ],
};
