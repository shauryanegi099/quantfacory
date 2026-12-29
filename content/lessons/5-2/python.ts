import type { Cell } from "@/lib/python/types";

const ever: Cell = {
  id: "5.2/ever",
  title: "The chance of being closed by trade n",
  prints: ["trade    100  3.0%", "trade  1,000  32.8%", "trade 20,000  44.9%"],
  code: String.raw`import numpy as np

def closed_by(p=0.51, stop=20, trades=5000):
    """P(A_n) for n = 0 ... trades. A_n: the desk has been closed by trade n.
    A trade wins 1 with chance p and loses 1 otherwise. The desk is closed
    as soon as it is 'stop' down."""
    top = stop + trades + 1                  # it can never be higher than this
    alive = np.zeros(top + 1)                # alive[j]: j above the limit
    alive[stop] = 1.0                        # start: 'stop' above it
    closed = np.zeros(trades + 1)
    for n in range(trades):
        after = np.zeros(top + 1)
        after[1:] = p * alive[:-1]           # a win moves one place up
        after[:-1] += (1 - p) * alive[1:]    # a loss moves one place down
        closed[n + 1] = closed[n] + after[0] # A_n plus the new part
        after[0] = 0.0                       # these desks stay closed
        alive = after
    return closed

closed = closed_by(trades=20_000)
for n in (100, 250, 1000, 5000, 20_000):
    print(f"Closed by trade {n:>6,}  {closed[n]:.1%}")`,
};

const check: Cell = {
  id: "5.2/check",
  title: "Does it have the right limit?",
  prints: ["Chance of ever, by formula: 0.449281", "All passed: True"],
  code: String.raw`def closed_ever(p, stop):
    """Chance of ever being 'stop' down. Lesson 4.2 derives it."""
    return 1.0 if p <= 0.5 else ((1 - p) / p)**stop

limit = closed_ever(0.51, 20)
print(f"Chance of ever, by formula: {limit:.6f}")
for n in (5000, 10_000, 20_000):
    print(f"Missing after {n:>6,} trades: {limit - closed[n]:.6f}")

# 1. The sequence never falls: each A_n is part of the next one
rising = bool(np.all(np.diff(closed) >= 0))

# 2. A simulation of 20,000 desks agrees at trade 1,000
rng = np.random.default_rng(seed=52)
desks = 20_000
profit, down = np.zeros(desks, int), np.zeros(desks, bool)
for _ in range(1000):
    profit += np.where(rng.random(desks) < 0.51, 1, -1)
    down |= profit <= -20
se = np.sqrt(closed[1000] * (1 - closed[1000]) / desks)
z = (down.mean() - closed[1000]) / se
print(f"Simulated by trade 1,000: {down.mean():.1%}, {z:+.1f} standard errors")

# 3. A case for the head: down 1 at once has a chance of 49%
first = closed_by(0.51, stop=1, trades=1)[1]
print("All passed:", rising and abs(z) < 3 and abs(first - 0.49) < 1e-12)`,
};

const sensitivity: Cell = {
  id: "5.2/sensitivity",
  title: "What moves the chance of ever being closed?",
  prints: ["chance to win", "room for losses", "trades counted"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

wins = np.linspace(0.50, 0.53, 13)
stops = np.arange(5, 121, 5)
fig, axes = plt.subplots(1, 3, figsize=(10, 3.3), sharey=True)
axes[0].plot(wins, [closed_ever(p, 20) for p in wins], color="C2")
axes[0].set_xlabel("chance to win a trade")
axes[1].plot(stops, [closed_ever(0.51, k) for k in stops], color="C2")
axes[1].axhline(0.01, color="C1", linestyle="--", linewidth=1)
axes[1].set_xlabel("room for losses")
axes[2].plot(closed[:5001], color="C2")
axes[2].axhline(limit, color="C2", linestyle="--", linewidth=1)
axes[2].set_xlabel("trades counted")
axes[0].set_ylabel("Chance of being closed")
plt.tight_layout()
plt.show()

rows = [["chance to win", "50% to 53%", closed_ever(0.50, 20),
         closed_ever(0.53, 20)],
        ["room for losses", "5 to 120", closed_ever(0.51, 5),
         closed_ever(0.51, 120)],
        ["trades counted", "250 to 5,000", closed[250], closed[5000]]]
print(pd.DataFrame(rows, columns=["input", "range", "from", "to"]).round(3)
      .to_string(index=False))
need = int(np.ceil(np.log(0.01) / np.log(0.49 / 0.51)))
print(f"Room needed for a chance of 1%: {need}")`,
};

const fit: Cell = {
  id: "5.2/fit",
  title: "Estimate the edge from a trade history",
  prints: ["SYNTHETIC", "range 9% to 100%", "50.4% of desks with runs"],
  code: String.raw`# SYNTHETIC trades, not a real desk. 51% win in the long run, but wins and
# losses come in runs: 55.9% after a win and 45.9% after a loss.
def history(rng, trades, desks=1):
    draws = rng.random((trades, desks))
    won = np.zeros((trades, desks), bool)
    won[0] = draws[0] < 0.51
    for n in range(1, trades):
        won[n] = draws[n] < np.where(won[n - 1], 0.559, 0.459)
    return won

rng = np.random.default_rng(seed=2)
won = history(rng, 2500)[:, 0]
p_hat = won.mean()
se = np.sqrt(p_hat * (1 - p_hat) / len(won))
low, high = p_hat - 1.96 * se, p_hat + 1.96 * se
print(f"SYNTHETIC history of {len(won):,} trades")
print(f"Chance to win: {p_hat:.1%}, 95% range {low:.1%} to {high:.1%}")
print(f"Chance of ever being 20 down: {closed_ever(p_hat, 20):.0%}, "
      f"range {closed_ever(high, 20):.0%} to {closed_ever(low, 20):.0%}")

# What the model leaves out: does the last trade matter?
after_win, after_loss = won[1:][won[:-1]], won[1:][~won[:-1]]
gap = after_win.mean() - after_loss.mean()
gap_se = np.sqrt(0.25 / len(after_win) + 0.25 / len(after_loss))
print(f"After a win {after_win.mean():.1%} win, after a loss "
      f"{after_loss.mean():.1%}: {gap / gap_se:.1f} standard errors apart")

# 4,000 desks with the true rule, against the model with the true edge
profit = np.where(history(rng, 5000, 4000), 1, -1).cumsum(axis=0)
seen = (np.minimum.accumulate(profit, axis=0) <= -20).mean(axis=1)
print(f"Closed by trade 5,000: {seen[-1]:.1%} of desks with runs, "
      f"{closed[5000]:.1%} in the model")

fig, ax = plt.subplots()
ax.plot(np.arange(1, 5001), seen, color="C1", label="Desks with runs")
ax.plot(closed[:5001], color="C2", label="Model: trades are independent")
ax.set_xlabel("Trades")
ax.set_ylabel("Share closed so far")
ax.legend()
plt.show()`,
};

const union: Cell = {
  id: "5.2/union",
  title: "Your turn: covered_length",
  code: String.raw`def covered_length(tiles):
    """tiles is a list of (left, right). They may overlap, and they come in
    any order. Give back the length of the line that they cover."""
    raise NotImplementedError


print(covered_length([(0, 2), (5, 6), (1, 3)]))`,
  check: String.raw`out = covered_length([(0, 2), (5, 6), (1, 3)])
expect(out is not None, "covered_length gives nothing back. Does it end with a return line?")
expect(not close(out, 5, 1e-9), "You added all the widths. The stretch from 1 to 2 is covered twice and counts once.")
expect(not close(out, 6, 1e-9), "You took the first left end and the last right end. The gap from 3 to 5 is not covered.")
expect(not close(out, 3, 1e-9), "The stretch from 2 to 3 is missing. The tile from 1 to 3 comes last in the list but starts before the one from 5 to 6. Do you sort the tiles, and count the part of a tile that is new?")
expect(close(out, 4, 1e-9), f"0 to 3 and 5 to 6 are covered, so 4. Yours is {float(out):.4g}.")
expect(close(covered_length([(0, 10), (2, 3), (4, 5)]), 10, 1e-9), "A small tile inside a large one adds nothing. After a tile inside another, do you still remember the far end of the large one?")
expect(close(covered_length([(5, 6), (0, 1)]), 2, 1e-9), "It fails when the tiles are not in order. Sort them first.")
expect(close(covered_length([(0, 1), (1, 2)]), 2, 1e-9), "Two tiles that touch at one point cover 2 together. A point has no length.")
expect(close(covered_length([(3, 3)]), 0, 1e-9), "A tile from 3 to 3 is a single point, and its length is 0.")
expect(close(covered_length([]), 0, 1e-9), "No tiles cover nothing: give back 0.")
tiles = [(p / q - 0.05 / 2**(i + 1), p / q + 0.05 / 2**(i + 1)) for i, (p, q) in enumerate([(1, 2), (1, 3), (2, 3), (1, 4), (3, 4)])]
expect(close(covered_length(tiles), 0.096875, 1e-9), "The first five tiles of the lesson do not overlap, so their widths add up to 0.096875.")
data = [(1, 3), (0, 2)]
covered_length(data)
expect(data == [(1, 3), (0, 2)], "Your function changes the list it is given. Use sorted(tiles), which makes a new list.")`,
  solution: String.raw`def covered_length(tiles):
    """tiles is a list of (left, right). They may overlap, and they come in
    any order. Give back the length of the line that they cover."""
    total = 0.0
    reached = float("-inf")                  # covered up to here so far
    for left, right in sorted(tiles):        # from left to right
        start = max(left, reached)           # skip what is covered already
        if right > start:
            total += right - start
            reached = right
    return total


print(covered_length([(0, 2), (5, 6), (1, 3)]))`,
};

export const cells = { ever, check, sensitivity, fit, union };
