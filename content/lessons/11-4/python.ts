import type { Cell } from "@/lib/python/types";

const solve: Cell = {
  id: "11.4/solve",
  title: "Payoff in, heat equation, price out",
  prints: ["read off at y = 4.6352", "u there      5.8580", "price        5.5723", "call by parity: 10.4494"],
  code: String.raw`import numpy as np

S0, K, r, sigma, T = 100, 100, 0.05, 0.20, 1.0
D = sigma**2 / 2                             # diffusivity of the log price

def heat(u, lam, steps):
    """Each step moves every point towards the mean of its neighbours."""
    u = u.copy()
    for _ in range(steps):
        u[1:-1] += lam * (u[:-2] - 2 * u[1:-1] + u[2:])
    return u

def price(payoff, dy=0.01, lam=0.25, width=7, show=False):
    y0 = np.log(S0) + (r - D) * T            # changes 2 and 4
    half = int(np.ceil(width * sigma * np.sqrt(T) / dy))
    y = y0 + dy * np.arange(-half, half + 1)
    steps = int(np.ceil(D * T / (lam * dy**2) - 1e-9))
    lam = D * T / (steps * dy**2)            # so that the last step ends at T
    u = heat(payoff(np.exp(y)), lam, steps)
    V = np.exp(-r * T) * u[half]             # undo change 3
    if show:
        print(f"{len(y)} points, {steps} steps, lam = {lam:.3f}")
        print(f"read off at y = {y0:.4f}, a share price of {np.exp(y0):.2f}")
        print(f"u there     {u[half]:7.4f}")
        print(f"price       {V:7.4f}")
    return V

put = lambda S: np.maximum(K - S, 0)
call = lambda S: np.maximum(S - K, 0)
P = price(put, show=True)
print(f"call by parity: {P + S0 - K * np.exp(-r * T):.4f}")`,
};

const check: Cell = {
  id: "11.4/check",
  title: "Known prices, and an error that shrinks by four",
  prints: ["All passed: True"],
  code: String.raw`# Prices computed separately, and two that need no model
known = {"call": (call, 10.4506), "put": (put, 5.5735),
         "the share itself": (lambda S: S, 100),
         "100 for certain": (lambda S: 0 * S + 100, 100 * np.exp(-r * T))}
ok = []
print("claim                 heat eq.   known")
for name, (payoff, value) in known.items():
    V = price(payoff)
    ok.append(abs(V - value) < 0.002)
    print(f"{name:<20}{V:10.4f}{value:9.4f}")

# A smooth claim: it pays the share price squared, divided by 100.
# The average of a lognormal gives 100 exp((r + sigma^2) T).
square, exact = lambda S: S**2 / 100, 100 * np.exp((r + sigma**2) * T)
errors = [price(square, dy=dy) - exact for dy in (0.04, 0.02, 0.01, 0.005)]
print(f"\nsquared share, exact {exact:.4f}")
for dy, e in zip((0.04, 0.02, 0.01, 0.005), errors):
    print(f"dy = {dy:.3f}   error {e:+.6f}")
ratios = [a / b for a, b in zip(errors, errors[1:])]
print("each error is", ", ".join(f"{x:.2f}" for x in ratios), "times the next")
print("All passed:", all(ok) and all(abs(x - 4) < 0.2 for x in ratios))`,
};

const sensitivity: Cell = {
  id: "11.4/sensitivity",
  title: "The step, and the edge",
  prints: ["0.52       10.3756", "0.55    -3874.0500", "3 spreads         10.4482", "200 steps, lam = 1.00: 2.112e+93"],
  code: String.raw`import matplotlib.pyplot as plt

print("lam      call          width of the grid      call")
widths = [1, 2, 3, 4, 7]
for lam, width in zip([0.25, 0.50, 0.51, 0.52, 0.55], widths):
    print(f"{lam:.2f}{price(call, dy=0.02, lam=lam):14.4f}"
          f"{width:12} spreads{price(call, width=width):16.4f}")

print("\nA finer price grid with the same number of time steps:")
for dy in (0.02, 0.01):
    lam = D * T / (200 * dy**2)
    print(f"dy = {dy:.2f}, 200 steps, lam = {lam:.2f}:"
          f" {price(call, dy=dy, lam=lam):.4g}")

dy = 0.02
y = np.arange(-1.0, 1.0 + dy / 2, dy)
start = np.maximum(10 - np.abs(100 * np.exp(y) - 100), 0)
fig, (a, b) = plt.subplots(1, 2, figsize=(9, 3.5), sharey=True)
for ax, lam in ((a, 0.45), (b, 0.55)):
    ax.plot(100 * np.exp(y), start, color="0.6", label="payoff")
    ax.plot(100 * np.exp(y), heat(start, lam, 24), color="C0",
            label="after 24 steps")
    ax.set_xlim(70, 135)
    ax.set_xlabel("Share price")
    ax.set_title(f"lam = {lam}")
    ax.legend()
a.set_ylabel("u")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "11.4/fit",
  title: "Do log prices spread like heat?",
  prints: ["SYNTHETIC", "1    5040      1.38%      1.38%         1.19%", "63      80     10.45%     10.96%         0.00%"],
  code: String.raw`import os
import matplotlib.pyplot as plt
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    print(f"Your file: {len(prices):,} prices, one per trading day.")
else:
    # SYNTHETIC share, not a real market: calm and wild days in turn
    maker = np.random.default_rng(seed=11)
    wild = np.zeros(5040, dtype=bool)
    for i in range(1, 5040):
        wild[i] = (not wild[i - 1]) if maker.random() < 0.06 else wild[i - 1]
    moves = np.where(wild, 0.018, 0.007) * maker.standard_normal(5040)
    prices = 100 * np.exp(np.concatenate([[0], np.cumsum(moves)]))
    print("SYNTHETIC share: calm days of 0.7%, wild days of 1.8%")

logs = np.log(prices)
daily = np.diff(logs).std()
yearly = daily * np.sqrt(252)
print(f"D = {yearly**2 / 2:.4f} a year, volatility {yearly:.1%}")
print("days  blocks   measured   heat eq.   beyond 3 spreads")
rows = []
for days in (1, 5, 21, 63):
    x = np.diff(logs[::days])
    sd, theory = x.std(), daily * np.sqrt(days)
    far = np.mean(np.abs(x - x.mean()) > 3 * theory)
    rows.append((days, sd, sd / np.sqrt(2 * len(x))))
    print(f"{days:4}{len(x):8}{sd:11.2%}{theory:11.2%}{far:14.2%}")
print("The heat equation expects 0.27% beyond 3 spreads.")

days, sd, error = np.array(rows).T
fig, ax = plt.subplots()
line = np.linspace(1, 70, 200)
ax.plot(line, 100 * daily * np.sqrt(line), color="C2", label="heat equation")
ax.errorbar(days, 100 * sd, yerr=196 * error, fmt="o", color="C1",
            label="measured")
ax.set_xlabel("Trading days")
ax.set_ylabel("Spread of the log price, %")
ax.legend()
plt.show()`,
};

const undo: Cell = {
  id: "11.4/undo",
  title: "Your turn: price_from_heat",
  code: String.raw`import numpy as np

def price_from_heat(u, y, S, tau, r, sigma):
    """Turn a solution of the heat equation back into an option price.

    u:   temperatures at time tau, one for each point of the grid y
    y:   the grid, y = log(S) + (r - sigma**2 / 2) * tau
    S:   today's share price
    tau: the time left, in years
    Use np.interp(point, y, u) to read u between two grid points.
    """
    raise NotImplementedError


# One year of heat, started from the payoff of a put with strike 100
y = np.linspace(2.5, 6.5, 401)
u = np.maximum(100 - np.exp(y), 0)
for _ in range(800):
    u[1:-1] += 0.25 * (u[:-2] - 2 * u[1:-1] + u[2:])
for S in (90, 100, 110):
    print(S, price_from_heat(u, y, S, 1.0, 0.05, 0.20))`,
  check: String.raw`import numpy as np
g = np.linspace(1.0, 8.0, 701)
f = 40 + 25 * np.sin(1.3 * g) + 3 * g**2
S, tau, r, sigma = 73.0, 0.6, 0.07, 0.35
m = r - sigma**2 / 2
at = lambda p: float(np.interp(p, g, f))
true = np.exp(-r * tau) * at(np.log(S) + m * tau)
out = price_from_heat(f, g, S, tau, r, sigma)
expect(out is not None, "price_from_heat gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one number, the price at the share price S.")
out = float(np.ravel(out)[0])
expect(np.isfinite(out), "The result is not a number. Which point did you read off?")
expect(not close(out, at(np.log(S) + m * tau), 1e-9), "You read u at the right point. One change is still missing: the interest.")
expect(not close(out, np.exp(-r * tau) * at(np.log(S)), 1e-9), "You read u at log(S). The coordinate y has also moved with the drift.")
expect(not close(out, at(np.log(S)), 1e-9), "This undoes only the logarithm. The drift and the interest are still missing.")
expect(not close(out, np.exp(-r * tau) * at(np.log(S) - m * tau), 1e-9), "The drift goes the other way: y = log(S) + (r - sigma**2 / 2) * tau.")
expect(not close(out, np.exp(-r * tau) * at(np.log(S) + r * tau), 1e-9), "The log price drifts at r - sigma**2 / 2, not at r.")
expect(not close(out, np.exp(-r * tau) * at(np.log(S) + (r + sigma**2 / 2) * tau), 1e-9), "Check the sign in front of sigma**2 / 2.")
expect(not close(out, np.exp(-r * tau) * at(np.log(S) + m), 1e-9), "The drift has to be multiplied by the time left.")
expect(not close(out, np.exp(r * tau) * at(np.log(S) + m * tau), 1e-9), "A price is smaller than the average payoff. Check the sign in the exponent of the discount factor.")
expect(not close(out, np.exp(-r * tau) * at(S), 1e-9) and not close(out, np.exp(-r * tau) * at(S * np.exp(m * tau)), 1e-9), "The grid y holds logarithms of prices. Take the logarithm of S first.")
expect(close(out, true, 1e-9), f"For the test temperatures the answer is {true:.4f}. Yours is {out:.4f}.")`,
  solution: String.raw`import numpy as np

def price_from_heat(u, y, S, tau, r, sigma):
    """Turn a solution of the heat equation back into an option price."""
    point = np.log(S) + (r - sigma**2 / 2) * tau
    return np.exp(-r * tau) * np.interp(point, y, u)


# One year of heat, started from the payoff of a put with strike 100
y = np.linspace(2.5, 6.5, 401)
u = np.maximum(100 - np.exp(y), 0)
for _ in range(800):
    u[1:-1] += 0.25 * (u[:-2] - 2 * u[1:-1] + u[2:])
for S in (90, 100, 110):
    print(S, price_from_heat(u, y, S, 1.0, 0.05, 0.20))`,
};

export const cells = { solve, check, sensitivity, fit, undo };
