import type { Cell } from "@/lib/python/types";

const hindsight: Cell = {
  id: "13.4/hindsight",
  title: "A whole year from two random numbers",
  prints: ["every moment", "month ends"],
  code: String.raw`import numpy as np

S0, r, sigma, T = 100.0, 0.05, 0.20, 1.0


def lowest(x, y, dt, u, sigma=sigma):
    """Lowest log price between two ends x and y that lie dt apart.
    u is a uniform random number (lesson 6.7)."""
    return (x + y - np.sqrt((y - x)**2 - 2 * sigma**2 * dt * np.log(u))) / 2


def show(name, pay):
    half = 1.96 * pay.std(ddof=1) / np.sqrt(len(pay))
    print(f"{name:<26}{pay.mean():>8.3f} ± {half:.3f}")


D, n = np.exp(-r * T), 200_000
rng = np.random.default_rng(seed=134)
end = (r - sigma**2 / 2) * T + sigma * np.sqrt(T) * rng.standard_normal(n)
low = lowest(0, end, T, rng.random(n))
show("lowest of every moment", D * S0 * (np.exp(end) - np.exp(low)))
show("ordinary call", D * S0 * np.maximum(np.exp(end) - 1, 0))

for name, looks, paths in (("lowest of 252 closes", 252, 20_000),
                           ("lowest of 12 month ends", 12, 100_000)):
    rng = np.random.default_rng(seed=135)
    dt = T / looks
    moves = sigma * np.sqrt(dt) * rng.standard_normal((paths, looks))
    x = np.cumsum((r - sigma**2 / 2) * dt + moves, axis=1)
    low = np.minimum(x.min(axis=1), 0)                 # today counts too
    show(name, D * S0 * (np.exp(x[:, -1]) - np.exp(low)))`,
};

const check: Cell = {
  id: "13.4/check",
  title: "Three witnesses",
  prints: ["grid", "straddle", "All passed: True"],
  code: String.raw`# 1. No random numbers: a grid of end points and a grid of u
z = np.linspace(-7, 7, 1401)
bell = np.exp(-z**2 / 2) / np.exp(-z**2 / 2).sum()
u = (np.arange(4000) + 0.5) / 4000
x = (r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z
low = np.exp(lowest(0, x[:, None], T, u)).mean(axis=1)
exact = D * S0 * np.sum(bell * (np.exp(x) - low))
print(f"grid, every moment:       {exact:.3f}   (reference 17.217)")

# 2. Cut the year in two halves. The law of the lowest price must not change
rng = np.random.default_rng(seed=136)
half, n = T / 2, 200_000
nu = r - sigma**2 / 2
a = nu * half + sigma * np.sqrt(half) * rng.standard_normal(n)
b = a + nu * half + sigma * np.sqrt(half) * rng.standard_normal(n)
low = np.minimum(lowest(0, a, half, rng.random(n)),
                 lowest(a, b, half, rng.random(n)))
pay = D * S0 * (np.exp(b) - np.exp(low))
error = pay.std(ddof=1) / np.sqrt(n)
print(f"two halves:               {pay.mean():.3f} ± {1.96 * error:.3f}")

# 3. A price without a trend and with steps in money, 20 a year
X = 20 * z
low = (X[:, None] - np.sqrt(X[:, None]**2 - 2 * 400 * np.log(u))) / 2
look = np.sum(bell * (X - low.mean(axis=1)))
straddle = np.sum(bell * np.abs(X))
print(f"no trend, hindsight:      {look:.3f}")
print(f"no trend, straddle:       {straddle:.3f}")
tests = [abs(exact - 17.217) < 0.01, abs(look - straddle) < 0.01,
         abs(pay.mean() - exact) < 3 * error]
print("All passed:", bool(all(tests)))`,
};

const later: Cell = {
  id: "13.4/later",
  title: "Two worlds with the same options today",
  prints: ["starts in a year, k = .8 1 1.2:   24.88   11.02", "25.05   10.42"],
  code: String.raw`z = np.linspace(-8, 8, 8001)
bell = np.exp(-z**2 / 2) / np.exp(-z**2 / 2).sum()


def call(k, vol, T=1.0):
    """Call per unit of the share, strike k times the price at the start:
    the payoff averaged over a grid of outcomes under Q, for a GIVEN vol."""
    R = np.exp((r - vol**2 / 2) * T + vol * np.sqrt(T) * z)
    return np.exp(-r * T) * np.sum(bell * np.maximum(R - k, 0))


H, L = 0.25**2, 0.18**2                          # variance of a year
worlds = {"second year repeats the first": [(H, H), (L, L)],
          "total drawn on its own": [(H, H), (H, 2 * L - H),
                                     (L, 2 * H - L), (L, L)]}
for name, futures in worlds.items():
    one = [100 * np.mean([call(K / 100, np.sqrt(a)) for a, b in futures])
           for K in (80, 100, 120)]
    two = [100 * np.mean([call(K / 100, np.sqrt((a + b) / 2), 2.0)
                          for a, b in futures]) for K in (80, 100, 120)]
    start = [100 * np.mean([call(k, np.sqrt(b)) for a, b in futures])
             for k in (0.8, 1.0, 1.2)]
    print(name)
    print("  today, 1 year, K = 80 100 120: ", *(f"{v:7.2f}" for v in one))
    print("  today, 2 years, K = 80 100 120:", *(f"{v:7.2f}" for v in two))
    print("  starts in a year, k = .8 1 1.2:", *(f"{v:7.2f}" for v in start))`,
};

const sensitivity: Cell = {
  id: "13.4/sensitivity",
  title: "Three years of a ratchet",
  prints: ["10.48", "level", "slope"],
  code: String.raw`import matplotlib.pyplot as plt


def piece(cap, vol, slope=0.0):
    """One year: the rise, at least 0 and at most the cap, per 100. The option
    at the cap has a volatility that is lower by 'slope'."""
    return 100 * (call(1, vol) - call(1 + cap, vol - slope))


def ratchet(years=3, cap=0.08, vol=0.20, slope=0.0):
    return piece(cap, vol, slope) * np.exp(-r * np.arange(years)).sum()


base = ratchet()
print(f"three years, cap 8%, one volatility of 20%: {base:.2f}\n")
for name, change in (("level of the volatility +2 points", dict(vol=0.22)),
                     ("slope of 2 points", dict(slope=0.02)),
                     ("cap 9% in place of 8%", dict(cap=0.09)),
                     ("cap 30%, level +2 points", dict(cap=0.30, vol=0.22))):
    price = ratchet(**change)
    old = ratchet(cap=change.get("cap", 0.08)) if "vol" in change else base
    print(f"{name:<36}{price:>7.2f}{price - old:>+8.2f}")

vols = np.linspace(0.08, 0.40, 33)
fig, ax = plt.subplots(figsize=(6.5, 3.6))
for slope, color in ((0, "C0"), (0.01, "C4"), (0.02, "C2"), (0.03, "C1")):
    ax.plot(100 * vols, [ratchet(vol=v, slope=slope) for v in vols], color=color,
            label=f"slope {100 * slope:.0f} points")
ax.set_xlabel("Volatility at the start of each year, %")
ax.set_ylabel("Three years, cap 8%")
ax.set_ylim(0, 20)
ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "13.4/fit",
  title: "Which smile will the next year have?",
  prints: ["SYNTHETIC", "today's smile", "last 60 months"],
  code: String.raw`# SYNTHETIC record: at each of 60 month ends the volatility of one-year
# options at 100% and at 108% of the share price. Not from a real market.
maker = np.random.default_rng(seed=1349)
level, slope = np.empty(60), np.empty(60)
v, s = 0.20, 0.018
for i in range(60):
    v = v + 0.15 * (0.20 - v) + 0.012 * maker.standard_normal()
    s = s + 0.20 * (0.018 - s) + 0.003 * maker.standard_normal()
    level[i], slope[i] = v, s
print("SYNTHETIC record of 60 months")
print(f"level: {level.mean():.1%} on average, from {level.min():.1%} "
      f"to {level.max():.1%}")
print(f"slope: {100 * slope.mean():.1f} points, from {100 * slope.min():.1f} "
      f"to {100 * slope.max():.1f}\n")

flat = piece(0.08, level[-1])
now = piece(0.08, level[-1], slope[-1])
past = np.array([piece(0.08, a, b) for a, b in zip(level, slope)])
print("One year of the ratchet, cap 8%")
print(f"  one volatility, no slope:    {flat:.2f}")
print(f"  today's smile kept for ever: {now:.2f}")
print(f"  smiles of the last 60 months: {np.quantile(past, 0.05):.2f} to "
      f"{np.quantile(past, 0.95):.2f}")
only_level = np.array([piece(0.08, a, slope.mean()) for a in level])
only_slope = np.array([piece(0.08, level.mean(), b) for b in slope])
print(f"  typical change from the level alone: {only_level.std():.2f}")
print(f"  typical change from the slope alone: {only_slope.std():.2f}")`,
};

const exercise: Cell = {
  id: "13.4/exercise",
  title: "Your turn: ratchet_pays",
  code: String.raw`import numpy as np


def ratchet_pays(prices, cap, amount):
    """prices are the share prices at the start and at the end of each year:
    today, after one year, after two years, and so on. For each year the
    contract credits the rise in percent of that year's own start, at least
    0 and at most the cap. All credits are based on the same amount.
    Give back the sum of the credits in money."""
    raise NotImplementedError


print(ratchet_pays([100, 120, 102, 107.1, 117.81], 0.08, 1000))`,
  check: String.raw`p = [100, 120, 102, 107.1, 117.81]
out = ratchet_pays(p, 0.08, 1000)
expect(out is not None, "ratchet_pays gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Give back one number, the sum over all years.")
out = float(out)
expect(not close(out, 350, 1e-6), "That is the sum without the cap. Each year may credit at most 8%.")
expect(not close(out, 60, 1e-6), "The second year fell by 15%. It must count as 0, not as a loss.")
expect(not close(out, 80, 1e-6), "That is 8% only once. Each year has its own start and its own cap.")
expect(not close(out, 0.21, 1e-9), "Those are percentages. Multiply by the amount.")
expect(close(out, 210, 1e-6), f"The credits are 8%, 0%, 5% and 8% of 1000, so 210. Yours is {out:.4f}.")
expect(close(float(ratchet_pays([50, 51, 40, 50], 0.10, 200)), 24, 1e-9), "Wrong with other numbers. Divide each rise by the price at the start of THAT year, and use cap and amount from the arguments.")
expect(close(float(ratchet_pays([80, 70, 60], 0.05, 500)), 0, 1e-12), "If the price only falls, nothing is credited.")`,
  solution: String.raw`import numpy as np


def ratchet_pays(prices, cap, amount):
    """Sum of the yearly rises, each at least 0 and at most the cap."""
    prices = np.asarray(prices, float)
    rises = prices[1:] / prices[:-1] - 1
    return amount * np.clip(rises, 0, cap).sum()


print(ratchet_pays([100, 120, 102, 107.1, 117.81], 0.08, 1000))`,
};

export const cells = { hindsight, later, check, sensitivity, fit, exercise };
