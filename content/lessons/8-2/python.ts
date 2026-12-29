import type { Cell } from "@/lib/python/types";

const goal: Cell = {
  id: "8.2/goal",
  title: "Which fund for a goal in ten years?",
  prints: ["Wild fund", "Quiet fund", "reach 150,000"],
  code: String.raw`import numpy as np

def end_prices(S0, mu, sigma, T, n=200_000, seed=83):
    """Prices at time T, exact, in one single step (real-world P)."""
    rng = np.random.default_rng(seed=seed)
    Z = rng.normal(0, 1, n)
    growth = (mu - sigma**2 / 2) * T              # of the middle path
    swing = sigma * np.sqrt(T) * Z                # luck of the whole time
    return S0 * np.exp(growth + swing)

money, target, years = 100_000, 150_000, 10
funds = {"Wild fund ": (0.08, 0.40), "Quiet fund": (0.05, 0.10)}
for name, (mu, sigma) in funds.items():
    S = end_prices(money, mu, sigma, years)
    print(f"{name}: average {S.mean():>8,.0f}, middle {np.median(S):>8,.0f}")
    print(f"            {(S >= target).mean():.1%} reach 150,000, "
          f"{(S < money).mean():.1%} end with a loss")`,
};

const check: Cell = {
  id: "8.2/check",
  title: "Do the draws obey the formulas?",
  prints: ["average", "All within 3 SE: True", "largest difference 0.000000", "Rough recipe"],
  code: String.raw`import numpy as np

mu, sigma, T = 0.08, 0.40, 10
S = end_prices(1.0, mu, sigma, T)
n, sd = len(S), sigma * np.sqrt(T)

def small(name, found, exact, se):
    error = found - exact
    print(f"{name:<20} {found:7.4f}, exact {exact:7.4f}, "
          f"error {error:+.4f} = {error / se:+.1f} SE")
    return abs(error) < 3 * se

middle = np.exp((mu - sigma**2 / 2) * T)
good = [
    small("average", S.mean(), np.exp(mu * T), S.std() / np.sqrt(n)),
    small("middle", np.median(S), middle, 1.2533 * middle * sd / np.sqrt(n)),
    small("variance of the log", np.log(S).var(), sd**2,
          sd**2 * np.sqrt(2 / n)),
]
print("All within 3 SE:", bool(all(good)))

# The same noise in 120 monthly steps, and in one step of ten years
rng = np.random.default_rng(seed=28)
dB = rng.normal(0, np.sqrt(1 / 12), (40_000, 120))
drift = mu - sigma**2 / 2
many = np.prod(np.exp(drift / 12 + sigma * dB), axis=1)
one = np.exp(drift * T + sigma * dB.sum(axis=1))
print(f"Exact recipe, 120 steps or one: "
      f"largest difference {np.abs(many - one).max():.6f}")

# The rough recipe adds a percentage move once a year
yearly = 1 + mu + sigma * dB.reshape(40_000, 10, 12).sum(axis=2)
print(f"Rough recipe, 10 steps: middle {np.median(yearly.prod(axis=1)):.3f} "
      f"in place of {middle:.3f}")
print(f"Rough paths that touch zero or less: "
      f"{(yearly.cumprod(axis=1) <= 0).any(axis=1).mean():.1%}")`,
};

const sensitivity: Cell = {
  id: "8.2/sensitivity",
  title: "What moves the chance of reaching the goal?",
  prints: ["volatility", "average growth", "years"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

base = {"mu": 0.08, "sigma": 0.40, "T": 10}
ranges = {
    "volatility": ("sigma", np.linspace(0.1, 0.6, 11)),
    "average growth": ("mu", np.linspace(0.04, 0.12, 9)),
    "years": ("T", np.linspace(2, 20, 10)),
}
rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    ends = [end_prices(1.0, **dict(base, **{key: v})) for v in values]
    reach = [100 * (S >= 1.5).mean() for S in ends]
    ax.plot(values, reach, "o-", color="C1", markersize=4)
    ax.axvline(base[key], color="C2", linestyle="--")
    ax.set_xlabel(name)
    middle = [np.median(S) for S in ends]
    rows.append([name, values[0], values[-1], middle[0], middle[-1],
                 reach[0], reach[-1]])
axes[0].set_ylabel("Reach 1.5 times the start, %")
axes[0].set_ylim(0, 100)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "middle at low", "at high",
           "reach % at low", "at high "]
print(pd.DataFrame(rows, columns=columns).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "8.2/fit",
  title: "The model next to a series of daily returns",
  prints: ["Volatility", "Largest fall", "Link of sizes"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    prices = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    r = np.diff(np.log(prices))
    print(f"Your file: {len(r):,} daily moves.")
else:
    # SYNTHETIC returns, not a real market: 10 years of 252 days, truth
    # mu 8%, volatility 20%. The volatility comes in waves, and about
    # twice a year there is an extra shock of 4% up or down.
    maker = np.random.default_rng(seed=15)
    z = maker.standard_normal((3, 2520))
    wave = np.zeros(2520)
    for t in range(1, 2520):
        wave[t] = 0.97 * wave[t - 1] + 0.10 * z[0, t]
    size = np.exp(wave - 0.17) * np.sqrt(0.2**2 / 252 - 0.0016 / 126)
    shock = 0.04 * np.sign(z[2]) * (maker.random(2520) < 1 / 126)
    r = (0.08 - 0.02) / 252 + size * z[1] + shock
    print("SYNTHETIC returns, 10 years. Truth: mu 8%, volatility 20%")

n, years = len(r), len(r) / 252
sigma = r.std(ddof=1) * np.sqrt(252)
mu = r.mean() * 252 + sigma**2 / 2
print(f"Volatility {sigma:.1%}, average growth mu {mu:.1%} "
      f"give or take {2 * sigma / np.sqrt(years):.1%}")

def facts(x):
    s = np.abs(x - x.mean())
    return [-x.min() / x.std(), (s > 4 * x.std()).sum(),
            np.corrcoef(s[:-1], s[1:])[0, 1]]

twin = np.random.default_rng(seed=1)              # 300 worlds of the model
worlds = r.mean() + r.std() * twin.standard_normal((300, n))
model = np.array([facts(x) for x in worlds])
names = ["Largest fall, in sd", "Days beyond 4 sd", "Link of sizes, next day"]
print(f"{'':<25} data    model (95% of 300 worlds)")
for name, value, column in zip(names, facts(r), model.T):
    low, high = np.quantile(column, [0.025, 0.975])
    print(f"{name:<24} {value:5.2f}    {low:5.2f} to {high:.2f}")

fig, axes = plt.subplots(1, 2, figsize=(10, 3.2), sharey=True)
for ax, x, color, title in ((axes[0], r, "C1", "The data"),
                            (axes[1], worlds[0], "C0", "The fitted model")):
    ax.plot(np.arange(n) / 252, 100 * x, color=color, linewidth=0.6)
    ax.set_title(title)
    ax.set_xlabel("Years")
axes[0].set_ylabel("Daily move, %")
plt.tight_layout()
plt.show()`,
};

const paths: Cell = {
  id: "8.2/paths",
  title: "Your turn: price_paths",
  code: String.raw`import numpy as np

def price_paths(S0, mu, sigma, h, z):
    """Exact paths of geometric Brownian motion in steps of h years.
    z holds standard normal draws: one row for each path, one column for
    each step. Give back the prices, with S0 in column 0, so that there
    is one column more than in z."""
    raise NotImplementedError


# A share at 100, one year, 252 days. How often is it below 70?
rng = np.random.default_rng(seed=7)
S = price_paths(100, 0.08, 0.40, 1 / 252, rng.normal(0, 1, (20_000, 252)))
print(f"At the end of the year:  {(S[:, -1] < 70).mean():.1%}")
print(f"On some day of the year: {(S.min(axis=1) < 70).mean():.1%}")`,
  check: String.raw`import numpy as np
z = np.array([[1.0, -1.0, 0.5], [0.0, 0.0, 0.0]])
out = price_paths(100.0, 0.08, 0.40, 0.25, z)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape != (2, 3), "One column is missing. Column 0 holds S0, before the first step.")
expect(out.shape == (2, 4), f"For 2 paths and 3 steps the result has 2 rows and 4 columns. Yours has the shape {out.shape}.")
expect(np.allclose(out[:, 0], 100), "Column 0 must hold the starting price S0.")
expect(not np.allclose(out[1, 1], 100 * np.exp(0.02)), "The middle path grows too fast. Subtract half the squared volatility from mu.")
expect(not np.allclose(out[1, 1], 100 * np.exp(0.02 - 0.08)), "You subtracted half the squared volatility once per step. It is a yearly number: multiply it by h.")
expect(np.allclose(out[1], 100.0), "With all draws 0, mu 0.08 and sigma 0.40, the price stays at 100. Yours does not.")
expect(not np.allclose(out[0, 1], 100 * np.exp(0.4 * 0.25)), "The luck of a step grows with the square root of h, not with h.")
expect(not np.allclose(out[0, 1], 100 * np.exp(0.4)), "The luck of a step is missing the square root of h.")
expect(np.allclose(out[0, 1], 100 * np.exp(0.2)), "A draw of 1 with sigma 0.40 and h 0.25 multiplies the price by exp(0.2). Yours does something else.")
expect(not np.allclose(out[0, 2], 100 * np.exp(-0.2)), "Each step starts again from S0. Add up the moves of the logarithm along the row.")
expect(np.allclose(out[0], 100 * np.exp([0, 0.2, 0.0, 0.1])), "The first step is right, the later ones are not. Add up the moves along each row, not down the columns.")
out = np.asarray(price_paths(50.0, 0.1, 0.2, 1.0, np.zeros((1, 2))), dtype=float)
expect(np.allclose(out[0], 50 * np.exp([0, 0.08, 0.16])), "With other inputs it fails. Does the function use its own arguments?")`,
  solution: String.raw`import numpy as np

def price_paths(S0, mu, sigma, h, z):
    """Exact paths of geometric Brownian motion in steps of h years.
    z holds standard normal draws: one row for each path, one column for
    each step. Give back the prices, with S0 in column 0, so that there
    is one column more than in z."""
    moves = (mu - sigma**2 / 2) * h + sigma * np.sqrt(h) * z
    log_growth = np.cumsum(moves, axis=1)
    start = np.zeros((len(z), 1))
    return S0 * np.exp(np.hstack([start, log_growth]))


# A share at 100, one year, 252 days. How often is it below 70?
rng = np.random.default_rng(seed=7)
S = price_paths(100, 0.08, 0.40, 1 / 252, rng.normal(0, 1, (20_000, 252)))
print(f"At the end of the year:  {(S[:, -1] < 70).mean():.1%}")
print(f"On some day of the year: {(S.min(axis=1) < 70).mean():.1%}")`,
};

export const cells = { goal, check, sensitivity, fit, paths };
