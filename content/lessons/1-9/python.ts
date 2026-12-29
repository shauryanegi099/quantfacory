import type { Cell } from "@/lib/python/types";

const history: Cell = {
  id: "1.9/history",
  title: "Four years of prices",
  prints: ["100.00 on the first day, 180.26 on the last", "lowest 98.31"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
import pandas as pd


def random_walk(rng, drift, vol, years, per_year=252, runs=1):
    """Log prices of 'runs' histories, one in each row, starting at log(100)."""
    n = int(years * per_year)
    z = rng.standard_normal((runs, n))
    returns = drift / per_year + vol / np.sqrt(per_year) * z
    start = np.zeros((runs, 1))
    return np.log(100) + np.hstack([start, returns.cumsum(axis=1)])


rng = np.random.default_rng(seed=12)
log_price = random_walk(rng, drift=0.09, vol=0.25, years=4)[0]
days = pd.bdate_range("2021-01-04", periods=len(log_price))
price = pd.Series(np.exp(log_price), index=days)

print("SYNTHETIC share, made with a drift of 9% and a volatility of 25%")
print(f"{price.iloc[0]:.2f} on the first day, {price.iloc[-1]:.2f} on the last")
print(f"{len(price) - 1} returns, lowest {price.min():.2f}, "
      f"highest {price.max():.2f}")

fig, ax = plt.subplots()
ax.plot(price, color="C1")
ax.set_ylabel("Price")
plt.show()`,
};

const estimate: Cell = {
  id: "1.9/estimate",
  title: "Two numbers and their errors",
  prints: ["Drift:      14.73% ± 24.26%", "Volatility: 24.76% ± 1.08%", "2.0 times", "drift  9.17%", "drift 18.75%"],
  code: String.raw`from scipy import stats


def estimate(log_price, years):
    """Drift and volatility of a random walk, a year, with standard errors."""
    r = np.diff(log_price)
    n = len(r)
    drift = r.sum() / years
    vol = r.std(ddof=1) * np.sqrt(n / years)
    return drift, vol, vol / np.sqrt(years), vol / np.sqrt(2 * n)


def chance_of_loss(drift, vol, horizon, years=np.inf):
    """Chance that the price is lower after 'horizon' years. With 'years'
    given, the error of a drift measured over that time is counted too."""
    luck = vol**2 * horizon
    ignorance = vol**2 * horizon**2 / years
    return stats.norm.cdf(-drift * horizon / np.sqrt(luck + ignorance))


drift, vol, se_drift, se_vol = estimate(log_price, years=4)
print(f"Drift:      {drift:.2%} ± {1.96 * se_drift:.2%}")
print(f"Volatility: {vol:.2%} ± {1.96 * se_vol:.2%}")

two_prices = (log_price[-1] - log_price[0]) / 4
print(f"Drift from the first and last price alone: {two_prices:.2%}")

print("\nChance of a loss after five years")
print(f"  as if we knew the drift  {chance_of_loss(drift, vol, 5):.2%}")
print(f"  with a measured drift {chance_of_loss(drift, vol, 5, years=4):.2%}")


def log_likelihood(drift, vol, r, per_year=252):
    """How well a drift and a volatility explain the returns (lesson 1.7)."""
    return stats.norm.logpdf(r, drift / per_year, vol / np.sqrt(per_year)).sum()


r = np.diff(log_price)
better = log_likelihood(drift, vol, r) - log_likelihood(0, vol, r)
print(f"\nThe measured drift explains the prices {np.exp(better):.1f} times")
print("as well as a drift of zero")`,
};

const check: Cell = {
  id: "1.9/check",
  title: "Ten thousand histories with a known answer",
  prints: ["Histories that end with a loss"],
  code: String.raw`rng = np.random.default_rng(seed=2)
many = random_walk(rng, drift=0.09, vol=0.25, years=4, runs=10_000)
results = np.array([estimate(path, years=4) for path in many])
drifts, vols, se_drifts, se_vols = results.T

print("10,000 histories with a drift of 9% and a volatility of 25%")
print("             average   spread   formula   95% ranges with the truth")
for name, values, errors, truth, exact in [
        ("drift", drifts, se_drifts, 0.09, 0.25 / np.sqrt(4)),
        ("volatility", vols, se_vols, 0.25, 0.25 / np.sqrt(2 * 1008))]:
    hits = np.abs(values - truth) < 1.96 * errors
    print(f"{name:12} {values.mean():7.2%} {values.std():8.2%} {exact:9.2%}"
          f" {hits.mean():11.1%}")

lost = (drifts < 0).mean()
print(f"\nHistories that end with a loss: {lost:.1%}, "
      f"exact {stats.norm.cdf(-0.09 * 4 / 0.50):.1%}")

# Check the forecast: hide the last five of nine years, then compare
nine = random_walk(rng, drift=0.09, vol=0.25, years=9, runs=10_000)
today, later = nine[:, 4 * 252], nine[:, -1]
measured = (today - nine[:, 0]) / 4
miss = later - (today + 5 * measured)
print("\nShare of the outcomes inside the 95% range of the forecast")
print(f"  luck only          {(abs(miss) < 1.96 * 0.25 * 5**0.5).mean():.1%}")
print(f"  luck and ignorance "
      f"{(abs(miss) < 1.96 * 0.25 * (5 + 25 / 4)**0.5).mean():.1%}")`,
};

const sensitivity: Cell = {
  id: "1.9/sensitivity",
  title: "Which input decides?",
  prints: ["4 years, daily           1,008   ±  24.5   ±    1.09", "volatility 23.7% to 25.8%: 8.2% to 10.1%", "drift -9.5% to 39.0%: 81% to 0.02%"],
  code: String.raw`print("95% range in points a year, for a volatility of 25%")
print("                       returns     drift   volatility")
for label, years, per_year in [
        ("4 years, monthly", 4, 12), ("4 years, daily", 4, 252),
        ("4 years, each minute", 4, 252 * 390), ("16 years, daily", 16, 252),
        ("100 years, daily", 100, 252)]:
    n = years * per_year
    print(f"{label:21}{n:9,}   ±{196 * 0.25 / years**0.5:6.1f}"
          f"   ±{196 * 0.25 / (2 * n)**0.5:8.2f}")

low_d, high_d = drift - 1.96 * se_drift, drift + 1.96 * se_drift
low_v, high_v = vol - 1.96 * se_vol, vol + 1.96 * se_vol
print("\nChance of a loss after five years, if one input moves through")
print("its 95% range")
print(f"  volatility {low_v:.1%} to {high_v:.1%}: "
      f"{chance_of_loss(drift, low_v, 5):.1%} to "
      f"{chance_of_loss(drift, high_v, 5):.1%}")
print(f"  drift {low_d:.1%} to {high_d:.1%}: "
      f"{chance_of_loss(low_d, vol, 5):.0%} to "
      f"{chance_of_loss(high_d, vol, 5):.2%}")

x = np.linspace(-0.15, 0.45, 200)
fig, ax = plt.subplots()
ax.axvspan(100 * low_d, 100 * high_d, color="C1", alpha=0.15,
           label="95% range of the drift")
for v, style in [(low_v, "--"), (vol, "-"), (high_v, ":")]:
    ax.plot(100 * x, 100 * chance_of_loss(x, v, 5), "C0" + style,
            label=f"volatility {v:.1%}")
ax.plot(100 * drift, 100 * chance_of_loss(drift, vol, 5), "o", color="C1",
        label="measured")
ax.set_xlabel("Drift, % a year")
ax.set_ylabel("Chance of a loss after five years, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "1.9/fit",
  title: "Eight years, cut into two halves",
  prints: ["SYNTHETIC", "first half      9.5% ± 24.4%     24.9% ± 1.1%", "second half    -5.9% ± 22.4%     22.8% ± 1.0%", "largest day: 6.2", "Drift: 0 of 8", "Volatility: 6 of 8"],
  code: String.raw`import os

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    x = np.log(prices)
    print(f"Your file: {len(x):,} prices, taken as one per day")
else:
    # SYNTHETIC: eight years. The volatility wanders around 22%, and single
    # days can be extreme. The model of this lesson knows neither.
    maker = np.random.default_rng(seed=13)
    total = 8 * 252
    steps = maker.standard_normal(total)
    log_vol = np.zeros(total)
    for d in range(1, total):
        log_vol[d] = 0.985 * log_vol[d - 1] + 0.05 * steps[d]
    shocks = maker.standard_t(6, total) / np.sqrt(6 / 4)
    r = 0.07 / 252 + 0.22 / np.sqrt(252) * np.exp(log_vol) * shocks
    x = np.log(100) + np.append(0, r.cumsum())
    print("SYNTHETIC share: eight years, one price a day")

half = (len(x) - 1) // 2
parts = {"first half": x[:half + 1], "second half": x[half:2 * half + 1]}
print("                 drift             volatility")
for name, part in parts.items():
    d_, v_, sd_, sv_ = estimate(part, years=half / 252)
    print(f"{name:12} {d_:7.1%} ± {1.96 * sd_:.1%}   "
          f"{v_:7.1%} ± {1.96 * sv_:.1%}")

r = np.diff(x)
z = (r - r.mean()) / r.std()
normal = 2 * stats.norm.sf(4) * len(z)
print(f"\nDays beyond 4 standard deviations: {(abs(z) > 4).sum()}, "
      f"the model expects {normal:.1f}")
print(f"The largest day: {abs(z).max():.1f} standard deviations")

# Every year on its own, against the 95% band of a model that never changes
blocks = np.arange(0, len(r) - 251, 252)
yearly = np.array([[r[b:b + 252].sum(), r[b:b + 252].std(ddof=1) * 252**0.5]
                   for b in blocks])
fig, axes = plt.subplots(1, 2, sharex=True)
whole_vol = r.std(ddof=1) * 252**0.5
for ax, column, centre, wide, title in [
        (axes[0], 0, r.mean() * 252, whole_vol, "Drift, % a year"),
        (axes[1], 1, whole_vol, whole_vol / 504**0.5, "Volatility, % a year")]:
    ax.axhspan(100 * (centre - 1.96 * wide), 100 * (centre + 1.96 * wide),
               color="C2", alpha=0.2)
    ax.plot(np.arange(1, len(blocks) + 1), 100 * yearly[:, column], "C1o-")
    ax.set_title(title)
    ax.set_xlabel("Year")
    out = (abs(yearly[:, column] - centre) > 1.96 * wide).sum()
    print(f"{title.split(',')[0]}: {out} of {len(blocks)} years outside the band")
plt.show()`,
};

const exercise: Cell = {
  id: "1.9/chance-of-loss",
  title: "Your turn: chance_of_loss",
  code: String.raw`import numpy as np
from scipy import stats


def chance_of_loss(prices, years, horizon):
    """Chance that the price is lower 'horizon' years after the last price.
    'prices' are evenly spaced over 'years'. Drift and volatility are
    measured from them, and the error of the drift is counted."""
    raise NotImplementedError


prices = np.array([80, 84, 82, 91, 95, 92, 99, 104, 101, 110, 108, 116])
print(f"{chance_of_loss(prices, years=2.75, horizon=3):.1%}")`,
  check: String.raw`import numpy as np
from scipy import stats
prices = np.array([80, 84, 82, 91, 95, 92, 99, 104, 101, 110, 108, 116], dtype=float)
def answer(p, T, H, known=False, ddof=1, simple=False):
    r = np.diff(p) / p[:-1] if simple else np.diff(np.log(p))
    m, s = r.sum() / T, r.std(ddof=ddof) * np.sqrt(len(r) / T)
    return stats.norm.cdf(-m * H / (s * np.sqrt(H + (0 if known else H * H / T))))
out = chance_of_loss(prices.copy(), 2.75, 3)
expect(out is not None, "chance_of_loss gives nothing back. Does it end with a return line?")
out = float(out)
near = lambda v: abs(out - v) < 1e-9
right = answer(prices, 2.75, 3)
expect(0 <= out <= 1, "A chance lies between 0 and 1. Return it as a decimal.")
expect(not near(1 - right), "This is the chance of a gain. Which sign belongs inside the normal distribution function?")
expect(not near(answer(prices, 2.75, 3, known=True)), "You treat the measured drift as the true one. The error of the drift adds the variance vol**2 * horizon**2 / years.")
expect(not near(answer(prices, 2.75, 3, simple=True)), "You used simple returns. The random walk is a walk of the log price, so take np.log first.")
expect(not near(answer(prices, 2.75, 3, ddof=0)), "Almost. Use ddof=1 in the standard deviation, because the average return was measured from the same data.")
expect(abs(out - right) < 1e-9, f"For these prices the chance should be {right:.4%}. Yours is {out:.4%}. Check how the volatility of one step becomes a yearly one.")
other = np.array([100.0, 90.0, 95.0, 85.0, 92.0])
expect(abs(float(chance_of_loss(other, 1.0, 0.5)) - answer(other, 1.0, 0.5)) < 1e-9, "Right for the first list, but wrong for a list of five prices. Does your code take the number of prices from the data?")`,
  solution: String.raw`import numpy as np
from scipy import stats


def chance_of_loss(prices, years, horizon):
    """Chance that the price is lower 'horizon' years after the last price.
    'prices' are evenly spaced over 'years'. Drift and volatility are
    measured from them, and the error of the drift is counted."""
    r = np.diff(np.log(prices))
    drift = r.sum() / years
    vol = r.std(ddof=1) * np.sqrt(len(r) / years)
    variance = vol**2 * (horizon + horizon**2 / years)
    return stats.norm.cdf(-drift * horizon / np.sqrt(variance))


prices = np.array([80, 84, 82, 91, 95, 92, 99, 104, 101, 110, 108, 116])
print(f"{chance_of_loss(prices, years=2.75, horizon=3):.1%}")`,
};

export const cells = { history, estimate, check, sensitivity, fit, exercise };
