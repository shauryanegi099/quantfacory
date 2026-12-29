import type { Cell } from "@/lib/python/types";

const clock: Cell = {
  id: "12.2/clock",
  title: "Theta from prices, and its two parts",
  prints: ["call, share at 100      -6.41     -3.75     -2.66", "put, share at 60         4.51     -0.21      4.72"],
  code: String.raw`import numpy as np

r, sigma, K = 0.05, 0.20, 100
z = np.linspace(-8, 8, 20_001)                  # outcomes of one normal draw
weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi) * (z[1] - z[0])

def value(S, T, kind="call", r=r, sigma=sigma):
    """The average payoff under Q, brought back to today."""
    end = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    payoff = np.maximum(end - K if kind == "call" else K - end, 0)
    return np.exp(-r * T) * np.sum(payoff * weight)

def greeks(S, T, kind="call", r=r, sigma=sigma):
    """Delta, gamma and theta (per year), as differences of values."""
    h, d = 0.05 * S * sigma * np.sqrt(T), T / 200
    f = lambda s, life: value(s, life, kind, r, sigma)
    low, mid, high = f(S - h, T), f(S, T), f(S + h, T)
    delta = (high - low) / (2 * h)
    gamma = (high - 2 * mid + low) / h**2
    theta = (f(S, T - d) - f(S, T + d)) / (2 * d)    # less time left
    return delta, gamma, theta

print("in a year               theta      rent   interest")
for kind, S in (("call", 100), ("put", 100), ("put", 60)):
    delta, gamma, theta = greeks(S, 1, kind)
    rent = -sigma**2 * S**2 * gamma / 2
    interest = r * (value(S, 1, kind) - S * delta)
    name = f"{kind}, share at {S}"
    print(f"{name:<20}{theta:9.2f} {rent:9.2f} {interest:9.2f}")`,
};

const check: Cell = {
  id: "12.2/check",
  title: "One day of a hedged owner, priced again",
  prints: ["still       -14.9       -14.9", "days with a loss: 68%", "All passed: True"],
  code: String.raw`day = 1 / 252
delta, gamma, theta = greeks(100, 1)
V = value(100, 1)

def owner(move, later):
    """1,000 calls, short delta shares, the rest in the bank. For one day."""
    bank = delta * 100 - V
    shares = -delta * 100 * move
    return 1000 * (later - V + shares + bank * (np.exp(r * day) - 1))

def by_rule(move):
    return 1000 * gamma * 100**2 / 2 * (move**2 - sigma**2 * day)

print("move     priced again   by the rule")
for move in (0, 0.006, sigma * np.sqrt(day), 0.03, -0.03, -0.10):
    exact = owner(move, value(100 * (1 + move), 1 - day))
    name = "still" if move == 0 else f"{move:+.1%}"
    print(f"{name:<8}{exact:9.1f}   {by_rule(move):9.1f}")

# 100,000 days of a share that grows by 8% a year with 20% volatility
rng = np.random.default_rng(seed=122)
draws = rng.standard_normal(100_000)
moves = np.exp((0.08 - sigma**2 / 2) * day + sigma * np.sqrt(day) * draws) - 1
grid = np.arange(90, 111, 0.1)
curve = np.array([value(s, 1 - day) for s in grid])
results = owner(moves, np.interp(100 * (1 + moves), grid, curve))
error = results.std() / np.sqrt(len(results))
print(f"average day: {results.mean():+.2f} ± {error:.2f}")
print(f"days with a loss: {np.mean(results < 0):.0%}")
print("All passed:", bool(abs(results.mean()) < 4 * error
                          and abs(np.mean(results < 0) - 0.683) < 0.01))`,
};

const sensitivity: Cell = {
  id: "12.2/sensitivity",
  title: "Where is the rent high?",
  prints: ["1 week          143.7       114.0        1.26%", "half of the value is left after 9 months: 0.50"],
  code: String.raw`import matplotlib.pyplot as plt

print("1,000 calls at the strike")
print("time left       gamma    rent/day   break-even")
lives = {"1 year": 1, "3 months": 1 / 4, "1 month": 1 / 12, "1 week": 1 / 52}
for name, T in lives.items():
    _, gamma, _ = greeks(100, T)
    rent = 1000 * sigma**2 * 100**2 * gamma / 2 * day
    even = np.sqrt(rent / (1000 * gamma / 2)) / 100
    print(f"{name:<12}{gamma * 1000:9.1f}   {rent:9.1f}    {even:9.2%}")
print()
for vol in (0.10, 0.20, 0.40):
    _, gamma, _ = greeks(100, 1, sigma=vol)
    rent = 1000 * vol**2 * 100**2 * gamma / 2 * day
    print(f"volatility {vol:.0%}, 1 year: rent {rent:4.1f}, "
          f"break-even {vol * np.sqrt(day):.2%}")

# the value while the share stands still, without interest
left = np.linspace(1, 0.01, 60)
at_strike = np.array([value(100, T, r=0) for T in left])
below = np.array([value(80, T, r=0) for T in left])
half = value(100, 0.25, r=0) / value(100, 1, r=0)
print(f"\nhalf of the value is left after 9 months: {half:.2f}")

fig, ax = plt.subplots()
ax.plot(12 * (1 - left), at_strike / at_strike[0], color="C1",
        label="share at the strike")
ax.plot(12 * (1 - left), below / below[0], color="C0",
        label="share 20% below the strike")
ax.plot([0, 12], [1, 0], color="C4", ls="--", label="evenly")
ax.set_xlabel("Months that have passed")
ax.set_ylabel("Part of the call's value that is left")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "12.2/fit",
  title: "A year of rent, and what came in for it",
  prints: ["SYNTHETIC", "break-even move from the first year: 1.40%", "1.53 ± 0.38"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    if len(prices) < 400:
        raise ValueError("This needs at least 400 daily prices.")
    prices = prices[-505:]
    print(f"Your file: the last {len(prices)} prices, one per trading day.")
else:
    # SYNTHETIC share: volatility 24% in the first year, 27% in the second
    maker = np.random.default_rng(seed=11)
    vols = np.repeat([0.24, 0.27], 252)
    moves = vols / np.sqrt(252) * maker.standard_normal(504)
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: volatility 24%, and 27% in the second year")

moves = np.diff(np.log(prices))
first, second = moves[:-252], moves[-252:]
even = first.std(ddof=1)                        # one typical day
print(f"break-even move from the first year: {even:.2%}")

lost = np.mean(np.abs(second) < even)
ratio = np.mean(second**2) / even**2
error = 1.96 * ratio * np.sqrt(2 / len(first) + 2 / len(second))
print(f"second year: {lost:.0%} of the days lose")
print(f"money in for 1 of rent: {ratio:.2f} ± {error:.2f}")

cash_gamma = 200_000                            # S squared times gamma
rent = cash_gamma / 2 * even**2
result = cash_gamma / 2 * second**2 - rent
print(f"an owner with cash gamma {cash_gamma:,}: rent {rent:.1f} a day,")
print(f"  whole year {result.sum():+,.0f}, "
      f"without the best five days {np.sort(result)[:-5].sum():+,.0f}")`,
};

const hedged: Cell = {
  id: "12.2/hedged",
  title: "Your turn: the day of a hedged owner",
  code: String.raw`import numpy as np

def hedged_day(V0, V1, delta, S0, S1, r, dt):
    """Result of one step for the owner of one option.

    V0, V1: value of the option at the start and at the end
    delta:  shares sold short against it, at the price S0
    S0, S1: share price at the start and at the end
    At the start the owner pays V0 and receives the money for the short
    shares. The difference is in the bank (or owed) and earns r for dt years.
    """
    raise NotImplementedError


# the call of the lesson, on a day on which nothing moves
print(hedged_day(10.4506, 10.4251, 0.6368, 100, 100, 0.05, 1 / 252))`,
  check: String.raw`import numpy as np
V0, V1, d, S0, S1, r, dt = 7.0, 8.1, 0.55, 90.0, 92.5, 0.06, 0.1
out = hedged_day(V0, V1, d, S0, S1, r, dt)
expect(out is not None, "hedged_day gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number.")
out = float(np.ravel(out)[0])
bank = d * S0 - V0
gain = V1 - V0 - d * (S1 - S0)
true = gain + bank * (np.exp(r * dt) - 1)
expect(not close(out, gain, 1e-6), "The money in the bank earns interest too. It is delta times S0, less V0.")
expect(not close(out, V1 - V0 + d * (S1 - S0) + bank * (np.exp(r * dt) - 1), 1e-6), "The shares are sold short. They lose when the price rises.")
expect(not close(out, gain - bank * (np.exp(r * dt) - 1), 1e-6), "The sign of the interest. The short sale brings in more than the option costs, so the bank pays you.")
expect(not close(out, gain + bank * np.exp(r * dt), 1e-6), "Count only the interest on the bank account, not the account itself.")
expect(not close(out, gain + d * S0 * (np.exp(r * dt) - 1), 1e-6), "The option had to be paid for. The bank account is delta times S0, less V0.")
expect(close(out, true, 1e-3), f"In the test the result is {true:.4f}. Yours is {out:.4f}.")
expect(close(float(np.ravel(hedged_day(5.0, 5.0, 0.0, 80.0, 85.0, 0.0, 1.0))[0]), 0, 1e-9), "Without shares, without interest and with a constant value, the result must be 0.")`,
  solution: String.raw`import numpy as np

def hedged_day(V0, V1, delta, S0, S1, r, dt):
    """Result of one step for the owner of one option."""
    option = V1 - V0
    shares = -delta * (S1 - S0)
    bank = (delta * S0 - V0) * (np.exp(r * dt) - 1)
    return option + shares + bank


print(hedged_day(10.4506, 10.4251, 0.6368, 100, 100, 0.05, 1 / 252))`,
};

export const cells = { clock, check, sensitivity, fit, hedged };
