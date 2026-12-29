import type { Cell } from "@/lib/python/types";

const net: Cell = {
  id: "20.7/net",
  title: "A small network learns prices",
  prints: ["numbers in the network", "after training"],
  code: String.raw`import numpy as np
from scipy.optimize import minimize

class Net:
    """One hidden layer: A = tanh(X W + b), output = A v + c."""
    def __init__(self, inputs, units):
        self.d, self.m = inputs, units
        self.size = (inputs + 2) * units + 1

    def split(self, theta):
        d, m = self.d, self.m
        return (theta[:d * m].reshape(d, m), theta[d * m:d * m + m],
                theta[d * m + m:-1], theta[-1])

    def forward(self, theta, X):
        W, b, v, c = self.split(theta)
        A = np.tanh(X @ W + b)
        return A @ v + c, A

    def back(self, theta, X, A, up):
        """up: slope of the loss in each output. Returns the slopes in all
        numbers, and in the inputs."""
        W, b, v, c = self.split(theta)
        Z = np.outer(up, v) * (1 - A**2)
        slopes = np.concatenate([(X.T @ Z).ravel(), Z.sum(axis=0),
                                 A.T @ up, [up.sum()]])
        return slopes, Z @ W.T

z = np.linspace(-8, 8, 1601)                     # the grid of outcomes
weight = np.exp(-z**2 / 2)
weight /= weight.sum()

def teacher(k, s):
    """Call per unit of the forward, as an average over the grid under Q.
    k = log(strike / forward), s = volatility times root of time."""
    end = np.exp(s[:, None] * z - s[:, None]**2 / 2)
    return np.maximum(end - np.exp(k)[:, None], 0) @ weight

def draw(n, rng):
    return rng.uniform(-0.3, 0.3, n), rng.uniform(0.05, 0.40, n)

def inputs(k, s):
    return np.stack([k / 0.3, (s - 0.225) / 0.175], axis=1)

rng = np.random.default_rng(seed=71)
k, s = draw(1500, rng)
X, price = inputs(k, s), 100 * teacher(k, s)     # for a forward of 100

pricer = Net(2, 16)
def miss(theta):
    y, A = pricer.forward(theta, X)
    gap = y - price
    slopes, _ = pricer.back(theta, X, A, 2 * gap / len(gap))
    return np.mean(gap**2), slopes

first = rng.normal(0, 1, pricer.size)
found = minimize(miss, first, jac=True, method="L-BFGS-B",
                 options={"maxiter": 1000})
theta = found.x
print(f"numbers in the network: {pricer.size}, examples: {len(price)}")
print(f"typical miss before training {np.sqrt(miss(first)[0]):.1f}, "
      f"after training {np.sqrt(found.fun):.4f}")`,
};

const check: Cell = {
  id: "20.7/check",
  title: "Slopes, new options, and the world outside",
  prints: ["slopes: largest difference", "new options inside the box", "outside"],
  code: String.raw`# 1. The walk back against small bumps
other = np.random.default_rng(seed=1).normal(0, 1, pricer.size)
bumps = np.empty(pricer.size)
for j in range(pricer.size):
    e = np.zeros(pricer.size)
    e[j] = 1e-5
    bumps[j] = (miss(other + e)[0] - miss(other - e)[0]) / 2e-5
largest = np.abs(bumps - miss(other)[1]).max() / np.abs(bumps).max()
print(f"slopes: largest difference to bumps, as a share: {largest:.8f}")

def quote(k, s):
    return pricer.forward(theta, inputs(k, s))[0]

# 2. Options that it has never seen
rng = np.random.default_rng(seed=72)
k, s = draw(20_000, rng)
true = np.concatenate([100 * teacher(*p) for p in
                       zip(np.split(k, 20), np.split(s, 20))])
gap = quote(k, s) - true
print(f"new options inside the box: typical miss {np.sqrt(np.mean(gap**2)):.4f},"
      f" largest {np.abs(gap).max():.3f}")
worst = np.abs(gap).argmax()
print(f"the largest one is at k = {k[worst]:.2f}, s = {s[worst]:.2f}")

# 3. Does it respect what every price must respect? A butterfly costs >= 0.
strikes = 100 * np.exp(np.linspace(-0.28, 0.28, 113))
def fly(price_of, level, h=1.0):
    p = [price_of(np.log((strikes + j) / 100), np.full(113, level))
         for j in (-h, 0, h)]
    return p[0] - 2 * p[1] + p[2]
for level in (0.06, 0.20):
    ours = fly(quote, level)
    print(f"s = {level:.2f}: butterflies with a negative price: "
          f"{np.sum(ours < 0):3d} of 113, lowest {ours.min():.4f}")

# 4. Outside the box
print("outside       k      s    price   network")
for a, b in [(0.0, 0.6), (0.0, 1.0), (-0.6, 0.2), (0.6, 0.2)]:
    a, b = np.array([a]), np.array([b])
    print(f"         {a[0]:6.1f} {b[0]:6.1f} {100 * teacher(a, b)[0]:8.2f} "
          f"{quote(a, b)[0]:9.2f}")`,
};

const hedge: Cell = {
  id: "20.7/hedge",
  title: "A hedge that nobody wrote down",
  prints: ["slopes of the policy", "trained"],
  code: String.raw`S0, K, sigma, day, DAYS, FEE = 100, 100, 0.20, 1 / 252, 30, 0.005

def months(count, seed, vol=sigma):
    rng = np.random.default_rng(seed=seed)
    step = vol * np.sqrt(day) * rng.standard_normal((DAYS, count))
    step -= vol**2 / 2 * day
    return S0 * np.exp(np.vstack([np.zeros(count), np.cumsum(step, axis=0)]))

def state(S, i, held):
    """What the policy sees: distance to the strike, time left, shares held."""
    left = DAYS - i
    x = np.log(S[i] / K) / (sigma * np.sqrt(left * day))
    return np.stack([x, np.full(len(x), np.sqrt(left / DAYS)), 2 * held - 1],
                    axis=1)

policy = Net(3, 12)

def bill(theta, S, slopes=True):
    """Average loss of the seller plus one standard deviation, and slopes."""
    n = S.shape[1]
    held, tape = np.zeros(n), []
    loss = np.maximum(S[-1] - K, 0)
    for i in range(DAYS):
        X = state(S, i, held)
        y, A = policy.forward(theta, X)
        new = 1 / (1 + np.exp(-y))               # between 0 and 1 share
        side = np.sign(new - held)
        loss = loss + FEE * S[i] * np.abs(new - held) - new * (S[i + 1] - S[i])
        tape.append((X, A, new, side))
        held = new
    mean, sd = loss.mean(), loss.std()
    g = (1 + (loss - mean) / sd) / n             # slope in each month's loss
    total, up = np.zeros(policy.size), np.zeros(n)
    for i in range(DAYS - 1, -1, -1):            # the walk back through time
        X, A, new, side = tape[i]
        fee = FEE * S[i] * side
        up = up + g * (fee - (S[i + 1] - S[i]))
        part, into = policy.back(theta, X, A, up * new * (1 - new))
        total += part
        up = 2 * into[:, 2] - g * fee            # the day before held it
    return mean + sd, total

start = np.random.default_rng(seed=73).normal(0, 0.5, policy.size)
few = months(200, seed=74)
bumps = []
for j in range(policy.size):
    e = np.zeros(policy.size)
    e[j] = 1e-6
    bumps.append((bill(start + e, few)[0] - bill(start - e, few)[0]) / 2e-6)
print(f"slopes of the policy, largest difference to bumps: "
      f"{np.abs(np.array(bumps) - bill(start, few)[1]).max():.6f}")

school = months(2000, seed=75)
learned = minimize(bill, start, args=(school,), jac=True, method="L-BFGS-B",
                   options={"maxiter": 150}).x
print(f"trained on 2,000 made-up months: {policy.size} numbers, "
      f"bill {bill(start, school)[0]:.2f} before, {bill(learned, school)[0]:.2f}"
      f" after")`,
};

const compare: Cell = {
  id: "20.7/compare",
  title: "New months: nothing, delta, band, network",
  prints: ["no hedge", "delta every day", "learned policy", "learned minus band"],
  code: String.raw`import matplotlib.pyplot as plt

points = np.linspace(-6, 6, 481)                 # distance to the strike
def delta_row(i):
    """Shares that copy the call, as an average over the grid under Q."""
    s = sigma * np.sqrt((DAYS - i) * day)
    end = np.exp(points[:, None] * s + s * z - s**2 / 2)
    return ((end > 1) * np.exp(s * z - s**2 / 2)) @ weight
rows = [delta_row(i) for i in range(DAYS)]

def run(rule, S):
    held = np.zeros(S.shape[1])
    fees, loss = np.zeros(S.shape[1]), np.maximum(S[-1] - K, 0)
    for i in range(DAYS):
        X = state(S, i, held)
        new = rule(i, X, held)
        fee = FEE * S[i] * np.abs(new - held)
        fees, loss = fees + fee, loss + fee - new * (S[i + 1] - S[i])
        held = new
    return fees, loss

def band(width):
    def rule(i, X, held):
        want = np.interp(X[:, 0], points, rows[i])
        return np.clip(held, want - width, want + width)
    return rule

def network(theta):
    return lambda i, X, held: 1 / (1 + np.exp(-policy.forward(theta, X)[0]))

def total(loss):
    return loss.mean(axis=-1) + loss.std(axis=-1)

widths = np.arange(0.01, 0.21, 0.01)             # choose the band on old months
best = min(widths, key=lambda w: total(run(band(w), school)[1]))
rules = {
    "no hedge": lambda i, X, held: held,
    "delta every day": band(0.0),
    f"band of {best:.2f}": band(best),
    "learned policy": network(learned),
}
fresh = months(20_000, seed=76)
print("20,000 new months      fees   spread   average loss + spread")
groups = {}
for name, rule in rules.items():
    fees, loss = run(rule, fresh)
    groups[name] = total(loss.reshape(40, -1))
    print(f"{name:20} {fees.mean():6.2f} {loss.std():8.2f} {total(loss):10.2f}"
          f" ± {groups[name].std() / np.sqrt(40):.2f}")
a, b = groups["learned policy"], groups[f"band of {best:.2f}"]
for name, d in [("learned minus band", a - b),
                ("learned minus delta", a - groups["delta every day"])]:
    print(f"{name:20} {d.mean():.3f} ± {d.std() / np.sqrt(40):.3f}")

# What does it do on day 10, with the share at the strike?
old = np.linspace(0, 1, 101)
S = np.full((DAYS + 1, 101), 100.0)
X = state(S, 10, old)
new = network(learned)(10, X, old)
print("\nday 10 at the strike, shares before and after:",
      ", ".join(f"{old[j]:.2f} -> {new[j]:.2f}" for j in (0, 20, 40, 60, 80)))
fig, ax = plt.subplots(figsize=(5.4, 4.4))
ax.plot(old, old, color="C4", linestyle="--", label="do nothing")
ax.axhline(np.interp(0, points, rows[10]), color="C2", linestyle="--",
           label="delta")
ax.plot(old, band(best)(10, X, old), color="C0", label="band")
ax.plot(old, new, color="C1", label="learned")
ax.set_xlabel("Shares held before the trade")
ax.set_ylabel("Shares held after the trade")
ax.legend(fontsize=8)
plt.show()`,
};

const sensitivity: Cell = {
  id: "20.7/sensitivity",
  title: "Few months to learn from, and another market",
  prints: ["months seen", "real volatility"],
  code: String.raw`print("months seen   bill on them   bill on new months")
test = months(10_000, seed=77)
for count in (50, 200, 2000):
    own = months(count, seed=78) if count < 2000 else school
    found = learned if count == 2000 else minimize(
        bill, start, args=(own,), jac=True, method="L-BFGS-B",
        options={"maxiter": 100}).x
    print(f"{count:8d} {bill(found, own)[0]:14.2f} "
          f"{total(run(network(found), test)[1]):16.2f}")

print("\nthe policy knows only a market with 20%")
print("real volatility    delta     band   learned")
for vol in (0.15, 0.20, 0.30, 0.40):
    S = months(10_000, seed=79, vol=vol)
    print(f"{vol:12.0%}   " + "".join(
        f"{total(run(rule, S)[1]):9.2f}" for rule in
        (band(0.0), band(best), network(learned))))`,
};

const fit: Cell = {
  id: "20.7/fit",
  title: "Learning from measured days",
  prints: ["SYNTHETIC", "average of the early days", "learned from the early days"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    table = pd.read_csv("prices.csv")
    prices = table.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    moves = np.diff(np.log(prices))
    print(f"Your file: {len(moves):,} days")
else:
    # SYNTHETIC days, not a real market: 8 years, shocks with fat tails
    maker = np.random.default_rng(seed=80)
    shocks = maker.standard_t(4, 2016) * np.sqrt(2 / 4)
    moves = 0.20 * np.sqrt(day) * shocks
    print("SYNTHETIC: 2,016 days with fat tails, volatility 20%")

# Scale to 20%, so that the state means the same, and take out the average
moves = (moves - moves.mean()) / moves.std() * sigma * np.sqrt(day)
moves -= np.log(np.mean(np.exp(moves)))
cut = len(moves) // 2
def from_days(days, count, seed):
    """New months, made of measured days in a new order."""
    pick = np.random.default_rng(seed=seed).choice(days, (DAYS, count))
    return S0 * np.exp(np.vstack([np.zeros(count), np.cumsum(pick, axis=0)]))

early, late = moves[:cut], moves[cut:]
flat = early - np.log(np.mean(np.exp(early)))    # no gain on average
taught = {}
for name, days in [("learned from the early days", early),
                   ("the same, their average gone", flat)]:
    own = from_days(days, 2000, seed=81)
    taught[name] = minimize(bill, learned, args=(own,), jac=True,
                            method="L-BFGS-B", options={"maxiter": 60}).x
print(f"average of the early days: {early.mean() * 252:+.0%} a year, by luck "
      f"alone ± {early.std() / np.sqrt(cut) * 252:.0%}")

test = from_days(late - np.log(np.mean(np.exp(late))), 20_000, seed=82)
print("\nmonths made of the late days: bill, and difference to the band")
base = total(run(band(best), test)[1].reshape(40, -1))
rules = {"delta every day": band(0.0), f"band of {best:.2f}": band(best),
         "learned in the bell market": network(learned)}
rules |= {name: network(t) for name, t in taught.items()}
for name, rule in rules.items():
    groups = total(run(rule, test)[1].reshape(40, -1))
    d = groups - base
    print(f"{name:29} {groups.mean():.2f}   {d.mean():+.2f} "
          f"± {d.std() / np.sqrt(40):.2f}")`,
};

const yours: Cell = {
  id: "20.7/slopes",
  title: "Your turn: the walk back",
  prints: [],
  code: String.raw`import numpy as np

def slopes(x, target, w, b, v, c):
    """
    A network with one input and one hidden layer:
        a = tanh(w * x + b)      one number per unit
        y = sum of v * a, plus c
        loss = average of (y - target)**2 over all examples
    x, target: one number per example.  w, b, v: one number per unit.
    Returns the slopes of the loss: (in w, in b, in v, in c).
    """
    raise NotImplementedError


x = np.array([-1.0, 0.0, 2.0])
print(slopes(x, x**2, np.array([1.0, -0.5]), np.array([0.0, 0.3]),
             np.array([1.0, 2.0]), 0.5))`,
  check: String.raw`import numpy as np

_r = np.random.default_rng(5)
_x, _t = _r.normal(size=7), _r.normal(size=7)
_w, _b, _v, _c = _r.normal(size=4), _r.normal(size=4), _r.normal(size=4), 0.3
def _loss(q):
    w, b, v, c = q[:4], q[4:8], q[8:12], q[12]
    return np.mean((np.tanh(np.outer(_x, w) + b) @ v + c - _t)**2)
_q = np.concatenate([_w, _b, _v, [_c]])
_true = np.array([(_loss(_q + 1e-6 * e) - _loss(_q - 1e-6 * e)) / 2e-6
                  for e in np.eye(13)])
_got = slopes(_x.copy(), _t.copy(), _w.copy(), _b.copy(), _v.copy(), _c)
expect(_got is not None, "The function is still empty: it returns nothing.")
expect(len(_got) == 4, "Return four things: the slopes in w, b, v and c.")
_flat = np.concatenate([np.ravel(np.asarray(p, dtype=float)) for p in _got])
expect(_flat.size == 13, "Each slope needs the shape of its own number: "
       "4 for w, 4 for b, 4 for v and 1 for c.")
expect(not np.allclose(_flat, _true / 2, atol=1e-6),
       "Half of the right answer: the slope of a square has a factor 2.")
expect(not np.allclose(_flat, _true * 7, atol=1e-5),
       "7 times too large: the loss is an average over the examples.")
expect(not np.allclose(_flat, -_true, atol=1e-6),
       "The sign is turned around. The gap is y minus target.")
_A = np.tanh(np.outer(_x, _w) + _b)
_up = 2 * (_A @ _v + _c - _t) / 7
_flat_b = (np.outer(_up, _v)).sum(axis=0)
expect(not np.allclose(_flat[4:8], _flat_b, atol=1e-6),
       "The bend is missing: the slope of tanh is 1 - a**2.")
expect(np.allclose(_flat[12], _true[12], atol=1e-6), "Begin with c: its slope is "
       "the sum of the slopes in y.")
expect(np.allclose(_flat[8:12], _true[8:12], atol=1e-6), "The slope in v is not "
       "right yet: each slope in y, times a, added up over the examples.")
expect(np.allclose(_flat[4:8], _true[4:8], atol=1e-6), "The slope in b is not "
       "right yet: go through v and through tanh.")
expect(np.allclose(_flat[:4], _true[:4], atol=1e-6), "The slope in w is not "
       "right yet: like b, but each example counts x times.")`,
  solution: String.raw`import numpy as np

def slopes(x, target, w, b, v, c):
    a = np.tanh(np.outer(x, w) + b)      # examples in rows, units in columns
    y = a @ v + c
    up = 2 * (y - target) / len(x)       # slope in each output
    back = np.outer(up, v) * (1 - a**2)  # slope before the bend
    return x @ back, back.sum(axis=0), up @ a, up.sum()


x = np.array([-1.0, 0.0, 2.0])
print(slopes(x, x**2, np.array([1.0, -0.5]), np.array([0.0, 0.3]),
             np.array([1.0, 2.0]), 0.5))`,
};

export const cells = { net, check, hedge, compare, sensitivity, fit, yours };
