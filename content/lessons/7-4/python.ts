import type { Cell } from "@/lib/python/types";

const keep: Cell = {
  id: "7.4/keep",
  title: "Keep 1,000 in the stock, always",
  prints: ["Average gap: 80.0, spread 7.0", "Smallest and largest gap in 4,000 years: 57 and 107"],
  code: String.raw`import numpy as np

mu, sigma, T = 0.08, 0.40, 1.0        # trend and volatility of a year, years
days, years, amount = 252, 4_000, 1000.0

def growth_factors(sigma=sigma, mu=mu, T=T, steps=days, paths=years, seed=74):
    """1 + return of each day. dS = mu S dt + sigma S dB, day by day."""
    h = T / steps
    dB = np.sqrt(h) * np.random.default_rng(seed=seed).standard_normal(
        (paths, steps))
    return 1 + mu * h + sigma * dB

def both(factors):
    """Gain with a fixed amount, and the amount times the growth of the log."""
    gain = amount * (factors - 1).sum(axis=1)         # sum of dS / S
    growth = amount * np.log(factors).sum(axis=1)     # log S_T - log S_0
    return gain, growth

F = growth_factors()
gain, growth = both(F)
gap = gain - growth
print("  end price   fixed amount   1,000 log growth      gap")
for i in range(5):
    print(f"{100 * F[i].prod():11.1f}{gain[i]:15.1f}"
          f"{growth[i]:19.1f}{gap[i]:9.1f}")
print(f"Average gap: {gap.mean():.1f}, spread {gap.std(ddof=1):.1f}. "
      f"Itô says {amount * sigma**2 * T / 2:.1f}")
print(f"Smallest and largest gap in 4,000 years: "
      f"{gap.min():.0f} and {gap.max():.0f}")`,
};

const check: Cell = {
  id: "7.4/check",
  title: "Does the lemma hold, path by path and on average?",
  prints: ["exp(B)       0.099   0.025   0.006", "Average power 705 ± 3, the lemma says 704", "1000 trades:  79.9"],
  code: String.raw`rng = np.random.default_rng(seed=742)

# Check 1: rebuild f(B) from slope dB and half the bend dt. Largest miss?
functions = {
    "B^3": (lambda x: x**3, lambda x: 3 * x**2, lambda x: 6 * x),
    "exp(B)": (np.exp, np.exp, np.exp),
    "sin(B)": (np.sin, np.cos, lambda x: -np.sin(x)),
}
print("Check 1. Average size of the miss at time 1, 1,000 paths:")
print("          steps:      64   1,024  16,384")
fine = rng.standard_normal((1000, 16_384)) / 128
for name, (f, slope, bend) in functions.items():
    misses = []
    for steps in (64, 1024, 16_384):
        dB = fine.reshape(1000, steps, -1).sum(axis=2)
        B = np.cumsum(dB, axis=1)
        before = B - dB
        rebuilt = f(0) + (slope(before) * dB
                          + bend(before) / 2 / steps).sum(axis=1)
        misses.append(np.abs(rebuilt - f(B[:, -1])).mean())
    print(f"  {name:10}" + "".join(f"{m:8.3f}" for m in misses))

# Check 2: averages. The dB part has mean 0, so only the bend is left.
x = np.sqrt(8) * rng.standard_normal(200_000)          # 8 hours of wind
power = (8 + x)**3
se = power.std(ddof=1) / np.sqrt(len(x))
print(f"Check 2. Average power {power.mean():.0f} ± {1.96 * se:.0f}, "
      f"the lemma says {512 + 24 * 8}")

# Check 3: the gap with fewer and more trades
print("Check 3. Gap with other numbers of trades (Itô: 80):")
for steps in (12, 52, 252, 1000):
    g, w = both(growth_factors(steps=steps, seed=3))
    print(f"  {steps:5} trades: {(g - w).mean():5.1f}, "
          f"spread {(g - w).std(ddof=1):5.1f}")`,
};

const sensitivity: Cell = {
  id: "7.4/sensitivity",
  title: "What moves the gap?",
  prints: ["volatility   0.2  20.0  20.0", "trend   0.3  80.1  80.0", "trades a year"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

ranges = {
    "volatility": ("sigma", [0.1, 0.2, 0.4, 0.6]),
    "years": ("T", [0.5, 1, 2]),
    "trend": ("mu", [-0.2, 0, 0.08, 0.3]),
    "trades a year": ("steps", [52, 252, 1000]),
}
rows = []
for name, (key, values) in ranges.items():
    for v in values:
        g, w = both(growth_factors(**{key: v}, paths=1_000, seed=8))
        s = v if key == "sigma" else 0.4
        exact = 500 * s**2 * (v if key == "T" else 1)
        rows.append([name, f"{v:g}", f"{(g - w).mean():.1f}", f"{exact:.1f}",
                     f"{(g - w).std(ddof=1):.1f}"])
print(pd.DataFrame(rows, columns=["input", "value", "gap", "Itô", "spread"])
      .to_string(index=False))

fig, ax = plt.subplots(figsize=(7, 3.6))
for i in range(300):
    ax.plot(growth[i] / 10, gain[i] / 10, ".", color="C1", alpha=0.6)
line = np.array([-120, 120])
ax.plot(line, line, color="C4", linestyle="--", label="Growth of the logarithm")
ax.plot(line, line + 8, color="C2", label="The same plus 8%")
ax.set_xlabel("Growth of the logarithm in the year, %")
ax.set_ylabel("Gain on a fixed amount, %")
ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "7.4/fit",
  title: "Read the volatility out of the gap",
  prints: ["SYNTHETIC", "Volatility from the gap: 32.6% ± 2.8%", "43% of the whole gap", "Without that day:        24.6%"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    price = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(price):,} prices, one per trading day.")
else:
    # SYNTHETIC prices, not a real market: one year with a volatility of 25%
    # and, on day 160, a fall of 20% in one move
    maker = np.random.default_rng(seed=745)
    r = 0.25 / np.sqrt(252) * maker.standard_normal(252)
    r[159] = -0.20
    price = 100 * np.concatenate([[1], np.cumprod(1 + r)])
    print("SYNTHETIC prices: one year, volatility 25%, one fall of 20%")

R = price[1:] / price[:-1] - 1                 # return of each day
n = len(R)
each = R - np.log(1 + R)                       # what each day adds to the gap
total = each.sum()
vol = np.sqrt(2 * total / (n / 252))
print(f"Volatility from the gap: {vol:.1%} ± {1.96 * vol / np.sqrt(2 * n):.1%}"
      ", if Itô's lemma fits")

worst = np.argmax(each)
rest = np.delete(each, worst)
vol_rest = np.sqrt(2 * rest.sum() / ((n - 1) / 252))
print(f"The largest day alone:   {each[worst] / total:.0%} of the whole gap")
print(f"Without that day:        {vol_rest:.1%} "
      f"± {1.96 * vol_rest / np.sqrt(2 * n):.1%}")
print(f"That day: gap {1000 * each[worst]:.1f} on 1,000. "
      f"Half the square says {500 * R[worst]**2:.1f}")

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
axes[0].plot(price, color="C1")
axes[0].set_xlabel("Day")
axes[0].set_ylabel("Price")
axes[1].plot(1000 * each.cumsum(), color="C0", label="Gap so far")
axes[1].plot(1000 * total * np.arange(1, n + 1) / n, color="C2",
             linestyle="--", label="If every day added the same")
axes[1].set_xlabel("Day")
axes[1].set_ylabel("Gap on 1,000")
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const driftOf: Cell = {
  id: "7.4/drift-of",
  title: "Your turn: drift_of",
  code: String.raw`import numpy as np

def drift_of(f, x, a, b, eps=1e-3):
    """The dt part of d f(X) by Itô's lemma, at the point x.
    X moves by dX = a dt + b dB. Find the slope and the bend of f by
    small steps of size eps to both sides of x."""
    raise NotImplementedError


# Logarithm of a price of 100: trend 8%, volatility 40%
print(round(drift_of(np.log, 100.0, a=8.0, b=40.0, eps=0.01), 4) + 0.0)`,
  check: String.raw`import numpy as np
sq = lambda x: x**2
out = drift_of(sq, 3.0, a=0.5, b=2.0)     # slope 6, bend 2: 0.5*6 + 0.5*4*2 = 7
expect(out is not None, "drift_of gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(not close(out, 3, 1e-4), "Only the slope part, a times f'. The bend is missing: half of b squared times f''.")
expect(not close(out, 4, 1e-4), "Only the bend part. The trend a of X adds a times f'.")
expect(not close(out, 11, 1e-4), "The factor one half in front of the bend is missing.")
expect(not close(out, 5, 1e-4), "The noise b enters squared, because the squared move is b squared times dt.")
expect(not close(out, 19, 1e-4) and not close(out, 15, 1e-4), "The noise part b f' dB has mean 0 and is not part of the drift.")
expect(close(out, 7, 1e-4), f"For x squared at 3 with a = 0.5, b = 2: 0.5 * 6 + 0.5 * 4 * 2 = 7. Yours is {float(out):.4g}.")
expect(close(drift_of(np.exp, 0.0, 0.0, 1.0), 0.5, 1e-4), "For e^x at 0 with a = 0, b = 1 the drift is 0.5.")
expect(close(drift_of(lambda x: 5 * x - 1, 2.0, 1.0, 3.0), 5, 1e-4), "A straight line has no bend. Its drift is 5 times a.")
expect(close(drift_of(np.sin, np.pi / 2, 0.0, 2.0), -2, 1e-4), "At the top of the sine the bend is -1, so the drift is -0.5 * 4 = -2.")`,
  solution: String.raw`import numpy as np

def drift_of(f, x, a, b, eps=1e-3):
    """The dt part of d f(X) by Itô's lemma, at the point x.
    X moves by dX = a dt + b dB. Find the slope and the bend of f by
    small steps of size eps to both sides of x."""
    slope = (f(x + eps) - f(x - eps)) / (2 * eps)
    bend = (f(x + eps) - 2 * f(x) + f(x - eps)) / eps**2
    return a * slope + b**2 * bend / 2


# Logarithm of a price of 100: trend 8%, volatility 40%
print(round(drift_of(np.log, 100.0, a=8.0, b=40.0, eps=0.01), 4) + 0.0)`,
};

export const cells = { keep, check, sensitivity, fit, driftOf };
