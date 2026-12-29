import type { Cell } from "@/lib/python/types";

const paths: Cell = {
  id: "14.11/paths",
  title: "Paths with any exponent, and the slope that finds it",
  prints: ["H = 0.14", "H = 0.70"],
  code: String.raw`import numpy as np
import matplotlib.pyplot as plt

def moves(n, H, count, rng):
    """count rows, each with n moves of a fractional Brownian motion."""
    j = np.arange(n)
    c = (abs(j + 1.0)**(2 * H) + abs(j - 1.0)**(2 * H)
         - 2 * abs(j * 1.0)**(2 * H)) / 2     # covariance of moves j apart
    root = np.linalg.cholesky(c[abs(j[:, None] - j)])
    return (root @ rng.standard_normal((n, count))).T

spans = np.array([1, 2, 4, 8, 16, 32])

def mean_squares(x):
    """Mean squared move of each row of x, for every span."""
    return np.array([np.mean((x[:, d:] - x[:, :-d])**2, axis=1) for d in spans])

def exponent(squares):
    """Half the slope of log mean squares against log span."""
    a = np.log(spans) - np.log(spans).mean()
    return a @ np.log(squares) / (a @ a) / 2

rng = np.random.default_rng(seed=1411)
fig, ax = plt.subplots()
print("            typical move of log volatility over")
print("               1 day   100 days    H found")
for H, color in ((0.14, "C1"), (0.5, "C0"), (0.7, "C2")):
    x = 0.3 * np.cumsum(moves(1000, H, 1, rng), axis=1)
    hundred = np.sqrt(np.mean((x[:, 100:] - x[:, :-100])**2))
    one = np.sqrt(mean_squares(x)[0, 0])
    found = exponent(mean_squares(x))[0]
    print(f"H = {H:.2f}     {one:6.2f}   {hundred:6.2f}    {found:8.2f}")
    ax.plot(x[0, :500], color=color, lw=1, label=f"H = {H}")
ax.set_xlabel("Days")
ax.set_ylabel("Log volatility")
ax.legend()
plt.show()`,
};

const check: Cell = {
  id: "14.11/check",
  title: "Three laws of a fractional path",
  prints: ["All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=5)
passed = True
print("  H    found  (spread)   neighbours   exact   sum of squares  exact")
for H in (0.1, 0.3, 0.5, 0.7):
    step = moves(1000, H, 200, rng)
    found = exponent(mean_squares(np.cumsum(step, axis=1)))
    pair = np.mean(step[:, 1:] * step[:, :-1])
    exact = 2**(2 * H - 1) - 1
    # one unit of time in 1000 steps: each move shrinks by 1000^-H
    total = np.mean(np.sum((step * 1000**-H)**2, axis=1))
    print(f"{H:4.1f}{found.mean():8.3f}{found.std():9.3f}"
          f"{pair:12.3f}{exact:10.3f}{total:13.2f}{1000**(1 - 2 * H):10.2f}")
    passed &= abs(found.mean() - H) < 0.01 and abs(pair - exact) < 0.01
    passed &= abs(total / 1000**(1 - 2 * H) - 1) < 0.02
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "14.11/sensitivity",
  title: "What measuring does to the exponent",
  prints: ["true H 0.50", "true H 0.14"],
  code: String.raw`import matplotlib.pyplot as plt

def measure(true, m, rng):
    """Log volatility of each day, computed from m returns of that day."""
    variance = rng.chisquare(m, true.shape) / m      # mean of m squared normals
    return true + np.log(variance) / 2

rng = np.random.default_rng(seed=8)
fig, ax = plt.subplots()
print("H found from 1,000 measured days, average of 200 repetitions")
print("returns per day          12      78     390")
for H, nu, color in ((0.5, 0.05, "C0"), (0.14, 0.3, "C1")):
    true = nu * np.cumsum(moves(1000, H, 200, rng), axis=1)
    row = []
    for m, style in ((12, "o-"), (78, "s--"), (390, "^:")):
        squares = mean_squares(measure(true, m, rng))
        row.append(exponent(squares).mean())
        ax.loglog(spans, squares.mean(axis=1), style, color=color,
                  label=f"H = {H}, {m} returns")
    print(f"true H {H:.2f}         " + "".join(f"{e:8.2f}" for e in row))
ax.set_xticks(spans, [str(d) for d in spans])
ax.set_xlabel("Days between")
ax.set_ylabel("Mean squared move")
ax.legend(fontsize=8)
plt.show()`,
};

const smile: Cell = {
  id: "14.11/smile",
  title: "Lopsided returns near expiry",
  prints: ["days left"],
  code: String.raw`import numpy as np

def lopsided(days, H, nu, rho, rng, n=50, runs=40_000):
    """Skewness of the log return over 'days', divided by 6 sqrt(T)."""
    T = days / 252
    dt = T / n
    edge = np.arange(n + 1) * dt
    # weight of a shock that is j steps old
    w = np.sqrt(2 * H) * np.diff(edge**(H + 0.5)) / ((H + 0.5) * dt)
    dW = rng.standard_normal((runs, n)) * np.sqrt(dt)
    own = rng.standard_normal((runs, n)) * np.sqrt(dt)
    W = np.zeros((runs, n))
    for i in range(1, n):
        W[:, i] = dW[:, :i] @ w[:i][::-1]
    size = np.concatenate([[0], np.cumsum(w**2)[:-1]]) * dt
    vol = 0.2 * np.exp(nu * W - nu**2 * size)          # average square: 0.2^2
    dB = rho * dW + np.sqrt(1 - rho**2) * own
    x = np.sum(vol * dB - vol**2 * dt / 2, axis=1)
    x = x - x.mean()
    return np.mean(x**3) / np.mean(x**2)**1.5 / (6 * np.sqrt(T))

rng = np.random.default_rng(seed=11)
cases = (("rough, rho -0.7", 0.1, 0.30, -0.7),
         ("H = 0.5, rho -0.7", 0.5, 0.28, -0.7),
         ("rough, rho 0", 0.1, 0.30, 0.0))
print("days left        " + "".join(f"{name:>20}" for name, *_ in cases))
for days in (252, 63, 21, 5):
    row = [lopsided(days, H, nu, rho, rng) for _, H, nu, rho in cases]
    print(f"{days:6d}           " + "".join(f"{s:20.2f}" for s in row))`,
};

const fit: Cell = {
  id: "14.11/fit",
  title: "Two markets, one estimate, two answers",
  prints: ["SYNTHETIC"],
  code: String.raw`# SYNTHETIC: two markets with 1,000 days. We pretend not to know that
# A is a random walk (H = 0.5) and B is rough (H = 0.14).
rng = np.random.default_rng(seed=21)
truth = {"A": 0.05 * np.cumsum(moves(1000, 0.5, 1, rng), axis=1),
         "B": 0.30 * np.cumsum(moves(1000, 0.14, 1, rng), axis=1)}

def without_errors(squares, m):
    """Take out what m independent normal returns a day add to each square."""
    return squares - 1 / m

print("SYNTHETIC.        12 returns     78 returns    390 returns")
seen = {}
for name, true in truth.items():
    seen[name] = [(m, mean_squares(measure(true, m, rng))) for m in (12, 78, 390)]
    raw = [exponent(s)[0] for m, s in seen[name]]
    print(f"{name}: H, as measured" + "".join(f"{e:9.2f}      " for e in raw))
for name in truth:
    clean = [exponent(np.maximum(without_errors(s, m), 1e-6))[0]
             for m, s in seen[name]]
    print(f"{name}: errors taken out"
          + "".join(f"{e:7.2f}        " for e in clean))`,
};

const exercise: Cell = {
  id: "14.11/exercise",
  title: "Your turn: the exponent of a series",
  code: String.raw`import numpy as np

def roughness(x, spans, eta2=0.0):
    """The exponent H of a series x.

    x:     the values, for example of a log volatility
    spans: steps between two values, for example [1, 2, 4]
    eta2:  variance of the measuring error of each value
    For every span d: the mean of all squared moves
    x[t + d] - x[t], minus what the errors add. Then half
    the slope of its logarithm against the logarithm of d.
    """
    raise NotImplementedError


rng = np.random.default_rng(seed=3)
walk = 0.05 * np.cumsum(rng.standard_normal(5000))
seen = walk + 0.1 * rng.standard_normal(5000)
print(roughness(walk, [1, 2, 4, 8, 16]))
print(roughness(seen, [1, 2, 4, 8, 16]))
print(roughness(seen, [1, 2, 4, 8, 16], eta2=0.01))`,
  check: String.raw`import numpy as np
r = np.random.default_rng(17)
x = np.cumsum(r.standard_normal(400)) + 0.7 * r.standard_normal(400)
s = [1, 3, 5, 12]
def ref(e):
    q = [np.mean((x[d:] - x[:-d])**2) - 2 * e for d in s]
    return np.polyfit(np.log(s), np.log(q), 1)[0] / 2
out = roughness(x, s)
expect(out is not None, "roughness gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, "Give back one number.")
expect(not close(float(out), 2 * ref(0), 1e-8), "This is the slope of the squares. The squares grow with 2H, so take half of it.")
expect(close(float(out), ref(0), 1e-8), f"For the test series H should be {ref(0):.4f}. You have {float(out):.4f}. Use all pairs that are d steps apart, also overlapping ones, and fit a line to the logarithms.")
got = float(roughness(x, s, eta2=0.4))
q1 = [np.mean((x[d:] - x[:-d])**2) - 0.4 for d in s]
expect(not close(got, np.polyfit(np.log(s), np.log(q1), 1)[0] / 2, 1e-8), "Each move has two measured ends, and both have an error. So take away twice the variance.")
expect(close(got, ref(0.4), 1e-8), f"With eta2 = 0.4 the result should be {ref(0.4):.4f}. You have {got:.4f}.")`,
  solution: String.raw`import numpy as np

def roughness(x, spans, eta2=0.0):
    """The exponent H of a series x."""
    x, spans = np.asarray(x, dtype=float), np.asarray(spans)
    squares = np.array([np.mean((x[d:] - x[:-d])**2) for d in spans])
    a = np.log(spans) - np.log(spans).mean()
    return a @ np.log(squares - 2 * eta2) / (a @ a) / 2


rng = np.random.default_rng(seed=3)
walk = 0.05 * np.cumsum(rng.standard_normal(5000))
seen = walk + 0.1 * rng.standard_normal(5000)
print(roughness(walk, [1, 2, 4, 8, 16]))
print(roughness(seen, [1, 2, 4, 8, 16]))
print(roughness(seen, [1, 2, 4, 8, 16], eta2=0.01))`,
};

export const cells = { paths, check, sensitivity, smile, fit, exercise };
