import type { Cell } from "@/lib/python/types";

const clock: Cell = {
  id: "23.3/clock",
  title: "Returns on a random clock",
  prints: ["Moves beyond", "Horizon"],
  code: String.raw`import numpy as np
from scipy.stats import norm

# Daily numbers in %. The clock runs one day per day on average, and its
# variance is nu per day. sigma: spread per day of the clock, theta: drift on it.
sigma, theta, nu = 1.0, -0.10, 1.0
rng = np.random.default_rng(seed=233)

def returns(days, n, g=rng):
    """n returns over the given number of days."""
    G = g.gamma(days / nu, nu, n)                   # how far the clock ran
    return theta * G + sigma * np.sqrt(G) * g.standard_normal(n)

def cumulants(days):
    """Mean, variance, and the numbers behind skew and heavy tails."""
    return days * np.array([
        theta, sigma**2 + nu * theta**2,
        nu * theta * (3 * sigma**2 + 2 * nu * theta**2),
        3 * nu * sigma**4 + 12 * nu**2 * sigma**2 * theta**2
        + 6 * nu**3 * theta**4])

x = returns(1, 2_000_000)
spread = np.sqrt(cumulants(1)[1])
print("Moves beyond    per 10,000 days    normal curve")
for k in (2, 3, 4, 5):
    seen = 1e4 * np.mean(np.abs(x - theta) > k * spread)
    print(f"{k} spreads {seen:16.1f} {1e4 * 2 * norm.sf(k):15.2f}")

print("\nHorizon      skew    excess kurtosis    simulated")
for days in (1, 5, 21, 252):
    m, v, c3, c4 = cumulants(days)
    y = returns(days, 400_000)
    y = (y - y.mean()) / y.std()
    print(f"{days:4d} days {c3 / v**1.5:8.2f} {c4 / v**2:14.2f} "
          f"{np.mean(y**4) - 3:14.2f}")`,
};

const density: Cell = {
  id: "23.3/density",
  title: "From the characteristic function to a curve",
  prints: ["One day in 1000", "days"],
  code: String.raw`def phi(u, days, sigma=sigma, theta=theta, nu=nu):
    """Average of exp(i u X) for the return over some days."""
    return (1 - 1j * u * theta * nu + sigma**2 * nu * u**2 / 2)**(-days / nu)

def below(x, days, terms=4000, wide=None, **par):
    """Chance of a return below x: the curve as a sum of cosines, summed up."""
    m, v = cumulants(days)[:2]
    L = wide or 14 * np.sqrt(v) + 20
    a = m - L
    u = np.arange(terms) * np.pi / (2 * L)
    A = (phi(u, days, **par) * np.exp(-1j * u * a)).real / L
    x = np.atleast_1d(np.asarray(x, float))
    waves = np.sin(np.outer(x - a, u[1:])) / u[1:]
    return A[0] / 2 * (x - a) + waves @ A[1:]

def worst(days, p=0.001):
    """The return that is undercut with chance p."""
    lo, hi = -60.0 * np.sqrt(days), 0.0
    for _ in range(50):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if below(mid, days)[0] < p else (lo, mid)
    return mid

one = worst(1)
print("One day in 1000 (one period in 1000) is worse than")
print("days    this model    one day times root    normal curve")
for days in (1, 5, 10, 21):
    n = theta * days + np.sqrt(cumulants(days)[1]) * norm.ppf(0.001)
    print(f"{days:3d} {worst(days):12.1f}% {one * np.sqrt(days):15.1f}% "
          f"{n:16.1f}%")`,
};

const check: Cell = {
  id: "23.3/check",
  title: "Three tests",
  prints: ["Laplace", "Simulated", "All passed: True"],
  code: String.raw`# Test 1: with theta = 0 and nu = 1 day, one day has Laplace's curve,
# and the chance of a return below -x is exp(-sqrt(2) x / sigma) / 2.
points = np.array([-1.0, -2.0, -4.0])
exact = np.exp(np.sqrt(2) * points) / 2
got = below(points, 1, terms=20_000, theta=0.0)
print("Laplace:", np.round(exact, 5), " cosines:", np.round(got, 5))

# Test 2: the characteristic function against a simulation, for five days
y = returns(5, 400_000, np.random.default_rng(seed=5))
u = np.array([0.2, 0.5, 1.0])
sim = np.exp(1j * np.outer(u, y)).mean(axis=1)
gap = np.abs(sim - phi(u, 5)).max()
print(f"Simulated and exact average arrow: largest gap {gap:.4f}")

# Test 3: two halves of a week make a week (independent parts multiply)
same = np.abs(phi(u, 2) * phi(u, 3) - phi(u, 5)).max()
print(f"Two days times three days is five days: gap {same:.0e}")
print("All passed:", bool(np.abs(exact - got).max() < 2e-4 and gap < 0.006
                          and same < 1e-12))`,
};

const sensitivity: Cell = {
  id: "23.3/sensitivity",
  title: "What the clock does to option prices",
  prints: ["Strike", "variance of the clock"],
  code: String.raw`import matplotlib.pyplot as plt

def option_prices(strikes, days, theta, nu, S=100.0, n=400_000):
    """Calls above S and puts below, by averaging. The total variance is the
    same for all theta and nu, and the average of the end price is S."""
    g = np.random.default_rng(seed=7)
    total = 1.2**2                                      # % per day, squared
    s = np.sqrt(total - nu * theta**2)
    G = g.gamma(days / nu, nu, n) if nu > 0 else np.full(n, float(days))
    z = g.standard_normal(n // 2)
    X = theta * G + s * np.sqrt(G) * np.concatenate([z, -z])
    end = np.exp(X / 100)
    end *= S / end.mean()
    return np.array([np.maximum(K - end, 0).mean() if K < S
                     else np.maximum(end - K, 0).mean() for K in strikes])

strikes = np.array([85, 90, 95, 100, 105, 110])
base = option_prices(strikes, 21, 0.0, 0.0)
print("One month. Price with a random clock over the price without")
print("Strike:" + " " * 23 + "".join(f"{k:7d}" for k in strikes))
fig, ax = plt.subplots()
for th, v, name, color in ((0.0, 1.0, "variance of the clock 1 day", "C4"),
                           (0.0, 50.0, "variance of the clock 50", "C0"),
                           (-0.08, 50.0, "50, and leaning down", "C1")):
    ratio = option_prices(strikes, 21, th, v) / base
    print(f"{name:30s}" + "".join(f"{q:7.2f}" for q in ratio))
    ax.semilogy(strikes, ratio, "o-", color=color, label=name)
ax.axhline(1, color="C2", linestyle="--")
ax.set_xlabel("Strike")
ax.set_ylabel("Price with the clock / without")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.3/fit",
  title: "Fit one day, predict a month",
  prints: ["SYNTHETIC", "Fitted", "Horizon"],
  code: String.raw`from scipy.optimize import minimize

# SYNTHETIC: 20 years of daily returns in %. World 1 follows the model. In world
# 2 the size of the moves has a memory: calm and wild weeks take turns.
maker = np.random.default_rng(seed=2330)
days = 5040
G = maker.gamma(1.0, 1.0, days)
free = np.sqrt(G) * maker.standard_normal(days)
level = np.zeros(days)
for d in range(1, days):
    level[d] = 0.98 * level[d - 1] + 0.12 * maker.standard_normal()
memory = np.exp(level - level.var()) * maker.standard_normal(days)

grid = np.linspace(-30, 30, 3001)
def log_curve(s, v):
    """Log of the one-day density on a grid, from the characteristic function."""
    u = np.arange(1500) * np.pi / 60
    A = (phi(u, 1, s, 0.0, v) * np.exp(30j * u)).real / 30
    A[0] /= 2
    f = np.zeros(grid.size)
    for part in np.array_split(np.arange(1500), 5):
        f += np.cos(np.outer(grid + 30, u[part])) @ A[part]
    return np.log(np.maximum(f, 1e-12))

def kurt(y):
    return np.mean(y**4) / np.mean(y**2)**2 - 3

print("SYNTHETIC returns, 5,040 days")
for name, y in (("follows the model", free), ("size with a memory", memory)):
    def loss(q):
        return -np.interp(y, grid, log_curve(np.exp(q[0]), np.exp(q[1]))).sum()
    q = minimize(loss, [np.log(y.std()), -0.3], method="Nelder-Mead",
                 options={"maxiter": 24, "xatol": 0.02, "fatol": 0.5}).x
    s, v = np.exp(q)
    print(f"\nWorld that {name}. Fitted: sigma {s:.2f}, nu {v:.2f}")
    print("Horizon    kurtosis, model    kurtosis, data")
    for h in (1, 5, 21):
        block = y[:days // h * h].reshape(-1, h).sum(axis=1)
        print(f"{h:4d} days {3 * v / h:12.2f} {kurt(block):16.2f}")`,
};

const exercise: Cell = {
  id: "23.3/exercise",
  title: "Your turn: run the clock",
  code: String.raw`import numpy as np

def clock_returns(days, n, sigma, theta, nu, rng):
    """n returns over the given number of days. The clock adds a
    gamma number with mean "days" and variance nu * days.
    On the clock the price has drift theta and spread sigma."""
    raise NotImplementedError


rng = np.random.default_rng(1)
x = clock_returns(5, 200_000, 1.0, -0.2, 2.0, rng)
print(round(x.mean(), 1), round(x.var(), 1))`,
  check: String.raw`import numpy as np
g = np.random.default_rng(4)
x = clock_returns(5, 300_000, 1.0, -0.2, 2.0, g)
expect(x is not None, "clock_returns gives nothing back. Does it end with a return line?")
x = np.asarray(x, float)
expect(x.shape == (300_000,), f"There must be n returns. You give back the shape {x.shape}.")
expect(close(x.mean(), -1.0, 0.03), f"The average should be theta times days = -1.0. Yours is {x.mean():.2f}. Is the average of the clock equal to the number of days?")
expect(not close(x.var(), 5.0, 0.12), "The variance is only sigma squared times days. The random clock must also move the drift part: use theta * G and not theta * days.")
expect(close(x.var(), 5.4, 0.1), f"The variance should be (sigma^2 + nu theta^2) days = 5.4. Yours is {x.var():.2f}.")
y = clock_returns(1, 400_000, 1.0, 0.0, 1.0, g)
k = np.mean(y**4) / np.mean(y**2)**2 - 3
expect(close(k, 3, 0.4), f"One day with nu = 1 should have an excess kurtosis of 3. Yours has {k:.1f}. The gamma number needs shape days / nu and scale nu.")`,
  solution: String.raw`import numpy as np

def clock_returns(days, n, sigma, theta, nu, rng):
    """n returns over the given number of days. The clock adds a
    gamma number with mean "days" and variance nu * days.
    On the clock the price has drift theta and spread sigma."""
    G = rng.gamma(days / nu, nu, n)
    z = rng.standard_normal(n)
    return theta * G + sigma * np.sqrt(G) * z


rng = np.random.default_rng(1)
x = clock_returns(5, 200_000, 1.0, -0.2, 2.0, rng)
print(round(x.mean(), 1), round(x.var(), 1))`,
};

export const cells = { clock, density, check, sensitivity, fit, exercise };
