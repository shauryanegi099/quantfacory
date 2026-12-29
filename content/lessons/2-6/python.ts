import type { Cell } from "@/lib/python/types";

const waits: Cell = {
  id: "2.6/waits",
  title: "Turn uniform draws into waiting times",
  prints: ["Average wait", "Filled within 5 minutes", "Still waiting after 15", "Further wait of those"],
  code: String.raw`import numpy as np

mean_gap = 10.0     # minutes between trades at our price, on average
n = 100_000         # how many waits to simulate
rng = np.random.default_rng(seed=26)

# Step 1: heights between 0 and 1, all equally likely
U = rng.random(n)

# Step 2: read the exponential curve backwards, as the animation did
T = -mean_gap * np.log(1 - U)

print(f"Average wait              {T.mean():5.2f} minutes")
print(f"Filled within 5 minutes   {np.mean(T <= 5):6.1%}")

# T > 15 is a list of True and False. T[late] keeps only the True ones.
late = T > 15
print(f"Still waiting after 15    {np.mean(late):6.1%}")
print(f"Further wait of those     {np.mean(T[late] - 15):5.2f} minutes")`,
};

const check: Cell = {
  id: "2.6/check",
  title: "Compare with the exact answers",
  prints: ["mean wait", "chance of more than 15", "further wait after 15", "All within 3 standard errors: True"],
  code: String.raw`further = T[late] - 15

# Each row: a name, the simulated values to average, and the exact answer
tests = [
    ("mean wait", T, mean_gap),
    ("mean of the square", T**2, 2 * mean_gap**2),
    ("chance of more than 15", late, np.exp(-15 / mean_gap)),
    ("further wait after 15", further, mean_gap),
]

print(f"{'':24}{'simulated':>10}{'exact':>9}{'error':>9}{'in SE':>7}")
all_good = True
for name, values, exact in tests:
    estimate = np.mean(values)
    se = np.std(values, ddof=1) / np.sqrt(len(values))
    gap = estimate - exact
    all_good = all_good and abs(gap) < 3 * se
    print(f"{name:24}{estimate:10.4f}{exact:9.4f}{gap:+9.4f}{gap / se:+7.1f}")

print("All within 3 standard errors:", bool(all_good))`,
};

const sensitivity: Cell = {
  id: "2.6/sensitivity",
  title: "What decides whether we get our trade?",
  prints: ["minutes between trades", "orders ahead of us", "0.632", "0.019"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

# The same draws every time, so that only the input changes.
# One row per simulation, one column per trade we have to wait for.
draws = -np.log(1 - np.random.default_rng(seed=7).random((200_000, 6)))

def chance_filled(gap=10.0, patience=10.0, ahead=0):
    """Chance of a trade in time, with 'ahead' orders in front of ours."""
    wait = gap * draws[:, :ahead + 1].sum(axis=1)     # add up ahead + 1 waits
    return np.mean(wait <= patience)

ranges = {
    "minutes between trades": ("gap", [5, 7.5, 10, 15, 20]),
    "minutes we will wait": ("patience", [5, 7.5, 10, 15, 20]),
    "orders ahead of us": ("ahead", [0, 1, 2, 3, 4]),
}

rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.2), sharey=True)
for ax, (name, (key, values)) in zip(axes, ranges.items()):
    chances = [chance_filled(**{key: v}) for v in values]
    ax.plot(values, chances, marker="o", markersize=4)
    ax.axhline(chance_filled(), linestyle="--", linewidth=1)
    ax.set_xlabel(name)
    rows.append([name, values[0], values[-1], chances[0], chances[-1]])
rows.append(["orders ahead of us", 0, 3, chance_filled(), chance_filled(ahead=3)])
axes[0].set_ylabel("Chance of a trade in time")
axes[0].set_ylim(0, 1)
plt.tight_layout()
plt.show()

columns = ["input", "low", "high", "chance at low", "chance at high"]
print(pd.DataFrame(rows, columns=columns).round(3).to_string(index=False))`,
};

const fit: Cell = {
  id: "2.6/fit",
  title: "Fit the model to 3,000 gaps",
  prints: ["SYNTHETIC", "Average gap", "Gaps over 40 minutes", "Further wait after 15"],
  code: String.raw`# SYNTHETIC trades, not a real market. They come in bursts on purpose:
# 70% of the gaps average 4 minutes, 30% average 24. Overall that makes 10.
maker = np.random.default_rng(seed=12)
busy = maker.random(3000) < 0.70
gaps = np.where(busy, maker.exponential(4, 3000), maker.exponential(24, 3000))
print("SYNTHETIC gaps between trades. True average: 10 minutes")

# The exponential has one parameter, and the average gap estimates it
fitted = gaps.mean()
error = 1.96 * gaps.std(ddof=1) / np.sqrt(len(gaps))
print(f"Average gap                {fitted:5.2f} ± {error:.2f} minutes")

# What does the fitted model say, and what do the data say?
print(f"{'':26}{'model':>7}{'data':>8}")
print(f"{'Spread over average':26}{1:7.2f}{gaps.std(ddof=1) / fitted:8.2f}")
model_40 = np.exp(-40 / fitted)
print(f"{'Gaps over 40 minutes':26}{model_40:7.1%}{np.mean(gaps > 40):8.1%}")
rest = gaps[gaps > 15] - 15
print(f"{'Further wait after 15':26}{fitted:7.1f}{rest.mean():8.1f}")

# On a log scale an exponential is a straight line. Is this one?
t = np.sort(gaps)
longer = 1 - np.arange(1, len(t) + 1) / (len(t) + 1)
fig, ax = plt.subplots()
ax.plot(t, longer, color="C1", linewidth=2, label="Synthetic gaps")
ax.plot(t, np.exp(-t / fitted), color="C2", linestyle="--", label="Exponential")
ax.set_yscale("log")
ax.set_ylim(1e-3, 1)
ax.set_xlim(0, 80)
ax.set_xlabel("Minutes")
ax.set_ylabel("Share of gaps longer than this")
ax.legend()
plt.show()`,
};

const machine: Cell = {
  id: "2.6/machine",
  title: "Your turn: exponential_from_uniform",
  code: String.raw`import numpy as np

def exponential_from_uniform(u, mean):
    """Turn heights u between 0 and 1 into exponential waits."""
    raise NotImplementedError


heights = np.array([0.10, 0.50, 0.95])
print(exponential_from_uniform(heights, 10).round(2))`,
  check: String.raw`import numpy as np
out = exponential_from_uniform(np.array([0.0, 0.5, 0.95]), 10)
expect(out is not None, "The function gives nothing back. Does it end with a return line?")
out = np.asarray(out, dtype=float)
expect(out.shape == (3,), f"Three heights should give three waits. Yours gives shape {out.shape}.")
expect(np.all(np.isfinite(out)), "A height of 0 gives an infinite wait. The curve starts at 0, so height 0 should give a wait of 0. Look at what is inside the logarithm.")
expect(not np.any(out < 0), "Some waits are negative. The logarithm of a number below 1 is negative, so a minus sign is missing.")
expect(not close(out[1], np.log(2) / 10, 1e-9), "You divided by the mean. That treats 10 as the rate. The rate is 1/10, so the mean multiplies.")
expect(not close(out[1], 10 * np.log10(2), 1e-9), "np.log10 is the logarithm to base 10. This formula needs the natural one, np.log.")
expect(not close(out[1], 10 * (1 - np.exp(-0.05)), 1e-6) and not close(out[1], 1 - np.exp(-0.05), 1e-6), "That is the curve itself. It turns a wait into a height. You need the way back.")
expect(close(out[1], 10 * np.log(2), 1e-9), f"The middle height 0.5 should give the middle wait, 10 log 2 = 6.93. Yours is {out[1]:.2f}.")
expect(close(out[2], -10 * np.log(0.05), 1e-9), f"Height 0.95 should give 29.96. Yours is {out[2]:.2f}.")
many = exponential_from_uniform(np.random.default_rng(3).random(200_000), 4.0)
expect(abs(np.mean(many) - 4.0) < 0.05, f"With a mean of 4, many draws should average about 4. Yours average {np.mean(many):.2f}.")`,
  solution: String.raw`import numpy as np

def exponential_from_uniform(u, mean):
    """Turn heights u between 0 and 1 into exponential waits."""
    return -mean * np.log(1 - u)      # solves u = 1 - exp(-x / mean) for x


heights = np.array([0.10, 0.50, 0.95])
print(exponential_from_uniform(heights, 10).round(2))`,
};

export const cells = { waits, check, sensitivity, fit, machine };
