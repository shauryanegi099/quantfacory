import type { Cell } from "@/lib/python/types";

const measure: Cell = {
  id: "14.1/measure",
  title: "Is an option at 2.86 too dear?",
  prints: ["Measured over 21 days", "the quote lies inside"],
  code: String.raw`import numpy as np

def realised_vol(returns, per_year=252):
    """Yearly volatility from daily log returns. No average is subtracted."""
    return np.sqrt(np.mean(np.asarray(returns)**2) * per_year)

def call_by_averaging(sigma, S=100, K=100, T=21 / 252, r=0.05):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 4001)
    bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(np.maximum(S_T - K, 0) * bell, z)

# The last 21 days of a made-up share. Its true volatility is 20%.
rng = np.random.default_rng(seed=5)
past = 0.20 / np.sqrt(252) * rng.standard_normal(21)

vol = realised_vol(past)
error = vol / np.sqrt(2 * len(past))
print(f"Measured over 21 days: {vol:.1%}, typical error {error:.1%}")

print("\nvolatility   price of a one-month call")
prices = []
for v in (vol - 1.96 * error, vol, vol + 1.96 * error):
    prices.append(call_by_averaging(v))
    print(f"{v:8.1%}     {prices[-1]:.2f}")

quote = 2.86
inside = prices[0] < quote < prices[-1]
print(f"\nThe market asks {quote}:", "the quote lies inside the range"
      if inside else "the quote lies outside the range")`,
};

const check: Cell = {
  id: "14.1/check",
  title: "Two rules about errors, tested on 20,000 months",
  prints: ["bell curve", "fat tails", "Worth"],
  code: String.raw`months, sigma = 20_000, 0.20
rng = np.random.default_rng(seed=141)
sd = sigma / np.sqrt(252)

# Rule 1: the error of a measured volatility, for two kinds of days
print("days  moves        spread   sigma/2 * sqrt((kurtosis-1)/n)")
for n in (21, 63, 252):
    bell = rng.standard_normal((months, n))
    fat = rng.standard_t(6, (months, n)) * np.sqrt(4 / 6)     # variance 1
    for name, z, kurtosis in (("bell curve", bell, 3), ("fat tails", fat, 6)):
        found = np.sqrt(np.mean((sd * z)**2, axis=1) * 252)
        rule = sigma / 2 * np.sqrt((kurtosis - 1) / n)
        print(f"{n:4d}  {name:11s} {found.std():7.2%}   {rule:7.2%}")

# Rule 2: a year of windows that start one day after another
years, n, m = 4000, 252, 21
squares = (sd * rng.standard_normal((years, n + m)))**2 * 252
total = np.cumsum(np.pad(squares, ((0, 0), (1, 0))), axis=1)
window = (total[:, m:n + m] - total[:, :n]) / m      # 252 realised variances
single = window.var()                                # spread of one of them
average = window.mean(axis=1).var()                  # spread of their average
worth = single / average
row = 1 + 2 * sum((1 - l / n) * (1 - l / m) for l in range(1, m))
print(f"\n{n} overlapping windows of {m} days.")
print(f"Worth: {worth:.1f} independent ones. "
      f"Theory {n / row:.1f}, error of this test {worth * (2 / years)**0.5:.1f}")`,
};

const sensitivity: Cell = {
  id: "14.1/sensitivity",
  title: "How far should you look back?",
  prints: ["it stands still", "best look-back"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

look_back = np.array([5, 10, 21, 42, 63, 126, 252])
rng = np.random.default_rng(seed=1410)
paths, length = 1500, 252 + 21

rows = []
for wave, name, color in ((0.0, "it stands still", "C2"),
                          (0.2, "it moves by 20%", "C0"),
                          (0.4, "it moves by 40%", "C1")):
    # The log of the volatility wanders and is pulled back, 2% a day
    z = rng.standard_normal((2, paths, length))
    level = np.empty((paths, length))
    level[:, 0] = wave * rng.standard_normal(paths)
    for t in range(1, length):
        level[:, t] = 0.98 * level[:, t - 1] + wave * 0.199 * z[0, :, t]
    r = 0.20 * np.exp(level) / np.sqrt(252) * z[1]
    truth = np.sqrt(np.mean(r[:, 252:]**2, axis=1) * 252)   # the next 21 days
    wrong = []
    for n in look_back:
        guess = np.sqrt(np.mean(r[:, 252 - n:252]**2, axis=1) * 252)
        wrong.append(100 * np.sqrt(np.mean((guess - truth)**2)))
    plt.plot(look_back, wrong, "-o", color=color, label=name)
    rows.append([name, look_back[np.argmin(wrong)], min(wrong), wrong[-1]])

plt.xscale("log")
plt.xticks(look_back, look_back)
plt.minorticks_off()
plt.ylim(0)
plt.xlabel("Days looked back")
plt.ylabel("Typical miss for the next 21 days, points")
plt.legend()
plt.show()

names = ["the volatility", "best look-back", "miss there", "miss with 252 days"]
print(pd.DataFrame(rows, columns=names).round(1).to_string(index=False))`,
};

const fit: Cell = {
  id: "14.1/fit",
  title: "Eight years of quotes against what came",
  prints: ["SYNTHETIC", "Average gap", "every day as new", "separate months only"],
  code: String.raw`# SYNTHETIC, not a real market: 8 years of days. The volatility comes in
# waves. The seller knows the volatility of the next 21 days exactly (nobody
# does), and always asks 2 points more.
maker = np.random.default_rng(seed=77)
m, days = 21, 8 * 252
z = maker.standard_normal((2, days + m))
level = np.zeros(days + m)
for t in range(1, days + m):
    level[t] = 0.98 * level[t - 1] + 0.07 * z[0, t]
true_vol = 0.18 * np.exp(level)
r = true_vol / np.sqrt(252) * z[1]

def next_days(x):
    """Root of the average of x over the 21 days AFTER each day."""
    total = np.cumsum(x)
    return np.sqrt((total[m:] - total[:-m]) / m)

known = next_days(true_vol**2)              # what the seller knows
quote = known + 0.02
later = next_days(r**2 * 252)               # what was measured afterwards
gap = 100 * (quote - later)

print("SYNTHETIC: the seller asks exactly 2 points more than the truth")
print(f"Average gap {gap.mean():.2f} points, spread of one gap {gap.std():.2f}")
print(f"Days on which the quote was below what came: {np.mean(gap < 0):.0%}")
plain = gap.std(ddof=1) / np.sqrt(len(gap))
print(f"Error, counting every day as new: {plain:.2f}")
apart = gap[::m]                            # windows that do not overlap
print(f"Error, separate months only: {apart.std(ddof=1) / len(apart)**0.5:.2f}"
      f" ({len(apart)} months, average {apart.mean():.2f})")
link = [np.corrcoef(gap[:-k], gap[k:])[0, 1] for k in (1, 5, 10, 21)]
print("Correlation with the gap 1, 5, 10, 21 days later:", np.round(link, 2))

low = known < np.median(known)
print(f"Spread of a gap when volatility is low {gap[low].std():.1f}, "
      f"when it is high {gap[~low].std():.1f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.6))
t = np.arange(len(gap)) / 252
axes[0].plot(t, 100 * later, color="C1", linewidth=1, label="measured after")
axes[0].plot(t, 100 * quote, color="C0", label="quoted")
axes[0].set_ylabel("Volatility, %")
axes[0].legend()
axes[1].plot(t, gap, color="C1", linewidth=1)
axes[1].plot(t[::m], apart, "o", color="C0", markersize=3)
axes[1].axhline(2, color="C2", linestyle="--")
axes[1].set_ylabel("Quoted minus measured, points")
for ax in axes:
    ax.set_xlabel("Years")
plt.tight_layout()
plt.show()`,
};

const later: Cell = {
  id: "14.1/later",
  title: "Your turn: later_gap",
  code: String.raw`import numpy as np

def later_gap(quotes, returns, days):
    """quotes[t]:  volatility quoted at the close of day t, 0.20 for 20%.
    returns[t]: log return of day t, from the close of t - 1 to that of t.
    Give back, for every t, the quote minus the realised volatility of the
    next 'days' returns. Use nan where they are not all there yet."""
    raise NotImplementedError


quotes = [0.20, 0.20, 0.21, 0.19, 0.20]
returns = [0.030, 0.010, -0.010, 0.020, 0.000]
print(later_gap(quotes, returns, 2))`,
  check: String.raw`import numpy as np
q = [0.20, 0.20, 0.21, 0.19, 0.20]
r = [0.030, 0.010, -0.010, 0.020, 0.000]
out = later_gap(q, r, 2)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (5,), f"Give back one number for each quote. There are 5 quotes and you return {out.size} numbers.")
vol = lambda *x: np.sqrt(np.mean(np.array(x)**2) * 252)
first = float(out[0])
expect(not np.isnan(first), "Day 0 has two returns after it, so its gap can be computed.")
expect(not close(first, 0.20 - vol(0.030, 0.010), 1e-9), "You used the return of day 0 itself. It was over when the quote was made. Start with day 1.")
expect(not close(first, vol(0.010, -0.010) - 0.20, 1e-9), "The sign is turned round. Take the quote minus what was measured.")
expect(not close(first, 0.20 - np.sqrt(np.mean(np.array([0.01, -0.01])**2)), 1e-9), "Your realised volatility is per day. The quote is per year: multiply the average square by 252 before the root.")
expect(not close(first, 0.20 - np.mean(np.array([0.01, -0.01])**2) * 252, 1e-9), "You subtracted a variance from a volatility. Take the root first.")
expect(not close(first, 0.20 - np.sqrt(np.sum(np.array([0.01, -0.01])**2) * 252), 1e-9), "You added the squares. Take their average, and then multiply by 252.")
expect(close(first, 0.20 - vol(0.010, -0.010), 1e-9), f"For day 0 the next two returns are 1% and -1%, so the gap is {0.20 - vol(0.01, -0.01):.4f}. Yours is {first:.4f}.")
expect(not np.isnan(out[2]), "Day 2 still has two returns after it, those of days 3 and 4. You stop one day too early.")
expect(np.isnan(out[3]) and np.isnan(out[4]), "Days 3 and 4 do not have two returns after them. The answer there is not known yet: use nan, not a shorter window.")
expect(close(out[1], 0.20 - vol(-0.010, 0.020), 1e-9) and close(out[2], 0.21 - vol(0.020, 0.0), 1e-9), "Day 0 is right, but day 1 or day 2 is not. Do you subtract an average return, or use the quote of another day?")
long = later_gap(np.full(50, 0.2), np.full(50, 0.01), 21)
expect(np.isfinite(np.asarray(long, dtype=float)).sum() == 29, "With 50 days and a window of 21, exactly 29 gaps are known.")`,
  solution: String.raw`import numpy as np

def later_gap(quotes, returns, days):
    """quotes[t]:  volatility quoted at the close of day t, 0.20 for 20%.
    returns[t]: log return of day t, from the close of t - 1 to that of t.
    Give back, for every t, the quote minus the realised volatility of the
    next 'days' returns. Use nan where they are not all there yet."""
    r = np.asarray(returns, dtype=float)
    gap = np.full(len(quotes), np.nan)              # nan until it is known
    for t in range(len(quotes) - days):
        after = r[t + 1 : t + 1 + days]             # starts the day after t
        gap[t] = quotes[t] - np.sqrt(np.mean(after**2) * 252)
    return gap


quotes = [0.20, 0.20, 0.21, 0.19, 0.20]
returns = [0.030, 0.010, -0.010, 0.020, 0.000]
print(later_gap(quotes, returns, 2))`,
};

export const cells = { measure, check, sensitivity, fit, later };
