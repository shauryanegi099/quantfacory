import type { Cell } from "@/lib/python/types";

const sampler: Cell = {
  id: "23.1/sampler",
  title: "A walk through the parameters",
  prints: ["Accepted", "Tail index", "Worst day"],
  code: String.raw`import numpy as np
from scipy.special import gammaln
from scipy.stats import t as student

# SYNTHETIC: 500 daily returns in %, heavy tails (index 4), scale 1
y = 0.05 + np.random.default_rng(seed=231).standard_t(4, 500)

def log_target(theta):
    """Log of likelihood times prior, without its constant.
    theta = middle, log of the scale, log of the tail index."""
    m, s, nu = theta[0], np.exp(theta[1]), np.exp(theta[2])
    fit = (gammaln((nu + 1) / 2) - gammaln(nu / 2) - 0.5 * np.log(nu) - theta[1])
    fit = y.size * fit - (nu + 1) / 2 * np.log1p(((y - m) / s)**2 / nu).sum()
    prior = m**2 / 2 + theta[1]**2 / 2 + (theta[2] - np.log(8))**2 / (2 * 0.8**2)
    return fit - prior

def walk(log_p, start, step, draws, seed):
    """Metropolis: propose a normal step, accept with chance min(1, ratio)."""
    rng = np.random.default_rng(seed)
    x, here = np.array(start, float), log_p(start)
    out, accepted = np.empty((draws, x.size)), 0
    for i in range(draws):
        new = x + step * rng.standard_normal(x.size)
        there = log_p(new)
        if np.log(rng.random()) < there - here:
            x, here, accepted = new, there, accepted + 1
        out[i] = x                                # a refusal counts again
    return out, accepted / draws

step = np.array([0.06, 0.05, 0.25])
chain, share = walk(log_target, [0.0, 0.0, 2.0], step, 12_000, seed=1)
chain = chain[2000:]                              # forget the start

scale, tail = np.exp(chain[:, 1]), np.exp(chain[:, 2])
worst = chain[:, 0] + scale * student.ppf(0.001, tail)
def line(name, v):
    low, mid, high = np.quantile(v, [0.025, 0.5, 0.975])
    print(f"{name:12s} {low:7.2f} {mid:7.2f} {high:7.2f}")

print(f"Accepted: {share:.0%} of the steps\n")
print("             2.5%   middle   97.5%")
line("Scale", scale)
line("Tail index", tail)
line("Worst day", worst)
print("(worst day: the return in % that is undercut on one day in 1000)")`,
};

const check: Cell = {
  id: "23.1/check",
  title: "Three tests",
  prints: ["Known answer", "Four walks", "All passed: True"],
  code: String.raw`from scipy.stats import beta

# Test 1: a case with a known answer (lesson 3.4). 14 good months out of 20,
# starting belief Beta(2, 2). The answer is Beta(16, 8).
def log_months(q):
    return 15 * np.log(q[0]) + 7 * np.log(1 - q[0]) if 0 < q[0] < 1 else -np.inf

b, _ = walk(log_months, [0.5], 0.25, 40_000, seed=2)
seen = np.quantile(b[1000:], [0.025, 0.5, 0.975])
true = beta.ppf([0.025, 0.5, 0.975], 16, 8)
print("Known answer:", np.round(true, 3), " walk:", np.round(seen, 3))

# Test 2: four walks from far apart must tell the same story
starts = ([1, 1, 3], [-1, -1, 1], [0, 0.5, 4], [0, -0.5, 0.5])
four = np.array([walk(log_target, s, step, 4000, seed=i + 10)[0][1500:]
                 for i, s in enumerate(starts)])
inside = four.var(axis=1).mean(axis=0)
between = four.mean(axis=1).var(axis=0, ddof=1)
ratio = np.sqrt(1 + between / inside)
print("Four walks, spread of all against spread of one:", np.round(ratio, 3))

# Test 3: how many independent draws is the walk worth?
def effective(x):
    x = x - x.mean()
    f = np.fft.rfft(x, 2 * x.size)
    rho = np.fft.irfft(f * np.conj(f))[:x.size]
    rho = rho / rho[0]
    pairs = rho[1:-1:2] + rho[2::2]
    stop = np.argmax(pairs < 0) if (pairs < 0).any() else pairs.size
    return x.size / (1 + 2 * pairs[:stop].sum())

worth = [effective(chain[:, j]) for j in range(3)]
print("10,000 steps are worth", np.round(worth, -1).astype(int),
      "independent draws")
print("All passed:", bool(np.abs(seen - true).max() < 0.01 and ratio.max() < 1.05
                          and min(worth) > 200))`,
};

const sensitivity: Cell = {
  id: "23.1/sensitivity",
  title: "Step size, and the belief you start from",
  prints: ["Step", "Belief"],
  code: String.raw`import matplotlib.pyplot as plt

print("Step      accepted   worth (tail index)")
fig, axes = plt.subplots(3, 1, sharex=True, figsize=(6.4, 5))
for ax, size, color in zip(axes, (0.08, 1.0, 9.0), ("C1", "C0", "C4")):
    c, a = walk(log_target, [0.0, 0.0, 2.0], size * step, 6000, seed=4)
    print(f"x {size:<5} {a:10.0%} {effective(c[1000:, 2]):12,.0f} of 5,000")
    ax.plot(np.exp(c[:1500, 2]), color=color, linewidth=1)
    ax.set_ylabel(f"step x {size}")
axes[-1].set_xlabel("Steps of the walk (tail index)")
plt.show()

print("\nBelief about the tail index     worst day: middle and range")
plain = log_target
for middle, spread in ((8, 0.8), (4, 0.8), (30, 0.8), (8, 3.0)):
    def other(q):
        return (plain(q) + (q[2] - np.log(8))**2 / (2 * 0.8**2)
                - (q[2] - np.log(middle))**2 / (2 * spread**2))
    c, _ = walk(other, [0.0, 0.0, 2.0], step, 6000, seed=5)
    c = c[1000:]
    w = c[:, 0] + np.exp(c[:, 1]) * student.ppf(0.001, np.exp(c[:, 2]))
    low, mid, high = np.quantile(w, [0.025, 0.5, 0.975])
    print(f"around {middle:2d}, {'wide' if spread > 1 else 'usual':5s} "
          f"{mid:18.1f}   ({low:.1f} to {high:.1f})")`,
};

const fit: Cell = {
  id: "23.1/fit",
  title: "Does a 95% range hold the truth 95 times?",
  prints: ["SYNTHETIC", "Truth drawn", "Tail index 4", "Days in clusters"],
  code: String.raw`# SYNTHETIC: three worlds with 200 made-up markets of 500 days each.
# World 1: scale and tail index are drawn from the starting belief itself.
# World 2: the tail index is always 4. World 3: calm and wild weeks take turns.
maker = np.random.default_rng(seed=310)
markets, days = 200, 500
size = np.exp(maker.standard_normal(markets))
index = 8 * np.exp(0.8 * maker.standard_normal(markets))
drawn = size[:, None] * maker.standard_t(index[:, None], (markets, days))
alone = maker.standard_t(4, (markets, days))
z = maker.standard_normal((markets, 10_000 + 400))
level = np.empty_like(z)
level[:, 0] = 0.0
kicks = maker.standard_normal(z.shape)
for k in range(1, z.shape[1]):
    level[:, k] = 0.98 * level[:, k - 1] + 0.13 * kicks[:, k]
moves = np.exp(level) * z
cluster = moves[:, 400:400 + days]
worlds = {
    "Truth drawn from the belief": (drawn, size * student.ppf(0.001, index)),
    "Tail index 4": (alone, student.ppf(0.001, 4)),
    "Days in clusters": (cluster, np.quantile(moves[:, 400:], 0.001))}

def tail_walk(data, steps=2000, forget=500):
    """One walk per market, in the scale and the tail index."""
    g, m = np.random.default_rng(seed=8), len(data)
    def log_p(a, b):
        nu = np.exp(b)
        fit = gammaln((nu + 1) / 2) - gammaln(nu / 2) - 0.5 * b - a
        bend = np.log1p(data**2 * (np.exp(-2 * a) / nu)[:, None]).sum(axis=1)
        return (days * fit - (nu + 1) / 2 * bend - a**2 / 2
                - (b - np.log(8))**2 / (2 * 0.8**2))
    a, b = np.log(data.std(axis=1)), np.full(m, 1.5)
    here, keep = log_p(a, b), []
    for i in range(steps):
        c, d = a + 0.06 * g.standard_normal(m), b + 0.3 * g.standard_normal(m)
        there = log_p(c, d)
        go = np.log(g.random(m)) < there - here
        a, b = np.where(go, c, a), np.where(go, d, b)
        here = np.where(go, there, here)
        if i >= forget and i % 4 == 0:
            keep.append(np.exp(a) * student.ppf(0.001, np.exp(b)))
    return np.quantile(keep, [0.025, 0.975], axis=0)

print("SYNTHETIC markets: 200 of each kind, 500 days.")
print("How often does the 95% range hold the true worst day?")
for name, (data, true) in worlds.items():
    low, high = tail_walk(data)
    held = np.mean((low < true) & (true < high))
    print(f"  {name:28s} {held:.0%}")`,
};

const exercise: Cell = {
  id: "23.1/exercise",
  title: "Your turn: the walk itself",
  code: String.raw`import numpy as np

def metropolis(log_p, start, step, draws, rng):
    """Walk in one dimension. Propose a normal move with standard
    deviation step. Give back an array with "draws" places."""
    raise NotImplementedError


rng = np.random.default_rng(1)
out = metropolis(lambda x: -x**2 / 2, 0.0, 2.4, 20_000, rng)
print(round(out.mean(), 1), round(out.std(), 1))`,
  check: String.raw`import numpy as np
g = np.random.default_rng(5)
two = lambda x: -(x - 3)**2 / 8 
out = metropolis(two, 3.0, 5.0, 40_000, g)
expect(out is not None, "metropolis gives nothing back. Does it end with a return line?")
out = np.asarray(out, float)
expect(out.shape == (40_000,), f"There must be one place for each of the 40,000 draws. You give back the shape {out.shape}. A refused move counts the old place once more.")
expect(not close(out.std(), 0, 0.05), "The walk never moves. Compare the log of a random number with log_p(new) - log_p(old).")
expect(out.std() < 3.0, f"The places spread too far: standard deviation {out.std():.2f}, and it should be 2. Do you accept every move?")
expect(out.std() > 1.7, f"The places stay too close to the top: standard deviation {out.std():.2f}, and it should be 2. A move downhill must sometimes be accepted.")
expect(close(out.std(), 2, 0.12) and close(out.mean(), 3, 0.12), f"For a normal curve with middle 3 and standard deviation 2 your walk gives {out.mean():.2f} and {out.std():.2f}. Does a refused move count the old place once more?")
side = metropolis(lambda x: -x if x > 0 else -np.inf, 1.0, 2.0, 40_000, np.random.default_rng(6))
expect(close(np.mean(side), 1, 0.08), f"For the curve exp(-x) on x > 0 the average should be 1. Yours is {np.mean(side):.2f}.")`,
  solution: String.raw`import numpy as np

def metropolis(log_p, start, step, draws, rng):
    """Walk in one dimension. Propose a normal move with standard
    deviation step. Give back an array with "draws" places."""
    x, here = start, log_p(start)
    out = np.empty(draws)
    for i in range(draws):
        new = x + step * rng.standard_normal()
        there = log_p(new)
        if np.log(rng.random()) < there - here:
            x, here = new, there
        out[i] = x
    return out


rng = np.random.default_rng(1)
out = metropolis(lambda x: -x**2 / 2, 0.0, 2.4, 20_000, rng)
print(round(out.mean(), 1), round(out.std(), 1))`,
};

export const cells = { sampler, check, sensitivity, fit, exercise };
