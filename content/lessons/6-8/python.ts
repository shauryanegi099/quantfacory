import type { Cell } from "@/lib/python/types";

const pair: Cell = {
  id: "6.8/pair",
  title: "Long one share, short another",
  prints: ["[0.8 0.6]", "Volatility of the gap: 15.0% a year", "One year"],
  code: String.raw`import numpy as np

mu = np.array([0.07, 0.06])      # average gain per year of A and B
vol = np.array([0.20, 0.25])     # volatility per year
corr = np.array([[1.0, 0.8], [0.8, 1.0]])
money = 100_000                  # bought of A, and sold of B

L = np.linalg.cholesky(corr)
print("Cholesky factor:\n", L.round(4))
w = np.array([1, -1]) * vol
gap_vol = np.sqrt(w @ corr @ w)
print(f"Volatility of the gap: {gap_vol:.1%} a year")

def paths(n, steps, dt, seed):
    """Gains of A and B since the start, per unit of money.
    Result: n paths x steps x 2 shares."""
    Z = np.random.default_rng(seed=seed).standard_normal((n, steps, 2))
    dB = np.sqrt(dt) * Z @ L.T              # correlated moves
    return np.cumsum(mu * dt + vol * dB, axis=1)

dt = 1 / 12
X = paths(50_000, 48, dt, seed=69)          # four years, month by month
position = money * (X[:, :, 0] - X[:, :, 1])
print(f"\n{'':<12}{'average':>9}{'swing':>9}{'exact':>9}"
      f"{'1 in 20 loses over':>21}")
for name, m in (("One month", 1), ("One year", 12), ("Four years", 48)):
    g = position[:, m - 1]
    print(f"{name:<12}{g.mean():>9,.0f}{g.std():>9,.0f}"
          f"{money * gap_vol * np.sqrt(m * dt):>9,.0f}"
          f"{-np.quantile(g, 0.05):>21,.0f}")`,
};

const check: Cell = {
  id: "6.8/check",
  title: "Are these two Brownian motions, linked as ordered?",
  prints: ["All passed: True"],
  code: String.raw`def report(name, sample, exact):
    se = sample.std(ddof=1) / np.sqrt(len(sample))
    error = sample.mean() - exact
    print(f"{name:<40}{sample.mean():>8.4f}  exact {exact:>7.4f}"
          f"  {error / se:+.1f} se")
    return abs(error) < 3.5 * se

steps = np.diff(X, axis=1, prepend=0)
dB = (steps - mu * dt) / vol                 # take drift and volatility out
B = np.cumsum(dB, axis=1)
year, four = B[:, 11], B[:, 47]
ok = [
    report("A: average gain in four years", X[:, 47, 0], mu[0] * 4),
    report("Second path: variance after 4 years", four[:, 1]**2, 4),
    report("Second path: year 1 times years 2 to 4",
           year[:, 1] * (four - year)[:, 1], 0),
    report("Product of the two after 4 years", four[:, 0] * four[:, 1], 0.8 * 4),
    report("Path 1 in year 1 times path 2 after it",
           year[:, 0] * (four - year)[:, 1], 0),
]
print("All passed:", all(ok))

# Add up the products of small moves along ONE path, for finer and finer cuts
rng = np.random.default_rng(seed=681)
print("\nSum of products over one year, one path")
for n in (12, 252, 10_000, 1_000_000):
    dB1, dB2 = L @ rng.standard_normal((2, n)) / np.sqrt(n)
    print(f"  {n:>9,} steps: {np.sum(dB1 * dB2):.3f}")`,
};

const sensitivity: Cell = {
  id: "6.8/sensitivity",
  title: "What makes the gap wide?",
  prints: ["As planned", "Correlation 0.9", "Drift of A 12% instead of 7%"],
  code: String.raw`import matplotlib.pyplot as plt

def loss(rho=0.8, vol_a=0.20, vol_b=0.25, mu_a=0.07, h=1.0, years=1.0):
    """Swing of 'long 1 of A, short h of B' after some years, and the loss
    that is passed in 1 case of 20, on 100,000."""
    v = np.sqrt(vol_a**2 + (h * vol_b)**2 - 2 * h * rho * vol_a * vol_b)
    swing, drift = v * np.sqrt(years), mu_a - h * mu[1]
    return money * swing, money * (1.645 * swing - drift * years)

cases = {
    "As planned": {},
    "Correlation 0.7": dict(rho=0.7),
    "Correlation 0.9": dict(rho=0.9),
    "Volatility of B 35% instead of 25%": dict(vol_b=0.35),
    "Drift of A 12% instead of 7%": dict(mu_a=0.12),
    "Sell only 64,000 of B": dict(h=0.64),
    "Four years instead of one": dict(years=4),
}
print(f"{'':<36}{'swing':>8}{'1 in 20 loses':>15}")
for name, change in cases.items():
    print("{:<36}{:>8,.0f}{:>15,.0f}".format(name, *loss(**change)))

rho = np.linspace(-1, 1, 201)
fig, ax = plt.subplots()
ax.plot(rho, [loss(rho=r)[0] / 1000 for r in rho], color="C2",
        label="equal amounts of A and B")
ax.axhline(20, color="C4", linestyle="--", label="A alone")
ax.plot(0.8, loss()[0] / 1000, "o", color="C1", label="as planned")
ax.set_xlabel("Correlation of the moves")
ax.set_ylabel("Swing after a year, thousands")
ax.set_ylim(0)
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "6.8/fit",
  title: "Two pairs with the same correlation",
  prints: ["SYNTHETIC data, 2520 days", "Pair 1", "Pair 2"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC data: ten years, two pairs. In both, share A is the same.
# Pair 1 is two correlated Brownian motions. In pair 2 the gap is pulled
# back: it loses half of its size in 20 days.
n, day = 2520, 1 / 252
rng = np.random.default_rng(seed=24)
moves = vol * np.sqrt(day) * (rng.standard_normal((n, 2)) @ L.T)
a, noise = moves[:, 0], moves[:, 0] - moves[:, 1]
pull = np.log(2) / 20
gaps = {"Pair 1": np.cumsum(noise), "Pair 2": np.zeros(n)}
g = 0.0
for i in range(n):
    g = g * (1 - pull) + noise[i]
    gaps["Pair 2"][i] = g

print(f"SYNTHETIC data, {n} days")
print("        correlation of      typical change of the gap in")
print("        daily moves           1 day   63 days   252 days")
fig, ax = plt.subplots()
wait = np.arange(1, 253)
for (name, gap), color in zip(gaps.items(), ("C1", "C0")):
    b = a - np.diff(gap, prepend=0)
    c = np.corrcoef(a, b)[0, 1]
    spread = np.array([np.std(gap[k:] - gap[:-k]) for k in wait])
    print(f"{name}  {c:.2f} ± {1.96 * (1 - c**2) / np.sqrt(n):.2f}"
          f"{spread[0]:>17.1%}{spread[62]:>10.1%}{spread[251]:>11.1%}")
    ax.plot(wait, 100 * spread, color=color, label=name)
ax.plot(wait, 15 * np.sqrt(wait / 252), color="C2", linestyle="--",
        label="correlated Brownian motions")
ax.set_xlabel("Days between two looks")
ax.set_ylabel("Typical change of the gap, %")
ax.set_ylim(0)
ax.legend()
plt.show()`,
};

const many: Cell = {
  id: "6.8/many",
  title: "Your turn: linked_paths",
  prints: ["Correlations at the end"],
  code: String.raw`import numpy as np

def linked_paths(Z, corr, drift, vol, dt):
    """Z has shape (k, n): independent standard normal draws for k paths
    and n steps. Give back an array of shape (k, n + 1). Row i holds
    drift[i] * t + vol[i] * B_i(t) at times 0, dt, ..., n * dt, where the
    Brownian motions B_i have the correlation matrix corr. Link them with
    its Cholesky factor L, as L @ Z, so that path 1 uses only row 1 of Z."""
    raise NotImplementedError


corr = np.array([[1.0, 0.7, 0.4], [0.7, 1.0, 0.5], [0.4, 0.5, 1.0]])
rng = np.random.default_rng(seed=3)
ends = np.array([
    linked_paths(rng.standard_normal((3, 5)), corr, [0.06, 0.05, 0.02],
                 [0.30, 0.18, 0.12], dt=0.2)[:, -1]
    for _ in range(4000)])
print("Correlations at the end\n", np.corrcoef(ends.T).round(2))`,
  solution: String.raw`import numpy as np

def linked_paths(Z, corr, drift, vol, dt):
    """Z has shape (k, n): independent standard normal draws for k paths
    and n steps. Give back an array of shape (k, n + 1). Row i holds
    drift[i] * t + vol[i] * B_i(t) at times 0, dt, ..., n * dt, where the
    Brownian motions B_i have the correlation matrix corr. Link them with
    its Cholesky factor L, as L @ Z, so that path 1 uses only row 1 of Z."""
    k, n = Z.shape
    dB = np.sqrt(dt) * np.linalg.cholesky(corr) @ Z
    B = np.concatenate([np.zeros((k, 1)), np.cumsum(dB, axis=1)], axis=1)
    t = dt * np.arange(n + 1)
    return np.outer(drift, t) + np.asarray(vol)[:, None] * B


corr = np.array([[1.0, 0.7, 0.4], [0.7, 1.0, 0.5], [0.4, 0.5, 1.0]])
rng = np.random.default_rng(seed=3)
ends = np.array([
    linked_paths(rng.standard_normal((3, 5)), corr, [0.06, 0.05, 0.02],
                 [0.30, 0.18, 0.12], dt=0.2)[:, -1]
    for _ in range(4000)])
print("Correlations at the end\n", np.corrcoef(ends.T).round(2))`,
  check: String.raw`import numpy as np
_c = np.array([[1.0, 0.6], [0.6, 1.0]])
_z = np.array([[1.0, -1.0, 2.0], [0.0, 1.0, 1.0]])
_out = np.asarray(linked_paths(_z, _c, [0.0, 0.0], [1.0, 1.0], 1.0), dtype=float)
assert _out.shape == (2, 4), "Two paths with three steps need shape (2, 4): the value at time 0 comes first."
assert np.allclose(_out[:, 0], 0), "Every path starts at 0."
assert np.allclose(_out[0], [0, 1, 0, 2]), "The first row should be the running sum of the first row of Z. Did you add up along the steps (axis=1)?"
assert not np.allclose(_out[1, 1], 0.6 + 0) or not np.allclose(_out[1, 2], 0.6 - 0.6 + 1.0), "You used full fresh luck in the second path. The Cholesky factor shrinks it to 0.8."
assert np.allclose(_out[1], [0, 0.6, 0.8, 2.8]), "The second path should use 0.6 of the first draw and 0.8 of its own. Use the Cholesky factor L of corr, as in L @ Z."
_out = np.asarray(linked_paths(_z, _c, [0.0, 0.0], [2.0, 3.0], 0.25), dtype=float)
assert not np.allclose(_out[0, 1], 0.5), "You multiplied the draws by dt. A move over a step of length dt has the size sqrt(dt)."
assert np.allclose(_out[0], [0, 1, 0, 2]), "With a volatility of 2 and steps of 0.25, the first move should be 2 * 0.5 * 1 = 1."
assert np.allclose(_out[1], [0, 0.9, 1.2, 4.2]), "Row i must be multiplied by vol[i]. np.asarray(vol)[:, None] turns the list into a column."
_out = np.asarray(linked_paths(0 * _z, _c, [1.0, -2.0], [2.0, 3.0], 0.25), dtype=float)
assert np.allclose(_out, [[0, 0.25, 0.5, 0.75], [0, -0.5, -1.0, -1.5]]), "Without noise, row i should be drift[i] times the time: 0, dt, 2 dt and so on."
print("Correct. Any number of paths, linked by one factor.")`,
};

export const cells = { pair, check, sensitivity, fit, many };
