import type { Cell } from "@/lib/python/types";

const far: Cell = {
  id: "15.2/far",
  title: "A strike that is almost never reached",
  prints: ["plain", "sent up by 2.2", "average weight"],
  code: String.raw`import numpy as np

def last_price(z, S=100, r=0.05, sigma=0.20, T=1.0):
    return S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def call(z, K):
    """Discounted payoff of a call, one number per draw."""
    return np.exp(-0.05) * np.maximum(last_price(z) - K, 0)

def with_range(x):
    return x.mean(), 1.96 * x.std(ddof=1) / np.sqrt(len(x))

n, K = 50_000, 160
rng = np.random.default_rng(seed=156)
z = rng.standard_normal(n)

plain = call(z, K)
price, half = with_range(plain)
hits = np.sum(plain > 0)
print(f"plain:          {price:.4f} ± {half:.4f}   {hits:>6,} paths pay")

shift = (np.log(K / 100) - 0.03) / 0.20     # middle of the bell at the strike
moved = z + shift
weight = np.exp(-shift * moved + shift**2 / 2)
sent = weight * call(moved, K)
price, half = with_range(sent)
hits = np.sum(sent > 0)
print(f"sent up by {shift:.1f}: {price:.4f} ± {half:.4f}   {hits:>6,} paths pay")

print(f"average weight  {weight.mean():.3f}")
print(f"variance: {plain.var() / sent.var():.0f} times smaller")`,
};

const mirror: Cell = {
  id: "15.2/mirror",
  title: "Each path with its mirror image",
  prints: ["call 100", "straddle"],
  code: String.raw`rng = np.random.default_rng(seed=7)
z = rng.standard_normal(200_000)

payoffs = {"call 80": lambda z: call(z, 80),
           "call 100": lambda z: call(z, 100),
           "call 160": lambda z: call(z, 160),
           "straddle 100": lambda z: np.exp(-0.05) * np.abs(last_price(z) - 100)}
print(f"{'':<14}{'correlation':>12}{'work against plain':>20}")
for name, payoff in payoffs.items():
    x, y = payoff(z), payoff(-z)
    rho = np.corrcoef(x, y)[0, 1]
    pair = (x + y) / 2                            # one result needs two payoffs
    work = 2 * pair.var() / x.var()               # for the same range
    print(f"{name:<14}{rho:>12.2f}{work:>19.2f}x")

# The range comes from the pairs. The two halves of a pair are not independent
x, y = call(z, 80), call(-z, 80)
print(f"\ncall 80, from the pairs:            {with_range((x + y) / 2)[1]:.4f}")
print(f"call 80, all payoffs in one heap:   {with_range(np.append(x, y))[1]:.4f}")`,
};

const control: Cell = {
  id: "15.2/control",
  title: "A neighbour whose price is known",
  prints: ["no control", "the share", "geometric average"],
  code: String.raw`def month_ends(rng, n, sigma=0.20, r=0.05, S=100):
    z = rng.standard_normal((n, 12))
    return S * np.exp(np.cumsum((r - sigma**2 / 2) / 12
                                + sigma / np.sqrt(12) * z, axis=1))

def known_geometric(sigma=0.20, r=0.05, S=100, K=100):
    """Price of a call on the GEOMETRIC average of the twelve month ends.
    The log of that average is normal, so we average over a fine grid."""
    t = np.arange(1, 13) / 12
    centre = np.log(S) + (r - sigma**2 / 2) * t.mean()
    spread = sigma * np.sqrt(np.minimum.outer(t, t).mean())
    z = np.linspace(-8, 8, 20_001)
    bell = np.exp(-z**2 / 2)
    payoff = np.maximum(np.exp(centre + spread * z) - K, 0)
    return np.exp(-r) * np.sum(payoff * bell) / np.sum(bell)

def use(x, y, known):
    """Take the luck of the control y out of x, with the best coefficient."""
    c = np.cov(x, y)[0, 1] / y.var(ddof=1)
    return x - c * (y - known), c, np.corrcoef(x, y)[0, 1]

rng = np.random.default_rng(seed=21)
p = month_ends(rng, 100_000)
D = np.exp(-0.05)
x = D * np.maximum(p.mean(axis=1) - 100, 0)
geometric = D * np.maximum(np.exp(np.log(p).mean(axis=1)) - 100, 0)

print(f"known price of the geometric call: {known_geometric():.4f}\n")
print("control                price     range      rho      c    variance")
price, half = with_range(x)
print(f"{'no control':<20}{price:8.4f}  ±{half:.4f}")
for name, y, known in (("the share", D * p[:, -1], 100.0),
                       ("geometric average", geometric, known_geometric())):
    better, c, rho = use(x, y, known)
    price, half = with_range(better)
    print(f"{name:<20}{price:8.4f}  ±{half:.4f}{rho:9.4f}{c:7.3f}"
          f"{x.var() / better.var():>9,.0f} x less")`,
};

const check: Cell = {
  id: "15.2/check",
  title: "Honest averages, honest ranges",
  prints: ["plain", "mirror", "control", "sent", "narrow"],
  code: String.raw`# 2,000 small runs with each method. The true prices are typed in
runs, n = 2000, 400
rng = np.random.default_rng(seed=33)
z = rng.standard_normal((runs, n))
D = np.exp(-0.05)

def control_run(z):
    x, y = call(z, 100), D * last_price(z)
    dx, dy = x - x.mean(1, keepdims=True), y - y.mean(1, keepdims=True)
    c = (dx * dy).sum(1, keepdims=True) / (dy**2).sum(1, keepdims=True)
    return x - c * (y - 100)

def bell(z, size, shift):               # draws from another bell, with weights
    moved = shift + size * z
    return moved, size * np.exp(z**2 / 2 - moved**2 / 2)

up, w_up = bell(z, 1.0, 2.2)
thin, w_thin = bell(z, 0.6, 0.0)
methods = {"plain": (call(z, 100), 10.4506),
           "mirror": ((call(z, 100) + call(-z, 100)) / 2, 10.4506),
           "control": (control_run(z), 10.4506),
           "sent up": (w_up * call(up, 160), 0.1590),
           "narrow bell": (w_thin * call(thin, 100), 10.4506)}
print(f"{'':<13}{'average':>9}{'true':>9}{'range':>9}{'ranges that hold':>18}")
for name, (x, true) in methods.items():
    price = x.mean(axis=1)
    half = 1.96 * x.std(axis=1, ddof=1) / np.sqrt(x.shape[1])
    held = np.mean(np.abs(price - true) < half)
    print(f"{name:<13}{price.mean():9.4f}{true:9.4f}"
          f"{np.median(half):9.4f}{held:18.1%}")`,
};

const work: Cell = {
  id: "15.2/work",
  title: "Compare by time, not by paths",
  prints: ["seconds are from your own machine", "mirror", "geometric"],
  code: String.raw`from time import perf_counter

def asian(p):
    return D * np.maximum(p.mean(axis=1) - 100, 0)

def plain(rng, n):
    return asian(month_ends(rng, n))

def mirrored(rng, n):
    z = rng.standard_normal((n, 12))
    up, down = (100 * np.exp(np.cumsum(0.03 / 12 + 0.2 / np.sqrt(12) * s, axis=1))
                for s in (z, -z))
    return (asian(up) + asian(down)) / 2

def with_share(rng, n):
    p = month_ends(rng, n)
    return use(asian(p), D * p[:, -1], 100.0)[0]

def with_geometric(rng, n):
    p = month_ends(rng, n)
    g = D * np.maximum(np.exp(np.log(p).mean(axis=1)) - 100, 0)
    return use(asian(p), g, known_geometric())[0]

base = None
print("The seconds are from your own machine and change from run to run.\n")
print("              variance   seconds   variance x seconds, plain = 1")
for name, method in {"plain": plain, "mirror": mirrored, "share": with_share,
                     "geometric": with_geometric}.items():
    rng = np.random.default_rng(seed=4)
    method(rng, 1000)                             # a warm-up that is not counted
    start = perf_counter()
    x = method(rng, 200_000)
    seconds = perf_counter() - start
    base = base or x.var() * seconds
    product = x.var() * seconds / base
    print(f"{name:<12}{x.var():10.3f}{seconds:10.3f}{product:32.4f}")`,
};

const sensitivity: Cell = {
  id: "15.2/sensitivity",
  title: "How far should the paths be sent?",
  prints: ["best shift", "strike 160"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=9)
z = rng.standard_normal(200_000)
shifts = np.linspace(0, 4, 33)
fig, ax = plt.subplots(figsize=(8, 4))
print("              best shift   strike in the middle   paths, plain = 1")
for colour, K in (("C0", 100), ("C1", 130), ("C2", 160)):
    plain = call(z, K).var()
    share = np.array([(np.exp(-s * (z + s) + s**2 / 2) * call(z + s, K)).var()
                      for s in shifts]) / plain
    ax.plot(shifts, share, color=colour, label=f"strike {K}")
    middle = (np.log(K / 100) - 0.03) / 0.20
    best = shifts[share.argmin()]
    print(f"strike {K}{best:12.2f}{middle:20.2f}{share.min():20.3f}")
ax.axhline(1, color="grey", linestyle="--")
ax.set_yscale("log")
ax.set_ylim(0.003, 30)
ax.set_xlabel("Shift of the bell")
ax.set_ylabel("Paths needed, plain = 1 (log scale)")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "15.2/fit",
  title: "Is the known price still known?",
  prints: ["SYNTHETIC", "the share", "old vol", "control off by"],
  code: String.raw`import os
import pandas as pd

if os.path.exists("prices.csv"):
    # Your own file: the last column of numbers is taken as the price
    file = pd.read_csv("prices.csv")
    series = file.select_dtypes("number").iloc[:, -1].dropna().to_numpy()
    returns = np.diff(np.log(series))
    print(f"Your file: {len(returns):,} daily log returns")
else:
    # SYNTHETIC returns, not a real market: calm days, and some with a crash
    maker = np.random.default_rng(seed=5)
    crash = maker.random(1500) < 0.01
    returns = 0.0105 * maker.standard_normal(1500) - 0.08 * crash
    print("SYNTHETIC daily returns with crashes")

sigma = returns.std(ddof=1) * np.sqrt(252)
# Under Q a day must earn the bank rate on average, whatever its shape
days = returns - np.log(np.exp(returns).mean()) + 0.05 / 252

rng = np.random.default_rng(seed=8)
months = np.zeros((40_000, 12))
for _ in range(21):                               # 21 days drawn from the file
    months += rng.choice(days, size=months.shape)
p = 100 * np.exp(np.cumsum(months, axis=1))
x = D * np.maximum(p.mean(axis=1) - 100, 0)
g = D * np.maximum(np.exp(np.log(p).mean(axis=1)) - 100, 0)

print(f"volatility {sigma:.1%}")
price, half = with_range(x)
print(f"{'no control':<20}{price:8.4f} ± {half:.4f}")
for name, y, known in (
        ("the share", D * p[:, -1], 100.0),
        ("geometric, new vol", g, known_geometric(sigma)),
        ("geometric, old vol", g, known_geometric(0.20))):   # nobody updated it
    better, _, _ = use(x, y, known)
    price, half = with_range(better)
    off = (y.mean() - known) / (y.std() / np.sqrt(len(y)))
    print(f"{name:<20}{price:8.4f} ± {half:.4f}   control off by {off:+5.1f} SE")`,
};

const exercise: Cell = {
  id: "15.2/exercise",
  title: "Your turn: with_control",
  code: String.raw`import numpy as np

def with_control(x, y, known):
    """x: payoffs, one per path. y: the control on the same paths, with the
    known average. Give back three numbers: the corrected price, its
    standard error, and the coefficient that you used."""
    raise NotImplementedError


wool = np.array([160.0, 265, 215, 300, 110])
sheep = np.array([50.0, 90, 70, 100, 40])
print(with_control(wool, sheep, known=60))`,
  check: String.raw`import numpy as np
wool = np.array([160.0, 265, 215, 300, 110])
sheep = np.array([50.0, 90, 70, 100, 40])
out = with_control(wool, sheep, 60)
expect(out is not None and np.size(out) == 3, "Give back three numbers: price, standard error, coefficient.")
price, se, c = (float(v) for v in out)
expect(not close(price, 240, 1e-6), "The sign is the wrong way round. The sampled farms have more sheep than the average farm, so the estimate has to come down.")
expect(close(c, 3, 1e-9), f"For the farms the coefficient is 7,800/2,600 = 3. Yours is {c:.3f}. It is the covariance of x and y, divided by the variance of y, both with the same divisor.")
expect(close(price, 180, 1e-9), f"For the farms the corrected average is 210 - 3 x (70 - 60) = 180. Yours is {price:.3f}.")
left = wool - 3 * sheep
expect(not close(se, wool.std(ddof=1) / 5**0.5, 1e-6), "This is the standard error of the payoffs before the correction. Take the spread of the corrected ones.")
expect(not close(se, left.std(ddof=1), 1e-6), "This is the spread of one corrected result. Divide by the root of the number of paths.")
expect(close(se, left.std(ddof=1) / 5**0.5, 1e-6) or close(se, left.std(ddof=0) / 5**0.5, 1e-6) or close(se, left.std(ddof=0) / 3**0.5, 1e-6), f"The standard error for the farms should be about {left.std(ddof=1) / 5**0.5:.3f}. Yours is {se:.3f}.")
rng = np.random.default_rng(seed=1)
y = rng.standard_normal(1000)
out = with_control(2 - 5 * y, y, 0.0)
expect(close(out[0], 2, 1e-9) and close(out[2], -5, 1e-9), "It fails when the payoff falls as the control rises. The coefficient may be negative.")`,
  solution: String.raw`import numpy as np

def with_control(x, y, known):
    """x: payoffs, one per path. y: the control on the same paths, with the
    known average. Give back three numbers: the corrected price, its
    standard error, and the coefficient that you used."""
    c = np.cov(x, y)[0, 1] / y.var(ddof=1)
    better = x - c * (y - known)
    return better.mean(), better.std(ddof=1) / np.sqrt(len(better)), c


wool = np.array([160.0, 265, 215, 300, 110])
sheep = np.array([50.0, 90, 70, 100, 40])
print(with_control(wool, sheep, known=60))`,
};

export const cells = { far, mirror, control, check, work, sensitivity, fit, exercise };
