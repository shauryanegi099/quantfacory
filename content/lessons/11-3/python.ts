import type { Cell } from "@/lib/python/types";

const routes: Cell = {
  id: "11.3/routes",
  title: "One price, two ways to average",
  prints: ["average weight: 1.00", "real years, each counts 1       107.22        15.49", "real years, with weights        100.02        10.42"],
  code: String.raw`import numpy as np

S0, K, r, sigma, T = 100, 100, 0.05, 0.20, 1.0
mu = 0.12                                    # real growth, under P
theta = (mu - r) / sigma                     # extra growth per unit of risk

def call(S):
    return np.maximum(S - K, 0)

rng = np.random.default_rng(seed=113)
B = np.sqrt(T) * rng.standard_normal(200_000)          # B at time T, under P

real = S0 * np.exp((mu - sigma**2 / 2) * T + sigma * B)
weight = np.exp(-theta * B - theta**2 * T / 2)         # dQ/dP for each year
moved = S0 * np.exp((r - sigma**2 / 2) * T + sigma * B)

today = np.exp(-r * T)
print(f"theta = {theta:.2f}, average weight: {weight.mean():.2f}")
print("in today's money              the share     the call")
for name, S, w in [("real years, each counts 1", real, 1),
                   ("real years, with weights", real, weight),
                   ("growth set to r", moved, 1)]:
    print(f"{name:<27}{today * np.mean(w * S):11.2f}"
          f"{today * np.mean(w * call(S)):13.2f}")`,
};

const check: Cell = {
  id: "11.3/check",
  title: "Three known prices, and a fair game",
  prints: ["All passed: True"],
  code: String.raw`def with_error(values):
    return values.mean(), values.std() / np.sqrt(len(values))

# 1. Reference prices, computed separately
known = {"call": (call, 10.4506),
         "put": (lambda S: np.maximum(K - S, 0), 5.5735),
         "pays 1 above 100": (lambda S: (S > K) * 1.0, 0.5323)}
offs = []
print("standard errors away from the reference:  weights   growth r")
for name, (payoff, price) in known.items():
    line = []
    for values in (weight * payoff(real), payoff(moved)):
        mean, error = with_error(today * values)
        line.append((mean - price) / error)
    offs += line
    print(f"{name:<42}{line[0]:+7.1f}{line[1]:+11.1f}")

# 2. With weights, the discounted share is a fair game at every date
rng = np.random.default_rng(seed=21)
steps = rng.standard_normal((100_000, 4)) * np.sqrt(T / 4)
path = np.cumsum(steps, axis=1)                        # B after each quarter
for quarter in range(4):
    t, b = (quarter + 1) / 4, path[:, quarter]
    share = S0 * np.exp((mu - sigma**2 / 2) * t + sigma * b)
    w = np.exp(-theta * b - theta**2 * t / 2)
    mean, error = with_error(np.exp(-r * t) * w * share)
    offs.append((mean - 100) / error)
    print(f"month {3 * quarter + 3:>2}: weighted average "
          f"{mean:.2f} ± {error:.2f}, should be 100")

print("All passed:", bool(np.max(np.abs(offs)) < 3.5))`,
};

const sensitivity: Cell = {
  id: "11.3/sensitivity",
  title: "Change the real world and watch the price",
  prints: ["0.35     15.49       10.42      5.56 ± 0.03", "3.00     87.03       10.44      3.38 ± 0.63"],
  code: String.raw`import matplotlib.pyplot as plt

put = known["put"][0]
print("               call        call        put")
print("growth  theta  counts 1    weighted    weighted       years worth")
rows = []
for growth in [-0.05, 0.05, 0.12, 0.25, 0.40, 0.65]:
    th = (growth - r) / sigma
    S = S0 * np.exp((growth - sigma**2 / 2) * T + sigma * B)
    w = np.exp(-th * B - th**2 * T / 2)
    call_value, _ = with_error(today * w * call(S))
    put_value, error = with_error(today * w * put(S))
    worth = w.sum()**2 / np.sum(w**2) / len(w)
    rows.append((th, today * call(S).mean(), call_value, worth))
    print(f"{growth:6.0%}{th:7.2f}{rows[-1][1]:10.2f}{call_value:12.2f}"
          f"{put_value:10.2f} ± {error:.2f}{worth:14.1%}")
th, plain, weighted, worth = np.array(rows).T

for name, rate, vol in [("volatility 25%", r, 0.25),
                        ("bank rate 7%", 0.07, sigma)]:
    S = S0 * np.exp((rate - vol**2 / 2) * T + vol * B)
    print(f"{name:<16} price {np.exp(-rate * T) * call(S).mean():.2f}")

fig, (a, b) = plt.subplots(1, 2, figsize=(9, 3.5))
a.plot(100 * (r + sigma * th), plain, "o-", color="C1", label="each counts 1")
a.plot(100 * (r + sigma * th), weighted, "o-", color="C0", label="with weights")
a.axhline(10.4506, color="C2", ls="--", label="price")
a.set_xlabel("Real growth, % a year")
a.set_ylabel("Average payoff of the call, discounted")
a.legend()
line = np.linspace(-0.5, 3.2, 100)
b.plot(line, 100 * np.exp(-line**2 * T), color="C2", label="theory")
b.plot(th, 100 * worth, "o", color="C1", label="simulated")
b.set_xlabel("theta")
b.set_ylabel("What the weighted years are worth, %")
b.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "11.3/fit",
  title: "What must be estimated, and what need not be",
  prints: ["SYNTHETIC", "13% ± 23%     16.4% ± 1.0%      15.53         9.09", "25% ± 34%     24.7% ± 1.5%      29.55        12.21"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, one per trading day.")
else:
    # SYNTHETIC share, not a real market: growth 12% throughout,
    # volatility 16% for six years and 24% for the last four
    maker = np.random.default_rng(seed=9)
    vols = np.repeat([0.16, 0.24], [6 * 252, 4 * 252])
    moves = ((0.12 - vols**2 / 2) / 252
             + vols / np.sqrt(252) * maker.standard_normal(2520))
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: growth 12%, volatility 16%, later 24%")

z = np.linspace(-8, 8, 4001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def average(growth, vol):
    """Discounted average payoff of the call if the share grows like this."""
    S = S0 * np.exp((growth - vol**2 / 2) * T + vol * np.sqrt(T) * z)
    return today * np.trapezoid(call(S) * bell, z)

x = np.diff(np.log(prices))
print("part   growth          volatility     counts 1   price under Q")
naive, fair = [], []
for k, part in enumerate(np.array_split(x, 5)):
    years = len(part) / 252
    vol = part.std(ddof=1) * np.sqrt(252)
    growth = part.sum() / years + vol**2 / 2
    naive.append(average(growth, vol))
    fair.append(average(r, vol))
    print(f"{k + 1:>4}   {growth:5.0%} ± {1.96 * vol / np.sqrt(years):.0%}"
          f"     {vol:5.1%} ± {1.96 * vol / np.sqrt(2 * len(part)):.1%}"
          f"  {naive[-1]:9.2f}  {fair[-1]:11.2f}")

fig, ax = plt.subplots()
spots = np.arange(1, 6)
ax.bar(spots - 0.2, naive, 0.4, color="C1", label="real growth, each counts 1")
ax.bar(spots + 0.2, fair, 0.4, color="C0", label="growth r, as a price needs")
ax.set_xlabel("Part of the history used")
ax.set_ylabel("Value of the call")
ax.legend()
plt.show()`,
};

const futures: Cell = {
  id: "11.3/futures",
  title: "Your turn: price_from_futures",
  code: String.raw`import numpy as np

def price_from_futures(S_T, payoff, S0, mu, r, sigma, T):
    """Price a claim from final prices of the REAL world.

    S_T:    many share prices at time T, drawn with growth mu
    payoff: a function that gives what the claim pays at each price
    Each future needs a weight. First find out how far its Brownian
    motion has gone, then use the weight of this lesson. Do not draw
    any new random numbers.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=8)
z = rng.standard_normal(100_000)
futures = 100 * np.exp((0.12 - 0.02) * 1.0 + 0.20 * z)
put = lambda S: np.maximum(100 - S, 0)
print(price_from_futures(futures, put, 100, 0.12, 0.05, 0.20, 1.0))`,
  check: String.raw`import numpy as np
rs = np.random.default_rng(seed=77)
S0, mu, r, sigma, T = 80.0, 0.10, 0.03, 0.25, 0.5
B = np.sqrt(T) * rs.standard_normal(5000)
S_T = S0 * np.exp((mu - sigma**2 / 2) * T + sigma * B)
pay = lambda S: np.maximum(S - 82.0, 0) + 1.0
th = (mu - r) / sigma
D = np.exp(-r * T)
w = np.exp(-th * B - th**2 * T / 2)
true = D * np.mean(w * pay(S_T))
out = price_from_futures(S_T, pay, S0, mu, r, sigma, T)
expect(out is not None, "price_from_futures gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number, the average. You gave one for each future.")
out = float(np.ravel(out)[0])
expect(np.isfinite(out), "The result is not a number. Is there a logarithm of something negative?")
expect(not close(out, D * np.mean(pay(S_T)), 1e-6), "Here every real year counts 1. That is an average under P and not a price.")
expect(not close(out, np.mean(w * pay(S_T)), 1e-6), "The weights are right. The payoff comes at time T, so discount it with np.exp(-r * T).")
expect(not close(out, D * np.mean(np.exp(th * B - th**2 * T / 2) * pay(S_T)), 1e-6), "The sign of the weight is the wrong way round. Good years must count less when mu is above r.")
expect(not close(out, D * np.mean(np.exp(-th * B) * pay(S_T)), 1e-6), "The weights do not average 1. The part with theta squared is missing.")
expect(not close(out, D * np.mean(np.exp(-th * B - th**2 / 2) * pay(S_T)), 1e-6), "theta squared over 2 has to be multiplied by T.")
expect(not close(out, D * np.mean(np.exp(-th * B / np.sqrt(T) - th**2 * T / 2) * pay(S_T)), 1e-6), "The weight needs B at time T, which has the variance T. You used the standard normal draw.")
b2 = (np.log(S_T / S0) - mu * T) / sigma
expect(not close(out, D * np.mean(np.exp(-th * b2 - th**2 * T / 2) * pay(S_T)), 1e-6), "The log return has the mean (mu - sigma**2 / 2) * T. The half of sigma squared is missing.")
expect(not close(out, D * np.mean(pay(S_T * np.exp((r - mu) * T))), 1e-6), "You moved the futures to the growth rate r. That also leads to the price, but here the futures must stay where they are and get weights.")
expect(not close(out, D * np.sum(w * pay(S_T)) / w.sum(), 1e-6), "You divided by the sum of the weights. That is a usable estimate, but here take the plain average of weight times payoff. The weights average 1 by themselves.")
expect(close(out, true, 1e-6), f"For the test futures the answer is {true:.4f}. Yours is {out:.4f}.")`,
  solution: String.raw`import numpy as np

def price_from_futures(S_T, payoff, S0, mu, r, sigma, T):
    """Price a claim from final prices of the REAL world."""
    theta = (mu - r) / sigma
    B = (np.log(S_T / S0) - (mu - sigma**2 / 2) * T) / sigma
    weight = np.exp(-theta * B - theta**2 * T / 2)
    return np.exp(-r * T) * np.mean(weight * payoff(S_T))


rng = np.random.default_rng(seed=8)
z = rng.standard_normal(100_000)
futures = 100 * np.exp((0.12 - 0.02) * 1.0 + 0.20 * z)
put = lambda S: np.maximum(100 - S, 0)
print(price_from_futures(futures, put, 100, 0.12, 0.05, 0.20, 1.0))`,
};

export const cells = { routes, check, sensitivity, fit, futures };
