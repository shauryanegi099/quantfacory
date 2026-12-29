import type { Cell } from "@/lib/python/types";

const today: Cell = {
  id: "16.6/today",
  title: "From today's curve to the level, and back",
  prints: ["11.17", "Largest miss"],
  code: String.raw`import numpy as np
from scipy.interpolate import CubicSpline

# Made-up zero rates of lesson 16.2, continuous, in percent
dates = np.array([1, 2, 3, 5, 7, 10])
zero = np.array([1.9803, 2.3764, 2.7763, 3.3858, 3.5871, 3.6833]) / 100
curve = CubicSpline(np.r_[0, dates], np.r_[0, zero * dates], bc_type="natural")

kappa, sigma = 0.10, 0.01

def D(t):
    """Today's discount factor."""
    return np.exp(-curve(t))

def f(t):
    """Today's forward rate: slope of -ln D."""
    return curve(t, 1)

def B(tau):
    return (1 - np.exp(-kappa * tau)) / kappa

def shift(t):
    return f(t) + 0.5 * sigma**2 * B(t)**2

def level(t):
    slope = curve(t, 2)                              # f'(t)
    convex = sigma**2 / (2 * kappa**2) * (1 - np.exp(-2 * kappa * t))
    return f(t) + slope / kappa + convex

def bond(T, n=2000):
    """Price from the level alone, by the equations of lesson 16.5."""
    s = (np.arange(n) + 0.5) * T / n                 # midpoints of n steps
    pulled = np.sum(kappa * level(s) * B(T - s)) * T / n
    convex = 0.5 * sigma**2 * np.sum(B(T - s)**2) * T / n
    return np.exp(-B(T) * f(0) - pulled + convex)

print("year  forward   shift   level, %      market       model")
for t in (0, 1, 2, 3, 4, 5, 6, 8, 10):
    print(f"{t:4d}{100 * f(t):9.2f}{100 * shift(t):8.2f}{100 * level(t):8.2f}"
          f"{D(t):15.6f}{bond(t):12.6f}")
fine = np.linspace(0.1, 10, 100)
print("\nLargest miss of 100 prices:",
      f"{max(abs(bond(t) - D(t)) for t in fine):.0e}")`,
};

const check: Cell = {
  id: "16.6/check",
  title: "The same bonds from simulated rates",
  prints: ["Today's bonds", "The five-year bond"],
  code: String.raw`rng = np.random.default_rng(seed=166)
n, dt = 20_000, 1 / 12
keep = np.exp(-kappa * dt)
sd = sigma * np.sqrt((1 - keep**2) / (2 * kappa))

def later_from_x(x, t, T):
    """Price at t of 1 paid at T, given the random part x."""
    def V(s):                     # variance of the area under x up to s
        return (sigma / kappa)**2 * (s - 2 * B(s)
                + (1 - np.exp(-2 * kappa * s)) / (2 * kappa))
    return (D(T) / D(t)
            * np.exp(-B(T - t) * x + 0.5 * (V(T - t) - V(T) + V(t))))

x, area = np.zeros(n), np.zeros(n)
grid = np.arange(121) * dt
known = np.r_[0, np.cumsum((shift(grid[1:]) + shift(grid[:-1])) / 2 * dt)]
print("Today's bonds, from 20,000 paths of x + shift")
print("years    market  simulated    +/-       z")
for month in range(1, 121):
    new = x * keep + sd * rng.standard_normal(n)
    area += (x + new) / 2 * dt
    x = new
    today = np.exp(-area - known[month])
    if month == 24:               # keep what is needed for the second test
        two = today * later_from_x(x, 2.0, 5.0)
    if month in (12, 36, 60, 120):
        T = month // 12
        mean, se = today.mean(), today.std(ddof=1) / np.sqrt(n)
        print(f"{T:5d}{D(T):10.6f}{mean:11.6f}{se:9.6f}{(mean - D(T)) / se:6.1f}")

mean, se = two.mean(), two.std(ddof=1) / np.sqrt(n)
print("\nThe five-year bond, priced by the model after two years")
print("and brought back to today:")
print(f"{D(5):15.6f}{mean:11.6f}{se:9.6f}{(mean - D(5)) / se:6.1f}")`,
};

const sensitivity: Cell = {
  id: "16.6/sensitivity",
  title: "What a kink costs, and what the fit does not know",
  prints: ["Forward curve in steps", "Right to buy"],
  code: String.raw`# 1. A forward curve in steps, and a simulation that reads the level between
#    the dates. It skips the jumps, so it moves the price by the sum below.
steps = np.diff(np.r_[0, zero * dates]) / np.diff(np.r_[0, dates])
jumps = np.diff(steps)
print("Forward curve in steps, level read between the dates")
print("pull     error of the 10-year price")
for k in (0.05, 0.10, 0.50, 1.00):
    reach = (1 - np.exp(-k * (10 - dates[:-1]))) / k
    print(f"{k:4.2f}{100 * np.expm1(jumps @ reach):12.1f}%")

# 2. The right to buy, in two years, a bond that ends after five years, for
#    today's forward price. Average of the discounted payoff over simulated rates.
def right_to_buy(kappa, sigma, t=2.0, T=5.0, n=200_000):
    rng = np.random.default_rng(seed=26)
    def B(s, k=kappa):
        return (1 - np.exp(-k * s)) / k
    def V(s):
        return (sigma / kappa)**2 * (s - 2 * B(s) + B(s, 2 * kappa))
    var_x, both = sigma**2 * B(t, 2 * kappa), 0.5 * sigma**2 * B(t)**2
    z = rng.standard_normal((2, n))
    x = np.sqrt(var_x) * z[0]                       # exact: x and its area
    area = both / var_x * x + np.sqrt(V(t) - both**2 / var_x) * z[1]
    paid = D(t) * np.exp(-area - V(t) / 2)          # discount factor of each path
    later = D(T) / D(t) * np.exp(-B(T - t) * x + (V(T - t) - V(T) + V(t)) / 2)
    gain = paid * np.maximum(later - D(T) / D(t), 0)
    return 100 * gain.mean(), 100 * gain.std(ddof=1) / np.sqrt(n)

print("\nRight to buy a bond, price for a face value of 100")
print("pull   luck    price     +/-")
for k, s in ((0.1, 0.01), (0.1, 0.005), (0.1, 0.015), (0.02, 0.01), (0.5, 0.01)):
    price, se = right_to_buy(k, s)
    print(f"{k:4.2f}{s:7.1%}{price:9.3f}{se:8.3f}")`,
};

const fit: Cell = {
  id: "16.6/fit",
  title: "One pull for all distances?",
  prints: ["SYNTHETIC"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC months, not a real market. In the model a forward rate for a date
# u years away moves by exp(-kappa u) times the surprise in the short rate.
rng = np.random.default_rng(seed=660)
months = 120
far = np.array([1, 2, 5, 10])

def world(sizes, pulls):
    """Monthly changes of the short rate and of four forward rates, in bp."""
    shocks = np.array(sizes)[:, None] * rng.standard_normal((len(sizes), months))
    reach = np.exp(-np.outer(far, pulls))              # one column for each shock
    return shocks.sum(axis=0), reach @ shocks + rng.standard_normal((4, months))

worlds = {"one shock, pull 0.1": world([25], [0.1]),
          "two shocks, pulls 0.05 and 1": world([18, 18], [0.05, 1.0])}
fig, ax = plt.subplots()
print("SYNTHETIC: pull read off from forward rates at four distances")
print(f"{'distance, years':29s}" + "".join(f"{u:8d}" for u in far))
for (name, (short, forward)), color in zip(worlds.items(), ("C0", "C1")):
    slope = forward @ short / (short @ short)
    rest = forward - slope[:, None] * short
    error = np.sqrt((rest**2).sum(axis=1) / (months - 1) / (short @ short))
    pull, pull_error = -np.log(slope) / far, error / slope / far
    print(f"{name:29s}" + "".join(f"{p:8.3f}" for p in pull))
    print(f"{'  +/-':29s}" + "".join(f"{e:8.3f}" for e in pull_error))
    share = 1 - rest.var(axis=1) / forward.var(axis=1)
    print(f"{'  variance explained':29s}" + "".join(f"{s:8.0%}" for s in share))
    ax.errorbar(far, pull, yerr=2 * pull_error, marker="o",
                color=color, label=name)
ax.set_xlabel("Distance of the forward rate, years")
ax.set_ylabel("Pull that fits (synthetic)")
ax.set_ylim(bottom=0)
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "16.6/exercise",
  title: "Your turn: later_price",
  code: String.raw`import numpy as np

def later_price(r, t, T, D_t, D_T, f_t, kappa, sigma):
    """Hull-White price at time t of a bond that pays 1 at T, if the short rate
    is then r. D_t and D_T are today's discount factors for t and T, f_t is
    today's forward rate for t."""
    raise NotImplementedError


print(round(later_price(0.03, 2, 5, 0.9536, 0.8443, 0.0320, 0.1, 0.01), 5))`,
  check: String.raw`import numpy as np
r, t, T, Dt, DT, ft, k, s = 0.045, 3.0, 9.0, 0.92, 0.71, 0.036, 0.15, 0.012
b = (1 - np.exp(-k * (T - t))) / k
c = s**2 / (4 * k) * (1 - np.exp(-2 * k * t)) * b**2
want = DT / Dt * np.exp(b * (ft - r) - c)
out = later_price(r, t, T, Dt, DT, ft, k, s)
expect(out is not None, "later_price gives nothing back. Does it end with a return line?")
out = float(np.squeeze(out))
expect(not close(out, DT / Dt * np.exp(b * (ft - r)), 1e-9), "The convexity term is missing. Without it the average over later rates does not give back today's price.")
expect(not close(out, DT / Dt * np.exp(b * (ft - r) + c), 1e-9), "The sign of the convexity term is wrong. It lowers the price.")
expect(not close(out, DT / Dt * np.exp(b * (r - ft) - c), 1e-9), "A higher short rate must lower the price. Look at the sign of f(t) - r.")
b2 = (1 - np.exp(-k * T)) / k
expect(not close(out, DT / Dt * np.exp(b2 * (ft - r) - s**2 / (4 * k) * (1 - np.exp(-2 * k * t)) * b2**2), 1e-9), "B belongs to the time that is left at t. That is T - t, not T.")
expect(not close(out, want * Dt, 1e-9), "This still contains today's discount factor for t. A price at time t starts from D(T) / D(t).")
expect(close(out, want, 1e-8), f"For the test case the price is {want:.6f}. Yours is {out:.6f}.")
expect(close(float(later_price(0.02, 0.0, 4.0, 1.0, 0.9, 0.02, k, s)), 0.9, 1e-9), "Today, with today's rate, the model must give back today's discount factor.")`,
  solution: String.raw`import numpy as np

def later_price(r, t, T, D_t, D_T, f_t, kappa, sigma):
    """Hull-White price at time t of a bond that pays 1 at T, if the short rate
    is then r. D_t and D_T are today's discount factors for t and T, f_t is
    today's forward rate for t."""
    B = (1 - np.exp(-kappa * (T - t))) / kappa
    C = sigma**2 / (4 * kappa) * (1 - np.exp(-2 * kappa * t)) * B**2
    return D_T / D_t * np.exp(B * (f_t - r) - C)


print(round(later_price(0.03, 2, 5, 0.9536, 0.8443, 0.0320, 0.1, 0.01), 5))`,
};

export const cells = { today, check, sensitivity, fit, exercise };
