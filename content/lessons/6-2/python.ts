import type { Cell } from "@/lib/python/types";

const reserve: Cell = {
  id: "6.2/reserve",
  title: "How much must the importer set aside?",
  prints: ["Average of 12 rates: 6.13%", "1.44 million", "0.50 million"],
  code: String.raw`import numpy as np

sigma = 0.10                          # volatility of the exchange rate, a year
times = np.arange(1, 13) / 12         # one payment at the end of each month
weights = np.full(12, 1 / 12)         # each pays a twelfth of the bill
bill = 12_000_000                     # the whole bill at today's rate

def covariance(times):
    """Cov(B_s, B_t) = min(s, t), for every pair of times."""
    return np.minimum.outer(times, times)

def sd_of_average(weights, times, sigma):
    K = covariance(times)
    return sigma * np.sqrt(weights @ K @ weights)      # w' K w

sd = sd_of_average(weights, times, sigma)
wrong = sigma * np.sqrt(np.sum(weights**2 * times))    # as if independent

print("Corner of the covariance matrix, in months:")
print((12 * covariance(times)[:4, :4]).round(0).astype(int))
print(f"Average of 12 rates: {sd:.2%}, last rate alone: {sigma:.2%}")
print(f"Set aside for 97.5% of years: {1.96 * sd * bill / 1e6:.2f} million")
print(f"If the 12 rates were independent: "
      f"{1.96 * wrong * bill / 1e6:.2f} million")`,
};

const check: Cell = {
  id: "6.2/check",
  title: "Build paths from the definition and measure them",
  prints: ["Largest miss of 78 covariances", "Reserve holds in"],
  code: String.raw`rng = np.random.default_rng(seed=62)
n = 100_000
steps = np.sqrt(1 / 12) * rng.standard_normal((n, 12))   # N(0, 1/12) each
B = steps.cumsum(axis=1)                                 # one path per row

# Check 1: the covariance of every pair of months, against min(s, t)
measured = B.T @ B / n                                   # the means are 0
K = covariance(times)
error = np.sqrt((K**2 + np.outer(times, times)) / n)     # SE of each entry
miss = (measured - K) / error
pairs = np.triu_indices(12)
print(f"Cov(3 months, 9 months): {measured[2, 8]:.4f}, "
      f"exact {K[2, 8]:.4f}, {miss[2, 8]:+.1f} SE")
print(f"Largest miss of 78 covariances: {np.abs(miss[pairs]).max():.1f} SE")

# Check 2: months that do not overlap have nothing to do with each other
early, late = B[:, 2], B[:, 8] - B[:, 2]
link = np.corrcoef(early, late)[0, 1]
print(f"First 3 months and the next 6: correlation {link:+.4f}, "
      f"SE {1 / np.sqrt(n):.4f}")

# Check 3: does the reserve do what it promises?
extra = sigma * (B @ weights) * bill
short = np.mean(extra > 1.96 * sd * bill)
wrong_short = np.mean(extra > 1.96 * wrong * bill)
print(f"Reserve holds in {1 - short:.1%} of years, "
      f"the smaller one in {1 - wrong_short:.1%}")`,
};

const sensitivity: Cell = {
  id: "6.2/sensitivity",
  title: "What decides the reserve?",
  prints: ["volatility", "number of payments", "when most is paid"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def reserve_for(sigma=0.10, payments=12, late=0.0):
    """Reserve in millions. late > 0 moves the money to later payments."""
    t = np.arange(1, payments + 1) / payments
    w = t**late if late >= 0 else (1 + 1 / payments - t)**(-late)
    w = w / w.sum()
    return 1.96 * sd_of_average(w, t, sigma) * bill / 1e6

ranges = {
    "volatility": ("sigma", np.linspace(0.05, 0.20, 7)),
    "number of payments": ("payments", np.array([1, 2, 4, 12, 52, 250])),
    "when most is paid": ("late", np.linspace(-3, 3, 7)),
}
rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    out = [reserve_for(**{key: v}) for v in values]
    ax.plot(values, out, marker="o", markersize=4)
    ax.axhline(reserve_for(), color="C0", linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], out[0], out[-1]])
axes[1].set_xscale("log")
axes[1].set_xticks([1, 12, 250], ["1", "12", "250"])
axes[1].minorticks_off()
axes[2].set_xticks([-3, 0, 3], ["early", "even", "late"])
axes[0].set_ylabel("Reserve, million")
axes[0].set_ylim(0, 3.1)
plt.tight_layout()
plt.show()

names = ["input", "low", "high", "reserve at low", "reserve at high"]
print(pd.DataFrame(rows, columns=names).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "6.2/fit",
  title: "Forty years of a made-up exchange rate",
  prints: ["SYNTHETIC", "Volatility", "beyond 4 sd"],
  code: String.raw`# SYNTHETIC, not a real market: 40 years of 252 days, true volatility 10%.
# The size of the moves comes in waves that last some months.
maker = np.random.default_rng(seed=26)
days = 40 * 252
z = maker.standard_normal((2, days))
wave = np.zeros(days)
for i in range(1, days):
    wave[i] = 0.985 * wave[i - 1] + 0.07 * z[0, i]
size = np.exp(wave)
moves = 0.10 / np.sqrt(252) * size / np.sqrt(np.mean(size**2)) * z[1]
print("SYNTHETIC: 40 years of daily moves, true volatility 10%")

found = moves.std(ddof=1) * np.sqrt(252)
years = moves.reshape(40, 252)
by_year = years.std(axis=1, ddof=1) * np.sqrt(252)
print(f"Volatility {found:.2%}. Year by year from {by_year.min():.1%} "
      f"to {by_year.max():.1%}")

# The path of each year at the end of 12 months, in units of volatility
B_hat = years.reshape(40, 12, 21).sum(axis=2).cumsum(axis=1) / found
K_hat = B_hat.T @ B_hat / 40
K = covariance(times)
error = np.sqrt((K**2 + np.outer(times, times)) / 40)
inside = np.abs(K_hat - K)[np.triu_indices(12)] < 1.96 * error[
    np.triu_indices(12)]
print(f"Covariances within 1.96 SE of min(s, t): {inside.sum()} of 78")

# The covariance says nothing about the shape of the moves. Test that too.
far = np.sum(np.abs(moves) > 4 * moves.std())
print(f"Days beyond 4 sd: {far}. A normal model expects "
      f"{days * 6.33e-5:.1f}")

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.7))
months = np.arange(1, 13)
for s, color in ((3, "C1"), (6, "C3"), (9, "C0")):
    axes[0].plot(months, 12 * K_hat[s - 1], "o", color=color,
                 label=f"with month {s}")
    axes[0].plot(months, np.minimum(s, months), color=color, linewidth=1)
axes[0].set_xlabel("Month t")
axes[0].set_ylabel("Covariance (lines: min(s, t))")
axes[0].legend()
axes[1].bar(np.arange(1, 41), 100 * by_year, color="C1")
axes[1].axhline(10, color="C2")
axes[1].set_xlabel("Year")
axes[1].set_ylabel("Volatility in that year, %")
plt.tight_layout()
plt.show()`,
};

const exercise: Cell = {
  id: "6.2/variance",
  title: "Your turn: variance_of_sum",
  code: String.raw`import numpy as np

def variance_of_sum(a, times):
    """Variance of a[0] B(times[0]) + a[1] B(times[1]) + ...
    for one Brownian motion B. The times are above 0, in any order."""
    raise NotImplementedError


print(variance_of_sum([1, 1], [1, 4]))      # Var(B_1 + B_4)`,
  check: String.raw`import numpy as np
out = variance_of_sum([1, 1], [1, 4])
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Return one number, the variance.")
expect(not close(out, 5, 1e-9), "That is Var(B_1) + Var(B_4) = 1 + 4. The two values share their first unit of time, so add twice the covariance.")
expect(not close(out, 6, 1e-9), "Nearly. The covariance counts twice, once for each order: 1 + 4 + 2 x 1.")
expect(not close(out, 13, 1e-9), "You used the larger of the two times. The shared part is the smaller one, min(s, t).")
expect(not close(out, 9, 1e-9), "That is what perfectly linked values would give. The covariance is min(s, t) = 1, and not the product of the standard deviations.")
expect(not close(out, 7**0.5, 1e-9), "That is the standard deviation. Return the variance.")
expect(close(out, 7, 1e-9), f"Var(B_1 + B_4) = 1 + 4 + 2 x 1 = 7. Yours is {float(out):.4f}.")
expect(close(variance_of_sum([1, -1], [4, 1]), 3, 1e-9), "Var(B_4 - B_1) must be 4 - 1 = 3, and the times may come in any order.")
expect(close(variance_of_sum([2, -1, 0.5], [1, 2, 3]), 4 + 2 + 0.75 - 4 + 2 - 2, 1e-9), "It fails for three times with different weights. Every pair counts with the product of its two weights.")`,
  solution: String.raw`import numpy as np

def variance_of_sum(a, times):
    """Variance of a[0] B(times[0]) + a[1] B(times[1]) + ...
    for one Brownian motion B. The times are above 0, in any order."""
    a, times = np.asarray(a, float), np.asarray(times, float)
    K = np.minimum.outer(times, times)      # covariance of every pair
    return a @ K @ a                        # weight every pair and add


print(variance_of_sum([1, 1], [1, 4]))      # Var(B_1 + B_4)`,
};

export const cells = { reserve, check, sensitivity, fit, exercise };
