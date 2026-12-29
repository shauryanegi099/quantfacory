import type { Cell } from "@/lib/python/types";

const two: Cell = {
  id: "13.6/two",
  title: "Two shares, one grid",
  prints: ["half a call on each", "exchange", "10.52"],
  code: String.raw`import numpy as np

S = np.array([100.0, 100.0])
sigma = np.array([0.20, 0.30])
r, T = 0.05, 1.0

u = np.linspace(-6, 6, 601)                      # outcomes of a normal number
bell = np.exp(-u**2 / 2) / np.exp(-u**2 / 2).sum()
z = np.array(np.meshgrid(u, u, indexing="ij"))   # every pair of outcomes
chance = np.outer(bell, bell)


def two_shares(rho, S=S, sigma=sigma):
    """Both prices after T for every pair of outcomes, under Q."""
    L = np.linalg.cholesky(np.array([[1, rho], [rho, 1]]))
    linked = np.einsum("ij,jkl->ikl", L, z)
    move = (r - sigma**2 / 2) * T
    return [S[i] * np.exp(move[i] + sigma[i] * np.sqrt(T) * linked[i])
            for i in (0, 1)]


def value(payoff):
    return np.exp(-r * T) * np.sum(chance * payoff)


def three(rho, K=100):
    a, b = two_shares(rho)
    return (value(np.maximum((a + b) / 2 - K, 0)),     # call on the average
            value(np.maximum(b - a, 0)),               # exchange a for b
            value(np.maximum(b - a - 10, 0)))          # spread of 10


a, b = two_shares(0.5)
each = value(np.maximum(a - 100, 0)) / 2 + value(np.maximum(b - 100, 0)) / 2
print(f"half a call on each share: {each:.2f}\n")
print("correlation   average   exchange   spread of 10")
for rho in (-0.9, 0, 0.5, 0.9):
    average, swap, spread = three(rho)
    print(f"{rho:>11}{average:>10.2f}{swap:>11.2f}{spread:>15.2f}")`,
};

const quanto: Cell = {
  id: "13.6/quanto",
  title: "The same payment, seen from two countries",
  prints: ["at home", "abroad", "without the correction"],
  code: String.raw`rf, sS, sX, link = 0.03, 0.20, 0.10, -0.5         # foreign share and rate X
S0, X0, n = 100.0, 1.0, 400_000
rng = np.random.default_rng(seed=136)
e1 = rng.standard_normal(n)
e2 = link * e1 + np.sqrt(1 - link**2) * rng.standard_normal(n)


def show(name, x):
    print(f"{name:<34}{x.mean():>9.3f} ± {1.96 * x.std() / np.sqrt(n):.3f}")


# Weights of the investor at home. X S must earn the home rate r.
growth = rf - link * sS * sX
S_home = S0 * np.exp((growth - sS**2 / 2) * T + sS * np.sqrt(T) * e1)
X_home = X0 * np.exp((r - rf - sX**2 / 2) * T + sX * np.sqrt(T) * e2)
print("Share price paid at home, one for one, average at T")
show("  at home, growth 4%", S_home)

# Weights of the investor abroad: the share grows at rf. Then count each
# future at home, where a future with dear foreign money weighs less.
S_far = S0 * np.exp((rf - sS**2 / 2) * T + sS * np.sqrt(T) * e1)
X_far = X0 * np.exp((r - rf + sX**2 / 2) * T + sX * np.sqrt(T) * e2)
weight = X0 / X_far * np.exp((r - rf) * T)
show("  abroad, with weights", weight * S_far)
show("  without the correction", S_far)

print("\nTwo assets that trade at home. Both must cost what they cost today")
show("  foreign share, 100 today", np.exp(-r * T) * X_home * S_home)
show("  foreign bank, 1 today", np.exp(-r * T) * X_home * np.exp(rf * T))`,
};

const check: Cell = {
  id: "13.6/check",
  title: "What must hold in every model",
  prints: ["exchange, grid", "best + worst", "All passed: True"],
  code: String.raw`a, b = two_shares(0.5)
swap = value(np.maximum(b - a, 0))
back = value(np.maximum(a - b, 0))
print(f"exchange, grid: {swap:.4f}   reference: 10.5243")
print(f"exchange less the way back: {abs(swap - back):.4f}   (both cost 100)")

calls = value(np.maximum(a - 100, 0)) + value(np.maximum(b - 100, 0))
best = value(np.maximum(np.maximum(a, b) - 100, 0))
worst = value(np.maximum(np.minimum(a, b) - 100, 0))
print(f"best + worst: {best:.2f} + {worst:.2f}   two calls: {calls:.4f}")

# The same basket from random numbers, with its own Cholesky line
rng = np.random.default_rng(seed=137)
e = rng.standard_normal((2, 400_000))
x = S[0] * np.exp(r - sigma[0]**2 / 2 + sigma[0] * e[0])
y = S[1] * np.exp(r - sigma[1]**2 / 2
                  + sigma[1] * (0.5 * e[0] + np.sqrt(0.75) * e[1]))
pay = np.exp(-r) * np.maximum((x + y) / 2 - 100, 0)
se = pay.std() / np.sqrt(len(pay))
grid = three(0.5)[0]
print(f"average, grid: {grid:.3f}   simulated: {pay.mean():.3f} "
      f"± {1.96 * se:.3f}")
tests = [abs(swap - 10.5243) < 2e-3, abs(swap - back) < 1e-3, grid < calls / 2,
         abs(best + worst - calls) < 1e-9, abs(pay.mean() - grid) < 3 * se]
print("All passed:", bool(all(tests)))`,
};

const sensitivity: Cell = {
  id: "13.6/sensitivity",
  title: "The price of one number",
  prints: ["correlation +0.1", "volatility of the exchange rate"],
  code: String.raw`import matplotlib.pyplot as plt

base = np.array(three(0.5))
up = np.array(three(0.6))
print("change of the price         average   exchange   spread of 10")
print(f"{'correlation +0.1':<26}" + "".join(f"{v:>+11.2f}" for v in up - base))
rows = {"first volatility +2 points": [0.22, 0.30],
        "second volatility +2 points": [0.20, 0.32]}
for name, vols in rows.items():
    a, b = two_shares(0.5, sigma=np.array(vols))
    new = [value(np.maximum((a + b) / 2 - 100, 0)), value(np.maximum(b - a, 0)),
           value(np.maximum(b - a - 10, 0))]
    print(f"{name:<27}" + "".join(f"{v:>+11.2f}" for v in new - base)[1:])

print("\nvolatility of the exchange rate, forward price at the fixed rate")
for vol in (0.05, 0.10, 0.20):
    print(f"{vol:>5.0%}", *(f"{S0 * np.exp(rf - c * sS * vol):8.2f}"
                           for c in (-0.8, -0.5, 0, 0.5)), " (rho -0.8 to 0.5)")

rhos = np.linspace(-0.98, 0.98, 25)
curves = np.array([three(c) for c in rhos])
fig, ax = plt.subplots(figsize=(6.5, 3.6))
for y, name, color in zip(curves.T, ("call on the average", "exchange",
                                     "spread of 10"), ("C1", "C0", "C2")):
    ax.plot(rhos, y, color=color, label=name)
ax.axhline(each, color="C4", linestyle="--", label="half a call on each")
ax.set_xlabel("Correlation")
ax.set_ylabel("Price")
ax.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "13.6/fit",
  title: "One correlation for calm days and bad days",
  prints: ["SYNTHETIC", "all days", "bad days"],
  code: String.raw`# SYNTHETIC daily moves of two shares over two years, not a real market. On
# most days the link is loose. On about one day in 20 both fall together.
maker = np.random.default_rng(seed=1369)
days = 504
common = maker.standard_normal(days)
own = maker.standard_normal((2, days))
quiet = np.array([0.0110, 0.0170])[:, None] * (
    np.sqrt(0.35) * common + np.sqrt(0.65) * own)
fall = (maker.random(days) < 0.05) * maker.gamma(4, 0.008, days)
moves = quiet - fall + 0.05 * 0.032

vols = np.sqrt(252 * np.mean(moves**2, axis=1))
rho = np.corrcoef(moves)[0, 1]
half = 1.96 * (1 - rho**2) / np.sqrt(days)       # for normal moves only
print("SYNTHETIC moves of two years")
print(f"volatilities {vols[0]:.1%} and {vols[1]:.1%}")
print(f"correlation  all days: {rho:.2f} ± {half:.2f}")
loose = np.corrcoef(moves[:, fall == 0])[0, 1]
print(f"             days without a fall: {loose:.2f}")

print("\n              call on the average   exchange")
for name, c in (("low", rho - half), ("measured", rho), ("high", rho + half)):
    x, y = two_shares(c, sigma=vols)
    print(f"{name:<10}{value(np.maximum((x + y) / 2 - 100, 0)):>16.2f}"
          f"{value(np.maximum(y - x, 0)):>15.2f}")

# How often do both lose more than two of their own typical days at once?
size = moves / (vols / np.sqrt(252))[:, None]
together = np.mean((size < -2).all(axis=0))
rng = np.random.default_rng(seed=138)
g = rng.standard_normal((2, 1_000_000))
g[1] = rho * g[0] + np.sqrt(1 - rho**2) * g[1]
model = np.mean((g < -2).all(axis=0))
print(f"\nbad days for both at once: {together:.1%} of all days, "
      f"model with one correlation: {model:.1%}")`,
};

const exercise: Cell = {
  id: "13.6/exercise",
  title: "Your turn: best_and_worst",
  code: String.raw`import numpy as np


def best_and_worst(A, B, K, D):
    """A and B are the simulated prices of two shares at expiry, one entry
    for each path, under Q. D is the discount factor. Give back two prices:
    a call with strike K on the HIGHER of the two prices of each path, and
    a call with strike K on the LOWER one."""
    raise NotImplementedError


A = np.array([120.0, 90.0, 104.0, 80.0])
B = np.array([110.0, 130.0, 96.0, 85.0])
best, worst = best_and_worst(A, B, 100, 0.95)
print(f"best {best:.3f}, worst {worst:.3f}, "
      f"together {best + worst:.3f}")`,
  check: String.raw`A = np.array([120.0, 90.0, 104.0, 80.0]); B = np.array([110.0, 130.0, 96.0, 85.0])
out = best_and_worst(A, B, 100, 0.95)
expect(out is not None, "best_and_worst gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two prices, first the call on the higher price, then the call on the lower one.")
best, worst = [float(v) for v in out]
expect(not close(best, 0.95 * 30, 1e-9), "You took the highest number of all paths. Compare the two shares path by path, with np.maximum.")
expect(not close(best, 0.95 * 8.5, 1e-9), "That is the better of the two CONTRACTS. The choice between the shares is made on each path.")
expect(not close(best, 13.5, 1e-9), "Discount the payments with D.")
expect(not close(best, 2.375, 1e-9), "The two prices are in the wrong order. The higher one comes first.")
expect(close(best, 0.95 * 54 / 4, 1e-9), f"The higher prices are 120, 130, 104 and 85. They pay 20, 30, 4 and 0, so 0.95 x 54 / 4 = 12.825. Yours is {best:.4f}.")
expect(close(worst, 0.95 * 10 / 4, 1e-9), f"The lower prices are 110, 90, 96 and 80. Only the first pays, 10. So 0.95 x 10 / 4 = 2.375. Yours is {worst:.4f}.")
g = np.random.default_rng(3).normal(size=(2, 5000)); A = 50 * np.exp(0.2 * g[0]); B = 55 * np.exp(0.3 * g[1])
best, worst = [float(v) for v in best_and_worst(A, B, 52, 0.9)]
two = 0.9 * (np.maximum(A - 52, 0).mean() + np.maximum(B - 52, 0).mean())
expect(close(best + worst, two, 1e-9), "Wrong with other numbers. Best and worst together must cost as much as one call on each share. Use K and D from the arguments.")`,
  solution: String.raw`import numpy as np


def best_and_worst(A, B, K, D):
    """Calls on the higher and on the lower of two prices, path by path."""
    high, low = np.maximum(A, B), np.minimum(A, B)
    return (D * np.maximum(high - K, 0).mean(),
            D * np.maximum(low - K, 0).mean())


A = np.array([120.0, 90.0, 104.0, 80.0])
B = np.array([110.0, 130.0, 96.0, 85.0])
best, worst = best_and_worst(A, B, 100, 0.95)
print(f"best {best:.3f}, worst {worst:.3f}, "
      f"together {best + worst:.3f}")`,
};

export const cells = { two, quanto, check, sensitivity, fit, exercise };
