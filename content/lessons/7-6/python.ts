import type { Cell } from "@/lib/python/types";

const schemes: Cell = {
  id: "7.6/schemes",
  title: "One equation, two schemes, two processes",
  prints: ["103.05", "111.63", "Itô solution", "Stratonovich solution"],
  code: String.raw`import numpy as np

def simulate(a, b, start, years, steps, paths, seed):
    """Euler and Heun for dX = a(X) dt + b(X) dB, with the same noise.
    Also return B at the end, to compare with exact solutions."""
    rng = np.random.default_rng(seed=seed)
    h = years / steps
    E = np.full(paths, float(start))
    H = E.copy()
    B = np.zeros(paths)
    for _ in range(steps):
        dB = np.sqrt(h) * rng.standard_normal(paths)
        E = E + a(E) * h + b(E) * dB
        trial = H + a(H) * h + b(H) * dB
        H = H + (a(H) + a(trial)) / 2 * h + (b(H) + b(trial)) / 2 * dB
        B += dB
    return E, H, B

mu, sigma, S0 = 0.03, 0.40, 100.0
E, H, B = simulate(lambda x: mu * x, lambda x: sigma * x,
                   S0, years=1, steps=250, paths=100_000, seed=76)

ito = S0 * np.exp((mu - sigma**2 / 2) + sigma * B)
strat = S0 * np.exp(mu + sigma * B)

print("Average after a year")
print(f"  Euler scheme {E.mean():8.2f}   exact, Itô          "
      f"{S0 * np.exp(mu):8.2f}")
print(f"  Heun scheme  {H.mean():8.2f}   exact, Stratonovich "
      f"{S0 * np.exp(mu + sigma**2 / 2):8.2f}")
print("\nTypical distance on the same path from the")
print("                   Itô solution   Stratonovich solution")
for name, X in [("Euler scheme", E), ("Heun scheme", H)]:
    far_ito, far_strat = np.abs(X - ito).mean(), np.abs(X - strat).mean()
    print(f"  {name:<14s}{far_ito:12.2f}{far_strat:16.2f}")`,
};

const check: Cell = {
  id: "7.6/check",
  title: "Test the conversion on one path",
  prints: ["All within 0.01: True"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=12)
n = 400_000                                    # pieces of one unit of time
dB, dZ = np.sqrt(1 / n) * rng.standard_normal((2, n))
path = lambda moves: np.concatenate([[0.0], np.cumsum(moves)])
B = path(dB)
W = path(0.6 * dB + 0.8 * dZ)                  # correlation 0.6 with B

def ito(H):
    return np.sum(H[:-1] * dB)

def midpoint(H):
    return np.sum((H[:-1] + H[1:]) / 2 * dB)

over_time = lambda beta: np.mean(beta[:-1])    # integral over [0, 1]

# position H, its noise part beta, and F with F' = H for the chain rule
cases = [
    ("B", B, np.ones(n + 1), B[-1]**2 / 2),
    ("B squared", B**2, 2 * B, B[-1]**3 / 3),
    ("cos B", np.cos(B), -np.sin(B), np.sin(B[-1])),
    ("exp B", np.exp(B), np.exp(B), np.exp(B[-1]) - 1),
    ("W, linked to B", W, np.full(n + 1, 0.6), None),
]
worst = 0
print("position          midpoint - Itô   half of beta   midpoint   school rule")
for name, H, beta, school in cases:
    gap, half = midpoint(H) - ito(H), over_time(beta) / 2
    worst = max(worst, abs(gap - half))
    text = ""
    if school is not None:
        worst = max(worst, abs(midpoint(H) - school))
        text = f"{midpoint(H):11.4f}{school:14.4f}"
    print(f"{name:<18s}{gap:14.4f}{half:15.4f}{text}")
print("\nAll within 0.01:", worst < 0.01)`,
};

const sensitivity: Cell = {
  id: "7.6/sensitivity",
  title: "Which input opens the gap, and do more steps close it?",
  prints: ["40%", "8.58", "57.12"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

# For dS = mu S dt + sigma S dB the average after n steps is known exactly.
# A step multiplies by 1 + y (Euler) or 1 + y + y^2/2 (Heun),
# where y = mu h + sigma dB. So take averages of y and y^2.
def average(mu, sigma, years, n, scheme):
    h = years / n
    factor = 1 + mu * h
    if scheme == "Heun":
        factor += ((mu * h)**2 + sigma**2 * h) / 2
    return 100 * factor**n

mu = 0.03
print("Error of the average, start 100, 250 steps a year")
print("volatility   years     Euler      Heun")
for sigma, years in [(0.1, 1), (0.2, 1), (0.4, 1), (0.4, 0.25), (0.4, 5)]:
    exact = 100 * np.exp(mu * years)
    e, h = [average(mu, sigma, years, int(250 * years), s) - exact
            for s in ("Euler", "Heun")]
    print(f"{sigma:7.0%} {years:9g} {e:10.4f}{h:10.2f}")

steps = np.array([1, 4, 12, 52, 250, 1000])
exact = 100 * np.exp(mu)
fig, ax = plt.subplots(figsize=(6.4, 3.8))
euler = [exact - average(mu, 0.4, 1, n, "Euler") for n in steps]
ax.loglog(steps, euler, "o-", color="C1", label="Euler, any volatility")
for sigma, colour in [(0.1, "C4"), (0.2, "C2"), (0.4, "C0")]:
    heun = [average(mu, sigma, 1, n, "Heun") - exact for n in steps]
    ax.loglog(steps, heun, "s-", color=colour,
              label=f"Heun, volatility {sigma:.0%}")
ax.set(xlabel="Steps in the year", ylabel="Size of the error (start 100)")
ax.set_ylim(1e-5, 100)
ax.legend(loc="lower left", fontsize=9)
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "7.6/fit",
  title: "Which reading do your estimates belong to?",
  prints: ["SYNTHETIC", "half the squared volatility"],
  code: String.raw`import numpy as np

# SYNTHETIC prices, not real ones: 20 years of 250 days,
# dS = 0.08 S dt + 0.40 S dB in Itô's reading
rng = np.random.default_rng(seed=15)
days, h = 20 * 250, 1 / 250
true_mu, true_sigma = 0.08, 0.40
r = (true_mu - true_sigma**2 / 2) * h \
    + true_sigma * np.sqrt(h) * rng.standard_normal(days)   # log returns

growth = r.mean() / h                          # average log return per year
sigma = r.std(ddof=1) / np.sqrt(h)
se_growth = sigma / np.sqrt(days * h)
gap = sigma**2 / 2
se_gap = sigma**2 / np.sqrt(2 * days)          # standard error of sigma^2 / 2

print("SYNTHETIC data, estimates per year")
print(f"  average log return           {growth:7.2%}  +/- {se_growth:.2%}")
print(f"  half the squared volatility  {gap:7.2%}  +/- {se_gap:.2%}")

def after_a_year(drift, scheme, steps=250):
    """Exact average of the scheme, from 100."""
    y, y2 = drift / steps, (drift / steps)**2 + sigma**2 / steps
    return 100 * (1 + y + (y2 / 2 if scheme == "Heun" else 0))**steps

print(f"\nThe fitted model has the average {100 * np.exp(growth + gap):.1f}")
print("Average price after a year in the simulation")
drifts = [("average log return", growth), ("that + gap", growth + gap)]
for label, drift in drifts:
    print(f"  drift = {label:<20s} Euler {after_a_year(drift, 'Euler'):6.1f}"
          f"   Heun {after_a_year(drift, 'Heun'):6.1f}")`,
};

const convert: Cell = {
  id: "7.6/convert",
  title: "Your turn: translate an equation",
  prints: [],
  code: String.raw`import numpy as np

def to_ito(a, b, eps=1e-5):
    """An equation dX = a(X) dt + b(X) o dB is given in the midpoint
    reading. Return the drift function of the same process in Itô's
    reading. a and b are functions of x. Take the slope of b from
    b(x + eps) and b(x - eps)."""
    raise NotImplementedError

drift = to_ito(lambda x: 0.03 * x, lambda x: 0.4 * x)
print(drift(100.0))`,
  check: String.raw`f = to_ito(lambda x: 0.03 * x, lambda x: 0.4 * x)
expect(callable(f), "Return a function of x, not a number.")
expect(abs(f(100.0) - 3.0) > 1e-3, "That is still the old drift. Add half of b times its slope.")
expect(abs(f(100.0) - 19.0) > 1e-3, "The half is missing in front of b times its slope.")
expect(abs(f(100.0) + 5.0) > 1e-3, "You subtracted. That is the way back, from Itô to the midpoint reading.")
expect(close(f(100.0), 11.0, 1e-4), "For a drift of 0.03 x and a volatility of 0.4 x, the new drift at 100 is 3 + 8 = 11. Look at the slope of b.")
g = to_ito(lambda x: 0 * x, lambda x: 0.6 * np.sqrt(x))
expect(close(g(0.5), 0.09, 1e-5) and close(g(4.0), 0.09, 1e-5), "Wrong when b is a square root. Its slope changes with x, so measure it at the x you are given.")
k = to_ito(lambda x: -2 * x, lambda x: 3.0)
expect(close(k(1.5), -3.0, 1e-6), "When b is a constant its slope is 0, and the drift must stay as it was.")
expect(np.allclose(f(np.array([1.0, 2.0])), [0.11, 0.22], atol=1e-5), "The function should also work for an array of values.")`,
  solution: String.raw`import numpy as np

def to_ito(a, b, eps=1e-5):
    def drift(x):
        slope = (b(x + eps) - b(x - eps)) / (2 * eps)
        return a(x) + 0.5 * b(x) * slope
    return drift`,
};

export const cells = { schemes, check, sensitivity, fit, convert };
