import type { Cell } from "@/lib/python/types";

const swap: Cell = {
  id: "22.1/swap",
  title: "A swap rate from two bond prices",
  prints: ["2.545%", "9.00 million", "+1.143 million"],
  code: String.raw`import numpy as np

T = 10
P_n = 0.70               # price today of 1 unit of money in ten years
P_r = 0.90               # price today of 1 basket of goods in ten years,
                         # with today's basket as the unit

growth = P_r / P_n                       # growth of prices that is agreed
K = growth**(1 / T) - 1                  # the same as a yearly rate
b = np.log(growth) / T                   # and as a continuous rate
print(f"Growth agreed for {T} years: {growth:.4f}")
print(f"Swap rate K: {K:.3%} a year   (continuous: {b:.3%})")

# A client wants to receive the index on 10 million. The bank pays it and
# hedges, as in the derivation
N = 10e6
print(f"Buys linked bonds for      {N * P_r / 1e6:.2f} million")
print(f"Sells ordinary bonds for   {N * growth * P_n / 1e6:.2f} million")
index = 1.40                             # the index ends 40% higher
print(f"Pays on the swap           {N * (index - growth) / 1e6:+.3f} million")
print(f"Earns on the two bonds     {N * (index - growth) / 1e6:+.3f} million")`,
};

const check: Cell = {
  id: "22.1/check",
  title: "Does the hedge hold in every future?",
  prints: ["Largest gap in 100,000 futures", "0.00"],
  code: String.raw`# The formula used no model of inflation. So try it on futures from a model
# that it knows nothing about: inflation that wanders, with sudden shocks.
rng = np.random.default_rng(seed=221)
futures, months = 100_000, 12 * T
rate = np.full(futures, 0.025)
log_index = np.zeros(futures)
for _ in range(months):
    shock = 0.05 * (rng.random(futures) < 0.01)       # 1% a month: +5 points
    rate += 0.4 * (0.025 - rate) / 12 + shock
    rate += 0.012 * np.sqrt(1 / 12) * rng.standard_normal(futures)
    log_index += rate / 12
index_T = np.exp(log_index)

owed = N * (index_T - 1) - N * ((1 + K)**T - 1)       # the swap
bonds = N * index_T - N * growth * 1.0                # linked less ordinary
gap = np.abs(owed - bonds).max()
print(f"The index ends between {index_T.min():.2f} and {index_T.max():.2f}")
low, high = owed.min() / 1e6, owed.max() / 1e6
print(f"Owed on the swap: from {low:+.1f} to {high:+.1f} million")
print(f"Largest gap in 100,000 futures: {gap:.2f}")`,
};

const sensitivity: Cell = {
  id: "22.1/sensitivity",
  title: "Why short breakevens jump about",
  prints: ["1 year", "10.2", "1.0", "0.3"],
  code: String.raw`import matplotlib.pyplot as plt

# A linked bond is quoted 0.1% too high. How far off is the breakeven?
print("Length      Swap rate off by, basis points")
for years in (1, 2, 5, 10, 30):
    fair = 1.025
    off = fair * (1.001**(1 / years) - 1)
    print(f"{years:2d} year{'s' if years > 1 else ' '}    {off * 1e4:6.1f}")

# The same for a made-up season in prices: log points, January to December
season = np.array([-6, 3, 3, 3, 1, 0, -3, 1, 0, 1, -2, -1]) / 1000
length = np.arange(1, 61)
fig, ax = plt.subplots()
for start, color in ((4, "C0"), (1, "C1")):           # end of April, January
    path = np.cumsum([season[(start + i) % 12] for i in range(60)])
    ax.plot(length, 2.5 + 100 * path / (length / 12), color=color,
            label="From the end of " + ("April" if start == 4 else "January"))
ax.axhline(2.5, color="C2", linestyle="--", label="Without a season")
ax.set_xlabel("Months to the end of the bond")
ax.set_ylabel("Breakeven, % a year")
ax.set_ylim(-4, 9)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "22.1/fit",
  title: "Take the season out",
  prints: ["SYNTHETIC", "Season over the nine months", "Quoted breakeven", "Without the season"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC price index, not a real country: 15 years of months. True trend
# 2.5% a year, the season from above, and small shocks.
maker = np.random.default_rng(seed=15)
true = np.array([-6, 3, 3, 3, 1, 0, -3, 1, 0, 1, -2, -1]) / 1000
changes = 0.025 / 12 + np.tile(true, 15) + 0.0015 * maker.standard_normal(180)
table = changes.reshape(15, 12)              # a row for each year

by_month = table.mean(axis=0)                # average change in each month
trend = by_month.mean()
found = by_month - trend                     # what the month adds
left = table - by_month
sd = np.sqrt((left**2).sum() / (180 - 12))   # size of the shocks
error = sd / np.sqrt(15)                     # of one monthly average
print("SYNTHETIC index, 15 years of months")
print(f"Trend: {12 * trend:.2%} a year   (built in: 2.50%)")
print(f"Error of each monthly number: {error:.2%}")

nine = [4, 5, 6, 7, 8, 9, 10, 11, 0]         # May to January
total = found[nine].sum()
total_error = sd * np.sqrt(9 / 15 * (1 - 9 / 12))
print(f"Season over the nine months: {total:+.2%} ± {1.96 * total_error:.2%}")
quoted = 0.013
print(f"Quoted breakeven:   {quoted:.1%} a year")
print(f"Without the season: {quoted - total / 0.75:.1%} "
      f"± {1.96 * total_error / 0.75:.1%} a year")

fig, ax = plt.subplots()
ax.errorbar(range(12), 100 * found, 196 * error, fmt="o", color="C1",
            label="Measured, with 95% ranges")
ax.plot(range(12), 100 * true, "x", color="C2", label="Built in")
ax.axhline(0, color="C4", linewidth=0.8)
ax.set_xticks(range(12), list("JFMAMJJASOND"))
ax.set_ylabel("Added by the month, %")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "22.1/exercise",
  title: "Your turn: breakeven",
  code: String.raw`import numpy as np

def breakeven(linked, ordinary, years, season=0.0):
    """Yearly rate K of a zero-coupon inflation swap, without the
    season. linked and ordinary are the prices of the two zeros.
    season is what the calendar adds to the log of the index
    between today and the end."""
    raise NotImplementedError


print(breakeven(0.90, 0.70, 10))
print(breakeven(0.99, 0.98, 0.75, season=-0.009))`,
  check: String.raw`import numpy as np
want = lambda a, b, t, s=0.0: (a * np.exp(-s) / b) ** (1 / t) - 1
out = breakeven(0.90, 0.70, 10)
expect(out is not None, "breakeven gives nothing back. Does it end with a return line?")
expect(not close(out, want(0.70, 0.90, 10), 1e-9), "The two prices are the wrong way round. The linked bond is the dearer one if prices are expected to rise.")
expect(not close(out, (0.9 / 0.7 - 1) / 10, 1e-6), "You divided the whole growth by the years. K is earned on K as well: take the root.")
expect(not close(out, np.log(0.9 / 0.7) / 10, 1e-6), "That is the continuous rate. The swap quotes a yearly rate K with (1 + K) to the power of the years.")
expect(close(out, want(0.90, 0.70, 10), 1e-9), f"For 0.90, 0.70 and ten years K is {want(0.9, 0.7, 10):.5f}. Yours is {float(out):.5f}.")
part = breakeven(0.99, 0.98, 0.75, season=-0.009)
expect(not close(part, want(0.99, 0.98, 0.75, 0.009), 1e-9), "The season has the wrong sign. It took away 0.9%, so without it prices rise faster.")
expect(not close(part, want(0.99, 0.98, 0.75), 1e-9), "The season is not used yet.")
expect(close(part, want(0.99, 0.98, 0.75, -0.009), 1e-9), f"With the season taken out, the second line should be {want(0.99, 0.98, 0.75, -0.009):.5f}. Yours is {float(part):.5f}.")`,
  solution: String.raw`import numpy as np

def breakeven(linked, ordinary, years, season=0.0):
    """Yearly rate K of a zero-coupon inflation swap, without the
    season. linked and ordinary are the prices of the two zeros.
    season is what the calendar adds to the log of the index
    between today and the end."""
    growth = linked / ordinary * np.exp(-season)
    return growth**(1 / years) - 1


print(breakeven(0.90, 0.70, 10))
print(breakeven(0.99, 0.98, 0.75, season=-0.009))`,
};

export const cells = { swap, check, sensitivity, fit, exercise };
