import type { Cell } from "@/lib/python/types";

const recover: Cell = {
  id: "14.5/recover",
  title: "From prices back to the law",
  prints: ["chance above", "24000"],
  code: String.raw`import numpy as np

F, T = 25_000, 30 / 365
D = np.exp(-0.065 * T)

# A law of the index at expiry that we choose ourselves, under Q:
# calm months, and 8% of the weight on bad ones
S = np.arange(12_000, 36_001, 2.0)
x = np.log(S / F)

def bell(x, m, s):
    return np.exp(-0.5 * ((x - m) / s) ** 2) / (s * np.sqrt(2 * np.pi))

q = (0.92 * bell(x, 0.00645, 0.032) + 0.08 * bell(x, -0.085, 0.05)) / S
q = q / np.trapezoid(q, S)
S = S * F / np.trapezoid(S * q, S)                   # the mean is the forward
q = q / np.trapezoid(q, S)

def true_below(K):
    """The chance of ending below K, from the law itself."""
    dS = S[1] - S[0]
    return np.interp(K, S + dS / 2, np.cumsum(q) * dS)

def call(K):
    """Discounted average payoff: no option formula is used."""
    return D * np.trapezoid(np.maximum(S - K, 0) * q, S)

h = 100
strikes = np.arange(21_000, 28_001, h)
prices = np.array([call(K) for K in strikes])

slope = (prices[2:] - prices[:-2]) / (2 * h)         # first differences
bend = (prices[:-2] - 2 * prices[1:-1] + prices[2:]) / h**2
above, density = -slope / D, bend / D

print("strike     price   chance above  (true)   density x 10^4  (true)")
for K in range(23_000, 27_001, 500):
    i = int(np.flatnonzero(strikes == K)[0])
    true_above = 1 - true_below(K)
    print(f"{K:6d} {prices[i]:9.2f} {above[i-1]:11.2%} {true_above:9.2%}"
          f" {density[i-1] * 1e4:13.3f} {np.interp(K, S, q) * 1e4:9.3f}")`,
};

const check: Cell = {
  id: "14.5/check",
  title: "Does it behave like a probability?",
  prints: ["adds up to", "puts and calls"],
  code: String.raw`put = np.array([D * np.trapezoid(np.maximum(K - S, 0) * q, S) for K in strikes])
bend_put = (put[:-2] - 2 * put[1:-1] + put[2:]) / h**2 / D
inner = strikes[1:-1]

inside = np.sum(density) * h
a, b = 21_050, 27_950            # where the bars begin and end
low = (put[1] - put[0]) / h / D                      # chance of ending below a
high = (prices[-2] - prices[-1]) / h / D             # chance of ending above b
print(f"smallest value: {density.min():.2e}")
print(f"adds up to {inside:.4f} between {a} and {b}")
print(f"below that {low:.4f}, above that {high:.4f}, together "
      f"{low + inside + high:.4f}")

# The two ends need no shape: the chance and the average shortfall are enough
short = (put[0] + put[1]) / 2 / D
over = (prices[-1] + prices[-2]) / 2 / D
mean = np.sum(density * inner) * h + low * a - short + high * b + over
print(f"mean {mean:.1f}   (forward {F})")
print(f"largest difference between puts and calls: "
      f"{np.max(np.abs(bend_put - density)):.1e}")`,
};

const sensitivity: Cell = {
  id: "14.5/sensitivity",
  title: "How far apart should the strikes be?",
  prints: ["best distance"],
  code: String.raw`import matplotlib.pyplot as plt

K0 = 23_500                                          # 6% below the forward
true = np.interp(K0, S, q)
curvature = (np.interp(K0 + 100, S, q) - 2 * true
             + np.interp(K0 - 100, S, q)) / 100**2
distances = np.array([25, 50, 100, 200, 300, 400, 600, 800, 1200])
exact = np.array([(call(K0 - d) - 2 * call(K0) + call(K0 + d)) / D / d**2
                  for d in distances])

for error, color in ((0.02, "C2"), (0.1, "C0"), (0.5, "C1")):
    noise = np.sqrt(6) * error / D / distances**2
    total = np.sqrt((exact - true) ** 2 + noise**2)
    plt.loglog(distances, 100 * total / true, "o-", color=color,
               label=f"price error {error}")
    best = (12 * np.sqrt(6) * error / D / abs(curvature)) ** 0.25
    print(f"price error {error}: best distance about {best:4.0f} points, "
          f"error of the best one tried {100 * total.min() / true:5.1f}%")

plt.axhline(100, color="C4", linestyle="--")
plt.xlabel("Distance between the strikes")
plt.ylabel("Typical error, % of the density")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "14.5/fit",
  title: "A law that has no negative chances",
  prints: ["negative bars", "chance below 23,500"],
  code: String.raw`from scipy.optimize import nnls

# SYNTHETIC: 41 strikes, every call price off by an error of size 0.5
rng = np.random.default_rng(seed=145)
K = np.arange(23_000, 27_001, h)
seen = np.array([call(k) for k in K]) + rng.normal(0, 0.5, len(K))

raw = (seen[:-2] - 2 * seen[1:-1] + seen[2:]) / D / h  # chances per 100 points
print("negative bars in the raw differences:", int(np.sum(raw < 0)),
      "of", len(raw))

points = np.arange(19_000, 30_001, h)                # where the index may end
payoffs = D * np.maximum(points - K[:, None], 0) / 0.5
bends = np.diff(np.eye(len(points)), n=2, axis=0)
sums = 1e4 * np.vstack([np.ones(len(points)), points / F])  # total 1, mean F

def fitted(penalty):
    """Chances >= 0 that explain the prices and do not zigzag."""
    A = np.vstack([payoffs, penalty * bends, sums])
    b = np.concatenate([seen / 0.5, np.zeros(len(bends)), [1e4, 1e4]])
    return nnls(A, b)[0]

for penalty, color in ((1, "C4"), (300, "C0"), (30_000, "C1")):
    p = fitted(penalty)
    miss = np.sqrt(np.mean((0.5 * payoffs @ p - seen) ** 2))
    chance = p[points < 23_500].sum() + p[points == 23_500].sum() / 2
    far = p[points < 21_000].sum()
    print(f"penalty {penalty:6d}: price miss {miss:.2f}, chance below 23,500 "
          f"{chance:.2%}, below 21,000 {far:.2%}")
    plt.plot(points, 100 * p, color=color, label=f"penalty {penalty}")

true_p = np.interp(points, S, q) * h
print(f"true law:{'':25s} chance below 23,500 "
      f"{true_below(23_500):.2%}, below 21,000 {true_below(21_000):.2%}")
plt.plot(points, 100 * true_p, color="C2", linestyle="--", label="true law")
plt.axvline(23_000, color="C4", linewidth=1)
plt.ylim(-0.2, 6.5)
plt.xlabel("Index at expiry")
plt.ylabel("Chance per 100 points, %")
plt.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "14.5/exercise",
  title: "Your turn: a chance between two slopes",
  code: String.raw`import numpy as np

def chance_between(strikes, puts, D, i):
    """What do put prices say about the chance of ending below strikes[i]?

    strikes: rising, not always the same distance apart
    puts:    their prices, D: the discount factor
    i:       position of the strike, with a neighbour on each side

    Return (low, high): the slope of the price line to the left of the strike
    and to the right of it, each divided by D. The chance lies between them.
    Return (nan, nan) if no law can have these three prices: when low is above
    high, low is below 0, or high is above 1.
    """
    raise NotImplementedError

print(chance_between([90, 100, 105], [1.0, 3.5, 5.75], 1.0, 1))
print(chance_between([90, 100, 105], [1.0, 3.5, 4.50], 1.0, 1))`,
  check: String.raw`out = chance_between([90, 100, 105], [1.0, 3.5, 5.75], 1.0, 1)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
low, high = out
expect(abs(low - 0.25) < 1e-9, f"The left slope is (3.5 - 1) / 10 = 0.25, but you return {low}.")
expect(abs(high - 0.45) < 1e-9, f"The right slope is (5.75 - 3.5) / 5 = 0.45, but you return {high}.")
low, high = chance_between([90, 100, 105], [1.0, 3.5, 5.75], 0.5, 1)
expect(abs(low - 0.5) < 1e-9 and abs(high - 0.9) < 1e-9, "Divide both slopes by the discount factor.")
low, high = chance_between([80, 90, 100, 105], [0.4, 1.0, 3.5, 5.75], 1.0, 1)
expect(abs(low - 0.06) < 1e-9 and abs(high - 0.25) < 1e-9, "The strike is strikes[i]. Look at its two neighbours.")
bad = chance_between([90, 100, 105], [1.0, 3.5, 4.50], 1.0, 1)
expect(bad[0] != bad[0] and bad[1] != bad[1], "The slope falls from 0.25 to 0.20. No law has such prices: return nan twice.")
bad = chance_between([90, 100, 105], [3.0, 2.5, 5.0], 1.0, 1)
expect(bad[0] != bad[0], "A put cannot get cheaper when the strike rises. Return nan twice.")
bad = chance_between([90, 100, 105], [1.0, 3.5, 9.5], 1.0, 1)
expect(bad[0] != bad[0], "A slope of 1.2 would be a chance of 120%. Return nan twice.")
bad = chance_between([90, 100, 105], [1.0, 3.5, 8.25], 0.9, 1)
expect(bad[0] != bad[0], "Divide by D first, then compare with 1.")
low, high = chance_between([90, 100, 110], [0.0, 0.0, 0.0], 1.0, 1)
expect(low == 0 and high == 0, "Three prices of 0 are allowed: the chance is 0.")`,
  solution: String.raw`import numpy as np

def chance_between(strikes, puts, D, i):
    left = (puts[i] - puts[i - 1]) / (strikes[i] - strikes[i - 1]) / D
    right = (puts[i + 1] - puts[i]) / (strikes[i + 1] - strikes[i]) / D
    if left > right or left < 0 or right > 1:
        return np.nan, np.nan
    return left, right`,
};

export const cells = { recover, check, sensitivity, fit, exercise };
