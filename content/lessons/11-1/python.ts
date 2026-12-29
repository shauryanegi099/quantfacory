import type { Cell } from "@/lib/python/types";

const model: Cell = {
  id: "11.1/model",
  title: "The model as two functions",
  prints: ["Call 100, one year       10.4506", "Put 90, one week          0.00004", "after a year, average 105.11"],
  code: String.raw`import numpy as np

S, r, sigma = 100.0, 0.05, 0.20

def end_price(z, T, r=r, sigma=sigma, q=0.0):
    """The model's price after T years under Q, for a standard normal z."""
    return S * np.exp((r - q - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def value(payoff, T, **changes):
    """Average the payoff over the bell curve, then discount."""
    z = np.linspace(-8, 8, 4001)
    bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    average = np.trapezoid(payoff(end_price(z, T, **changes)) * bell, z)
    return np.exp(-changes.get("r", r) * T) * average

def call_100(price):
    return np.maximum(price - 100, 0)

def put_90(price):
    return np.maximum(90 - price, 0)

week = 1 / 52
print(f"Call 100, one year  {value(call_100, 1):12.4f}")
print(f"Put 90, one week    {value(put_90, week):13.5f}")

rng = np.random.default_rng(seed=111)
ends = end_price(rng.standard_normal(200_000), 1)
print(f"200,000 shares after a year, average {ends.mean():.2f}")`,
};

const check: Cell = {
  id: "11.1/check",
  title: "Does the code follow the model?",
  prints: ["call: error -0.00001", "put:  error +0.00003", "All passed: True"],
  code: String.raw`# 1. Reference prices, computed separately: call 10.4506, put 5.5735
put_100 = lambda price: np.maximum(100 - price, 0)
print(f"call: error {value(call_100, 1) - 10.4506:+.5f}")
print(f"put:  error {value(put_100, 1) - 5.5735:+.5f}")

# 2. The share itself must cost what it costs
own = value(lambda price: price, 1)
print(f"the share, priced as a claim: {own:.6f}")

# 3. Walk day by day and compare log returns with the theorem
days, shares = 252, 20_000
rng = np.random.default_rng(seed=21)
z = rng.standard_normal((shares, days))
daily = (r - sigma**2 / 2) / days + sigma / np.sqrt(days) * z
year = daily.sum(axis=1)                      # log returns add up
off_mean = (year.mean() - 0.03) / (0.20 / np.sqrt(shares))
off_sd = (year.std() - 0.20) / (0.20 / np.sqrt(2 * shares))
print(f"mean of a year: {off_mean:+.1f} standard errors off")
print(f"sd of a year:   {off_sd:+.1f} standard errors off")

passed = abs(own - 100) < 1e-6 and max(abs(off_mean), abs(off_sd)) < 3
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "11.1/sensitivity",
  title: "Break one assumption at a time",
  prints: ["volatility 25%          12.34    18.0%", "dividends 3%             8.65   -17.2%", "crashes                 10.41", "0.0245    632.5"],
  code: String.raw`import matplotlib.pyplot as plt

def with_crashes(payoff, T, n=4_000_000, seed=35):
    """One crash a year on average, near -8%. Same variance as the model."""
    rng = np.random.default_rng(seed=seed)
    rate, mean, sd = 1.0, -0.08, 0.06
    calm = np.sqrt(sigma**2 - rate * (mean**2 + sd**2))
    count = rng.poisson(rate * T, n)
    crash = mean * count + sd * np.sqrt(count) * rng.standard_normal(n)
    push = rate * (np.exp(mean + sd**2 / 2) - 1)     # keeps the average right
    z = rng.standard_normal(n)
    paid = payoff(end_price(z, T, sigma=calm) * np.exp(crash - push * T))
    return np.exp(-r * T) * paid.mean()

def calm_or_wild(payoff, T):
    """The volatility is 14.1% or 24.5%, each with chance 1/2."""
    return sum(value(payoff, T, sigma=np.sqrt(v)) for v in (0.02, 0.06)) / 2

broken = {
    "volatility 25%": lambda f, T: value(f, T, sigma=0.25),
    "interest 4%": lambda f, T: value(f, T, r=0.04),
    "dividends 3%": lambda f, T: value(f, T, q=0.03),
    "calm or wild year": calm_or_wild,
    "crashes": with_crashes,
}
call, put = value(call_100, 1), value(put_90, week)
print("assumption          one-year call   change    one-week put   times")
print(f"{'the model':<21}{call:8.2f}{'':>19}{put:10.5f}")
times = []
for name, price in broken.items():
    c, p = price(call_100, 1), price(put_90, week)
    times.append(p / put)
    print(f"{name:<21}{c:8.2f}  {c / call - 1:7.1%}  {p:17.4f}  {p / put:7.1f}")

fig, ax = plt.subplots(figsize=(8, 3))
ax.barh(list(broken), times, color="C1")
ax.axvline(1, color="C2")
ax.set_xscale("log")
ax.set_xlabel("One-week put at 90: price as a multiple of the model price")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "11.1/fit",
  title: "Three predictions, tested on ten years of days",
  prints: ["SYNTHETIC", "volatility", "days beyond 4 sd"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, taken as one per trading day.")
else:
    # SYNTHETIC share, not a real market: calm days and wild days in turn
    maker = np.random.default_rng(seed=12)
    wild, moves = False, []
    for _ in range(2520):
        if maker.random() < (1 / 35 if wild else 1 / 140):
            wild = not wild
        moves.append((0.36 if wild else 0.13) / np.sqrt(252)
                     * maker.standard_normal())
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: volatility 13% on calm days, 36% on wild ones")

x = np.diff(np.log(prices))
n = len(x)
vol = x.std(ddof=1) * np.sqrt(252)
print(f"volatility: {vol:.1%} ± {1.96 * vol / np.sqrt(2 * n):.1%}")

years = np.array([y.std(ddof=1) for y in np.array_split(x, n // 252)])
years = years * np.sqrt(252)
reach = 1.96 * vol / np.sqrt(2 * 252)
size = np.abs(x - x.mean())
link = np.corrcoef(size[1:], size[:-1])[0, 1]

print("prediction                      the model says     the data")
print(f"volatility of single years      {vol - reach:.1%} to {vol + reach:.1%}"
      f"     {years.min():.1%} to {years.max():.1%}")
print(f"days beyond 4 sd                {n * 6.33e-5:.1f}"
      f"                {np.sum(size > 4 * x.std(ddof=1))}")
print(f"size today with size tomorrow   0 ± {1.96 / np.sqrt(n):.2f}"
      f"           {link:.2f}")

rolling = pd.Series(x).rolling(63).std() * np.sqrt(252)
band = 1.96 * vol / np.sqrt(2 * 63)
fig, ax = plt.subplots()
ax.plot(np.arange(n) / 252, 100 * rolling, color="C1", label="last 3 months")
ax.axhspan(100 * (vol - band), 100 * (vol + band), color="C2", alpha=0.25,
           label="where the model expects it")
ax.set_xlabel("Years")
ax.set_ylabel("Volatility, % a year")
ax.legend()
plt.show()`,
};

const beyond: Cell = {
  id: "11.1/beyond",
  title: "Your turn: days_beyond",
  code: String.raw`import numpy as np
from scipy.stats import norm

def days_beyond(prices, size):
    """Count large days and compare with the model.

    A day is large if its log return is more than size standard
    deviations away from the average, up or down.
    Give back two numbers: how many large days there were, and how
    many the model expects among this many days.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=3)
moves = 0.0126 * rng.standard_normal(1000)
moves[[200, 600]] = [-0.09, -0.07]              # two crashes, put in by hand
prices = 100 * np.exp(np.cumsum(moves))
print(days_beyond(prices, 3))`,
  check: String.raw`import numpy as np
from scipy.stats import norm
got = np.random.default_rng(seed=50)
x = 0.01 * got.standard_normal(1500) + 0.004
x[[100, 700, 900]] = [-0.08, 0.09, -0.07]
prices = 50 * np.exp(np.concatenate([[0.0], np.cumsum(x)]))
out = days_beyond(prices, 3)
expect(out is not None, "days_beyond gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, f"Give back two numbers: seen and expected. Yours has {np.size(out)}.")
seen, expected = float(out[0]), float(out[1])
d = x - x.mean()
true = int(np.sum(np.abs(d) > 3 * d.std()))
model = 1500 * 2 * norm.cdf(-3)
expect(not (close(seen, model, 0.01) and close(expected, true, 1e-9)), "Right numbers in the wrong order. First what was seen, then what the model expects.")
simple = np.diff(prices)
expect(seen != np.sum(np.abs(simple - simple.mean()) > 3 * simple.std()) or seen == true, "Use log returns, np.diff(np.log(prices)), and not differences of prices.")
expect(seen != np.sum(d > 3 * d.std()), "You count only the large rises. A large fall is a large day too: use np.abs.")
expect(seen != np.sum(d < -3 * d.std()), "You count only the large falls. A large rise is a large day too: use np.abs.")
expect(seen != np.sum(np.abs(x) > 3 * x.std()) or seen == true, "Measure each move from the average move, not from zero.")
expect(close(seen, true, 1e-9), f"Here {true} days are large. Yours counts {seen:g}.")
expect(not close(expected, model / 2, 0.02), "The bell has two tails. norm.cdf(-size) is only the left one.")
expect(not close(expected, 2 * norm.cdf(-3), 1e-4), "That is the chance for one day. Multiply it by the number of days.")
expect(close(expected, model, 0.02), f"Among 1,500 days the model expects {model:.2f}. Yours says {expected:.2f}.")`,
  solution: String.raw`import numpy as np
from scipy.stats import norm

def days_beyond(prices, size):
    """Count large days and compare with the model."""
    x = np.diff(np.log(prices))
    distance = np.abs(x - x.mean()) / x.std(ddof=1)
    seen = int(np.sum(distance > size))
    expected = len(x) * 2 * norm.cdf(-size)       # two tails
    return seen, expected


rng = np.random.default_rng(seed=3)
moves = 0.0126 * rng.standard_normal(1000)
moves[[200, 600]] = [-0.09, -0.07]              # two crashes, put in by hand
prices = 100 * np.exp(np.cumsum(moves))
print(days_beyond(prices, 3))`,
};

export const cells = { model, check, sensitivity, fit, beyond };
