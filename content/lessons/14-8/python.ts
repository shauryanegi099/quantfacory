import type { Cell } from "@/lib/python/types";

const smile: Cell = {
  id: "14.8/smile",
  title: "Two sets of numbers, one smile",
  prints: ["  100    19.99    20.00     7.96     7.97", "   80    22.90    22.79"],
  code: String.raw`import numpy as np

def smile(K, F, T, alpha, beta, rho, nu):
    """Hagan's formula: a volatility for each strike K."""
    k, b = np.log(K / F), 1 - beta
    m = (F * K)**(b / 2)
    z = nu / alpha * m * k
    x = np.log((np.sqrt(1 + 2 * rho * z + z**2) + z + rho) / (1 + rho))
    small = np.abs(z) < 1e-6                      # at the forward: 0 / 0
    ratio = np.where(small, 1, z / np.where(small, 1, x))
    front = alpha / (m * (1 + b**2 / 24 * k**2 + b**4 / 1920 * k**4))
    slow = (b**2 * alpha**2 / (24 * m**2) + rho * beta * nu * alpha / (4 * m)
            + (2 - 3 * rho**2) / 24 * nu**2)
    return front * ratio * (1 + slow * T)

z_grid = np.linspace(-8, 8, 4001)
bell = np.exp(-z_grid**2 / 2) / np.sqrt(2 * np.pi)

def price(K, F, T, vol, kind="call"):
    """Average payoff at expiry, for one strike and its volatility."""
    end = F * np.exp(vol * np.sqrt(T) * z_grid - vol**2 * T / 2)
    sign = 1 if kind == "call" else -1
    return np.trapezoid(np.maximum(sign * (end - K), 0) * bell, z_grid)

flat = dict(alpha=19.7, beta=0.0, rho=0.0, nu=0.40)
steep = dict(alpha=0.199, beta=1.0, rho=-1 / 6**0.5, nu=0.2 * 6**0.5)
strikes = np.array([70.0, 80, 90, 100, 110, 120, 130])
one, two = smile(strikes, 100, 1, **flat), smile(strikes, 100, 1, **steep)
print("strike   vol b=0  vol b=1  call b=0  call b=1")
for K, v, w in zip(strikes, one, two):
    print(f"{K:5.0f}{100 * v:9.2f}{100 * w:9.2f}"
          f"{price(K, 100, 1, v):9.2f}{price(K, 100, 1, w):9.2f}")`,
};

const check: Cell = {
  id: "14.8/check",
  title: "Against the model itself",
  prints: ["All passed: True"],
  code: String.raw`def futures(F, T, n, steps, seed, alpha, beta, rho, nu):
    """End prices of the model, by small steps. A price at 0 stays there."""
    rng = np.random.default_rng(seed=seed)
    dt = T / steps
    f, a = np.full(n, float(F)), np.full(n, float(alpha))
    for _ in range(steps):
        w, u = rng.standard_normal((2, n)) * np.sqrt(dt)
        f = np.where(f > 0, np.maximum(f + a * np.maximum(f, 0)**beta * w, 0), 0)
        a = a * np.exp(nu * (rho * w + np.sqrt(1 - rho**2) * u) - nu**2 * dt / 2)
    return f

passed = True
print("one year       strike  formula  simulated  error")
for name, model in (("beta 0", flat), ("beta 1", steep)):
    end = futures(100, 1, 100_000, 60, 148, **model)
    for K in (80, 100, 120):
        f = price(K, 100, 1, smile(K, 100, 1, **model))
        pay = np.maximum(end - K, 0)
        error = pay.std() / np.sqrt(len(pay))
        print(f"{name}{K:15d}{f:9.2f}{pay.mean():11.2f}{error:7.2f}")
        passed &= abs(f - pay.mean()) < 4 * error

h = 0.01                    # the forward moves; alpha stays, or follows
print("\nchange of the call at 100 per point of the forward")
for name, model in (("beta 0", flat), ("beta 1", steep)):
    row = []
    for follow in (0, 1):
        pull = follow * model["rho"] * model["nu"] / 100**model["beta"]
        up, down = [price(100, 100 + s, 1, smile(100, 100 + s, 1, **{
            **model, "alpha": model["alpha"] + pull * s})) for s in (h, -h)]
        row.append((up - down) / (2 * h))
    print(f"{name}: alpha stays {row[0]:.3f}, alpha follows {row[1]:.3f}")
print("All passed:", bool(passed))`,
};

const sensitivity: Cell = {
  id: "14.8/sensitivity",
  title: "Low strikes and long times",
  prints: ["years", "-2304"],
  code: String.raw`import matplotlib.pyplot as plt

# An interest rate in percentage points, 3 today
rate = dict(alpha=0.25 * 3**0.5, beta=0.5, rho=-0.3, nu=0.35)

def puts(lines, T):
    v = smile(lines, 3.0, T, **rate)
    return np.array([price(K, 3.0, T, s, "put") for K, s in zip(lines, v)])

print("butterfly paying up to 250,000 around a strike, from the formula")
print("years " + "".join(f"{K:9.2f}" for K in (0.5, 0.75, 1.0, 2.0, 3.0)))
for T in (1, 2, 5, 10, 20):
    row = []
    for K in (0.5, 0.75, 1.0, 2.0, 3.0):
        left, middle, right = puts(np.array([K - 0.25, K, K + 0.25]), T)
        row.append(1e6 * (left - 2 * middle + right))
    print(f"{T:5d} " + "".join(f"{x:9.0f}" for x in row))

lines = np.arange(0.05, 3.11, 0.05)
chance = np.gradient(puts(lines, 10), lines)      # slope of the put price
end = futures(3.0, 10, 40_000, 200, 148, **rate)
print("\nten years, chance to end below: formula, counted")
for K in (0.1, 0.25, 0.5, 1.0, 2.0, 3.0):
    print(f"{K:5.2f}{np.interp(K, lines, chance):9.1%}{np.mean(end < K):9.1%}")

fig, ax = plt.subplots()
ax.plot(lines, 100 * chance, color="C1", label="from Hagan's formula")
ax.plot(lines, [100 * np.mean(end < K) for K in lines], color="C2",
        label="simulated rates")
ax.set_xlim(0, 3.05)
ax.set_xlabel("Line, % interest")
ax.set_ylabel("Chance to end below, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "14.8/fit",
  title: "Which beta made these data?",
  prints: ["SYNTHETIC", "twice the slope"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC: three-month options and a year of days, made with beta = 0.5
made = dict(alpha=2.0, beta=0.5, rho=-0.23, nu=0.436)
rng = np.random.default_rng(seed=814)
K = np.arange(80.0, 121.0, 5.0)
seen = smile(K, 100, 0.25, **made) + 0.001 * rng.standard_normal(len(K))

k = np.log(K / 100)
bend, slope, level = np.polyfit(k, seen, 2)       # a parabola in k
print(f"SYNTHETIC smile: level {level:.3f}, slope {slope:.3f}, bend {bend:.3f}")

for beta in (0.0, 0.5, 1.0):
    lean = 2 * slope / level + 1 - beta           # this is rho * nu / level
    ratio = np.sqrt((12 * bend / level - (1 - beta)**2 + 3 * lean**2) / 2)
    p = dict(alpha=level * 100**(1 - beta), beta=beta, rho=lean / ratio,
             nu=ratio * level)
    miss = 100 * np.sqrt(np.mean((smile(K, 100, 0.25, **p) - seen)**2))
    own = p["nu"] * np.sqrt(1 - p["rho"]**2)
    print(f"beta {beta:.1f}: rho {p['rho']:+.2f}, nu {p['nu']:.2f}, "
          f"typical miss {miss:.2f} points, luck of its own {own:.2f}")

# How did the level move on the days on which the forward moved?
w, u = rng.standard_normal((2, 250)) / np.sqrt(250)
move = 0.2 * w                                    # forward, relative
size = made["nu"] * (made["rho"] * w + np.sqrt(1 - made["rho"]**2) * u)
change = size - 0.5 * move                        # level, relative
b = np.sum(move * change) / np.sum(move**2)
rest = change - b * move
error = rest.std() / np.sqrt(np.sum(move**2))
print(f"\nlevel per 1% of the forward: {b:.2f}% +- {error:.2f}")
print(f"twice the slope of the smile: {2 * slope / level:.2f}")
own = rest.std() * np.sqrt(250)
print(f"luck of its own, from the days: {own:.2f} +- {own / np.sqrt(500):.2f}")

fig, ax = plt.subplots()
ax.scatter(100 * move, 100 * change, s=14, color="C0", label="one day")
line = np.array([-3.5, 3.5])
ax.plot(line, 2 * slope / level * line, color="C2",
        label="twice the slope of the smile")
ax.set_xlabel("Forward, change in %")
ax.set_ylabel("Volatility at the forward, change in %")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "14.8/exercise",
  title: "Your turn: where does the formula become safe?",
  code: String.raw`import numpy as np

def safe_from(strikes, vols, F, T):
    """The lowest strike from which on butterflies cost 0 or more.

    strikes: rising, all the same distance apart
    vols:    one volatility for each strike
    F, T:    forward price and years to expiry (no interest)

    A butterfly belongs to its middle strike. The first and the
    last strike have none. Give back the lowest middle strike such
    that it and all middle strikes above it are fine, or nan if
    even the highest one fails.
    """
    raise NotImplementedError


K = np.arange(0.25, 3.01, 0.25)
v = np.array([0.685, 0.564, 0.493, 0.442, 0.403, 0.372,
              0.346, 0.324, 0.306, 0.291, 0.277, 0.266])
print(safe_from(K, v, 3.0, 10.0))`,
  check: String.raw`import numpy as np
def ref(K, v, F, T):
    z = np.linspace(-8, 8, 4001); bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    p = np.array([np.trapezoid(np.maximum(k - F * np.exp(s * np.sqrt(T) * z - s**2 * T / 2), 0) * bell, z) for k, s in zip(K, v)])
    return p[:-2] - 2 * p[1:-1] + p[2:]
K = np.arange(50., 151., 10.); level = np.full(11, 0.2)
out = safe_from(K, level, 100.0, 1.0)
expect(out is not None, "safe_from gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "Give back one strike.")
out = float(np.ravel(out)[0])
expect(not close(out, 50.0, 1e-9), "The first strike has no neighbour on its left, so it has no butterfly. The lowest middle strike is the second one.")
expect(close(out, 60.0, 1e-9), f"A flat smile is fine everywhere, so the answer is the second strike, 60. Yours is {out}.")
v = level.copy(); v[2] = 0.35; q = ref(K, v, 100.0, 1.0); bad = np.where(q < 0)[0]; true = K[1:-1][bad[-1] + 1]
out = float(np.ravel(safe_from(K, v, 100.0, 1.0))[0])
expect(not close(out, K[1:-1][np.where(q >= 0)[0][0]], 1e-9), "You stop at the first butterfly that is fine. A bad one may come after it. Look for the last bad one, and take the next strike.")
expect(close(out, true, 1e-9), f"With one volatility too high at 70, the butterflies around 70 fail. It is fine from {true:.0f} on. Yours is {out}.")
v = level.copy(); v[-2] = 0.35
out = float(np.ravel(safe_from(K, v, 100.0, 1.0))[0])
expect(np.isnan(out), "If the highest butterfly is negative, no strike is safe. Give back nan.")`,
  solution: String.raw`import numpy as np

def safe_from(strikes, vols, F, T):
    """The lowest strike from which on all butterflies cost 0 or more."""
    z = np.linspace(-8, 8, 4001)
    bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    prices = []
    for K, v in zip(strikes, vols):
        end = F * np.exp(v * np.sqrt(T) * z - v**2 * T / 2)
        prices.append(np.trapezoid(np.maximum(K - end, 0) * bell, z))
    p = np.array(prices)
    fly = p[:-2] - 2 * p[1:-1] + p[2:]
    middle = np.asarray(strikes)[1:-1]
    bad = np.flatnonzero(fly < 0)
    if len(bad) == 0:
        return float(middle[0])
    if bad[-1] == len(middle) - 1:
        return float("nan")
    return float(middle[bad[-1] + 1])            # the one after the last bad one


K = np.arange(0.25, 3.01, 0.25)
v = np.array([0.685, 0.564, 0.493, 0.442, 0.403, 0.372,
              0.346, 0.324, 0.306, 0.291, 0.277, 0.266])
print(safe_from(K, v, 3.0, 10.0))`,
};

export const cells = { smile, check, sensitivity, fit, exercise };
