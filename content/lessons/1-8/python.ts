import type { Cell } from "@/lib/python/types";

const halving: Cell = {
  id: "1.8/halving",
  title: "Find the yield by halving",
  prints: ["The bond at 95 yields 4.5319%", "after 34 halvings", "No yield between"],
  code: String.raw`import numpy as np


def bond_price(y, coupon, years):
    """What the bond's payments are worth today at the yield y."""
    t = np.arange(1, years + 1)
    return (coupon * np.exp(-y * t)).sum() + 100 * np.exp(-y * years)


def yield_by_halving(price, coupon, years, low=-0.5, high=1.0, width=1e-10):
    """Cut the range [low, high] in half until it is narrower than width."""
    if not bond_price(low, coupon, years) >= price >= bond_price(high, coupon,
                                                                 years):
        raise ValueError(f"No yield between {low:.0%} and {high:.0%}")
    tries = 0
    while high - low > width:
        middle = (low + high) / 2
        if bond_price(middle, coupon, years) > price:
            low = middle                 # too dear, so the yield is higher
        else:
            high = middle                # too cheap, so the yield is lower
        tries += 1
    return (low + high) / 2, tries


y, tries = yield_by_halving(95, coupon=4, years=10)
print(f"The bond at 95 yields {y:.4%}, after {tries} halvings")
print(f"Back to the price: {bond_price(y, 4, 10):.8f}")

try:
    yield_by_halving(150, coupon=4, years=10, low=0.0)
except ValueError as problem:
    print(f"Price 150: {problem}")
y, tries = yield_by_halving(150, coupon=4, years=10)
print(f"Price 150, with a wider range: {y:.4%}")`,
};

const newton: Cell = {
  id: "1.8/tangent",
  title: "Find the same yield with the slope",
  prints: ["4.5318722", "more costs 0.0797", "not finite"],
  code: String.raw`def bond_slope(y, coupon, years):
    """How fast the price changes with the yield. Always negative."""
    t = np.arange(1, years + 1)
    return (-(coupon * t * np.exp(-y * t)).sum()
            - 100 * years * np.exp(-y * years))


def yield_by_tangent(price, coupon, years, start=0.0, most=50, show=False):
    """Newton's method: go to where the tangent reaches the price."""
    y = start
    for step in range(1, most + 1):
        move = (bond_price(y, coupon, years) - price) / bond_slope(y, coupon,
                                                                   years)
        y = y - move
        if show:
            print(f"step {step}: {y:20.15%}   moved by {move:9.1e}")
        if not np.isfinite(y):
            raise ValueError(f"step {step}: the yield is not finite")
        if abs(move) < 1e-12:
            return y, step
    raise ValueError(f"No answer after {most} steps, last yield {y:.0%}")


y, steps = yield_by_tangent(95, coupon=4, years=10, show=True)
print(f"One basis point (0.0001) more costs {-bond_slope(y, 4, 10) / 1e4:.4f}")

for start in [0.30, 0.45, 4.5]:
    try:
        with np.errstate(all="ignore"):
            y, steps = yield_by_tangent(95, 4, 10, start)
        print(f"Start at {start:.0%}: {y:.4%} after {steps} steps")
    except ValueError as problem:
        print(f"Start at {start:.0%}: {problem}")`,
};

const check: Cell = {
  id: "1.8/check",
  title: "There and back, 2,000 times",
  prints: ["Zero-coupon bond", "Largest error", "bonds tried: 2000"],
  code: String.raw`from scipy.optimize import brentq

# Check 1: a bond without coupons has a formula, y = log(100 / price) / years
exact = np.log(100 / 70) / 8
print("Zero-coupon bond, 8 years, price 70")
print(f"  halving {yield_by_halving(70, 0, 8)[0] - exact:+.1e}, "
      f"tangent {yield_by_tangent(70, 0, 8)[0] - exact:+.1e}")

# Check 2: choose a yield, compute the price, and find the yield again
rng = np.random.default_rng(seed=1)
errors = {"halving": [], "tangent": [], "brentq": []}
work = {"halving": 0, "tangent": 0, "brentq": 0}
for _ in range(2000):
    true, coupon = rng.uniform(-0.01, 0.12), rng.uniform(0, 8)
    years = int(rng.integers(1, 31))
    price = bond_price(true, coupon, years)
    low = yield_by_halving(price, coupon, years)
    fast = yield_by_tangent(price, coupon, years)
    ready = brentq(lambda y: bond_price(y, coupon, years) - price, -0.5, 1,
                   xtol=1e-12, full_output=True)
    found = [low, fast, (ready[0], ready[1].function_calls)]
    for name, (y, count) in zip(errors, found):
        errors[name].append(abs(y - true))
        work[name] += count / 2000

print(f"\nLargest error in the yield, bonds tried: {len(errors['halving'])}")
for name in errors:
    print(f"  {name:8} {max(errors[name]):.0e}   "
          f"{work[name]:4.1f} rounds on average")`,
};

const sensitivity: Cell = {
  id: "1.8/sensitivity",
  title: "What makes a search fail?",
  prints: ["Start of the search", "a price that is wrong by 0.01"],
  code: String.raw`print("Newton: rounds until the yield is found, or what went wrong")
starts = [0.0, 0.10, 0.20, 0.30, 0.50, 1.0]
print("Start of the search" + "".join(f"{s:8.0%}" for s in starts))
for years in [2, 10, 30]:
    row = []
    for start in starts:
        try:
            with np.errstate(all="ignore"):
                row.append(yield_by_tangent(bond_price(0.045, 4, years), 4,
                                            years, start, most=200)[1])
        except ValueError as problem:
            row.append("lost" if "finite" in str(problem) else "> 200")
    print(f"  {years:2} years to run   " + "".join(f"{str(v):>8}" for v in row))

print("\nError in the yield from a price that is wrong by 0.01")
for days in [7, 30, 91, 365, 3650]:
    T = days / 365                             # one payment of 100 after T years
    price = 100 * np.exp(-0.045 * T)
    error = np.log(100 / (price - 0.01)) / T - 0.045
    print(f"  {days:4} days to run {error / 0.0001:8.2f} basis points")`,
};

const fit: Cell = {
  id: "1.8/fit",
  title: "One yield for twelve bonds?",
  prints: ["SYNTHETIC", "One yield for all", "typical miss"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.optimize import minimize_scalar

# SYNTHETIC market: the rate for t years is 5% - 2% * exp(-t / 6). Each payment
# has its own rate, and the prices are quoted with an error of about 0.10
rng = np.random.default_rng(seed=4)
years = np.array([1, 2, 3, 4, 5, 7, 8, 10, 12, 15, 20, 30])
coupons = np.array([3, 2, 5, 4, 1, 6, 3, 4, 2, 5, 4, 5])
quotes = []
for c, n in zip(coupons, years):
    t = np.arange(1, n + 1)
    rate = 0.05 - 0.02 * np.exp(-t / 6)
    pay = np.where(t == n, c + 100, c)
    quotes.append((pay * np.exp(-rate * t)).sum() + 0.10 * rng.standard_normal())
quotes = np.array(quotes)


def badness(y):
    """Sum of the squared misses if one yield y held for all bonds."""
    model = [bond_price(y, c, n) for c, n in zip(coupons, years)]
    return ((quotes - model)**2).sum()


best = minimize_scalar(badness, bounds=(0, 0.2), method="bounded",
                       options={"xatol": 1e-10})
model = np.array([bond_price(best.x, c, n) for c, n in zip(coupons, years)])
print("SYNTHETIC: twelve bonds, prices wrong by about 0.10")
print(f"One yield for all: {best.x:.3%}, typical miss "
      f"{np.sqrt(best.fun / 12):.2f} in price")

print("\nyears   miss   own yield   its error")
own = []
for c, n, q, m in zip(coupons, years, quotes, model):
    y, _ = yield_by_tangent(q, c, n)
    own.append(y)
    print(f"{n:5} {q - m:6.2f} {y:11.3%} ± {-0.10 / bond_slope(y, c, n):.3%}")

plt.plot(years, 100 * np.array(own), "o", color="C1", label="Own yield of a bond")
plt.axhline(100 * best.x, color="C0", label="One yield for all")
t = np.linspace(0.5, 30, 200)
plt.plot(t, 5 - 2 * np.exp(-t / 6), color="C2", label="True rate for t years")
plt.xlabel("Years to run")
plt.ylabel("Percent a year")
plt.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "1.8/instalments",
  title: "Your turn: monthly_rate",
  code: String.raw`import numpy as np


def monthly_rate(price, payment, months):
    """The rate r per month at which the payments are worth the price.
    The first payment is due after one month. A payment after k months
    is worth payment / (1 + r)**k today."""
    raise NotImplementedError


r = monthly_rate(600, 55, 12)
print(f"{r:.4%} a month, {(1 + r)**12 - 1:.1%} a year")`,
  check: String.raw`import numpy as np
def worth(r, pay, n): return sum(pay / (1 + r) ** k for k in range(1, n + 1))
r = monthly_rate(600, 55, 12)
expect(r is not None, "monthly_rate gives nothing back. Does it end with a return line?")
r = float(r)
expect(np.isfinite(r), "The answer is not a finite number. Where did the search start, and how flat is the curve there?")
expect(abs(r - 0.10) > 1e-6, "10% is what the shop says: 660 against 600. It ignores that you pay back a little every month.")
expect(abs(r - 0.10 / 12) > 1e-6, "You divided 10% by 12. But you owe the full 600 only in the first month.")
expect(abs(r - 1.4976664581695213) > 1e-3, "That is a rate in percent. Return a decimal, 0.015 for 1.5%.")
def early(r): return sum(55 / (1 + r) ** k for k in range(12))
expect(abs(early(r) - 600) > 0.01, "Your first payment is due today. It should come after one month.")
expect(abs(worth(r, 55, 12) - 600) < 1e-3, f"At your rate of {r:.4%} the payments are worth {worth(r, 55, 12):.2f}, and it should be 600.")
expect(abs(r - 0.014976664581695213) < 1e-7, "Close, but the search stopped too early. Ask for a narrower range.")
r2 = float(monthly_rate(1000, 30, 60))
expect(abs(worth(r2, 30, 60) - 1000) < 1e-3, "For a price of 1,000 and 60 payments of 30 the answer is wrong. Do you use the number of months?")
r3 = float(monthly_rate(100, 60, 2))
expect(abs(worth(r3, 60, 2) - 100) < 1e-3, "Two payments of 60 for a price of 100 need a rate of 13.1% a month. Is your range wide enough?")
r4 = float(monthly_rate(600, 50, 12))
expect(abs(r4) < 1e-6, "Twelve payments of 50 for a price of 600 cost nothing, so the rate is 0. Yours is something else, or the range starts above 0.")`,
  solution: String.raw`import numpy as np


def monthly_rate(price, payment, months):
    """The rate r per month at which the payments are worth the price.
    The first payment is due after one month. A payment after k months
    is worth payment / (1 + r)**k today."""
    k = np.arange(1, months + 1)

    def worth(r):
        return (payment / (1 + r)**k).sum()

    low, high = -0.5, 1.0
    while worth(high) > price:             # still too much: the rate is higher
        high = 2 * high
    if worth(low) < price:
        raise ValueError("No rate above -50% a month fits")
    while high - low > 1e-12:
        middle = (low + high) / 2
        if worth(middle) > price:
            low = middle
        else:
            high = middle
    return (low + high) / 2


r = monthly_rate(600, 55, 12)
print(f"{r:.4%} a month, {(1 + r)**12 - 1:.1%} a year")`,
};

export const cells = { halving, newton, check, sensitivity, fit, exercise };
