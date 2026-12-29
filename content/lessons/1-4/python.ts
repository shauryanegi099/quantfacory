import type { Cell } from "@/lib/python/types";

const raw: Cell = {
  id: "1.4/raw",
  title: "Seven rows, three problems",
  prints: ["Rows left: 6", "2031-03-03       NaN", "2031-03-11    0.0097"],
  code: String.raw`import io

import numpy as np
import pandas as pd

# A price file as it arrives. SYNTHETIC: typed in for this lesson.
text = """date,close
2031-03-03,100.00
2031-03-04,101.00
2031-03-06,102.50
2031-03-05,99.50
2031-03-06,102.50
2031-03-07,103.00
2031-03-11,104.00
"""
table = pd.read_csv(io.StringIO(text), parse_dates=["date"])
print(table)

table = table.drop_duplicates()                  # the same row twice: keep one
table = table.set_index("date").sort_index()     # dates become the labels
close = table["close"]                           # one column of the table
print("\nRows left:", len(close))

r = np.log(close).diff()                         # each row minus the one above
print("\nLog returns")
print(r.round(4))`,
};

const clean: Cell = {
  id: "1.4/clean",
  title: "One year, measured twice",
  prints: ["SYNTHETIC", "Every row believed:    47.0%", "2031-04-24    140.0", "Cleaned, days counted: 20.0%"],
  code: String.raw`def true_prices(days, vol=0.20, seed=0):
    """SYNTHETIC closing prices, one per weekday, with a known volatility."""
    maker = np.random.default_rng(seed=seed)
    moves = vol / np.sqrt(252) * maker.standard_normal(days)
    dates = pd.bdate_range("2031-01-01", periods=days + 1)
    return pd.Series(100 * np.exp(np.append(0, moves.cumsum())), index=dates)


def volatility(close):
    """Yearly volatility when every row counts as one more day."""
    r = np.log(close).diff().dropna()
    return r.std() * np.sqrt(252)


def find_typos(close, limit=6):
    """Rows whose price leaps away and comes straight back."""
    r = np.log(close).diff()
    after = r.shift(-1)                        # the return of the next row
    typical = 1.5 * r.abs().median()           # a few wild rows cannot move it
    wild = (r.abs() > limit * typical) & (after.abs() > limit * typical)
    undone = (r + after).abs() < 0.5 * r.abs()
    return close[wild & undone]


def careful_volatility(close):
    """Clean first. Then allow for rows that cover more than one day."""
    close = close[~close.index.duplicated()].sort_index()
    close = close.drop(find_typos(close).index)
    r = np.log(close).diff().dropna()
    day = close.index.values.astype("datetime64[D]")
    d = np.busday_count(day[:-1], day[1:])     # weekdays since the row above
    x = r / np.sqrt(d)                         # as if each row were one day
    return x.std() * np.sqrt(252)


truth = true_prices(252, seed=2).round(2)
messy = truth.copy()
messy.iloc[81] = 140.00                                # typed for 104.00
messy = messy.drop(messy.index[[40, 41, 200]])         # three days missing
messy = pd.concat([messy, messy.iloc[60:62]])          # two rows twice

print("SYNTHETIC year, made with a volatility of 20%")
print(f"The true file:         {volatility(truth):.1%}")
print(f"Every row believed:    {volatility(messy.sort_index()):.1%}")
print(f"Cleaned, days counted: {careful_volatility(messy):.1%}")
print("\nSuspicious rows")
print(find_typos(messy.sort_index()))`,
};

const check: Cell = {
  id: "1.4/check",
  title: "Three checks on the arithmetic",
  prints: ["Sum of the log returns:  -0.031", "Rows changed: 2", "difference 0.0e+00"],
  code: String.raw`# Check 1: log returns add up to the whole move, typo or not
wrong = truth.copy()
wrong.iloc[81] = 140.00
r, r_wrong = np.log(truth).diff().dropna(), np.log(wrong).diff().dropna()
print(f"Sum of the log returns:  {r.sum():.6f}")
print(f"The same with the typo:  {r_wrong.sum():.6f}")
print(f"log(last / first):       {np.log(truth.iloc[-1] / truth.iloc[0]):.6f}")

# Check 2: the theorem. Two rows change, and the variance rises by a formula
changed = (r_wrong - r).abs() > 1e-12
print("Rows changed:", changed.sum())
delta = np.log(140.00 / 104.00)
s = 80                                     # row 81 of prices, row 80 of r
extra = 2 * delta**2 + 2 * delta * (r.iloc[s] - r.iloc[s + 1])
found = r_wrong.var() - r.var()
print(f"Extra variance: {found:.10f}  formula {extra / 251:.10f}")

# Check 3: a file with nothing wrong must come through unchanged
print("Suspicious rows in the true file:", len(find_typos(truth)))
gap = careful_volatility(truth) - volatility(truth)
print(f"Careful and plain on the true file: difference {gap:.1e}")`,
};

const align: Cell = {
  id: "1.4/align",
  title: "Two files, one missing day",
  prints: ["SYNTHETIC", "Row by row:", "Date by date:"],
  code: String.raw`maker = np.random.default_rng(seed=5)
shared = maker.standard_normal(250)
own = maker.standard_normal((2, 250))
dates = pd.bdate_range("2031-01-01", periods=251)


def share(luck):
    return pd.Series(100 * np.exp(np.append(0, 0.01 * luck.cumsum())), dates)


# SYNTHETIC: two shares whose daily returns have a true correlation of 0.8
a = share(np.sqrt(0.8) * shared + np.sqrt(0.2) * own[0])
b = share(np.sqrt(0.8) * shared + np.sqrt(0.2) * own[1])
b = b.drop(b.index[50])                       # one day is missing in file B

# Row by row: forget the dates and pair the first with the first, and so on
ra = np.diff(np.log(a.to_numpy()))
rb = np.diff(np.log(b.to_numpy()))
by_row = np.corrcoef(ra[:len(rb)], rb)[0, 1]

# Date by date: pandas pairs equal labels, and marks the gap with NaN
both = pd.DataFrame({"A": a, "B": b})
print(both.iloc[48:53].round(2))
r_both = np.log(both.dropna()).diff().dropna()
by_date = r_both["A"].corr(r_both["B"])

print("\nSYNTHETIC shares with a true correlation of 0.80")
print(f"Row by row:   {by_row:.2f}")
print(f"Date by date: {by_date:.2f}")`,
};

const sensitivity: Cell = {
  id: "1.4/sensitivity",
  title: "Which kind of dirt matters?",
  prints: ["nothing wrong                19.9%", "digits swapped, 104 to 140   46."],
  code: String.raw`import matplotlib.pyplot as plt


def spoiled(close, twice=0, missing=0, factor=1.0):
    """A copy of the file with some rows repeated or missing, and one price
    multiplied by a factor."""
    rows = np.arange(20, 240, 22)                  # ten rows, spread out
    close = close.copy()
    close.iloc[125] *= factor
    again = close.iloc[rows[:twice]]
    close = close.drop(close.index[rows[:missing]])
    return pd.concat([close, again]).sort_index()


years = [true_prices(252, seed=s) for s in range(300, 400)]


def average_vol(twice=0, missing=0, factor=1.0):
    return np.mean([volatility(spoiled(c, twice, missing, factor))
                    for c in years])


print("Average over 100 SYNTHETIC years with a volatility of 20%")
print(f"nothing wrong               {average_vol():6.1%}")
print(f"ten rows repeated           {average_vol(twice=10):6.1%}")
print(f"ten days missing            {average_vol(missing=10):6.1%}")
print(f"one price wrong by 1%       {average_vol(factor=1.01):6.1%}")
print(f"one price wrong by 10%      {average_vol(factor=1.10):6.1%}")
print(f"digits swapped, 104 to 140  {average_vol(factor=140 / 104):6.1%}")
print(f"point in the wrong place    {average_vol(factor=10):6.1%}")

factors = np.linspace(1, 1.5, 11)
measured = [average_vol(factor=f) for f in factors]
theory = np.sqrt(0.20**2 + 2 * np.log(factors)**2 * 252 / 251)
fig, ax = plt.subplots()
ax.plot(100 * (factors - 1), measured, "o", color="C1", label="Measured")
ax.plot(100 * (factors - 1), theory, color="C2", label="Theorem")
ax.axhline(0.20, color="C0", linestyle="--", label="True volatility")
ax.set_xlabel("One price in the year is too high by, %")
ax.set_ylabel("Measured volatility")
ax.set_ylim(0)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "1.4/fit",
  title: "Four years, from raw file to model",
  prints: ["SYNTHETIC", "rows 1037, repeated 4, empty 0, in order: False", "typing mistakes found: 2", "volatility with them:    164.7%"],
  code: String.raw`import os

import matplotlib.pyplot as plt


def four_years():
    """SYNTHETIC file: calm years at 12%, wild years at 30%, and one crash."""
    maker = np.random.default_rng(seed=8)
    dates = pd.bdate_range("2031-01-01", "2034-12-29")
    vol = np.where(dates.year % 2 == 1, 0.12, 0.30)
    moves = vol / np.sqrt(252) * maker.standard_normal(len(dates))
    moves[620] = -0.16                                 # a real crash
    close = pd.Series(100 * np.exp(moves.cumsum()), index=dates).round(2)
    close.iloc[[300, 850]] *= [0.1, 1.25]              # two typing mistakes
    close = close.drop(close.index[100:1000:90])       # ten days missing
    return pd.concat([close, close.iloc[400:404]]).sample(frac=1, random_state=1)


if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")             # dates in the first column
    close = table.select_dtypes("number").iloc[:, -1]     # prices in the last
    close.index = pd.to_datetime(table.iloc[:, 0])
    print("Your file")
else:
    close = four_years()
    print("SYNTHETIC file, four years")

print(f"rows {len(close)}, repeated {close.index.duplicated().sum()}, "
      f"empty {close.isna().sum()}, in order: "
      f"{close.index.is_monotonic_increasing}")
close = close.dropna()
close = close[~close.index.duplicated()].sort_index()
typos = find_typos(close)
print(f"typing mistakes found: {len(typos)}")
print(f"volatility with them:    {volatility(close):.1%}")

close = close.drop(typos.index)
r = np.log(close).diff().dropna()
vol = careful_volatility(close)
error = vol / np.sqrt(2 * len(r))
print(f"volatility without them: {vol:.1%} ± {1.96 * error:.1%}")

print("\nThe three largest moves, in typical days")
size = r / (vol / np.sqrt(252))
print(size.loc[r.abs().nlargest(3).index].round(1))
print("\nVolatility of each year")
print((r.groupby(r.index.year).std() * np.sqrt(252)).round(3))

fig, ax = plt.subplots()
ax.plot(r.index, r, linewidth=0.7, color="C1")
for side in [-1.96, 1.96]:
    ax.axhline(side * vol / np.sqrt(252), color="C2", linestyle="--")
ax.set_ylabel("Log return of each row")
plt.show()`,
};

const exercise: Cell = {
  id: "1.4/log-returns",
  title: "Your turn: log_returns",
  code: String.raw`import numpy as np
import pandas as pd


def log_returns(table):
    """Log returns, labelled by date. The table has the columns date and
    close. Its rows may be in any order, and some rows may appear twice."""
    raise NotImplementedError


table = pd.DataFrame({
    "date": pd.to_datetime(["2031-05-07", "2031-05-05", "2031-05-06",
                            "2031-05-06", "2031-05-08"]),
    "close": [105.0, 100.0, 104.0, 104.0, 102.0],
})
print(log_returns(table))`,
  check: String.raw`import numpy as np
import pandas as pd
d = pd.to_datetime(["2031-05-07", "2031-05-05", "2031-05-06", "2031-05-06", "2031-05-08"])
p = [105.0, 100.0, 104.0, 104.0, 102.0]
given = pd.DataFrame({"date": d, "close": p})
kept = given.copy()
out = log_returns(given)
expect(out is not None, "log_returns gives nothing back. Does it end with a return line?")
expect(hasattr(out, "index"), "Return a pandas Series, with the dates as labels, and not a plain array or list.")
if isinstance(out, pd.DataFrame):
    expect(out.shape[1] == 1, "Return one column of returns, not the whole table.")
    out = out.iloc[:, 0]
v = out.to_numpy(dtype=float)
expect(not np.isnan(v).any(), "The first row has no row above it, so its return is NaN. Leave it out with dropna().")
expect(len(v) != 4 or not np.isclose(v, 0).any(), "One of your returns is exactly 0. The row of 6 May is there twice. Keep only one of them.")
true = np.log([104 / 100, 105 / 104, 102 / 105])
expect(len(v) == 3, f"Four different days give three returns. You have {len(v)}.")
expect(not np.allclose(v, np.array([104 / 100, 105 / 104, 102 / 105]) - 1, atol=1e-9), "These are simple returns. Take the logarithm of the prices first, and then the differences.")
expect(not np.allclose(v, -true, atol=1e-9), "The signs are the wrong way round. A return is the new price against the old one.")
expect(not np.allclose(v, true / np.log(10), atol=1e-9), "You used the logarithm with base 10. np.log is the natural one.")
expect(not np.allclose(v, [104 - 100, 105 - 104, 102 - 105], atol=1e-9), "These are differences of prices. Take the logarithm of the prices first.")
expect(np.allclose(v, true, atol=1e-9), f"The returns should be 0.0392, 0.0096 and -0.0290. Yours are {v.round(4)}. Are the rows in the order of the dates before you take differences?")
expect(list(pd.to_datetime(out.index)) == list(pd.to_datetime(["2031-05-06", "2031-05-07", "2031-05-08"])), "The numbers are right. Their labels should be the dates: use set_index before you compute.")
expect(given.equals(kept), "Your function has changed the table it was given. Work on a new one, for example with table = table.drop_duplicates().")`,
  solution: String.raw`import numpy as np
import pandas as pd


def log_returns(table):
    """Log returns, labelled by date. The table has the columns date and
    close. Its rows may be in any order, and some rows may appear twice."""
    table = table.drop_duplicates()
    close = table.set_index("date")["close"].sort_index()
    return np.log(close).diff().dropna()


table = pd.DataFrame({
    "date": pd.to_datetime(["2031-05-07", "2031-05-05", "2031-05-06",
                            "2031-05-06", "2031-05-08"]),
    "close": [105.0, 100.0, 104.0, 104.0, 102.0],
})
print(log_returns(table))`,
};

export const cells = { raw, clean, check, align, sensitivity, fit, exercise };
