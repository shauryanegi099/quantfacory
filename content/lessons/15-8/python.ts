import type { Cell } from "@/lib/python/types";

const waves: Cell = {
  id: "15.8/waves",
  title: "A put from standing waves",
  prints: ["8     0.972559", "64     1.070171", "128     1.070251"],
  code: String.raw`import numpy as np

def phi(u, T, v0=0.04, kappa=2.0, theta=0.04, xi=0.6, rho=-0.7):
    """Heston's characteristic function of X = log(price at expiry / forward)."""
    u = np.asarray(u, complex)
    b = kappa - rho * xi * 1j * u
    d = np.sqrt(b**2 + xi**2 * (u**2 + 1j * u))
    g = (b - d) / (b + d)
    end = np.exp(-d * T)
    B = (b - d) / xi**2 * (1 - end) / (1 - g * end)
    A = (b - d) * T - 2 * np.log((1 - g * end) / (1 - g))
    return np.exp(kappa * theta / xi**2 * A + B * v0)

def cos_put(K, half, N, phi_T, F=100.0):
    """Put on a forward price F, not discounted: N waves on a range of +- half."""
    a, b, k = -half, half, min(np.log(K / F), half)
    u = np.arange(N) * np.pi / (b - a)
    height = 2 / (b - a) * np.real(phi_T(u) * np.exp(-1j * u * a))
    height[0] /= 2                                   # the first wave counts half
    safe = np.where(u > 0, u, 1)
    flat = np.where(u > 0, np.sin(u * (k - a)) / safe, k - a)
    grow = np.exp(k) * (np.cos(u * (k - a)) + u * np.sin(u * (k - a))) - np.exp(a)
    return float(height @ (K * flat - F * grow / (1 + u**2)))

T = 0.25
typical = 0.2 * np.sqrt(T)                           # a typical move until expiry
print("put 90, three months, range +- 12 typical moves")
print("waves     price")
for N in (8, 16, 32, 64, 128, 256):
    print(f"{N:>5}{cos_put(90, 12 * typical, N, lambda u: phi(u, T)):13.6f}")`,
};

const damping: Cell = {
  id: "15.8/damping",
  title: "A damping that is not allowed",
  prints: ["With waves: 4.6902", "4.0      4.6902", "5.0      0.7879", "6.0      0.5588"],
  code: String.raw`def carr_madan(K, alpha, phi_T, F=100.0, reach=200.0, n=20_000):
    """Call on a forward price F, not discounted, by the damped integral."""
    k, du = np.log(K / F), reach / n
    u = (np.arange(n) + 0.5) * du
    psi = phi_T(u - 1j * (alpha + 1)) / ((alpha + 1j * u) * (alpha + 1 + 1j * u))
    total = np.real(np.exp(-1j * u * k) * psi).sum() * du
    return F * np.exp(-alpha * k) / np.pi * total

# One year, and a variance that rises with the price
model = lambda u: phi(u, 1.0, rho=0.7)
wide = 12 * 0.2
known = cos_put(110, wide, 1024, model) + 100 - 110          # call = put + F - K
print(f"call 110, one year, correlation +0.7. With waves: {known:.4f}")
print("alpha    price from the damped integral")
for alpha in (0.25, 0.75, 1.5, 3.0, 4.0, 5.0, 6.0, 8.0):
    print(f"{alpha:>5}{carr_madan(110, alpha, model):12.4f}")`,
};

const check: Cell = {
  id: "15.8/check",
  title: "Two roads, one price",
  prints: ["average price / forward: 1.000000000000", "9 strikes: 1.0e-06", "one-year call 10.3942", "All passed: True"],
  code: String.raw`ok, T = [], 0.25
model = lambda u: phi(u, T)
print(f"average of 1:           {phi(0.0, T).real:.12f}")
print(f"average price / forward: {phi(-1j, T).real:.12f}")
ok += [abs(phi(0.0, T) - 1) < 1e-12, abs(phi(-1j, T) - 1) < 1e-12]

# The same strikes by both methods, call = put + F - K
strikes = np.arange(80, 121, 5)
by_waves = np.array([cos_put(K, 1.2, 256, model) + 100 - K for K in strikes])
damped = np.array([carr_madan(K, 1.5, model) for K in strikes])
gap = np.abs(by_waves - damped).max()
ok.append(gap < 1e-4)
print(f"largest gap between the two methods, 9 strikes: {gap:.1e}")

# 10.3942: the price in this site's tested library, 5% interest, one year
D, F = np.exp(-0.05), 100 * np.exp(0.05)
year = lambda u: phi(u, 1.0, xi=0.3)
price = D * (cos_put(100, 2.4, 256, year, F=F) + F - 100)
ok.append(abs(price - 10.3942) < 1e-4)
print(f"one-year call {price:.4f}, known 10.3942")

# Prices must fall with the strike, and bend upwards (no butterfly below zero)
ok += [np.all(np.diff(by_waves) < 0), np.all(np.diff(by_waves, 2) > 0)]
print("All passed:", all(ok))`,
};

const race: Cell = {
  id: "15.8/race",
  title: "Waves against simulation",
  prints: ["100000    1.084          0.0116", "64     1.070171     8.1e-05", "128     1.070251     1.0e-06"],
  code: String.raw`import matplotlib.pyplot as plt

def simulate(rng, n, T, steps=25):
    """The same Heston share by small steps, with the debt remembered (14.7)."""
    dt, x, v = T / steps, np.zeros(n), np.full(n, 0.04)
    for _ in range(steps):
        z1, z2 = rng.normal(size=(2, n))
        up = np.maximum(v, 0)
        root = np.sqrt(up * dt)
        x += -up / 2 * dt + root * z1
        v += 2 * (0.04 - up) * dt + 0.6 * root * (-0.7 * z1 + np.sqrt(0.51) * z2)
    return 100 * np.exp(x)

T, half = 0.25, 1.2
model = lambda u: phi(u, T)
exact = cos_put(90, 2.0, 2048, model)
pays = np.maximum(90 - simulate(np.random.default_rng(seed=158), 100_000, T), 0)
spread = pays.std()
sizes = np.array([100, 1000, 10_000, 100_000])
N = np.array([8, 16, 24, 32, 48, 64, 96, 128])
errors = [abs(cos_put(90, half, n, model) - exact) for n in N]
print(f"put 90, three months. Exact {exact:.6f}")
print("futures    price      typical error")
for n in sizes:
    print(f"{n:>7}{pays[:n].mean():9.3f}{spread / np.sqrt(n):16.4f}")
print("waves      price      error")
for n, e in zip(N, errors):
    print(f"{n:>5}{cos_put(90, half, n, model):13.6f}{e:12.1e}")

fig, ax = plt.subplots(figsize=(7, 3.6))
many = np.logspace(1, 7, 50)
ax.loglog(many, spread / np.sqrt(many), color="C2",
          label="simulation, typical error")
ax.loglog(sizes, [abs(pays[:n].mean() - exact) for n in sizes], "o", color="C1",
          label="simulation, this run")
ax.loglog(N, errors, "o-", color="C0", label="waves")
ax.set_xlabel("Futures, or waves")
ax.set_ylabel("Error of the price")
ax.legend()
plt.show()`,
};

const sensitivity: Cell = {
  id: "15.8/sensitivity",
  title: "Two dials: the range and the number of waves",
  prints: ["+- 3   -18.35   -18.35   -18.35   -18.35", "+- 48   -11.24    -6.49    -0.01", "+- 12    -7.15    -7.69    -6.35    -6.37", "+- 48    56.19   -42.58    -1.91     0.04"],
  code: String.raw`def gamma_clock(u, T, sigma=0.2, nu=0.2, drift=-0.2):
    """Variance gamma: a Brownian motion on a random clock that jumps."""
    u = np.asarray(u, complex)
    w = np.log(1 - drift * nu - sigma**2 * nu / 2) / nu
    inside = 1 - 1j * u * drift * nu + sigma**2 * nu * u**2 / 2
    return np.exp(1j * u * w * T) * inside ** (-T / nu)

def table(model, T, title, counts=(32, 64, 256, 1024)):
    move = 0.2 * np.sqrt(T)
    exact = cos_put(90, 3.0, 2**15, model)
    print(f"{title}: put 90 costs {exact:.4f}. Errors in %")
    print("range, typical moves   " + "".join(f"{n:>9}" for n in counts), "waves")
    for L in (3, 6, 12, 24, 48):
        row = [100 * (cos_put(90, L * move, n, model) / exact - 1)
               for n in counts]
        print(f"{'+- ' + str(L):>23}" + "".join(f"{e:9.2f}" for e in row))
    print()

week = 7 / 365
table(lambda u: phi(u, 0.25), 0.25, "Heston, three months")
table(lambda u: gamma_clock(u, week), week, "Variance gamma, one week")`,
};

const fit: Cell = {
  id: "15.8/fit",
  title: "A likelihood without a formula for the density",
  prints: ["volatility 1.11% a day, best nu 0.7", "bell curve -2290, with nu -2205", "seen 9, with nu 9.0, bell curve 2.0", "correlation: 0.14"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np

def day_model(u, sigma, nu):
    """Characteristic function of a daily return in %, variance gamma."""
    return (1 + sigma**2 * nu * u**2 / 2) ** (-1 / nu)

def density(x, sigma, nu, half=25.0, N=400):
    u = np.arange(N) * np.pi / (2 * half)
    height = np.real(day_model(u, sigma, nu) * np.exp(1j * u * half)) / half
    height[0] /= 2
    return np.cos(np.outer(x + half, u)) @ height

# SYNTHETIC record: 1,500 days. Volatility 0.7% or 1.6% a day, in long spells
rng = np.random.default_rng(seed=21)
wild = np.zeros(1500, bool)
for t in range(1, 1500):
    wild[t] = wild[t - 1] ^ (rng.random() < 0.02)
r = np.where(wild, 1.6, 0.7) * rng.normal(size=1500)

sigma = r.std()
nus = np.arange(0.2, 2.01, 0.1)
fit = [np.log(np.maximum(density(r, sigma, nu), 1e-300)).sum() for nu in nus]
nu = nus[int(np.argmax(fit))]
bell = (-r**2 / (2 * sigma**2) - np.log(sigma * np.sqrt(2 * np.pi))).sum()
print(f"SYNTHETIC record: volatility {sigma:.2f}% a day, best nu {nu:.1f}")
print(f"log likelihood: bell curve {bell:.0f}, with nu {max(fit):.0f}")
grid = np.linspace(-20, -3 * sigma, 4000)
tail = density(grid, sigma, nu).sum() * (grid[1] - grid[0])
print(f"days below -3 spreads: seen {(r < -3 * sigma).sum()}, with nu "
      f"{1500 * tail:.1f}, bell curve {1500 * 0.00135:.1f}")
a = r**2 - (r**2).mean()
link = (a[1:] * a[:-1]).mean() / (a**2).mean()
print(f"squares, day to day correlation: {link:.2f}, in the model 0")

x = np.linspace(-6, 6, 300)
fig, ax = plt.subplots(figsize=(7, 3.6))
ax.hist(r, bins=60, range=(-6, 6), density=True, color="C4", alpha=0.45,
        label="1,500 days")
ax.plot(x, density(x, sigma, nu), color="C1", lw=2, label="from waves")
ax.plot(x, np.exp(-x**2 / (2 * sigma**2)) / (sigma * np.sqrt(2 * np.pi)),
        color="C0", lw=2, label="bell curve")
ax.set_yscale("log")
ax.set_ylim(1e-4, 1)
ax.set_xlabel("Daily return, %")
ax.legend()
plt.show()`,
};

const shape: Cell = {
  id: "15.8/shape",
  title: "Your turn: density_from_waves",
  code: String.raw`import numpy as np

def density_from_waves(x, phi, a, b, N):
    """The density at the points x, rebuilt from N standing waves on [a, b].

    phi:  the characteristic function, works on arrays
    Wave j has the speed u_j = j pi / (b - a), for j = 0, 1, ..., N - 1.
    Its height is 2 / (b - a) times the real part of phi(u_j) exp(-i u_j a),
    and the first wave counts half.
    """
    raise NotImplementedError

bell = lambda u: np.exp(-u**2 / 2)
print(density_from_waves(np.array([0.0, 1.0]), bell, -10, 10, 64))`,
  check: String.raw`bell = lambda u: np.exp(-np.asarray(u) ** 2 / 2)
x = np.array([-1.5, 0.0, 0.4, 2.0])
want = np.exp(-x**2 / 2) / np.sqrt(2 * np.pi)
got = np.asarray(density_from_waves(x, bell, -10, 10, 64), float)
expect(got.shape == x.shape, "Give back one density for each point in x.")
expect(np.isfinite(got).all(), "Something is not finite. Check the wave with j = 0.")
expect(abs((got - want).mean() - 0.05) > 1e-3, "The first wave counts half.")
expect(abs(got[1] - want[1]) < 1e-6, "The density at 0 is wrong. Check the height of a wave: 2 / (b - a) times the real part of phi(u_j) exp(-i u_j a).")
expect(np.abs(got - want).max() < 1e-6, "The top is right, the sides are not. Look at cos(u_j (x - a)).")
lop = lambda u: 1 / (1 - 1j * np.asarray(u) * 0.5)
y = np.array([0.5, 1.0, 2.0])
got = np.asarray(density_from_waves(y, lop, -4, 12, 6000), float)
expect(np.abs(got - 2 * np.exp(-2 * y)).max() < 5e-3, "It works for a symmetric density and not for a lopsided one. Multiply by exp(-i u a) first, then take the real part.")
few = np.asarray(density_from_waves(np.array([1.0]), bell, -8, 12, 3), float)
expect(abs(few[0] - 0.12801213) < 1e-7, "With N = 3 there must be exactly three waves: j = 0, 1, 2.")`,
  solution: String.raw`import numpy as np

def density_from_waves(x, phi, a, b, N):
    u = np.arange(N) * np.pi / (b - a)
    height = 2 / (b - a) * np.real(phi(u) * np.exp(-1j * u * a))
    height[0] /= 2
    return np.cos(np.outer(np.asarray(x) - a, u)) @ height

bell = lambda u: np.exp(-u**2 / 2)
print(density_from_waves(np.array([0.0, 1.0]), bell, -10, 10, 64))`,
};

export const cells = { waves, damping, check, race, sensitivity, fit, shape };
