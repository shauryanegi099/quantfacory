import type { Cell } from "@/lib/python/types";

const day: Cell = {
  id: "6.1/day",
  title: "What is a claim on the average price worth?",
  prints: ["Claim on the close:   0.79", "Claim on the average: 0.46"],
  code: String.raw`import numpy as np

n = 400                   # trades in our simulated day
days = 10_000             # days to simulate
move = 2.0                # sd of the price move over a whole day

def draw_steps(kind, shape, rng):
    """Independent steps with mean 0 and variance 1, in four shapes."""
    if kind == "coin":
        return 2.0 * rng.integers(0, 2, size=shape) - 1
    if kind == "uniform":
        return rng.uniform(-np.sqrt(3), np.sqrt(3), size=shape)
    if kind == "lopsided":
        return rng.exponential(size=shape) - 1
    if kind == "rare":                       # 9 trades in 10 move nothing
        size = np.sqrt(10) * (2.0 * rng.integers(0, 2, size=shape) - 1)
        return size * (rng.random(shape) < 0.1)

def rescaled_paths(kind, n, days, seed=61):
    """One row per day: the sum of the first k steps, divided by root n."""
    rng = np.random.default_rng(seed=seed)
    X = draw_steps(kind, (days, n), rng)
    return X.cumsum(axis=1) / np.sqrt(n)

W = rescaled_paths("coin", n, days)
close = 100 + move * W[:, -1]
average = 100 + move * W.mean(axis=1)

claim_close = np.maximum(close - 100, 0).mean()
claim_average = np.maximum(average - 100, 0).mean()
print(f"Claim on the close:   {claim_close:.3f}")
print(f"Claim on the average: {claim_average:.3f}")
print(f"Selling 100,000 at the price of the close asks "
      f"{100_000 * (claim_close - claim_average):,.0f} too much")`,
};

const check: Cell = {
  id: "6.1/check",
  title: "Does the shape of a trade matter?",
  prints: ["lopsided", "All within 3 SE: True"],
  code: String.raw`exact_average = (n + 1) * (2 * n + 1) / (6 * n**2)     # variance, n steps
print(f"Exact for {n} steps: end 1.0000, average {exact_average:.4f}. "
      f"Limit: 1 and {1 / 3:.4f}")
limit = move * np.sqrt(1 / 3) / np.sqrt(2 * np.pi)      # of the claim
print(f"steps      var of end        var of average     claim, limit {limit:.4f}")

good = True
for kind in ("coin", "uniform", "lopsided", "rare"):
    W = rescaled_paths(kind, n, days)
    line = f"{kind:<9}"
    for value, exact in ((W[:, -1], 1.0), (W.mean(axis=1), exact_average)):
        squares = value**2                      # the mean is known to be 0
        se = squares.std() / np.sqrt(days)
        off = (squares.mean() - exact) / se
        good = good and abs(off) < 3
        line += f"{squares.mean():8.4f} ({off:+.1f} SE)"
    pay = np.maximum(move * W.mean(axis=1), 0)
    off = (pay.mean() - limit) / (pay.std() / np.sqrt(days))
    good = good and abs(off) < 3
    print(line + f"{pay.mean():9.4f} ({off:+.1f} SE)")
print("All within 3 SE:", bool(good))`,
};

const sensitivity: Cell = {
  id: "6.1/sensitivity",
  title: "How many steps are enough?",
  prints: ["typical distance", "highest point"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

sizes = [4, 16, 64, 256, 1024]
truth = {"typical distance": np.sqrt(2 / np.pi),        # average of |W(1)|
         "claim on average": np.sqrt(1 / 3) / np.sqrt(2 * np.pi),
         "highest point": np.sqrt(2 / np.pi)}           # lesson 6.6 shows why

rows = []
for kind in ("coin", "lopsided"):
    for steps in sizes:
        W = rescaled_paths(kind, steps, 10_000, seed=steps)
        found = {"typical distance": np.abs(W[:, -1]).mean(),
                 "claim on average": np.maximum(W.mean(axis=1), 0).mean(),
                 "highest point": np.maximum(W.max(axis=1), 0).mean()}
        rows.append([kind, steps] + [found[k] / truth[k] - 1 for k in truth])
table = pd.DataFrame(rows, columns=["steps are", "n"] + list(truth))
print("Error against Brownian motion, by number of steps:")
print(table.to_string(index=False, float_format=lambda v: f"{v:+.1%}"))

fig, ax = plt.subplots(figsize=(7, 3.8))
for name, color in (("typical distance", "C2"), ("claim on average", "C0"),
                    ("highest point", "C1")):
    for kind, style in (("coin", "-"), ("lopsided", "--")):
        part = table[table["steps are"] == kind]
        label = name if kind == "coin" else None
        ax.plot(part["n"], 100 * part[name], style, marker="o",
                markersize=4, color=color, label=label)
ax.axhline(0, color="C4", linewidth=1)
ax.set_xscale("log")
ax.set_xlabel("Steps (solid: coin, dashed: lopsided)")
ax.set_ylabel("Error, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "6.1/fit",
  title: "Trades that crowd at the ends of the day",
  prints: ["SYNTHETIC", "From the trades: 1.673", "This pattern: 0.371"],
  code: String.raw`# SYNTHETIC trades, not a real market: 250 days cut into 75 slots. Each trade
# moves the price up or down by 0.02. Trading is busiest at both ends.
maker = np.random.default_rng(seed=16)
slots, tick = 75, 0.02
u = (np.arange(slots) + 0.5) / slots                 # time of day, 0 to 1
busy = 40 + 160 * (2 * u - 1)**2                     # average trades per slot
trades = maker.poisson(busy, size=(250, slots))
moves = tick * (2 * maker.binomial(trades, 0.5) - trades)    # ups - downs
print(f"SYNTHETIC: 250 days, {trades.sum(axis=1).mean():,.0f} trades a day")

# One number, estimated in two ways
from_trades = tick * np.sqrt(trades.sum(axis=1).mean())
from_closes = moves.sum(axis=1).std(ddof=1)
error = 1.96 * from_closes / np.sqrt(2 * 250)
print(f"From the trades: {from_trades:.3f} a day")
print(f"From the closes: {from_closes:.3f} ± {error:.3f} a day")

# Brownian motion says: the variance grows evenly over the day
path = moves.cumsum(axis=1)
variance = np.mean(path**2, axis=0) / from_trades**2
clock = trades.sum(axis=0).cumsum() / trades.sum()   # share of trades so far
quiet = np.mean((path[:, 46] - path[:, 27])**2) / from_trades**2
print(f"Middle quarter of the day: {quiet:.0%} of the variance, "
      f"{clock[46] - clock[27]:.0%} of the trades")

average = path.mean(axis=1)
ratio = np.mean(average**2) / from_trades**2
weights = (1 - u)**2 * busy / busy.sum()
print(f"Variance of the average price: {ratio:.3f} of the close. "
      f"Even trading: 0.333. This pattern: {weights.sum():.3f}")

fig, axes = plt.subplots(1, 2, figsize=(9.5, 3.6), sharey=True)
for ax, x, name in ((axes[0], u, "Share of the day that has passed"),
                    (axes[1], clock, "Share of the trades so far")):
    ax.plot(x, variance, color="C1", label="Measured")
    ax.plot([0, 1], [0, 1], color="C2", linestyle="--",
            label="Brownian motion")
    ax.set_xlabel(name)
axes[0].set_ylabel("Variance so far, share of a day")
axes[0].legend()
plt.tight_layout()
plt.show()`,
};

const exercise: Cell = {
  id: "6.1/rescale",
  title: "Your turn: rescale",
  code: String.raw`import numpy as np

def rescale(steps):
    """steps: n independent moves with mean 0 and variance 1.
    Returns the rescaled walk at the times 0, 1/n, 2/n, ..., 1."""
    raise NotImplementedError


print(rescale([1, 1, -1, 1]))`,
  check: String.raw`import numpy as np
out = rescale([1, 1, -1, 1])
expect(out is not None, "rescale gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape != (4,), "Four values are missing one: the walk starts at 0 at time 0. Put a 0 in front.")
expect(out.shape == (5,), f"Four steps give five points, from time 0 to time 1. Yours has shape {out.shape}.")
expect(close(out[0], 0, 1e-12), "The first value belongs to time 0 and must be 0.")
same = lambda other: np.allclose(out, other, atol=1e-9)
expect(not same([0, 1, 2, 1, 2]), "That is the walk itself. Divide by the square root of the number of steps.")
expect(not same([0, 0.25, 0.5, 0.25, 0.5]), "You divided by n. Then the walk collapses to 0 when n grows. Divide by the square root of n.")
expect(not np.allclose(out[1:], np.array([1, 2, 1, 2]) / np.sqrt([1, 2, 3, 4])), "You divided each point by its own square root. Then every point has variance 1. Use the same divisor, the square root of n, for the whole path.")
expect(same([0, 0.5, 1, 0.5, 1]), f"For steps 1, 1, -1, 1 the answer is 0, 0.5, 1, 0.5, 1. Yours is {out}.")
rng = np.random.default_rng(8)
quarter = np.array([np.asarray(rescale(rng.choice([-1, 1], size=100)))[25] for _ in range(4000)])
expect(abs(quarter.var() - 0.25) < 0.03, f"At time 1/4 the variance must be 1/4. Yours is {quarter.var():.2f}.")`,
  solution: String.raw`import numpy as np

def rescale(steps):
    """steps: n independent moves with mean 0 and variance 1.
    Returns the rescaled walk at the times 0, 1/n, 2/n, ..., 1."""
    walk = np.concatenate([[0], np.cumsum(steps)])     # starts at 0
    return walk / np.sqrt(len(steps))                  # one divisor for all


print(rescale([1, 1, -1, 1]))`,
};

export const cells = { day, check, sensitivity, fit, exercise };
