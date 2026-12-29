import type { Cell } from "@/lib/python/types";

const market: Cell = {
  id: "14.7/market",
  title: "A share with a restless volatility",
  prints: ["100.01     0.72 ± 0.01     0.96 ± 0.02", "100.01     1.06 ± 0.02     0.37 ± 0.01"],
  code: String.raw`import numpy as np

V0, KAPPA, THETA, XI, RHO = 0.04, 2.0, 0.04, 0.6, -0.7

def heston(rng, n, T, steps, v0=V0, kappa=KAPPA, theta=THETA, xi=XI, rho=RHO):
    """Price at expiry (forward price 100) and last variance, n futures."""
    dt = T / steps
    x, v = np.zeros(n), np.full(n, v0)
    for _ in range(steps):
        z1, z2 = rng.normal(size=(2, n))
        up = np.maximum(v, 0)                       # the root needs v >= 0
        root = np.sqrt(up * dt)
        x += -up / 2 * dt + root * z1
        v += kappa * (theta - up) * dt \
            + xi * root * (rho * z1 + np.sqrt(1 - rho**2) * z2)
    return 100 * np.exp(x), np.maximum(v, 0)

def value(pays):
    """Average payoff, and twice its standard error."""
    return pays.mean(), 2 * pays.std() / np.sqrt(len(pays))

T, n = 0.25, 100_000
rng = np.random.default_rng(seed=147)
ends, last = heston(rng, n, T, 50)
fixed = 100 * np.exp(-0.02 * T + 0.2 * np.sqrt(T) * rng.normal(size=n))
print("three months, forward price 100      average   put 90        call 110")
for name, e in (("volatility fixed at 20%", fixed), ("volatility random", ends)):
    p, c = value(np.maximum(90 - e, 0)), value(np.maximum(e - 110, 0))
    print(f"{name:<35}{e.mean():8.2f}{p[0]:9.2f} ± {p[1]:.2f}"
          f"{c[0]:9.2f} ± {c[1]:.2f}")`,
};

const tilt: Cell = {
  id: "14.7/tilt",
  title: "One number turns the smile over",
  prints: ["-0.7     1.05       0.38               28.1% / 9.8%", "0.0     0.71       0.98               18.8% / 18.5%", "0.7     0.26       1.41               10.2% / 28.6%"],
  code: String.raw`import matplotlib.pyplot as plt

T = 0.25
fig, axes = plt.subplots(1, 3, figsize=(9, 3.4), sharey=True)
print("correlation   put 90   call 110   volatility after a fall / rise over 5%")
for ax, rho, color in zip(axes, (-0.7, 0.0, 0.7), ("C1", "C4", "C0")):
    ends, last = heston(np.random.default_rng(seed=2), 60_000, T, 40, rho=rho)
    vol = 100 * np.sqrt(last)
    put, call = np.maximum(90 - ends, 0).mean(), np.maximum(ends - 110, 0).mean()
    down, up = vol[ends < 95].mean(), vol[ends > 105].mean()
    print(f"{rho:>11}{put:9.2f}{call:11.2f}{down:19.1f}% / {up:.1f}%")
    ax.plot(ends[:1500] - 100, vol[:1500], ".", ms=3, color=color)
    ax.set_xlim(-35, 35)
    ax.set_title(f"correlation {rho}")
    ax.set_xlabel("Price change, %")
axes[0].set_ylabel("Volatility after 3 months, %")
plt.tight_layout()
plt.show()`,
};

const check: Cell = {
  id: "14.7/check",
  title: "Four things that are known",
  prints: ["0.0706  known    0.0703", "0.657+0.084j       0.657+0.084j", "10.4197  known   10.3942", "All passed: True"],
  code: String.raw`def phi(u, T, v0=V0, kappa=KAPPA, theta=THETA, xi=XI, rho=RHO):
    """E[exp(iu X)] for X = log(price at expiry / forward price)."""
    b = kappa - rho * xi * 1j * u
    d = np.sqrt(b**2 + xi**2 * (u**2 + 1j * u))
    g = (b - d) / (b + d)
    end = np.exp(-d * T)
    B = (b - d) / xi**2 * (1 - end) / (1 - g * end)
    A = (b - d) * T - 2 * np.log((1 - g * end) / (1 - g))
    A = kappa * theta / xi**2 * A
    return np.exp(A + B * v0)

n, T, ok = 100_000, 0.25, []
ends, last = heston(np.random.default_rng(seed=11), n, T, 50, v0=0.09)
mean = 0.04 + (0.09 - 0.04) * np.exp(-2 * T)
for name, x, known in (("average price", ends, 100),
                       ("average variance", last, mean)):
    error = x.std() / np.sqrt(n)
    ok.append(abs(x.mean() - known) < 4 * error)
    print(f"{name:<18}{x.mean():9.4f}  known {known:9.4f}  ± {2 * error:.4f}")

print("average arrow:   simulated          formula")
ends, _ = heston(np.random.default_rng(seed=12), n, T, 50)
for u in (2, 5, 10):
    a, b = np.exp(1j * u * np.log(ends / 100)).mean(), phi(u, T)
    ok.append(abs(a - b) < 4 / np.sqrt(n) + 0.002)
    print(f"  u = {u:<4}{a:22.3f}{b:19.3f}")

# 10.3942: the price in this site's tested library, for a rate of 5%
D, F = np.exp(-0.05), 100 * np.exp(0.05)
ends, _ = heston(np.random.default_rng(seed=13), n, 1.0, 100, xi=0.3)
price, error = value(D * np.maximum(F * ends / 100 - 100, 0))
ok.append(abs(price - 10.3942) < 2 * error)
print(f"one-year call     {price:9.4f}  known   10.3942  ± {error:.4f}")
print("All passed:", all(ok))`,
};

const steps: Cell = {
  id: "14.7/steps",
  title: "Three ways to repair a negative variance",
  prints: ["12   4.04 ± 0.08    4.47 ± 0.08    3.77 ± 0.08    22%", "52   3.77 ± 0.08    3.93 ± 0.08    3.62 ± 0.07    11%"],
  code: String.raw`import matplotlib.pyplot as plt

def one_year(steps, repair, n=60_000):
    """Put 90, one year. The same random numbers for every repair."""
    rng, dt = np.random.default_rng(seed=6), 1 / steps
    x, v, below = np.zeros(n), np.full(n, V0), 0.0
    for _ in range(steps):
        z1, z2 = rng.normal(size=(2, n))
        up = np.maximum(v, 0)
        root = np.sqrt(up * dt)
        x += -up / 2 * dt + root * z1
        old = v if repair == "remember" else up
        v = old + KAPPA * (THETA - up) * dt \
            + XI * root * (RHO * z1 + np.sqrt(1 - RHO**2) * z2)
        below += (v < 0).mean() / steps
        if repair == "mirror":
            v = np.abs(v)
    return value(np.maximum(90 - 100 * np.exp(x), 0)), below

exact = 3.6788                      # from this site's tested library
print(f"put 90, one year. Exact price {exact:.2f}")
print("steps a year   set to zero    mirror         remember       below zero")
sizes, table = (12, 52), []
for steps in sizes:
    rows = [one_year(steps, r) for r in ("zero", "mirror", "remember")]
    table.append([row[0][0] - exact for row in rows])
    cells = "".join(f"{p:.2f} ± {e:.2f}    " for (p, e), _ in rows)
    print(f"{steps:>12}   {cells}{100 * rows[2][1]:.0f}%")

fig, ax = plt.subplots(figsize=(7, 3.4))
for j, (name, color) in enumerate((("set to zero", "C4"), ("mirror", "C1"),
                                   ("remember the debt", "C2"))):
    ax.bar(np.arange(2) + 0.25 * j - 0.25, [row[j] for row in table], 0.25,
           color=color, label=name)
ax.axhline(0, color="C3", lw=1)
ax.set_xticks([0, 1], [f"{s} steps a year" for s in sizes])
ax.set_ylabel("Simulated minus exact price")
ax.legend()
plt.show()`,
};

const sensitivity: Cell = {
  id: "14.7/sensitivity",
  title: "Which parameter moves which option",
  prints: ["variance today                +20             +52            +8             +14", "correlation                    +7             -53            +2             -17"],
  code: String.raw`import matplotlib.pyplot as plt

def two_prices(T, **change):
    ends, _ = heston(np.random.default_rng(seed=8), 50_000, T, 30, **change)
    put, call = np.maximum(90 - ends, 0), np.maximum(ends - 110, 0)
    return np.array([put.mean(), call.mean()])

changes = {"variance today": dict(v0=1.25 * V0),
           "usual variance": dict(theta=1.25 * THETA),
           "speed of return": dict(kappa=1.25 * KAPPA),
           "luck of the variance": dict(xi=1.25 * XI),
           "correlation": dict(rho=1.25 * RHO)}
base = {T: two_prices(T) for T in (0.25, 1.0)}
print("change of the price in %, if one parameter is a quarter larger")
print(" " * 22 + "put 90, 3 m   call 110, 3 m   put 90, 1 y   call 110, 1 y")
table = []
for name, change in changes.items():
    row = np.concatenate([100 * (two_prices(T, **change) / base[T] - 1)
                          for T in (0.25, 1.0)])
    table.append(row)
    print(f"{name:<22}{row[0]:+11.0f}{row[1]:+16.0f}"
          f"{row[2]:+14.0f}{row[3]:+16.0f}")

fig, ax = plt.subplots(figsize=(8, 3.6))
y = np.arange(5)
ax.barh(y - 0.2, [r[0] for r in table], 0.4, color="C1", label="put 90, 3 months")
ax.barh(y + 0.2, [r[1] for r in table], 0.4, color="C0",
        label="call 110, 3 months")
ax.set_yticks(y, list(changes))
ax.invert_yaxis()
ax.axvline(0, color="C3", lw=1)
ax.set_xlabel("Change of the price, %")
ax.legend()
plt.show()`,
};

const record: Cell = {
  id: "14.7/record",
  title: "The hidden variance, seen through daily returns",
  prints: ["SYNTHETIC", "day by day:   -0.70, give or take 0.04", "month by month: -0.31, give or take 0.32", "the first share alone would say -0.30"],
  code: String.raw`import matplotlib.pyplot as plt

def histories(rng, n, years, per_day=8):
    """Daily returns and true end-of-day variance for n shares, day by share."""
    dt, v = 1 / 252 / per_day, np.full(n, V0)
    r, true = np.zeros((252 * years, n)), np.zeros((252 * years, n))
    for day in range(252 * years):
        for _ in range(per_day):
            z1, z2 = rng.normal(size=(2, n))
            up = np.maximum(v, 0)
            root = np.sqrt(up * dt)
            r[day] += -up / 2 * dt + root * z1
            v = v + KAPPA * (THETA - up) * dt \
                + XI * root * (RHO * z1 + np.sqrt(1 - RHO**2) * z2)
        true[day] = np.maximum(v, 0)
    return r, true

def link(a, b):
    """Correlation of the changes of b with a, for each share."""
    return np.array([np.corrcoef(a[1:, i], np.diff(b[:, i]))[0, 1]
                     for i in range(a.shape[1])])

# SYNTHETIC: 100 shares, each with a record of eight years. True correlation -0.7
r, true = histories(np.random.default_rng(seed=5), 100, 8)
months = r.reshape(-1, 21, r.shape[1])
monthly, measured = months.sum(axis=1), 252 * (months**2).mean(axis=1)
seen, hidden = link(monthly, measured), link(r, true)
print("SYNTHETIC: 100 records of eight years, true correlation -0.70")
print(f"with the hidden variance, day by day:   {hidden.mean():.2f}, "
      f"give or take {2 * hidden.std():.2f}")
print(f"with measured variance, month by month: {seen.mean():.2f}, give or take "
      f"{2 * seen.std():.2f}")
print(f"the first share alone would say {seen[0]:.2f}")

fig, ax = plt.subplots(figsize=(8, 3.4))
m = np.arange(96) / 12
ax.plot(np.arange(2016) / 252, 100 * np.sqrt(true[:, 0]), color="C2", lw=1.5,
        label="true volatility, hidden")
ax.step(m, 100 * np.sqrt(measured[:, 0]), where="post", color="C1", lw=1.2,
        label="measured in each month")
ax.set_xlabel("Years")
ax.set_ylabel("Volatility, %")
ax.legend()
plt.show()`,
};

const step: Cell = {
  id: "14.7/step",
  title: "Your turn: one_step",
  code: String.raw`import numpy as np

def one_step(x, v, dt, z1, z2, kappa, theta, xi, rho):
    """One step of the log price x and the variance v, both arrays, under Q.

    x moves with drift -v/2, so that the average of exp(x) stays the same.
    v is pulled to theta and has the correlation rho with x.
    Where v is below zero, use zero in the drift and in the root,
    but keep the debt: v itself goes on from where it was.
    Give back the new x and the new v. Do not change the arrays you were given.
    """
    raise NotImplementedError

x, v = one_step(np.zeros(2), np.array([0.04, -0.01]), 0.01, np.ones(2),
                np.zeros(2), kappa=2.0, theta=0.04, xi=0.6, rho=-0.7)
print(x, v)`,
  check: String.raw`start_x, start_v = np.array([0.0, 0.1, 0.0]), np.array([0.04, 0.09, -0.01])
keep_x, keep_v = start_x.copy(), start_v.copy()
z1, z2 = np.array([1.0, -0.5, 2.0]), np.array([0.0, 1.5, 1.0])
out = one_step(start_x, start_v, 0.01, z1, z2, 2.0, 0.04, 0.6, -0.7)
expect(isinstance(out, (tuple, list)) and len(out) == 2, "Give back two arrays: the new x and the new v.")
expect(np.array_equal(start_x, keep_x) and np.array_equal(start_v, keep_v), "The arrays that were handed in have changed. Work on new ones: v = v + ... and not v += ...")
new_x, new_v = np.asarray(out[0], float), np.asarray(out[1], float)
expect(abs(new_x[0] - 0.0198) < 1e-9, "With v = 0.04, dt = 0.01 and z1 = 1 the log price moves by -0.0002 + 0.02.")
expect(abs(new_x[1] - 0.08455) < 1e-9, "The log price moves by -v/2 dt + sqrt(v dt) z1.")
expect(abs(new_x[2]) < 1e-12, "With a variance below zero, the price stands still in this step.")
want = 0.09 + 2 * (0.04 - 0.09) * 0.01 + 0.6 * 0.03 * (0.35 + np.sqrt(0.51) * 1.5)
expect(abs(new_v[0] - 0.0316) < 1e-9, "With z1 = 1 and z2 = 0 the variance must fall: its luck is rho z1 + sqrt(1 - rho^2) z2, times xi sqrt(v dt).")
expect(abs(new_v[1] - want) < 1e-9, "Check the pull kappa (theta - v) dt, and the root of 1 - rho^2.")
expect(abs(new_v[2] + 0.0092) < 1e-9, "Where v is below zero: the pull is kappa theta dt, and v goes on from its own value, not from zero.")`,
  solution: String.raw`import numpy as np

def one_step(x, v, dt, z1, z2, kappa, theta, xi, rho):
    up = np.maximum(v, 0)
    root = np.sqrt(up * dt)
    x = x - up / 2 * dt + root * z1
    v = v + kappa * (theta - up) * dt \
        + xi * root * (rho * z1 + np.sqrt(1 - rho**2) * z2)
    return x, v

x, v = one_step(np.zeros(2), np.array([0.04, -0.01]), 0.01, np.ones(2),
                np.zeros(2), kappa=2.0, theta=0.04, xi=0.6, rho=-0.7)
print(x, v)`,
};

export const cells = { market, tilt, check, steps, sensitivity, record, step };
