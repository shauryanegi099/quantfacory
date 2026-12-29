import type { Cell } from "@/lib/python/types";

const fits: Cell = {
  id: "20.2/fits",
  title: "Ridge in one line, the lasso in a loop",
  prints: ["SYNTHETIC", "least squares", "slopes that are zero"],
  code: String.raw`import numpy as np

def ridge(X, y, lam):
    """Least squares plus lam on the diagonal."""
    return np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)

def soft(z, cut):
    """Move z towards zero by cut, and stop at zero."""
    return np.sign(z) * np.maximum(np.abs(z) - cut, 0)

def elastic_net(X, y, lam_1, lam_2=0.0, rounds=500):
    """Lowest point of half the squared misses + lam_1 * sum of |b|
    + lam_2 / 2 * sum of b^2, one slope at a time. lam_2 = 0: lasso."""
    G, c = X.T @ X, X.T @ y
    b = np.zeros(len(c))
    for _ in range(rounds):
        before = b.copy()
        for j in range(len(b)):
            link = c[j] - G[j] @ b + G[j, j] * b[j]    # without column j
            b[j] = soft(link, lam_1) / (G[j, j] + lam_2)
        if np.max(np.abs(b - before)) < 1e-12:
            break
    return b

def new_score(b, beta):
    """R² on endless new days, for unrelated signals and noise 1."""
    return 1 - (1 + np.sum((b - beta)**2)) / (1 + np.sum(beta**2))

# The world of lesson 20.1: 20 true signals, 0.5% together, ten years
share, p, days = 0.005, 20, 2_520
beta = np.full(p, np.sqrt(share / (1 - share) / p))
rng = np.random.default_rng(seed=222)
X = rng.standard_normal((days, p))
y = X @ beta + rng.standard_normal(days)

print(f"SYNTHETIC. Every true slope is {beta[0]:.3f}")
rows = {"least squares": ridge(X, y, 0),
        "ridge, 3,980": ridge(X, y, 3_980),
        "lasso, 50": elastic_net(X, y, 50),
        "both": elastic_net(X, y, 30, 2_000)}
for name, b in rows.items():
    print(f"{name:14}", b[:6].round(3), f" new days {new_score(b, beta):6.2%}"
          f"  slopes that are zero: {np.sum(b == 0)}")`,
};

const check: Cell = {
  id: "20.2/check",
  title: "Our loop, the library and the formula",
  prints: ["largest difference from the library", "days that say zero", "theory"],
  code: String.raw`from sklearn.linear_model import ElasticNet, Lasso, Ridge

# 1. The library divides by the number of days, so the penalties differ
n, opt = days, dict(fit_intercept=False, random_state=0)
fine = dict(opt, tol=1e-10, max_iter=10_000)
library = {
    "ridge": (Ridge(alpha=3_980, **opt), ridge(X, y, 3_980)),
    "lasso": (Lasso(alpha=50 / n, **fine), elastic_net(X, y, 50)),
    "net": (ElasticNet(alpha=(30 + 2_000) / n, l1_ratio=30 / (30 + 2_000),
                       **fine), elastic_net(X, y, 30, 2_000))}
for name, (model, ours) in library.items():
    gap = np.max(np.abs(model.fit(X, y).coef_ - ours))
    print(f"{name:6} largest difference from the library {gap:.0e}")

# 2. Ridge is least squares on data with p extra rows that say zero
X_more = np.vstack([X, np.sqrt(3_980) * np.eye(p)])
y_more = np.concatenate([y, np.zeros(p)])
gap = np.max(np.abs(ridge(X_more, y_more, 0) - ridge(X, y, 3_980)))
print(f"ridge against days that say zero: {gap:.0e}")

# 3. The lowest point of the lasso: no column can still pay its fee
b = elastic_net(X, y, 50)
links = X.T @ (y - X @ b)
print(f"links of the kept columns {np.abs(links[b != 0]).round(6).min():.1f}"
      f" to {np.abs(links[b != 0]).max():.1f}, "
      f"largest link of a dropped one {np.abs(links[b == 0]).max():.1f}")

# 4. The average score of ridge, for columns at right angles
rng = np.random.default_rng(seed=212)
Q, _ = np.linalg.qr(rng.standard_normal((days, p)))
Z = Q * np.sqrt(days)                              # average square 1
worlds = 3_000
Y = rng.standard_normal((worlds, days)) + Z @ beta
print("\npenalty   average score         theory")
for lam in (0, 1_000, 3_980, 16_000):
    B = Y @ Z / (days + lam)                       # ridge, all worlds
    score = 1 - (1 + np.sum((B - beta)**2, axis=1)) / (1 + beta @ beta)
    k = days / (days + lam)
    lost = (1 - k)**2 * (beta @ beta) + k**2 * p / days
    theory = 1 - (1 + lost) / (1 + beta @ beta)
    se = score.std() / np.sqrt(worlds)
    print(f"{lam:7,}  {score.mean():7.3%} ± {1.96 * se:.3%}  {theory:7.3%}")`,
};

const sensitivity: Cell = {
  id: "20.2/sensitivity",
  title: "What if you believe in the wrong strength?",
  prints: ["true R² 0.50%", "0.500%", "penalty from a belief of"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def ridge_score(true, lam, p=20, n=2_520):
    """Average R² on new rows, columns at right angles."""
    k = n / (n + lam)
    lost = (1 - k)**2 * true / (1 - true) + k**2 * p / n
    return 1 - (1 + lost) * (1 - true)

beliefs = [0.00125, 0.0025, 0.005, 0.01, 0.02]
truths = [0.0, 0.0025, 0.005, 0.01]
lams = [20 * (1 - s) / s for s in beliefs]
table = pd.DataFrame(
    [[100 * ridge_score(t, lam) for lam in lams]
     + [100 * ridge_score(t, 0)] for t in truths],
    index=[f"true R² {t:.2%}" for t in truths],
    columns=[f"{s:.3%}" for s in beliefs] + ["no penalty"])
print("Score on new days in %, penalty from a belief of")
print(table.round(2).to_string())

grid = np.linspace(0, 20_000, 300)
fig, ax = plt.subplots()
for t, style in zip((0.01, 0.005, 0.0025), ("-", "--", ":")):
    ax.plot(grid, 100 * ridge_score(t, grid), style, color="C2",
            label=f"true R² {t:.2%}")
    best = 20 * (1 - t) / t
    ax.plot(best, 100 * ridge_score(t, best), "o", color="C2")
ax.axhline(0, color="C3", linewidth=1)
ax.set_xlabel("Ridge penalty, in days that say zero")
ax.set_ylabel("R² on new days, %")
ax.set_ylim(-0.6, 0.8)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "20.2/fit",
  title: "Five methods, three worlds",
  prints: ["SYNTHETIC", "ridge, believed", "lasso, picked", "Penalties that the two years picked"],
  code: String.raw`# SYNTHETIC. All worlds have 0.5% to find. The penalty is either believed
# (3,980 days) or picked: fit on 8 years, take the best on the 2 after.
def many_ridge(G, c, lam):
    return np.linalg.solve(G + lam * np.eye(p), c[..., None])[..., 0]

def many_net(G, c, lam_1, lam_2, b, rounds=25):
    b = b.copy()
    for _ in range(rounds):
        for j in range(p):
            own = G[:, j, j]
            link = c[:, j] - np.sum(G[:, j] * b, axis=1) + own * b[:, j]
            b[:, j] = soft(link, lam_1) / (own + lam_2)
    return b

rng = np.random.default_rng(seed=213)
worlds, early = 400, 2_016
G_1, G_2, u_1, u_2 = [], [], [], []
for _ in range(worlds):
    A, e = rng.standard_normal((days, p)), rng.standard_normal(days)
    G_1.append(A[:early].T @ A[:early]); u_1.append(A[:early].T @ e[:early])
    G_2.append(A[early:].T @ A[early:]); u_2.append(A[early:].T @ e[early:])
G_1, G_2, u_1, u_2 = map(np.array, (G_1, G_2, u_1, u_2))

fading = 0.8 ** np.arange(p)
truths = {"20 equal": np.ones(p), "fading": fading,
          "3 strong": (np.arange(p) < 3) * 1.0}
cuts = [0, 20, 40, 60, 80, 120, 200]
squares = [0, 500, 1_000, 2_000, 4_000, 8_000, 16_000, 1e9]
rows, picked = {}, {}
for name, raw in truths.items():
    true = raw * np.sqrt(share / (1 - share) / np.sum(raw**2))
    c_1, c_2 = G_1 @ true + u_1, G_2 @ true + u_2
    G, c = G_1 + G_2, c_1 + c_2

    def score(b):
        return 100 * (1 - (1 + np.sum((b - true)**2, axis=1))
                      / (1 + true @ true))

    def pick(early_fits, full_fits):
        gain = [2 * np.sum(b * c_2, axis=1)
                - np.einsum("wi,wij,wj->w", b, G_2, b) for b in early_fits]
        best = np.argmax(gain, axis=0)
        return score(np.array(full_fits)[best, np.arange(worlds)]), best

    def path(G, c, scale, lam_2):
        b, out = many_ridge(G, c, lam_2 * scale), []
        for cut in cuts:
            b = many_net(G, c, cut * np.sqrt(scale), lam_2 * scale, b)
            out.append(b)
        return out

    r, best = pick([many_ridge(G_1, c_1, 0.8 * v) for v in squares],
                   [many_ridge(G, c, v) for v in squares])
    picked[name] = np.bincount(best, minlength=len(squares)) / worlds
    results = {
        "least squares": score(many_ridge(G, c, 0)),
        "ridge, believed": score(many_ridge(G, c, 3_980)),
        "ridge, picked": r,
        "lasso, picked": pick(path(G_1, c_1, 0.8, 0), path(G, c, 1, 0))[0],
        "net, picked": pick(path(G_1, c_1, 0.8, 2_000),
                            path(G, c, 1, 2_000))[0]}
    for m, v in results.items():
        rows.setdefault(m, []).append(
            f"{v.mean():6.2f} ±{1.96 * v.std() / np.sqrt(worlds):.2f}"
            f" {np.mean(v > 0):4.0%}")

print("SYNTHETIC. Average score on new days in %, and share of worlds in")
print("which the method beats the forecast zero")
print(" " * 17 + "".join(f"{name:>18}" for name in truths))
for m, cells in rows.items():
    print(f"{m:17}" + "".join(f"{v:>18}" for v in cells))
print("\nPenalties that the two years picked for ridge, 20 equal signals")
print("  ".join(f"{'all' if v > 1e8 else f'{v:,}'}: {q:.0%}"
                for v, q in zip(squares, picked["20 equal"])))`,
};

const raw: Cell = {
  id: "20.2/ridge-units",
  title: "Your turn: ridge_with_constant",
  code: String.raw`import numpy as np

def ridge_with_constant(X, y, lam):
    """Ridge for columns in any unit.
    Give back (constant, slopes).

    1. Standardise each column: minus its average, divided by
       its np.std.
    2. Find the slopes for the standardised columns, with lam
       on the squares. The constant pays no penalty, so take
       the average away from y.
    3. Turn the slopes back into the units of X, and find the
       constant.
    """
    raise NotImplementedError


X = np.array([[1.0, 200], [2, 100], [3, 400], [4, 300]])
y = np.array([10.0, 11, 13, 14])
print(ridge_with_constant(X, y, lam=1.0))`,
  check: String.raw`import numpy as np
_g = np.random.default_rng(4)
_X = np.column_stack([5 + _g.standard_normal(60), 300 + 0.01 * _g.standard_normal(60), -2 + 40 * _g.standard_normal(60)])
_y = 7 + 0.8 * _X[:, 0] + 30 * (_X[:, 1] - 300) - 0.02 * _X[:, 2] + _g.standard_normal(60)
def _ref(X, y, lam):
    m, s = X.mean(axis=0), X.std(axis=0)
    Z = (X - m) / s
    b = np.linalg.solve(Z.T @ Z + lam * np.eye(X.shape[1]), Z.T @ (y - y.mean()))
    return y.mean() - m @ (b / s), b / s, b
_out = ridge_with_constant(_X.copy(), _y.copy(), 25.0)
expect(_out is not None, "The function gives nothing back. Does it end with a return line?")
expect(isinstance(_out, (tuple, list)) and len(_out) == 2, "Give back two things: the constant, and an array of slopes.")
_c, _b = _out
_b = np.asarray(_b, dtype=float).ravel()
expect(np.ndim(_c) == 0, "The constant should be one number, and it comes first.")
expect(len(_b) == 3, f"There are 3 columns, so give 3 slopes. Yours has {len(_b)}.")
_rc, _rb, _rz = _ref(_X, _y, 25.0)
expect(not np.allclose(_b, _rz, rtol=1e-6), "These are the slopes of the standardised columns. Divide each one by the spread of its column to get back to the units of X.")
_C = _X - _X.mean(axis=0)
_plain = np.linalg.solve(_C.T @ _C + 25.0 * np.eye(3), _C.T @ (_y - _y.mean()))
expect(not np.allclose(_b, _plain, rtol=1e-6), "You did not divide by the spreads. Then the penalty hits the column with the small unit hardest. Standardise first.")
_s1 = _X.std(axis=0, ddof=1); _Z1 = _C / _s1
_other = np.linalg.solve(_Z1.T @ _Z1 + 25.0 * np.eye(3), _Z1.T @ (_y - _y.mean())) / _s1
expect(not np.allclose(_b, _other, rtol=1e-9), "You divide by the spread with ddof=1. Here the plain np.std is asked for, so that each column has average square 1.")
expect(np.allclose(_b, _rb, rtol=1e-6), f"For the test data the slopes should be {_rb.round(4)}. Yours are {_b.round(4)}.")
expect(not close(_c, _y.mean(), 1e-6), "The average of y is the constant for the standardised columns. In the units of X, take away slope times average of each column.")
expect(close(_c, _rc, 1e-5), f"The slopes are right. The constant should be {_rc:.3f}, yours is {float(_c):.3f}.")
_c0, _b0 = ridge_with_constant(_X, _y, 0.0)
_full = np.linalg.lstsq(np.column_stack([np.ones(60), _X]), _y, rcond=None)[0]
expect(np.allclose(_b0, _full[1:], rtol=1e-5), "With lam = 0 the result must be plain least squares.")`,
  solution: String.raw`import numpy as np

def ridge_with_constant(X, y, lam):
    """Ridge for columns in any unit.
    Give back (constant, slopes).

    1. Standardise each column: minus its average, divided by
       its np.std.
    2. Find the slopes for the standardised columns, with lam
       on the squares. The constant pays no penalty, so take
       the average away from y.
    3. Turn the slopes back into the units of X, and find the
       constant.
    """
    middle, spread = X.mean(axis=0), X.std(axis=0)
    Z = (X - middle) / spread
    G = Z.T @ Z + lam * np.eye(X.shape[1])
    b = np.linalg.solve(G, Z.T @ (y - y.mean()))
    slopes = b / spread                    # per unit of X
    constant = y.mean() - middle @ slopes
    return constant, slopes


X = np.array([[1.0, 200], [2, 100], [3, 400], [4, 300]])
y = np.array([10.0, 11, 13, 14])
print(ridge_with_constant(X, y, lam=1.0))`,
};

export const cells = { fits, check, sensitivity, fit, raw };
