import type { Cell } from "@/lib/python/types";

const rhythm: Cell = {
  id: "12.5/rhythm",
  title: "Hedge every day, every week, every month",
  prints: ["price of the call: 10.45", "252      0.41      0.42"],
  code: String.raw`import numpy as np

S0, K, r, sigma, DAYS = 100, 100, 0.05, 0.20, 252
day = 1 / DAYS

# Value of the call on a grid of prices, one day at a time from the end.
# Each value is the average of tomorrow's values under Q.
x = np.arange(-1.2, 1.2001, 0.004)              # log of the share price / 100
grid = 100 * np.exp(x)

def value_table(sigma=sigma):
    move = x[None, :] - x[:, None] - (r - sigma**2 / 2) * day
    chance = np.exp(-move**2 / (2 * sigma**2 * day))
    chance /= chance.sum(axis=1, keepdims=True)
    V = [np.maximum(grid - K, 0)]
    for _ in range(DAYS):
        V.append(np.exp(-r * day) * (chance @ V[-1]))
    return np.array(V[::-1])                    # row i: after i days

V = value_table()
delta = np.gradient(V, grid, axis=1)            # slope of each row
premium = np.interp(S0, grid, V[0])

def paths(n, mu=0.05, vol=sigma, seed=125):
    rng = np.random.default_rng(seed=seed)
    z = rng.standard_normal((DAYS, n))
    steps = (mu - vol**2 / 2) * day + vol * np.sqrt(day) * z
    return S0 * np.exp(np.vstack([np.zeros(n), np.cumsum(steps, axis=0)]))

grown = np.exp(r * day * np.arange(DAYS + 1))   # 1 in the bank, day by day

def hedge(S, every=1, band=0.0):
    """Sellers who look every so many days, and trade if they are off by
    more than band. Gives results without fees, and the money traded."""
    held = traded = trades = 0
    result = np.full(S.shape[1], premium)
    for i in range(0, DAYS, every):
        want = np.interp(S[i], grid, delta[i])
        want = np.where(np.abs(want - held) > band, want, held)
        trades += np.mean(want != held)
        traded += np.abs(want - held) * S[i] / grown[i]
        held, j = want, min(i + every, DAYS)
        result += held * (S[j] / grown[j] - S[i] / grown[i])
    result -= np.maximum(S[-1] - K, 0) / grown[-1]
    return result, traded, trades

print(f"price of the call: {premium:.2f}")
S = paths(5_000)
print("                  trades   error of     by the")
print("                  a year   the hedge      rule")
for name, every in (("every day", 1), ("every week", 5), ("every month", 21),
                    ("every quarter", 63)):
    n = DAYS / every
    print(f"{name:<18}{n:6.0f} {hedge(S, every)[0].std():9.2f} "
          f"{np.sqrt(np.pi / 4) * 0.2 * 37.52 / np.sqrt(n):9.2f}")`,
};

const check: Cell = {
  id: "12.5/check",
  title: "Is the error a cost?",
  prints: ["All passed: True"],
  code: String.raw`print("daily hedge, 5,000 sellers        mean      ± error")
passed = True
for mu in (0.05, 0.12, -0.10):
    result = hedge(paths(5_000, mu))[0]
    error = result.std() / np.sqrt(len(result))
    passed &= abs(result.mean()) < 4 * error + 0.01
    print(f"share grows by {mu:4.0%} a year     {result.mean():+8.3f}"
          f"  {error:8.3f}")

nothing = premium - np.exp(-r) * np.maximum(S[-1] - K, 0)
print(f"no hedge at all: standard deviation {nothing.std():.1f}")

# The error of a single day in the middle of the year, by the rule
rng = np.random.default_rng(seed=1)
z = rng.standard_normal(200_000)
i = 126
now = 100
after = now * np.exp((r - sigma**2 / 2) * day + sigma * np.sqrt(day) * z)
D = np.interp(now, grid, delta[i])
owed = np.interp(after, grid, V[i + 1])
V_now = np.interp(now, grid, V[i])
one = (V_now - D * now) * np.exp(r * day) + D * after - owed
G = np.interp(now, grid, np.gradient(delta[i], grid))
rule = G * now**2 * sigma**2 * day / 2 * (1 - z**2)
print(f"one day: spread {one.std():.4f}, by the rule {rule.std():.4f}, "
      f"correlation {np.corrcoef(one, rule)[0, 1]:.3f}")
passed &= abs(one.std() / rule.std() - 1) < 0.02
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "12.5/sensitivity",
  title: "Fees, a wrong volatility, and a better rule",
  prints: ["0.50%    every  6 days", "share at 25%, daily"],
  code: String.raw`import matplotlib.pyplot as plt

every = np.array([1, 2, 3, 4, 6, 9, 14, 28, 63])
runs = [hedge(S, k) for k in every]
error = np.array([result.std() for result, _, _ in runs])
traded = np.array([money.mean() for _, money, _ in runs])

print("fee      best rhythm        fees   error     sum")
for fee in (0.0005, 0.001, 0.005):
    total = fee * traded + error
    j = total.argmin()
    print(f"{fee:.2%}    every {every[j]:2d} days  {fee * traded[j]:8.2f}"
          f"{error[j]:8.2f}{total[j]:8.2f}")

print("\nfee 0.10%             trades   mean result   spread")
for name, days, band in (("every day", 1, 0), ("every 5 days", 5, 0),
                         ("off by 0.03", 1, 0.03), ("off by 0.06", 1, 0.06)):
    result, money, count = hedge(S, days, band)
    after = result - 0.001 * money
    print(f"{name:<20}{count:8.0f}{after.mean():14.2f}{after.std():9.2f}")

print("\nno fees, priced at 20%     mean result   spread")
for vol in (0.20, 0.25):
    P = paths(5_000, vol=vol)
    for name, days in (("daily", 1), ("weekly", 5)):
        result = hedge(P, days)[0]
        print(f"share at {vol:.0%}, {name:<8}{result.mean():15.2f}"
              f"{result.std():9.2f}")

fees = 0.001 * traded
trades = DAYS / every
fig, ax = plt.subplots()
ax.loglog(trades, error, "o-", color="C1", label="error of the hedge")
ax.loglog(trades, fees, "o-", color="C0", label="fees at 0.1%")
ax.loglog(trades, fees + error, "o-", color="C2", label="sum")
ax.set_xticks([4, 12, 52, 252], ["4", "12", "52", "252"])
ax.set_yticks([0.05, 0.2, 1, 4], ["0.05", "0.2", "1", "4"])
ax.minorticks_off()
ax.set_xlabel("Trades in a year")
ax.set_ylabel("Money, for one call")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "12.5/fit",
  title: "What fat tails do to the error",
  prints: ["SYNTHETIC"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    if len(prices) < 505:
        raise ValueError("This needs at least 505 daily prices.")
    print(f"Your file: {len(prices)} prices, one per trading day.")
else:
    # SYNTHETIC share: 20% volatility, days from a Student t with 8 degrees
    maker = np.random.default_rng(seed=21)
    t = maker.standard_t(8, 2016) * np.sqrt(6 / 8)
    logs = np.cumsum(0.2 * np.sqrt(day) * t)
    prices = 100 * np.exp(np.concatenate([[0], logs]))
    print("SYNTHETIC share: volatility 20%, true kurtosis 4.5")

moves = np.diff(np.log(prices))
moves = moves - moves.mean()
vol = moves.std() * np.sqrt(DAYS)
kurtosis = np.mean(moves**4) / np.mean(moves**2)**2
print(f"{len(moves)} days: volatility {vol:.1%}, kurtosis {kurtosis:.1f}")
print(f"the rule for normal days, times {np.sqrt((kurtosis - 1) / 2):.2f}")

# New years, made of the measured days in a new order. The seller knows vol.
V = value_table(vol)
delta = np.gradient(V, grid, axis=1)
premium = np.interp(S0, grid, V[0])
rng = np.random.default_rng(seed=5)
drawn = rng.choice(moves, (DAYS, 4_000)) + (r - vol**2 / 2) * day
years = S0 * np.exp(np.vstack([np.zeros(4_000), np.cumsum(drawn, axis=0)]))
result = hedge(years)[0]
normal = np.sqrt(np.pi / 4) * vol * 37.52 / np.sqrt(DAYS)
print(f"daily hedge: mean {result.mean():+.2f}, spread {result.std():.2f}")
print(f"  rule for normal days {normal:.2f}, "
      f"corrected {normal * np.sqrt((kurtosis - 1) / 2):.2f}")
print(f"  worst seller of a hundred: {np.quantile(result, 0.01):.2f}")
ratio = result.std() / normal
blocks = [np.std(b) for b in np.split(result, 20)]
print(f"  spread against the rule: {ratio:.2f} "
      f"± {1.96 * np.std(blocks) / np.sqrt(20) / normal:.2f}")`,
};

const fees: Cell = {
  id: "12.5/fees",
  title: "Your turn: what did the trading cost?",
  code: String.raw`import numpy as np

def trading_cost(prices, shares, fee):
    """All fees of one hedge.

    prices: the share price at each trading date
    shares: the shares held AFTER the trade at each date
    fee:    part of the traded amount, for example 0.001
    Before the first date you hold nothing. After the last date nothing
    is traded any more.
    """
    raise NotImplementedError


print(trading_cost([100, 104, 99, 108], [0.64, 0.71, 0.60, 0.78], 0.001))`,
  check: String.raw`import numpy as np
S = np.array([50.0, 55.0, 48.0, 47.0, 60.0]); h = np.array([0.5, 0.8, 0.3, 0.3, 1.0]); c = 0.002
out = trading_cost(list(S), list(h), c)
expect(out is not None, "trading_cost gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number, the sum of all fees.")
out = float(np.ravel(out)[0])
change = np.diff(np.concatenate([[0.0], h]))
true = c * np.sum(np.abs(change) * S)
expect(not close(out, c * np.sum(change * S), 1e-9), "A sale costs a fee too. Take the size of each trade, without its sign.")
expect(not close(out, c * np.sum(np.abs(change[1:]) * S[1:]), 1e-9), "The first purchase is missing. Before the first date you hold nothing.")
expect(not close(out, c * np.sum(h * S), 1e-9), "Pay for the shares you trade, not for all the shares you hold.")
expect(not close(out, c * np.sum(np.abs(change)), 1e-9), "The fee is a part of the money traded. Multiply by the price on that date.")
expect(not close(out, true / c, 1e-6), "You found the amount traded. The fee is a part of it.")
expect(close(out, true, 1e-9), f"In the test the fees are {true:.5f}. Yours are {out:.5f}.")
expect(close(float(np.ravel(trading_cost([100.0], [-0.4], 0.001))[0]), 0.04, 1e-9), "It must also work for one date, and for shares sold short.")`,
  solution: String.raw`import numpy as np

def trading_cost(prices, shares, fee):
    """All fees of one hedge."""
    prices, shares = np.asarray(prices), np.asarray(shares)
    traded = np.diff(shares, prepend=0)         # the first trade starts at 0
    return fee * np.sum(np.abs(traded) * prices)


print(trading_cost([100, 104, 99, 108], [0.64, 0.71, 0.60, 0.78], 0.001))`,
};

export const cells = { rhythm, check, sensitivity, fit, fees };
