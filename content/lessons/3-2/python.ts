import type { Cell } from "@/lib/python/types";

const lake: Cell = {
  id: "3.2/lake",
  title: "How many fish are in the lake?",
  prints: ["Best number of fish: 500", "320 to 888", "12.8%"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy import stats

tagged, looks, seen = 100, 60, 12              # one at a time, each put back
fish = np.arange(110, 1501)                    # every size we can imagine
log_like = stats.binom.logpmf(seen, looks, tagged / fish)

best = fish[log_like.argmax()]
inside = fish[log_like > log_like.max() - 1.92]
print(f"Best number of fish: {best}")
print(f"95% range: {inside[0]} to {inside[-1]}")
print(f"Chance of exactly {seen} tags, if {best} is right: "
      f"{np.exp(log_like.max()):.1%}")

plt.plot(fish, log_like - log_like.max(), color="C2")
plt.axhline(-1.92, color="C0", linestyle="--", label="1.92 below the best")
plt.ylim(-8, 0.3)
plt.xlabel("Fish in the lake")
plt.ylabel("Log-likelihood, best = 0")
plt.legend()
plt.show()`,
};

const engine: Cell = {
  id: "3.2/engine",
  title: "Maximum likelihood with error bars, for any model",
  prints: ["SYNTHETIC", "nu ", "95% range for nu"],
  code: String.raw`import numpy as np
from scipy.optimize import minimize
from scipy.special import gammaln


def bend(f, v, h=1e-3):
    """Second derivatives of f at the point v, by small steps (lesson 1.3)."""
    k = len(v)
    out = np.empty((k, k))
    for i in range(k):
        for j in range(k):
            a, b = np.eye(k)[i] * h, np.eye(k)[j] * h
            out[i, j] = (f(v + a + b) - f(v + a - b)
                         - f(v - a + b) + f(v - a - b)) / (4 * h * h)
    return out


def maximum_likelihood(minus_log_like, start):
    """Best parameters, their standard errors, and the best log-likelihood."""
    best = minimize(minus_log_like, start, method="BFGS")
    information = bend(minus_log_like, best.x)
    return best.x, np.sqrt(np.diag(np.linalg.inv(information))), -best.fun


def student_t(v, r):
    """Minus the log-likelihood. v = centre, log of scale, log of nu."""
    centre, s, nu = v[0], np.exp(v[1]), np.exp(v[2])
    x = (r - centre) / s
    return -(len(r) * (gammaln((nu + 1) / 2) - gammaln(nu / 2)
                       - np.log(nu * np.pi) / 2 - np.log(s))
             - (nu + 1) / 2 * np.log1p(x**2 / nu).sum())


def nu_range(r, best, top):
    """All nu whose best log-likelihood is within 1.92 of the top."""
    grid = np.geomspace(1.5, 60, 120)
    kept = []
    for nu in grid:
        inner = minimize(lambda w: student_t([w[0], w[1], np.log(nu)], r),
                         best[:2], method="BFGS")
        if -inner.fun > top - 1.92:
            kept.append(nu)
    return kept[0], kept[-1]


rng = np.random.default_rng(seed=6)
r = 0.05 + 0.8 * rng.standard_t(4, 750)
best, error, top = maximum_likelihood(lambda v: student_t(v, r), [0, 0, 1.5])
centre, s, nu = best[0], np.exp(best[1]), np.exp(best[2])
print("SYNTHETIC: 750 daily returns in percent, true values 0.05, 0.8 and 4")
print(f"centre {centre:.3f} ± {1.96 * error[0]:.3f}")
print(f"scale  {s:.3f} ± {1.96 * s * error[1]:.3f}")
print(f"nu     {nu:.2f}  ± {1.96 * nu * error[2]:.2f}")
low, high = nu_range(r, best, top)
print(f"95% range for nu from the likelihood: {low:.1f} to {high:.1f}")`,
};

const check: Cell = {
  id: "3.2/check",
  title: "Are the error bars honest?",
  prints: ["Curvature", "within ±1.96 errors", "1.92 below"],
  code: String.raw`# Check 1: waiting times. The formulas say rate = n / sum, error = rate / sqrt(n)
rng = np.random.default_rng(seed=2)
waits = rng.exponential(1 / 4, 100)
rate = 100 / waits.sum()
found, error, _ = maximum_likelihood(
    lambda v: -(100 * v[0] - np.exp(v[0]) * waits.sum()), [0.0])
print(f"Search {np.exp(found[0]) - rate:+.0e} from the formula for the rate")
print(f"Curvature {error[0] - 1 / np.sqrt(100):+.0e} "
      "from the formula for the error of its logarithm")

# Check 2: 20,000 fresh records for each n. How often is the truth inside?
print("\n   n   within ±1.96 errors   1.92 below the best")
for n in [5, 20, 100]:
    total = rng.gamma(n, 1 / 4, 20_000)        # the sum of n waiting times
    rates = n / total
    plain = np.abs(rates - 4) < 1.96 * rates / np.sqrt(n)
    drop = (n * np.log(rates) - n) - (n * np.log(4) - 4 * total)
    print(f"{n:4} {plain.mean():18.1%} {(drop < 1.92).mean():20.1%}")
print(f"One standard error of these shares: {np.sqrt(0.05 * 0.95 / 20_000):.2%}")

# Check 3: is the average of the slopes at the truth really zero?
x = rng.standard_t(4, 1_000_000)
slope = 5 * x / (4 + x**2)                     # for the centre, nu = 4, s = 1
print(f"\nAverage slope {slope.mean():+.4f} ± {1.96 * slope.std() / 1000:.4f}")
print(f"Its variance {slope.var():.4f}, theory (nu + 1)/(nu + 3) = {5 / 7:.4f}")`,
};

const sensitivity: Cell = {
  id: "3.2/sensitivity",
  title: "How much data does a tail need?",
  prints: ["days", "true nu"],
  code: String.raw`from scipy import stats


def spread_of_nu(true_nu, days, records=40, seed=8):
    """Fit many SYNTHETIC records and return the middle 80% of the answers."""
    maker = np.random.default_rng(seed=seed)
    answers = []
    for _ in range(records):
        x = maker.standard_t(true_nu, days)
        best = minimize(student_t, [0, 0, np.log(true_nu)], args=(x,),
                        method="BFGS")
        answers.append(np.exp(min(best.x[2], np.log(1000))))
    return np.quantile(answers, [0.1, 0.5, 0.9])


print("Estimated nu in 40 SYNTHETIC records: middle, and the middle 80%")
print("            true nu = 4                 true nu = 10")
for days in [250, 1000, 2520]:
    cells = [spread_of_nu(true_nu, days) for true_nu in [4, 10]]
    print(f"{days:5} days" + "".join(
        f"{m:8.1f}  ({a:.1f} to {b:.1f})".ljust(28) for a, m, b in cells))

print("\nLoss passed on one day in 1,000, for a spread of 1% a day")
for nu_ in [3, 4, 6, 10, 1000]:
    limit = -stats.t.ppf(0.001, nu_) * np.sqrt((nu_ - 2) / nu_)
    print(f"  nu = {nu_:<5} {limit:.2f}%")`,
};

const fit: Cell = {
  id: "3.2/fit",
  title: "Ten years, one model, ten models",
  prints: ["SYNTHETIC", "nu  3.2, from 2.9 to 3.7", "nu over 60, from 7.8 to over 60", "gain 271 points"],
  code: String.raw`import os

import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")          # the last column of numbers
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = 100 * np.diff(np.log(prices))
    print(f"Your file: {len(r):,} daily returns in percent")
else:
    # SYNTHETIC: in each year nu = 8, but the scale changes from year to year
    rng = np.random.default_rng(seed=11)
    scales = [0.5, 0.6, 1.4, 0.8, 0.5, 0.6, 1.0, 1.7, 0.9, 0.6]
    r = np.concatenate([0.03 + s_ * rng.standard_t(8, 252) for s_ in scales])
    print("SYNTHETIC: ten years with nu = 8 and ten different scales")


def report(name, x):
    best, error, top = maximum_likelihood(lambda v: student_t(v, x),
                                          [0, np.log(x.std() * 0.8), 1.5])
    low, high = nu_range(x, best, top)
    s_, nu_ = np.exp(best[1]), np.exp(best[2])
    print(f"{name:10} scale {s_:.2f} ± {1.96 * s_ * error[1]:.2f}   nu "
          + (f"{nu_:4.1f}" if nu_ < 60 else "over 60")
          + f", from {low:.1f} to " + (f"{high:.1f}" if high < 60 else "over 60"))
    return top, low, high


print()
whole, low, high = report("All years", r)
print("\nYear by year")
years = [report(f"year {i + 1}", part)
         for i, part in enumerate(np.array_split(r, max(len(r) // 252, 1)))]
gain = sum(year[0] for year in years) - whole
print(f"\nThe separate fits gain {gain:.0f} points of log-likelihood")

plt.axvspan(low, high, color="C0", alpha=0.25, label="All years together")
for i, (_, a, b) in enumerate(years):
    plt.plot([a, b], [i + 1, i + 1], color="C1", linewidth=3,
             label="One year alone" if i == 0 else None)
plt.xscale("log")
plt.xticks([2, 4, 8, 16, 32, 60], ["2", "4", "8", "16", "32", "60+"])
plt.minorticks_off()
plt.ylim(0.3, len(years) * 1.3 + 0.5)          # room for the legend
plt.xlabel("Degrees of freedom that fit almost as well")
plt.ylabel("Year")
plt.legend(loc="upper center", ncols=2)
plt.show()`,
};

const exercise: Cell = {
  id: "3.2/range",
  title: "Your turn: likelihood_range",
  code: String.raw`import numpy as np


def likelihood_range(hits, n):
    """All probabilities p whose log-likelihood for "hits out of n" is at
    most 1.92 below the best one. Return the lowest and the highest p."""
    raise NotImplementedError


for hits, n in [(12, 60), (0, 200)]:
    low, high = likelihood_range(hits, n)
    print(f"{hits} of {n}: from {low:.4f} to {high:.4f}")`,
  check: String.raw`import numpy as np
from scipy.optimize import brentq
def right(k, n):
    ll = lambda p: k * np.log(p) + (n - k) * np.log1p(-p)
    q, e = k / n, 1e-12
    top = ll(q) if 0 < k < n else 0.0
    f = lambda p: ll(p) - top + 1.92
    return (0.0 if k == 0 else brentq(f, e, min(q, 1 - e))), (1.0 if k == n else brentq(f, max(q, e), 1 - e))
out = likelihood_range(12, 60)
expect(out is not None, "likelihood_range gives nothing back. Does it end with a return line?")
expect(len(out) == 2, "Return two numbers: the lowest and the highest p.")
a, b = float(out[0]), float(out[1])
expect(np.isfinite(a) and np.isfinite(b), "One end is not a finite number.")
expect(a < b, "Return the lowest p first, then the highest.")
expect(not (abs(a - 0.0988) < 0.002 and abs(b - 0.3012) < 0.002), "That is 0.2 ± 1.96 standard errors. It assumes that the log-likelihood is a parabola. Use the log-likelihood itself.")
A, B = right(12, 60)
expect(abs(a - A) < 0.002 and abs(b - B) < 0.002, f"For 12 out of 60 the range should be {A:.4f} to {B:.4f}. Yours is {a:.4f} to {b:.4f}. Is the drop 1.92, measured from the best log-likelihood?")
c, d = map(float, likelihood_range(0, 200))
expect(np.isfinite(c) and np.isfinite(d), "For 0 hits you get nan. What is 0 * log(0) supposed to be here?")
expect(d > 1e-4, "For 0 hits out of 200 your range is only the number 0. The data also fits small p above 0.")
expect(c < 5e-4 and abs(d - 0.009554) < 5e-4, f"For 0 hits out of 200 the range should be 0 to 0.0096. Yours is {c:.4f} to {d:.4f}.")
e, f_ = map(float, likelihood_range(50, 50))
expect(np.isfinite(e) and f_ > 0.999 and abs(e - 0.96233) < 2e-3, "For 50 hits out of 50 the range should be 0.962 to 1.")`,
  solution: String.raw`import numpy as np


def likelihood_range(hits, n):
    """All probabilities p whose log-likelihood for "hits out of n" is at
    most 1.92 below the best one. Return the lowest and the highest p."""
    p = np.linspace(1e-6, 1 - 1e-6, 1_000_001)
    log_like = hits * np.log(p) + (n - hits) * np.log(1 - p)
    inside = p[log_like > log_like.max() - 1.92]
    return inside[0], inside[-1]


for hits, n in [(12, 60), (0, 200)]:
    low, high = likelihood_range(hits, n)
    print(f"{hits} of {n}: from {low:.4f} to {high:.4f}")`,
};

export const cells = { lake, engine, check, sensitivity, fit, exercise };
