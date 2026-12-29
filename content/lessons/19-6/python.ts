import type { Cell } from "@/lib/python/types";

const ics: Cell = {
  id: "19.6/ic",
  title: "Two ways to measure a forecast",
  prints: ["ordinary", "ranks", "one month of 100 shares"],
  code: String.raw`import numpy as np

def ic(rating, later):
    """Ordinary correlation across the shares, one number per date."""
    a = rating - rating.mean(axis=1, keepdims=True)
    b = later - later.mean(axis=1, keepdims=True)
    size = np.sqrt((a**2).sum(axis=1) * (b**2).sum(axis=1))
    return (a * b).sum(axis=1) / size

def to_ranks(x):
    """1 for the smallest value of each row. No ties."""
    return x.argsort(axis=1).argsort(axis=1) + 1.0

def rank_ic(rating, later):
    return ic(to_ranks(rating), to_ranks(later))

# Sofia's six finds: her rating, and the profit after the sale
rating = np.array([[1.0, 2, 3, 4, 5, 6]])
profit = np.array([[-4.0, 6, -2, 3, 1, 5]])
lucky = np.array([[-4.0, 60, -2, 3, 1, 5]])          # the lamp was an antique
for name, p in [("as sold", profit), ("with the antique", lucky)]:
    print(f"{name:17} ordinary {ic(rating, p)[0]:5.2f}   "
          f"ranks {rank_ic(rating, p)[0]:5.2f}")

# How much does one date tell? A true correlation of 0.05
rng = np.random.default_rng(seed=1960)
z = rng.standard_normal((5_000, 100))
r = 0.05 * z + np.sqrt(1 - 0.05**2) * rng.standard_normal(z.shape)
one = ic(z, r)
print(f"\none month of 100 shares: average {one.mean():.3f}, "
      f"spread {one.std():.3f}, below zero {np.mean(one < 0):.0%}")`,
};

const law: Cell = {
  id: "19.6/law",
  title: "Does the law hold for unlinked bets?",
  prints: ["ratio of a year", "ranks of normal numbers"],
  code: String.raw`def yearly_ratio(z, r, periods=12):
    """Hold each share in proportion to its rating. Ratio of one year."""
    gain = (z * r).mean(axis=1)                       # one gain per month
    return np.sqrt(periods) * gain.mean() / gain.std()

rng = np.random.default_rng(seed=1961)
months = 60_000
print("correlation  shares   ratio of a year   law      with the factor")
for rho, shares in [(0.05, 1), (0.05, 25), (0.05, 100), (0.30, 25)]:
    z = rng.standard_normal((months, shares))
    r = rho * z + np.sqrt(1 - rho**2) * rng.standard_normal(z.shape)
    s = yearly_ratio(z, r)
    simple = rho * np.sqrt(12 * shares)
    error = np.sqrt(12 / months)
    print(f"{rho:7.2f} {shares:9} {s:10.2f} ± {1.96 * error:.2f} "
          f"{simple:9.2f} {simple / np.sqrt(1 + rho**2):13.2f}")

print("\nranks of normal numbers: ordinary, ranks, (6/pi) arcsin(rho/2)")
for rho in [0.05, 0.3, 0.8]:
    z = rng.standard_normal((400, 2_000))
    r = rho * z + np.sqrt(1 - rho**2) * rng.standard_normal(z.shape)
    print(f"{ic(z, r).mean():8.4f} {rank_ic(z, r).mean():8.4f} "
          f"{6 / np.pi * np.arcsin(rho / 2):8.4f}")`,
};

const linked: Cell = {
  id: "19.6/linked",
  title: "Where the law fails",
  prints: ["measured", "formula", "law"],
  code: String.raw`import matplotlib.pyplot as plt

def linked(rng, shape, link):
    """Normal numbers, any two of one date with the correlation 'link'."""
    common = rng.standard_normal((shape[0], 1))
    return (np.sqrt(link) * common
            + np.sqrt(1 - link) * rng.standard_normal(shape))

rng = np.random.default_rng(seed=1962)
rho, months = 0.03, 20_000
counts = [10, 50, 200, 500]
fig, ax = plt.subplots()
print("ratings  returns  shares   measured formula    law   worth")
for q, c, color in [(0.0, 0.25, "C2"), (0.2, 0.0, "C0"), (0.2, 0.25, "C1")]:
    row = []
    for shares in counts:
        z = linked(rng, (months, shares), q)
        r = rho * z + np.sqrt(1 - rho**2) * linked(rng, z.shape, c)
        row.append(yearly_ratio(z, r))
        worth = shares / (1 + (shares - 1) * q * c)
        if shares == 500:
            print(f"{q:7.2f} {c:8.2f} {shares:7} {row[-1]:10.2f} "
                  f"{rho * np.sqrt(12 * worth):7.2f} "
                  f"{rho * np.sqrt(12 * shares):6.2f} {worth:7.0f}")
    ax.plot(counts, row, "o", color=color,
            label=f"ratings {q}, returns {c}")
    n = np.linspace(1, 500, 300)
    ax.plot(n, rho * np.sqrt(12 * n / (1 + (n - 1) * q * c)), color=color)
ax.set_xlabel("Number of shares")
ax.set_ylabel("Ratio of a year")
ax.legend(title="Correlation of two")
plt.show()`,
};

const fit: Cell = {
  id: "19.6/fit",
  title: "Ten years of ratings, and what they are worth",
  prints: ["raw ratings", "within the groups", "claim"],
  code: String.raw`def made_up_ratings(rng, months, groups=10, size=30):
    """SYNTHETIC: 10 groups of 30 shares. Half of each rating is a view on
    the whole group, and that half forecasts nothing."""
    shape = (months, groups, size)
    view = rng.standard_normal((months, groups, 1))
    own = rng.standard_normal(shape)
    z = np.sqrt(0.5) * view + np.sqrt(0.5) * own
    news = rng.standard_normal((months, groups, 1))
    rest = rng.standard_normal(shape)
    return z, 0.05 * own + np.sqrt(0.3) * news + np.sqrt(0.7) * rest

def within(x):
    """Compare each share with the average of its own group."""
    return x - x.mean(axis=2, keepdims=True)

def report(name, z, r, truth):
    z, r = z.reshape(len(z), -1), r.reshape(len(r), -1)
    z = z / z.std()
    each = ic(z, r)
    gain = (z * r).mean(axis=1)
    ratio = np.sqrt(12) * gain.mean() / gain.std()
    claim = each.mean() * np.sqrt(12 * z.shape[1])
    error = each.std() / np.sqrt(len(each))
    print(f"{name:18}{each.mean():7.3f} ± {1.96 * error:.3f}{claim:8.2f}"
          f"{ratio:9.2f} ± {1.96 / np.sqrt(len(z) / 12):.2f}{truth:8.2f}")

rng = np.random.default_rng(seed=1970)
z, r = made_up_ratings(rng, 120)

long_z, long_r = made_up_ratings(rng, 20_000)        # the truth of the recipe
true = [yearly_ratio(x.reshape(20_000, -1), long_r.reshape(20_000, -1))
        for x in (long_z, within(long_z))]
print("SYNTHETIC. 300 shares in 10 groups, 120 months")
print(f"{'':18}{'correlation':>15}{'claim':>8}{'ratio of a year':>16}"
      f"{'truth':>8}")
report("raw ratings", z, r, true[0])
report("within the groups", within(z), within(r), true[1])`,
};

const yours: Cell = {
  id: "19.6/rank-ic",
  title: "Your turn: mean_rank_ic",
  code: String.raw`import numpy as np

def mean_rank_ic(rating, returns):
    """Average rank correlation and its standard error.

    rating and returns: one row per month, one column per share.
    The rating of row t is known at the end of month t.
    It is compared with the return of month t + 1, across the shares.
    There are no ties. Give back (average, standard error).
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=7)
z = rng.standard_normal((61, 50))
r = rng.standard_normal((61, 50))
r[1:] += 0.1 * z[:-1]
print(mean_rank_ic(z, r))`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(12)
_z = _g.standard_normal((25, 15))
_r = _g.standard_normal((25, 15)) ** 3
_r[1:] += 0.8 * _z[:-1]
def _c(a, b):
    a, b = a - a.mean(1, keepdims=True), b - b.mean(1, keepdims=True)
    return (a * b).sum(1) / np.sqrt((a**2).sum(1) * (b**2).sum(1))
def _k(x, axis=1): return x.argsort(axis=axis).argsort(axis=axis) + 1.0
_out = mean_rank_ic(_z.copy(), _r.copy())
expect(_out is not None, "mean_rank_ic gives nothing back. Does it end with a return line?")
expect(np.size(_out) == 2, "Give back two numbers: the average and its standard error.")
_m, _s = float(_out[0]), float(_out[1])
_x = _c(_k(_z[:-1]), _k(_r[1:]))
expect(not close(_m, _c(_k(_z), _k(_r)).mean(), 1e-9), "You compare the rating with the return of the same month. That return is over when the rating is known. Shift by one row.")
expect(not close(_m, _c(_k(_z[1:]), _k(_r[:-1])).mean(), 1e-9), "You compare the rating with the return of the month before it. Shift the other way.")
expect(not close(_m, _c(_z[:-1], _r[1:]).mean(), 1e-9), "This is the ordinary correlation. Replace both tables by their ranks first.")
expect(not close(_m, _c(_k(_z[:-1], 0), _k(_r[1:], 0)).mean(), 1e-9), "You rank each share against its own past. Rank the shares of one month against each other: along axis 1.")
expect(close(_m, _x.mean(), 1e-9), f"The average should be {_x.mean():.4f}. Yours is {_m:.4f}.")
expect(not close(_s, _x.std(), 1e-9) and not close(_s, _x.std(ddof=1), 1e-9), "That is the spread of the monthly numbers. The error of their average is smaller by the root of the number of months.")
_e = _x.std(ddof=1) / np.sqrt(24)
expect(close(_s, _e, 1e-9) or close(_s, _x.std() / np.sqrt(24), 1e-9), f"The standard error should be {_e:.4f}. Yours is {_s:.4f}. There are 24 pairs of months here.")`,
  solution: String.raw`import numpy as np

def mean_rank_ic(rating, returns):
    """Average rank correlation and its standard error.

    rating and returns: one row per month, one column per share.
    The rating of row t is known at the end of month t.
    It is compared with the return of month t + 1, across the shares.
    There are no ties. Give back (average, standard error).
    """
    a = rating[:-1].argsort(axis=1).argsort(axis=1) + 1.0
    b = returns[1:].argsort(axis=1).argsort(axis=1) + 1.0
    a = a - a.mean(axis=1, keepdims=True)
    b = b - b.mean(axis=1, keepdims=True)
    size = np.sqrt((a**2).sum(axis=1) * (b**2).sum(axis=1))
    each = (a * b).sum(axis=1) / size
    return each.mean(), each.std(ddof=1) / np.sqrt(len(each))


rng = np.random.default_rng(seed=7)
z = rng.standard_normal((61, 50))
r = rng.standard_normal((61, 50))
r[1:] += 0.1 * z[:-1]
print(mean_rank_ic(z, r))`,
};

export const cells = { ics, law, linked, fit, yours };
