import type { Cell } from "@/lib/python/types";

const questions: Cell = {
  id: "21.6/questions",
  title: "Eight answers, by hand and by simulation",
  prints: ["by hand", "first touch of 200"],
  code: String.raw`import numpy as np

def first_touch(target, drift, sigma, years, n, seed, step=1.0):
    """When does a log price that starts at 0 first touch the target?
    Between two looks, a touch has the chance of lesson 6.7."""
    rng = np.random.default_rng(seed)
    x, when, alive = np.zeros(n), np.full(n, np.inf), np.arange(n)
    for k in range(int(round(years / step))):
        now = x[alive]
        z = rng.standard_normal(len(alive))
        new = now + drift * step + sigma * np.sqrt(step) * z
        gaps = np.maximum(target - now, 0) * np.maximum(target - new, 0)
        hit = rng.random(len(alive)) < np.exp(-2 * gaps / (sigma**2 * step))
        when[alive[hit]] = (k + 0.5) * step        # it happened in this step
        x[alive] = new
        alive = alive[~hit]
    return when

rng = np.random.default_rng(seed=216)
n, sigma = 200_000, 0.20
B = rng.standard_normal(n)                         # B at time 1
S = 100 * np.exp(sigma * B - sigma**2 / 2)         # a share, no interest

def line(name, by_hand, values):
    error = values.std() / np.sqrt(len(values))
    print(f"{name:44s}{by_hand:9.3f}{values.mean():11.3f} ± {error:.3f}")

print(f"{'':44s}{'by hand':>9s}{'simulated':>11s}")
line("average of B^4 - 6B^2 + 3", 0, B**4 - 6 * B**2 + 3)

small = rng.standard_normal((20_000, 400)) / 20    # 400 steps, time 0 to 1
path = np.cumsum(small, axis=1) - small            # B before each step
line("variance of the integral of B^2 dB", 1, (path**2 * small).sum(axis=1)**2)

double = first_touch(np.log(2), 0.05, 0.20, 400, 20_000, seed=1, step=0.25)
line("years until a share has doubled", 13.863, double)
ever = first_touch(np.log(2), -0.02, 0.20, 2000, 20_000, seed=2)
line("pays 1 at the first touch of 200", 0.5, 1.0 * np.isfinite(ever))
line("pays 100 if the share ends above 100", 46.017, 100.0 * (S > 100))
line("pays 10 times the root of the share", 99.501, 10 * S**0.5)
line("pays 10,000 divided by the share", 104.081, 10_000 / S)
U = S * np.exp(0.05)                               # now with 5% interest
call, put = np.maximum(U - 100, 0), np.maximum(100 - U, 0)
line("call less put, strike 100, 5% interest", 4.877,
     np.exp(-0.05) * (call - put))`,
};

const whatif: Cell = {
  id: "21.6/what-if",
  title: "What happens to the price if",
  prints: ["the share rises by 1", "volatility 500%"],
  code: String.raw`z = np.linspace(-9, 9, 1_000_001)       # a fine grid, since the digital jumps
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def price(payoff, S=100, sigma=0.20, T=1.0, r=0.02, q=0.0):
    """Average payoff under Q, as in lesson 11.6."""
    ends = S * np.exp((r - q - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(ends) * bell, z)

contracts = {"call": lambda s: np.maximum(s - 100, 0),
             "put": lambda s: np.maximum(100 - s, 0),
             "digital": lambda s: 100.0 * (s > 100),
             "root": lambda s: 10 * np.sqrt(s)}
changes = {"the share rises by 1": dict(S=101),
           "volatility rises by 1 point": dict(sigma=0.21),
           "one month passes": dict(T=11 / 12),
           "the interest rate rises by 1 point": dict(r=0.03),
           "a dividend yield of 1% appears": dict(q=0.01)}

print(f"{'':36s}" + "".join(f"{name:>9s}" for name in contracts))
base = {name: price(f) for name, f in contracts.items()}
print(f"{'price':36s}" + "".join(f"{base[c]:9.2f}" for c in contracts))
for name, change in changes.items():
    row = [price(f, **change) - base[c] for c, f in contracts.items()]
    print(f"{name:36s}" + "".join(f"{v:+9.2f}" for v in row))
print()
for sigma in (0.5, 2.0, 5.0):
    row = [price(f, sigma=sigma) for f in contracts.values()]
    print(f"{f'price at volatility {sigma:.0%}':36s}"
          + "".join(f"{v:9.2f}" for v in row))
deep = lambda s: np.maximum(150 - s, 0)
print(f"\na put with strike 150 and 5% interest: {price(deep, r=0.05):.2f}, "
      f"a month later {price(deep, r=0.05, T=11 / 12):.2f}")`,
};

const touch: Cell = {
  id: "21.6/touch",
  title: "One at the first touch of 200",
  prints: ["for ever"],
  code: String.raw`def one_at_touch(S, H, sigma, r, years, n=20_000, seed=6, step=1.0):
    """Price of 1, paid when the share first touches H. No dividends."""
    when = first_touch(np.log(H / S), r - sigma**2 / 2, sigma, years, n, seed,
                       step)
    paid = np.where(np.isfinite(when), np.exp(-r * np.minimum(when, 1e4)), 0)
    return paid.mean(), paid.std() / np.sqrt(n)

print("the share costs 100, the contract pays 1 at the first touch of 200")
print("volatility   interest       10 years         50 years        for ever")
for sigma, r in ((0.15, 0.0), (0.30, 0.0), (0.60, 0.0), (0.30, 0.05)):
    row = ""
    for years in (10, 50, 3000 if r == 0 else 200):
        step = 0.25 if r else (1.0 if years < 100 else 5.0)
        value, error = one_at_touch(100, 200, sigma, r, years, step=step)
        row += f"{value:9.3f} ± {error:.3f}"
    print(f"{sigma:10.0%}{r:11.0%}{row}")`,
};

const check: Cell = {
  id: "21.6/check",
  title: "The same price without a random number",
  prints: ["All passed: True"],
  code: String.raw`def by_steps(H, r, dt, up=2 ** (1 / 35), below=700):
    """First-step analysis (lesson 21.5). The share goes up by 2% or down.
    Value now = value after the next step, averaged and discounted."""
    prices = H * up ** np.arange(-below, 1.0)
    q = (np.exp(r * dt) - 1 / up) / (up - 1 / up)  # the share is fair
    n = len(prices)
    A, b = np.eye(n), np.zeros(n)
    for i in range(1, n - 1):
        A[i, i + 1] = -q * np.exp(-r * dt)
        A[i, i - 1] = -(1 - q) * np.exp(-r * dt)
    b[-1] = 1.0                                    # touched: pays 1
    return prices, np.linalg.solve(A, b)           # near zero: worth 0

ok = []
for r in (0.0, 0.05):
    prices, value = by_steps(200, r, dt=(np.log(2) / 35 / 0.30)**2)
    for S in (50, 100, 150):
        found = np.interp(S, prices, value)
        ok.append(abs(found - S / 200) < 1e-3)
        print(f"interest {r:.0%}, share at {S:3d}: {found:.4f}, "
              f"half a hundredth of the share costs {S / 200:.4f}")
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "21.6/sensitivity",
  title: "When half a share is not the answer",
  prints: ["jumps"],
  code: String.raw`def with_extras(sigma, r, years, dividend=0.0, rate=0.0, jump=0.0,
                n=20_000, seed=60, step=0.25):
    """The same contract. The share pays a dividend yield, or it jumps."""
    rng = np.random.default_rng(seed)
    target = np.log(2)
    fair = rate * (np.exp(jump) - 1)               # jumps are paid for
    drift = r - dividend - fair - sigma**2 / 2
    x, paid, alive = np.zeros(n), np.zeros(n), np.arange(n)
    for k in range(int(round(years / step))):
        m = len(alive)
        now = x[alive]
        new = now + drift * step + sigma * np.sqrt(step) * rng.standard_normal(m)
        gaps = np.maximum(target - now, 0) * np.maximum(target - new, 0)
        hit = rng.random(m) < np.exp(-2 * gaps / (sigma**2 * step))
        new = new + jump * (rng.random(m) < rate * step)
        hit = hit | (new >= target)
        paid[alive[hit]] = np.exp(-r * (k + 0.5) * step)
        x[alive] = new
        alive = alive[~hit]
    return paid.mean(), paid.std() / np.sqrt(n)

print("volatility 30%, interest 5%, one at the first touch of 200")
for name, extras in (("as before", {}),
                     ("dividend yield 2%", dict(dividend=0.02)),
                     ("dividend yield 5%", dict(dividend=0.05)),
                     ("jumps of +65%, every ten years", dict(rate=0.1, jump=0.5)),
                     ("the contract ends after 10 years", dict(years=10))):
    value, error = with_extras(0.30, 0.05, **{"years": 150, **extras})
    print(f"{name:36s}{value:.3f} ± {error:.3f}")`,
};

const fit: Cell = {
  id: "21.6/fit",
  title: "What a year of prices adds",
  prints: ["SYNTHETIC", "for ever"],
  code: String.raw`# SYNTHETIC: one year of daily returns, true volatility 30%, true growth 8%
rng = np.random.default_rng(seed=2160)
days = 252
returns = 0.08 / days + 0.30 / np.sqrt(days) * rng.standard_normal(days)
found = returns.std(ddof=1) * np.sqrt(days)
error = found / np.sqrt(2 * days)
growth, its_error = returns.sum(), found
print(f"SYNTHETIC year: volatility {found:.1%} ± {error:.1%}, "
      f"growth {growth:.0%} ± {its_error:.0%}")
print("volatility    10 years    for ever")
for s in (found - 2 * error, found, found + 2 * error):
    ten = one_at_touch(100, 200, s, 0.0, 10)[0]    # the same random numbers
    ever = one_at_touch(100, 200, s, 0.0, 3000, step=5.0)[0]
    print(f"{s:9.1%}{ten:12.3f}{ever:12.3f}")
print("The growth is not needed for either price.")`,
};

const exercise: Cell = {
  id: "21.6/exercise",
  title: "Your turn: drift_of",
  code: String.raw`import numpy as np

def drift_of(f, t, x, a=0.0, b=1.0, h=1e-3):
    """Drift of f(t, X) at the point (t, x), for dX = a dt + b dB.
    f is any Python function of t and x. Find its slopes with
    small steps h. If the drift is 0 everywhere, f is fair."""
    raise NotImplementedError


tries = {"B^3 - 3tB": lambda t, x: x**3 - 3 * t * x,
         "t * B": lambda t, x: t * x,
         "sin(B) e^(t/2)": lambda t, x: np.sin(x) * np.exp(t / 2)}
for name, f in tries.items():
    row = [drift_of(f, 1.0, x) for x in (-1.0, 0.5, 2.0)]
    print(f"{name:16s}", [round(float(v), 4) + 0.0 for v in row])`,
  check: String.raw`import numpy as np
f = lambda t, x: t**2 * x**3 + np.exp(0.3 * x) * t
t, x, a, b = 0.7, 1.2, 0.4, 0.8
ft = 2 * t * x**3 + np.exp(0.3 * x)
fx = 3 * t**2 * x**2 + 0.3 * np.exp(0.3 * x) * t
fxx = 6 * t**2 * x + 0.09 * np.exp(0.3 * x) * t
out = drift_of(f, t, x, a, b)
expect(out is not None, "drift_of gives nothing back. Does it end with a return line?")
out = float(np.squeeze(out))
expect(not close(out, ft + a * fx, 1e-3), "The bend is missing. Itô adds half of b squared times the second slope.")
expect(not close(out, ft + a * fx + b**2 * fxx, 1e-3), "The bend counts half: 0.5 * b**2 times the second slope.")
expect(not close(out, ft + a * fx + 0.5 * b * fxx, 1e-3), "The noise enters with its square, b**2.")
expect(not close(out, a * fx + 0.5 * b**2 * fxx, 1e-3), "The slope in time is missing.")
expect(not close(out, ft + 0.5 * b**2 * fxx, 1e-3), "The drift a of X is missing. It counts with the slope in x.")
expect(close(out, ft + a * fx + 0.5 * b**2 * fxx, 1e-3), f"The drift at this point is {ft + a * fx + 0.5 * b**2 * fxx:.4f}. Yours is {out:.4f}.")
quartic = lambda t, x: x**4 - 6 * t * x**2 + 3 * t**2
expect(max(abs(float(drift_of(quartic, t, x))) for t in (0.5, 2.0) for x in (-1.5, 0.0, 1.0)) < 1e-3, "B^4 - 6tB^2 + 3t^2 is a martingale, so its drift must be 0 at every point.")`,
  solution: String.raw`import numpy as np

def drift_of(f, t, x, a=0.0, b=1.0, h=1e-3):
    """Drift of f(t, X) at the point (t, x), for dX = a dt + b dB.
    f is any Python function of t and x. Find its slopes with
    small steps h. If the drift is 0 everywhere, f is fair."""
    f_t = (f(t + h, x) - f(t - h, x)) / (2 * h)
    f_x = (f(t, x + h) - f(t, x - h)) / (2 * h)
    f_xx = (f(t, x + h) - 2 * f(t, x) + f(t, x - h)) / h**2
    return f_t + a * f_x + 0.5 * b**2 * f_xx


tries = {"B^3 - 3tB": lambda t, x: x**3 - 3 * t * x,
         "t * B": lambda t, x: t * x,
         "sin(B) e^(t/2)": lambda t, x: np.sin(x) * np.exp(t / 2)}
for name, f in tries.items():
    row = [drift_of(f, 1.0, x) for x in (-1.0, 0.5, 2.0)]
    print(f"{name:16s}", [round(float(v), 4) + 0.0 for v in row])`,
};

export const cells = { questions, whatif, touch, check, sensitivity, fit, exercise };
