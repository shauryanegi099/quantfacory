import type { Cell } from "@/lib/python/types";

const nudge: Cell = {
  id: "23.5/nudge",
  title: "Nudge the path at one moment",
  prints: ["Nudge at", "Largest price"],
  code: String.raw`import numpy as np

S0, r, sigma, T = 100.0, 0.02, 0.2, 1.0           # price, rate, volatility, years
m = 252
dt = T / m
clock = np.linspace(0, T, m + 1)

def path(dB):
    """Share price on the grid, from the small moves of the Brownian motion."""
    B = np.concatenate([[0.0], np.cumsum(dB)])
    return S0 * np.exp((r - sigma**2 / 2) * clock + sigma * B)

def average(S):
    return np.sum((S[1:] + S[:-1]) / 2) * dt / T

rng = np.random.default_rng(seed=235)
dB = np.sqrt(dt) * rng.standard_normal(m)
S = path(dB)
eps = 1e-5
print("One push of the Brownian motion is a little stronger. Change per unit:")
print("            last price      average price    largest price")
print("Nudge at   seen  formula    seen  formula    seen  formula")
for i in (0, 63, 126, 189, 251):
    more = dB.copy()
    more[i] += eps
    N = path(more)
    rest = np.sum((S[i + 1:-1] + S[i + 2:]) / 2) * dt + S[i + 1] * dt / 2
    rule = (sigma * S[-1], sigma * rest / T, sigma * S.max() * (S.argmax() > i))
    seen = [(f(N) - f(S)) / eps for f in (lambda q: q[-1], average, np.max)]
    print(f"{clock[i]:6.2f} " + "  ".join(f"{a:7.2f} {b:7.2f} "
                                          for a, b in zip(seen, rule)))
print(f"Largest price reached at {clock[S.argmax()]:.2f} years")`,
};

const weights: Cell = {
  id: "23.5/weights",
  title: "Three ways to the delta of a bet on an average",
  prints: ["Steps", "whole path"],
  code: String.raw`K = 100.0                                 # pays 100 if the average ends above K

def simulate(m, n, g, S0=S0, sigma=sigma, T=T):
    """Last price, sum of price times time, and the first random number."""
    dt = T / m
    S, A, first = np.full(n, S0), np.zeros(n), None
    for i in range(m):
        z = g.standard_normal(n)
        first = z if i == 0 else first
        new = S * np.exp((r - sigma**2 / 2) * dt + sigma * np.sqrt(dt) * z)
        A += dt * (S + new) / 2
        S = new
    return S, A, first

def path_weight(S, A, S0=S0, sigma=sigma):
    """Weight for the delta of any payoff of the average, from the whole path."""
    return 2 * ((S - S0) / A - r) / (sigma**2 * S0) + 1 / S0

def bet(A, T=T):
    return 100.0 * (A / T > K)

n, disc = 40_000, np.exp(-r * T)
print("Delta of the bet, and its error (one spread of the estimate)")
print("Steps      bump of 1      first step only       whole path")
for m_ in (25, 100, 400):
    S, A, first = simulate(m_, n, np.random.default_rng(seed=1))
    X = disc * bet(A)
    up = simulate(m_, n, np.random.default_rng(seed=1), S0=S0 + 1)[1]
    down = simulate(m_, n, np.random.default_rng(seed=1), S0=S0 - 1)[1]
    ways = (disc * (bet(up) - bet(down)) / 2,
            X * first / (S0 * sigma * np.sqrt(T / m_)),      # knows only step 1
            X * path_weight(S, A))
    print(f"{m_:5d} " + "  ".join(f"{w.mean():7.2f} ± {w.std() / n**0.5:4.2f}  "
                                  for w in ways))`,
};

const check: Cell = {
  id: "23.5/check",
  title: "Three tests",
  prints: ["Trade", "Copy", "All passed: True"],
  code: String.raw`g = np.random.default_rng(seed=3)
n_, m_ = 40_000, 100
h = T / m_

# Test 1: average of F times a gain = average of the derivative times the position
B, gain, both = np.zeros(n_), np.zeros(n_), np.zeros(n_)
for i in range(m_):
    step = np.sqrt(h) * g.standard_normal(n_)
    u = np.cos(B)                              # a position that sees the past
    gain += u * step
    both += u * h
    B += step
left, right = np.exp(B) * gain, np.exp(B) * both    # F = exp(B_T), D_t F = F
gap = (left - right).mean()
error = (left - right).std() / n_**0.5
print(f"Trade a derivative for an integral: {left.mean():.3f} and "
      f"{right.mean():.3f}, gap {gap:.3f} ± {error:.3f}")

# Test 2: hold the share for the part of the time that is left. Rate 0.
S, A, V = np.full(n_, S0), np.zeros(n_), np.full(n_, S0)
for i in range(m_):
    z = g.standard_normal(n_)
    new = S * np.exp(-sigma**2 / 2 * h + sigma * np.sqrt(h) * z)
    A += h * (S + new) / 2
    V += (1 - (i + 0.5) * h / T) * (new - S)
    S = new
rest = (A / T - V).std()
print(f"Copy of the average price: spread {(A / T).std():.2f}, "
      f"left after trading {rest:.4f}")

# Test 3: a call on the average has no jump, so a bump is right for it
S, A, _ = simulate(52, 100_000, np.random.default_rng(seed=5))
call = disc * np.maximum(A / T - K, 0) * path_weight(S, A)
one = disc * np.maximum(A / T - K, 0)
two = disc * np.maximum(1.001 * A / T - K, 0)       # start 0.1% higher
bump = (two - one) / (0.001 * S0)
off = (call - bump).std() / call.size**0.5
print(f"Delta of the call on the average: {call.mean():.3f} by weights, "
      f"{bump.mean():.3f} by a bump, ± {off:.3f}")
print("All passed:", bool(abs(gap) < 4 * error and rest < 0.001
                          and abs(call.mean() - bump.mean()) < 4 * off))`,
};

const sensitivity: Cell = {
  id: "23.5/sensitivity",
  title: "Which way for which payoff?",
  prints: ["Payoff", "Narrow bet"],
  code: String.raw`import matplotlib.pyplot as plt

payoffs = (("Call", lambda a: np.maximum(a - K, 0)),
           ("Bet", lambda a: 100.0 * (a > K)),
           ("Narrow bet, 99 to 101", lambda a: 100.0 * ((a > 99) & (a < 101))))
n_, m_ = 100_000, 50
S, A, _ = simulate(m_, n_, np.random.default_rng(seed=9))
size = np.array([5.0, 2.0, 1.0, 0.5, 0.2, 0.1, 0.05])
moved = {}
for b in size:                               # every price is S0 times a factor
    moved[b] = A * (1 + b / S0) / T, A * (1 - b / S0) / T

print("Error of the delta with 100,000 paths")
print("Payoff                    bump 1   bump 0.1   whole path     delta")
fig, ax = plt.subplots()
for (name, f), c in zip(payoffs, ("C2", "C0", "C1")):
    errors = [(disc * (f(up) - f(down)) / (2 * b)).std() / n_**0.5
              for b, (up, down) in moved.items()]
    y = disc * f(A / T) * path_weight(S, A)
    e = y.std() / n_**0.5
    print(f"{name:22s} {errors[2]:9.4f} {errors[5]:10.4f} {e:12.4f} "
          f"{y.mean():9.3f}")
    ax.loglog(size, errors, "o-", color=c, label=name)
    ax.axhline(e, color=c, linestyle="--")
ax.set_xlabel("Size of the bump (dashed: weight from the whole path)")
ax.set_ylabel("Error of the delta")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.5/fit",
  title: "Hedge a bet on a monthly average",
  prints: ["SYNTHETIC", "Not hedged", "whole path"],
  code: String.raw`# SYNTHETIC: daily prices over 200 months of 21 days. Each month we have sold a
# bet that pays 100 if the average price of the month ends above the price at its
# start. Volatility is estimated from the 63 days before. The rate is 0.
g = np.random.default_rng(seed=2350)
months, L = 200, 21
moves = 0.25 / np.sqrt(252) * g.standard_normal(63 + months * L)
price = 100 * np.exp(np.concatenate([[0], np.cumsum(moves - 0.25**2 / 504)]))
t0 = 63 + L * np.arange(months)
vol = np.array([moves[t - 63:t].std() for t in t0])     # a day
start = price[t0]

def deltas(kind, day, paths, g):
    """Shares to hold on this day of every month, from new simulations."""
    left, s = L - day, vol.mean()
    now = price[t0 + day]
    past = np.zeros(months)
    for j in range(1, day + 1):
        past += price[t0 + j]
    z = g.standard_normal((left, paths))
    rel = np.exp(np.cumsum(s * z - s**2 / 2, axis=0))   # price over price now
    later = np.cumsum(rel[::-1], axis=0)[::-1]          # sum from each day on
    rest = later[0]
    X = 100.0 * (past[:, None] + now[:, None] * rest > L * start[:, None])
    if kind == "first step":
        w = z[0] / s
    else:                                    # the weight of problem 5, for days
        u = rel * (2 - rel / later) / (s * rest)
        w = 1 + (u * (z - s)).sum(axis=0)
    return (X * w).mean(axis=1) / now

print("SYNTHETIC: 200 bets, 2,000 paths for each delta")
pays = 100.0 * (sum(price[t0 + j] for j in range(1, L + 1)) > L * start)
print(f"Not hedged: spread of the result {pays.std():.1f}")
for kind in ("first step", "whole path"):
    g2, won, traded, old = np.random.default_rng(seed=4), 0.0, 0.0, 0.0
    for day in range(L):
        d = deltas(kind, day, 2_000, g2)
        won = won + d * (price[t0 + day + 1] - price[t0 + day])
        traded, old = traded + np.abs(d - old), d
    print(f"Hedged, weight from the {kind}: spread {np.std(pays - won):.1f}, "
          f"shares traded {traded.mean():.0f}")`,
};

const exercise: Cell = {
  id: "23.5/exercise",
  title: "Your turn: delta from the whole path",
  code: String.raw`import numpy as np

def average_delta(X, S, A, S0, r, sigma):
    """Delta of a payoff of the average price, and its error.
    X: discounted payoffs, S: last prices, A: integrals of the
    price over time, one number per path. Do not change X."""
    raise NotImplementedError


rng = np.random.default_rng(2)
z = rng.standard_normal((50, 20_000))
P = 100 * np.exp(np.cumsum(0.2 * 0.02**0.5 * z - 4e-4, axis=0))
A = 0.02 * (P.sum(axis=0) + 50 - P[-1] / 2)
delta, error = average_delta(A, P[-1], A, 100.0, 0.0, 0.2)
print(round(delta, 1))`,
  check: String.raw`import numpy as np
g = np.random.default_rng(8)
z = g.standard_normal((50, 40_000))
P = 100 * np.exp(np.cumsum(0.2 * 0.02**0.5 * z - 4e-4, axis=0))
A = 0.02 * (P.sum(axis=0) + 50 - P[-1] / 2)
out = average_delta(A, P[-1], A, 100.0, 0.0, 0.2)
expect(out is not None, "average_delta gives nothing back. Does it end with a return line?")
expect(len(out) == 2, "Give back two numbers: the delta and its error.")
d, e = out
expect(np.ndim(d) == 0, "The delta should be one number, the average over all paths.")
expect(close(d, 1.0, 0.2), f"If the contract pays the average price itself, its delta is 1 here. Yours is {d:.2f}. Is the 1 / S0 at the end of the weight there?")
S = P[-1]
w = 2 * (S - 100) / (0.04 * 100 * A) + 0.01
expect(close(d, (A * w).mean(), 1e-6), "The delta is close, but not the average of payoff times weight.")
expect(close(e, (A * w).std() / 200, 0.01), f"The error should be the spread of payoff times weight over the root of the number of paths. Yours is {e:.4f}.")
d2, _ = average_delta(A, P[-1], A, 100.0, 0.05, 0.2)
expect(close(d - d2, 2 * 0.05 * A.mean() / 4, 0.02), "The rate r is not used in the right way: it is taken away from (S - S0) / A.")`,
  solution: String.raw`import numpy as np

def average_delta(X, S, A, S0, r, sigma):
    """Delta of a payoff of the average price, and its error.
    X: discounted payoffs, S: last prices, A: integrals of the
    price over time, one number per path. Do not change X."""
    w = 2 * ((S - S0) / A - r) / (sigma**2 * S0) + 1 / S0
    y = X * w
    return y.mean(), y.std() / np.sqrt(len(y))


rng = np.random.default_rng(2)
z = rng.standard_normal((50, 20_000))
P = 100 * np.exp(np.cumsum(0.2 * 0.02**0.5 * z - 4e-4, axis=0))
A = 0.02 * (P.sum(axis=0) + 50 - P[-1] / 2)
delta, error = average_delta(A, P[-1], A, 100.0, 0.0, 0.2)
print(round(delta, 1))`,
};

export const cells = { nudge, weights, check, sensitivity, fit, exercise };
