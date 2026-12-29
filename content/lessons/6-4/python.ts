import type { Cell } from "@/lib/python/types";

const measure: Cell = {
  id: "6.4/measure",
  title: "One month, one path, four ways to measure it",
  prints: ["daily", "every minute", "Distance"],
  code: String.raw`import numpy as np

sigma = 0.20                          # true volatility, a year
year, day = 252, 360                  # days a year, minutes a day (assumed)
days = 21                             # one month
T = days / year                       # its length in years

rng = np.random.default_rng(seed=64)
n = days * day
moves = sigma * np.sqrt(T / n) * rng.standard_normal(n)
path = np.concatenate([[0], np.cumsum(moves)])      # log price, minute by minute

def sum_of_squares(path, every):
    """Add the squared moves over steps of that many minutes."""
    return np.sum(np.diff(path[::every])**2)

print("prices         squares   volatility   typical error   distance")
for name, every in (("daily", day), ("hourly", 60), ("every 5 min", 5),
                    ("every minute", 1)):
    count = n // every
    vol = np.sqrt(sum_of_squares(path, every) / T)
    error = sigma / np.sqrt(2 * count)
    distance = np.abs(np.diff(path[::every])).sum()
    print(f"{name:14s} {count:6,d}     {vol:6.2%}       {error:5.2%}"
          f"          {distance:6.1%}")
print("Distance = all moves added up without their sign")`,
};

const check: Cell = {
  id: "6.4/check",
  title: "Four thousand months against the theorem",
  prints: ["Average total", "Spread of the total"],
  code: String.raw`months = 4000
fine = 5                              # simulate in steps of 5 minutes
N = days * day // fine
rng = np.random.default_rng(seed=21)
dB = np.sqrt(T / N) * rng.standard_normal((months, N))    # sigma = 1 here

print("squares    Average total / T       Spread of the total / T")
for every in (72, 12, 4, 1):          # days, hours, 20 minutes, 5 minutes
    count = N // every
    d = dB.reshape(months, count, every).sum(axis=2)
    Q = np.sum(d**2, axis=1) / T
    exact = np.sqrt(2 / count)
    miss = (Q.mean() - 1) / (exact / np.sqrt(months))
    # The kurtosis of the total, 3 + 12 / count, enters its own error
    error = exact * np.sqrt((2 + 12 / count) / (4 * months))
    off = (Q.std() - exact) / error
    print(f"{count:5d}      {Q.mean():.4f} ({miss:+.1f} SE)"
          f"        {Q.std():.4f}, exact {exact:.4f} ({off:+.1f} SE)")

# Without the squares, the total runs away like the root of the number
for every in (72, 1):
    count = N // every
    d = dB.reshape(months, count, every).sum(axis=2)
    print(f"{count:5d} moves without squares: {np.abs(d).sum(axis=1).mean():.3f}"
          f", exact {np.sqrt(2 * count * T / np.pi):.3f}")`,
};

const sensitivity: Cell = {
  id: "6.4/sensitivity",
  title: "How often should you look, when trades bounce?",
  prints: ["best interval", "no bounce"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

grid = 5                              # seconds between two simulated prices
per_day = day * 60 // grid
total = 48 * 21                       # 48 months of 21 days
sd = sigma / np.sqrt(year * per_day)
rng = np.random.default_rng(seed=22)
fair = np.cumsum(sd * rng.standard_normal((total, per_day + 1)), axis=1)
side = rng.choice([-1.0, 1.0], size=fair.shape)      # above or below fair
seconds = np.array([5, 10, 20, 30, 60, 120, 300, 600, 900, 1800, 3600])

rows = []
for half, color in ((0, "C2"), (0.0001, "C0"), (0.0002, "C1"), (0.0004, "C3")):
    seen = fair + half * side
    daily = np.array([np.sum(np.diff(seen[:, ::s // grid], axis=1)**2, axis=1)
                      for s in seconds]) * year            # one row for each s
    monthly = daily.reshape(len(seconds), 48, 21).mean(axis=2)
    wrong = [np.sqrt(np.mean((np.sqrt(v) - sigma)**2, axis=1))
             for v in (daily, monthly)]
    name = f"bounce {half:.2%}" if half else "no bounce"
    plt.loglog(seconds, 100 * wrong[1], "-o", color=color, label=name)
    rows.append([name] + [seconds[w.argmin()] for w in wrong]
                + [100 * wrong[1].min(), 100 * wrong[1][0]])
plt.gca().invert_xaxis()
plt.xticks([3600, 900, 300, 60, 5], ["1 h", "15 min", "5 min", "1 min", "5 s"])
plt.minorticks_off()
plt.xlabel("Time between two prices")
plt.ylabel("Typical error for a month, points")
plt.legend()
plt.show()

names = ["", "best interval (s), one day", "one month", "error at best",
         "error at 5 s"]
print(pd.DataFrame(rows, columns=names).round(2).to_string(index=False))`,
};

const fit: Cell = {
  id: "6.4/fit",
  title: "A made-up month with a bounce and a surprise",
  prints: ["SYNTHETIC", "From the straight line", "Wildest day"],
  code: String.raw`# SYNTHETIC, not a real market: 21 days, one price every 5 seconds, true
# volatility 24%, trades 0.03% above or below fair, one jump of 2.5%.
maker = np.random.default_rng(seed=44)
steps = 360 * 12
true = 0.24 / np.sqrt(252 * steps) * maker.standard_normal((21, steps + 1))
true[13, 2000] += 0.025
tape = np.cumsum(true, axis=1)
tape += 0.0003 * maker.choice([-1.0, 1.0], size=tape.shape)
print("SYNTHETIC: 21 days, true volatility 24%, bounce 0.03%, one jump")

every = np.array([1, 2, 3, 4, 6, 12, 24, 60, 120])      # times 5 seconds
squares = np.array([np.sum(np.diff(tape[:, ::k], axis=1)**2, axis=1)
                    for k in every])                    # one column per day
count = steps / every

def line(days):
    """Fit: total of a day = own variance + 2 x bounce^2 x number."""
    mean = squares[:, days].mean(axis=1)
    w = np.sqrt(count) / mean           # 1 / error of each average, roughly
    slope, start = np.polyfit(count, mean, 1, w=w)
    return np.sqrt(start * 252), np.sqrt(slope / 2)

def with_error(days):
    """Leave out one day at a time to find the uncertainty."""
    out = [line(np.delete(days, i))[0] for i in range(len(days))]
    m = len(days)
    return line(days)[0], np.sqrt((m - 1) / m * np.sum(
        (out - np.mean(out))**2))

everyday = np.arange(21)
five = squares[7]                       # squares of 5-minute moves
print(f"All prices, every 5 seconds: {np.sqrt(squares[0].mean() * 252):.1%}")
vol, error = with_error(everyday)
print(f"From the straight line: {vol:.1%} (SE {error:.1%}), "
      f"bounce {line(everyday)[1]:.3%}")
worst = five.argmax()
print(f"Wildest day: number {worst + 1}, with "
      f"{five[worst] / np.median(five):.1f} times the usual total")
vol, error = with_error(np.delete(everyday, worst))
print(f"Without that day: {vol:.1%} (SE {error:.1%})")

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6))
axes[0].plot(count, squares.mean(axis=1) * 252, "o", color="C1")
v, bounce = line(everyday)
axes[0].plot(count, v**2 + 2 * bounce**2 * count * 252, color="C2")
axes[0].set_xlabel("Squares per day")
axes[0].set_ylabel("Measured variance, a year")
axes[1].bar(everyday + 1, 1e4 * five, color="C1")
axes[1].set_xlabel("Day")
axes[1].set_ylabel("Total of the day, in 0.0001")
plt.tight_layout()
plt.show()`,
};

const exercise: Cell = {
  id: "6.4/realised-vol",
  title: "Your turn: realised_vol",
  code: String.raw`import numpy as np

def realised_vol(prices, per_year):
    """Yearly volatility from the squared log returns of a price list.
    per_year: how many such returns fit into one year."""
    raise NotImplementedError


print(f"{realised_vol([100, 101, 99, 102], 252):.4f}")`,
  check: String.raw`import numpy as np
demo = [100.0, 101.0, 99.0, 102.0]
out = realised_vol(demo, 252)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Return one number, the yearly volatility.")
r = np.diff(np.log(demo))
expect(not close(out, np.std(r) * np.sqrt(252), 1e-9) and not close(out, np.std(r, ddof=1) * np.sqrt(252), 1e-9), "You subtracted the average return. Quadratic variation adds the plain squares: the drift disappears by itself for short steps, and estimating it adds noise.")
expect(not close(out, np.mean(r**2) * 252, 1e-9), "That is the yearly variance. Volatility is its square root.")
expect(not close(out, np.sqrt(np.sum(r**2)), 1e-9), "That is the volatility of the whole period. Turn it into a yearly number: average square times returns per year, then the root.")
expect(not close(out, np.sqrt(np.sum(r**2) * 252), 1e-9), "You added the squares and also multiplied by the returns of a year. Use the average square.")
expect(not close(out, np.sqrt(np.sum(r**2) * 252 / 4), 1e-9), "Four prices make three returns. Divide by the number of returns.")
d = np.diff(demo)
expect(not close(out, np.sqrt(np.mean((d / np.array(demo[:-1]))**2) * 252), 1e-9), "Those are simple returns, the change divided by the old price. Use log returns, the differences of the logarithms of the prices.")
expect(not close(out, np.sqrt(np.mean(d**2) * 252), 1e-6), "Those are squares of price changes. Use log returns, so that the level of the price does not matter.")
expect(close(out, np.sqrt(np.mean(r**2) * 252), 1e-9), f"For the prices 100, 101, 99, 102 the answer is {np.sqrt(np.mean(r**2) * 252):.4f}. Yours is {float(out):.4f}.")
expect(close(realised_vol(np.exp([0, 0.01, 0.02, 0.03]), 100), 0.1, 1e-9), "For three returns of 1% each and 100 a year, the squares average 0.0001 and the answer is 10%.")`,
  solution: String.raw`import numpy as np

def realised_vol(prices, per_year):
    """Yearly volatility from the squared log returns of a price list.
    per_year: how many such returns fit into one year."""
    r = np.diff(np.log(prices))              # log returns
    return np.sqrt(np.mean(r**2) * per_year)      # average square, a year, root


print(f"{realised_vol([100, 101, 99, 102], 252):.4f}")`,
};

export const cells = { measure, check, sensitivity, fit, exercise };
