import type { Cell } from "@/lib/python/types";

const reserve: Cell = {
  id: "8.8/reserve",
  title: "The same volatility, with and without jumps",
  prints: ["premium 2.94", "Without jumps", "With jumps", "worst of 100"],
  code: String.raw`import numpy as np

def daily_returns(n, days, jumps=True, sigma=0.20, rate=0.5, m=-0.10, s=0.15,
                  mu=0.05, seed=88):
    """Daily log returns of n shares, and the number of jumps on each day."""
    rng, dt = np.random.default_rng(seed=seed), 1 / 252
    if not jumps:                       # the same variance, all of it smooth
        sigma, rate = np.sqrt(sigma**2 + rate * (m**2 + s**2)), 0.0
    k = np.exp(m + s**2 / 2) - 1        # average relative change at a jump
    N = rng.poisson(rate * dt, (days, n))
    smooth = ((mu - rate * k - sigma**2 / 2) * dt
              + sigma * np.sqrt(dt) * rng.normal(0, 1, (days, n)))
    return smooth + m * N + s * np.sqrt(N) * rng.normal(0, 1, (days, n)), N

def sell_and_hedge(X, vol, K=100.0, r=0.05):
    """Sell one call, hold its slope in shares, adjust at the end of each day.
    Prices come from averaging the payoff under Q, in a world without jumps."""
    days, dt = len(X), 1 / 252
    grid, z = np.geomspace(10, 1000, 600), np.linspace(-7, 7, 401)
    weight = np.exp(-z**2 / 2) / np.exp(-z**2 / 2).sum()
    S, money, held = np.full(X.shape[1], 100.0), 0.0, 0.0
    for day in range(days):
        left = (days - day) * dt
        end = np.exp((r - vol**2 / 2) * left + vol * np.sqrt(left) * z)
        value = np.exp(-r * left) * (
            np.maximum(np.outer(grid, end) - K, 0) @ weight)
        if day == 0:
            premium = money = np.interp(100.0, grid, value)
        new = np.interp(S, grid, np.gradient(value, grid))
        money, held = (money - (new - held) * S) * np.exp(r * dt), new
        S = S * np.exp(X[day])
    return money + held * S - np.maximum(S - K, 0), premium

vol = np.sqrt(0.20**2 + 0.5 * (0.10**2 + 0.15**2))
for name, jumps in (("Without jumps", False), ("With jumps", True)):
    X, N = daily_returns(100_000, 21, jumps)
    result, premium = sell_and_hedge(X, vol)
    if not jumps:
        print(f"One call, 21 days, volatility {vol:.1%}, premium {premium:.2f}")
    low, middle = np.quantile(result, [0.01, 0.5])
    print(f"{name}: middle {middle:+.2f}, standard deviation {result.std():.2f},"
          f" worst of 100 months {low:.2f}")
hit = N.sum(axis=0) > 0
print(f"Months with a jump: {hit.mean():.1%}, average result "
      f"{result[hit].mean():.2f}. The others: {result[~hit].mean():+.2f}")`,
};

const check: Cell = {
  id: "8.8/check",
  title: "Counts, averages, a known price, and Itô's lemma",
  prints: ["All within 3 SE: True", "call, by averaging", "with the jump term"],
  code: String.raw`import numpy as np

n, rate, m, s, sigma, r = 1_000_000, 0.5, -0.10, 0.15, 0.20, 0.05
rng = np.random.default_rng(seed=8)
k = np.exp(m + s**2 / 2) - 1
N = rng.poisson(rate, n)                          # one year, under Q
X = ((r - rate * k - sigma**2 / 2) + sigma * rng.normal(0, 1, n)
     + m * N + s * np.sqrt(N) * rng.normal(0, 1, n))
S = 100 * np.exp(X)
pay = np.exp(-r) * np.maximum(S - 100, 0)
# 11.6617: from the tested library behind the animations of this site
rows = [("jumps, mean", N.mean(), rate, np.sqrt(rate / n)),
        ("jumps, variance", N.var(), rate, np.sqrt((rate + 2 * rate**2) / n)),
        ("share price, mean", S.mean(), 100 * np.exp(r), S.std() / np.sqrt(n)),
        ("call, by averaging", pay.mean(), 11.6617, pay.std() / np.sqrt(n))]
good = True
for name, found, exact, se in rows:
    good = good and abs(found - exact) < 3 * se
    print(f"{name:<19} {found:9.4f}  exact {exact:8.4f}  "
          f"error {(found - exact) / se:+.1f} SE")
print("All within 3 SE:", bool(good))

# Ito's lemma for S^2 on one path: smooth moves, and one fall of 20%
steps = 100_000
dt = 1 / steps
move = 0.05 * dt + 0.2 * np.sqrt(dt) * rng.normal(0, 1, steps)
S = 100 * np.cumprod(np.r_[1.0, 1 + move])        # still without the fall
at = S[steps // 2]
jump = (0.8 * at)**2 - at**2
S[steps // 2:] *= 0.8                             # the fall at half time
start = S[:-1]                                    # the price before each move
smooth = (2 * start * start * move + (0.2 * start)**2 * dt).sum()
true = S[-1]**2 - 100**2
print(f"Change of S squared: {true:.0f}")
print(f"  smooth part alone:  {smooth:.0f}, error {smooth - true:+.0f}")
print(f"  with the jump term: {smooth + jump:.0f}, "
      f"error {smooth + jump - true:+.0f}")`,
};

const sensitivity: Cell = {
  id: "8.8/sensitivity",
  title: "What decides the reserve?",
  prints: ["jumps a year", "worst of 100"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def worst(sigma=0.20, rate=0.5, m=-0.10, s=0.15):
    X, _ = daily_returns(20_000, 21, True, sigma, rate, m, s)
    vol = np.sqrt(sigma**2 + rate * (m**2 + s**2))
    result, premium = sell_and_hedge(X, vol)
    return -np.quantile(result, 0.01), premium

ranges = {
    "jumps a year": ("rate", [0, 0.1, 0.25, 0.5, 1, 2]),
    "average log jump": ("m", [-0.3, -0.2, -0.1, 0, 0.1]),
    "spread of the jumps": ("s", [0.01, 0.05, 0.1, 0.15, 0.2]),
    "volatility between": ("sigma", [0.1, 0.15, 0.2, 0.25, 0.3]),
}
rows = []
fig, axes = plt.subplots(1, 4, figsize=(11, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    loss, premium = np.array([worst(**{key: v}) for v in values]).T
    ax.plot(values, loss, "o-", color="C1", markersize=4, label="reserve")
    ax.plot(values, premium, "o-", color="C0", markersize=4, label="premium")
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], loss[0], loss[-1],
                 premium[0], premium[-1]])
axes[0].set_ylabel("Money for one call")
axes[0].legend()
plt.tight_layout()
plt.show()
columns = ["input", "low", "high", "worst of 100 at low", "at high",
           "premium at low", "at high "]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "8.8/fit",
  title: "Finding the jumps in ten years of prices",
  prints: ["SYNTHETIC", "days stand out", "true jumps"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC: 400 shares, ten years of days. Truth: 0.5 jumps a year,
# average log jump -0.10, spread 0.15, volatility between jumps 20%.
X, N = daily_returns(400, 2520, seed=29)

def stand_out(X):
    """Days more than 4 typical days away. Medians, so jumps cannot hide."""
    middle = np.median(X, axis=0)
    typical = 1.4826 * np.median(np.abs(X - middle), axis=0)
    return np.abs(X - middle) > 4 * typical

out = stand_out(X)
x, found = X[:, 0], out[:, 0]
c = found.sum()
print("SYNTHETIC share, ten years")
print(f"{c} days stand out. Jumps a year: {c / 10:.1f}, give or take "
      f"{2 * np.sqrt(c) / 10:.1f}")
print(f"their average {x[found].mean():+.3f}, give or take "
      f"{2 * x[found].std(ddof=1) / np.sqrt(c):.3f}")
print(f"volatility of the other days {x[~found].std() * np.sqrt(252):.1%}, "
      f"of all days {x.std() * np.sqrt(252):.1%}")

jump = N > 0
print(f"All 400 records: {(out & jump).sum() / jump.sum():.0%} of the true "
      f"jumps are found, {(out & ~jump).sum() / 400:.2f} false alarms each")
rates = out.sum(axis=0) / 10
low, high = np.quantile(rates, [0.05, 0.95])
print(f"measured jumps a year: 90% of the records between {low:.1f} "
      f"and {high:.1f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.4))
days = np.arange(2520) / 252
axes[0].plot(days, x, color="C4", linewidth=0.6)
axes[0].plot(days[found], x[found], "o", color="C1", label="stands out")
axes[0].set_xlabel("Years")
axes[0].set_ylabel("Log return of a day")
axes[0].legend()
axes[1].hist(rates, np.arange(-0.05, 1.4, 0.1), color="C1")
axes[1].axvline(0.5, color="C2", label="truth")
axes[1].set_xlabel("Measured jumps a year, 400 records")
axes[1].set_yticks([])
axes[1].legend()
plt.tight_layout()
plt.show()`,
};

const simulate: Cell = {
  id: "8.8/simulate",
  title: "Your turn: a share that jumps",
  code: String.raw`import numpy as np

def log_returns(rng, n, mu, sigma, rate, m, s, T):
    """n log returns over T years of a share with jumps.
    Jumps come at the given rate a year. Each log jump is normal with
    mean m and standard deviation s. The price must grow by exp(mu T)
    on average, with the jumps counted in."""
    raise NotImplementedError


rng = np.random.default_rng(seed=88)
X = log_returns(rng, 400_000, 0.05, 0.20, 0.5, -0.10, 0.15, 1.0)
print(f"average price after a year: {100 * np.exp(X).mean():.2f}, "
      f"should be {100 * np.exp(0.05):.2f}")
print(f"volatility: {X.std():.1%}, should be 23.7%")
print(f"years that end below 50: {(X < np.log(0.5)).mean():.2%}")`,
  check: String.raw`import numpy as np
n, mu, sigma, rate, m, s = 400_000, 0.10, 0.30, 2.0, -0.10, 0.15
k = np.exp(m + s**2 / 2) - 1
out = log_returns(np.random.default_rng(seed=1), n, mu, sigma, rate, m, s, 1.0)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (n,), "Give back n log returns, one for each path.")
expect(np.all(np.isfinite(out)), "Some values are not finite.")
grow, var = np.log(np.exp(out).mean()), out.var()
true_var = sigma**2 + rate * (m**2 + s**2)
expect(not close(var, sigma**2 + rate * m**2 + (rate + rate**2) * s**2, 0.003), "With N jumps, the sum of N independent scatters has standard deviation s * sqrt(N), not s * N.")
expect(not close(var, sigma**2, 0.003), "The jumps are missing: the variance is that of the smooth part alone.")
expect(not close(var, sigma**2 + rate * m**2, 0.003), "All jumps have the same size m. Add the scatter: s * sqrt(N) times a normal draw.")
expect(not close(var, sigma**2 + rate * s**2, 0.003), "The average size m of the jumps is missing.")
expect(close(var, true_var, 0.003), f"The variance over one year should be sigma^2 + rate (m^2 + s^2) = {true_var:.3f}. Yours is {var:.3f}.")
expect(not close(grow, mu + rate * k, 0.006), "The jumps pull the average price down. Take away rate * k in the drift, with k = exp(m + s^2 / 2) - 1.")
expect(not close(grow, mu + sigma**2 / 2, 0.006), "The term -sigma^2 / 2 is missing in the drift of the log price.")
expect(not close(grow, mu + rate * k + sigma**2 / 2, 0.006), "Two terms are missing in the drift: -sigma^2 / 2 and -rate * k.")
expect(not close(grow, mu + rate * (k - m), 0.004), "You took away rate * m. That makes the log jumps fair, not the price. Use k = exp(m + s^2 / 2) - 1.")
expect(not close(grow, mu + rate * (k + 1 - np.exp(m)), 0.004), "k = exp(m) - 1 forgets the scatter of the jumps. The average of e^J is exp(m + s^2 / 2).")
expect(close(grow, mu, 0.004), f"The average price should grow by {mu:.2f} a year. Yours grows by {grow:.3f}.")
short = np.asarray(log_returns(np.random.default_rng(seed=2), n, mu, sigma, rate, m, s, 0.25), dtype=float)
expect(close(short.var(), true_var / 4, 0.001) and close(np.log(np.exp(short).mean()), mu / 4, 0.003), "It works for one year and fails for a quarter. Does the drift use T, the smooth part sqrt(T), and the count rate * T?")`,
  solution: String.raw`import numpy as np

def log_returns(rng, n, mu, sigma, rate, m, s, T):
    """n log returns over T years of a share with jumps.
    Jumps come at the given rate a year. Each log jump is normal with
    mean m and standard deviation s. The price must grow by exp(mu T)
    on average, with the jumps counted in."""
    k = np.exp(m + s**2 / 2) - 1                  # average change at a jump
    N = rng.poisson(rate * T, n)
    smooth = ((mu - rate * k - sigma**2 / 2) * T
              + sigma * np.sqrt(T) * rng.normal(0, 1, n))
    return smooth + m * N + s * np.sqrt(N) * rng.normal(0, 1, n)


rng = np.random.default_rng(seed=88)
X = log_returns(rng, 400_000, 0.05, 0.20, 0.5, -0.10, 0.15, 1.0)
print(f"average price after a year: {100 * np.exp(X).mean():.2f}, "
      f"should be {100 * np.exp(0.05):.2f}")
print(f"volatility: {X.std():.1%}, should be 23.7%")
print(f"years that end below 50: {(X < np.log(0.5)).mean():.2%}")`,
};

export const cells = { reserve, check, sensitivity, fit, simulate };
