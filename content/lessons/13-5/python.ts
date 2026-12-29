import type { Cell } from "@/lib/python/types";

const line: Cell = {
  id: "13.5/line",
  title: "Value and exercise line of a put with dividends",
  prints: ["0%", "5.572", "6.090", "0.518", "8.953", "62.5"],
  code: String.raw`import numpy as np

K, r, sigma, T = 100.0, 0.05, 0.20, 1.0


def put(q=0.0, r=r, sigma=sigma, T=T, n=1000, early=True, dates=(), D=0.0):
    """Fold a put back from the last day, for many share prices S at once.
    Gives S, the values today, and the line (nan where nobody acts)."""
    dt = T / n
    u = np.exp(sigma * np.sqrt(dt))
    p = (np.exp((r - q) * dt) - 1 / u) / (u - 1 / u)
    J = int((4 * sigma * np.sqrt(T) + 0.5) / np.log(u)) + 2
    S = K * u ** np.arange(-J, J + 1.0)
    V = np.maximum(K - S, 0)
    line = np.full(n, np.nan)
    drops = [round(t / dt) for t in dates]        # days on which D is paid
    for k in range(n - 1, -1, -1):
        if k + 1 in drops:                        # the share falls by D
            V = np.where(S - D > S[0], np.interp(S - D, S, V),
                         V[0] + S[0] - (S - D))
        # one more node on each side: a straight line below, 0 above
        slope = (V[1] - V[0]) / (S[1] - S[0])
        wide = np.concatenate([[V[0] + slope * (S[0] / u - S[0])], V, [0]])
        V = np.exp(-r * dt) * (p * wide[2:] + (1 - p) * wide[:-2])
        if early:
            use = K - S >= V                      # acting beats waiting
            line[k] = S[use].max() if use.any() else np.nan
            V = np.maximum(V, K - S)
    return S, V, line


def at_100(S, V):
    return np.interp(100, S, V)


print("dividends  European  American  premium    line today  "
      "at the end   r K / q")
for q in (0.0, 0.02, 0.05, 0.08):
    S, V, b = put(q)
    late = at_100(*put(q, early=False)[:2])
    print(f"{q:>8.0%} {late:>10.3f} {at_100(S, V):>9.3f} "
          f"{at_100(S, V) - late:>8.3f} {b[0]:>12.1f} {b[-1]:>11.1f} "
          f"{r * K / q if q else np.inf:>10.1f}")`,
};

const check: Cell = {
  id: "13.5/check",
  title: "Four conditions, a slope, and the lost interest",
  prints: ["Error against the reference 6.0904", "European, plus the interest lost below the line", "All passed: True"],
  code: String.raw`S, V, b = put()
n, dt = 1000, T / 1000
print(f"Error against the reference 6.0904: {at_100(S, V) - 6.0904:+.4f}")

# 1. The two sides of the problem, from the values alone.
#    Slopes in log price, two nodes to each side, and in time over ten steps.
sooner = np.interp(S, *put(T=T - 10 * dt, n=n - 10)[:2])
h = np.log(S[1] / S[0])
V_t = (sooner - V) / (10 * dt)
up, down = np.roll(V, -2), np.roll(V, 2)
V_x = (up - down) / (4 * h)
V_xx = (up - 2 * V + down) / (4 * h**2)
gain = V_t + sigma**2 / 2 * (V_xx - V_x) + r * V_x - r * V
print("\nshare price     value less payoff    cost of waiting, a year")
good = True
for where in (60, 75, 85, 100, 120):
    i = np.argmin(abs(S - where))
    over = V[i] - max(K - S[i], 0)
    print(f"{S[i]:>9.1f} {over:>19.3f} {round(-gain[i], 3) + 0:>21.3f}")
    good &= over < 1e-9 or abs(gain[i]) < 0.05

# 2. Smooth fit: the slope just above the line
i = np.argmin(abs(S - b[0]))
slope = (V[i + 2] - V[i]) / (S[i + 2] - S[i])
print(f"\nSlope just above the line at {b[0]:.1f}: {slope:.3f} (payoff: -1)")

# 3. The premium is the interest lost below the line, on simulated paths
rng = np.random.default_rng(seed=135)
steps, m = 250, 20_000
z = rng.standard_normal((m, steps))
walk = np.cumsum((r - sigma**2 / 2) / steps + sigma / np.sqrt(steps) * z, axis=1)
paths = 100 * np.exp(walk)
t = np.arange(1, steps + 1) / steps
below = paths < np.interp(t, np.arange(n) / n, b)
lost = np.sum(np.exp(-r * t) * r * K * below, axis=1) / steps
error = 1.96 * lost.std() / np.sqrt(m)
print(f"Days below the line, on average: {below.sum(axis=1).mean():.1f} of 250")
late = 5.5735                       # reference value of the European put
print(f"European, plus the interest lost below the line: "
      f"{late + lost.mean():.3f} +/- {error:.3f}")

good &= abs(at_100(S, V) - 6.0904) < 0.002 and abs(slope + 1) < 0.02
good &= abs(late + lost.mean() - 6.0904) < 2 * error
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "13.5/sensitivity",
  title: "What makes the right to act early valuable?",
  prints: ["interest rate", "dividends", "volatility", "time"],
  code: String.raw`import matplotlib.pyplot as plt

print("input            from     to     premium          line today")
for name, key, low, high in (("interest rate", "r", 0.02, 0.08),
                             ("dividends", "q", 0.00, 0.05),
                             ("volatility", "sigma", 0.10, 0.40),
                             ("time, years", "T", 0.25, 2.00)):
    out = []
    for value in (low, high):
        x = {key: value}
        S, V, b = put(n=500, **x)
        out += [at_100(S, V) - at_100(*put(n=500, early=False, **x)[:2]), b[0]]
    print(f"{name:<14}{low:>7} {high:>6}   {out[0]:.3f} to {out[2]:.3f}"
          f"   {out[1]:.1f} to {out[3]:.1f}")

fig, ax = plt.subplots()
for q, color in ((0.0, "C0"), (0.02, "C2"), (0.05, "C4"), (0.08, "C1")):
    b = put(q)[2]
    # The line jumps between nodes. An average over 20 steps takes the teeth off.
    ax.plot(np.arange(981) / 1000 * 12, np.convolve(b, np.ones(20) / 20, "valid"),
            color=color, label=f"dividends {q:.0%}")
ax.axhline(100, color="C3", linewidth=1)
ax.set_xlabel("Months gone")
ax.set_ylabel("Exercise line of the put")
ax.legend(loc=(0.03, 0.13), ncol=2)
plt.show()`,
};

const fit: Cell = {
  id: "13.5/fit",
  title: "From a history to a price, with dividends on fixed days",
  prints: ["SYNTHETIC", "Steady yield", "Four dates", "True price                     7.541"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC share, 504 days, true volatility 20%. It pays 1.00 every 63 days.
maker = np.random.default_rng(seed=1351)
price = [100.0]
paid = np.zeros(504)
paid[31::63] = 1.0
for day in range(504):
    move = np.exp((0.08 - 0.02) / 252 + 0.2 / np.sqrt(252) * maker.normal())
    price.append(price[-1] * move - paid[day])
price = np.array(price)

returns = np.log((price[1:] + paid) / price[:-1])     # dividends put back
vol = returns.std(ddof=1) * np.sqrt(252)
wide = 1.96 * vol / np.sqrt(2 * len(returns))
q = paid.sum() / 2 / price.mean()
print(f"SYNTHETIC share: volatility {vol:.1%} +/- {wide:.1%}, "
      f"dividends {q:.1%} of the price a year\n")

dates = (0.125, 0.375, 0.625, 0.875)                  # known for next year
print("Model                  price   from     to")
for name, x in (("Steady yield", {"q": q}),
                ("Four dates, 1.00 each", {"dates": dates, "D": 1.0})):
    low, mid, high = (at_100(*put(sigma=s, **x)[:2])
                      for s in (vol - wide, vol, vol + wide))
    print(f"{name:<22} {mid:.3f}  {low:.3f}  {high:.3f}")
S, V, b = put(dates=dates, D=1.0)
print(f"True price{at_100(S, V):>26.3f}")
open_days = np.isfinite(b)
print(f"\nPart of the year in which the owner may act at some price: "
      f"{open_days.mean():.0%}")

fig, ax = plt.subplots()
months = np.arange(1000) / 1000 * 12
ax.plot(months, put(q=q)[2], color="C0", label="line, steady yield")
ax.plot(months, b, color="C1", linewidth=2.5, label="line, four dates")
for d in dates:
    ax.axvline(12 * d, color="C4", linestyle=":")
ax.set_ylim(60, 101)
ax.set_xlabel("Months gone (dotted: a dividend is paid)")
ax.set_ylabel("Exercise line of the put")
ax.legend()
plt.show()`,
};

const first: Cell = {
  id: "13.5/first",
  title: "Your turn: use_from",
  code: String.raw`import numpy as np


def use_from(prices, K, D, call_after):
    """An American call, in the last minute before the share pays D.
    prices: possible share prices now, from low to high.
    call_after(S): value of the call when the dividend has just been paid
    and the share stands at S.
    Give back the lowest price at which using the call now brings more than
    keeping it, or None if there is no such price in the list."""
    raise NotImplementedError


def call_after(S, K=100, left=0.25, r=0.05, sigma=0.2):
    """No further dividends: the average payoff under Q, discounted."""
    z = np.linspace(-8, 8, 4001)
    weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    end = S * np.exp((r - sigma**2 / 2) * left + sigma * np.sqrt(left) * z)
    return np.exp(-r * left) * np.trapezoid(np.maximum(end - K, 0) * weight, z)


prices = np.arange(90, 200.5, 0.5)
for D in (5, 3, 1.2):
    print(D, use_from(prices, 100, D, call_after))`,
  check: String.raw`import numpy as np
def value(S, K=100, left=0.25, r=0.05, sigma=0.2):
    z = np.linspace(-8, 8, 2001)
    w = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    end = S * np.exp((r - sigma**2 / 2) * left + sigma * np.sqrt(left) * z)
    return np.exp(-r * left) * np.trapezoid(np.maximum(end - K, 0) * w, z)
p = np.arange(90, 200.5, 0.5)
out = use_from(p, 100, 5, value)
expect(out is not None, "For D = 5 there is such a price. Does the function return it? Did you let the share fall by D before you asked for the value of the call?")
expect(np.size(out) == 1, "Give back one price, not a list.")
out = float(out)
expect(not close(out, 200, 1e-6), "That is the highest price at which the call is used. The question is for the lowest.")
expect(out > 100, "Below the strike the call pays nothing when it is used. The two things to compare are S - K and call_after(S - D).")
expect(not close(out, 100.5, 1e-6), "Keeping the call does not lose the whole dividend and all of its other value. Compare S - K with call_after(S - D).")
expect(close(out, 104.5, 1e-6), f"For D = 5 the lowest price in the list is 104.5. Yours: {out}.")
expect(close(float(use_from(p, 100, 3, value)), 108, 1e-6), "Wrong for D = 3. The first price in the list is 108.")
never = use_from(p, 100, 1.2, value)
expect(never is None, "For D = 1.2 keeping the call is always better, because the interest on the strike is 1.24. Give back None.")
other = use_from(np.arange(50, 150, 1.0), 80, 6, lambda s: value(s, K=80))
expect(other is not None and close(float(other), 82, 1e-6), "Wrong for a call with strike 80. Do you use K from the arguments?")`,
  solution: String.raw`import numpy as np


def use_from(prices, K, D, call_after):
    """An American call, in the last minute before the share pays D."""
    for S in prices:
        if S - K > call_after(S - D):       # use it now, or keep it
            return S
    return None


def call_after(S, K=100, left=0.25, r=0.05, sigma=0.2):
    """No further dividends: the average payoff under Q, discounted."""
    z = np.linspace(-8, 8, 4001)
    weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    end = S * np.exp((r - sigma**2 / 2) * left + sigma * np.sqrt(left) * z)
    return np.exp(-r * left) * np.trapezoid(np.maximum(end - K, 0) * weight, z)


prices = np.arange(90, 200.5, 0.5)
for D in (5, 3, 1.2):
    print(D, use_from(prices, 100, D, call_after))`,
};

export const cells = { line, check, sensitivity, fit, first };
