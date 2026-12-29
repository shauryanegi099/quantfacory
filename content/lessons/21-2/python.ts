import type { Cell } from "@/lib/python/types";

const stats: Cell = {
  id: "21.2/stats",
  title: "The pricer, in Python",
  prints: ["Welford", "NumPy", "the call"],
  code: String.raw`import numpy as np

class RunningStats:
    """Count, mean and sum of squares. The numbers are not kept."""
    def __init__(self):
        self.n, self.m, self.s = 0, 0.0, 0.0

    def add(self, x):
        self.n += 1
        before = x - self.m
        self.m += before / self.n
        self.s += before * (x - self.m)

    def error(self):
        return np.sqrt(self.s / (self.n - 1) / self.n)

def payoffs(rng, n):
    """Discounted payoffs of a call: 100, strike 100, 5%, 20%, one year."""
    end = 100 * np.exp(0.03 + 0.20 * rng.standard_normal(n))
    return np.exp(-0.05) * np.maximum(end - 100, 0)

rng = np.random.default_rng(seed=2026)
x = payoffs(rng, 200_000)
stats = RunningStats()
for value in x:
    stats.add(value)

print(f"Welford   mean {stats.m:.10f}   error {stats.error():.10f}")
print(f"NumPy     mean {x.mean():.10f}   error "
      f"{x.std(ddof=1) / np.sqrt(len(x)):.10f}")
print(f"the call  {stats.m:.4f} ± {1.96 * stats.error():.4f}")`,
};

const check: Cell = {
  id: "21.2/check",
  title: "Known answers, and a formula that breaks",
  prints: ["over a grid", "off by", "stored sums"],
  code: String.raw`# 1. The call as an average over a fine grid of outcomes, without chance
z = np.linspace(-10, 10, 200_001)
weight = np.exp(-z**2 / 2)
weight /= weight.sum()
end = 100 * np.exp(0.03 + 0.20 * z)
grid = np.exp(-0.05) * np.sum(weight * np.maximum(end - 100, 0))
print(f"over a grid {grid:.4f}, simulated {stats.m:.4f}, "
      f"off by {(stats.m - grid) / stats.error():+.2f} errors")

# 2. The spread of numbers that sit far from zero. The true value is 1
print("\nnumbers around     stored sums     Welford")
rng = np.random.default_rng(seed=4)
noise = rng.standard_normal(20_000)
noise = (noise - noise.mean()) / noise.std(ddof=1)
for centre in (0, 1e4, 1e6, 1e8, 1e9):
    y = centre + noise
    n, total, squares = len(y), 0.0, 0.0
    walk = RunningStats()
    for value in y:
        total += value                 # the formula of the textbook:
        squares += value * value       # keep the sum and the sum of squares
        walk.add(value)
    textbook = (squares - total**2 / n) / (n - 1)
    print(f"{centre:14,.0f}{textbook:16.4f}{walk.s / (n - 1):12.4f}")`,
};

const sensitivity: Cell = {
  id: "21.2/sensitivity",
  title: "How many threads share the seed?",
  prints: ["threads", "expected"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=7)
runs, each = 4000, 400
threads = np.array([1, 2, 3, 4, 6, 8, 12, 16])
z = rng.standard_normal(2_000_000)          # to know what to expect

x = payoffs(rng, runs * each).reshape(runs, each)
mean, sd = x.mean(axis=1), x.std(axis=1, ddof=1)
held, expected = [], []
for k in threads:                           # each path counted k times
    half = 1.96 * sd / np.sqrt(k * each)
    held.append(np.mean(np.abs(mean - 10.4506) < half))
    expected.append(np.mean(np.abs(z) < 1.96 / np.sqrt(k)))

print("threads   ranges that hold   expected")
for k, a, b in zip(threads, held, expected):
    print(f"{k:7}{a:19.1%}{b:11.1%}")

fig, ax = plt.subplots()
ax.axhline(95, color="C0", label="own seeds, at any number of threads")
ax.plot(threads, 100 * np.array(expected), "--", color="C2", label="expected")
ax.plot(threads, 100 * np.array(held), "o", color="C1", label="one seed for all")
ax.set(xlabel="Threads that share the seed", ylabel="Ranges that hold, %",
       ylim=(0, 100))
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "21.2/fit",
  title: "How much faster with more threads?",
  prints: ["SYNTHETIC", "part that cannot be shared", "8 threads", "from 1 to 4"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

# SYNTHETIC times of a pricer in ms, five runs for each number of threads.
# Made with: 30 ms that one thread does alone, 800 ms that can be shared,
# and four fast cores. Each further core is worth 0.4 of a fast one.
rng = np.random.default_rng(seed=12)
threads = np.repeat(np.arange(1, 9), 5)
power = np.minimum(threads, 4) + 0.4 * np.maximum(threads - 4, 0)
ms = (30 + 800 / power) * (1 + 0.03 * rng.standard_normal(len(threads)))

def fitted(k, y):
    """Least squares for y = alone + shared / k, in relative errors."""
    A = np.column_stack([np.ones(len(k)), 1 / k])
    W = 1 / y
    beta = np.linalg.lstsq(A * W[:, None], y * W, rcond=None)[0]
    left = 1 - (A @ beta) * W
    cov = np.linalg.inv((A * W[:, None]).T @ (A * W[:, None]))
    noise = np.sum(left**2) / (len(k) - 2)
    return beta, 1.96 * np.sqrt(noise * np.diag(cov))

print("SYNTHETIC: 40 runs, times in ms")
for name, use in (("all runs", threads <= 8), ("from 1 to 4", threads <= 4)):
    beta, half = fitted(threads[use], ms[use])
    print(f"{name:<12} part that cannot be shared {beta[0]:5.0f} ± {half[0]:3.0f}"
          f",  shared {beta[1]:4.0f} ± {half[1]:3.0f}")
print(f"8 threads: measured {ms[threads == 8].mean():.0f} ms, "
      f"foreseen from 1 to 4: {beta[0] + beta[1] / 8:.0f} ms")

fig, ax = plt.subplots()
k = np.linspace(1, 8, 200)
ax.plot(threads, ms, "o", color="C1", alpha=0.6, label="SYNTHETIC times")
ax.plot(k, beta[0] + beta[1] / k, color="C0", label="fitted to 1 to 4 threads")
ax.set(xlabel="Threads", ylabel="Time, ms", ylim=(0, None))
ax.legend()
plt.show()`,
};

const pooled: Cell = {
  id: "21.2/pooled",
  title: "Your turn: join the threads",
  code: String.raw`import numpy as np

def pooled(parts):
    """Join the results of several threads.
    Each part is (n, mean, squares), where squares is the sum
    of the squared distances to the part's own mean.
    Return (n, mean, squares) for all."""
    raise NotImplementedError

rng = np.random.default_rng(seed=1)
x = rng.exponential(10.0, 1000)
parts = [(len(p), p.mean(), np.sum((p - p.mean())**2))
         for p in (x[:200], x[200:250], x[250:])]
n, mean, squares = pooled(parts)
print(f"joined   {n}  {mean:.6f}  {squares:.4f}")
squares = np.sum((x - x.mean())**2)
print(f"at once  {len(x)}  {x.mean():.6f}  {squares:.4f}")`,
  check: String.raw`def part(v):
    v = np.asarray(v, float)
    return (len(v), v.mean() if len(v) else 0.0, np.sum((v - v.mean())**2) if len(v) else 0.0)
r = np.random.default_rng(8)
expect(pooled([(2, 1.0, 3.0)]) is not None, "pooled gives nothing back. Does it end with a return line?")
a, b, c = r.normal(5, 2, 40), r.normal(9, 1, 7), r.normal(0, 3, 300)
n, m, s = pooled([part(a)])
expect(n == 40 and close(m, a.mean(), 1e-9) and close(s, part(a)[2], 1e-7), "A single part must come back unchanged.")
n, m, s = pooled([part(a), part(b)])
both = np.append(a, b)
expect(n == 47, "The counts add up.")
expect(not close(m, (a.mean() + b.mean()) / 2, 1e-9), "The parts have different sizes, so their means do not count equally.")
expect(close(m, both.mean(), 1e-9), "The joined mean is not the mean of all numbers. Weight the gap with the share of the new part.")
expect(not close(s, part(a)[2] + part(b)[2], 1e-7), "The two sums of squares are not enough. The gap between the means is missing.")
expect(close(s, part(both)[2], 1e-7), "The sum of squares is not right. Did you update the mean before you used the gap?")
n, m, s = pooled([part(a), part(b), part(c)])
every = np.concatenate([a, b, c])
expect(n == 347 and close(m, every.mean(), 1e-9) and close(s, part(every)[2], 1e-6), "Two parts work, three do not. Join them one after the other.")
n, m, s = pooled([part([]), part(a)])
expect(n == 40 and close(m, a.mean(), 1e-9), "A thread may have had no paths at all. An empty part must change nothing.")`,
  solution: String.raw`import numpy as np

def pooled(parts):
    n, mean, squares = 0, 0.0, 0.0
    for count, other, own in parts:
        if count == 0:
            continue
        gap = other - mean
        total = n + count
        squares += own + gap**2 * n * count / total
        mean += gap * count / total
        n = total
    return n, mean, squares

rng = np.random.default_rng(seed=1)
x = rng.exponential(10.0, 1000)
parts = [(len(p), p.mean(), np.sum((p - p.mean())**2))
         for p in (x[:200], x[200:250], x[250:])]
n, mean, squares = pooled(parts)
print(f"joined   {n}  {mean:.6f}  {squares:.4f}")
squares = np.sum((x - x.mean())**2)
print(f"at once  {len(x)}  {x.mean():.6f}  {squares:.4f}")`,
};

export const cells = { stats, check, sensitivity, fit, pooled };
