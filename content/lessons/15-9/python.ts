import type { Cell } from "@/lib/python/types";

export const cells = {
  curve: {
    id: "15.9/curve",
    title: "Three numbers, six quotes, one fit",
    code: String.raw`import numpy as np
from scipy.optimize import least_squares

T = np.array([1, 2, 3, 6, 9, 12]) / 12
truth = np.array([0.15**2, 2.0, 0.22**2])     # today, pull, long run

def curve(T, p):
    """Total variance until T: the average variance times the time."""
    now, pull, far = p
    return far * T + (now - far) * (1 - np.exp(-pull * T)) / pull

def as_vol(w, T):
    return 100 * np.sqrt(w / T)               # yearly volatility in %

def spread_of(T, points=0.2):
    """Typical error of a total variance if the volatility is off by points."""
    w = curve(T, truth)
    return 2 * np.sqrt(w * T) * points / 100

def fit(w, T, spread, start=(0.03, 1.0, 0.04)):
    misses = lambda p: (curve(T, p) - w) / spread
    edges = [0, 0.05, 0], [1, 20, 1]
    return least_squares(misses, start, x_scale=(0.01, 1, 0.01), bounds=edges).x

rng = np.random.default_rng(seed=9)
s = spread_of(T)
for morning in range(1, 5):
    w = curve(T, truth) + s * rng.normal(size=6)
    p = fit(w, T, s)
    miss = as_vol(curve(T, p), T) - as_vol(w, T)
    now, far = 100 * p[0]**0.5, 100 * p[2]**0.5
    print(f"fit {morning}: today {now:.1f}%  pull {p[1]:.2f}  long run {far:.1f}%"
          f"  largest miss {abs(miss).max():.2f} points")`,
    prints: ["fit 2: today 15.5%  pull 0.05  long run 76.7%", "pull 2.45", "pull 1.66", "pull 0.62"],
  },
  wander: {
    id: "15.9/wander",
    title: "Two hundred mornings with the same truth",
    code: String.raw`import matplotlib.pyplot as plt

rng = np.random.default_rng(seed=1)
w = curve(T, truth)
fits = np.array([fit(w + s * rng.normal(size=6), T, s) for _ in range(200)])

def middle(x):
    low, high = np.percentile(x, [5, 95])
    return f"{low:6.2f} to {high:6.2f}"

print("middle 90% of the fits")
print("  volatility today, %  ", middle(100 * fits[:, 0]**0.5))
print("  pull                 ", middle(fits[:, 1]))
print("  long-run volatility  ", middle(100 * fits[:, 2]**0.5))
for years in [0.5, 1, 3]:
    vols = np.array([as_vol(curve(years, p), years) for p in fits])
    print(f"  fitted vol, {years:>3} years", middle(vols))

plt.scatter(fits[:, 1], 100 * fits[:, 2]**0.5, s=10, color="C1", alpha=0.6)

def best_long_run(pull):
    """Fix the pull and fit the other two numbers, to quotes without errors."""
    g = (1 - np.exp(-pull * T)) / pull
    table = np.stack([g, T - g], 1) / s[:, None]
    return np.linalg.lstsq(table, w / s, rcond=None)[0][1]

pulls = np.linspace(0.3, 7, 200)
plt.plot(pulls, [100 * best_long_run(k)**0.5 for k in pulls], color="C2",
         label="best long run for each pull")
plt.plot(truth[1], 100 * truth[2]**0.5, "o", color="C3", label="truth")
plt.ylim(15, 45)
plt.xlim(0, 7)
plt.xlabel("Fitted pull")
plt.ylabel("Fitted long-run volatility, %")
plt.legend()
plt.show()`,
    prints: ["0.67 to   4.12", "17.69 to  18.11"],
  },
  check: {
    id: "15.9/check",
    title: "Does the fit find what we put in?",
    code: String.raw`def slopes(T, spread, p=truth, scale=(0.01, 1, 0.01)):
    """How each quote moves, in its own errors, per unit of each number."""
    columns = []
    for i, unit in enumerate(scale):
        step = np.zeros(3)
        step[i] = 1e-4 * unit
        columns.append((curve(T, p + step) - curve(T, p - step)) / 2e-4 / spread)
    return np.array(columns).T

# 1. quotes without errors, from five starting points
starts = [(0.01, 0.2, 0.09), (0.09, 8, 0.01), (0.04, 1, 0.04), (0.02, 15, 0.2),
          (0.3, 3, 0.3)]
gaps = [abs(fit(w, T, s, start) / truth - 1).max() for start in starts]
print("largest relative gap without errors:", f"{max(gaps):.0e}")

# 2. the spread of the fits against the theory
J = slopes(T, s)
A = J.T @ J
theory = np.sqrt(np.diag(np.linalg.inv(A)))
print("typical error of the pull: theory", round(theory[1], 2),
      " seen", round(fits[:, 1].std(), 2))

# 3. one soft and two stiff directions, with errors a hundred times smaller
size, direction = np.linalg.eigh(1e4 * A)
rng, small = np.random.default_rng(seed=3), s / 100
noisy = w + small * rng.normal(size=(200, 6))
tiny = np.array([fit(row, T, small) for row in noisy])
z = (tiny - truth) / (0.01, 1, 0.01) @ direction
print("error along each direction, theory:", np.round(1 / np.sqrt(size), 5))
print("                             seen:", np.round(z.std(axis=0), 5))

# 4. each of the three directions moves the fitted quotes by one unit
moved = np.array([curve(T, p) - w for p in fits]) / s
total = (moved**2).sum(axis=1).mean()
print("squared movement of the six fitted quotes:", round(total, 2), "(theory 3)")`,
    prints: ["theory 1.02  seen 0.98", "2.79 (theory 3)"],
  },
  sensitivity: {
    id: "15.9/sensitivity",
    title: "What makes the pull better known",
    code: String.raw`def error_of_pull(T, points=0.2, equal=False, long_run=None, yesterday=None):
    spread = spread_of(T, points)
    J = slopes(T, spread)
    if long_run:                           # its error, in units of 0.01
        J = np.vstack([J, [0, 0, 1 / long_run]])
    A = J.T @ J
    if yesterday:                          # a penalty on the pull
        A = A + np.diag([0, 1 / yesterday**2, 0])
    if equal:                              # every total variance counts the same
        M = J * spread[:, None]
        lever = np.linalg.solve(M.T @ M, M.T) * spread
        return np.sqrt((lever**2).sum(axis=1)[1])
    return np.sqrt(np.linalg.inv(A)[1, 1])

more = np.array([1, 1.5, 2, 2.5, 3, 4.5, 6, 7.5, 9, 10, 11, 12]) / 12
rows = {
    "six quotes, errors of 0.2 points": error_of_pull(T),
    "equal weights on total variance": error_of_pull(T, equal=True),
    "twelve quotes in the same year": error_of_pull(more),
    "errors of 0.1 points": error_of_pull(T, points=0.1),
    "one more expiry at 2 years": error_of_pull(np.append(T, 2)),
    "one more expiry at 5 years": error_of_pull(np.append(T, 5)),
    "the long run known to 1 point": error_of_pull(T, long_run=0.44),
    "yesterday's pull, trusted to 0.5": error_of_pull(T, yesterday=0.5),
}
for name, error in rows.items():
    print(f"{name:<36} typical error of the pull {error:.2f}")`,
    prints: ["six quotes, errors of 0.2 points     typical error of the pull 1.02", "equal weights on total variance      typical error of the pull 1.73", "twelve quotes in the same year       typical error of the pull 0.80", "one more expiry at 5 years           typical error of the pull 0.26"],
  },
  heston: {
    id: "15.9/heston",
    title: "Heston: three very different sets, one row of prices",
    code: String.raw`import numpy as np
from scipy.optimize import least_squares

def phi(u, T, now, pull, far, xi, rho):
    b = pull - 1j * rho * xi * u
    d = np.sqrt(b * b + xi**2 * (u * u + 1j * u))
    g = (b - d) / (b + d)
    e = np.exp(-d * T)
    C = pull * far / xi**2 * ((b - d) * T - 2 * np.log((1 - g * e) / (1 - g)))
    return np.exp(C + (b - d) / xi**2 * (1 - e) / (1 - g * e) * now)

def puts(K, T, p, N=100):
    """Put prices for a forward price of 100, from N waves (lesson 15.8)."""
    b = max(0.25, 2.4 * np.sqrt(T))
    u = np.arange(N) * np.pi / (2 * b)
    k = np.log(K / 100)[:, None]
    height = np.real(phi(u, T, *p) * np.exp(1j * u * b)) / b
    height[0] /= 2
    turn = u * (k + b)
    flat = np.where(u == 0, k + b, np.sin(turn) / np.where(u == 0, 1, u))
    grow = np.exp(k) * (np.cos(turn) + u * np.sin(turn)) - np.exp(-b)
    return (K[:, None] * flat - 100 * grow / (1 + u * u)) @ height

real = np.array([0.15**2, 2, 0.22**2, 0.6, -0.7])

def strikes(T):
    return 100 * np.exp(np.linspace(-2.2, 1.2, 9) * 0.2 * np.sqrt(T))

def twin(pull, expiries):
    """Fix the pull and fit the other four numbers to prices of the real set."""
    row = lambda p: np.concatenate([puts(strikes(T), T, p) for T in expiries])
    full = lambda q: np.array([q[0], pull, *q[1:]])
    gap = lambda q: row(full(q)) - row(real)
    low, high = [0.001, 0.001, 0.05, -0.99], [0.5, 1, 6, 0.5]
    q = least_squares(gap, real[[0, 2, 3, 4]], x_scale=(0.01, 0.01, 0.3, 0.3),
                      bounds=(low, high)).x
    return full(q), abs(gap(q)).max()

print("prices from", puts(strikes(0.25), 0.25, real).round(2)[[0, 4, 8]])
for months in [[3], [1, 3, 6], [1, 3, 6, 12]]:
    print("expiries in months:", months)
    for pull in [0.5, 2, 4]:
        p, worst = twin(pull, np.array(months) / 12)
        now, far = 100 * p[0]**0.5, 100 * p[2]**0.5
        print(f"  pull {pull:<3}  today {now:4.1f}%  long run {far:4.1f}%"
              f"  luck {p[3]:.2f}  corr {p[4]:.2f}  largest gap {worst:.4f}")`,
    prints: ["pull 0.5  today 12.2%  long run 48.6%", "pull 4    today 19.1%  long run 11.7%  luck 0.63  corr -0.68  largest gap 0.0011", "largest gap 0.0726"],
  },
  fit: {
    id: "15.9/fit",
    title: "Sixty days from a world with two speeds",
    code: String.raw`rng = np.random.default_rng(seed=5)
days, points = 60, 0.2
settle = lambda pull: (1 - np.exp(-pull * T)) / pull

# SYNTHETIC quotes: a fast and a slow part of the variance, both move every day
fast = 0.004 + 0.004 * np.sin(np.arange(days) / 6) + 0.001 * rng.normal(size=days)
slow = -0.022 + 0.004 * np.cos(np.arange(days) / 15)
clean = 0.055 * T + np.outer(fast, settle(9)) + np.outer(slow, settle(0.8))
noise = points / 100 * rng.normal(size=clean.shape)
quotes = clean + 2 * np.sqrt(clean * T) * noise
errors = 2 * np.sqrt(quotes * T) * points / 100

alone = np.array([fit(q, T, e) for q, e in zip(quotes, errors)])

def together(p):
    """One pull and one long run for all days, today's variance free each day."""
    g = settle(p[0])
    model = p[1] * (T - g) + np.outer(p[2:], g)
    return ((model - quotes) / errors).ravel()

start = np.concatenate([[1, 0.05], quotes[:, 0] * 12])
units = np.r_[1, np.full(days + 1, 0.01)]
joint = least_squares(together, start, x_scale=units)
daily = alone[:, 1].round(2)
print("SYNTHETIC. Pull, one fit a day: from", daily.min(), "to", daily.max())
print("pull, one fit for all days:", joint.x[0].round(2),
      " long run", (100 * joint.x[1]**0.5).round(1), "%")
miss = joint.fun.reshape(days, 6)
per_free = (miss**2).sum() / (days * 5 - 2)
print("squared misses per free quote:", round(per_free, 2), "(model holds: 1)")
print("average miss by expiry, in its own typical error:")
print(" ", (miss.mean(axis=0) * np.sqrt(days)).round(1))`,
    prints: ["from 0.05 to 20.0", "one fit for all days: 1.22", "free quote: 1.49", "[-5.   0.4  3.   4.   0.9 -4. ]"],
  },
  penalty: {
    id: "15.9/penalty",
    title: "Your turn: a fit that remembers",
    code: String.raw`import numpy as np

def remember(J, y, reference, mu):
    """
    The numbers p that make this sum smallest:
        sum((y - J @ p)**2) + sum(mu * (p - reference)**2)
    J: one row for each quote, one column for each number.
    mu: one weight for each number.
    """
    raise NotImplementedError

J = np.array([[1, 2.5], [1, 3.0], [1, 3.5]]) / 5      # three bills, each off by 5
bills = np.array([165, 180, 195]) / 5
print(remember(J, bills, np.array([60, 40]), np.array([0, 0])).round(2))
print(remember(J, bills, np.array([60, 40]), np.array([1 / 10**2, 0])).round(2))`,
    prints: ["[90. 30.]", "[65.37 38.06]"],
    solution: String.raw`import numpy as np

def remember(J, y, reference, mu):
    A = J.T @ J + np.diag(mu)
    return np.linalg.solve(A, J.T @ y + mu * reference)

J = np.array([[1, 2.5], [1, 3.0], [1, 3.5]]) / 5      # three bills, each off by 5
bills = np.array([165, 180, 195]) / 5
print(remember(J, bills, np.array([60, 40]), np.array([0, 0])).round(2))
print(remember(J, bills, np.array([60, 40]), np.array([1 / 10**2, 0])).round(2))`,
    check: String.raw`import numpy as _np
_J = _np.array([[1.0, 2.5], [1.0, 3.0], [1.0, 3.5]]) / 5
_y = _np.array([165.0, 180.0, 195.0]) / 5
_ref = _np.array([60.0, 40.0])
_p = _np.asarray(remember(_J, _y, _ref, _np.array([0.0, 0.0])), dtype=float)
expect(_p.shape == (2,), "Return one number for each column of J.")
expect(abs(_p - [90, 30]).max() < 1e-6, "Without a penalty the three bills lie on the line 90 + 30 per hour. Solve J^T J p = J^T y.")
_p = _np.asarray(remember(_J, _y, _ref, _np.array([1e9, 1e9])), dtype=float)
expect(abs(_p - _ref).max() < 1e-3, "With a huge penalty the answer must be the reference. Does mu * reference stand on the right side?")
_mu = _np.array([0.01, 0.3])
_p = _np.asarray(remember(_J, _y, _ref, _mu), dtype=float)
_loss = lambda q: ((_y - _J @ q) ** 2).sum() + (_mu * (q - _ref) ** 2).sum()
for _d in ([1e-2, 0], [-1e-2, 0], [0, 1e-2], [0, -1e-2]):
    expect(_loss(_p) < _loss(_p + _np.array(_d)), "A small step away makes the sum smaller, so this is not the minimum. Each number has its own weight mu.")`,
  },
} satisfies Record<string, Cell>;
