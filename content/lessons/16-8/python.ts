import type { Cell } from "@/lib/python/types";

const rates: Cell = {
  id: "16.8/rates",
  title: "Ten rates in one world",
  prints: ["Average after five years", "first rate"],
  code: String.raw`import numpy as np

# Ten yearly rates, for years 6 to 15. All numbers are made up.
tau, years, number = 1.0, 5.0, np.arange(1, 11)
today = np.linspace(0.030, 0.048, 10)
sigma = np.linspace(0.30, 0.21, 10)
bond5 = 0.88                                       # pays 1 in year 5
bonds = bond5 / np.cumprod(np.r_[1, 1 + tau * today])  # they end in years 5 to 15

def correlation(beta):
    return np.exp(-beta * np.abs(np.subtract.outer(number, number)))

def drift(F, corr, k):
    """Growth of each rate, counted in the bond that ends with rate k.
    k = 0 is the bond that ends when the first rate begins."""
    i, j = number[:, None], number[None, :]
    sign = 1.0 * ((j > k) & (j <= i)) - 1.0 * ((j > i) & (j <= k))
    bond = sigma * tau * F / (1 + tau * F)         # volatility of 1 + tau F
    return bond @ (sign * corr * sigma[:, None]).T

def simulate(k, corr, n, seed, fair=True, steps=20):
    """The ten rates after five years, in n futures."""
    rng = np.random.default_rng(seed)
    dt, root = years / steps, np.linalg.cholesky(corr)
    log = np.tile(np.log(today), (n, 1))
    for _ in range(steps):
        if fair:
            log += drift(np.exp(log), corr, k) * dt
        shock = rng.standard_normal((n, 10)) @ root.T
        log += sigma * np.sqrt(dt) * shock - sigma**2 * dt / 2
    return np.exp(log)

def in_bond(F, k):
    """Each bond at year 5, counted in the bond that ends with rate k."""
    grow = np.cumprod(np.c_[np.ones(len(F)), 1 + tau * F], axis=1)
    return grow[:, [k]] / grow

n, corr = 20_000, correlation(0.05)
print("Average after five years, in %")
print("counted in      first rate         fifth rate         last rate")
print(f"today      {100 * today[0]:10.3f}{100 * today[4]:19.3f}"
      f"{100 * today[9]:19.3f}")
for name, k in (("last bond", 10), ("fifth bond", 5), ("first bond", 0)):
    F = 100 * simulate(k, corr, n, seed=4)
    print(f"{name:10s}" + "".join(
        f"{F[:, i].mean():11.3f} ± {F[:, i].std() / n**0.5:.3f}"
        for i in (0, 4, 9)))`,
};

const check: Cell = {
  id: "16.8/check",
  title: "Two worlds, one price",
  prints: ["pays max", "All passed: True"],
  code: String.raw`# An option on one rate: it pays max(F - 4%, 0) at the end of the rate's year.
# In the rate's own world F is lognormal, so an average over a grid is enough.
z = np.linspace(-8, 8, 4001)
bell = np.exp(-z**2 / 2)
bell /= bell.sum()

def on_grid(i, strike):
    F = today[i] * np.exp(sigma[i] * years**0.5 * z - sigma[i]**2 * years / 2)
    return bonds[i + 1] * tau * (np.maximum(F - strike, 0) @ bell)

def from_futures(gain, k):
    """Price today of payments counted in bond k, with its standard error."""
    return bonds[k] * gain.mean(), bonds[k] * gain.std() / len(gain)**0.5

print("pays max(F - 4%, 0), price in basis points")
print("rate      own world     in the last bond    in the first bond"
      "   last bond, no drift")
ok = []
worlds = [(simulate(10, corr, 40_000, 1), 10), (simulate(0, corr, 40_000, 2), 0),
          (simulate(10, corr, 40_000, 1, fair=False), 10)]
for i in (0, 4, 9):
    own, line = on_grid(i, 0.04), ""
    for number_, (F, k) in enumerate(worlds):
        gain = tau * np.maximum(F[:, i] - 0.04, 0) * in_bond(F, k)[:, i + 1]
        price, se = from_futures(gain, k)
        line += f"{1e4 * price:13.1f} ± {1e4 * se:.1f}"
        if number_ < 2:
            ok.append(abs(price - own) < 4 * se)
    print(f"{i + 1:4d}{1e4 * own:15.1f}{line}")
print("All passed:", bool(all(ok)))`,
};

const sensitivity: Cell = {
  id: "16.8/sensitivity",
  title: "What the options on single rates do not say",
  prints: ["Right to pay 4%"],
  code: String.raw`import matplotlib.pyplot as plt

def package(F, k, strike=0.04):
    """Right to pay 4% on all ten rates, all or nothing, decided in year 5."""
    value = (tau * (F - strike) * in_bond(F, k)[:, 1:]).sum(axis=1)
    return from_futures(np.maximum(value, 0), k)

ten = sum(on_grid(i, 0.04) for i in range(10))
print(f"Ten single options together: {1e4 * ten:.0f}")
print("Right to pay 4% on all ten years, price in basis points")
print("beta   first with last     price")
betas, prices = (0, 0.02, 0.05, 0.1, 0.2, 0.5), []
for beta in betas:
    c = correlation(beta + 1e-9)
    price, se = package(simulate(10, c, 20_000, 3), 10)
    prices.append(1e4 * price)
    print(f"{beta:4.2f}{c[0, 9]:14.2f}{1e4 * price:14.0f} ± {1e4 * se:.0f}")

fig, ax = plt.subplots()
ax.plot(betas, prices, "o-", color="C1", label="all or nothing")
ax.axhline(1e4 * ten, color="C2", ls="--", label="ten single options")
ax.set_xlabel("How fast the correlation falls with the distance, beta")
ax.set_ylabel("Price, basis points")
ax.set_ylim(0)
ax.legend()
plt.show()`,
};

const late: Cell = {
  id: "16.8/late",
  title: "Known at the start, or known at the end",
  prints: ["Spread of the rate"],
  code: String.raw`rng = np.random.default_rng(seed=1680)
day, n, move = 1 / 252, 20_000, 0.01               # 1 point a year, normal moves

def quarter(begin):
    """Overnight rates up to the end of the quarter that begins after
    'begin' days. Gives the rate fixed at the start and the compounded one."""
    r, total = np.full(n, 0.04), np.zeros(n)
    for d in range(begin + 63):
        if d == begin:
            early = r.copy()         # flat curve: the fair fixed rate is about r
        if d >= begin:
            total += np.log1p(r * day)
        r = r + move * np.sqrt(day) * rng.standard_normal(n)
    return early, np.expm1(total) / (63 * day)

print("Spread of the rate for three months, in basis points")
print("begins after     fixed at the start     compounded     rule")
for begin in (0, 21, 63, 252):
    early, compounded = quarter(begin)
    rule = move * np.sqrt((begin + 63 / 3) * day)
    print(f"{begin:5d} days{1e4 * early.std():17.1f}"
          f"{1e4 * compounded.std():19.1f}{1e4 * rule:13.1f}")`,
};

const fit: Cell = {
  id: "16.8/fit",
  title: "Correlation from history, and what it does to the price",
  prints: ["SYNTHETIC", "price"],
  code: String.raw`# SYNTHETIC history: relative weekly changes of the ten rates, true beta 0.10
rng = np.random.default_rng(seed=1688)
def weeks(m, beta):
    root = np.linalg.cholesky(correlation(beta))
    return rng.standard_normal((m, 10)) @ root.T * sigma / np.sqrt(52)

def read_beta(moves):
    """Slope of -ln(correlation) against the distance, through zero."""
    c = np.corrcoef(moves.T)
    apart = np.abs(np.subtract.outer(number, number))
    far = np.triu(np.ones((10, 10), bool), 1)
    return (apart[far] @ -np.log(c[far])) / (apart[far] @ apart[far])

print("SYNTHETIC weekly changes, true beta 0.10")
print("weeks   beta found    price of all or nothing, basis points")
for m in (52, 260):
    data = weeks(m, 0.10)
    again = [read_beta(data[rng.integers(0, m, m)]) for _ in range(200)]
    beta, low, high = read_beta(data), *np.quantile(again, [0.025, 0.975])
    line = [1e4 * package(simulate(10, correlation(b), 20_000, 3), 10)[0]
            for b in (high, beta, low)]
    print(f"{m:4d}{beta:10.3f} ({low:.3f} to {high:.3f})"
          f"{line[1]:9.0f} ({line[0]:.0f} to {line[2]:.0f})")`,
};

const exercise: Cell = {
  id: "16.8/exercise",
  title: "Your turn: rate_drift",
  code: String.raw`import numpy as np

def rate_drift(i, k, F, sigma, corr, tau):
    """Growth per year of rate i, counted in the bond that ends
    with rate k. i and k count from 1, and k may be 0.
    F, sigma and corr are arrays: Python counts from 0."""
    raise NotImplementedError


F = np.array([0.03, 0.04, 0.05])
s = np.array([0.30, 0.25, 0.20])
corr = np.array([[1, 0.9, 0.8], [0.9, 1, 0.9], [0.8, 0.9, 1]])
for k in (0, 1, 2, 3):
    row = [rate_drift(i, k, F, s, corr, 1.0) for i in (1, 2, 3)]
    print(k, [round(100 * float(x), 3) for x in row])`,
  check: String.raw`import numpy as np
F, s, tau = np.array([0.02, 0.05, 0.04, 0.06]), np.array([0.4, 0.3, 0.25, 0.2]), 0.5
corr = np.exp(-0.2 * np.abs(np.subtract.outer(np.arange(4), np.arange(4))))
def want(i, k):
    lo, hi, sign = (k, i, 1) if i > k else (i, k, -1)
    return sign * sum(corr[i - 1, j] * s[i - 1] * s[j] * tau * F[j] / (1 + tau * F[j]) for j in range(lo, hi))
first = rate_drift(3, 3, F, s, corr, tau)
expect(first is not None, "rate_drift gives nothing back. Does it end with a return line?")
expect(close(float(first), 0, 1e-12), "In its own world a rate has no drift. For i = k the sum is empty.")
expect(not close(float(rate_drift(1, 3, F, s, corr, tau)), -want(1, 3), 1e-9), "The sign is turned round. A rate that ends before bond k has a negative drift.")
near = float(rate_drift(1, 2, F, s, corr, tau))
expect(not close(near, -corr[0, 1] * s[0] * s[1] * tau * F[0] / (1 + tau * F[0]), 1e-9), "The fraction belongs to the rate j in the sum, not to rate i.")
expect(not close(near, -s[0] * s[1] * tau * F[1] / (1 + tau * F[1]), 1e-9), "The correlation is missing.")
expect(close(near, want(1, 2), 1e-10), f"For i = 1 and k = 2 only j = 2 counts, and the drift is {want(1, 2):.6f}. Yours is {near:.6f}.")
up = float(rate_drift(3, 1, F, s, corr, tau))
expect(close(up, want(3, 1), 1e-10), f"For i = 3 and k = 1 the sum runs over j = 2 and 3, and the drift is {want(3, 1):.6f}. Yours is {up:.6f}.")
expect(all(close(float(rate_drift(i, k, F, s, corr, tau)), want(i, k), 1e-10) for i in (1, 2, 3, 4) for k in range(5)), "Most cases are right, but not all. Try k = 0 and k = 4.")`,
  solution: String.raw`import numpy as np

def rate_drift(i, k, F, sigma, corr, tau):
    """Growth per year of rate i, counted in the bond that ends
    with rate k. i and k count from 1, and k may be 0.
    F, sigma and corr are arrays: Python counts from 0."""
    total = 0.0
    for j in range(min(i, k) + 1, max(i, k) + 1):
        grow = tau * F[j - 1] / (1 + tau * F[j - 1])
        both = corr[i - 1, j - 1] * sigma[i - 1] * sigma[j - 1]
        total += both * grow
    return total if i > k else 0 - total


F = np.array([0.03, 0.04, 0.05])
s = np.array([0.30, 0.25, 0.20])
corr = np.array([[1, 0.9, 0.8], [0.9, 1, 0.9], [0.8, 0.9, 1]])
for k in (0, 1, 2, 3):
    row = [rate_drift(i, k, F, s, corr, 1.0) for i in (1, 2, 3)]
    print(k, [round(100 * float(x), 3) for x in row])`,
};

export const cells = { rates, check, sensitivity, late, fit, exercise };
