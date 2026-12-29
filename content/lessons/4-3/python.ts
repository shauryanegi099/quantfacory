import type { Cell } from "@/lib/python/types";

const market: Cell = {
  id: "4.3/market",
  title: "Calm and stormy days",
  prints: ["Long run: 83.3% calm, 16.7% stormy", "today storm"],
  code: String.raw`import numpy as np

# Row: today. Column: tomorrow. State 0 is calm, state 1 is stormy.
P = np.array([[0.99, 0.01],
              [0.05, 0.95]])
vol = np.array([0.01, 0.03])        # typical move of one day
money = 1_000_000

long_run = np.linalg.matrix_power(P, 2000)[0]
print("Long run: {:.1%} calm, {:.1%} stormy".format(*long_run))

def swing(P, vol, today, days):
    """Typical move over the next days, in money."""
    chance = np.asarray(today, dtype=float)      # a row, such as [1, 0]
    variance = 0.0
    for _ in range(days):
        chance = chance @ P                      # one day further
        variance += chance @ vol**2
    return money * np.sqrt(variance)

print(f"\n{'days ahead':<12}{'today calm':>12}{'today storm':>13}"
      f"{'long run':>11}")
for days in (1, 10, 60, 250):
    row = [swing(P, vol, s, days) for s in ([1, 0], [0, 1], long_run)]
    print(f"{days:<12}{row[0]:>12,.0f}{row[1]:>13,.0f}{row[2]:>11,.0f}")`,
};

const check: Cell = {
  id: "4.3/check",
  title: "Does the table do what the theory says?",
  prints: ["Eigenvalues: [0.94 1.  ]", "All passed: True"],
  code: String.raw`print("Eigenvalues:", np.sort(np.linalg.eigvals(P).real).round(4))
print("Long run times table, minus long run:",
      np.abs(long_run @ P - long_run).max() < 1e-12)

def simulate(P, today, days, n, seed):
    """States on days 0 ... days, for n markets that all begin alike."""
    rng = np.random.default_rng(seed=seed)
    s = np.full((days + 1, n), today)
    for d in range(days):
        s[d + 1] = rng.random(n) < P[s[d], 1]
    return s, rng

def report(name, value, se, exact):
    print(f"{name:<40}{value:>9.4f}  exact {exact:>8.4f}"
          f"  {(value - exact) / se:+.1f} se")
    return abs(value - exact) < 3.5 * se

n = 40_000
s, rng = simulate(P, today=0, days=60, n=n, seed=43)
ok = []
# 1. The formula: distance from the long run shrinks by 0.94 a day
for d in (5, 20, 60):
    exact = 1 / 6 - 1 / 6 * 0.94**d
    ok.append(report(f"Stormy after {d} days, calm today", s[d].mean(),
                     np.sqrt(exact * (1 - exact) / n), exact))
# 2. The swing over ten days
moves = vol[s[1:11]] * rng.standard_normal((10, n))
total = money * moves.sum(axis=0) / 1000
ok.append(report("Swing over 10 days, thousands", total.std(),
                 (total**2).std() / (2 * total.std() * np.sqrt(n)),
                 swing(P, vol, [1, 0], 10) / 1000))
# 3. Average time from one stormy day to the next: 1 / (1/6)
start, _ = simulate(P, today=1, days=1500, n=20_000, seed=44)
back = 1 + (start[1:] == 1).argmax(axis=0)
ok.append(report("Days until the next stormy day", back.mean(),
                 back.std() / np.sqrt(len(back)), 6))
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "4.3/sensitivity",
  title: "What moves the ten-day swing?",
  prints: ["As planned", "Storms last 10 days", "Today is calm"],
  code: String.raw`import matplotlib.pyplot as plt

def table(begin=0.01, end=0.05):
    return np.array([[1 - begin, begin], [end, 1 - end]])

calm, stormy = [1, 0], [0, 1]
cases = {
    "As planned: today stormy": (table(), vol, stormy),
    "Today is calm": (table(), vol, calm),
    "Storms last 10 days, not 20": (table(end=0.10), vol, stormy),
    "Storms last 40 days, not 20": (table(end=0.025), vol, stormy),
    "Storms begin twice as often": (table(begin=0.02), vol, stormy),
    "Stormy days move 4%, not 3%": (table(), np.array([0.01, 0.04]), stormy),
}
for name, case in cases.items():
    print(f"{name:<32}{swing(*case, days=10):>9,.0f}")

days = np.arange(0, 101)
fig, ax = plt.subplots()
for today, name, color in ((stormy, "today stormy", "C1"),
                           (calm, "today calm", "C0")):
    chance = [(np.array(today) @ np.linalg.matrix_power(P, d))[1] for d in days]
    ax.plot(days, chance, color=color, label=name)
ax.axhline(1 / 6, color="C2", linestyle="--", label="long run")
ax.set_xlabel("Days ahead")
ax.set_ylabel("Chance of a stormy day")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "4.3/fit",
  title: "Eight years of days, and how much they tell",
  prints: ["SYNTHETIC record of 2000 days", "Stormy days", "wrong error", "right error"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC records: 2,000 days each, all made with the table P
s, _ = simulate(P, today=0, days=2000, n=5000, seed=11)
one = s[:, 9]                                    # the record we can see
count = np.zeros((2, 2))
np.add.at(count, (one[:-1], one[1:]), 1)         # count every kind of step
begin, end = count[0, 1] / count[0].sum(), count[1, 0] / count[1].sum()
print(f"SYNTHETIC record of 2000 days with {count[0, 1]:.0f} storms")
print(f"Chance that a storm begins {begin:.2%}, ends {end:.1%}")

share = one[1:].mean()
link = 1 - begin - end
naive = np.sqrt(share * (1 - share) / 2000)
right = naive * np.sqrt((1 + link) / (1 - link))
print(f"Stormy days {share:.1%}")
print(f"  wrong error, as if the days were independent: ±{1.96 * naive:.1%}")
print(f"  right error, with the link between days:      ±{1.96 * right:.1%}")

shares = s[1:].mean(axis=0)
print(f"Middle 95% of 5,000 such records:"
      f" {np.quantile(shares, 0.025):.1%} to {np.quantile(shares, 0.975):.1%}")
fig, ax = plt.subplots()
ax.hist(100 * shares, bins=50, color="C1", alpha=0.6,
        label="5,000 SYNTHETIC records")
ax.axvline(100 / 6, color="C2", label="long-run share")
w = 196 * np.sqrt(5 / 36 / 2000)
ax.axvspan(100 / 6 - w, 100 / 6 + w, color="C0", alpha=0.25,
           label="range if days were independent")
ax.set_xlabel("Stormy days in 2,000 days, %")
ax.set_ylabel("Number of records")
ax.legend()
plt.show()`,
};

const settle: Cell = {
  id: "4.3/settle",
  title: "Your turn: stationary",
  prints: ["Flock:"],
  code: String.raw`import numpy as np

def stationary(P):
    """P is the table of an irreducible chain with finitely many states.
    Row i holds the chances to go from state i to each state.
    Give back the row pi with pi @ P = pi and sum 1."""
    raise NotImplementedError


flock = np.array([[0.6, 0.3, 0.1], [0.2, 0.6, 0.2], [0.4, 0.2, 0.4]])
print("Flock:", np.round(stationary(flock), 3))`,
  solution: String.raw`import numpy as np

def stationary(P):
    """P is the table of an irreducible chain with finitely many states.
    Row i holds the chances to go from state i to each state.
    Give back the row pi with pi @ P = pi and sum 1."""
    P = np.asarray(P, dtype=float)
    n = len(P)
    A = P.T - np.eye(n)       # pi P = pi, written for a column
    A[-1] = 1.0               # one equation is spare: replace it by sum = 1
    b = np.zeros(n)
    b[-1] = 1.0
    return np.linalg.solve(A, b)


flock = np.array([[0.6, 0.3, 0.1], [0.2, 0.6, 0.2], [0.4, 0.2, 0.4]])
print("Flock:", np.round(stationary(flock), 3))`,
  check: String.raw`import numpy as np
_p = np.array([[0.6, 0.3, 0.1], [0.2, 0.6, 0.2], [0.4, 0.2, 0.4]])
_out = np.asarray(stationary(_p), dtype=float)
assert _out.shape == (3,), "Give back one number for each state."
assert np.isfinite(_out).all(), "There is a nan or an infinity in your answer."
assert not np.allclose(np.abs(_out).sum(), 0), "All zeros solve pi P = pi, but a distribution must add up to 1."
assert not np.allclose(_out, _out[0]), "All entries are equal. That solves P @ x = x, and every table has this solution. You need pi @ P = pi, so use P.T."
assert np.isclose(_out.sum(), 1), "The entries must add up to 1."
assert (_out >= -1e-9).all(), "No entry may be negative. If you use an eigenvector, divide it by its sum."
assert np.allclose(_out, [0.4, 0.4, 0.2]), "For the flock the answer is 0.4, 0.4 and 0.2."
_q = np.array([[0.0, 1.0], [1.0, 0.0]])
_out = np.asarray(stationary(_q), dtype=float)
assert np.allclose(_out, [0.5, 0.5]), "This chain jumps between two states forever. Its stationary distribution is 0.5 and 0.5, but no power of P shows it. Solve the equations instead of multiplying."
_r = np.array([[0.999999, 0.000001], [0.000003, 0.999997]])
assert np.allclose(stationary(_r), [0.75, 0.25], atol=1e-6), "A very slow chain. If you multiply P with itself, the number of steps is not enough. Solve the equations."
_g = np.random.default_rng(seed=5).random((6, 6))
_g /= _g.sum(axis=1, keepdims=True)
_out = np.asarray(stationary(_g), dtype=float)
assert np.allclose(_out @ _g, _out) and np.isclose(_out.sum(), 1), "It fails for a table with six states."
print("Correct. This works for periodic and for very slow chains, too.")`,
};

export const cells = { market, check, sensitivity, fit, settle };
