import type { Cell } from "@/lib/python/types";

const rounds: Cell = {
  id: "23.8/rounds",
  title: "Round after round",
  prints: ["round", "Nobody can gain any more"],
  code: String.raw`import numpy as np

even = 0.10                       # cost per share of selling evenly for a day
fall = 1.00                       # the price falls by this much if all funds sell
n = 400                           # time steps in the day
dt = 1 / n

def cost(v, mu, fall=fall, even=even):
    """Cost per share of the plan v (speeds), if the crowd sells at speed mu."""
    held = 1 - (np.cumsum(v) - v / 2) * dt           # in the middle of each step
    return even * np.mean(v**2) + fall * np.mean(mu * held)

def best_answer(mu, fall=fall, even=even):
    """The cheapest plan against a crowd that sells at the speed mu."""
    to_come = (mu.sum() - np.cumsum(mu) + mu / 2) * dt    # the crowd still sells
    v = fall / (2 * even) * to_come
    return v + 1 - v.mean()                          # sell exactly one unit

def equilibrium(fall=fall, even=even, steps=200):
    """Half of the crowd switches to the best answer, again and again."""
    mu = np.ones(n)
    for _ in range(steps):
        mu = 0.5 * mu + 0.5 * best_answer(mu, fall, even)
    return mu

mu = np.ones(n)
print("        sold in the    cost of the    cost of the")
print("round   first hour     crowd          best answer")
for k in range(13):
    v = best_answer(mu)
    if k in (0, 1, 2, 4, 8, 12):
        first = mu[:round(n / 6.5)].sum() * dt
        print(f"{k:4d} {first:12.0%} {cost(mu, mu):14.3f} {cost(v, mu):14.3f}")
    mu = 0.5 * mu + 0.5 * v

mu = equilibrium()
print(f"\nNobody can gain any more: {cost(mu, mu):.3f} against "
      f"{cost(best_answer(mu), mu):.3f}")
print(f"If all had agreed to sell evenly: {cost(np.ones(n), np.ones(n)):.3f}")`,
};

const players: Cell = {
  id: "23.8/players",
  title: "From one fund to many",
  prints: ["Funds", "very many"],
  code: String.raw`def with_players(N, steps=400):
    """All N funds sell the same amount. Each also moves the price by itself."""
    v = np.ones(n)
    for _ in range(steps):
        others = (N - 1) / N * v
        # the fall that a fund causes itself costs it the same with every plan
        v = 0.5 * v + 0.5 * best_answer(others)
    return v

print("Funds       cost per share     sold in the first hour")
for N in (1, 2, 5, 10, 50):
    v = with_players(N)
    print(f"{N:4d} {cost(v, v):17.3f} {v[:round(n / 6.5)].sum() * dt:18.0%}")
print(f"very many {cost(mu, mu):12.3f} {mu[:round(n / 6.5)].sum() * dt:18.0%}")

# Funds of different sizes: each one sells its excess over the average evenly
size = np.array([0.5, 1.0, 2.0])
print("\nSize of the fund    sold by noon, share of its own order")
for s in size:
    v = mu + (s - 1)
    print(f"{s:10.1f} {v[:n // 2].sum() * dt / s:22.0%}")`,
};

const check: Cell = {
  id: "23.8/check",
  title: "Three tests",
  prints: ["Formula", "Other plans", "All passed: True"],
  code: String.raw`# Test 1: the formula. The speed falls like exp(-k t), with k = fall / (2 even).
k = fall / (2 * even)
t = (np.arange(n) + 0.5) * dt
formula = k * np.exp(-k * t) / (1 - np.exp(-k))
gap = np.abs(mu - formula).max()
print(f"Formula: largest difference in the speed {gap:.4f}, "
      f"at speeds up to {mu[0]:.2f}")

# Test 2: against this crowd no other plan is cheaper
g = np.random.default_rng(seed=238)
others = []
for _ in range(2000):
    waves = g.normal(0, 1, 6) @ np.cos(np.pi * np.outer(np.arange(1, 7), t))
    others.append(cost(mu + g.uniform(0, 1) * waves, mu))
print(f"Other plans: the best of 2,000 costs {min(others):.4f}, "
      f"the plan of the crowd {cost(mu, mu):.4f}")

# Test 3: cost of the race from the formula
race = even * k / 2 / np.tanh(k / 2) + fall / 2
print(f"Cost: {cost(mu, mu):.4f}, from the formula {race:.4f}")
print("All passed:", bool(gap < 0.01 and min(others) >= cost(mu, mu)
                          and abs(race - cost(mu, mu)) < 1e-3))`,
};

const sensitivity: Cell = {
  id: "23.8/sensitivity",
  title: "When does the race start?",
  prints: ["Fall", "Cheaper trading"],
  code: String.raw`import matplotlib.pyplot as plt

falls = np.array([0, 0.1, 0.2, 0.5, 1.0, 1.5, 2.0])
print("Fall of the price   sold in the    cost      cost if all   extra")
print("if all sell         first hour     of race   sell evenly")
race, calm = [], []
for f in falls:
    m = equilibrium(f, steps=2000)
    race.append(cost(m, m, f))
    calm.append(even + f / 2)
    print(f"{f:12.2f} {m[:round(n / 6.5)].sum() * dt:15.0%} {race[-1]:12.3f} "
          f"{calm[-1]:11.3f} {race[-1] - calm[-1]:9.3f}")

print("\nCheaper trading, same fall of 1.00")
for e in (0.10, 0.05, 0.02):
    k = 1.0 / (2 * e)
    alone = e * k / 2 / np.tanh(k / 2) + 0.5
    print(f"selling evenly costs {e:.2f}: race {alone:.3f}, even {e + 0.5:.3f}")

fig, ax = plt.subplots()
ax.plot(falls, race, "o-", color="C1", label="Each does the best for itself")
ax.plot(falls, calm, "o--", color="C2", label="All sell evenly")
ax.set_xlabel("Fall of the price if all sell")
ax.set_ylabel("Cost per share")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "23.8/fit",
  title: "Read the race from the volume",
  prints: ["SYNTHETIC", "Sell evenly"],
  code: String.raw`# SYNTHETIC: 40 days on which many funds had to sell. We see the volume of 13 half
# hours, with noise of 25%. The true fall is 0.60, so the true k is 3.
g = np.random.default_rng(seed=2380)
t = (np.arange(n) + 0.5) * dt
def speeds(k):
    return k * np.exp(-k * t) / (1 - np.exp(-k))

slot = np.minimum((t * 13).astype(int), 12)
def volumes(k, days):
    v = np.array([speeds(k)[slot == j].mean() for j in range(13)])
    return v * np.exp(0.25 * g.standard_normal((days, 13)))

seen = volumes(3.0, 40)
hours = (np.arange(13) + 0.5) / 13
slopes = -np.polyfit(hours, np.log(seen).T, 1)[0]
guess = slopes.mean()
print(f"SYNTHETIC: k = {guess:.2f} ± {slopes.std() / 40**0.5:.2f}, "
      f"so the price falls by {2 * even * guess:.2f} if all sell")

# 1,000 new days: the crowd races, the price also moves by chance
mine = speeds(guess)
plans = {"Sell evenly": np.ones(n), "Like the crowd": mine,
         "Half in the first hour": np.where(t < 1 / 6.5, 3.25, 3.25 / 5.5)}
real = 0.60
noise = g.standard_normal((1000, n)) * dt**0.5
print("\nPlan                      cost per share     against the crowd's plan")
paid = {}
for name, v in plans.items():
    held = 1 - (np.cumsum(v) - v / 2) * dt
    paid[name] = cost(v, speeds(3.0), real) - noise @ held
for name, c in paid.items():
    d = c - paid["Like the crowd"]
    print(f"{name:24s} {c.mean():6.3f} ± {c.std() / 1000**0.5:.3f} "
          f"{d.mean():14.3f} ± {d.std() / 1000**0.5:.3f}")`,
};

const exercise: Cell = {
  id: "23.8/exercise",
  title: "Your turn: the cost of the race",
  code: String.raw`import numpy as np

def race_cost(even, fall):
    """Two costs per share: (if each fund does the best for
    itself, if all sell evenly). With k = fall / (2 even):
    race = even * k / 2 / tanh(k / 2) + fall / 2.
    If fall is 0, both costs are the same."""
    raise NotImplementedError


print(np.round(race_cost(0.10, 1.00), 4))`,
  check: String.raw`import numpy as np
a = race_cost(0.10, 1.00)
expect(a is not None, "race_cost gives nothing back. Does it end with a return line?")
expect(np.size(a) == 2, "Give back two numbers: the race first, then selling evenly.")
expect(close(a[1], 0.6, 1e-9), f"If all sell evenly, each pays 0.10 for the hurry and half of the fall: 0.60. You have {a[1]:.4f}.")
expect(close(a[0], 0.75339, 1e-4), f"The race should cost 0.7534. You have {a[0]:.4f}. Is k = fall / (2 even) = 5?")
b = race_cost(0.10, 0.0)
expect(np.all(np.isfinite(b)), "For fall = 0 your formula divides 0 by 0. Without a fall there is no reason to race.")
expect(close(b[0], 0.10, 1e-9) and close(b[1], 0.10, 1e-9), "Without a fall both costs are 0.10.")
c = race_cost(0.02, 2.0)
expect(close(c[0], 1.5, 1e-6) and close(c[1], 1.02, 1e-9), "With other numbers the result is not right. For cheap trading the race costs three quarters of the fall.")`,
  solution: String.raw`import numpy as np

def race_cost(even, fall):
    """Two costs per share: (if each fund does the best for
    itself, if all sell evenly). With k = fall / (2 even):
    race = even * k / 2 / tanh(k / 2) + fall / 2.
    If fall is 0, both costs are the same."""
    together = even + fall / 2
    if fall == 0:
        return together, together
    k = fall / (2 * even)
    return even * k / 2 / np.tanh(k / 2) + fall / 2, together


print(np.round(race_cost(0.10, 1.00), 4))`,
};

export const cells = { rounds, players, check, sensitivity, fit, exercise };
