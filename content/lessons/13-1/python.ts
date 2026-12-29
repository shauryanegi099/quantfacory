import type { Cell } from "@/lib/python/types";

const cover: Cell = {
  id: "13.1/cover",
  title: "The claim, and covers of different widths",
  prints: ["The claim: 532,325", "    5      579,176      46,851          200,000", "    1      541,712       9,387        1,000,000"],
  code: String.raw`import numpy as np

S0, K, r, sigma, T = 100.0, 100.0, 0.05, 0.20, 1.0
PAYS = 1_000_000                    # what the claim pays above the strike


def average(payoff, S=S0, T=T, sigma=sigma):
    """Average of the payoff over all final prices, under Q, discounted."""
    z = np.linspace(-8, 8, 40_001)
    weight = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)
    final = S * np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)
    return np.exp(-r * T) * np.trapezoid(payoff(final) * weight, z)


def ramp(S, low, high):
    """Call spreads: 0 up to low, 1 from high on, a straight line between."""
    return np.clip((S - low) / (high - low), 0, 1)


def claim_value(S=S0, T=T, sigma=sigma, K=K):
    """The claim that pays 1 above K, as a very narrow ramp around K."""
    half = 0.005 * K * sigma * np.sqrt(T)
    return average(lambda s: ramp(s, K - half, K + half), S, T, sigma)


print(f"The claim: {PAYS * claim_value():,.0f}")
print("width        cover       extra    most shares held")
for h in (10, 5, 2, 1):
    price = average(lambda s: ramp(s, K - h, K))
    extra = price - claim_value()
    print(f"{h:>5} {PAYS * price:>12,.0f} {PAYS * extra:>11,.0f} "
          f"{PAYS / h:>16,.0f}")`,
};

const check: Cell = {
  id: "13.1/check",
  title: "A known value, a slope, and a share that jumps",
  prints: ["0.532325    0.532325", "Smallest result of the cover:       0", "All passed: True"],
  code: String.raw`def call(strike):
    return average(lambda s: np.maximum(s - strike, 0))


# 1. The claim is minus the slope of the call price in the strike.
#    0.532325 is the reference value from the library of this site.
h = 0.01
slope = (call(K + h) - call(K - h)) / (2 * h)
print("claim      -slope in K   reference")
print(f"{claim_value():.6f}  {-slope:.6f}    0.532325")
good = abs(claim_value() - 0.532325) < 2e-6 and abs(-slope - 0.532325) < 2e-6

# 2. Two covers hold the claim between them, for every width
for h in (5, 1, 0.1):
    below, above = (call(K) - call(K + h)) / h, (call(K - h) - call(K)) / h
    good &= below < claim_value() < above
    print(f"width {h:<4} {below:.4f} < claim < {above:.4f}")

# 3. One day left. The share jumps from 98 to 102, and the seller, who held
#    the right number of shares at 98, can only watch.
day = 1 / 252
bump = 0.01
delta = (claim_value(98 + bump, day) - claim_value(98 - bump, day)) / (2 * bump)
loss = claim_value(102, day) - claim_value(98, day) - delta * 4
print(f"\nJump from 98 to 102 with one day left: the claim gains "
      f"{PAYS * (claim_value(102, day) - claim_value(98, day)):,.0f},")
print(f"the {PAYS * delta:,.0f} shares gain {PAYS * delta * 4:,.0f}. "
      f"Missing: {PAYS * loss:,.0f}")

# 4. The cover against a share that jumps: 100,000 last days
rng = np.random.default_rng(seed=131)
end = rng.uniform(96, 104, 100_000) + np.where(
    rng.random(100_000) < 0.3, rng.choice([-4.0, 4.0], 100_000), 0)
result = PAYS * (ramp(end, 95, 100) - (end > K))
print(f"Smallest result of the cover: {result.min():>7,.0f}")
print("All passed:", bool(good and result.min() >= 0))`,
};

const sensitivity: Cell = {
  id: "13.1/sensitivity",
  title: "What moves the price, and what moves the hedge?",
  prints: ["0.5726   0.5040", "0.5323   0.6074"],
  code: String.raw`import matplotlib.pyplot as plt


def smile_claim(slope=0.0, level=sigma, h=0.01):
    """The claim when each strike has its own volatility:
    level + slope * (strike - 100). Minus the slope of the call prices."""
    def call_at(strike):
        own = level + slope * (strike - 100)
        return average(lambda s: np.maximum(s - strike, 0), sigma=own)
    return (call_at(K - h) - call_at(K + h)) / (2 * h)


print("input                      from       to     claim at both ends")
for name, low, high, f in (
        ("volatility", 0.15, 0.25, lambda v: smile_claim(0, v)),
        ("slope of the smile", 0.0, -0.002, smile_claim),
        ("time left, years", 0.25, 2.0, lambda t: claim_value(T=t))):
    print(f"{name:<24} {low:>6} {high:>8} {f(low):>12.4f} {f(high):>8.4f}")

fig, (a, b) = plt.subplots(1, 2, figsize=(9.5, 3.6))
slopes = np.linspace(-0.002, 0.001, 13)
a.plot(100 * slopes, [smile_claim(m) for m in slopes], color="C0")
a.axhline(claim_value(), color="C4", linestyle="--")
a.set_xlabel("Smile: points of volatility per unit of strike")
a.set_ylabel("Price of the claim, for 1 paid")

days = np.geomspace(1, 252, 13)
for h, color in ((0, "C1"), (5, "C0")):
    top = []
    for d in days:
        bump = 0.02 * 100 * sigma * np.sqrt(d / 252)
        S = 100 + np.linspace(-5, 1, 9)
        value = [claim_value(s, d / 252) if h == 0 else
                 average(lambda x: ramp(x, K - h, K), s, d / 252)
                 for s in np.concatenate([S - bump, S + bump])]
        top.append(np.max(np.diff(np.reshape(value, (2, -1)), axis=0)) / 2 / bump)
    b.plot(days, top, color=color, label="claim" if h == 0 else f"ramp of {h}")
b.axhline(1 / 5, color="C4", linestyle="--")
b.set_xscale("log")
b.set_xlabel("Trading days left")
b.set_ylabel("Most shares held, for 1 paid")
b.legend()
plt.tight_layout()
plt.show()`,
};

const fit: Cell = {
  id: "13.1/fit",
  title: "How well do quotes pin down the slope at one strike?",
  prints: ["SYNTHETIC", "true value of the claim    569,849", "with one volatility        532,325"],
  code: String.raw`from scipy.stats import t as student

# SYNTHETIC quotes: volatilities at nine strikes, made here, with noise of
# 0.1 points. The true smile falls by 0.1 points per unit at the strike 100,
# and it is curved.
maker = np.random.default_rng(seed=1312)
strikes = np.arange(75, 116, 5.0)


def true_smile(k):
    return 0.20 - 0.001 * (k - 100) + 0.00003 * (k - 100)**2


quotes = true_smile(strikes) + 0.001 * maker.standard_normal(9)
truth = smile_claim(slope=-0.001)      # at the strike 100 the bend is no slope
print("SYNTHETIC quotes, in %:", np.round(100 * quotes, 1))
print(f"true value of the claim {PAYS * truth:>10,.0f}")
print(f"with one volatility     {PAYS * claim_value():>10,.0f}\n")

fig, ax = plt.subplots()
ax.plot(strikes, 100 * quotes, "o", color="C1", label="quotes (synthetic)")
fine = np.linspace(75, 115, 81)
print("        slope, points per unit      claim   uncertain by   left over")
for name, degree, color in (("line", 1, "C0"), ("curve", 2, "C2")):
    X = np.vander(strikes - 100, degree + 1, increasing=True)
    b, *_ = np.linalg.lstsq(X, quotes, rcond=None)
    left = quotes - X @ b
    free = len(quotes) - degree - 1
    s2 = left @ left / free
    cov = s2 * np.linalg.inv(X.T @ X)
    price = smile_claim(slope=b[1], level=b[0])
    # The price moves by minus the vega for each 1.00 of slope
    vega = (smile_claim(0) - smile_claim(0.001)) / 0.001
    wide = student.ppf(0.975, free) * np.sqrt(cov[1, 1])     # few quotes
    print(f"{name:<8} {100 * b[1]:>7.3f} ± {100 * wide:.3f} "
          f"{PAYS * price:>17,.0f} {PAYS * vega * wide:>14,.0f} "
          f"{100 * np.sqrt(s2):>11.2f}")
    ax.plot(fine, 100 * np.vander(fine - 100, degree + 1, increasing=True) @ b,
            color=color, label=f"fitted {name}")
ax.set_xlabel("Strike")
ax.set_ylabel("Volatility, %")
ax.legend()
plt.show()`,
};

const cheapest: Cell = {
  id: "13.1/cheapest",
  title: "Your turn: cheapest_cover",
  code: String.raw`import numpy as np


def cheapest_cover(strikes, bid, ask, K, pays):
    """Cover a sold claim that pays 'pays' if the share ends above K.
    Buy calls with a lower strike at the ask, and sell as many calls with
    strike K at the bid. strikes, bid and ask are arrays, K is one of the
    strikes. Give back the lower strike and the total cost of the cheapest
    cover."""
    raise NotImplementedError


strikes = np.array([90.0, 95.0, 98.0, 99.0, 100.0, 105.0])
middle = np.array([16.70, 13.35, 11.55, 10.99, 10.45, 8.02])
low, cost = cheapest_cover(strikes, middle - 0.04, middle + 0.04, 100, 1_000_000)
print(f"Buy the calls with strike {low:.0f}. Cost {cost:,.0f}")`,
  check: String.raw`import numpy as np
k = np.array([90.0, 95.0, 98.0, 99.0, 100.0, 105.0])
m = np.array([16.70, 13.35, 11.55, 10.99, 10.45, 8.02])
def right(k, bid, ask, K, pays):
    at = float(bid[k == K][0])
    costs = [((a - at) / (K - x) * pays, x) for x, a in zip(k, ask) if x < K]
    c, x = min(costs)
    return x, c
out = cheapest_cover(k, m - 0.04, m + 0.04, 100, 1_000_000)
expect(out is not None, "cheapest_cover gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: the lower strike and the total cost.")
low, cost = float(out[0]), float(out[1])
want = right(k, m - 0.04, m + 0.04, 100, 1_000_000)
expect(low < 100, "The strike that you buy must lie below 100. Above 100 the calls pay too little when the share ends just above the strike.")
expect(not close(cost, want[1] / 1_000_000, 1e-6), "That is the cost for a claim that pays 1. Multiply by what the claim pays.")
expect(not close(cost, (m[2] - m[4]) / 2 * 1e6, 1.0) and not close(cost, (m[3] - m[4]) * 1e6, 1.0), "You used the middle prices. You buy at the ask and sell at the bid.")
expect(not close(cost, (m[3] - m[4] - 0.08) * 1e6, 1.0), "You bought at the bid and sold at the ask. It is the other way round.")
expect(low != 99, "With strike 99 you need 1,000,000 spreads and pay the bid-ask spread on each. Did you divide by the distance of the strikes? Then compare the total cost of all lower strikes.")
expect(low != 90, "Did you divide by the distance of the strikes? A spread that is 10 wide pays 10, so you need only 100,000 of them.")
expect(low == want[0] and close(cost, want[1], 1e-3), f"The cheapest cover uses strike {want[0]:.0f} and costs {want[1]:,.0f}. Yours: {low:.0f} and {cost:,.0f}.")
tight = cheapest_cover(k, m, m, 100, 10)
expect(float(tight[0]) == 99 and close(float(tight[1]), 5.4, 1e-9), "Without a bid-ask spread the narrowest ramp is the cheapest. For a claim that pays 10 it costs 5.40.")
other = cheapest_cover(k, m - 0.02, m + 0.02, 105, 5000)
want = right(k, m - 0.02, m + 0.02, 105, 5000)
expect(float(other[0]) == want[0] and close(float(other[1]), want[1], 1e-6), "Wrong for a claim with strike 105. Do you use K from the arguments, and only strikes below it?")
order = np.array([4, 0, 3, 5, 1, 2])
mixed = cheapest_cover(k[order], (m - 0.04)[order], (m + 0.04)[order], 100, 1_000_000)
expect(float(mixed[0]) == low and close(float(mixed[1]), cost, 1e-3), "It should not matter in which order the strikes are given.")`,
  solution: String.raw`import numpy as np


def cheapest_cover(strikes, bid, ask, K, pays):
    """Cover a sold claim that pays 'pays' if the share ends above K."""
    sold = bid[strikes == K][0]                 # what one sold call brings
    lower = strikes < K
    number = pays / (K - strikes[lower])        # spreads that are needed
    cost = number * (ask[lower] - sold)
    best = cost.argmin()
    return strikes[lower][best], cost[best]


strikes = np.array([90.0, 95.0, 98.0, 99.0, 100.0, 105.0])
middle = np.array([16.70, 13.35, 11.55, 10.99, 10.45, 8.02])
low, cost = cheapest_cover(strikes, middle - 0.04, middle + 0.04, 100, 1_000_000)
print(f"Buy the calls with strike {low:.0f}. Cost {cost:,.0f}")`,
};

export const cells = { cover, check, sensitivity, fit, cheapest };
