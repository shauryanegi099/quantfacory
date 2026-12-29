import type { Cell } from "@/lib/python/types";

const tree: Cell = {
  id: "23.6/tree",
  title: "Step back through a tree",
  prints: ["Call, strike 100", "Bought and sold together"],
  code: String.raw`import numpy as np

S0, sigma, T = 100.0, 0.2, 1.0
lend, borrow = 0.02, 0.06                  # what the bank pays, what it asks

def cost(Y, money, r, R):
    """The driver f. Y: value of the copy, money: amount held in shares."""
    return -r * Y + (R - r) * np.maximum(money - Y, 0)

def solve(payoff, r=lend, R=borrow, steps=500):
    """Price that a seller needs, and shares held at the start."""
    dt = T / steps
    def prices(i):
        k = np.arange(i + 1)
        return S0 * np.exp((r - sigma**2 / 2) * i * dt
                           + sigma * np.sqrt(dt) * (2 * k - i))
    Y = payoff(prices(steps))
    for i in range(steps - 1, -1, -1):
        up, down = Y[1:], Y[:-1]
        Z = (up - down) / (2 * np.sqrt(dt))         # how Y moves with the noise
        mean = (up + down) / 2
        Y = mean + cost(mean, Z / sigma, r, R) * dt
    return Y[0], Z[0] / sigma / S0

def seller(payoff, **rates):
    return solve(payoff, **rates)[0]

def buyer(payoff, **rates):
    return -solve(lambda S: -payoff(S), **rates)[0]

def call(K):
    return lambda S: np.maximum(S - K, 0)

contracts = {"Call, strike 100": call(100),
             "Put, strike 100": lambda S: np.maximum(100 - S, 0),
             "Both": lambda S: np.abs(S - 100),
             "Spread, 95 and 105": lambda S: call(95)(S) - call(105)(S)}
print("                     one rate: 2%     6%      two rates: buyer   seller")
for name, X in contracts.items():
    print(f"{name:20s} {seller(X, R=lend):12.2f} {seller(X, r=borrow):7.2f} "
          f"{buyer(X):18.2f} {seller(X):8.2f}")

print("\nA client buys the call at 95 and sells you the one at 105")
print(f"Two separate deals: {seller(call(95)) - buyer(call(105)):.2f}")
print(f"Bought and sold together: {seller(contracts['Spread, 95 and 105']):.2f}")`,
};

const regress: Cell = {
  id: "23.6/regress",
  title: "The same by simulation, also for five shares",
  prints: ["One share", "Five shares"],
  code: String.raw`def features(S):
    """1, all prices, all products of two, and call shapes of the average."""
    x = (S - S0) / 20
    d = x.shape[1]
    cols = [np.ones(len(x))] + [x[:, i] for i in range(d)]
    cols += [x[:, i] * x[:, j] for i in range(d) for j in range(i, d)]
    a = x.mean(axis=1)
    cols += [np.maximum(a - k, 0) for k in (-0.6, -0.25, 0.0, 0.25, 0.6)]
    return np.stack(cols, axis=1)

def simulate(payoff, d, n=40_000, steps=20, r=lend, R=borrow, seed=236):
    """Seller's price for a payoff of the average of d independent shares."""
    g = np.random.default_rng(seed)
    dt = T / steps
    dB = np.sqrt(dt) * g.standard_normal((steps, n, d))
    S = [np.full((n, d), S0)]
    for i in range(steps):
        S.append(S[-1] * np.exp((r - sigma**2 / 2) * dt + sigma * dB[i]))
    total = payoff(S[-1].mean(axis=1))              # payoff plus costs so far
    for i in range(steps - 1, -1, -1):
        A = features(S[i]) if i else np.ones((n, 1))
        solver = np.linalg.pinv(A.T @ A) @ A.T
        Y = A @ (solver @ total)                    # best guess of the total
        noise = (total - Y) * dB[i].sum(axis=1) / dt
        Z = A @ (solver @ noise)                    # all shares together
        total = total + cost(Y, Z / sigma, r, R) * dt
    return total.mean(), total.std() / n**0.5

spread = contracts["Spread, 95 and 105"]
v, e = simulate(spread, 1)
print(f"One share, the spread: {v:.2f} ± {e:.2f}, tree {seller(spread):.2f}")

v, e = simulate(call(100), 5)
print(f"Five shares, call on their average, two rates: {v:.2f} ± {e:.2f}")
g = np.random.default_rng(seed=6)
for q in (lend, borrow):
    z = g.standard_normal((200_000, 5))
    end = (S0 * np.exp((q - sigma**2 / 2) * T + sigma * T**0.5 * z)).mean(axis=1)
    plain = np.exp(-q * T) * np.maximum(end - 100, 0)
    print(f"  one rate of {q:.0%}, plain average: {plain.mean():.2f}")`,
};

const check: Cell = {
  id: "23.6/check",
  title: "Three tests",
  prints: ["One rate", "More steps", "All passed: True"],
  code: String.raw`# Test 1: with one rate the equation is linear, and a plain average must agree
z = np.random.default_rng(seed=1).standard_normal(400_000)
z = np.concatenate([z, -z])
end = S0 * np.exp((lend - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
plain = np.exp(-lend * T) * spread(end).mean()
one = seller(spread, R=lend)
print(f"One rate: tree {one:.3f}, plain average {plain:.3f}")

# Test 2: the copy of a call always owes money, so only the 6% matter
two, only = seller(call(100)), seller(call(100), r=borrow)
print(f"Call with two rates {two:.3f}, with 6% alone {only:.3f}")

# Test 3: more steps change little
values = [seller(spread, steps=n) for n in (125, 250, 500, 1000)]
print("More steps:", np.round(values, 3))
print("All passed:", bool(abs(one - plain) < 0.02 and abs(two - only) < 0.02
                          and abs(values[-1] - values[-2]) < 0.01))`,
};

const sensitivity: Cell = {
  id: "23.6/sensitivity",
  title: "How the gap opens",
  prints: ["Bank asks", "10%"],
  code: String.raw`import matplotlib.pyplot as plt

asks = np.array([0.02, 0.03, 0.04, 0.06, 0.08, 0.10])
fig, ax = plt.subplots()
print("The bank pays 2%.        Gap between seller and buyer")
print("Bank asks" + "".join(f"{name.split(',')[0]:>10s}" for name in contracts))
gaps = np.array([[seller(X, R=q) - buyer(X, R=q) for X in contracts.values()]
                 for q in asks])
for q, row in zip(asks, gaps):
    print(f"{q:9.0%}" + "".join(f"{v:10.2f}" for v in row))
for name, line, c in zip(contracts, gaps.T, ("C0", "C2", "C1", "C4")):
    ax.plot(100 * asks, line, "o-", color=c, label=name)
ax.set_xlabel("Rate for borrowing, %")
ax.set_ylabel("Gap between seller and buyer")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.6/fit",
  title: "Hedge for a year with a real bank account",
  prints: ["SYNTHETIC", "Charged"],
  code: String.raw`# SYNTHETIC: 400 shares, two years of daily prices each, volatility 20%, and
# log prices that grow 5% a year.
# The first year gives the volatility. In the second year we have sold a call at
# the money and hedge once a day. We borrow at 6% and lend at 2%.
g = np.random.default_rng(seed=2360)
shares, days, dt = 400, 252, 1 / 252
moves = 0.05 * dt + 0.2 * np.sqrt(dt) * g.standard_normal((2 * days, shares))
vol = moves[:days].std(axis=0, ddof=1) / np.sqrt(dt)
S = 100 * np.exp(np.vstack([np.zeros(shares), np.cumsum(moves[days:], axis=0)]))

# One table of prices for all: value and money in shares, by day and by distance
# of log price from the strike, measured in spreads of a year
grid = np.linspace(-4, 4, 401)
h = grid[1] - grid[0]
def table(q, v):
    """Call over strike 1 at one rate q: money in shares, for every day."""
    x = grid * v
    V = np.maximum(np.exp(x) - 1, 0)
    out, dx, sub = np.zeros((days + 1, grid.size)), h * v, 20
    k = dt / sub
    for d in range(days - 1, -1, -1):
        for _ in range(sub):
            slope = np.gradient(V, dx)
            bend = np.zeros_like(V)
            bend[1:-1] = (V[2:] - 2 * V[1:-1] + V[:-2]) / dx**2
            bend[-1] = slope[-1]
            V = V + k * (0.5 * v**2 * (bend - slope) + q * slope - q * V)
        out[d] = np.gradient(V, dx)
    return out, V[grid.size // 2] * 100

print("SYNTHETIC: 400 calls, hedged for a year")
print("Charged for a rate of     price    result on average    spread")
for q in (lend, borrow):
    money, price = table(q, 0.2)
    cash = np.full(shares, price)
    held = np.zeros(shares)
    for d in range(days):
        x = np.log(S[d] / 100) / vol
        want = np.interp(x, grid, money[d]) * 100 / S[d]
        cash -= (want - held) * S[d]
        held = want
        cash *= 1 + np.where(cash < 0, borrow, lend) * dt
    result = cash + held * S[-1] - np.maximum(S[-1] - 100, 0)
    print(f"{q:12.0%} {price:19.2f} {result.mean():16.2f} "
          f"± {result.std() / shares**0.5:.2f} {result.std():9.2f}")`,
};

const exercise: Cell = {
  id: "23.6/exercise",
  title: "Your turn: one step back",
  code: String.raw`import numpy as np

def step_back(up, down, dt, r, R, sigma):
    """Value of the copy one step before it is worth up or down,
    each with probability 1/2. The noise moves by +-sqrt(dt).
    Money in shares: Z / sigma. If it is more than the value of
    the copy, the rest is borrowed at R. Otherwise lend at r."""
    raise NotImplementedError


print(round(step_back(12.0, 8.0, 0.01, 0.02, 0.06, 0.2), 3))`,
  check: String.raw`import numpy as np
v = step_back(12.0, 8.0, 0.01, 0.02, 0.06, 0.2)
expect(v is not None, "step_back gives nothing back. Does it end with a return line?")
expect(close(step_back(10.0, 10.0, 0.01, 0.02, 0.06, 0.2), 9.998, 1e-6), "If up and down are both 10, nothing is held in shares, and the value is 10 - 0.02 * 10 * 0.01 = 9.998.")
expect(not close(v, 10 - 0.002, 1e-6), "You use only the rate for lending. Here 100 are held in shares and only 10 are there, so 90 are borrowed at the higher rate.")
expect(close(v, 10 - 0.002 + 0.04 * 90 * 0.01, 2e-3), f"The value should be about 10.034. Yours is {v:.3f}. Z is (up - down) / (2 sqrt(dt)), and the money in shares is Z / sigma.")
w = step_back(8.0, 12.0, 0.01, 0.02, 0.06, 0.2)
expect(close(w, 9.998, 2e-3), f"If the value falls when the share rises, the copy is short of shares and borrows nothing. The value should be 9.998. Yours is {w:.3f}.")
a = step_back(np.array([12.0, 10.0]), np.array([8.0, 10.0]), 0.01, 0.02, 0.06, 0.2)
expect(np.shape(a) == (2,), "The function should also work for arrays. Use np.maximum and not max.")`,
  solution: String.raw`import numpy as np

def step_back(up, down, dt, r, R, sigma):
    """Value of the copy one step before it is worth up or down,
    each with probability 1/2. The noise moves by +-sqrt(dt).
    Money in shares: Z / sigma. If it is more than the value of
    the copy, the rest is borrowed at R. Otherwise lend at r."""
    mean = (up + down) / 2
    Z = (up - down) / (2 * np.sqrt(dt))
    owed = np.maximum(Z / sigma - mean, 0)
    return mean + dt * (-r * mean + (R - r) * owed)


print(round(step_back(12.0, 8.0, 0.01, 0.02, 0.06, 0.2), 3))`,
};

export const cells = { tree, regress, check, sensitivity, fit, exercise };
