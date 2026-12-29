import type { Cell } from "@/lib/python/types";

const evenings: Cell = {
  id: "4.7/evenings",
  title: "Many evenings of doubling",
  prints: ["Evenings with a gain: 99.90%", "Worst evening: -1,023"],
  code: String.raw`import numpy as np

def double_up(p, m, n, rng):
    """n evenings: bet 1, double after each loss, stop at the first win
    or after m rounds. Returns the gains, and the sums of all stakes."""
    win = rng.random((n, m)) < p
    step = np.where(win, 1, -1)
    # Wins before this round: the stake may use only what is known
    earlier_wins = np.cumsum(win, axis=1) - win
    playing = earlier_wins == 0
    stake = playing * 2.0**np.arange(m)
    return (stake * step).sum(axis=1), stake.sum(axis=1)

rng = np.random.default_rng(seed=47)
gain, staked = double_up(p=0.5, m=10, n=400_000, rng=rng)
print(f"Evenings with a gain: {np.mean(gain > 0):.2%}")
print(f"Gain on a good evening: {gain.max():.0f}")
print(f"Worst evening: {gain.min():,.0f}")
print(f"Average evening: {gain.mean():+.3f}")`,
};

const check: Cell = {
  id: "4.7/check",
  title: "Compare with optional stopping",
  prints: ["exact 0.0000", "exact 0.1192", "exact 21.0000", "All passed: True"],
  code: String.raw`def walks_that_stop(p, start, goal, n, rng):
    """n walks from start until 0 or goal. Returns where and when."""
    place, end = np.full(n, start), np.zeros(n)
    for t in range(1, 20_000):
        inside = (place > 0) & (place < goal)
        if not inside.any():
            break
        up = rng.random(inside.sum()) < p
        place[inside] += np.where(up, 1, -1)
        end[inside] = t
    return place, end

def report(name, sample, exact):
    se = sample.std(ddof=1) / np.sqrt(len(sample))
    error = sample.mean() - exact
    print(f"{name:<34}{sample.mean():>9.4f}  exact {exact:.4f}"
          f"  error {error:+.4f}, {error / se:+.1f} standard errors")
    return abs(error) < 3.5 * se

rng = np.random.default_rng(seed=470)
ok = [report("Doubling, average evening", gain, 0.0),
      report("Doubling, average total stake", staked, 10.0)]

place, end = walks_that_stop(0.5, 3, 10, 100_000, rng)
ok += [report("Fair walk, 3 to 10 before 0", place == 10, 3 / 10),
       report("Fair walk, average rounds", end, 3 * (10 - 3))]

r = 0.51 / 0.49
place, _ = walks_that_stop(0.49, 50, 100, 10_000, rng)
exact = (1 - r**50) / (1 - r**100)
ok += [report("49% walk, 50 to 100 before 0", place == 100, exact)]
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "4.7/sensitivity",
  title: "What more credit does",
  prints: ["-0.219", "-0.020", "55.1%"],
  code: String.raw`import matplotlib.pyplot as plt

print("Average evening, by chance to win and by the limit m")
print("chance" + "".join(f"{f'm = {m}':>10}" for m in (5, 7, 10, 13)))
for p in (0.48, 0.49, 0.50, 0.51, 0.52):
    row = [1 - (2 * (1 - p))**m for m in (5, 7, 10, 13)]
    print(f"{p:>6.0%}" + "".join(f"{x:>+10.3f}" for x in row))

p = 0.49
m = np.arange(4, 16)
average = 1 - (2 * (1 - p))**m
staked_on_average = sum((2 * (1 - p))**k * (k < m) for k in range(16))
perfect = (1 - (1 - p)**m)**500
print("Chance to win 49%, average per unit staked:",
      ", ".join(f"{x:.3f}" for x in (average / staked_on_average)[::4]))
print(f"Chance of 500 good evenings with m = 10: {perfect[m == 10][0]:.1%}")

fig, (left, right) = plt.subplots(1, 2, figsize=(7.6, 3.4))
left.plot(m, perfect, "o-", color="C1")
left.set_title("500 evenings without a loss")
left.set_ylabel("Chance")
left.set_ylim(0, 1)
right.plot(m, average, "o-", color="C0")
right.axhline(0, color="C4", linewidth=1)
right.set_title("Average evening")
right.set_ylabel("Gain")
for ax in (left, right):
    ax.set_xlabel("Losses in a row that you can pay")
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "4.7/fit",
  title: "Judge a perfect record",
  prints: ["SYNTHETIC record: 500 evenings, 500 with a gain", "0.60%", "between -1.33 and +0.30"],
  code: String.raw`from scipy import stats

# SYNTHETIC record: a player with a 49% chance, who stops after 10 losses.
# We look for one whose 500 evenings happened to go well.
true_p, m, n = 0.49, 10, 500
for seed in range(47, 200):
    maker = np.random.default_rng(seed=seed)
    rounds = maker.geometric(true_p, size=n)     # round of the first win
    if rounds.max() <= m:
        break
print(f"SYNTHETIC record: {n} evenings, {np.sum(rounds <= m)} with a gain")

# 1. From the evenings: no collapse in 500
upper = 1 - 0.05**(1 / n)
print(f"Chance of a collapse, 95% upper limit: {upper:.2%}")
print(f"The game is fair if it is              {0.5**m:.3%}")

# 2. From the single rounds: count wins and losses inside the evenings
total = rounds.sum()
p_hat = n / total
low, high = stats.beta.ppf([0.025, 0.975], n, [total - n + 1, total - n])
def average_evening(p):
    return 1 - (2 * (1 - p))**m
print(f"Rounds played: {total}, won {p_hat:.1%}"
      f"  (95% range {low:.1%} to {high:.1%})")
print(f"Average evening: between {average_evening(low):+.2f} "
      f"and {average_evening(high):+.2f}")
print(f"  truth in this made-up world: {average_evening(true_p):+.2f}")`,
};

const exit: Cell = {
  id: "4.7/exit",
  title: "Your turn: first_exit",
  prints: ["Average when play stops"],
  code: String.raw`import numpy as np

def first_exit(paths, low, high):
    """paths has one path per row. For each row, give back the value at the
    first moment it is at or below low, or at or above high. If that never
    happens, give back the last value."""
    raise NotImplementedError


rng = np.random.default_rng(seed=7)
steps = np.where(rng.random((20_000, 400)) < 0.5, 1, -1)
walks = np.concatenate([np.zeros((20_000, 1)), steps.cumsum(axis=1)], axis=1)
stopped = first_exit(walks, -19, 1)
print(f"Evenings that end at +1: {np.mean(stopped == 1):.1%}")
print(f"Average when play stops: {stopped.mean():+.3f}")`,
  solution: String.raw`import numpy as np

def first_exit(paths, low, high):
    """paths has one path per row. For each row, give back the value at the
    first moment it is at or below low, or at or above high. If that never
    happens, give back the last value."""
    paths = np.asarray(paths)
    outside = (paths <= low) | (paths >= high)
    first = np.where(outside.any(axis=1), outside.argmax(axis=1),
                     paths.shape[1] - 1)
    return paths[np.arange(len(paths)), first]


rng = np.random.default_rng(seed=7)
steps = np.where(rng.random((20_000, 400)) < 0.5, 1, -1)
walks = np.concatenate([np.zeros((20_000, 1)), steps.cumsum(axis=1)], axis=1)
stopped = first_exit(walks, -19, 1)
print(f"Evenings that end at +1: {np.mean(stopped == 1):.1%}")
print(f"Average when play stops: {stopped.mean():+.3f}")`,
  check: String.raw`import numpy as np
_paths = np.array([[0, 1, 2, 3, 0], [0, -1, -2, -3, 4], [0, 1, 0, 1, 0.5],
                   [5, 0, 0, 0, 0], [0, -1, 2, 1, -9]], dtype=float)
_got = np.asarray(first_exit(_paths, -2, 2), dtype=float)
assert _got.shape == (5,), "Give back one number for each row."
assert not np.allclose(_got[2], 0), "The third path never leaves. argmax gives 0 for a row without any True, so your function returns the first value. It should be the last one."
assert not np.allclose(_got, _paths.max(axis=1)), "That is the highest value, and nobody knows it while playing. Stop at the first moment outside."
assert not np.allclose(_got, [0, 4, 0.5, 0, -9]), "That is the last value of every path. Stop at the first moment outside."
assert np.isclose(_got[0], 2), "The first path is at 2 after two steps. At or above high counts as outside, so it stops there, with 2."
assert np.isclose(_got[1], -2), "The second path reaches -2 before 4. Check both levels and take whichever comes first."
assert np.isclose(_got[3], 5), "The fourth path starts outside. It stops at once."
assert np.allclose(_got, [2, -2, 0.5, 5, 2]), "One of the paths stops at the wrong moment."
_g = np.asarray(first_exit(np.array([[0.0, 3.5, 2.0]]), -2, 2), dtype=float)
assert np.isclose(_g[0], 3.5), "A path can jump over the level. Give back the value it really has then, and not the level."
print("Correct. You stopped without looking ahead.")`,
};

export const cells = { evenings, check, sensitivity, fit, exit };
