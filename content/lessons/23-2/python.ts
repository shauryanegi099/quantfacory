import type { Cell } from "@/lib/python/types";

const noise: Cell = {
  id: "23.2/noise",
  title: "The eigenvalues of nothing",
  prints: ["Largest", "The formula", "Average"],
  code: String.raw`import numpy as np
import matplotlib.pyplot as plt

N, T = 100, 250                         # assets and days
q = N / T
low, high = (1 - np.sqrt(q))**2, (1 + np.sqrt(q))**2

def bulk(x, q):
    """Density of the eigenvalues of pure noise (Marchenko and Pastur)."""
    a, b = (1 - np.sqrt(q))**2, (1 + np.sqrt(q))**2
    inside = np.clip((b - x) * (x - a), 0, None)
    return np.sqrt(inside) / (2 * np.pi * q * x)

rng = np.random.default_rng(seed=232)
X = rng.standard_normal((T, N))         # no relation at all: true values are 1
seen = np.linalg.eigvalsh(np.corrcoef(X.T))
print("100 assets without any relation, 250 days")
print(f"Largest and smallest eigenvalue: {seen[-1]:.2f} and {seen[0]:.2f}")
print(f"The formula says: up to {high:.2f}, down to {low:.2f}")
print(f"Average {seen.mean():.2f}, variance {seen.var():.2f} (N/T = {q:.2f})")

fig, ax = plt.subplots()
g = np.linspace(low, high, 300)
ax.hist(seen, bins=24, density=True, color="C0", alpha=0.6, label="Seen")
ax.plot(g, bulk(g, q), color="C2", label="Formula for noise")
ax.axvline(1, color="C1", linestyle="--", label="Truth")
ax.set_xlabel("Eigenvalue")
ax.set_ylabel("Density")
ax.legend()
plt.show()`,
};

const portfolio: Cell = {
  id: "23.2/portfolio",
  title: "A portfolio that trusts its matrix",
  prints: ["As measured", "Cleaned", "The truth"],
  code: String.raw`def market(N, parts=5, group=0.15):
    """True correlations: one market that moves some assets a little and
    others a lot, and a few groups of assets."""
    move = np.linspace(0.2, 0.8, N)
    load = np.zeros((N, parts))
    load[np.arange(N), np.arange(N) % parts] = np.sqrt(group)
    C = np.outer(move, move) + load @ load.T
    np.fill_diagonal(C, 1.0)
    return C

def clean(S, q):
    """Replace all eigenvalues inside the noise by their average."""
    values, V = np.linalg.eigh(S)
    inside = values < (1 + np.sqrt(q))**2
    values[inside] = values[inside].mean()
    M = (V * values) @ V.T
    d = np.sqrt(np.diag(M))
    return M / np.outer(d, d)

def least_risk(M):
    w = np.linalg.solve(M, np.ones(len(M)))
    return w / w.sum()

true = market(N)
root = np.linalg.cholesky(true)
one = np.full(N, 1 / N)

def trial(T, seed, tail=None):
    """Risk that the matrix promises, and the risk the portfolio has."""
    g = np.random.default_rng(seed)
    X = g.standard_normal((T, N)) @ root.T
    if tail:                                   # some days are wild for all
        X /= np.sqrt(g.chisquare(tail, (T, 1)) / (tail - 2))
    S = np.corrcoef(X.T)
    out = []
    for M in (S, clean(S, N / T), true):
        w = least_risk(M)
        out.append([np.sqrt(w @ M @ w), np.sqrt(w @ true @ w)])
    return np.array(out)

values = np.linalg.eigvalsh(true)[::-1]
print("True eigenvalues:", np.round(values[:6], 1), "... all others below 1")
result = np.mean([trial(T, s) for s in range(60)], axis=0)
print("\nRisk of the portfolio with the least risk (one asset alone has 1.00)")
print("                promised    true")
for name, (a, b) in zip(("As measured", "Cleaned", "The truth"), result):
    print(f"{name:12s} {a:11.2f} {b:7.2f}")
print(f"Equal parts  {'-':>11s} {np.sqrt(one @ true @ one):7.2f}")`,
};

const check: Cell = {
  id: "23.2/check",
  title: "Three tests",
  prints: ["Sum of the squares", "Promised", "All passed: True"],
  code: String.raw`g = np.random.default_rng(seed=6)

# Test 1: the average square of an eigenvalue of noise is 1 + (N + 1) / T
squares = []
for _ in range(200):
    Z = g.standard_normal((T, N))
    squares.append(((Z.T @ Z / T)**2).sum() / N)
want = 1 + (N + 1) / T
print(f"Sum of the squares / N: {np.mean(squares):.4f}, theorem {want:.4f}")

# Test 2: the least-risk portfolio of assets without any relation. Its variance
# is promised as 1 - (N-1)/T and really is 1 + (N-1)/(T-N), times 1/N.
promised, real = [], []
for _ in range(400):
    Z = g.standard_normal((T, N))
    S = Z.T @ Z / T
    w = least_risk(S)
    promised.append(N * w @ S @ w)
    real.append(N * w @ w)
p, r = 1 - (N - 1) / T, 1 + (N - 1) / (T - N)
print(f"Promised {np.mean(promised):.3f} (theorem {p:.3f}), "
      f"real {np.mean(real):.3f} (theorem {r:.3f})")

# Test 3: the curve for noise must have area 1 and average 1
g_ = np.linspace(low, high, 200_001)[1:-1]
area = bulk(g_, q).sum() * (g_[1] - g_[0])
middle = (g_ * bulk(g_, q)).sum() * (g_[1] - g_[0])
print(f"Curve: area {area:.4f}, average {middle:.4f}")
print("All passed:", bool(abs(np.mean(squares) - want) < 0.005
                          and abs(np.mean(promised) - p) < 0.02
                          and abs(np.mean(real) - r) < 0.05
                          and abs(area - 1) < 1e-3 and abs(middle - 1) < 1e-3))`,
};

const sensitivity: Cell = {
  id: "23.2/sensitivity",
  title: "More days, or wild days",
  prints: ["Days", "wild days"],
  code: String.raw`import matplotlib.pyplot as plt

print("Days    N/T    measured: promised, true    cleaned: true")
sizes, lines = (120, 160, 250, 500, 1000, 2000), []
for T_ in sizes:
    m = np.mean([trial(T_, s) for s in range(16)], axis=0)
    lines.append([m[0, 0], m[0, 1], m[1, 1]])
    print(f"{T_:4d} {N / T_:6.2f} {m[0, 0]:14.2f} {m[0, 1]:9.2f} {m[1, 1]:17.2f}")

best = np.sqrt(1 / np.linalg.solve(true, np.ones(N)).sum())
print(f"The least risk that is possible: {best:.2f}")

# Wild days: the noise reaches further than the formula says
g = np.random.default_rng(seed=12)
print("\nPure noise, 250 days, largest eigenvalue (average of 30)")
for tail in (None, 10, 4):
    top = []
    for _ in range(30):
        Z = g.standard_normal((T, N))
        if tail:
            Z /= np.sqrt(g.chisquare(tail, (T, 1)) / (tail - 2))
        top.append(np.linalg.eigvalsh(np.corrcoef(Z.T))[-1])
    name = "normal days" if tail is None else f"wild days, index {tail}"
    print(f"{name:22s} {np.mean(top):.2f}   (formula {high:.2f})")

fig, ax = plt.subplots()
for column, color, label in zip(np.array(lines).T, ("C4", "C1", "C0"),
                                ("Promised", "As measured", "Cleaned")):
    ax.semilogx(sizes, column, "o-", color=color, label=label)
ax.axhline(best, color="C2", linestyle="--", label="Best possible")
ax.set_xlabel("Days of data")
ax.set_ylabel("Risk of the portfolio")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.2/fit",
  title: "Ten years of rebalancing",
  prints: ["SYNTHETIC", "Measured", "Cleaned"],
  code: String.raw`# SYNTHETIC market: 100 assets, 2,750 days, groups of assets, wild and calm weeks.
# Every month the matrix is measured on the last 250 days, and the portfolio of
# least risk is held for 21 days. What was promised, and what happened?
maker = np.random.default_rng(seed=2320)
days = 2750
level = np.zeros(days)
for d in range(1, days):
    level[d] = 0.97 * level[d - 1] + 0.11 * maker.standard_normal()
R = np.exp(level)[:, None] * (maker.standard_normal((days, N)) @ root.T)

def shrink(S, part=0.3):
    return (1 - part) * S + part * np.eye(N)

makers = {
    "Measured": lambda S: S,
    "Shrunk by 30%": shrink,
    "Cleaned": lambda S: clean(S, N / 250),
    "Equal parts": None,
}
print("SYNTHETIC market, 100 assets, 119 months")
print("                  promised   happened   largest weight   changed a month")
for name, make in makers.items():
    promise, result, size, turn, old = [], [], [], [], None
    for start in range(250, days - 21, 21):
        past, coming = R[start - 250:start], R[start:start + 21]
        sd = past.std(axis=0)
        if make is None:
            w = one
        else:
            M = make(np.corrcoef(past.T)) * np.outer(sd, sd)
            w = least_risk(M)
            promise.append(w @ M @ w)
        result.append((coming @ w).var())
        size.append(np.abs(w).max())
        if old is not None:
            turn.append(np.abs(w - old).sum())
        old = w
    said = f"{np.sqrt(np.mean(promise)):.2f}" if promise else "-"
    print(f"{name:14s} {said:>11s} {np.sqrt(np.mean(result)):10.2f} "
          f"{np.mean(size):15.0%} {np.mean(turn):17.0%}")`,
};

const exercise: Cell = {
  id: "23.2/exercise",
  title: "Your turn: clean a matrix",
  code: String.raw`import numpy as np

def clean_matrix(C, T):
    """C is a correlation matrix, measured on T days. Replace all
    eigenvalues below the edge of the noise by their average.
    Give back a matrix with ones on the diagonal."""
    raise NotImplementedError


rng = np.random.default_rng(3)
C = np.corrcoef(rng.standard_normal((80, 40)).T)
M = clean_matrix(C, 80)
print(np.round(np.abs(M - np.eye(40)).max(), 6))`,
  check: String.raw`import numpy as np
g = np.random.default_rng(9)

def right(C, T):
    v, V = np.linalg.eigh(C)
    n = v < (1 + np.sqrt(len(C) / T))**2
    v[n] = v[n].mean()
    M = (V * v) @ V.T
    d = np.sqrt(np.diag(M))
    return M / np.outer(d, d)

X = g.standard_normal((250, 60)) + 0.6 * g.standard_normal((250, 1))
C = np.corrcoef(X.T)
M = clean_matrix(C.copy(), 250)
expect(M is not None, "clean_matrix gives nothing back. Does it end with a return line?")
M = np.asarray(M, float)
expect(M.shape == (60, 60), f"The matrix must be 60 by 60. Yours has the shape {M.shape}.")
expect(np.allclose(M, M.T, atol=1e-8), "The matrix must be symmetric. Put it together as V times the values times V transposed.")
expect(np.allclose(np.diag(M), 1, atol=1e-6), "There must be ones on the diagonal. Divide by the roots of the diagonal at the end.")
expect(not np.allclose(M, C, atol=1e-6), "You give back the matrix as it was. Which eigenvalues lie below (1 + sqrt(N/T))^2?")
w = np.linalg.eigvalsh(M)
expect(w[0] > 0.3, f"The smallest eigenvalue is {w[0]:.2f}. The small ones must be replaced by the average of all that lie inside the noise.")
expect(np.allclose(M, right(C, 250), atol=1e-6), "The matrix is not quite right. The edge is (1 + sqrt(N/T))^2, with N the number of assets.")`,
  solution: String.raw`import numpy as np

def clean_matrix(C, T):
    """C is a correlation matrix, measured on T days. Replace all
    eigenvalues below the edge of the noise by their average.
    Give back a matrix with ones on the diagonal."""
    values, V = np.linalg.eigh(C)
    edge = (1 + np.sqrt(len(C) / T))**2
    noise = values < edge
    values[noise] = values[noise].mean()
    M = (V * values) @ V.T
    d = np.sqrt(np.diag(M))
    return M / np.outer(d, d)


rng = np.random.default_rng(3)
C = np.corrcoef(rng.standard_normal((80, 40)).T)
M = clean_matrix(C, 80)
print(np.round(np.abs(M - np.eye(40)).max(), 6))`,
};

export const cells = { noise, portfolio, check, sensitivity, fit, exercise };
