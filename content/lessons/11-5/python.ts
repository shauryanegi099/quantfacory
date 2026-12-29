import type { Cell } from "@/lib/python/types";

const count: Cell = {
  id: "11.5/count",
  title: "Count the futures in two ways",
  prints: ["by number              0.5601", "by share price         0.6372", "where it pays: 119.60", "price                   10.44"],
  code: String.raw`import numpy as np

S0, K, r, sigma, T = 100, 100, 0.05, 0.20, 1.0
rng = np.random.default_rng(seed=115)
half = rng.standard_normal(200_000)
Z = np.concatenate([half, -half])            # mirrored, for a calmer average
S_T = S0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * Z)
today = np.exp(-r * T)

pays = S_T > K
by_number = np.mean(pays)
by_price = np.sum(S_T * pays) / np.sum(S_T)
print(f"by number            {by_number:8.4f}")
print(f"by share price       {by_price:8.4f}")
print(f"average share price where it pays: {S_T[pays].mean():.2f}")

received = S0 * by_price
paid = K * today * by_number
print(f"\nreceived today       {received:8.2f}")
print(f"paid today           {paid:8.2f}")
print(f"price                {received - paid:8.2f}")
print(f"average payoff       {today * np.mean(np.maximum(S_T - K, 0)):8.2f}")`,
};

const check: Cell = {
  id: "11.5/check",
  title: "The same two numbers, found as slopes",
  prints: ["All passed: True"],
  code: String.raw`def call(S, strike):
    """Average payoff, discounted, always with the same random numbers."""
    return today * np.mean(np.maximum(S_T * S / S0 - strike, 0))

h = 0.5
in_share = (call(S0 + h, K) - call(S0 - h, K)) / (2 * h)
in_strike = (call(S0, K + h) - call(S0, K - h)) / (2 * h)

# Reference values, computed separately
tests = [("by number", by_number, 0.5596),
         ("slope in the strike, undiscounted", -in_strike / today, 0.5596),
         ("by share price", by_price, 0.6368),
         ("slope in the share price: delta", in_share, 0.6368),
         ("average discounted share price / S0", today * np.mean(S_T / S0), 1.0)]
ok = []
for name, value, known in tests:
    ok.append(abs(value - known) < 0.003)
    print(f"{name:<36}{value:8.4f}{known:9.4f}")

# Doubling the share price and the strike doubles the price
print(f"call at twice the size: {call(2 * S0, 2 * K) / call(S0, K):.4f} times")
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "11.5/sensitivity",
  title: "When the two numbers part ways",
  prints: ["40%    10.0       0.406            0.848              0.500"],
  code: String.raw`import matplotlib.pyplot as plt

def two_ways(vol, years, growth=r):
    S = S0 * np.exp((growth - vol**2 / 2) * years + vol * np.sqrt(years) * Z)
    return np.mean(S > K), np.sum(S * (S > K)) / np.sum(S)

print("vol   years   by number   by share price   real, growth 8%")
for vol, years in [(0.2, 0.1), (0.2, 1), (0.2, 10),
                   (0.4, 0.1), (0.4, 1), (0.4, 10)]:
    a, b = two_ways(vol, years)
    print(f"{vol:.0%}{years:8.1f}{a:12.3f}{b:17.3f}"
          f"{two_ways(vol, years, 0.08)[0]:19.3f}")

line = np.linspace(0.05, 20, 60)
fig, axes = plt.subplots(1, 2, figsize=(9, 3.5), sharey=True)
for ax, vol in zip(axes, (0.2, 0.4)):
    pairs = np.array([two_ways(vol, years) for years in line])
    ax.plot(line, pairs[:, 1], color="C0", label="by share price")
    ax.plot(line, pairs[:, 0], color="C2", label="by number")
    ax.set_ylim(0, 1)
    ax.set_xlabel("Years to expiry")
    ax.set_title(f"volatility {vol:.0%}")
    ax.legend(loc="lower left")
axes[0].set_ylabel("Part of the futures above the strike")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "11.5/fit",
  title: "Which of the three numbers is the real frequency?",
  prints: ["SYNTHETIC", "60.0% ± 10.7%", "counted by number, Q     53.0%", "counted by share price   56.9%"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, one per trading day.")
else:
    # SYNTHETIC share, not a real market: growth 12%, volatility 20%
    maker = np.random.default_rng(seed=12)
    moves = 0.10 / 252 + 0.20 / np.sqrt(252) * maker.standard_normal(5040)
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: 20 years, growth 12%, volatility 20%")

DAYS = 63                                    # calls that run for a quarter
x = np.diff(np.log(prices))
vol = x.std(ddof=1) * np.sqrt(252)
quarter = np.diff(np.log(prices[::DAYS]))
n, real = len(quarter), np.mean(quarter > 0)
error = np.sqrt(real * (1 - real) / n)

spread = vol * np.sqrt(DAYS / 252)
S = np.exp((r - vol**2 / 2) * DAYS / 252 + spread * Z)     # under Q
number, share = np.mean(S > 1), np.sum(S * (S > 1)) / np.sum(S)
print(f"{n} windows of {DAYS} days, volatility {vol:.1%}")
print(f"ended above the start    {real:.1%} ± {1.96 * error:.1%}")
print(f"counted by number, Q     {number:.1%}")
print(f"counted by share price   {share:.1%}")
gap = share - number
print(f"windows needed to tell the last two apart: {0.25 * (1.96 / gap)**2:,.0f}")

fig, ax = plt.subplots()
ax.bar([0], [100 * real], 0.5, yerr=[196 * error], color="C1", capsize=6)
ax.bar([1], [100 * number], 0.5, color="C2")
ax.bar([2], [100 * share], 0.5, color="C0")
ax.set_xticks([0, 1, 2], ["ended higher,\nmeasured", "by number,\nunder Q",
                          "by share price:\ndelta"])
ax.set_ylabel("%")
plt.show()`,
};

const read: Cell = {
  id: "11.5/read",
  title: "Your turn: read_call",
  code: String.raw`import numpy as np

def read_call(S_T, K, r, T):
    """Read a call from final share prices drawn under Q.

    Give back three numbers:
      chance:   the part of the futures that end above K
      hedge:    the same, with each future counted by its share price
      average:  the average share price in the futures that end above K
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=5)
Z = rng.standard_normal(200_000)
S_T = 100 * np.exp(0.03 + 0.20 * Z)
chance, hedge, average = read_call(S_T, 110, 0.05, 1.0)
print(chance, hedge, average)
print("price:", np.exp(-0.05) * chance * (average - 110))`,
  check: String.raw`import numpy as np
S = np.array([40.0, 60.0, 80.0, 100.0, 120.0, 150.0, 210.0, 240.0])
K = 100.0
out = read_call(S, K, 0.04, 2.0)
expect(out is not None, "read_call gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, "Give back three numbers: chance, hedge and average.")
chance, hedge, average = [float(np.ravel(v)[0]) for v in out]
expect(not close(chance, 5 / 8, 1e-9), "One of the futures ends exactly at K. It is not above K.")
expect(close(chance, 0.5, 1e-9), f"In the test, 4 of 8 futures end above K, so chance is 0.5. Yours is {chance:.4f}.")
expect(not close(average, 720 / 8, 1e-9), "The average must run over the futures above K only. You divided by all of them.")
expect(not close(average, 180 - K, 1e-9), "This is the average payoff where the call pays. Asked is the average share price there.")
expect(close(average, 180.0, 1e-9), f"The four prices above K average 180. Yours is {average:.4f}.")
expect(not close(hedge, chance, 1e-9), "hedge counts each future by its share price. You counted by number again.")
expect(not close(hedge, 320 / 1000, 1e-9), "You counted by the payoff. Count by the whole share price.")
expect(not close(hedge, 90.0, 1e-9), "Divide by the average share price of all futures. The result must lie between 0 and 1.")
expect(close(hedge, 0.72, 1e-9), f"The futures above K hold 720 of the total of 1,000, so hedge is 0.72. Yours is {hedge:.4f}.")
nothing = read_call(np.array([50.0, 60.0]), K, 0.04, 2.0)
expect(float(np.ravel(nothing[0])[0]) == 0 and float(np.ravel(nothing[1])[0]) == 0, "If no future ends above K, chance and hedge must be 0.")`,
  solution: String.raw`import numpy as np

def read_call(S_T, K, r, T):
    """Read a call from final share prices drawn under Q."""
    pays = S_T > K
    chance = np.mean(pays)
    hedge = np.sum(S_T * pays) / np.sum(S_T)
    average = S_T[pays].mean() if pays.any() else np.nan
    return chance, hedge, average


rng = np.random.default_rng(seed=5)
Z = rng.standard_normal(200_000)
S_T = 100 * np.exp(0.03 + 0.20 * Z)
chance, hedge, average = read_call(S_T, 110, 0.05, 1.0)
print(chance, hedge, average)
print("price:", np.exp(-0.05) * chance * (average - 110))`,
};

export const cells = { count, check, sensitivity, fit, read };
