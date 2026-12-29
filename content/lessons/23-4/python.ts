import type { Cell } from "@/lib/python/types";

const simulate: Cell = {
  id: "23.4/simulate",
  title: "Orders that call orders",
  prints: ["Orders per minute", "came by themselves", "Counts in"],
  code: String.raw`import numpy as np
from scipy.stats import poisson

# Per minute. mu: orders that come by themselves. Each order lifts the rate
# by alpha, and the lift dies out at speed beta.
mu, alpha, beta = 1.0, 1.6, 2.0
n = alpha / beta                                    # children per order
rng = np.random.default_rng(seed=234)

def hawkes(minutes, mu, alpha, beta, g):
    """Times of all orders, family by family. Returns the times and how many
    of them came by themselves."""
    parents = g.uniform(0, minutes, g.poisson(mu * minutes))
    alone, families = parents.size, [parents]
    while parents.size:
        kids = g.poisson(alpha / beta, parents.size).astype(int)
        times = np.repeat(parents, kids) + g.exponential(1 / beta, kids.sum())
        parents = times[times < minutes]
        families.append(parents)
    return np.sort(np.concatenate(families)), alone

minutes = 20_000
orders, alone = hawkes(minutes, mu, alpha, beta, rng)
print(f"Orders per minute: {orders.size / minutes:.2f}, "
      f"formula mu / (1 - n) = {mu / (1 - n):.2f}")
print(f"Share that came by themselves: {alone / orders.size:.0%}")

print("\nCounts in    mean   spread   spread if no order knew of another")
for w in (1, 10, 60):
    c = np.histogram(orders, np.arange(0, minutes + w, w))[0]
    print(f"{w:4d} min {c.mean():9.1f} {c.std():8.1f} {np.sqrt(c.mean()):12.1f}")

ten = np.histogram(orders, np.arange(0, minutes + 10, 10))[0]
print("\nIn ten minutes, exceeded once in 1,000 times")
print(f"Orders that call orders: {np.quantile(ten, 0.999):.0f}")
print(f"The same number of independent orders: {poisson.ppf(0.999, 50):.0f}")
print(f"More than 90 orders: in {np.mean(ten > 90):.1%} of all periods, "
      f"independent {poisson.sf(90, 50):.0e}")`,
};

const likelihood: Cell = {
  id: "23.4/likelihood",
  title: "Find the numbers from the times",
  prints: ["Fitted", "children per order"],
  code: String.raw`from scipy.optimize import minimize

def lifts(times, beta):
    """Sum of exp(-beta (t_i - t_j)) over earlier orders j, for every order i."""
    out, last = np.zeros(times.size), 0.0
    fade = np.exp(-beta * np.diff(times))
    for i in range(1, times.size):
        last = fade[i - 1] * (last + 1)
        out[i] = last
    return out

def loglik(p, times, end):
    """Log likelihood: rates at the orders, minus the total expected number."""
    mu, alpha, beta = p
    rate = mu + alpha * lifts(times, beta)
    expected = mu * end + alpha / beta * np.sum(1 - np.exp(-beta * (end - times)))
    return np.log(rate).sum() - expected

def fit(times, end):
    """The numbers mu, alpha, beta that make the times most likely."""
    f = lambda q: -loglik(np.exp(q), times, end)
    r = times.size / end
    best = minimize(f, np.log([r / 2, 1.0, 2.0]), method="Nelder-Mead",
                    options={"xatol": 2e-3, "fatol": 0.05, "maxiter": 200})
    return np.exp(best.x), -best.fun

day = orders[orders < 390]                          # one trading day
p, best = fit(day, 390)
print(f"One day, {day.size} orders. Fitted: mu {p[0]:.2f}, alpha {p[1]:.2f}, "
      f"beta {p[2]:.2f}")
print(f"That is {p[1] / p[2]:.2f} children per order. The truth is {n:.2f}.")
none = day.size * np.log(day.size / 390) - day.size
print(f"Log likelihood better than for independent orders by {best - none:.0f}")`,
};

const check: Cell = {
  id: "23.4/check",
  title: "Three tests",
  prints: ["Variance", "On its own clock", "All passed: True"],
  code: String.raw`from scipy.stats import kstest

# Test 1: the variance of the counts against the formula
def spread2(w, mu, alpha, beta):
    """Variance of the number of orders in w minutes."""
    n, slow = alpha / beta, beta - alpha
    big = 1 / (1 - n)**2
    return mu / (1 - n) * (big * w + (1 - big) * (1 - np.exp(-slow * w)) / slow)

seen = ten.var()
want = spread2(10, mu, alpha, beta)
print(f"Variance of the counts in ten minutes: {seen:.0f}, formula {want:.0f}")

# Test 2: the fast sum of the lifts against the slow one
few = day[:200]
slow = [np.exp(-beta * (t - few[few < t])).sum() for t in few]
same = np.abs(lifts(few, beta) - slow).max()
print(f"Fast and slow sum differ by at most {same:.0e}")

# Test 3: on a clock that runs with the rate, the waits are exponential, mean 1
part = orders[:20_000]
before = lifts(part, beta)[:-1] + 1
wait = np.diff(part)
own = mu * wait + n * before * (1 - np.exp(-beta * wait))
p_own = kstest(own, "expon").pvalue
p_raw = kstest(wait / wait.mean(), "expon").pvalue
print(f"On its own clock: mean wait {own.mean():.3f}, p-value {p_own:.2f}")
print("On our clock: p-value",
      "below 0.000001" if p_raw < 1e-6 else round(p_raw, 3))
print("All passed:", bool(abs(seen / want - 1) < 0.1 and same < 1e-10
                          and p_own > 0.01 and p_raw < 1e-6))`,
};

const sensitivity: Cell = {
  id: "23.4/sensitivity",
  title: "Children per order decide everything",
  prints: ["Children", "0.95"],
  code: String.raw`import matplotlib.pyplot as plt

print("Always 5 orders a minute on average")
print("Children   by themselves   family   echo lasts   once in 1,000,")
print("per order  per minute      size     (minutes)    ten minutes")
g = np.random.default_rng(seed=17)
kids, high = (0.0, 0.3, 0.6, 0.8, 0.9, 0.95), []
for k in kids:
    times, _ = hawkes(40_000, 5 * (1 - k), k * beta, beta, g)
    counts = np.histogram(times, np.arange(1000, 40_001, 10))[0]
    high.append(np.quantile(counts, 0.999))
    print(f"{k:6.2f} {5 * (1 - k):13.2f} {1 / (1 - k):13.1f} "
          f"{1 / (beta * (1 - k)):11.1f} {high[-1]:14.0f}")

fig, ax = plt.subplots()
ax.plot(kids, high, "o-", color="C0", label="Once in 1,000 times")
ax.axhline(50, color="C2", linestyle="--", label="Average")
ax.set_xlabel("Children per order")
ax.set_ylabel("Orders in ten minutes")
ax.legend()
plt.show()`,
};

const fitting: Cell = {
  id: "23.4/fit",
  title: "Echo, or only a busy hour?",
  prints: ["SYNTHETIC", "Echo", "Busy hours"],
  code: String.raw`# SYNTHETIC: a trading day of 390 minutes with about 1,900 orders, in two worlds.
# World 1: orders call orders. World 2: no order knows of another, but the rate
# is high in the morning and in the evening and low at noon.
g = np.random.default_rng(seed=2340)
def shape(t):
    return 0.4 + 1.8 * (2 * t / 390 - 1)**2          # average 1

echo, _ = hawkes(390, 1.0, 1.6, 2.0, g)
tries = np.sort(g.uniform(0, 390, g.poisson(5 * 2.2 * 390)))
busy = tries[g.uniform(0, 2.2, tries.size) < shape(tries)]

grid = np.linspace(0, 390, 3901)
total = np.interp(grid, grid, np.cumsum(shape(grid)) * 0.1)
def own_time(t):
    """Time that runs fast in busy hours, so that the pattern is gone."""
    return np.interp(t, grid, total * 390 / total[-1])

print("SYNTHETIC day          orders   children per order, fitted")
print("                                as it is    pattern removed first")
for name, t in (("Echo", echo), ("Busy hours, no echo", busy)):
    raw, _ = fit(t, 390)
    clean, _ = fit(own_time(t), 390)
    print(f"{name:22s} {t.size:5d} {raw[1] / raw[2]:14.2f} "
          f"{clean[1] / clean[2]:18.2f}")`,
};

const exercise: Cell = {
  id: "23.4/exercise",
  title: "Your turn: the rate before each event",
  code: String.raw`import numpy as np

def rates_before(times, mu, alpha, beta):
    """The rate just before each event. An event at time s lifts
    the rate by alpha. At time t it is alpha * exp(-beta (t-s)).
    The event itself does not count yet. times is sorted."""
    raise NotImplementedError


times = np.array([1.0, 1.5, 4.0])
print(np.round(rates_before(times, 1.0, 1.6, 2.0), 3))`,
  check: String.raw`import numpy as np
t = np.array([1.0, 1.5, 4.0])
r = rates_before(t, 1.0, 1.6, 2.0)
expect(r is not None, "rates_before gives nothing back. Does it end with a return line?")
r = np.asarray(r, float)
expect(r.shape == (3,), f"There must be one rate for each event. You give back the shape {r.shape}.")
expect(close(r[0], 1.0, 1e-9), f"Before the first event the rate is mu = 1. Yours is {r[0]:.3f}. Does the event count itself?")
expect(close(r[1], 1 + 1.6 * np.exp(-1), 1e-6), f"Before the second event the rate should be 1.589. Yours is {r[1]:.3f}.")
expect(not close(r[2], 1 + 1.6 * np.exp(-5), 1e-6), "The third rate counts only the last event before it. All earlier events still count.")
expect(close(r[2], 1 + 1.6 * (np.exp(-5) + np.exp(-6)), 1e-6), f"Before the third event the rate should be 1.015. Yours is {r[2]:.3f}.")
g = np.random.default_rng(3)
t = np.sort(g.uniform(0, 50, 300))
want = [0.5 + 0.7 * np.exp(-0.9 * (s - t[t < s])).sum() for s in t]
expect(close(np.max(np.abs(rates_before(t, 0.5, 0.7, 0.9) - want)), 0, 1e-8), "With 300 events the rates are not right. Check that the sum fades between two events before you add 1.")`,
  solution: String.raw`import numpy as np

def rates_before(times, mu, alpha, beta):
    """The rate just before each event. An event at time s lifts
    the rate by alpha. At time t it is alpha * exp(-beta (t-s)).
    The event itself does not count yet. times is sorted."""
    out = np.zeros(len(times))
    lift = 0.0
    for i, t in enumerate(times):
        if i > 0:
            fade = np.exp(-beta * (t - times[i - 1]))
            lift = (lift + alpha) * fade
        out[i] = mu + lift
    return out


times = np.array([1.0, 1.5, 4.0])
print(np.round(rates_before(times, 1.0, 1.6, 2.0), 3))`,
};

export const cells = { simulate, likelihood, check, sensitivity, fit: fitting, exercise };
