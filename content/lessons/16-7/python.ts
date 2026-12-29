import type { Cell } from "@/lib/python/types";

const drift: Cell = {
  id: "16.7/drift",
  title: "Any volatility, one drift",
  prints: ["Average discounted price", "two sources"],
  code: String.raw`import numpy as np

# Made-up forward curve of today: one rate for each quarter of 30 years
dt = 0.25
start = np.arange(120) * dt
today = 0.045 - 0.02 * np.exp(-start / 4)

def fair_drift(vols):
    """Drift of each forward rate under Q. One row for each source of
    chance, one column for each quarter that is still ahead."""
    bond = np.cumsum(vols, axis=1) * dt            # volatility of the bonds
    middle = bond - vols * dt / 2                  # in the middle of a quarter
    return (vols * middle).sum(axis=0)

def simulate(vol, years, n, seed, fair=True, curve=today):
    """n futures of the whole curve, and the interest of the bank account."""
    rng = np.random.default_rng(seed)
    curves, bank = np.tile(curve, (n, 1)), np.zeros(n)
    dates = start[:len(curve)]
    for i in range(round(years / dt)):
        bank += curves[:, i] * dt                  # this quarter's rate is known
        vols = vol(dates[i + 1:] - dates[i])
        z = rng.standard_normal((n, len(vols)))
        curves[:, i + 1:] += np.sqrt(dt) * z @ vols
        if fair:
            curves[:, i + 1:] += fair_drift(vols) * dt
    return curves, bank

def flat(tau):                       # one source, the same luck for all dates
    return 0.01 * np.ones((1, len(tau)))

def fading(tau):                     # one source that fades: Hull-White
    return 0.01 * np.exp(-0.1 * tau)[None, :]

def two(tau):                        # two sources, still 1 point for each rate
    angle = np.pi / 2 * (1 - np.exp(-tau / 10))
    return 0.01 * np.array([np.cos(angle), np.sin(angle)])

def bond_ratio(curves, bank, years, T):
    """Discounted bond after some years, as a multiple of today's price."""
    now, end = round(years / dt), round(T / dt)
    ln_price = -curves[:, now:end].sum(axis=1) * dt
    return np.exp(ln_price - bank + today[:end].sum() * dt)

print("Average discounted price after 5 years, today = 1")
print("volatility        bond      with the drift       without it")
for name, vol in (("one source", flat), ("one that fades", fading),
                  ("two sources", two)):
    for T in (10, 30):
        line = f"{name:16s}{T:3d} y"
        for fair in (True, False):
            ratio = bond_ratio(*simulate(vol, 5, 10_000, 3, fair), 5, T)
            line += f"{ratio.mean():11.4f} ± {ratio.std() / 100:.4f}"
        print(line)`,
};

const check: Cell = {
  id: "16.7/check",
  title: "Is it Hull-White?",
  prints: ["Rate for the next quarter", "Right to buy"],
  code: String.raw`from scipy.interpolate import CubicSpline

kappa, sigma, n = 0.1, 0.01, 40_000

def B(tau):
    return (1 - np.exp(-kappa * tau)) / kappa

# 1. The rate of the first quarter after year 5: date T = 5.125, seen at t = 5
curves, bank = simulate(fading, 5, n, seed=5)
rate, t, T = curves[:, 20], 5, 5 + dt / 2
known = today[20] + 0.5 * sigma**2 * (B(T)**2 - B(T - t)**2)
spread = (sigma * np.exp(-kappa * (T - t))
          * np.sqrt((1 - np.exp(-2 * kappa * t)) / (2 * kappa)))
print("Rate for the next quarter, after 5 years, in %")
print(f"  average {100 * rate.mean():.3f} ± {100 * rate.std() / n**0.5:.3f}, "
      f"formula {100 * known:.3f}")
print(f"  spread  {100 * rate.std():.3f} ± "
      f"{100 * rate.std() / (2 * n)**0.5:.3f}, formula {100 * spread:.3f}")

# 2. The right to buy, in two years, a bond that ends after five years.
#    Same made-up quotes as in lesson 16.6, where the answer was 1.12.
dates = np.array([0, 1, 2, 3, 5, 7, 10])
zero = np.array([0, 1.9803, 2.3764, 2.7763, 3.3858, 3.5871, 3.6833]) / 100
total = CubicSpline(dates, zero * dates, bc_type="natural")
quarters = np.diff(total(np.arange(41) * dt)) / dt
curves, bank = simulate(fading, 2, n, seed=26, curve=quarters)
bond = np.exp(-curves[:, 8:20].sum(axis=1) * dt)
strike = np.exp(total(2) - total(5))
gain = 100 * np.exp(-bank) * np.maximum(bond - strike, 0)
print(f"\nRight to buy: {gain.mean():.3f} ± {gain.std() / n**0.5:.3f}, "
      "lesson 16.6 had 1.12")`,
};

const sensitivity: Cell = {
  id: "16.7/sensitivity",
  title: "What the volatility decides",
  prints: ["Too dear", "Two options"],
  code: String.raw`def too_dear(vol, years, T):
    """Error of a bond, in %, if the drift is left out. No chance needed:
    half of the squared bond volatility, added up over the years."""
    growth = 0
    for i in range(round(years / dt)):
        ahead = start[i + 1:round(T / dt)] - start[i]
        growth += 0.5 * (vol(ahead).sum(axis=1)**2).sum() * dt**2 * dt
    return 100 * np.expm1(growth)

print("Too dear after 5 years without a drift, in %")
print("bond     one source   one that fades   two sources")
for T in (10, 20, 30):
    print(f"{T:2d} y" + "".join(f"{too_dear(v, 5, T):14.2f}"
                                for v in (flat, fading, two)))
print("one source, with twice the luck, 30 y: "
      f"{too_dear(lambda tau: 2 * flat(tau), 5, 30):.0f}")

# Two options after one year. Each forward rate alone is equally wild in both
# models. Each pays the rise of a rate, or of a gap, on a face value of 1.
def price(gain):
    return 1e4 * gain.mean(), 1e4 * gain.std() / np.sqrt(len(gain))

near, far, n = 12, 84, 40_000                 # rates for years 3 and 21
print("\nTwo options, price in basis points of the face value")
print("               on the far rate    on the gap far - near")
for name, vol in (("one source", flat), ("two sources", two)):
    curves, bank = simulate(vol, 1, n, seed=77)
    until = np.exp(-bank - curves[:, 4:far].sum(axis=1) * dt)
    one = until * np.maximum(curves[:, far] - today[far], 0)
    gap = curves[:, far] - curves[:, near] - (today[far] - today[near])
    both = np.exp(-bank) * np.maximum(gap, 0)
    print(f"{name:13s}" + "".join("{:12.1f} ± {:.1f}".format(*price(g))
                                  for g in (one, both)))`,
};

const fit: Cell = {
  id: "16.7/fit",
  title: "Volatility from history, drift from the volatility",
  prints: ["SYNTHETIC", "distance"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC: 120 months of a forward curve, 30 yearly distances. Two hidden
# sources, a price of risk of 0.3 on the first one, and 1 bp of noise.
rng = np.random.default_rng(seed=3)
months, tau = 120, np.arange(30) + 0.5

def yearly_drift(vols):              # as fair_drift, for periods of one year
    return (vols * (np.cumsum(vols, axis=1) - vols / 2)).sum(axis=0)

hidden = two(tau)
real = yearly_drift(hidden) + 0.3 * hidden[0]      # what history shows: under P
shocks = rng.standard_normal((months, 2)) @ hidden / np.sqrt(12)
moves = real / 12 + shocks + 1e-4 * rng.standard_normal((months, 30))

values, vectors = np.linalg.eigh(12 * np.cov(moves.T))
order = np.argsort(values)[::-1]
share = values[order] / values.sum()
found = np.sqrt(values[order[:2]])[:, None] * vectors[:, order[:2]].T

print("SYNTHETIC: 120 months, two hidden sources")
print("share of the first three directions: "
      + ", ".join(f"{s:.1%}" for s in share[:3]))
print("\nin points a year   volatility      drift under Q    average in history")
print("distance          true   found      true   found")
average = 12 * moves.mean(axis=0)
error = 12 * moves.std(axis=0, ddof=1) / np.sqrt(months)
sizes = np.hypot(*hidden), np.hypot(*found)
drifts = yearly_drift(hidden), yearly_drift(found)
for k in (1, 9, 19, 29):
    print(f"{tau[k]:5.1f} years{100 * sizes[0][k]:11.2f}{100 * sizes[1][k]:8.2f}"
          f"{100 * drifts[0][k]:10.2f}{100 * drifts[1][k]:8.2f}"
          f"{100 * average[k]:14.2f} ± {100 * error[k]:.2f}")

fig, ax = plt.subplots()
ax.errorbar(tau, 100 * average, yerr=200 * error, color="C4", fmt="o", ms=3,
            lw=1, label="average change in history, ± 2 errors")
ax.plot(tau, 100 * drifts[0], color="C2", label="drift under Q, true")
ax.plot(tau, 100 * drifts[1], "--", color="C1",
        label="drift under Q, from the volatility found")
ax.set_xlabel("Distance of the forward rate, years")
ax.set_ylabel("Points a year (synthetic)")
ax.set_ylim(top=1.7)
ax.legend(loc="upper left")
plt.show()`,
};

const exercise: Cell = {
  id: "16.7/exercise",
  title: "Your turn: excess_growth",
  code: String.raw`import numpy as np

def excess_growth(alpha, vols, dt):
    """Growth of each bond above the bank, on average, per year.
    alpha: drift of the forward rate of each later period.
    vols: a row for each source, a column for each period.
    Return a number for each bond (after 1, 2, ... periods)."""
    raise NotImplementedError


flat = 0.01 * np.ones((1, 4))
print(excess_growth(np.zeros(4), flat, 5.0))`,
  check: String.raw`import numpy as np
rng = np.random.default_rng(3)
vols, alpha, dt = rng.uniform(-0.01, 0.02, (2, 7)), rng.uniform(-0.002, 0.004, 7), 0.5
S, A = np.cumsum(vols, axis=1) * dt, np.cumsum(alpha) * dt
want = 0.5 * (S**2).sum(axis=0) - A
out = excess_growth(alpha.copy(), vols.copy(), dt)
expect(out is not None, "excess_growth gives nothing back. Does it end with a return line?")
out = np.asarray(out, float)
expect(out.shape == (7,), f"There are 7 bonds here, so 7 numbers must come back. Yours has the shape {out.shape}.")
def same(x):
    return bool(np.allclose(out, x, rtol=1e-9, atol=1e-14))
expect(not same(0.5 * S.sum(axis=0)**2 - A), "The two sources are independent. Square the volatility of each source first, and add then.")
expect(not same(-0.5 * (S**2).sum(axis=0) + A), "The sign is turned round. A rising forward rate makes a bond cheaper, and luck makes its average larger.")
expect(not same((S**2).sum(axis=0) - A), "The factor 1/2 of the Itô term is missing.")
expect(not same(0.5 * (np.cumsum(vols, axis=1)**2).sum(axis=0) - np.cumsum(alpha)), "The periods are dt years long. Multiply the running sums by dt.")
expect(not same(0.5 * (vols**2).sum(axis=0) - alpha), "A bond contains all periods up to its end. You need running sums over the periods.")
expect(same(want), f"For the test case the first bond should give {want[0]:.3e} and the last {want[-1]:.3e}. Yours gives {out[0]:.3e} and {out[-1]:.3e}.")`,
  solution: String.raw`import numpy as np

def excess_growth(alpha, vols, dt):
    """Growth of each bond above the bank, on average, per year.
    alpha: drift of the forward rate of each later period.
    vols: a row for each source, a column for each period.
    Return a number for each bond (after 1, 2, ... periods)."""
    bond = np.cumsum(vols, axis=1) * dt
    pull = np.cumsum(alpha) * dt
    return 0.5 * (bond**2).sum(axis=0) - pull


flat = 0.01 * np.ones((1, 4))
print(excess_growth(np.zeros(4), flat, 5.0))`,
};

export const cells = { drift, check, sensitivity, fit, exercise };
