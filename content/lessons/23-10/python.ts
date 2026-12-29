import type { Cell } from "@/lib/python/types";

const terms: Cell = {
  id: "23.10/terms",
  title: "The signature of a walk",
  prints: ["Walk", "How many numbers"],
  code: String.raw`import numpy as np

def signature(paths, levels):
    """All repeated integrals up to this level, one row for each path.
    paths has the shape (number of paths, points, dimension)."""
    count, points, d = paths.shape
    moves = np.diff(paths, axis=1)
    S = [np.zeros((count, d**k)) for k in range(levels + 1)]
    S[0] += 1
    def times(a, b):
        return (a[:, :, None] * b[:, None, :]).reshape(count, -1)
    for i in range(points - 1):
        piece = [np.ones((count, 1))]                   # one straight piece
        for k in range(1, levels + 1):
            piece.append(times(piece[-1], moves[:, i]) / k)
        S = [sum(times(S[j], piece[k - j]) for j in range(k + 1))
             for k in range(levels + 1)]             # join it to the path so far
    return np.concatenate(S[1:], axis=1)

walks = {"3 east, 2 north": [(0, 0), (3, 0), (3, 2)],
         "2 north, 3 east": [(0, 0), (0, 2), (3, 2)],
         "1 east, 2 north, 2 east": [(0, 0), (1, 0), (1, 2), (3, 2)],
         "straight": [(0, 0), (3, 2)]}
print("Walk                       level 1          level 2                  area")
print("                           E    N      EE    EN    NE    NN")
for name, points in walks.items():
    s = signature(np.array([points], float), 2)[0]
    print(f"{name:24s}" + "".join(f"{v:5.0f}" for v in s[:2]) + " "
          + "".join(f"{v:6.1f}" for v in s[2:]) + f"{(s[3] - s[4]) / 2:9.1f}")

print("\nHow many numbers for 2 and for 10 dimensions?")
for levels in (1, 2, 3, 4, 5):
    print(f"up to level {levels}: {sum(2**k for k in range(1, levels + 1)):4d} "
          f"{sum(10**k for k in range(1, levels + 1)):9,d}")`,
};

const learn: Cell = {
  id: "23.10/learn",
  title: "A straight rule for a crooked payoff",
  prints: ["Level", "Average price"],
  code: String.raw`g = np.random.default_rng(seed=2310)
def prices(count, days=60, vol=0.2):
    """Daily prices for a quarter, starting at 100."""
    step = vol * np.sqrt(0.25 / days)
    z = step * g.standard_normal((count, days)) - step**2 / 2
    return 100 * np.exp(np.c_[np.zeros(count), np.cumsum(z, axis=1)])

def features(S, levels):
    """Signature of the path (time, price), and a 1 for the constant."""
    time = np.tile(np.linspace(0, 1, S.shape[1]), (len(S), 1))
    path = np.stack([time, (S - 100) / 10], axis=2)
    return np.c_[np.ones(len(S)), signature(path, levels)]

contracts = {
    "Call at the end": lambda S: np.maximum(S[:, -1] - 100, 0),
    "Call on the average": lambda S: np.maximum(S.mean(axis=1) - 100, 0),
    "Fall from the top": lambda S: S.max(axis=1) - S[:, -1],
    "Average price": lambda S: S.mean(axis=1)}

old, new = prices(6000), prices(6000)            # learn on one, test on the other
print("Share of the differences between new paths that the rule explains")
print("Level  numbers " + "".join(f"{k:>21s}" for k in contracts))
rules = {}
for levels in (1, 2, 3, 4, 5):
    A, B = features(old, levels), features(new, levels)
    row = []
    for name, pay in contracts.items():
        w = np.linalg.lstsq(A, pay(old), rcond=None)[0]
        rules[name, levels] = w
        row.append(1 - np.var(pay(new) - B @ w) / np.var(pay(new)))
    print(f"{levels:5d} {A.shape[1] - 1:8d} "
          + "".join(f"{v:21.1%}" for v in row))`,
};

const check: Cell = {
  id: "23.10/check",
  title: "Four laws",
  prints: ["Product", "All passed: True"],
  code: String.raw`g = np.random.default_rng(seed=5)
P = np.cumsum(g.standard_normal((1, 40, 2)), axis=1)
s = signature(P, 3)[0]
a, b = s[0], s[1]
aa, ab, ba, bb = s[2:6]
aab, aba, baa = s[7], s[8], s[10]

# 1. A product of two numbers is a sum of numbers one level up
gap1 = max(abs(a * b - (ab + ba)), abs(aa * b - (aab + aba + baa)))
print(f"Product of two terms: largest error {gap1:.0e}")

# 2. Two paths in a row
first, second = signature(P[:, :21], 2)[0], signature(P[:, 20:], 2)[0]
gap2 = abs(ab - (first[3] + first[0] * second[1] + second[3]))
print(f"Two pieces joined: error {gap2:.0e}")

# 3. The area of a circle, walked once
t = np.linspace(0, 2 * np.pi, 1001)
c = signature(np.stack([np.cos(t), np.sin(t)], axis=1)[None], 2)[0]
area = (c[3] - c[4]) / 2
print(f"Area of a circle: {area:.4f}, pi is {np.pi:.4f}")

# 4. The speed does not matter, unless time is one of the coordinates
twice = np.repeat(P, 2, axis=1)                     # wait one step at each point
same = np.abs(signature(twice, 3)[0] - s).max()
clock = lambda Q: np.dstack([np.linspace(0, 1, Q.shape[1])[None], Q])
rest = np.repeat(P[:, 20:21], 60, axis=1)
slow = np.concatenate([P[:, :21], rest, P[:, 21:]], axis=1)
moved = np.abs(signature(clock(slow), 2)[0] - signature(clock(P), 2)[0]).max()
print(f"With pauses: change {same:.0e}; with a clock as well {moved:.1f}")
print("All passed:", bool(max(gap1, gap2) < 1e-9 and abs(area - np.pi) < 1e-3
                          and same < 1e-9 and moved > 0.1))`,
};

const sensitivity: Cell = {
  id: "23.10/sensitivity",
  title: "More terms or more paths?",
  prints: ["Paths", "Ridge"],
  code: String.raw`import matplotlib.pyplot as plt

pay = contracts["Call on the average"]
all_old, all_new = features(old, 5), features(new, 5)
def score(count, levels, penalty=0.0):
    """Share explained on new paths, if we learn from this many old ones."""
    use = 2**(levels + 1) - 1                   # so many numbers up to this level
    A, B = all_old[:count, :use], all_new[:, :use]
    mean, sd = A[:, 1:].mean(axis=0), A[:, 1:].std(axis=0)
    A, B = (np.c_[np.ones(len(M)), (M[:, 1:] - mean) / np.maximum(sd, 1e-9)]
            for M in (A, B))
    K = A.T @ A + penalty * count * np.diag(np.r_[0, np.ones(A.shape[1] - 1)])
    w = np.linalg.lstsq(K, A.T @ pay(old[:count]), rcond=1e-13)[0]
    return 1 - np.var(pay(new) - B @ w) / np.var(pay(new))

counts = (50, 100, 300, 1000, 6000)
print("Call on the average, explained share of new paths")
print("Paths    " + "".join(f"{f'level {k}':>10s}" for k in range(1, 6)))
table = np.array([[score(c, k) for k in range(1, 6)] for c in counts])
for c, row in zip(counts, table):
    print(f"{c:5d}    " + "".join(f"{max(v, -9.99):10.2f}" for v in row))
print(f"\nRidge with 50 paths, level 5: {score(50, 5, 0.01):.2f}")

fig, ax = plt.subplots()
for c, row, color in zip(counts[1:], table[1:], ("C1", "C4", "C2", "C0")):
    ax.plot(range(1, 6), np.maximum(row, 0), "o-", color=color,
            label=f"{c} paths")
ax.set_xticks(range(1, 6))
ax.set_xlabel("Levels of the signature")
ax.set_ylabel("Explained share on new paths")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.10/fit",
  title: "Who moves first?",
  prints: ["SYNTHETIC", "Leader"],
  code: String.raw`# SYNTHETIC: two shares, 60 days with 78 five-minute returns. In the first pair
# share 1 leads share 2 by 2 to 6 steps, a new number each day. In the second
# pair both follow the market at the same time.
g = np.random.default_rng(seed=23100)
def day(lead):
    f = g.standard_normal(90)
    late = g.integers(2, 7) if lead else 0
    a = 0.6 * f[8:86] + 0.8 * g.standard_normal(78)
    b = 0.6 * f[8 - late:86 - late] + 0.8 * g.standard_normal(78)
    return a, b

print("SYNTHETIC: averages over 60 days, with their t values")
print("Pair         same time        one step later      area")
for name, lead in (("Leader", True), ("No leader", False)):
    same, later, area = [], [], []
    for _ in range(60):
        a, b = day(lead)
        same.append(np.corrcoef(a, b)[0, 1])
        later.append(np.corrcoef(a[:-1], b[1:])[0, 1])
        path = np.c_[np.r_[0, np.cumsum(a)], np.r_[0, np.cumsum(b)]] / 78**0.5
        s = signature(path[None], 2)[0]
        area.append((s[3] - s[4]) / 2)
    cols = []
    for v in (same, later, area):
        t = np.mean(v) / np.std(v) * 60**0.5
        cols.append(f"{np.mean(v):7.3f} (t {t:5.1f})")
    print(f"{name:10s} " + "   ".join(cols))`,
};

const exercise: Cell = {
  id: "23.10/exercise",
  title: "Your turn: the second level",
  code: String.raw`import numpy as np

def second_level(path):
    """Matrix of the second level for a path of straight pieces.
    path has one row per point. Entry (i, j) is the integral of
    (x_i - start) dx_j. On a straight piece the value of
    x_i - start is on average the one in the middle."""
    raise NotImplementedError


walk = np.array([[0, 0], [3, 0], [3, 2]], float)
print(second_level(walk))`,
  check: String.raw`import numpy as np
walk = np.array([[0, 0], [3, 0], [3, 2]], float)
m = second_level(walk)
expect(m is not None, "second_level gives nothing back. Does it end with a return line?")
expect(np.shape(m) == (2, 2), f"For two coordinates the result is a 2 by 2 matrix. Yours has the shape {np.shape(m)}.")
expect(not close(m[0, 0], 9, 1e-9), "Entry (0, 0) should be 4.5. You take the value at the end of each piece. Take the middle.")
expect(not close(m[0, 0], 0, 1e-9), "Entry (0, 0) should be 4.5. You take the value at the start of each piece. Take the middle.")
expect(not close(m[1, 0], 6, 1e-9), "Rows and columns are exchanged. Entry (i, j) belongs to the integral of x_i with dx_j.")
expect(close(np.abs(m - np.array([[4.5, 6], [0, 2]])).max(), 0, 1e-9), f"For 3 east and 2 north the matrix is [[4.5, 6], [0, 2]]. Yours is {np.round(m, 2).tolist()}.")
expect(close(np.abs(second_level(walk + 7) - m).max(), 0, 1e-9), "Move the whole path, and the result must stay the same. Did you subtract the start?")
P = np.cumsum(np.random.default_rng(1).standard_normal((30, 3)), axis=0)
M = second_level(P)
expect(np.shape(M) == (3, 3), "It must also work for three coordinates.")
d = P[-1] - P[0]
expect(close(np.abs(M + M.T - np.outer(d, d)).max(), 0, 1e-9), "On a longer path, entry (i, j) plus entry (j, i) must be the product of the two total moves.")`,
  solution: String.raw`import numpy as np

def second_level(path):
    """Matrix of the second level for a path of straight pieces.
    path has one row per point. Entry (i, j) is the integral of
    (x_i - start) dx_j. On a straight piece the value of
    x_i - start is on average the one in the middle."""
    x = path - path[0]
    middle = (x[1:] + x[:-1]) / 2
    return middle.T @ np.diff(x, axis=0)


walk = np.array([[0, 0], [3, 0], [3, 2]], float)
print(second_level(walk))`,
};

export const cells = { terms, learn, check, sensitivity, fit, exercise };
