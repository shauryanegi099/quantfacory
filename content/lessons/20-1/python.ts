import type { Cell } from "@/lib/python/types";

const slopes: Cell = {
  id: "20.1/slopes",
  title: "Twenty real signals, ten years, one regression",
  prints: ["SYNTHETIC", "On the 2,520 days of the fit", "On the next 2,520 days"],
  code: String.raw`import numpy as np

def fit_slopes(X, y):
    """Least-squares slopes. No constant: returns are measured from 0."""
    return np.linalg.solve(X.T @ X, X.T @ y)

def r2(y, forecast):
    """Share of the squares explained, against forecasting zero."""
    return 1 - np.sum((y - forecast)**2) / np.sum(y**2)

def made_up_returns(beta, days, rng):
    """SYNTHETIC. Signals known the evening before, returns in usual moves."""
    X = rng.standard_normal((days, len(beta)))
    return X, X @ beta + rng.standard_normal(days)

# 20 signals, all real, that together explain 0.5% of the variance
share, p, days = 0.005, 20, 2_520
beta = np.full(p, np.sqrt(share / (1 - share) / p))

rng = np.random.default_rng(seed=201)
X, y = made_up_returns(beta, days, rng)              # ten years to learn
X_new, y_new = made_up_returns(beta, days, rng)      # the ten years after

b = fit_slopes(X, y)
print("SYNTHETIC returns, true share 0.50%")
print(f"True slope of each signal {beta[0]:.4f}, standard error of an "
      f"estimate {1 / np.sqrt(days):.4f}")
print("First five estimates     ", b[:5].round(4))
print(f"On the 2,520 days of the fit:  R² = {r2(y, X @ b):6.2%}")
print(f"On the next 2,520 days:        R² = {r2(y_new, X_new @ b):6.2%}")
print(f"There with the true slopes:    R² = {r2(y_new, X_new @ beta):6.2%}")`,
};

const check: Cell = {
  id: "20.1/check",
  title: "Two formulas against thousands of samples",
  prints: ["numbers  stiffness", "own days", "new days"],
  code: String.raw`rng = np.random.default_rng(seed=202)

# 1. The greenhouse: the same 12 hours, new errors every day
hours, sigma, worlds = np.arange(7, 19), 2.0, 40_000
truth = 20 + 8 * np.sin(2 * np.pi * (hours - 9) / 24)
today = truth + sigma * rng.standard_normal((worlds, 12))
tomorrow = truth + sigma * rng.standard_normal((worlds, 12))
u = (hours - 12.5) / 5.5
print("GREENHOUSE, average squared miss")
print("numbers  stiffness   own day: theory    new day: theory   largest z")
for k in (2, 3, 4, 9, 12):
    Q, _ = np.linalg.qr(np.vander(u, k))       # k columns at right angles
    fit = today @ Q @ Q.T                      # closest curve, every day
    B = np.mean((truth - Q @ (Q.T @ truth))**2)
    own = np.mean((today - fit)**2, axis=1)
    new = np.mean((tomorrow - fit)**2, axis=1)
    theory = B + sigma**2 * np.array([1 - k / 12, 1 + k / 12])
    z = [abs(v.mean() - m) / max(v.std() / np.sqrt(worlds), 1e-9)
         for v, m in zip((own, new), theory)]
    print(f"{k:5}{B:12.3f}{own.mean():11.3f}{theory[0]:8.3f}"
          f"{new.mean():11.3f}{theory[1]:8.3f}{max(z):11.1f}")

# 2. Returns: new days bring new inputs too, so n becomes n - p - 1
worlds, days_1 = 4_000, 250
own, new = np.zeros((2, worlds, 2))            # misses, and squares of y
for w in range(worlds):
    X_1, y_1 = made_up_returns(beta, days_1, rng)
    X_2, y_2 = made_up_returns(beta, days_1, rng)
    b_1 = fit_slopes(X_1, y_1)
    own[w] = np.mean((y_1 - X_1 @ b_1)**2), np.mean(y_1**2)
    new[w] = np.mean((y_2 - X_2 @ b_1)**2), np.mean(y_2**2)
print("\nRETURNS, 20 signals, 250 days, true share 0.50%")
for name, v, m in (("own days", own, share + (1 - share) * p / days_1),
                   ("new days", new, share - (1 - share) * p
                    / (days_1 - p - 1))):
    got = 1 - v[:, 0].mean() / v[:, 1].mean()
    se = (v[:, 0] - (1 - got) * v[:, 1]).std() / np.sqrt(worlds)
    print(f"{name}: R² {got:7.2%} ± {1.96 * se:.2%}, theory {m:7.2%}")`,
};

const sensitivity: Cell = {
  id: "20.1/sensitivity",
  title: "How long a record must be",
  prints: ["Years of daily data until", "15.8"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

shares = [0.0025, 0.005, 0.01, 0.02]
signals = [1, 5, 20, 50]
table = pd.DataFrame(
    [[k * (1 - s) / s / 252 for s in shares] for k in signals],
    index=[f"{k} signals" for k in signals],
    columns=[f"R² {s:.2%}" for s in shares])
print("Years of daily data until the forecasts beat zero")
print(table.round(1).to_string())

years = np.linspace(0.5, 40, 300)
fig, (left, right) = plt.subplots(1, 2, figsize=(9.5, 3.6), sharey=True)
for k, style in zip((5, 20, 50), ("-", "--", ":")):
    left.plot(years, 100 * (0.005 - 0.995 * k / (252 * years)), style,
              color="C2", label=f"{k} signals")
left.set_title("R² of 0.5% in all")
for s, style in zip((0.0025, 0.005, 0.01), (":", "--", "-")):
    right.plot(years, 100 * (s - (1 - s) * 20 / (252 * years)), style,
               color="C2", label=f"R² {s:.2%}")
right.set_title("20 signals")
for ax in (left, right):
    ax.axhline(0, color="C3", linewidth=1)
    ax.set_ylim(-1.5, 1)
    ax.set_xlabel("Years of daily data")
    ax.legend()
left.set_ylabel("R² on new days, %")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "20.1/fit",
  title: "How many of the twenty should get a slope?",
  prints: ["SYNTHETIC", "World 1", "4 signals beat all 20", "Best number in a single world"],
  code: String.raw`# SYNTHETIC worlds. The analyst knows the order: the first signal is the
# strongest, and each one has 80% of the slope of the one before.
fading = 0.8 ** np.arange(p)
fading *= np.sqrt(share / (1 - share) / np.sum(fading**2))
sizes = np.array([0, 1, 2, 3, 4, 6, 8, 12, 20])

def one_world(rng):
    """R² on own and on new days, for the first k signals."""
    X, y = made_up_returns(fading, days, rng)
    X_new, y_new = made_up_returns(fading, days, rng)
    G, c = X.T @ X, X.T @ y                  # all that least squares needs
    own, new = np.zeros((2, len(sizes)))
    for i, k in enumerate(sizes[1:], start=1):
        b = np.linalg.solve(G[:k, :k], c[:k])
        own[i] = r2(y, X[:, :k] @ b)
        new[i] = r2(y_new, X_new[:, :k] @ b)
    return own, new

rng = np.random.default_rng(seed=203)
worlds = 400
results = 100 * np.array([one_world(rng) for _ in range(worlds)])
own, new = results[:, 0], results[:, 1]

print("SYNTHETIC. R² on the ten years after the fit, in %")
print("signals used  " + "".join(f"{k:7}" for k in sizes))
for w in range(4):
    print(f"World {w + 1}       " + "".join(f"{v:7.2f}" for v in new[w]))
mean, se = new.mean(axis=0), new.std(axis=0) / np.sqrt(worlds)
print("average of 400" + "".join(f"{v:7.2f}" for v in mean))
print("its error     " + "".join(f"{v:7.2f}" for v in se))

four, all_20 = new[:, 4], new[:, -1]
print(f"\n4 signals beat all 20 in {np.mean(four > all_20):.0%} of the worlds")
print(f"4 signals beat zero in   {np.mean(four > 0):.0%}, "
      f"all 20 beat zero in {np.mean(all_20 > 0):.0%}")
wins = np.bincount(new.argmax(axis=1), minlength=len(sizes)) / worlds
print("Best number in a single world: "
      + ", ".join(f"{k}: {v:.0%}" for k, v in zip(sizes, wins)))

fig, ax = plt.subplots()
for line in new[:40]:
    ax.plot(sizes, line, color="C1", alpha=0.18, linewidth=1)
ax.plot(sizes, own.mean(axis=0), "o-", color="C0", label="Own days, average")
ax.errorbar(sizes, mean, yerr=1.96 * se, fmt="o-", color="C1",
            label="New days, average")
ax.axhline(0, color="C3", linewidth=1)
ax.set_xlabel("Signals with a slope")
ax.set_ylabel("R², %")
ax.set_ylim(-1.2, 1.6)
ax.legend()
plt.show()`,
};

const score: Cell = {
  id: "20.1/new-r2",
  title: "Your turn: new_r2",
  code: String.raw`import numpy as np

def new_r2(y_new, forecast, y_old):
    """R² of the forecasts on new rows.

    The rival is the plain forecast: the average of the old
    rows, y_old, for every new row. Give back 1 minus the
    ratio of the squared misses.
    """
    raise NotImplementedError


y_old = np.array([0.4, -0.2, 0.6, 0.0])    # their average is 0.2
y_new = np.array([1.0, -1.0, 0.5, -0.1])
forecast = np.array([0.3, 0.1, 0.4, 0.0])
print(f"{new_r2(y_new, forecast, y_old):.4f}")`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(9)
_old = 1.5 + _g.standard_normal(30)
_new = 0.4 + _g.standard_normal(50)
_f = 0.8 + 0.3 * _new + _g.standard_normal(50)
_out = new_r2(_new.copy(), _f.copy(), _old.copy())
expect(_out is not None, "new_r2 gives nothing back. Does it end with a return line?")
expect(np.ndim(_out) == 0, f"Give back one number. Yours has {np.size(_out)}.")
_miss = np.sum((_new - _f) ** 2)
_right = 1 - _miss / np.sum((_new - _old.mean()) ** 2)
expect(not close(_out, 1 - _miss / np.sum((_new - _new.mean()) ** 2), 1e-9), "Your rival uses the average of the new rows. Nobody knew that number when the forecasts were made. Use the average of y_old.")
expect(not close(_out, np.corrcoef(_new, _f)[0, 1] ** 2, 1e-9), "That is a squared correlation. It is never negative, so it cannot tell you that the forecasts do harm. Compare squared misses.")
expect(not close(_out, 1 - _miss / np.sum(_new ** 2), 1e-9), "Your rival forecasts zero. Here the rival is the average of y_old.")
expect(not close(_out, 1 - _right, 1e-9), "That is the ratio of the misses. R² is 1 minus the ratio.")
expect(not close(_out, 1 - np.sum((_new - _old.mean()) ** 2) / _miss, 1e-9), "The ratio is upside down. The misses of the forecasts belong on top.")
expect(close(_out, _right, 1e-9), f"For the test data the answer is {_right:.4f}. Yours is {float(_out):.4f}.")
expect(close(new_r2(_new, np.full(50, _old.mean()), _old), 0, 1e-9), "Forecasts that equal the rival must give 0.")
expect(close(new_r2(_new, _new, _old), 1, 1e-9), "Perfect forecasts must give 1.")`,
  solution: String.raw`import numpy as np

def new_r2(y_new, forecast, y_old):
    """R² of the forecasts on new rows.

    The rival is the plain forecast: the average of the old
    rows, y_old, for every new row. Give back 1 minus the
    ratio of the squared misses.
    """
    plain = np.mean(y_old)                        # known before the new rows
    ours = np.sum((y_new - forecast)**2)
    rival = np.sum((y_new - plain)**2)
    return 1 - ours / rival


y_old = np.array([0.4, -0.2, 0.6, 0.0])    # their average is 0.2
y_new = np.array([1.0, -1.0, 0.5, -0.1])
forecast = np.array([0.3, 0.1, 0.4, 0.0])
print(f"{new_r2(y_new, forecast, y_old):.4f}")`,
};

export const cells = { slopes, check, sensitivity, fit, score };
