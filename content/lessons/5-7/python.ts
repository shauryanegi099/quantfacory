import type { Cell } from "@/lib/python/types";

const cover: Cell = {
  id: "5.7/cover",
  title: "Protection, decided at different moments",
  prints: ["Loan fails within 5 years: 13.9%", "At the instant of the failure", "+8.3"],
  code: String.raw`import numpy as np

rate, pays, price, years = 0.03, 60.0, 1.8, 5.0   # per loan of 100

def gain(T, start, end):
    """Buyer's gain. Cover holds on (start, end], T is when the loan fails.
    The price is paid while the cover holds and the loan has not failed."""
    held = np.clip(np.minimum(T, end) - start, 0, None)
    paid = (T > start) & (T <= end)
    return pays * paid - price * held

rng = np.random.default_rng(seed=57)
T = rng.exponential(1 / rate, size=200_000)
print(f"Loan fails within {years:.0f} years: {np.mean(T <= years):.1%}")

rules = {
    "From the first day": gain(T, 0, years),
    "From year 1 on": gain(T, 1, years),
    "Only in year 3": gain(T, 2, 3),
    # Holds at T and at no other time: paid, and never charged
    "At the instant of the failure": pays * (T <= years),
}
for name, g in rules.items():
    print(f"{name:<31}average gain {g.mean():+.2f}"
          f" ± {1.96 * g.std() / np.sqrt(len(g)):.2f}")`,
};

const check: Cell = {
  id: "5.7/check",
  title: "Is it a martingale?",
  prints: ["All passed: True"],
  code: String.raw`def report(name, sample, exact):
    se = sample.std(ddof=1) / np.sqrt(len(sample))
    error = sample.mean() - exact
    print(f"{name:<38}{sample.mean():>9.3f}  exact {exact:>8.3f}"
          f"  error {error / se:+.1f} standard errors")
    return abs(error) < 3.5 * se

ok = []
M = {t: gain(T, 0, t) for t in (0, 1, 2, 5)}     # gain so far, at time t
# 1. The plain average is 0 at every time
for t in (1, 2, 5):
    ok.append(report(f"Average gain by year {t}", M[t], 0.0))

# 2. The definition asks for more: given what is known at time 2, the
#    average of the rest is 0. Known then: has it failed, and when?
alive = T > 2
ok.append(report("Years 2 to 5, if still alive at 2", (M[5] - M[2])[alive], 0.0))
print("Years 2 to 5, if failed before 2: always",
      np.abs((M[5] - M[2])[~alive]).max())

# 3. Average squared gain: the squared payment times the chance of it
ok.append(report("Average squared gain by year 5", M[5]**2,
                 pays**2 * (1 - np.exp(-rate * 5))))
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "5.7/sensitivity",
  title: "Buyers who see it coming",
  prints: ["one month", "42.5", "21.6", "Simulated, wait one month, warning three months: 42.6"],
  code: String.raw`import matplotlib.pyplot as plt

def loss_to_informed(wait, warning):
    """Seller's average loss to a buyer who sees the failure coming.
    The buyer learns of it a random time ahead (exponential, with mean
    'warning'), buys at once, and is covered only after 'wait' years."""
    return pays * np.exp(-wait / warning) - price * warning

waits = {"none": 0, "one week": 1 / 52, "one month": 1 / 12,
         "three months": 0.25, "one year": 1.0}
warnings = {"one week": 1 / 52, "one month": 1 / 12, "three months": 0.25}
print("Average loss to one informed buyer, by waiting period and warning")
print(f"{'waiting period':<16}" + "".join(f"{w:>14}" for w in warnings))
for name, wait in waits.items():
    row = [loss_to_informed(wait, w) for w in warnings.values()]
    print(f"{name:<16}" + "".join(f"{x:>14.1f}" for x in row))

# The same by simulation, for a wait of one month and a warning of three
ahead = np.random.default_rng(seed=571).exponential(0.25, size=200_000)
simulated = (pays * (ahead > 1 / 12) - price * ahead).mean()
print(f"Simulated, wait one month, warning three months: {simulated:.1f}")

wait = np.linspace(0, 1, 200)
fig, ax = plt.subplots()
for (name, w), color in zip(warnings.items(), ("C2", "C0", "C1")):
    ax.plot(wait * 12, loss_to_informed(wait, w), color=color,
            label=f"warning of {name}")
ax.set_xlabel("Waiting period in months")
ax.set_ylabel("Average loss to one informed buyer")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "5.7/fit",
  title: "Do the buyers know more than the seller?",
  prints: ["SYNTHETIC book: 3000 contracts", "0.128 ± 0.018", "0.031 ± 0.003"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC book: 3,000 contracts of 5 years. 5% of the buyers saw trouble
# coming, with a warning of three months on average.
maker = np.random.default_rng(seed=5)
n = 3000
informed = maker.random(n) < 0.05
T = np.where(informed, maker.exponential(0.25, n), maker.exponential(1 / rate, n))
print(f"SYNTHETIC book: {n} contracts, {np.sum(T <= 5)} failures in 5 years")

def estimate(a, b):
    """Failures per year of open contract, between times a and b."""
    failed = np.sum((T > a) & (T <= b))
    exposed = np.clip(np.minimum(T, b) - a, 0, None).sum()
    return failed / exposed, np.sqrt(failed) / exposed

for name, a, b in (("First half year", 0, 0.5), ("After that", 0.5, 5)):
    r, se = estimate(a, b)
    print(f"{name:<16} {r:.3f} ± {1.96 * se:.3f} failures a year,"
          f" fair price {pays * r:.2f} a year")

# Failures so far, minus what a rate of 0.03 lets you expect
t = np.linspace(0, 5, 101)
count = np.array([np.sum(T <= s) for s in t])
expected = np.array([rate * np.minimum(T, s).sum() for s in t])
band = 1.96 * np.sqrt(expected)
fig, ax = plt.subplots()
ax.fill_between(t, -band, band, color="C2", alpha=0.2, label="fair game, 95%")
ax.plot(t, count - expected, color="C1", label="SYNTHETIC book")
ax.axhline(0, color="C2", linestyle="--")
ax.set_xlabel("Years since the contract was bought")
ax.set_ylabel("Failures beyond expectation")
ax.legend()
plt.show()`,
};

const later: Cell = {
  id: "5.7/later",
  title: "Your turn: covered_gain",
  prints: ["Buyer's average gain"],
  code: String.raw`import numpy as np

def covered_gain(T, start, end, price, pays):
    """T holds the times at which each loan fails. Cover holds on the
    stretch (start, end]: open at start, closed at end. The price per year
    is paid while the cover holds and the loan has not failed.
    Give back the buyer's gain for each loan."""
    raise NotImplementedError


T = np.random.default_rng(seed=8).exponential(1 / 0.05, size=100_000)
g = covered_gain(T, start=1.0, end=4.0, price=2.0, pays=40.0)
print(f"Buyer's average gain: {g.mean():+.3f}")`,
  solution: String.raw`import numpy as np

def covered_gain(T, start, end, price, pays):
    """T holds the times at which each loan fails. Cover holds on the
    stretch (start, end]: open at start, closed at end. The price per year
    is paid while the cover holds and the loan has not failed.
    Give back the buyer's gain for each loan."""
    T = np.asarray(T, dtype=float)
    held = np.clip(np.minimum(T, end) - start, 0, None)
    paid = (T > start) & (T <= end)
    return pays * paid - price * held


T = np.random.default_rng(seed=8).exponential(1 / 0.05, size=100_000)
g = covered_gain(T, start=1.0, end=4.0, price=2.0, pays=40.0)
print(f"Buyer's average gain: {g.mean():+.3f}")`,
  check: String.raw`import numpy as np
_T = np.array([0.5, 1.0, 2.0, 4.0, 9.0])
_g = np.asarray(covered_gain(_T, 1.0, 4.0, 2.0, 40.0), dtype=float)
assert _g.shape == (5,), "Give back one gain for each loan."
assert not np.isclose(_g[0], 1), "The first loan fails before the cover starts. The time held is then 0 and not negative. np.clip(..., 0, None) helps."
assert np.isclose(_g[0], 0), "The first loan fails before the cover starts. Nothing is paid and nothing is charged."
assert not np.isclose(_g[1], 40), "The second loan fails exactly when the cover starts. The stretch is open at the start, so this failure is not covered. Paying it would let people buy at the instant of the failure."
assert np.isclose(_g[1], 0), "The second loan fails at the start of the cover. Its gain is 0."
assert not np.isclose(_g[2], 34), "The third loan fails after one year of cover, and you charged for all three years. After the failure nothing is charged."
assert np.isclose(_g[2], 38), "The third loan fails after one year of cover: 40 is paid, and one year is charged."
assert not np.isclose(_g[3], -6), "The fourth loan fails exactly at the end. The stretch is closed there, so this failure is covered."
assert np.isclose(_g[3], 34), "The fourth loan fails at the end of the cover: 40 is paid, and three years are charged."
assert np.isclose(_g[4], -6), "The last loan does not fail in time. Three years are charged."
_t = np.random.default_rng(seed=80).exponential(1 / 0.05, size=200_000)
assert abs(np.mean(covered_gain(_t, 0.0, 3.0, 2.0, 40.0))) < 0.15, "At a price of rate times payment the average should be 0."
print("Correct. The cover starts just after the decision, and the game is fair.")`,
};

export const cells = { cover, check, sensitivity, fit, later };
