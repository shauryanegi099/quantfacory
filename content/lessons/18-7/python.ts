import type { Cell } from "@/lib/python/types";

const kelly: Cell = {
  id: "18.7/kelly",
  title: "Growth rate and best share of any bet",
  prints: ["beans        best 25.0%", "half share   best  8.3%", "good or bad  best 41.7%"],
  code: String.raw`import numpy as np
from scipy.optimize import minimize_scalar

def growth(f, gain, chance):
    """Average log growth per round when the share f is at stake."""
    return np.sum(chance * np.log1p(f * gain))

def best_share(gain, chance):
    """The share with the largest growth rate, by a search."""
    top = 1 / -gain.min()                   # more could lose everything
    r = minimize_scalar(lambda f: -growth(f, gain, chance),
                        bounds=(0, top), method="bounded",
                        options={"xatol": 1e-9})
    return r.x

half = np.array([0.5, 0.5])
bets = {"beans": np.array([2.0, -1.0]),     # gain per unit at stake
        "half share": np.array([1.2, -1.0]),            # lesson 1.6
        "good or bad": np.array([0.6, -0.4])}           # lesson 0.1

for name, gain in bets.items():
    f = best_share(gain, half)
    exact = half[0] / -gain[1] - half[1] / gain[0]      # p/a - q/b
    g = growth(f, gain, half)
    twice = growth(2 * exact, gain, half)
    print(f"{name:12} best {f:5.1%}  formula {exact:5.1%}  typical growth "
          f"{np.expm1(g):5.2%}, at twice the share {abs(twice):.2%}")`,
};

const check: Cell = {
  id: "18.7/check",
  title: "The theorems against simulated bets",
  prints: ["1. Growth in one long record", "2. Chance that a rival is ever 4 times ahead", "3. Kelly ahead of half Kelly"],
  code: String.raw`from scipy.stats import binom, norm

rng = np.random.default_rng(seed=187)
# 1. One gardener, a million years: the growth rate is an average of logs
good = rng.random(1_000_000) < 0.5
x = np.where(good, np.log1p(2 * 0.25), np.log1p(-0.25))
error = x.std() / np.sqrt(len(x))
print(f"1. Growth in one long record: {x.mean():.5f} ± {1.96 * error:.5f}, "
      f"exact {growth(0.25, bets['beans'], half):.5f}")

# 2. A rival who sows 5% after a good year and 60% after a dry one.
#    The theorem: ever c times ahead of Kelly with a chance of at most 1/c
runs, years = 20_000, 400
lead = np.zeros(runs)                       # log of rival / Kelly
ever = np.zeros(runs, dtype=bool)
share = np.full(runs, 0.25)
for _ in range(years):
    fine = rng.random(runs) < 0.5
    gain = np.where(fine, 2.0, -1.0)
    lead += np.log1p(share * gain) - np.log1p(0.25 * gain)
    ever |= lead >= np.log(4)
    share = np.where(fine, 0.05, 0.60)
p = ever.mean()
print(f"2. Chance that a rival is ever 4 times ahead: "
      f"{p:.4f} ± {1.96 * np.sqrt(p * (1 - p) / runs):.4f}, at most 0.25")

# 3. Beans: the chance that Kelly is ahead of half Kelly, exact count
print("3. Kelly ahead of half Kelly:")
for n in (10, 100, 400, 1000):
    k = np.arange(n + 1)                    # number of good years
    gap = (k * np.log(1.5 / 1.25) + (n - k) * np.log(0.75 / 0.875))
    print(f"   after {n:4} years {binom.pmf(k, n, 0.5)[gap > 0].sum():.0%}")`,
};

const sensitivity: Cell = {
  id: "18.7/sensitivity",
  title: "Kelly with an estimated average",
  prints: ["years", "best part of the estimate"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=1870)
mu, sd = 0.06, 0.15                         # true, a year above cash
S = mu / sd

def real_growth(k, years):
    """Average growth above cash if k times the estimated share is held."""
    return S**2 * (k - k**2 / 2) - k**2 / (2 * years)

print("years  full Kelly: simulated       formula   half   "
      "best part of the estimate")
for years in (5, 10, 25, 100):
    guess = rng.normal(mu, sd / np.sqrt(years), size=200_000)
    x = guess / sd**2                       # share from the estimate
    g = x * mu - (x * sd)**2 / 2            # judged by the true average
    print(f"{years:5}  {g.mean():15.2%} ± {1.96 * g.std() / 200_000**0.5:.2%}"
          f"  {real_growth(1, years):7.2%}  {real_growth(0.5, years):5.2%}  "
          f"{S**2 / (S**2 + 1 / years):6.0%}")

k = np.linspace(0, 2.2, 200)
plt.plot(k, 100 * S**2 * (k - k**2 / 2), "C2", lw=2.5, label="average known")
for years, colour in ((25, "C0"), (10, "C1"), (5, "C4")):
    plt.plot(k, 100 * real_growth(k, years), colour, label=f"{years} years")
    best = S**2 / (S**2 + 1 / years)
    plt.plot(best, 100 * real_growth(best, years), "o", color=colour)
plt.axhline(0, color="C3", lw=0.8)
plt.ylim(-10, 10)
plt.xlabel("Share held, as a multiple of the estimated Kelly share")
plt.ylabel("Growth above cash, % a year")
plt.legend(title="Estimated from")
plt.show()`,
};

const fit: Cell = {
  id: "18.7/fit",
  title: "Synthetic record of a strategy with rare crashes",
  prints: ["SYNTHETIC record", "Best share, average over variance", "Best share, average of the logs", "Middle 90% of redrawn records"],
  code: String.raw`rng = np.random.default_rng(seed=77)
months = 240                                # twenty years, SYNTHETIC
r = 0.012 + 0.025 * rng.normal(size=months)
crash = rng.random(months) < 1 / 60         # one month in 60 on average
r[crash] -= 0.20
even = np.full(months, 1 / months)

print(f"SYNTHETIC record: {crash.sum()} crashes, worst month {r.min():.1%}")
print(f"Mean {12 * r.mean():.1%} and volatility "
      f"{np.sqrt(12) * r.std():.1%} a year above cash")
quick = r.mean() / r.var()
exact = best_share(r, even)
print(f"Best share, average over variance: {quick:.2f}")
print(f"Best share, average of the logs:   {exact:.2f}")
print(f"Largest share that survives the worst month: {1 / -r.min():.2f}")

again = np.array([best_share(rng.choice(r, months), even)
                  for _ in range(400)])
low, high = np.quantile(again, [0.05, 0.95])
print(f"Middle 90% of redrawn records: {low:.2f} to {high:.2f}")

f = np.linspace(0, 0.99 / -r.min(), 300)
wild = [12 * 100 * growth(v, r, even) for v in f]
calm = 12 * 100 * (f * r.mean() - f**2 * r.var() / 2)
plt.plot(f, calm, "C0--", label="from mean and variance")
plt.plot(f, wild, "C1", lw=2.5, label="average of the logs")
plt.axvspan(low, high, color="C4", alpha=0.25, label="best share, 90% range")
plt.axhline(0, color="C3", lw=0.8)
plt.ylim(-10, 30)
plt.xlabel("Share of wealth in the strategy")
plt.ylabel("Growth above cash, % a year")
plt.legend()
plt.show()`,
};

const yours: Cell = {
  id: "18.7/yours",
  title: "Your turn: two good bets at once",
  code: String.raw`import numpy as np

def two_bets(p1, b1, p2, b2):
    """Best shares (f1, f2) for two independent bets in the same round.
    Bet i wins b_i per unit at stake with chance p_i, or loses the stake.
    Both bets are good: p_i * b_i > 1 - p_i."""
    # your code here
    raise NotImplementedError

print(two_bets(0.6, 1.0, 0.6, 1.0))`,
  check: String.raw`f = np.asarray(two_bets(0.6, 1.0, 0.6, 1.0), dtype=float)
expect(f.shape == (2,), "Return two numbers, f1 and f2")
expect(f.min() > 0, "Both bets are good, so both shares are above zero")
expect(abs(f[0] - f[1]) < 1e-3, "Two equal bets must get equal shares")
expect(f.sum() < 0.399,
       "Alone each bet gets 20%. Together each must get a little less")

def g(f1, f2, p1, b1, p2, b2):
    return (p1 * p2 * np.log(1 + b1 * f1 + b2 * f2)
            + p1 * (1 - p2) * np.log(1 + b1 * f1 - f2)
            + (1 - p1) * p2 * np.log(1 - f1 + b2 * f2)
            + (1 - p1) * (1 - p2) * np.log(1 - f1 - f2))

for case in ((0.6, 1.0, 0.6, 1.0), (0.5, 2.0, 0.7, 1.0), (0.3, 4.0, 0.55, 1.5)):
    a, b = two_bets(*case)
    expect(a > 0 and b > 0 and a + b < 1, f"{case}: shares must be possible")
    here = g(a, b, *case)
    for da, db in ((0.01, 0), (-0.01, 0), (0, 0.01), (0, -0.01),
                   (0.01, -0.01), (-0.01, 0.01)):
        expect(here >= g(a + da, b + db, *case),
               f"{case}: the growth rate is higher close by. The four "
               "outcomes have the chances p1 p2, p1 (1 - p2) and so on")
a, b = two_bets(0.5, 2.0, 0.55, 1.0)
c, d = two_bets(0.55, 1.0, 0.5, 2.0)
expect(close(c, b, 1e-3) and close(d, a, 1e-3),
       "Swapping the two bets must swap the two shares")`,
  solution: String.raw`import numpy as np
from scipy.optimize import minimize

def two_bets(p1, b1, p2, b2):
    x = np.array([b1, b1, -1.0, -1.0])      # gain of bet 1 in each outcome
    y = np.array([b2, -1.0, b2, -1.0])      # gain of bet 2
    chance = np.array([p1 * p2, p1 * (1 - p2),
                       (1 - p1) * p2, (1 - p1) * (1 - p2)])

    def loss(f):
        wealth = 1 + f[0] * x + f[1] * y
        if wealth.min() <= 0:               # ruin is infinitely bad
            return 1e6
        return -chance @ np.log(wealth)

    start = [0.5 * (p1 - (1 - p1) / b1), 0.5 * (p2 - (1 - p2) / b2)]
    r = minimize(loss, start, method="Nelder-Mead",
                 options={"xatol": 1e-7, "fatol": 1e-13})
    return float(r.x[0]), float(r.x[1])

print(two_bets(0.6, 1.0, 0.6, 1.0))`,
};

export const cells = { kelly, check, sensitivity, fit, yours };
