import type { Cell } from "@/lib/python/types";

const backtest: Cell = {
  id: "19.2/backtest",
  title: "Six lines that hold, trade and pay",
  prints: ["Before costs", "Net of all costs"],
  code: String.raw`import numpy as np
import pandas as pd

def backtest(signal, r, cost):
    """Daily gains, net of costs. signal and r: one row for each day."""
    held = signal.shift(1).fillna(0)          # decided one row earlier
    traded = held.diff().fillna(held).abs()   # the first trade counts too
    return held * r - cost * traded

# Five days by hand. Units of 1, returns in %, 0.05% for each unit traded
signal = pd.Series([1.0, 1.0, -1.0, 0.0, 1.0])
r = pd.Series([0.40, 0.30, -0.20, -0.50, 0.60])
held = signal.shift(1).fillna(0)
table = pd.DataFrame({
    "signal": signal, "held": held, "return": r, "gain": held * r,
    "traded": held.diff().fillna(held).abs(), "net": backtest(signal, r, 0.05)})
print(table.round(2).to_string())
print(f"\nBefore costs {(held * r).sum():.2f}%, units traded "
      f"{table['traded'].sum():.0f}")
print(f"Net of all costs {table['net'].sum():.2f}%")`,
};

const check: Cell = {
  id: "19.2/check",
  title: "Feed it noise. It must lose the costs, and nothing else",
  prints: ["follow the last month", "wrong date", "overlapping months"],
  code: String.raw`rng = np.random.default_rng(seed=192)
cost, days, worlds = 0.05, 1_000, 1_000
b = pd.DataFrame(rng.standard_normal((days, worlds)))
a = 0.6 * b + 0.8 * rng.standard_normal((days, worlds))    # no forecast in it

rules = {
    "follow yesterday":      np.sign(a),
    "follow the last month": np.sign(a.rolling(20).sum()).fillna(0),
    "calm days only":        (a.abs() < 0.5) * 1.0,
    "wrong date":            np.sign(b.shift(-1)).fillna(0),
}
print("NOISE. Average over 1,000 worlds, in % a year")
print(f"{'rule':23}{'costs':>7}{'net gain':>10}{'z against -costs':>18}")
for name, signal in rules.items():
    held = signal.shift(1).fillna(0)
    paid = 252 * cost * held.diff().fillna(held).abs().mean()
    net = 252 * backtest(signal, a, cost).mean()       # one number per world
    gap = net + paid                                   # 0 if nothing leaks
    z = gap.mean() / (gap.std() / np.sqrt(worlds))
    print(f"{name:23}{paid.mean():7.1f}{net.mean():10.1f}{z:18.1f}")

# And the overlapping returns: how often does a 5% test cry wolf?
h = 20
daily = rng.standard_normal((2_000, worlds))
total = np.vstack([np.zeros(worlds), daily.cumsum(axis=0)])
months = total[h:] - total[:-h]                        # one starts every day
naive = months.mean(axis=0) / (months.std(axis=0) / np.sqrt(len(months)))
apart = months[::h]                                    # one after the other
fair = apart.mean(axis=0) / (apart.std(axis=0, ddof=1) / np.sqrt(len(apart)))
print(f"\nNo drift, a 5% test on overlapping months: "
      f"{np.mean(np.abs(naive) > 1.96):.0%} false alarms")
print(f"on months one after the other:            "
      f"{np.mean(np.abs(fair) > 1.96):.0%}")`,
};

const sensitivity: Cell = {
  id: "19.2/sensitivity",
  title: "A few wrong dates, a little too cheap",
  prints: ["wrong dates", "costs of"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=193)

def ratio(gain):
    return gain.mean() / gain.std() * np.sqrt(252)

# 1. Noise again, but only some days of B carry the date of the day before
shares = [0.0, 0.02, 0.05, 0.10, 0.20]
leaky = []
for q in shares:
    wrong = pd.DataFrame(rng.random((days, worlds)) < q)
    file_b = b.where(~wrong, b.shift(-1)).fillna(0)
    leaky.append(ratio(backtest(np.sign(file_b), a, cost=0)).mean())
    print(f"{q:4.0%} wrong dates: yearly ratio {leaky[-1]:5.2f}")

# 2. A rule with a true edge, 500 worlds of 4 years, and three cost levels
edge = 0.05
s = pd.DataFrame(rng.standard_normal((days, 500)))
r_true = edge * s.shift(1).fillna(0) + rng.standard_normal((days, 500))
levels = np.linspace(0, 0.08, 9)
true_edge = [ratio(backtest(s, r_true, c)).mean() for c in levels]
for c, v in zip(levels[::2], true_edge[::2]):
    print(f"costs of {c:.2f}% a unit: yearly ratio {v:5.2f}")

fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3.4))
left.plot([100 * q for q in shares], leaky, "o-", color="C1")
left.set_xlabel("Days with a wrong date, %")
left.set_ylabel("Yearly ratio of pure noise")
right.plot(levels, true_edge, "o-", color="C0")
right.axhline(0, color="C4", linewidth=1)
right.set_xlabel("Cost for each unit traded, %")
right.set_ylabel("Yearly ratio of a true edge")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "19.2/fit",
  title: "Choose on the past, count only what comes after",
  prints: ["Chosen window in market 0", "Best window in hindsight", "Walk-forward", "Market 0 alone"],
  code: String.raw`def made_up_market(shares, days, seed):
    """SYNTHETIC. Each share has a slow hidden mood that moves its next
    return a little. We see the mood only through a lot of noise."""
    rng = np.random.default_rng(seed=seed)
    mood = np.zeros((days, shares))
    news = np.sqrt(1 - 0.95**2) * rng.normal(size=(days, shares))
    for t in range(1, days):
        mood[t] = 0.95 * mood[t-1] + news[t]
    seen = mood + 2 * rng.normal(size=(days, shares))
    r = rng.normal(size=(days, shares))
    r[1:] += 0.02 * mood[:-1]                 # the mood of the day before
    return pd.DataFrame(seen), pd.DataFrame(r)

markets, group = 40, 20                            # 40 markets of 20 shares
seen, r_m = made_up_market(markets * group, 8 * 252, seed=21)
windows = [2, 5, 10, 20, 40, 80, 160, 250]
gains = []                                         # window, day, market
for w in windows:
    x = seen.rolling(w).mean()
    signal = (x / x.shift(1).rolling(250).std()).clip(-3, 3).fillna(0)
    each = backtest(signal, r_m, cost=0.02).to_numpy()
    gains.append(each.reshape(-1, markets, group).mean(axis=2))
gains = np.array(gains)

def yearly(x, axis):
    return x.mean(axis=axis) / x.std(axis=axis) * np.sqrt(252)

past, traded = [], []
for y in range(3, 8):                              # years 4 to 8 are traded
    before = yearly(gains[:, 252:252 * y], axis=1)
    best = before.argmax(axis=0)                   # one choice per market
    past.append(before.max(axis=0))
    traded.append(gains[best, 252 * y:252 * (y + 1), np.arange(markets)])
    if y in (3, 5, 7):
        print(f"Chosen window in market 0 for year {y + 1}: "
              f"{windows[best[0]]:3} days")
traded = np.concatenate(traded, axis=1)            # market, day
late = yearly(gains[:, 252 * 3:], axis=1).max(axis=0)
rows = {"The chosen window, on its past": np.mean(past, axis=0),
        "Best window in hindsight": late,
        "Walk-forward": yearly(traded, axis=1)}
print("\nYearly ratio after costs, average of 40 SYNTHETIC markets")
for name, v in rows.items():
    print(f"{name:32}{v.mean():5.2f}")

def block_error(x, block=20, draws=2_000, seed=1):
    """Standard error of the yearly ratio, days drawn in blocks (3.7)."""
    rng = np.random.default_rng(seed=seed)
    start = rng.integers(0, len(x) - block + 1, (draws, len(x) // block))
    new = x[(start[..., None] + np.arange(block)).reshape(draws, -1)]
    return yearly(new, axis=1).std()

print(f"\nMarket 0 alone, five years: {rows['Walk-forward'][0]:.2f} "
      f"± {1.96 * block_error(traded[0]):.2f}")

fig, ax = plt.subplots()
for k, (name, v) in enumerate(rows.items()):
    ax.plot(np.linspace(k - 0.2, k + 0.2, markets), v, "o", color="C1",
            markersize=4)
    ax.plot([k - 0.3, k + 0.3], [v.mean()] * 2, color="C0", linewidth=3)
ax.axhline(0, color="C4", linewidth=1)
names = ["chosen window,\non its past", "best window\nin hindsight",
         "walk-forward"]
ax.set_xticks(range(3), names)
ax.set_ylabel("Yearly ratio, one dot per market")
plt.show()`,
};

const net: Cell = {
  id: "19.2/net-gains",
  title: "Your turn: net_gains",
  code: String.raw`import numpy as np

def net_gains(signal, r, cost):
    """Daily gains after costs, for a signal known at the end of each day.

    Row t of r is the return of day t. The signal of row t-1 is held on day t.
    On day 0 nothing is held. Before that, too.
    Every unit bought or sold to reach the holding of day t costs 'cost',
    and it is paid on day t. Give back one number for each day.
    """
    raise NotImplementedError


signal = np.array([1.0, 1.0, -1.0, 0.0, 1.0])
r = np.array([0.40, 0.30, -0.20, -0.50, 0.60])
print(net_gains(signal, r, 0.05).round(3))`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(4)
_s, _r, _c = _g.standard_normal(40), _g.standard_normal(40), 0.07
_out = net_gains(_s.copy(), _r.copy(), _c)
expect(_out is not None, "net_gains gives nothing back. Does it end with a return line?")
_out = np.asarray(_out, dtype=float)
expect(_out.shape == _r.shape, f"Give back one number for each day, {len(_r)} here. Yours has shape {_out.shape}.")
_h = np.concatenate([[0.0], _s[:-1]])
_t = np.abs(np.diff(_h, prepend=0.0))
def _is(v): return np.allclose(_out[2:], v[2:], atol=1e-9)
_early = np.abs(np.diff(_s, prepend=0.0))
expect(not _is(_s * _r - _c * _early) and not _is(_s * _r - _c * _t), "You hold the signal of the same day. It is known only when that day is over. Use the signal of the row before.")
expect(not _is(_h * _r), "The costs are missing.")
expect(not _is(_h * _r - _c * np.abs(_h)), "You pay for what you hold. Pay for what you trade: the change of the holding.")
expect(not _is(_h * _r - _c * np.diff(_h, prepend=0.0)), "Selling costs money too. Take the absolute value of the change.")
expect(not _is(_h * _r + _c * _t), "Costs are taken away from the gain, not added.")
expect(not _is(_h * _r - _c * _early), "Nearly. The costs come one row too early. They are paid on the day on which the holding changes.")
expect(_is(_h * _r - _c * _t), f"On day 5 the answer is {(_h * _r - _c * _t)[5]:.4f}. Yours is {_out[5]:.4f}.")
expect(close(_out[0], 0, 1e-9), "On day 0 nothing is held and nothing is traded. The first number is 0.")
expect(close(_out[1], _h[1] * _r[1] - _c * abs(_h[1]), 1e-9), "Day 1 is wrong. The first holding has to be bought too, and that costs.")`,
  solution: String.raw`import numpy as np

def net_gains(signal, r, cost):
    """Daily gains after costs, for a signal known at the end of each day.

    Row t of r is the return of day t. The signal of row t-1 is held on day t.
    On day 0 nothing is held. Before that, too.
    Every unit bought or sold to reach the holding of day t costs 'cost',
    and it is paid on day t. Give back one number for each day.
    """
    held = np.zeros(len(r))
    held[1:] = signal[:-1]                       # decided one day earlier
    traded = np.abs(np.diff(held, prepend=0.0))  # bought or sold
    return held * r - cost * traded


signal = np.array([1.0, 1.0, -1.0, 0.0, 1.0])
r = np.array([0.40, 0.30, -0.20, -0.50, 0.60])
print(net_gains(signal, r, 0.05).round(3))`,
};

export const cells = { backtest, check, sensitivity, fit, net };
