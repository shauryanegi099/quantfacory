import type { Cell } from "@/lib/python/types";

const harbour: Cell = {
  id: "1.2/harbour",
  title: "Five days in one line",
  prints: ["Shape of the table: (5, 3)", "Income per day:  [3120 3900 2540 4680 3960]", "Income per type: [ 3960 10800  3440]"],
  code: String.raw`import numpy as np

# One row per day, one column per type: ferries, cargo ships, yachts
ships = np.array([
    [6, 2, 15],
    [6, 3, 12],
    [7, 1, 20],
    [6, 4,  9],
    [8, 2, 30],
])
fees = np.array([120, 900, 40])

print("Shape of the table:", ships.shape)          # (rows, columns)
print("First day:         ", ships[0])             # row 0
print("Cargo ships:       ", ships[:, 1])          # every row, column 1

print("Income per day: ", ships @ fees)            # multiply and add up
income = ships * fees                              # multiply only
print("Income per type:", income.sum(axis=0))      # add down the rows
print("Total:          ", income.sum())`,
};

const pnl: Cell = {
  id: "1.2/pnl",
  title: "A year of profit and loss",
  prints: ["SYNTHETIC", "Shapes: (250, 3) @ (3,) -> (250,)", "Worst day"],
  code: String.raw`def synthetic_returns(days, rho, size=0.015, seed=37):
    """SYNTHETIC daily returns of three shares. Each moves by about 1.5%
    a day, and each pair has the correlation rho."""
    maker = np.random.default_rng(seed=seed)
    market = maker.standard_normal((days, 1))      # one column: shared luck
    own = maker.standard_normal((days, 3))         # three columns: own luck
    return size * (np.sqrt(rho) * market + np.sqrt(1 - rho) * own)


R = synthetic_returns(250, rho=0.8)
v = np.array([600_000, 400_000, -900_000])         # money in each share
P = R @ v                                          # all 250 days at once

print("SYNTHETIC returns, 250 days")
print("Shapes:", R.shape, "@", v.shape, "->", P.shape)
print("First three days:", P[:3].round(0))
print(f"Typical day: {P.std(ddof=1):8,.0f}")
print(f"Worst day:   {P.min():8,.0f}  (day {P.argmin() + 1})")
print(f"Days with a loss: {(P < 0).sum()} of {len(P)}")`,
};

const check: Cell = {
  id: "1.2/check",
  title: "Three checks",
  prints: ["Every share falls 2%: -2000.0", "Largest gap between loop and @:", "This does not fit"],
  code: String.raw`# Check 1: a day you can do in your head
all_fall = np.array([-0.02, -0.02, -0.02])
print("Every share falls 2%:", all_fall @ v)

# Check 2: the same numbers from two plain loops
by_loop = []
for day in range(R.shape[0]):
    total = 0
    for j in range(R.shape[1]):
        total = total + R[day, j] * v[j]
    by_loop.append(total)
gap = np.abs(P - np.array(by_loop)).max()
print(f"Largest gap between loop and @: {gap:.1e}")

# Check 3: the theorem. Risk from the covariance matrix, without any P
C = np.cov(R, rowvar=False)              # columns are the variables
direct = P.std(ddof=1)
by_theorem = np.sqrt(v @ C @ v)
print(f"Typical day, from P: {direct:.6f}")
print(f"Typical day, from C: {by_theorem:.6f}")
print(f"Difference:          {direct - by_theorem:+.1e}")

# And what a wrong shape does
try:
    v @ R
except ValueError:
    print("This does not fit:", v.shape, "@", R.shape)`,
};

const sensitivity: Cell = {
  id: "1.2/sensitivity",
  title: "How much to sell short",
  prints: ["rho    best short sale", "0.80           800,000      7,707    14,262"],
  code: String.raw`import matplotlib.pyplot as plt

short = np.linspace(0, 1_500_000, 151)            # 151 hedges, side by side
V = np.column_stack([
    np.full(151, 600_000), np.full(151, 400_000), -short,
])                                                # one portfolio per row

fig, ax = plt.subplots()
print("rho    best short sale   its risk  no hedge")
for rho in [0.3, 0.8, 0.95]:
    C_rho = 0.015**2 * np.array([[1, rho, rho], [rho, 1, rho], [rho, rho, 1]])
    risk = np.sqrt(((V @ C_rho) * V).sum(axis=1))      # one number per row
    best = risk.argmin()
    print(f"{rho:.2f}  {short[best]:16,.0f} {risk[best]:10,.0f} {risk[0]:9,.0f}")
    ax.plot(short / 1000, risk / 1000, label=f"correlation {rho}")
    ax.plot(short[best] / 1000, risk[best] / 1000, "ko", markersize=4)
ax.set_xlabel("Sold short, thousands")
ax.set_ylabel("Typical day, thousands")
ax.set_ylim(0)
ax.legend(loc="lower left")
plt.show()`,
};

const fit: Cell = {
  id: "1.2/fit",
  title: "What does this fund hold?",
  prints: ["SYNTHETIC", "share 1", "Average miss on the 25 wildest days"],
  code: String.raw`def report(R, curve, seed):
    """SYNTHETIC daily profit of a fund. It holds three shares, pays small
    costs we cannot see, and may hold something that bends with share 1."""
    maker = np.random.default_rng(seed=seed)
    holdings = np.array([500_000, -300_000, 200_000])
    unseen = 600 * maker.standard_normal(len(R))
    return R @ holdings + curve * R[:, 0]**2 + unseen


def recover(R, profit):
    """The holdings that explain the profits best, and their uncertainty."""
    found = np.linalg.lstsq(R, profit, rcond=None)[0]
    miss = profit - R @ found
    s2 = (miss @ miss) / (len(profit) - R.shape[1])
    error = np.sqrt(np.diag(s2 * np.linalg.inv(R.T @ R)))
    return found, error, miss


hidden = report(R, curve=-8_000_000, seed=21)      # it has sold options
found, error, miss = recover(R, hidden)
print("SYNTHETIC fund. True holdings: 500,000  -300,000  200,000")
for j in range(3):
    print(f"share {j + 1}: {found[j]:10,.0f} ± {1.96 * error[j]:7,.0f}")

wild = np.argsort(np.abs(R[:, 0]))[-25:]           # the 25 largest moves
print(f"Average miss, all days: {miss.mean():8,.0f}")
print(f"Average miss on the 25 wildest days: {miss[wild].mean():8,.0f}")

fig, ax = plt.subplots()
ax.scatter(100 * R[:, 0], miss, s=12, color="C1")
ax.axhline(0, color="C2")
ax.set_xlabel("Return of share 1, %")
ax.set_ylabel("Profit the straight line misses")
plt.show()`,
};

const desk: Cell = {
  id: "1.2/desk",
  title: "Your turn: desk_pnl",
  code: String.raw`import numpy as np


def desk_pnl(shares, prices):
    """Profit of each day. shares: one number per company.
    prices: one row per evening, one column per company."""
    raise NotImplementedError


prices = np.array([[50.0, 20.0], [51.0, 19.0], [49.5, 21.0], [49.5, 22.0]])
print(desk_pnl(np.array([100, -200]), prices))`,
  check: String.raw`import numpy as np
p = np.array([[50.0, 20.0], [51.0, 19.0], [49.5, 21.0], [49.5, 22.0]])
n = np.array([100, -200])
out = desk_pnl(n, p)
expect(out is not None, "desk_pnl gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape != (4,), "Four evenings give three days, so there are three profits. Did you use the prices instead of their changes?")
expect(out.shape != (3, 2), "You have one profit per day and company. Add up over the companies: @ does it in one go.")
expect(out.shape == (3,), f"The answer should have the shape (3,). Yours has {out.shape}.")
expect(not np.allclose(out, [-300, 550, 200]), "The signs are the wrong way round. A change is the new price minus the old one.")
r = np.diff(p, axis=0) / p[:-1]
expect(not np.allclose(out, r @ n), "You multiplied returns by numbers of shares. Returns go with money, price changes go with shares.")
expect(np.allclose(out, [300, -550, -200]), f"The profits should be 300, -550, -200. Yours are {out}.")
big = np.random.default_rng(seed=3).uniform(10, 90, (30, 5))
m = np.array([3, -1, 4, 1, -5])
expect(np.allclose(np.sum(desk_pnl(m, big)), (big[-1] - big[0]) @ m), "All days together must give the last price minus the first. Yours do not. Does it work for five companies?")`,
  solution: String.raw`import numpy as np


def desk_pnl(shares, prices):
    """Profit of each day. shares: one number per company.
    prices: one row per evening, one column per company."""
    changes = prices[1:] - prices[:-1]     # each evening minus the one before
    return changes @ shares


prices = np.array([[50.0, 20.0], [51.0, 19.0], [49.5, 21.0], [49.5, 22.0]])
print(desk_pnl(np.array([100, -200]), prices))`,
};

export const cells = { harbour, pnl, check, sensitivity, fit, desk };
