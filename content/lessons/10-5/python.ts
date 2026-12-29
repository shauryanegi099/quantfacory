import type { Cell } from "@/lib/python/types";

const american: Cell = {
  id: "10.5/american",
  title: "The larger of two numbers, at every node",
  prints: ["American put       6.0896", "European put       5.5715", "American call     10.4486", "European call     10.4486"],
  code: String.raw`import numpy as np


def option_on_tree(payoff, n, S0=100.0, r=0.05, sigma=0.20, T=1.0,
                   early=True):
    """Price of an option on an n-step tree. With early=True its owner may
    use it at any step. Also returns, for each step, the nodes where using
    it now is at least as good as waiting."""
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    prices = S0 * u ** np.arange(-n, n + 1.0)    # every price that can occur
    V = payoff(prices[::2])                      # last day
    use = [V > 0]
    for k in range(n - 1, -1, -1):
        S = prices[n - k:n + k + 1:2]            # the k + 1 nodes of step k
        wait = np.exp(-r * dt) * (q * V[1:] + (1 - q) * V[:-1])
        now = payoff(S)
        V = np.maximum(now, wait) if early else wait
        use.insert(0, (now >= wait) & (now > 0))
    return V[0], use


def put(S, K=100.0):
    return np.maximum(K - S, 0)


def call(S, K=100.0):
    return np.maximum(S - K, 0)


for name, payoff in (("put", put), ("call", call)):
    for style, early in (("American", True), ("European", False)):
        price, _ = option_on_tree(payoff, 1000, early=early)
        print(f"{style} {name:<5} {price:>10.4f}")`,
};

const check: Cell = {
  id: "10.5/check",
  title: "Try every possible rule",
  prints: ["Rules tried: 64", "best rule 6.499560", "All passed: True"],
  code: String.raw`from itertools import product


def value_of_rule(stop, n=3, r=0.05, sigma=0.20, T=1.0):
    """Average discounted payoff of the put under Q, if it is used at the
    first node (step, ups) for which stop[step, ups] is true."""
    u = np.exp(sigma * np.sqrt(T / n))
    q = (np.exp(r * T / n) - 1 / u) / (u - 1 / u)
    total = 0.0
    for path in product([1, 0], repeat=n):       # all paths of the share
        chance = q ** sum(path) * (1 - q) ** (n - sum(path))
        k = ups = 0
        while k < n and not stop[k, ups]:
            ups += path[k]
            k += 1
        total += chance * np.exp(-r * T * k / n) * put(100 * u ** (2 * ups - k))
    return total


nodes = [(k, ups) for k in range(3) for ups in range(k + 1)]
values = {}
for choice in product([False, True], repeat=len(nodes)):
    values[choice] = value_of_rule(dict(zip(nodes, choice)))
best = max(values, key=values.get)
folded, _ = option_on_tree(put, 3)
print(f"Rules tried: {len(values)}")
print(f"best rule {values[best]:.6f}, worst rule {min(values.values()):.6f}")
print(f"folding back {folded:.6f}")
print("The best rule stops at (step, ups):",
      [node for node, stop in zip(nodes, best) if stop])

good = abs(values[best] - folded) < 1e-12
# Known values: 6.0904 from the library of this site, and 4.4867 for a share
# at 36, a strike of 40 and a rate of 6%
good &= abs(option_on_tree(put, 1000)[0] - 6.0904) < 0.001
other = option_on_tree(lambda S: put(S, 40.0), 1000, S0=36.0, r=0.06)[0]
good &= abs(other - 4.4867) < 0.001
good &= all(abs(option_on_tree(call, n, r=r)[0]
                - option_on_tree(call, n, r=r, early=False)[0]) < 1e-12
            for n in (3, 50) for r in (0.0, 0.05, 0.10))
print("All passed:", bool(good))`,
};

const boundary: Cell = {
  id: "10.5/boundary",
  title: "The line between waiting and taking the money",
  prints: ["rate   American   European   early use is worth   use it today below"],
  code: String.raw`import matplotlib.pyplot as plt


def exercise_line(r=0.05, sigma=0.20, T=1.0, n=500):
    """The share price below which the put is used, for every second step.
    It lies between the last node that says 'use' and the next one above."""
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    # A tree that began earlier already has many nodes today
    before = 2 * int(0.4 * n)
    total = T * (1 + before / n)
    _, use = option_on_tree(put, n + before, r=r, sigma=sigma, T=total)
    line = np.full(n // 2 + 1, np.nan)
    for i in range(n // 2 + 1):
        step = before + 2 * i
        S = 100 * u ** (2.0 * np.arange(step + 1) - step)
        if use[step].any():
            line[i] = S[use[step]].max() * u     # halfway to the next node
    line[-1] = 100
    return line


print("rate   American   European   early use is worth   use it today below")
fig, ax = plt.subplots()
for r, color in ((0.0, None), (0.02, "C1"), (0.05, "C0"), (0.10, "C2")):
    a = option_on_tree(put, 500, r=r)[0]
    e = option_on_tree(put, 500, r=r, early=False)[0]
    line = exercise_line(r)
    today = f"{line[0]:.0f}" if r > 0 else "never"
    print(f"{r:>4.0%} {a:>10.3f} {e:>10.3f} {a - e:>16.3f} {today:>20}")
    if color:
        months = np.linspace(0, 12, len(line))
        ax.plot(months, line, color=color, label=f"{r:.0%}")
print("\nvolatility      use it today below")
for sigma in (0.10, 0.20, 0.30, 0.40):
    print(f"{sigma:>8.0%} {exercise_line(sigma=sigma)[0]:>18.0f}")
ax.set_xlabel("Months from today")
ax.set_ylabel("Use the put below this price")
ax.legend(title="Interest rate")
plt.show()`,
};

const fit: Cell = {
  id: "10.5/fit",
  title: "A put on a share with an unknown volatility",
  prints: ["SYNTHETIC"],
  code: String.raw`import os

import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, taken as one per day")
else:
    # SYNTHETIC: two years, a volatility of 25%, and a poor second year
    maker = np.random.default_rng(seed=5)
    drift = np.where(np.arange(504) < 252, 0.10, -0.25)
    r_ = drift / 252 + 0.25 / np.sqrt(252) * maker.standard_normal(504)
    prices = 50 * np.exp(np.append(0, r_.cumsum()))
    print("SYNTHETIC share: two years of daily prices")

# Learn the volatility from all but the last 252 days
start = len(prices) - 253
seen = np.diff(np.log(prices[:start + 1]))
vol = seen.std(ddof=1) * np.sqrt(252)
error = 1.96 * vol / np.sqrt(2 * len(seen))
year = 100 * prices[start:] / prices[start]      # the share starts at 100
print(f"Volatility from the time before: {vol:.1%} ± {error:.1%}")

fig, ax = plt.subplots()
ax.plot(year, color="C1", label="The share in the last year")
print("volatility   price   use the put on day   pays   worth on the last day")
for sigma, style in ((vol - error, ":"), (vol, "-"), (vol + error, "--")):
    line = exercise_line(sigma=sigma, n=504)      # one value per day
    price = option_on_tree(put, 252, sigma=sigma)[0]
    hits = np.flatnonzero(year[:-1] <= line[:-1])
    day = hits[0] if len(hits) else 252
    paid = put(year[day])
    grown = paid * np.exp(0.05 * (252 - day) / 252)
    print(f"{sigma:>9.1%} {price:>8.2f} {day:>14} {paid:>13.2f} {grown:>14.2f}")
    ax.plot(line, "C2" + style, label=f"Line for {sigma:.0%}")
print(f"Waiting until the last day would have paid {put(year[-1]):.2f}")
ax.set_xlabel("Trading days")
ax.set_ylabel("Share price, 100 at the start")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "10.5/bermudan",
  title: "Your turn: bermudan_put",
  code: String.raw`import numpy as np


def bermudan_put(S0, K, r, sigma, T, n, dates):
    """Price of a put that can be used only at the end of each of 'dates'
    periods of equal length. The last one ends at T. n is a multiple of
    dates. Today is not one of the dates."""
    raise NotImplementedError


print(f"{bermudan_put(100, 100, 0.05, 0.20, 1.0, 400, 4):.4f}")`,
  check: String.raw`import numpy as np

def right(S0, K, r, sigma, T, n, may):
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    V = np.maximum(K - S0 * u ** (2.0 * np.arange(n + 1) - n), 0)
    for k in range(n - 1, -1, -1):
        V = np.exp(-r * dt) * (q * V[1:] + (1 - q) * V[:-1])
        if may(k):
            V = np.maximum(V, K - S0 * u ** (2.0 * np.arange(k + 1) - k))
    return float(V[0])

a = (100, 100, 0.05, 0.20, 1.0, 400)
got = bermudan_put(*a, 4)
expect(got is not None, "bermudan_put gives nothing back. Does it end with a return line?")
expect(np.ndim(got) == 0, "Give back one number, the value at the first node.")
got = float(got)
european, american = right(*a, lambda k: False), right(*a, lambda k: True)
want = right(*a, lambda k: k > 0 and k % 100 == 0)
expect(abs(got - european) > 1e-9, "This is the European put. On the dates in between, compare waiting with using the put.")
expect(abs(got - american) > 1e-9, "This is the American put. The put may be used only at steps that are multiples of n / dates.")
expect(abs(got - right(*a, lambda k: k % 4 == 0)) > 1e-9, "You allow every fourth step. With 4 dates and 400 steps the put may be used every 100 steps.")
expect(abs(got - want) < 1e-9, f"With four dates the price should be {want:.4f}, and yours is {got:.4f}.")
expect(abs(float(bermudan_put(*a, 1)) - european) < 1e-9, "With one date, the last day, it must be the European put.")
deep = float(bermudan_put(60, 100, 0.05, 0.20, 1.0, 400, 4))
expect(abs(deep - 40) > 1e-6, "Today is not one of the dates. With the share at 60 you must wait for three months, and the value is below 40.")
expect(abs(deep - right(60, 100, 0.05, 0.20, 1.0, 400, lambda k: k > 0 and k % 100 == 0)) < 1e-9, "Wrong for a share at 60. Do you use S0 and K from the arguments?")`,
  solution: String.raw`import numpy as np


def bermudan_put(S0, K, r, sigma, T, n, dates):
    """Price of a put that can be used only at the end of each of 'dates'
    periods of equal length. The last one ends at T. n is a multiple of
    dates. Today is not one of the dates."""
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    q = (np.exp(r * dt) - 1 / u) / (u - 1 / u)
    every = n // dates

    def pays(k):
        return np.maximum(K - S0 * u ** (2.0 * np.arange(k + 1) - k), 0)

    V = pays(n)
    for k in range(n - 1, -1, -1):
        V = np.exp(-r * dt) * (q * V[1:] + (1 - q) * V[:-1])
        if k > 0 and k % every == 0:
            V = np.maximum(V, pays(k))
    return V[0]


print(f"{bermudan_put(100, 100, 0.05, 0.20, 1.0, 400, 4):.4f}")`,
};

export const cells = { american, check, boundary, fit, exercise };
