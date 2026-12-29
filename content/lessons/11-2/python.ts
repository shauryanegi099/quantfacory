import type { Cell } from "@/lib/python/types";

const solve: Cell = {
  id: "11.2/solve",
  title: "Solve the equation backwards from expiry",
  prints: ["today at 100: value 10.448, slope 0.637, bend 0.0188", "clock -6.419 + bend 3.754 = -2.666", "interest on the money tied up: -2.661"],
  code: String.raw`import numpy as np

r, sigma, K, T = 0.05, 0.20, 100, 1.0
S = np.arange(0, 301.0)                 # share prices 0, 1, 2, ... 300

def solve(payoff, sigma=sigma, r=r, T=T, days=252):
    """One row of values for each trading day, today first, expiry last."""
    inner = int(np.ceil(1.2 * sigma**2 * S[-1]**2 * T / days))
    dt = T / (days * inner)             # small enough to be stable
    s = S[1:-1]                         # all prices except the two ends
    V = payoff(S).astype(float)         # at expiry the value is the payoff
    rows = [V]
    for day in range(days):
        V = V.copy()
        for _ in range(inner):
            slope = (V[2:] - V[:-2]) / 2
            bend = V[2:] - 2 * V[1:-1] + V[:-2]
            earned = sigma**2 * s**2 / 2 * bend
            interest = r * (V[1:-1] - s * slope)
            V[1:-1] += dt * (earned - interest)
            V[0] *= 1 - r * dt          # at price 0 only the interest is left
            V[-1] = 2 * V[-2] - V[-3]   # far up the curve is a straight line
        rows.append(V)
    return np.array(rows[::-1])

call = solve(lambda s: np.maximum(s - K, 0))
slopes = np.gradient(call, axis=1)      # shares to hold, for each day and price

V, slope = call[0, 100], slopes[0, 100]
bend = call[0, 101] - 2 * V + call[0, 99]
clock = (call[1, 100] - call[0, 100]) * 252
print(f"today at 100: value {V:.3f}, slope {slope:.3f}, bend {bend:.4f}")
earned = sigma**2 * 100**2 / 2 * bend
print(f"clock {clock:.3f} + bend {earned:.3f} = {clock + earned:.3f}")
print(f"interest on the money tied up: {r * (V - 100 * slope):.3f}")`,
};

const check: Cell = {
  id: "11.2/check",
  title: "Is it right, and does the copy pay?",
  prints: ["call: error -0.002", "put:  error -0.002", "All passed: True"],
  code: String.raw`# 1. Reference prices, computed separately: call 10.4506, put 5.5735
put = solve(lambda s: np.maximum(K - s, 0))
print(f"call: error {call[0, 100] - 10.4506:+.3f}")
print(f"put:  error {put[0, 100] - 5.5735:+.3f}")

# 2. Two solutions that we know: the share itself, and 1 paid for certain
share = solve(lambda s: s)
one = solve(lambda s: np.ones_like(s))
print(f"share: error {share[0, 100] - 100:+.6f}")
print(f"bank:  error {one[0, 100] - np.exp(-r * T):+.6f}")

# 3. Sell the call, hold the slope of the solution, and see what is left
def follow(n, mu=0.05, real=0.20, paths=4000, seed=112):
    """Result of each seller in today's money, with n swaps in the year."""
    rng = np.random.default_rng(seed=seed)
    dt = T / n
    s = np.full(paths, 100.0)
    worth = np.full(paths, call[0, 100])
    for i in range(n):
        shares = np.interp(s, S, slopes[i * 252 // n])
        bank = worth - shares * s                # the rest, or a loan
        z = rng.standard_normal(paths)
        s = s * np.exp((mu - real**2 / 2) * dt + real * np.sqrt(dt) * z)
        worth = shares * s + bank * np.exp(r * dt)
    return np.exp(-r * T) * (worth - np.maximum(s - K, 0))

left = follow(252)
off = left.mean() / (left.std() / np.sqrt(len(left)))
print(f"left over: {left.mean():+.3f} on average, {off:+.1f} standard errors")
print(f"spread {left.std():.2f}. A seller without the copy: 14.7")

passed = (abs(call[0, 100] - 10.4506) < 0.005 and abs(off) < 3
          and abs(left.std() - 0.42) < 0.03)     # 0.42: reference value
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "11.2/sensitivity",
  title: "What makes the copy miss?",
  prints: ["growth 25% a year", "volatility 25%"],
  code: String.raw`import matplotlib.pyplot as plt

print("what differs             average result   spread")
swaps = [4, 12, 21, 42, 84, 252]
spreads = []
for n in swaps:
    left = follow(n)
    spreads.append(left.std())
    print(f"{n:>4} swaps in the year  {left.mean():12.2f}  {left.std():9.2f}")

for name, change in {"growth 25% a year": {"mu": 0.25},
                     "volatility 15%": {"real": 0.15},
                     "volatility 25%": {"real": 0.25}}.items():
    left = follow(252, **change)
    print(f"{name:<22}  {left.mean():12.2f}  {left.std():9.2f}")

vols = np.arange(0.10, 0.31, 0.05)
means = [follow(252, real=v).mean() for v in vols]

fig, (a, b) = plt.subplots(1, 2, figsize=(9, 3.5))
a.loglog(swaps, spreads, "o", color="C1", label="4,000 sellers")
line = spreads[-1] * np.sqrt(252 / np.array(swaps))
a.loglog(swaps, line, color="C2", label="halves when swaps x 4")
a.set_xticks(swaps, [str(n) for n in swaps])
a.set_yticks([0.5, 1, 2, 3], ["0.5", "1", "2", "3"])
a.minorticks_off()
a.set_xlabel("Swaps in the year")
a.set_ylabel("Spread of the result")
a.legend()
b.plot(100 * vols, means, "o-", color="C0")
b.axhline(0, color="C4")
b.set_xlabel("Volatility of the share, % (priced with 20%)")
b.set_ylabel("Average result of the seller")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "11.2/fit",
  title: "One hedged year, with a volatility from the year before",
  prints: ["SYNTHETIC", "volatility of the past: 24.0%", "that day: share -9.0%, result +1.03"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    if len(prices) < 400:
        raise ValueError("This needs at least 400 daily prices.")
    prices = prices[-505:]
    print(f"Your file: the last {len(prices)} prices, one per trading day.")
else:
    # SYNTHETIC share, not a real market. One crash of 9% is put in by hand.
    maker = np.random.default_rng(seed=28)
    moves = 0.24 / np.sqrt(252) * maker.standard_normal(504)
    moves[400] = np.log(0.91)
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: volatility 24%, and one crash of 9%")

past = np.diff(np.log(prices[:-252]))           # known when the call is bought
vol = past.std(ddof=1) * np.sqrt(252)
error = 1.96 * vol / np.sqrt(2 * len(past))
s = 100 * prices[-253:] / prices[-253]          # the year of the hedge
print(f"volatility of the past: {vol:.1%} ± {error:.1%}")
low, V, high = [solve(lambda s: np.maximum(s - 100, 0), sigma=v)
                for v in (vol - error, vol, vol + error)]
print(f"so the call costs {V[0, 100]:.2f}, "
      f"or {low[0, 100]:.2f} to {high[0, 100]:.2f}")

def along(table):                               # read each day at its price
    return np.array([np.interp(p, S, row) for p, row in zip(s, table)])

value = along(V)
shares = along(np.gradient(V, axis=1))[:-1]
bank = value[:-1] - shares * s[:-1]
result = np.diff(value) - shares * np.diff(s) - bank * (np.exp(r / 252) - 1)
bends = along(np.gradient(np.gradient(V, axis=1), axis=1))[:-1]
typical = np.sqrt(2) * bends * s[:-1]**2 / 2 * vol**2 / 252

worst = np.argmax(np.abs(result))
print(f"hedged buyer, the whole year: {result.sum():+.2f}")
print(f"without its largest day:      {result.sum() - result[worst]:+.2f}")
print(f"that day: share {s[worst + 1] / s[worst] - 1:+.1%}, "
      f"result {result[worst]:+.2f}")

band = 2 * np.sqrt(np.cumsum(typical**2))
fig, ax = plt.subplots()
ax.fill_between(range(252), -band, band, color="C2", alpha=0.25,
                label="two standard deviations, if the model holds")
ax.plot(np.cumsum(result), color="C1", label="hedged buyer, total so far")
ax.axhline(0, color="C4")
ax.set_xlabel("Trading days")
ax.set_ylabel("Result per call")
ax.legend()
plt.show()`,
};

const portfolio: Cell = {
  id: "11.2/portfolio",
  title: "Your turn: run_portfolio",
  code: String.raw`import numpy as np

def run_portfolio(prices, shares, start, r, dt):
    """Final value of a self-financing portfolio of shares and bank.

    prices: n + 1 share prices, a time dt apart
    shares: n numbers. shares[i] is held while the price goes from
            prices[i] to prices[i + 1]
    start:  the money at the beginning. What is not in shares is in the
            bank, or is owed to it. In each step the bank account is
            multiplied by np.exp(r * dt).
    """
    raise NotImplementedError


print(run_portfolio([100, 110, 105], [0.5, 0.7], 10, 0.05, 1 / 12))`,
  check: String.raw`import numpy as np
P, H, start, r, dt = [100.0, 108.0, 97.0, 103.0], [0.6, 0.9, 0.3], 12.0, 0.06, 0.25
g = np.exp(r * dt)
out = run_portfolio(P, H, start, r, dt)
expect(out is not None, "run_portfolio gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number: the value at the end.")
out = float(np.ravel(out)[0])
def run(pay=True, growth=g, shift=0):
    bank, held = start, 0.0
    for i in range(3):
        if pay or i == 0:
            bank -= (H[i] - held) * P[i + shift]
        held = H[i]
        bank *= growth
    return bank + held * P[3]
true = run()
expect(not close(out, run(pay=False), 1e-6), "Only the first purchase was paid for. Each time the number of shares changes, the bank pays or receives the difference.")
expect(not close(out, run(growth=1.0), 1e-6), "The bank account earns no interest here. Multiply it by np.exp(r * dt) in each step.")
expect(not close(out, run(growth=1 + r * dt), 1e-6), "Nearly right. The bank grows by the factor np.exp(r * dt), not by 1 + r * dt.")
expect(not close(out, run(shift=1), 1e-6), "Shares are bought at the price where a step begins, prices[i]. You used the price at its end, which nobody knows yet.")
expect(not close(out, true - H[-1] * P[3], 1e-6), "That is only the bank account. Add the value of the shares at the last price.")
expect(not close(out, true - start * g**3, 1e-6), "The starting money is missing.")
expect(close(np.ravel(run_portfolio([100.0, 90.0], [0.0], 10.0, 0.0, 1.0))[0], 10, 1e-9), "Without shares and without interest, 10 must stay 10.")
expect(close(out, true, 1e-6), f"In the test the portfolio ends at {true:.4f}. Yours ends at {out:.4f}.")`,
  solution: String.raw`import numpy as np

def run_portfolio(prices, shares, start, r, dt):
    """Final value of a self-financing portfolio of shares and bank."""
    worth = start
    for i in range(len(shares)):
        bank = worth - shares[i] * prices[i]       # the swap adds nothing
        worth = shares[i] * prices[i + 1] + bank * np.exp(r * dt)
    return worth


print(run_portfolio([100, 110, 105], [0.5, 0.7], 10, 0.05, 1 / 12))`,
};

export const cells = { solve, check, sensitivity, fit, portfolio };
