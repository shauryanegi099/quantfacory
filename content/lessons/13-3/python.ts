import type { Cell } from "@/lib/python/types";

const law: Cell = {
  id: "13.3/law",
  title: "How far does an average move?",
  prints: ["     12    12.27%    1.62%       5.940", "every moment: 5.5468"],
  code: String.raw`import numpy as np

S0, K, r, sigma, T = 100.0, 100.0, 0.05, 0.20, 1.0


def average_law(t, sigma=sigma):
    """Centre and spread of the log of the geometric average, from today's
    price. t holds the dates in years."""
    together = np.minimum.outer(t, t)             # time that two dates share
    centre = (r - sigma**2 / 2) * t.mean()
    return centre, sigma * np.sqrt(together.mean())


z = np.linspace(-8, 8, 20_001)                    # outcomes of a normal number
bell = np.exp(-z**2 / 2) / np.exp(-z**2 / 2).sum()


def geometric_call(t, sigma=sigma, K=K):
    """The payoff, averaged over the grid of outcomes under Q."""
    centre, spread = average_law(t, sigma)
    G = S0 * np.exp(centre + spread * z)
    return np.exp(-r * T) * np.sum(bell * np.maximum(G - K, 0))


print("  dates    spread   centre   geometric call")
for n in (1, 2, 4, 12, 52, 252):
    t = np.arange(1, n + 1) / n
    centre, spread = average_law(t)
    print(f"{n:>7}{spread:>10.2%}{centre:>9.2%}{geometric_call(t):>12.3f}")
print("Average over every moment: 5.5468 (reference value of this site)")`,
};

const price: Cell = {
  id: "13.3/price",
  title: "The average that people really use",
  prints: ["payoff itself", "neighbour + gap", "between 5.940 and 6.273"],
  code: String.raw`months = np.arange(1, 13) / 12


def simulate(t, n, seed, sigma=sigma):
    """Prices under Q on the dates t, one path per row."""
    rng = np.random.default_rng(seed)
    dt = np.diff(t, prepend=0)
    noise = sigma * np.sqrt(dt) * rng.normal(size=(n, len(t)))
    return S0 * np.exp(np.cumsum((r - sigma**2 / 2) * dt + noise, axis=1))


def average_call(t, n=20_000, seed=133, sigma=sigma, K=K):
    """Call on the arithmetic average: the neighbour's known price plus the
    average gap between the two payoffs. Gives price and 95% range."""
    p = simulate(t, n, seed, sigma)
    A, G = p.mean(axis=1), np.exp(np.log(p).mean(axis=1))
    gap = np.exp(-r * T) * (np.maximum(A - K, 0) - np.maximum(G - K, 0))
    return geometric_call(t, sigma, K) + gap.mean(), 1.96 * gap.std() / np.sqrt(n)


p = simulate(months, 20_000, seed=133)
pay = np.exp(-r * T) * np.maximum(p.mean(axis=1) - K, 0)
half = 1.96 * pay.std() / np.sqrt(len(pay))
print(f"payoff itself:   {pay.mean():.3f} ± {half:.3f}")
value, half = average_call(months)
print(f"neighbour + gap: {value:.3f} ± {half:.3f}")

# Two numbers without any path. The price must lie between them
low = geometric_call(months)
centre, spread = average_law(months)
mean_A = S0 * np.exp(r * months).mean()
mean_G = S0 * np.exp(centre + spread**2 / 2)
high = low + np.exp(-r * T) * (mean_A - mean_G)
print(f"between {low:.3f} and {high:.3f}")`,
};

const check: Cell = {
  id: "13.3/check",
  title: "Two dates without any randomness",
  prints: ["one date", "two dates", "All passed: True"],
  code: String.raw`# Two dates need two normal numbers. A grid over both is an exact answer.
u = np.linspace(-7, 7, 1401)
w = np.exp(-u**2 / 2)
w = w / w.sum()
nu, step = (r - sigma**2 / 2) / 2, sigma * np.sqrt(0.5)
first = S0 * np.exp(nu + step * u)[:, None]               # after six months
last = first * np.exp(nu + step * u)[None, :]             # after a year
exact = np.exp(-r * T) * w @ np.maximum((first + last) / 2 - K, 0) @ w

halves = np.array([0.5, 1.0])
one, _ = average_call(np.array([1.0]))
two, half = average_call(halves)
print(f"one date:  {one:.4f}   ordinary call: 10.4506")
print(f"two dates: {two:.4f} ± {half:.4f}   grid: {exact:.4f}")

A, G = p.mean(axis=1), np.exp(np.log(p).mean(axis=1))
print(f"spread of log G: {np.log(G).std():.2%}   table: {spread:.2%}")
print(f"smallest A - G on 20,000 paths: {(A - G).min():.3f}")
tests = [abs(one - 10.4506) < 1e-3, abs(two - exact) < 1.5 * half,
         abs(np.log(G).std() - spread) < 0.002, (A >= G).all(),
         low < value < high]
print("All passed:", bool(all(tests)))`,
};

const sensitivity: Cell = {
  id: "13.3/sensitivity",
  title: "Which dates, which volatility",
  prints: ["all 12", "last 3", "only the last"],
  code: String.raw`import matplotlib.pyplot as plt

print("month ends in the average    spread   price  vol +1 point")
for name, m in (("all 12", 12), ("last 6", 6), ("last 3", 3),
                ("only the last", 1)):
    t = months[-m:]
    base = average_call(t)[0]
    up = average_call(t, sigma=sigma + 0.01)[0]
    print(f"{name:<27}{average_law(t)[1]:>8.1%}{base:>8.2f}{up - base:>14.2f}")

fig, (left, right) = plt.subplots(1, 2, figsize=(9.5, 3.6))
strikes = np.arange(80, 121, 5)
for m, color, name in ((1, "C1", "last price"), (6, "C2", "last 6 month ends"),
                       (12, "C0", "all 12 month ends")):
    prices = [average_call(months[-m:], 5_000, K=k)[0] for k in strikes]
    left.plot(strikes, prices, color=color, label=name)
left.set_xlabel("Strike")
left.set_ylabel("Price of the call")
left.legend()

counts = np.array([1, 2, 3, 4, 6, 12, 26, 52, 126, 252])
spreads = [average_law(np.arange(1, n + 1) / n)[1] for n in counts]
right.plot(counts, 100 * np.array(spreads), "o-", label="prices of one share")
right.plot(counts, 20 / np.sqrt(counts), color="C4", label="independent numbers")
right.axhline(20 / np.sqrt(3), color="C2", linestyle="--", label="20 / √3")
right.set_xscale("log")
right.set_xlabel("Dates in the year")
right.set_ylabel("Spread of the average, %")
right.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "13.3/fit",
  title: "One yearly volatility, two different years",
  prints: ["SYNTHETIC", "calm first", "loud first"],
  code: String.raw`# SYNTHETIC closes, not a real market. In each year the volatility changes
# after six months, from 26% to 11% or the other way round.
maker = np.random.default_rng(seed=1339)
loud, calm = 0.26, 0.11
z_days = maker.standard_normal(252)
days = np.arange(1, 253) / 252
at = np.round(months * 252).astype(int) - 1           # the month ends

print("SYNTHETIC closes of one year, used twice")
print(f"{'':<12}{'whole year':>11}{'halves':>17}{'last price':>12}{'average':>9}")
for name, first, second in (("loud first", loud, calm),
                            ("calm first", calm, loud)):
    daily = np.where(days <= 0.5, first, second) / np.sqrt(252) * z_days
    whole = np.sqrt(252 * np.mean(daily**2))
    v1, v2 = (np.sqrt(252 * np.mean(h**2)) for h in np.split(daily, 2))

    # Variance collected up to each day, from the two measured halves
    variance = np.cumsum(np.where(days <= 0.5, v1, v2)**2 / 252)
    rng = np.random.default_rng(seed=134)
    noise = np.diff(variance[at], prepend=0)
    log_price = np.cumsum(np.sqrt(noise) * rng.normal(size=(40_000, 12)), axis=1)
    paths = S0 * np.exp(r * months - variance[at] / 2 + log_price)
    last = np.exp(-r * T) * np.maximum(paths[:, -1] - K, 0).mean()
    mean = np.exp(-r * T) * np.maximum(paths.mean(axis=1) - K, 0).mean()
    print(f"{name:<12}{whole:>11.1%}{v1:>9.1%},{v2:>6.1%}"
          f"{last:>12.2f}{mean:>9.2f}")
flat = average_call(months, sigma=whole)[0]
print(f"With one volatility of {whole:.1%} for the whole year the average "
      f"call costs {flat:.2f}.")`,
};

const exercise: Cell = {
  id: "13.3/exercise",
  title: "Your turn: in_mid_life",
  code: String.raw`import numpy as np


def in_mid_life(known, n, K):
    """A call with strike K on the average of n prices. The prices in the
    list 'known' are fixed already, and there are fewer than n of them.
    What is left is a number of calls with a new strike on the average of
    the OTHER prices. Give back that number and the new strike."""
    raise NotImplementedError


number, strike = in_mid_life([110, 130, 115], 4, 100)
print(f"{number:.2f} calls with strike {strike:.1f}")`,
  check: String.raw`out = in_mid_life([110, 130, 115], 4, 100)
expect(out is not None, "in_mid_life gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two things: the number of calls and the new strike.")
number, strike = [float(v) for v in out]
expect(not close(number, 0.75, 1e-9), "That is the share of the prices that are KNOWN. You need the share that is still open.")
expect(close(number, 0.25, 1e-9), f"One of four prices is open, so the number is 0.25. Yours is {number:.4f}.")
expect(not close(strike, 100, 1e-9), "The strike has to change. The known prices have used up a part of it.")
expect(not close(strike, 11.25, 1e-9), "You subtracted the known sum divided by n from K. Divide by the share that is open too.")
expect(close(strike, 45, 1e-9), f"The four prices must add up to 400. 355 are there, so 45 are missing. Yours is {strike:.4f}.")
number, strike = [float(v) for v in in_mid_life([90, 94], 6, 98)]
expect(close(number, 4 / 6, 1e-9) and close(strike, 101, 1e-9), "Wrong with other numbers. Use n, K and the length of the list.")
number, strike = [float(v) for v in in_mid_life([], 12, 100)]
expect(close(number, 1, 1e-9) and close(strike, 100, 1e-9), "With an empty list nothing has happened yet: one call with the old strike.")
number, strike = [float(v) for v in in_mid_life([150, 160, 170], 4, 100)]
expect(strike < 0, "The strike may become negative. Then the call is certain to pay. Do not cut it off at 0.")`,
  solution: String.raw`import numpy as np


def in_mid_life(known, n, K):
    """What is left of a call on the average of n prices."""
    open_dates = n - len(known)
    return open_dates / n, (n * K - sum(known)) / open_dates


number, strike = in_mid_life([110, 130, 115], 4, 100)
print(f"{number:.2f} calls with strike {strike:.1f}")`,
};

export const cells = { law, price, check, sensitivity, fit, exercise };
