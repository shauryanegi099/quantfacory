import type { Cell } from "@/lib/python/types";

const bonds: Cell = {
  id: "16.5/bonds",
  title: "Two models, two price curves",
  prints: ["0.834287", "0.835234"],
  code: String.raw`import numpy as np

r0, kappa, theta = 0.03, 0.5, 0.04     # rate today, pull, level under Q
sigma = 0.01                           # Vasicek: luck of constant size
xi = 0.10                              # CIR: luck goes with sqrt(r)

def vasicek(r, tau, kappa, theta, sigma):
    """Price of 1 paid after tau years, when the short rate is r."""
    B = (1 - np.exp(-kappa * tau)) / kappa
    A = ((theta - sigma**2 / (2 * kappa**2)) * (B - tau)
         - sigma**2 * B**2 / (4 * kappa))
    return np.exp(A - B * r)

def cir(r, tau, kappa, theta, xi):
    """The same for the square-root rate."""
    g = np.sqrt(kappa**2 + 2 * xi**2)
    grow = np.exp(g * tau) - 1
    bottom = (g + kappa) * grow + 2 * g
    B = 2 * grow / bottom
    A = (2 * kappa * theta / xi**2
         * np.log(2 * g * np.exp((kappa + g) * tau / 2) / bottom))
    return np.exp(A - B * r)

print("years   Vasicek       CIR    zero rates, %")
for tau in (1, 2, 5, 10, 30):
    p = np.array([vasicek(r0, tau, kappa, theta, sigma),
                  cir(r0, tau, kappa, theta, xi)])
    z = -100 * np.log(p) / tau
    print(f"{tau:5d}{p[0]:10.6f}{p[1]:10.6f}{z[0]:9.3f}{z[1]:8.3f}")

print("\nLimit of the zero rate, %:",
      round(100 * (theta - sigma**2 / (2 * kappa**2)), 3),
      round(100 * 2 * kappa * theta
            / (kappa + np.sqrt(kappa**2 + 2 * xi**2)), 3))`,
};

const check: Cell = {
  id: "16.5/check",
  title: "Three roads to the five-year price",
  prints: ["formula", "equation", "simulation"],
  code: String.raw`from scipy.linalg import solve_banded

def by_equation(var, low, high, T=5.0, J=400, N=400):
    """Crank-Nicolson for P_t + kappa (theta - r) P_r + var(r)/2 P_rr = r P."""
    r = np.linspace(low, high, J + 1)
    h, dt = r[1] - r[0], T / N
    drift, half = kappa * (theta - r), var(r) / (2 * h**2)
    down, up = half - drift / (2 * h), half + drift / (2 * h)
    mid = -2 * half - r
    down[0], mid[0], up[0] = 0, -drift[0] / h - r[0], drift[0] / h    # edges:
    down[-1], mid[-1], up[-1] = -drift[-1] / h, drift[-1] / h - r[-1], 0
    left = np.zeros((3, J + 1))                       # slope taken inwards
    left[0, 1:], left[1] = -dt / 2 * up[:-1], 1 - dt / 2 * mid
    left[2, :-1] = -dt / 2 * down[1:]
    P = np.ones(J + 1)                                # worth 1 at the end
    for _ in range(N):
        right = P * (1 + dt / 2 * mid)
        right[:-1] += dt / 2 * up[:-1] * P[1:]
        right[1:] += dt / 2 * down[1:] * P[:-1]
        P = solve_banded((1, 1), left, right)
    return np.interp(r0, r, P)

def by_simulation(step, T=5.0, n=40_000, m=60):
    """Average of exp(-area under the path), months as steps."""
    r, area = np.full(n, r0), np.zeros(n)
    for _ in range(m):
        new = step(r, T / m)
        area += (r + new) / 2 * T / m
        r = new
    value = np.exp(-area)
    return value.mean(), value.std(ddof=1) / np.sqrt(n)

def vasicek_step(r, dt):
    """Exact: normal around the level it is pulled to."""
    keep = np.exp(-kappa * dt)
    sd = sigma * np.sqrt((1 - keep**2) / (2 * kappa))
    return theta + (r - theta) * keep + sd * rng.standard_normal(r.size)

def cir_step(r, dt):
    """Exact: c times a noncentral chi-square number (lesson 8.4)."""
    keep = np.exp(-kappa * dt)
    c = xi**2 * (1 - keep) / (4 * kappa)
    return c * rng.noncentral_chisquare(4 * kappa * theta / xi**2, r * keep / c)

rng = np.random.default_rng(seed=41)
rows = {
    "Vasicek": (vasicek(r0, 5, kappa, theta, sigma),
                by_equation(lambda r: sigma**2 + 0 * r, -0.12, 0.18),
                by_simulation(vasicek_step)),
    "CIR": (cir(r0, 5, kappa, theta, xi),
            by_equation(lambda r: xi**2 * r, 0.0, 0.30),
            by_simulation(cir_step)),
}
print("            formula  equation  simulation   +/-       z")
for name, (exact, grid, (mean, se)) in rows.items():
    print(f"{name:9s}{exact:10.6f}{grid:10.6f}{mean:12.6f}{se:10.6f}"
          f"{(mean - exact) / se:6.1f}")`,
};

const sensitivity: Cell = {
  id: "16.5/sensitivity",
  title: "What moves the curve, and what the floor costs",
  prints: ["Rates move by", "An account that never charges"],
  code: String.raw`def zero(tau, r=0.03, k=0.5, level=0.04, s=0.01):
    return -10_000 * np.log(vasicek(r, tau, k, level, s)) / tau

print("Rates move by, basis points      2y    10y    30y")
changes = {"short rate +1 point": dict(r=0.04),
           "level +1 point": dict(level=0.05),
           "luck 1% -> 2%": dict(s=0.02),
           "pull 0.5 -> 0.25": dict(k=0.25)}
for name, change in changes.items():
    move = [zero(t, **change) - zero(t) for t in (2, 10, 30)]
    print(f"{name:28s}" + "".join(f"{v:7.1f}" for v in move))

# An account over five years pays the short rate, but never less than zero.
# Cost of that promise: the average of the discounted amounts max(-r, 0).
def promise(step, start, T=5.0, n=20_000, m=60):
    r, area, paid = np.full(n, start), np.zeros(n), np.zeros(n)
    dt = T / m
    for _ in range(m):
        new = step(r, dt)
        paid += dt / 2 * np.exp(-area) * np.maximum(-r, 0)
        area += (r + new) / 2 * dt
        paid += dt / 2 * np.exp(-area) * np.maximum(-new, 0)
        r = new
    return 100 * paid.mean(), 100 * paid.std(ddof=1) / np.sqrt(n)

rng = np.random.default_rng(seed=165)
saved = theta, xi
print("\nAn account that never charges: cost today for each 100")
print("level and start     Vasicek       +/-       CIR")
for theta in (0.01, 0.02, 0.03):
    xi = sigma / np.sqrt(theta)          # the same luck at the usual level
    (a, se), (b, _) = promise(vasicek_step, theta), promise(cir_step, theta)
    print(f"{theta:15.0%}{a:12.4f}{se:10.4f}{b:10.4f}")
theta, xi = saved`,
};

const fit: Cell = {
  id: "16.5/fit",
  title: "Does the luck depend on the level?",
  prints: ["SYNTHETIC"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC months, not a real market: 20 years from each model.
rng = np.random.default_rng(seed=516)
dt, months = 1 / 12, 240

def history(step):
    r = np.array([theta])
    path = [theta]
    for _ in range(months):
        r = step(r, dt)
        path.append(r[0])
    return np.array(path)

def line(x, y):
    """Least squares line: slope and its standard error."""
    x = x - x.mean()
    slope = (x @ y) / (x @ x)
    rest = y - y.mean() - slope * x
    return slope, np.sqrt(rest @ rest / (len(x) - 2) / (x @ x))

print("SYNTHETIC: 20 years of months, true pull 0.5")
print("truth      pull   +/-   slope of variance   +/-   (CIR: 1.00)")
fig, axes = plt.subplots(1, 2, sharey=True)
for ax, (name, step) in zip(axes, (("Vasicek", vasicek_step), ("CIR", cir_step))):
    path = history(step)
    before, move = path[:-1], np.diff(path)
    b, se_b = line(before, move)
    pull = -np.log(1 + b) / dt
    surprise = move - move.mean() - b * (before - before.mean())
    s, se_s = line(before, surprise**2 / dt / xi**2)
    print(f"{name:8s}{pull:7.2f}{se_b / dt:6.2f}{s:14.2f}{se_s:12.2f}")
    ax.scatter(100 * before, 100 * surprise, s=8, alpha=0.6,
               color="C1" if name == "Vasicek" else "C0")
    ax.set_title(name)
    ax.set_xlabel("Rate before the month, %")
axes[0].set_ylabel("Surprise of the month, points (synthetic)")
plt.show()`,
};

const exercise: Cell = {
  id: "16.5/exercise",
  title: "Your turn: hedge_ratio",
  code: String.raw`import numpy as np

def hedge_ratio(r, kappa, theta, sigma, long, short):
    """How many zero-coupon bonds over 'short' years must be sold against one
    zero-coupon bond over 'long' years, so that a small move of the short rate
    changes nothing? Use the Vasicek model."""
    raise NotImplementedError


print(round(hedge_ratio(0.04, 0.5, 0.04, 0.01, 10, 2), 3))`,
  check: String.raw`import numpy as np
def _p(r, tau, k, th, s):
    B = (1 - np.exp(-k * tau)) / k
    return np.exp((th - s**2 / (2 * k**2)) * (B - tau) - s**2 * B**2 / (4 * k) - B * r)
r, k, th, s, a, b = 0.025, 0.3, 0.045, 0.012, 8.0, 3.0
Ba, Bb = (1 - np.exp(-k * a)) / k, (1 - np.exp(-k * b)) / k
want = _p(r, a, k, th, s) * Ba / (_p(r, b, k, th, s) * Bb)
out = hedge_ratio(r, k, th, s, a, b)
expect(out is not None, "hedge_ratio gives nothing back. Does it end with a return line?")
out = float(np.squeeze(out))
expect(not close(out, -want, 1e-6), "The size is right. Give the number of bonds that are sold, as a positive number.")
expect(not close(out, 1 / want, 1e-6), "This is the ratio turned around: long bonds for each short one.")
expect(not close(out, Ba / Bb, 1e-6), "You compared B only. A bond changes by B times its price, and the two prices differ.")
expect(not close(out, _p(r, a, k, th, s) * a / (_p(r, b, k, th, s) * b), 1e-6), "That is the DV01 hedge of lesson 16.3. It assumes that both rates move by the same amount. In this model use B in place of the years.")
expect(close(out, want, 1e-6), f"For bonds over 8 and 3 years the ratio is {want:.5f}. Yours is {out:.5f}.")
h = 1e-5
gain = lambda x: _p(x, a, k, th, s) - out * _p(x, b, k, th, s)
expect(abs(gain(r + h) - gain(r - h)) / (2 * h) < 1e-6, "A small move of the short rate still changes the value.")`,
  solution: String.raw`import numpy as np

def hedge_ratio(r, kappa, theta, sigma, long, short):
    """How many zero-coupon bonds over 'short' years must be sold against one
    zero-coupon bond over 'long' years, so that a small move of the short rate
    changes nothing? Use the Vasicek model."""
    def slope(tau):
        B = (1 - np.exp(-kappa * tau)) / kappa
        A = ((theta - sigma**2 / (2 * kappa**2)) * (B - tau)
             - sigma**2 * B**2 / (4 * kappa))
        return B * np.exp(A - B * r)
    return slope(long) / slope(short)


print(round(hedge_ratio(0.04, 0.5, 0.04, 0.01, 10, 2), 3))`,
};

export const cells = { bonds, check, sensitivity, fit, exercise };
