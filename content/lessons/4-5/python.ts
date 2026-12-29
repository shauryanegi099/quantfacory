import type { Cell } from "@/lib/python/types";

const backtest: Cell = {
  id: "4.5/backtest",
  title: "Buy below the average, on pure chance",
  prints: ["whole year", "days so far", "Average gain"],
  code: String.raw`import numpy as np

def random_years(years, n=250, seed=45):
    """Prices minus the first price. Each day adds a normal draw of size 1."""
    rng = np.random.default_rng(seed=seed)
    moves = rng.standard_normal((years, n))
    start = np.zeros((years, 1))
    return np.hstack([start, moves.cumsum(axis=1)])

def average_used(S, leak):
    """For every day t, the average of the prices of days 0 to t + leak."""
    n = S.shape[1] - 1
    last = np.minimum(np.arange(n) + leak, n)    # last day inside the average
    return S.cumsum(axis=1)[:, last] / (last + 1)

def gains(S, leak):
    """Hold as many shares as the price is below the average."""
    H = average_used(S, leak) - S[:, :-1]        # shares, chosen on day t
    return (H * np.diff(S, axis=1)).sum(axis=1)  # times the next move

S = random_years(20_000)
for name, leak in [("the whole year", 250), ("the days so far", 0)]:
    G = gains(S, leak)
    print(f"Average of {name}:")
    print(f"   Average gain {G.mean():6.1f},  "
          f"years with a gain {np.mean(G > 0):.0%}")`,
};

const check: Cell = {
  id: "4.5/check",
  title: "Against the exact answer",
  prints: ["whole-year average 125.00", "All within 3 standard errors: True"],
  code: String.raw`def exact(leak, n=250):
    """Each price of the future inside the average adds one share of the
    next move to the stake. That share is what earns the money."""
    t = np.arange(n)
    last = np.minimum(t + leak, n)
    return np.sum((last - t) / (last + 1))

print(f"Exact, whole-year average {exact(250):.2f}  (n / 2 = {250 / 2})")
print()
print("future days   simulated     exact   SE away")
good = True
for leak in (0, 1, 5, 20, 60, 250):
    G = gains(S, leak)
    se = G.std() / np.sqrt(len(G))
    z = (G.mean() - exact(leak)) / se
    good = good and abs(z) < 3
    print(f"{leak:>11} {G.mean():11.2f} {exact(leak):9.2f} {z:+9.1f}")
print("All within 3 standard errors:", good)`,
};

const sensitivity: Cell = {
  id: "4.5/sensitivity",
  title: "How much future does it take?",
  prints: ["years until you notice"],
  code: String.raw`import matplotlib.pyplot as plt

leaks = np.array([0, 1, 2, 5, 10, 20, 40, 80, 160, 250])
G = np.array([gains(S, leak) for leak in leaks])
mean, sd = G.mean(axis=1), G.std(axis=1)

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.4))
axes[0].plot(leaks, [exact(k) for k in leaks], color="C2", label="Exact")
axes[0].plot(leaks, mean, "o", color="C0", label="Simulated")
axes[0].set_xlabel("Days of the future in the average")
axes[0].set_ylabel("Average gain in a year")
axes[0].legend()
axes[1].plot(leaks, 100 * (G > 0).mean(axis=1), "o-", color="C1")
axes[1].set_xlabel("Days of the future in the average")
axes[1].set_ylabel("Years with a gain, %")
plt.tight_layout()
plt.show()

# How long must a backtest be before the false gain stands out?
print("future days   gain   spread   years until you notice")
for k, m, s in list(zip(leaks, mean, sd))[1:7]:
    print(f"{k:>11} {m:6.1f} {s:8.1f} {(2 * s / m)**2:12.0f}")`,
};

const fit: Cell = {
  id: "4.5/fit",
  title: "A test that looks for the future",
  prints: ["SYNTHETIC", "median of 3 days", "uses the future"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    price = table.select_dtypes("number").iloc[:, -1].dropna()
    x = np.log(price.to_numpy())
    print(f"Your file: {len(x):,} prices")
else:
    # SYNTHETIC, not a real market: 8 years without any pattern
    maker = np.random.default_rng(seed=8)
    x = (0.2 / np.sqrt(252) * maker.standard_normal(2016)).cumsum()
    print("SYNTHETIC: 8 years of pure chance, 20% volatility")

# Four ways to say what a normal price is. Which of them could you have
# computed on the day itself?
signals = {
    "last 20 days": lambda s: s.rolling(20).mean(),
    "20 days around": lambda s: s.rolling(21, center=True).mean(),
    "median of 3 days": lambda s: s.rolling(3, center=True).median(),
    "the whole file": lambda s: 0 * s + s.mean(),
}

def future_used(signal, x, rng, tries=30):
    """Change every price after day t. Does the signal up to day t change?"""
    before = signal(pd.Series(x)).to_numpy()
    reach = 0
    for t in rng.integers(300, len(x) - 300, tries):
        other = x.copy()
        other[t + 1:] = x[t] + (rng.permutation(np.diff(x)[t:])).cumsum()
        after = signal(pd.Series(other)).to_numpy()
        moved = np.flatnonzero(np.abs(after - before)[:t + 1] > 1e-12)
        if len(moved):
            reach = max(reach, t + 1 - moved[0])
    return reach

rng = np.random.default_rng(seed=1)
years = (len(x) - 1) / 252
print()
print("Rule: hold 1 when the price is below the signal, else -1")
print(f"{'signal':<18}{'gain a year':>16}   test")
for name, signal in signals.items():
    side = np.sign(signal(pd.Series(x)).to_numpy() - x)[:-1]
    daily = np.nan_to_num(side) * np.diff(x)
    gain, wide = daily.sum() / years, 1.96 * daily.std() * np.sqrt(252 / years)
    reach = future_used(signal, x, rng)
    if reach == 0:
        verdict = "clean"
    elif reach < 300:
        verdict = f"uses the future, {reach} day" + "s" * int(reach > 1)
    else:
        verdict = "uses the future, all of it"
    print(f"{name:<18}{gain:>8.1%} ± {wide:.1%}   {verdict}")`,
};

const known: Cell = {
  id: "4.5/known",
  title: "Your turn: known_on",
  code: String.raw`import numpy as np

def known_on(days, published, values):
    """For each day, the last value that was published on or before it.
    np.nan if nothing had been published yet.

    published[i] is the day on which values[i] came out. The records are
    not always in order, and a later record replaces an earlier one."""
    raise NotImplementedError


# Three figures, published on days 40, 131 and 222
print(known_on([0, 40, 100, 131, 300], [40, 131, 222], [1.0, 3.0, 2.0]))`,
  check: String.raw`import numpy as np
got = known_on(np.array([0, 40, 100, 131, 300]), np.array([40, 131, 222]), np.array([1.0, 3.0, 2.0]))
expect(got is not None, "known_on gives nothing back. Does it end with a return line?")
got = np.asarray(got, dtype=float)
expect(got.shape == (5,), f"There are 5 days, so there should be 5 values. Yours gives {got.size}.")
expect(np.isnan(got[0]), "On day 0 nothing had been published. The answer there is np.nan.")
expect(not np.isnan(got[1]), "On day 40 the first figure comes out, and it counts as known on that day.")
expect(got[2] != 3.0, "On day 100 you give 3.0, which comes out on day 131. That is the closest figure in the future. Look back only.")
expect(np.allclose(got[1:], [1, 1, 3, 2]), f"For the days 40, 100, 131 and 300 the answers are 1, 1, 3 and 2. Yours are {got[1:]}.")
mixed = np.asarray(known_on([10, 25, 60], [50, 5, 20], [9.0, 4.0, 7.0]), dtype=float)
expect(np.allclose(mixed, [4, 7, 9]), f"Records can come in any order. With publication days 50, 5 and 20 the answers for days 10, 25 and 60 are 4, 7 and 9. Yours are {mixed}. Sort the records by day first, and move the values along with them.")
rng = np.random.default_rng(5)
pub = rng.permutation(400)[:60]
val = rng.normal(size=60)
day = np.arange(400)
slow = [val[pub <= d][np.argmax(pub[pub <= d])] if np.any(pub <= d) else np.nan for d in day]
fast = np.asarray(known_on(day, pub, val), dtype=float)
expect(np.allclose(fast, slow, equal_nan=True), "On a longer random list, some days are wrong. Compare with a plain loop over the days.")`,
  solution: String.raw`import numpy as np

def known_on(days, published, values):
    """For each day, the last value that was published on or before it.
    np.nan if nothing had been published yet.

    published[i] is the day on which values[i] came out. The records are
    not always in order, and a later record replaces an earlier one."""
    published = np.asarray(published)
    order = np.argsort(published)
    published = published[order]
    values = np.asarray(values, dtype=float)[order]
    # how many records were out by the end of each day?
    count = np.searchsorted(published, days, side="right")
    return np.where(count > 0, values[count - 1], np.nan)


# Three figures, published on days 40, 131 and 222
print(known_on([0, 40, 100, 131, 300], [40, 131, 222], [1.0, 3.0, 2.0]))`,
};

export const cells = { backtest, check, sensitivity, fit, known };
