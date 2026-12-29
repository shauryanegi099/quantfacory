import type { Cell } from "@/lib/python/types";

const filter: Cell = {
  id: "3.14/filter",
  title: "Predict, weigh, update",
  prints: ["46.0   40.00   0.520    6.00   43.12   2.50", "47.0   42.32   0.315    4.68   43.80   1.94"],
  code: String.raw`import numpy as np

def kalman(y, h, q2, r2, m, P):
    """Kalman filter for a number x that wanders and is seen with noise:
    x[t] = x[t-1] + noise of variance q2
    y[t] = h[t] * x[t] + noise of variance r2
    m and P: mean and variance of the belief before the first reading."""
    out = []
    for reading, ht in zip(y, h):
        P = P + q2                          # predict: one day less certain
        surprise = reading - ht * m
        S = ht * P * ht + r2                # variance of the surprise
        K = P * ht / S                      # weigh: the gain
        out.append([m, K, surprise, S])
        m = m + K * surprise                # update
        P = (1 - K * ht) * P
        out[-1] += [m, P]
    return np.array(out)

# The beehive: it moves by about 1 kg a day, the scale errs by sqrt(12) kg
readings = np.array([40.0, 46, 41, 47])
run = kalman(readings[1:], np.ones(3), q2=1, r2=12, m=readings[0], P=12)

print("reading  expected  gain  surprise  belief  spread")
for reading, (before, K, surprise, S, m, P) in zip(readings[1:], run):
    print(f"{reading:7.1f}{before:8.2f}{K:8.3f}{surprise:8.2f}"
          f"{m:8.2f}{np.sqrt(P):7.2f}")

# Where the gain settles
P = 12.0
for day in range(200):
    P = 12 * (P + 1) / (P + 1 + 12)
print(f"After many days: gain {(P + 1) / (P + 13):.3f}, spread {np.sqrt(P):.2f}")`,
};

const check: Cell = {
  id: "3.14/check",
  title: "The same answer from one big table",
  prints: ["Largest difference in the beliefs: 0.0000000000", "Largest difference in the variances: 0.0000000000"],
  code: String.raw`# Forget the filter. All levels and readings together are one joint normal,
# so lesson 2.9 gives the belief on day t in one step from a covariance matrix.
rng = np.random.default_rng(seed=314)
days, q2, r2, m0, P0 = 60, 1.0, 12.0, 40.0, 12.0
start = m0 + np.sqrt(P0) * rng.standard_normal()
x = start + np.cumsum(rng.standard_normal(days))
y = x + np.sqrt(r2) * rng.standard_normal(days)
step_by_step = kalman(y, np.ones(days), q2, r2, m0, P0)

t = np.arange(1, days + 1)
cov_x = P0 + q2 * np.minimum.outer(t, t)       # two levels share their past
cov_y = cov_x + r2 * np.eye(days)              # a reading adds its own error
gap_m, gap_P = 0, 0
for n in range(1, days + 1):
    b = np.linalg.solve(cov_y[:n, :n], cov_x[:n, n - 1])
    mean = m0 + b @ (y[:n] - m0)               # uses all n readings at once
    var = cov_x[n - 1, n - 1] - b @ cov_x[:n, n - 1]
    gap_m = max(gap_m, abs(mean - step_by_step[n - 1, 4]))
    gap_P = max(gap_P, abs(var - step_by_step[n - 1, 5]))
print(f"Largest difference in the beliefs: {gap_m:.10f}")
print(f"Largest difference in the variances: {gap_P:.10f}")
print("Weights of the last six readings on day 60:", b[-6:].round(3))`,
};

const sensitivity: Cell = {
  id: "3.14/sensitivity",
  title: "What if you are wrong about the noise?",
  prints: ["believes all readings", "true miss"],
  code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=7)
days = 20_000
x = 40 + np.cumsum(rng.standard_normal(days))              # moves by 1 kg a day
y = x + np.sqrt(12) * rng.standard_normal(days)
print("believed move  gain  claimed miss  true miss")
for q in (0.1, 0.3, 1, 3, 10):
    run = kalman(y, np.ones(days), q**2, 12, 40, 12)
    miss = np.sqrt(np.mean((run[100:, 4] - x[100:]) ** 2))
    print(f"{q:8.1f} kg{run[-1, 1]:9.3f}{np.sqrt(run[-1, 5]):11.2f}{miss:12.2f}")

def miss_with(K, q2=1, r2=12):
    """Long-run miss if you always believe the share K of a surprise."""
    return np.sqrt((K**2 * r2 + (1 - K) ** 2 * q2) / (K * (2 - K)))

K = np.linspace(0.01, 1, 300)
fig, ax = plt.subplots()
ax.plot(K, miss_with(K), color="C2", label="Typical miss, kg")
ax.plot(0.25, miss_with(0.25), "o", color="C0", label="The filter's gain")
ax.plot(1, miss_with(1), "o", color="C1", label="believes all readings")
ax.set_xlabel("Share of a surprise that you believe")
ax.set_ylabel("Typical miss, kg")
ax.set_ylim(0, 6)
ax.legend()
plt.show()
print("Rule that believes all readings: ", miss_with(1).round(2), "kg")`,
};

const fit: Cell = {
  id: "3.14/fit",
  title: "A hedge ratio that does not stand still",
  prints: ["SYNTHETIC", "one number from year one", "Kalman filter", "Sell tomorrow"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC returns, not a real market: three years of a share and an index.
# The ratio between them wanders by 0.03 a day. The desk does not know this.
maker = np.random.default_rng(seed=33)
days, year = 750, 250
ratio = 1 + np.cumsum(0.03 * maker.standard_normal(days))
index = 1.1 * maker.standard_normal(days)                       # percent
share = ratio * index + 0.4 * maker.standard_normal(days)

# Year one: learn how large the two noises are. The surprises are independent
# normals with known variances, so their likelihood is a sum of logs.
def loglik(q, r):
    run = kalman(share[:year], index[:year], q**2, r**2, 1, 1)
    surprise, S = run[:, 2], run[:, 3]
    return -0.5 * np.sum(np.log(S) + surprise**2 / S)

tries = [(loglik(q, r), q, r) for q in (0, 0.01, 0.02, 0.03, 0.04, 0.06, 0.1)
         for r in np.arange(0.30, 0.61, 0.02)]
_, q, r = max(tries)
print("SYNTHETIC: three years of a share and an index")
print(f"Learned from year one: ratio moves {q:.2f} a day (true 0.03), "
      f"noise {r:.2f} (true 0.40)")

# Years two and three: hedge each day with what was known the evening before
run = kalman(share, index, q**2, r**2, 1, 1)
one = np.full(days, share[:year] @ index[:year] / (index[:year] @ index[:year]))
def last(n):
    """Regression on the n days before each day."""
    b = [share[t - n:t] @ index[t - n:t] / (index[t - n:t] @ index[t - n:t])
         for t in range(year, days)]
    return np.concatenate([np.zeros(year), b])

later = slice(year, days)
print("\nTypical daily loss or gain left on 10 million:")
for name, b in (("no hedge", 0 * one), ("one number from year one", one),
                ("last 100 days", last(100)), ("last 30 days", last(30)),
                ("Kalman filter", run[:, 0]), ("the true ratio", ratio)):
    left = (share - b * index)[later].std()
    print(f"  {name:26s}{left * 100_000:9,.0f}")

z = run[later, 2] / np.sqrt(run[later, 3])
print(f"\nSurprises in their own units: variance {z.var():.2f}, "
      f"link to the day before {np.corrcoef(z[1:], z[:-1])[0, 1]:.2f}")
m, P = run[-1, 4], run[-1, 5] + q**2
print(f"Sell tomorrow: {10 * m:.1f} million, give or take {20 * np.sqrt(P):.1f}")

fig, ax = plt.subplots()
t = np.arange(days)
ax.plot(t[later], ratio[later], color="C2", label="True ratio")
ax.plot(t[later], last(100)[later], color="C1", label="Last 100 days")
ax.plot(t[later], run[later, 0], color="C0", label="Kalman filter")
ax.axhline(one[0], color="C4", linestyle="--", label="One number from year one")
ax.set_xlabel("Day")
ax.set_ylabel("Hedge ratio")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "3.14/exercise",
  title: "Your turn: kalman_step",
  code: String.raw`def kalman_step(m, P, y, h, q2, r2):
    """One day. Before: belief with mean m and variance P. The hidden number
    moves (variance q2), then the reading y = h * x + noise (variance r2).
    Gives back the new mean and the new variance."""
    raise NotImplementedError


print(kalman_step(40, 12, 46, 1, 1, 12))`,
  check: String.raw`def want(m, P, y, h, q2, r2):
    M = P + q2
    S = h * h * M + r2
    return m + M * h / S * (y - h * m), M * r2 / S
out = kalman_step(40, 12, 46, 1, 1, 12)
expect(out is not None, "kalman_step gives nothing back. Does it end with a return line?")
expect(isinstance(out, (tuple, list)) or np.ndim(out) == 1, "Give back two numbers, the mean and the variance: return m, P")
expect(len(out) == 2, f"Give back two numbers. Yours has {len(out)}.")
m, P = out
expect(not close(m, 43.0, 1e-9), "You left out the prediction. Before the reading, the variance grows by q2.")
expect(not close(P, 13, 1e-9), "The variance does not shrink. A reading makes the belief more certain.")
expect(not close(P, 6.24 ** 0.5, 1e-9), "You gave back the spread. The function should give the variance.")
expect(close(m, 43.12, 1e-9), f"From a belief of 40 with variance 12 and a reading of 46, the new mean is 43.12. Yours is {float(m):.3f}.")
expect(close(P, 6.24, 1e-9), f"The new variance should be 6.24. Yours is {float(P):.3f}.")
for case in ((1.0, 0.04, 2.6, 2.0, 0.0009, 0.16), (1.0, 0.04, -0.5, -1.5, 0.0009, 0.16)):
    m, P = kalman_step(*case)
    a, b = want(*case)
    expect(close(m, a, 1e-9), f"It works for h = 1 and fails for h = {case[3]}. The surprise is y - h * m, and the gain contains h as well.")
    expect(close(P, b, 1e-9), f"The mean is right for h = {case[3]}, the variance is not. It shrinks by the factor 1 - K * h.")
m, P = kalman_step(1.0, 0.04, 0.3, 0.0, 0.0009, 0.16)
expect(close(m, 1.0, 1e-12) and close(P, 0.0409, 1e-12), "With h = 0 the reading says nothing about x. The mean must stay, and the variance only grows by q2.")`,
  solution: String.raw`def kalman_step(m, P, y, h, q2, r2):
    """One day. Before: belief with mean m and variance P. The hidden number
    moves (variance q2), then the reading y = h * x + noise (variance r2).
    Gives back the new mean and the new variance."""
    P = P + q2                        # predict
    S = h * h * P + r2                # variance of the surprise
    K = P * h / S                     # gain
    return m + K * (y - h * m), (1 - K * h) * P


print(kalman_step(40, 12, 46, 1, 1, 12))`,
};

export const cells = { filter, check, sensitivity, fit, exercise };
