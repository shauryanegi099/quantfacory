import type { Cell } from "@/lib/python/types";

const curve: Cell = {
  id: "5.5/curve",
  title: "The value in half a year, by projection",
  prints: ["price of 110", "14.11", "explains 43%"],
  code: String.raw`import numpy as np

r, sigma, K = 0.05, 0.20, 100.0
half = 0.5                                    # half a year
rng = np.random.default_rng(seed=55)
n = 100_000

def step(S, z):
    """Move the price half a year ahead, under Q."""
    return S * np.exp((r - sigma**2 / 2) * half + sigma * np.sqrt(half) * z)

S_half = step(100.0, rng.standard_normal(n))
S_end = step(S_half, rng.standard_normal(n))  # one single future for each
payoff = np.exp(-r * half) * np.maximum(S_end - K, 0)

def basis(S, degree=5):
    """The allowed answers: 1, x, x^2, ... with x a rescaled price."""
    x = (np.atleast_1d(S) - 100) / 20
    return x[:, None]**np.arange(degree + 1)

B = basis(S_half)
beta, *_ = np.linalg.lstsq(B, payoff, rcond=None)     # the projection
guess = B @ beta

for S in (80, 90, 100, 110, 120):
    print(f"At a price of {S:>3} the option is worth {(basis(S) @ beta)[0]:6.2f}")
share = guess.var() / payoff.var()
print(f"The price in half a year explains {share:.0%} of the variance")`,
};

const check: Cell = {
  id: "5.5/check",
  title: "Is it the foot of the perpendicular?",
  prints: ["exact  14.08", "Directly: 10.45", "All passed: True"],
  code: String.raw`def price_by_averaging(payoff, S, T, sigma, r=0.05):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    z = np.linspace(-8, 8, 4001)
    density = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    S_T = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(S_T) * density, z)

call = lambda s: np.maximum(s - K, 0)

# 1. Against the exact value, price by price
close_enough = True
for S in (80, 90, 100, 110, 120):
    exact = price_by_averaging(call, S, half, sigma)
    ours = (basis(S) @ beta)[0]
    close_enough = close_enough and abs(ours - exact) < 0.3
    print(f"Price {S:>3}: projection {ours:6.2f}, exact {exact:6.2f}")

# 2. The error stands at a right angle to every allowed answer
error = payoff - guess
angles = B.T @ error / n
print("Average of error times each basis function:",
      np.abs(angles).max() < 1e-9)

# 3. Pythagoras
legs = np.mean(error**2) + np.mean((guess - payoff.mean())**2)
print(f"Legs {legs:.3f}, whole {payoff.var():.3f}")

# 4. Tower property: the average of the guesses is today's value
today = np.exp(-r * half) * guess.mean()
whole = price_by_averaging(call, 100.0, 1.0, sigma)
print(f"Today, through half a year: {today:.2f}. Directly: {whole:.2f}")
print("All passed:", close_enough and np.abs(angles).max() < 1e-9
      and abs(legs - payoff.var()) < 1e-6 and abs(today - whole) < 0.15)`,
};

const sensitivity: Cell = {
  id: "5.5/sensitivity",
  title: "How many futures, and how rich a set of answers?",
  prints: ["futures", "degree 9", "30000"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

test = np.linspace(75, 135, 61)               # prices at which we compare
truth = np.array([price_by_averaging(call, S, half, sigma) for S in test])

def typical_error(n, degree, tries=20):
    """Typical distance between the projected curve and the exact one."""
    errors = []
    for k in range(tries):
        rng = np.random.default_rng(seed=1000 + k)
        S = step(100.0, rng.standard_normal(n))
        pay = np.exp(-r * half) * call(step(S, rng.standard_normal(n)))
        b, *_ = np.linalg.lstsq(basis(S, degree), pay, rcond=None)
        errors.append(np.mean((basis(test, degree) @ b - truth)**2))
    return np.sqrt(np.mean(errors))

sizes, degrees = [300, 3000, 30_000], [1, 2, 3, 5, 9]
table = pd.DataFrame([[typical_error(m, d) for d in degrees] for m in sizes],
                     index=sizes, columns=[f"degree {d}" for d in degrees])
table.index.name = "futures"
print(table.round(2))

fig, ax = plt.subplots()
for m, color in zip(sizes, ("C1", "C0", "C2")):
    ax.plot(degrees, np.minimum(table.loc[m], 6), "o-", color=color,
            label=f"{m:,} futures")
ax.set_xlabel("Highest power that is allowed")
ax.set_ylabel("Typical error of the curve (cut at 6)")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "5.5/fit",
  title: "A signal, a line, and the best guess",
  prints: ["SYNTHETIC", "0.40", "distance to the best guess 0.063"],
  code: String.raw`# SYNTHETIC data, not a real market. The true best guess for tomorrow's
# return is 0.30 tanh(1.2 signal), in percent. It levels off at 0.30.
def days(n, seed):
    rng = np.random.default_rng(seed)
    signal = rng.standard_normal(n)
    best = 0.30 * np.tanh(1.2 * signal)
    return signal, best + rng.normal(0, 1.5, n), best

signal, ret, best = days(10_000, seed=5)
print(f"SYNTHETIC: {len(ret):,} days")

# Projection 1: onto straight lines
slope, level = np.polyfit(signal, ret, 1)
line = lambda s: level + slope * s

# Projection 2: onto functions that are constant on each of 8 groups
edges = np.quantile(signal, np.linspace(0, 1, 9)[1:-1])
group = np.digitize(signal, edges)
means = np.array([ret[group == g].mean() for g in range(8)])
steps = lambda s: means[np.digitize(s, edges)]

print("signal near   line  groups  truth")
for s in (-2.0, -0.5, 0.5, 2.0):
    print(f"{s:>11.1f} {line(s):6.2f} {steps(s):7.2f} "
          f"{0.30 * np.tanh(1.2 * s):6.2f}")

# Fresh data: how far is each guess from the true best guess?
new_signal, new_ret, new_best = days(10_000, seed=6)
for name, g in (("line", line(new_signal)), ("groups", steps(new_signal))):
    print(f"New data, {name:<6}: distance to the best guess "
          f"{np.sqrt(np.mean((g - new_best)**2)):.3f}, "
          f"to the returns {np.sqrt(np.mean((g - new_ret)**2)):.3f}")

grid = np.linspace(-3, 3, 241)
fig, ax = plt.subplots()
ax.plot(grid, line(grid), color="C0", label="Best straight line")
ax.plot(grid, steps(grid), color="C1", label="Average of each group")
ax.plot(grid, 0.30 * np.tanh(1.2 * grid), color="C2", label="True best guess")
ax.set_xlabel("Signal today")
ax.set_ylabel("Expected return tomorrow, percent")
ax.legend()
plt.show()`,
};

const guessCell: Cell = {
  id: "5.5/best-guess",
  title: "Your turn: best_guess",
  code: String.raw`import numpy as np

def best_guess(message, x, p):
    """Outcome i has probability p[i], the quantity takes the value x[i],
    and you receive message[i]. Give back an array with the best guess
    E[X | message] in each outcome."""
    raise NotImplementedError


print(best_guess(["a", "b", "b"], [2, 3, 7], [1/3, 1/3, 1/3]))`,
  check: String.raw`out = best_guess(["a", "b", "b"], [2, 3, 7], [1/3, 1/3, 1/3])
expect(out is not None, "best_guess gives nothing back. Does it end with a return line?")
out = np.asarray(out, float)
expect(out.shape == (3,), f"Give back one number for each outcome, so 3 numbers here. Yours has the shape {out.shape}.")
expect(not np.allclose(out, [4, 4, 4]), "That is the plain average. It ignores the message.")
expect(not np.allclose(out, [2/3, 10/3, 10/3]), "Divide by the probability of the message. The weights inside a group must add up to 1.")
expect(np.allclose(out, [2, 5, 5]), "With the message b the values 3 and 7 are equally likely, so the best guess is 5 in both outcomes.")
out = np.asarray(best_guess([0, 1, 1, 0], [10, 0, 8, 20], [0.1, 0.3, 0.1, 0.5]), float)
expect(not np.allclose(out, [15, 4, 4, 15]), "You used the plain average of each group. The outcomes are not equally likely here: weight them by p.")
expect(np.allclose(out, [55/3, 2, 2, 55/3]), "Weighted averages are wrong. For message 1: (0.3 * 0 + 0.1 * 8) / 0.4 = 2.")
out = np.asarray(best_guess(["x", "x", "x"], [1, 2, 6], [0.2, 0.3, 0.5]), float)
expect(np.allclose(out, 3.8), "If the message is always the same it tells you nothing, and the best guess is the plain mean, 3.8.")
out = np.asarray(best_guess([1, 2, 3], [1, 2, 6], [0.2, 0.3, 0.5]), float)
expect(np.allclose(out, [1, 2, 6]), "If every outcome has its own message you know everything, and the best guess is x itself.")`,
  solution: String.raw`import numpy as np

def best_guess(message, x, p):
    """Outcome i has probability p[i], the quantity takes the value x[i],
    and you receive message[i]. Give back an array with the best guess
    E[X | message] in each outcome."""
    message = np.asarray(message)
    x, p = np.asarray(x, float), np.asarray(p, float)
    guess = np.empty(len(x))
    for m in np.unique(message):
        group = message == m                 # outcomes you cannot tell apart
        guess[group] = np.sum(p[group] * x[group]) / np.sum(p[group])
    return guess


print(best_guess(["a", "b", "b"], [2, 3, 7], [1/3, 1/3, 1/3]))`,
};

export const cells = { curve, check, sensitivity, fit, guess: guessCell };
