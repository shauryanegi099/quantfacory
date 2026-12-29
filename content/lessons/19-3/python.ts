import type { Cell } from "@/lib/python/types";

const ratio: Cell = {
  id: "19.3/ratio",
  title: "One ratio, two error bars",
  prints: ["steady seller", "plain error"],
  code: String.raw`import numpy as np

def yearly_ratio(r, q):
    """Yearly Sharpe ratio of returns above cash, q periods in a year."""
    return r.mean(axis=0) / r.std(axis=0, ddof=1) * np.sqrt(q)

def ratio_error(r, q):
    """Its standard error, for independent returns and a long record."""
    s = r.mean(axis=0) / r.std(axis=0, ddof=1)          # one period
    z = (r - r.mean(axis=0)) / r.std(axis=0)
    skew = (z**3).mean(axis=0)
    kurt = (z**4).mean(axis=0)                          # 3 for a normal
    shape = 1 - skew * s + (kurt - 1) / 4 * s**2
    return np.sqrt(shape * q / len(r))

def calm_months(shape, rng):
    """SYNTHETIC. Average 1% a month, spread 2%, normal."""
    return 1 + 2 * rng.standard_normal(shape)

def seller_months(shape, rng):
    """SYNTHETIC. The same average and spread, but one month in 25 is a
    crash, as for somebody who sells insurance."""
    crash = rng.random(shape) < 0.04
    raw = np.where(crash, -7.6, 0.0) + rng.standard_normal(shape)
    return 1 + 2 * (raw + 7.6 * 0.04) / np.sqrt(1 + 7.6**2 * 0.04 * 0.96)

rng = np.random.default_rng(seed=193)
for name, make in [("calm fund", calm_months), ("steady seller", seller_months)]:
    r = make(120, rng)                                  # ten years
    print(f"{name:14} ratio {yearly_ratio(r, 12):.2f}, "
          f"plain error {np.sqrt(12 / len(r)):.2f}, "
          f"with shape {ratio_error(r, 12):.2f}, worst month {r.min():.1f}%")`,
};

const check: Cell = {
  id: "19.3/check",
  title: "Are the formulas right? Ask 20,000 records",
  prints: ["steady seller", "linked months", "tries   simulated"],
  code: String.raw`rng = np.random.default_rng(seed=194)

def smooth_months(shape, rng, phi=0.4):
    """SYNTHETIC. As the calm fund, but each month keeps 40% of the last."""
    x = rng.standard_normal(shape)
    for t in range(1, shape[0]):
        x[t] = phi * x[t-1] + np.sqrt(1 - phi**2) * x[t]
    return 1 + 2 * x

print("Error of the yearly ratio, 20,000 records of ten years, monthly")
print(f"{'':16}{'true':>6}{'plain':>7}{'with shape':>12}")
for name, make in [("calm fund", calm_months), ("steady seller", seller_months),
                   ("linked months", smooth_months)]:
    r = make((120, 20_000), rng)
    true = yearly_ratio(r, 12).std()
    print(f"{name:16}{true:6.3f}{np.sqrt(12 / 120):7.3f}"
          f"{np.median(ratio_error(r, 12)):12.3f}")

def expected_best(n):
    """Average largest of n independent standard normal numbers."""
    x = np.linspace(-8, 9, 4_001)
    density = np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)
    below = (np.cumsum(density) - density / 2) * (x[1] - x[0])   # normal cdf
    return np.sum(x * n * density * below ** (n - 1)) * (x[1] - x[0])

print("\nBest of N useless strategies, four years of daily returns")
print("tries   simulated   integral   ceiling")
for n in (1, 10, 100, 1_000):
    luck = rng.standard_normal((4_000, n)) / np.sqrt(4)
    print(f"{n:5}{luck.max(axis=1).mean():12.3f}"
          f"{expected_best(n) / 2:11.3f}{np.sqrt(2 * np.log(n)) / 2:10.3f}")`,
};

const sensitivity: Cell = {
  id: "19.3/sensitivity",
  title: "Years, tries and links",
  prints: ["Hurdle"],
  code: String.raw`import matplotlib.pyplot as plt

tries = np.array([1, 2, 5, 10, 20, 50, 100, 200, 500, 1_000])
base = np.array([expected_best(n) for n in tries])

print("Hurdle: best of N useless strategies, on average")
print("years    N = 10   N = 100   N = 1,000")
for years in (1, 2, 4, 10):
    print(f"{years:5}" + "".join(f"{expected_best(n) / np.sqrt(years):10.2f}"
                                 for n in (10, 100, 1_000)))

fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3.4), sharey=True)
for years, style in [(1, ":"), (4, "-"), (10, "--")]:
    left.plot(tries, base / np.sqrt(years), style, color="C2",
              label=f"{years} years" if years > 1 else "1 year")
for link, style in [(0.0, "-"), (0.5, "--"), (0.9, ":")]:
    right.plot(tries, base / 2 * np.sqrt(1 - link), style, color="C2",
               label=f"link {link}")
for ax in (left, right):
    ax.set_xscale("log")
    ax.set_xlabel("Number of tries")
    ax.legend()
left.set_ylabel("Best yearly ratio without skill")
right.set_title("four years", fontsize=10)
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "19.3/fit",
  title: "The best of 120, against its own luck",
  prints: ["Nothing is real", "One idea is real"],
  code: String.raw`import matplotlib.pyplot as plt

def desk(real, seed):
    """SYNTHETIC. 12 ideas with 10 versions each, four years of days, in %.
    Versions of an idea share most of their luck. All ideas are linked a bit."""
    rng = np.random.default_rng(seed=seed)
    days = 4 * 252
    everyone = rng.standard_normal((days, 1))
    idea = np.repeat(rng.standard_normal((days, 12)), 10, axis=1)
    own = rng.standard_normal((days, 120))
    r = np.sqrt(0.1) * everyone + np.sqrt(0.7) * idea + np.sqrt(0.2) * own
    r[:, :10] += real / np.sqrt(252)                  # the first idea
    return r

def best_by_luck(r, worlds=2_000, block=10, seed=1):
    """Best ratio in worlds where nobody has skill, but all links remain:
    take each average away, then redraw whole days, in blocks."""
    rng = np.random.default_rng(seed=seed)
    flat = r - r.mean(axis=0)
    parts = len(r) // block
    pieces = flat[:parts * block].reshape(parts, block, -1)
    sums, squares = pieces.sum(axis=1), (pieces**2).sum(axis=1)
    counts = rng.multinomial(parts, np.full(parts, 1 / parts), size=worlds)
    mean = counts @ sums / (parts * block)
    var = counts @ squares / (parts * block) - mean**2
    return (mean / np.sqrt(var)).max(axis=1) * np.sqrt(252)

fig, axes = plt.subplots(1, 2, figsize=(9, 3.2), sharey=True)
for ax, title, real, seed in [(axes[0], "Nothing is real", 0.0, 8),
                              (axes[1], "One idea is real", 1.5, 16)]:
    r = desk(real, seed)
    shown = yearly_ratio(r, 252)
    luck = best_by_luck(r)
    print(f"{title}: best ratio {shown.max():.2f}, version {shown.argmax()}")
    print(f"   one test, no correction:  z = {shown.max() * 2:.1f}")
    print(f"   best by luck, on average: {luck.mean():.2f} "
          f"(120 separate tries: {expected_best(120) / 2:.2f})")
    print(f"   luck does this well in    {np.mean(luck >= shown.max()):.1%}"
          f" of the worlds")
    ax.hist(luck, 30, color="C1", alpha=0.6, density=True)
    ax.axvline(shown.max(), color="C0", linewidth=2)
    ax.set_title(title, fontsize=10)
    ax.set_xlabel("Best ratio of 120, by luck")
plt.tight_layout()
plt.show()`,
};

const fall: Cell = {
  id: "19.3/max-drawdown",
  title: "Your turn: max_drawdown",
  code: String.raw`import numpy as np

def max_drawdown(returns):
    """Largest fall from an earlier high, in percent of that high.

    returns: simple returns of each day, in percent, such as [10, -10, 5].
    The value starts at 100, and the start counts as a first high.
    Returns are compounded. Give back a positive number, or 0 if the value
    never falls below its high.
    """
    raise NotImplementedError


print(round(max_drawdown(np.array([10.0, -10.0, 20.0, -5.0, -5.0, 8.0])), 2))`,
  check: String.raw`import numpy as np
def _t(r):
    v = np.concatenate([[100.0], 100 * np.cumprod(1 + np.asarray(r) / 100)])
    return 100 * (1 - v / np.maximum.accumulate(v)).max()
_a = [20.0, -15.0, 40.0, -10.0, -12.0, 3.0]
_g = max_drawdown(np.array(_a))
expect(_g is not None, "max_drawdown gives nothing back. Does it end with a return line?")
_v = np.concatenate([[100.0], 100 * np.cumprod(1 + np.array(_a) / 100)])
_h = np.maximum.accumulate(_v)
expect(np.ndim(_g) == 0, "Give back one number, the largest fall.")
expect(not close(_g, -_t(_a), 1e-9), "The size is right. Give it back as a positive number.")
expect(not close(_g, (_h - _v).max(), 1e-6), "That is the fall in money. Divide by the high it fell from.")
expect(not close(_g, 100 * ((_h - _v) / _v).max(), 1e-6), "Divide by the high, not by the value after the fall.")
expect(not close(_g, 100 * (1 - _v[-1] / _v.max()), 1e-6), "That is the fall at the end of the record. Look for the largest one on the way.")
expect(not close(_g, 100 * (1 - _v.min() / _v.max()), 1e-6), "You compared the highest with the lowest value. The low must come after the high.")
_c = np.cumsum(_a)
expect(not close(_g, (np.maximum.accumulate(_c) - _c).max(), 1e-6), "You added the returns. A loss of 10% after a gain of 40% is 10% of a larger value. Multiply (1 + r/100).")
expect(not close(_g, _t(_a) / 100, 1e-9), "Nearly. Give the answer in percent: 20.8, not 0.208.")
expect(close(_g, _t(_a), 1e-6), f"For 20, -15, 40, -10, -12, 3 the largest fall is {_t(_a):.3f}%. Yours is {float(_g):.3f}.")
expect(close(max_drawdown(np.array([-10.0, 5.0])), 10.0, 1e-6), "A loss on the first day counts too. The start value of 100 is the first high.")
expect(close(max_drawdown(np.array([1.0, 2.0, 3.0])), 0.0, 1e-9), "If the value only rises, the answer is 0.")`,
  solution: String.raw`import numpy as np

def max_drawdown(returns):
    """Largest fall from an earlier high, in percent of that high.

    returns: simple returns of each day, in percent, such as [10, -10, 5].
    The value starts at 100, and the start counts as a first high.
    Returns are compounded. Give back a positive number, or 0 if the value
    never falls below its high.
    """
    value = 100 * np.cumprod(1 + returns / 100)
    value = np.concatenate([[100.0], value])     # the start is a high too
    high = np.maximum.accumulate(value)
    return 100 * (1 - value / high).max()


print(round(max_drawdown(np.array([10.0, -10.0, 20.0, -5.0, -5.0, 8.0])), 2))`,
};

export const cells = { ratio, check, sensitivity, fit, fall };
