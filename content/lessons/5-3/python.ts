import type { Cell } from "@/lib/python/types";

const layers: Cell = {
  id: "5.3/layers",
  title: "Price a call layer by layer",
  prints: ["Layer 100 to 110: 4.22 to 4.58", "Whole call: 9.89 to 10.95", "Average of the payoffs: 10.42"],
  code: String.raw`import numpy as np

r, sigma, T, S0 = 0.05, 0.20, 1.0, 100.0
rng = np.random.default_rng(seed=53)
z = rng.standard_normal(400_000)
# Prices after one year, simulated under Q
S_T = S0 * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def layer_sums(prices, low, high, width):
    """What the layers from 'low' to 'high' cost, from below and from above."""
    levels = np.arange(low, high + width / 2, width)
    chance = np.array([np.mean(prices > s) for s in levels])
    discount = np.exp(-r * T)
    # A layer pays at least where the price passes its top,
    # and at most where the price passes its bottom.
    below = discount * width * chance[1:].sum()
    above = discount * width * chance[:-1].sum()
    return below, above

for low in (100, 110, 120):
    lo, hi = layer_sums(S_T, low, low + 10, 2)
    print(f"Layer {low} to {low + 10}: {lo:.2f} to {hi:.2f}")
lo, hi = layer_sums(S_T, 100, 400, 2)
print(f"Whole call: {lo:.2f} to {hi:.2f}")
plain = np.exp(-r * T) * np.maximum(S_T - 100, 0).mean()
print(f"Average of the payoffs: {plain:.2f}")`,
};

const check: Cell = {
  id: "5.3/check",
  title: "Do the layers close in on the right price?",
  prints: ["10.4506", "All passed: True"],
  code: String.raw`def price_by_averaging(payoff, S, T, sigma, r=0.05):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 4001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(S_T) * density, z)

exact = price_by_averaging(lambda s: np.maximum(s - 100, 0), S0, T, sigma)
print(f"By averaging over the bell curve: {exact:.4f}")

# 1. Thinner layers squeeze the average of the payoffs
inside, gaps = True, []
for width in (10, 5, 2, 1, 0.5):
    lo, hi = layer_sums(S_T, 100, 400, width)
    inside = inside and lo <= plain <= hi
    gaps.append(hi - lo)
    print(f"Layers of {width:>4}: {lo:6.3f} to {hi:6.3f}, gap {hi - lo:.3f}")

# 2. The gap shrinks in step with the width
in_step = np.allclose(np.array(gaps) / gaps[-1], [20, 10, 4, 2, 1])

# 3. The simulation agrees with the exact price
se = np.exp(-r * T) * np.maximum(S_T - 100, 0).std() / np.sqrt(len(S_T))
z_score = (plain - exact) / se
print(f"Simulation against exact: {z_score:+.1f} standard errors")
print("All passed:", inside and in_step and abs(z_score) < 3)`,
};

const sensitivity: Cell = {
  id: "5.3/sensitivity",
  title: "Which layers carry the value?",
  prints: ["14.23", "highest layer", "layer width"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def spread(low, high, sigma):
    """The layers from low to high: they pay the rise between the two."""
    return price_by_averaging(lambda s: np.clip(s - low, 0, high - low),
                              S0, T, sigma)

edges = np.arange(100, 200, 10)
fig, axes = plt.subplots(1, 2, figsize=(9, 3.4))
for k, vol in enumerate((0.15, 0.20, 0.30)):
    value = [spread(a, a + 10, vol) for a in edges]
    axes[0].bar(edges + 2 + 2.6 * k, value, width=2.4, color=f"C{k}",
                label=f"volatility {vol:.0%}")
axes[0].set_xlabel("Layer of 10, starting at")
axes[0].set_ylabel("Cost today")
axes[0].legend()
tops = np.arange(100, 201, 5)
axes[1].plot(tops, [spread(100, b, 0.20) for b in tops], color="C2")
axes[1].axhline(exact, color="C2", linestyle="--", linewidth=1)
axes[1].set_xlabel("Highest layer that is counted")
axes[1].set_ylabel("Cost today")
plt.tight_layout()
plt.show()

rows = [["volatility", "15% to 30%", spread(100, 900, 0.15),
         spread(100, 900, 0.30)],
        ["highest layer", "120 to 150", spread(100, 120, 0.20),
         spread(100, 150, 0.20)],
        ["layer width", "2, low to high", *layer_sums(S_T, 100, 400, 2)]]
print(pd.DataFrame(rows, columns=["input", "change", "from", "to"]).round(2)
      .to_string(index=False))`,
};

const fit: Cell = {
  id: "5.3/fit",
  title: "Read the layers off a list of option prices",
  prints: ["SYNTHETIC", "volatility of 19.6%", "Whole call at 100: 10.32", "Layers 110 to 130: 4.12"],
  code: String.raw`# SYNTHETIC option prices, not a real market. The hidden recipe mixes a calm
# year (volatility 14%) with a stormy one (34%, and lower prices).
def quote(K):
    pay = lambda s: np.maximum(s - K, 0)
    calm = price_by_averaging(pay, 102.5, T, 0.14)
    storm = price_by_averaging(pay, 92.5, T, 0.34)
    return round(0.75 * calm + 0.25 * storm, 2)

strikes = np.arange(80, 161, 10)
quotes = np.array([quote(K) for K in strikes])

# One volatility for all layers, measured from a year of past daily returns
# (SYNTHETIC as well)
past = np.random.default_rng(seed=9).normal(0, 0.20 / np.sqrt(252), 252)
measured = past.std() * np.sqrt(252)
print(f"SYNTHETIC history: a volatility of {measured:.1%}")

# Two neighbouring calls differ by exactly the layers between their strikes
seen = quotes[:-1] - quotes[1:]
model = np.array([spread(a, a + 10, measured) for a in strikes[:-1]])
print("layers      quotes  model")
for a, q, m in zip(strikes[:-1], seen, model):
    print(f"{a:>3} to {a + 10:<4} {q:6.2f} {m:6.2f}")
print(f"Whole call at 100: {quotes[2]:.2f} from the quotes, "
      f"{spread(100, 900, measured):.2f} from the model")
print(f"Layers 110 to 130: {quotes[3] - quotes[5]:.2f} from the quotes, "
      f"{spread(110, 130, measured):.2f} from the model")

fig, ax = plt.subplots()
ax.bar(strikes[:-1] + 3, seen, width=3.6, color="C1", label="From the quotes")
ax.bar(strikes[:-1] + 7, model, width=3.6, color="C2",
       label="Model with one volatility")
ax.set_xlabel("Layer of 10, starting at")
ax.set_ylabel("Cost today")
ax.legend()
plt.show()`,
};

const byLayers: Cell = {
  id: "5.3/by-layers",
  title: "Your turn: mean_by_layers",
  code: String.raw`import numpy as np

def mean_by_layers(values, probs):
    """X takes values[i] with probability probs[i]. No value is negative.
    Give back E[X] as a sum of layers: the thickness of each layer times
    the probability that X is above its bottom."""
    raise NotImplementedError


print(mean_by_layers([1, 2, 5, 10], [0.4, 0.3, 0.2, 0.1]))`,
  check: String.raw`out = mean_by_layers([1, 2, 5, 10], [0.4, 0.3, 0.2, 0.1])
expect(out is not None, "mean_by_layers gives nothing back. Does it end with a return line?")
expect(not close(out, 2.0, 1e-9), "You start at the lowest value. The first layer runs from 0 to the lowest value, and every coin reaches it.")
expect(not close(out, 4.7, 1e-9), "You multiplied each value by the chance to reach it. A layer is only as thick as the step from the value before.")
expect(close(out, 3.0, 1e-9), f"The heap of coins has an average of 3. Yours is {float(out):.4g}.")
expect(close(mean_by_layers([10, 1, 5, 2], [0.1, 0.4, 0.2, 0.3]), 3.0, 1e-9), "It fails when the values are not in order. Sort them, and move the probabilities along with them.")
expect(close(mean_by_layers([0, 50, 10], [0.5, 0.2, 0.3]), 13.0, 1e-9), "Values 0, 50 and 10 with chances 0.5, 0.2 and 0.3 average 13.")
expect(close(mean_by_layers([4, 4], [0.5, 0.5]), 4.0, 1e-9), "The same value may stand in the list twice. The layer between the two has thickness 0.")
expect(close(mean_by_layers([7], [1.0]), 7.0, 1e-9), "A value that is certain is its own average.")`,
  solution: String.raw`import numpy as np

def mean_by_layers(values, probs):
    """X takes values[i] with probability probs[i]. No value is negative.
    Give back E[X] as a sum of layers: the thickness of each layer times
    the probability that X is above its bottom."""
    values, probs = np.asarray(values, float), np.asarray(probs, float)
    order = np.argsort(values)
    values, probs = values[order], probs[order]
    thickness = np.diff(values, prepend=0.0)     # the first starts at 0
    reach = np.cumsum(probs[::-1])[::-1]         # chance to be this high or more
    return float(np.sum(thickness * reach))


print(mean_by_layers([1, 2, 5, 10], [0.4, 0.3, 0.2, 0.1]))`,
};

export const cells = { layers, check, sensitivity, fit, byLayers };
