import type { Cell } from "@/lib/python/types";

const signal: Cell = {
  id: "19.1/signal",
  title: "From returns to a signal, and one row further to a gain",
  prints: ["SYNTHETIC", "Gain of a day per unit held", "Yearly ratio of all 40 together"],
  code: String.raw`import numpy as np
import pandas as pd

def made_up_returns(shares, days, effect, seed):
    """SYNTHETIC daily returns in %, with calm (0.8) and wild (3.0) spells.
    Unusual moves press on the price, and part of them comes back."""
    rng = np.random.default_rng(seed=seed)
    luck = rng.standard_normal((days, shares))
    switch = rng.random((days, shares))
    wild = np.zeros(shares, bool)
    pressure = np.zeros(shares)               # half of it is gone each day
    rest = np.sqrt(1 - effect**2 / 0.75)      # keeps the spread at 1
    out = np.empty((days, shares))
    for t in range(days):
        wild = np.where(wild, switch[t] > 0.05, switch[t] < 0.0056)
        unit = rest * luck[t] - effect * pressure
        pressure = 0.5 * pressure + unit
        out[t] = np.where(wild, 3.0, 0.8) * unit
    return pd.DataFrame(out)

def standardise(x, window=60):
    """How unusual is each day? Measured with the days BEFORE it only."""
    past = x.shift(1).rolling(window)
    return (x - past.mean()) / past.std()

r = made_up_returns(shares=40, days=1_000, effect=0.03, seed=12)
z = standardise(r)
signal = -z.clip(-3, 3)          # buy what fell unusually far, 3 units at most
held = signal.shift(1)           # today we hold what yesterday's data said
gain = held * r

print("SYNTHETIC returns of 40 shares, 1,000 days. Share 0:")
table = pd.DataFrame({"return": r[0], "z": z[0], "signal": signal[0],
                      "held": held[0], "gain": gain[0]})
print(table.iloc[500:505].round(2).to_string())

day = gain.mean(axis=1).dropna()              # average over the 40 shares
print(f"\nGain of a day per unit held: {day.mean():.3f}%")
print(f"Yearly ratio of all 40 together: "
      f"{day.mean() / day.std() * np.sqrt(252):.2f}")`,
};

const check: Cell = {
  id: "19.1/check",
  title: "Is it worth what the formula says, and does it look ahead?",
  prints: ["Check 1. Average gain", "days before only   uses only the past", "whole file         looks ahead", "Check 3."],
  code: String.raw`# Check 1: pairs of a signal and a return with a known correlation
rng = np.random.default_rng(seed=191)
rho, n = 0.03, 4_000_000
s = rng.standard_normal(n)
next_r = rho * s + np.sqrt(1 - rho**2) * rng.standard_normal(n)
g = s * next_r
error = g.std() / np.sqrt(n)
print(f"Check 1. Average gain {g.mean():.4f}, formula {rho:.4f}, "
      f"{(g.mean() - rho) / error:+.1f} standard errors apart")
print(f"         Spread {g.std():.4f}, formula {np.sqrt(1 + rho**2):.4f}")

# Check 2: change the future. A signal must not notice.
def looks_ahead(rule, x, today):
    other = x.copy()
    other.iloc[today + 1:] = 7.0
    same = np.allclose(rule(x)[:today + 1], rule(other)[:today + 1],
                       equal_nan=True)
    return "uses only the past" if same else "looks ahead"

def whole_file(x):
    return (x - x.mean()) / x.std()

print("Check 2. days before only  ", looks_ahead(standardise, r, 700))
print("         whole file        ", looks_ahead(whole_file, r, 700))

# Check 3: hold the signal one row too early, and see what "too good" means
early = (signal * r).mean(axis=1).dropna()
print(f"Check 3. Without the delay the yearly ratio is "
      f"{early.mean() / early.std() * np.sqrt(252):.0f}")`,
};

const sensitivity: Cell = {
  id: "19.1/sensitivity",
  title: "How soon, and measured with how many days?",
  prints: ["delay", "window", "usual move known exactly"],
  code: String.raw`import matplotlib.pyplot as plt

def worth(signal, r, scale, delay=1):
    """Average gain per unit of risk, in %, and its standard error."""
    gain = signal.shift(delay) * r / scale
    gain = gain.iloc[260:].to_numpy().ravel()    # the same days for all
    unit = gain.std()
    return 100 * gain.mean() / unit, 100 / np.sqrt(len(gain))

many = made_up_returns(shares=400, days=1_260, effect=0.03, seed=3)
def usual(window):
    return many.shift(1).rolling(window).std()

delays = [1, 2, 3, 4, 5]
fade = [worth(-standardise(many).clip(-3, 3), many, usual(60), d)
        for d in delays]
windows = [5, 10, 20, 60, 120, 250]
length = [worth(-standardise(many, w).clip(-3, 3), many, usual(w))
          for w in windows]
raw = worth(-many, many, 1.0)

for d, (a, e) in zip(delays, fade):
    print(f"delay {d}:    {a:5.2f} ± {1.96 * e:.2f}")
for w, (a, e) in zip(windows, length):
    print(f"window {w:3}: {a:5.2f} ± {1.96 * e:.2f}")
print(f"raw signal: {raw[0]:5.2f} ± {1.96 * raw[1]:.2f}")
print("With the usual move known exactly it would be 3.00")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.4), sharey=True)
for ax, x, y, name in ((axes[0], delays, fade, "Delay, days"),
                       (axes[1], windows, length, "Window, days")):
    a, e = np.array(y).T
    ax.errorbar(range(len(x)), a, yerr=1.96 * e, fmt="o-", color="C1")
    ax.axhline(3.0, color="C2", linestyle="--")
    ax.axhline(0, color="C4", linewidth=1)
    ax.set_xticks(range(len(x)), [str(v) for v in x])
    ax.set_xlabel(name)
axes[0].set_ylabel("Average gain per unit of risk, %")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "19.1/fit",
  title: "The plan first, then one look",
  prints: ["THE PLAN", "Result: average gain", "best of 24"],
  code: String.raw`import matplotlib.pyplot as plt

plan = {
    "reason":    "sellers in a hurry push the price too far, buyers get paid",
    "signal":    "minus the z-score of today's return, 60 days, cut at 3",
    "direction": "positive gain, so a one-sided test",
    "delay":     "1 day",
    "data":      "SYNTHETIC, 40 shares, days 61 to 1,000, all of them",
    "test":      "average daily gain over all shares, one test at 5%",
    "limit":     "1.645 standard errors",
}
print("THE PLAN, written before the result")
for key, text in plan.items():
    print(f"  {key:10} {text}")

average = day.mean()
error = day.std(ddof=1) / np.sqrt(len(day))
print(f"\nResult: average gain {average:.3f}% ± {1.96 * error:.3f}, "
      f"z = {average / error:.1f}")
pairs = pd.DataFrame({"s": held.stack(), "r": r.stack()}).dropna()
print(f"Share of the variance explained: {pairs.corr().iloc[0, 1]**2:.2%}")

# And without a plan? Returns WITHOUT any effect, and 24 versions of the rule
worlds, group = 200, 10
noise = made_up_returns(shares=worlds * group, days=500, effect=0.0, seed=5)
scores = []
for window in (10, 20, 60, 120):
    score = standardise(noise, window).clip(-3, 3)
    for delay in (1, 2, 5):
        gains = (score.shift(delay) * noise).iloc[130:].to_numpy()
        one = gains.reshape(-1, worlds, group).mean(axis=2)
        v = one.mean(axis=0) / one.std(axis=0, ddof=1) * np.sqrt(len(one))
        scores += [v, -v]                     # buy the risers, or the fallers
scores = np.array(scores)                     # 24 versions, 200 worlds
planned = np.mean(scores[13] > 1.645)
best = np.mean(scores.max(axis=0) > 1.645)
print(f"\nNo effect at all. The planned version passes in {planned:.0%} of "
      f"worlds,\nthe best of 24 in {best:.0%}")

fig, ax = plt.subplots()
bins = np.linspace(-4, 5, 46)
ax.hist(scores[13], bins, color="C0", alpha=0.6, label="planned version")
ax.hist(scores.max(axis=0), bins, color="C1", alpha=0.6, label="best of 24")
ax.axvline(1.645, color="C2", linestyle="--", label="limit")
ax.set_xlabel("Average gain in standard errors, no effect")
ax.set_ylabel("Worlds out of 200")
ax.legend()
plt.show()`,
};

const past: Cell = {
  id: "19.1/past-score",
  title: "Your turn: past_score",
  code: String.raw`import numpy as np

def past_score(x, window):
    """How unusual is each value, measured with the days before it?

    For day t take the 'window' values x[t-window], ..., x[t-1].
    Return (x[t] - their average) / their standard deviation (ddof=1).
    The first 'window' days have too little past. Give them np.nan.
    """
    raise NotImplementedError


moves = np.array([1.0, -1.0, 1.0, -1.0, 0.0, 3.0, -1.0])
print(past_score(moves, 4).round(2))`,
  check: String.raw`import numpy as np
_x = np.random.default_rng(8).standard_normal(60) + 2.0
_w = 12
_out = past_score(_x.copy(), _w)
expect(_out is not None, "past_score gives nothing back. Does it end with a return line?")
_out = np.asarray(_out, dtype=float)
expect(_out.shape == _x.shape, f"Return one number for each day, {len(_x)} here. Yours has shape {_out.shape}.")
def _all(f): return np.array([f(t) for t in range(_w + 2, 58)])
_mine = _out[_w + 2:58]
_std = lambda v: v.std(ddof=1)
_right = _all(lambda t: (_x[t] - _x[t-_w:t].mean()) / _std(_x[t-_w:t]))
def _is(v): return np.allclose(_mine, v, atol=1e-9, equal_nan=True)
expect(not _is(_all(lambda t: (_x[t] - _x[t-_w+1:t+1].mean()) / _std(_x[t-_w+1:t+1]))), "Today is one of the values you measure with. Stop at yesterday: x[t-window:t].")
expect(not _is(_all(lambda t: (_x[t] - _x.mean()) / _std(_x))), "You used the average and the spread of the whole series. On day t the later days are not known.")
expect(not _is(_all(lambda t: (_x[t] - _x[:t].mean()) / _std(_x[:t]))), "You used all days before t. Take only the last 'window' of them.")
expect(not _is(_all(lambda t: (_x[t] - _x[t-_w:t].mean()) / _x[t-_w:t].std())), "Nearly. The spread divides by the number of values. Use ddof=1.")
expect(not _is(_all(lambda t: _x[t] / _std(_x[t-_w:t]))), "You did not take away the usual level.")
expect(not _is(-_right), "The sign is the wrong way round: today minus the average.")
expect(not np.isnan(_mine).any(), "Some days with enough past are nan. Only the first 'window' days should be.")
expect(_is(_right), f"On day 20 the answer is {(_x[20] - _x[8:20].mean()) / _std(_x[8:20]):.3f}. Yours is {_out[20]:.3f}.")
expect(np.isnan(_out[:_w]).all(), "The first 'window' days do not have enough past. Give them np.nan.")
expect(close(_out[_w], (_x[_w] - _x[:_w].mean()) / _std(_x[:_w]), 1e-9), f"Day {_w} has exactly {_w} days before it, so it gets a score.")
expect(close(_out[-1], (_x[-1] - _x[-_w-1:-1].mean()) / _std(_x[-_w-1:-1]), 1e-9), "The last day is missing or wrong. It is the one you would trade on.")`,
  solution: String.raw`import numpy as np

def past_score(x, window):
    """How unusual is each value, measured with the days before it?

    For day t take the 'window' values x[t-window], ..., x[t-1].
    Return (x[t] - their average) / their standard deviation (ddof=1).
    The first 'window' days have too little past. Give them np.nan.
    """
    score = np.full(len(x), np.nan)
    for t in range(window, len(x)):
        before = x[t - window:t]              # stops at yesterday
        score[t] = (x[t] - before.mean()) / before.std(ddof=1)
    return score


moves = np.array([1.0, -1.0, 1.0, -1.0, 0.0, 3.0, -1.0])
print(past_score(moves, 4).round(2))`,
};

export const cells = { signal, check, sensitivity, fit, past };
