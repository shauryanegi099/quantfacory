import type { Cell } from "@/lib/python/types";

const loan: Cell = {
  id: "22.4/loan",
  title: "One loan, month by month",
  prints: ["1,199.10", "142,098", "month 252", "102.65"],
  code: String.raw`import numpy as np

def schedule(rate, months=360, smm=0.0):
    """Balances of a loan of 1 with equal payments. smm is the share of
    the borrowers that leave each month: a number or one per month."""
    g = rate / 12
    left = np.arange(months, -1, -1)
    planned = (1 - (1 + g)**-left) / (1 - (1 + g)**-months)
    stay = np.cumprod(np.append(1.0, 1 - np.broadcast_to(smm, months)))
    return planned * stay

def price(own, market, smm=0.0, fee=0.005):
    """What 100 of the pool are worth, if investors earn own - fee and
    could earn market - fee elsewhere. The market rate stays."""
    b = schedule(own, smm=smm)
    i, y = (own - fee) / 12, (market - fee) / 12
    cash = b[:-1] * (1 + i) - b[1:]          # interest and money back
    return 100 * np.sum(cash * (1 + y)**-np.arange(1.0, 361))

b = 200_000 * schedule(0.06)
pay = b[0] * 1.005 - b[1]
print(f"Loan of 200,000 at 6%: {pay:,.2f} a month")
print(f"Still owed after 15 of 30 years: {b[180]:,.0f}")
print(f"Half is paid back only after month {np.argmax(b <= 100_000 + 1e-6)}")

def yearly_speed(gain):
    """Share of borrowers that leave in a year. gain: own rate less the
    market rate, in points."""
    return 0.05 + 0.45 / (1 + np.exp(-(gain - 1.0) / 0.3))

monthly = lambda yearly: 1 - (1 - yearly)**(1 / 12)
print("\nMarket rate   nobody leaves   the pool   leave in a year")
for m in (0.04, 0.05, 0.06, 0.07, 0.08):
    speed = yearly_speed(100 * (0.06 - m))
    print(f"{m:8.0%}      {price(0.06, m):10.2f}   "
          f"{price(0.06, m, monthly(speed)):10.2f}   {speed:12.0%}")`,
};

const pool: Cell = {
  id: "22.4/pool",
  title: "The pool when rates move",
  prints: ["6.00%", "Nobody leaves", "Rates follow their average path", "The option costs", "Traded at 100"],
  code: String.raw`r0, pull, usual, luck = 0.045, 0.12, 0.05, 0.012    # the short rate, lesson 16.5
n = 10_000                                           # half of them mirrored
half = np.random.default_rng(seed=224).standard_normal((360, n // 2))
z = np.hstack([half, -half])

def zero_rate(r, T, luck):
    """Zero rate for T years in the Vasicek model."""
    B = (1 - np.exp(-pull * T)) / pull
    A = ((usual - luck**2 / (2 * pull**2)) * (B - T)
         - luck**2 * B**2 / (4 * pull))
    return (B * r - A) / T

margin = 0.06 - zero_rate(r0, 10, luck)      # so that new loans cost 6% today

def pool_price(speed, start=r0, luck=luck, extra=0.0, own=0.06, fee=0.005):
    """Average value of 100 of the pool over all futures of the rate.
    extra is added to the short rate when we discount."""
    stays = np.exp(-pull / 12)
    size = luck * np.sqrt((1 - stays**2) / (2 * pull))
    planned = schedule(own)
    r = np.full(n, start)
    d, stay, total = np.ones(n), np.ones(n), np.zeros(n)
    for k in range(360):
        rate_now = zero_rate(r, 10, luck) + margin
        leave = monthly(speed(100 * (own - rate_now)))
        new_r = usual + (r - usual) * stays + size * z[k]
        d = d * np.exp(-((r + new_r) / 2 + extra) / 12)
        before = planned[k] * stay
        stay = stay * (1 - leave)
        after = planned[k + 1] * stay
        total += d * (before * (1 + (own - fee) / 12) - after)
        r = new_r
    return 100 * total.mean(), 196 * total.std() / np.sqrt(n)

nobody = lambda gain: 0 * gain
print(f"A new loan costs {zero_rate(r0, 10, luck) + margin:.2%} today")
free, e1 = pool_price(nobody)
real, e2 = pool_price(yearly_speed)
calm, _ = pool_price(yearly_speed, luck=1e-6)
calm_free, _ = pool_price(nobody, luck=1e-6)
print(f"Nobody leaves:                    {free:6.2f} ± {e1:.2f}")
print(f"The pool:                         {real:6.2f} ± {e2:.2f}")
print(f"Rates follow their average path:  {calm:6.2f}   (nobody leaves: "
      f"{calm_free:.2f})")
print(f"The option costs the investor     {free - real:6.2f} of 100")

# The pool trades at 100. Which extra rate makes the model agree?
low, high = 0.0, 0.02
for _ in range(9):
    middle = (low + high) / 2
    too_dear = pool_price(yearly_speed, extra=middle)[0] > 100
    low, high = (middle, high) if too_dear else (low, middle)
print(f"Traded at 100, the pool pays {middle:.2%} a year above the short rate")`,
};

const check: Cell = {
  id: "22.4/check",
  title: "Two tests that need no model of borrowers",
  prints: ["100.00", "All passed: True"],
  code: String.raw`# Test 1: if the investor earns exactly the market rate, the price is 100,
# whatever the borrowers do. Try it with wild random speeds.
rng = np.random.default_rng(seed=6)
worst = 0
for _ in range(500):
    wild = rng.uniform(0, 0.3, 360) * (rng.random(360) < 0.5)
    worst = max(worst, abs(price(0.06, 0.06, wild) - 100))
print(f"Own rate = market rate, 500 random histories: 100.00, "
      f"largest gap {worst:.1e}")

# Test 2: without leavers the pool is a row of fixed payments. Their value
# follows from the zero-coupon bonds of the model, without any simulation.
b = schedule(0.06)
cash = b[:-1] * (1 + 0.055 / 12) - b[1:]
T = np.arange(1, 361) / 12
exact = 100 * np.sum(cash * np.exp(-zero_rate(r0, T, luck) * T))
print(f"Nobody leaves: {free:.2f} ± {e1:.2f} simulated, "
      f"{exact:.2f} from bond prices")
print("All passed:", bool(worst < 1e-9 and abs(free - exact) < 1.5 * e1 + 0.05))`,
};

const sensitivity: Cell = {
  id: "22.4/sensitivity",
  title: "A duration that runs away",
  prints: ["Rates move by", "duration"],
  code: String.raw`import matplotlib.pyplot as plt

shifts = np.array([-3, -2, -1, 0, 1, 2, 3]) / 100      # of the short rate
p = np.array([pool_price(yearly_speed, r0 + s)[0] for s in shifts])
q = np.array([pool_price(nobody, r0 + s)[0] for s in shifts])
m = zero_rate(r0 + shifts, 10, luck) + margin          # the new mortgage rate

def duration(v):
    return -np.gradient(v, m) / v

print("Rates move by   new loan    pool   duration   if nobody leaves")
for s, a, v, own, free_own in zip(shifts, m, p, duration(p), duration(q)):
    print(f"{100 * s:+6.0f} points {a:11.2%} {v:9.2f} {own:8.1f} "
          f"{free_own:14.1f}")

print("\nMore luck in rates makes the option dearer:")
for v in (0.006, 0.012, 0.018):
    cost = pool_price(nobody, luck=v)[0] - pool_price(yearly_speed, luck=v)[0]
    print(f"  luck {v:.1%}: the option costs {cost:.2f}")

fig, ax = plt.subplots()
ax.plot(100 * m, q, color="C4", label="Nobody may leave")
ax.plot(100 * m, p, color="C0", label="The pool")
ax.axhline(100, color="C2", linestyle="--", label="What the borrowers owe")
ax.set_xlabel("Rate for new loans, %")
ax.set_ylabel("Value of 100 owed")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "22.4/fit",
  title: "Speeds of a synthetic pool",
  prints: ["SYNTHETIC", "First wave", "Second wave"],
  code: String.raw`import matplotlib.pyplot as plt
from scipy.optimize import curve_fit

# SYNTHETIC pool of 20,000 borrowers, not real loans. Each has a hurdle: the
# gain in points at which they bother to change the loan. A quarter never do.
maker = np.random.default_rng(seed=30)
hurdle = np.where(maker.random(20_000) < 0.25, 99, maker.normal(1.1, 0.4, 20_000))
months = np.arange(96)
gain = 0.2 + 1.5 * np.sin(2 * np.pi * months / 48)**2 * (months < 96)
here = np.ones(20_000, bool)
seen = []
for g in gain:
    move = maker.random(20_000) < 0.004                      # they move house
    act = (g > hurdle) & (maker.random(20_000) < 0.12)       # and few hurry
    leave = here & (move | act)
    seen.append(leave.sum() / here.sum())
    here &= ~leave
speed = 1 - (1 - np.array(seen))**12

def curve(x, low, high, middle, width):
    return low + (high - low) / (1 + np.exp(-(x - middle) / width))

first = months < 24
par, _ = curve_fit(curve, gain[first], speed[first], p0=(0.05, 0.6, 1, 0.3),
                   bounds=([0, 0, 0, 0.05], [0.3, 1, 3, 1]))
print("SYNTHETIC pool, 96 months. Curve fitted to the first 24 months")
print(f"Speeds: {par[0]:.0%} without a gain, up to {par[1]:.0%}; "
      f"half way at {par[2]:.1f} points")
for name, a in (("First", 0), ("Second", 24), ("Third", 48), ("Fourth", 72)):
    w = slice(a, a + 24)
    top = gain[w] > 1.4
    print(f"{name} wave: seen {speed[w][top].mean():.0%} at the top, "
          f"curve says {curve(gain[w][top], *par).mean():.0%}")
print(f"Still here at the end: {here.mean():.0%} of all borrowers")

fig, ax = plt.subplots()
ax.plot(months, 100 * speed, color="C1", label="Seen")
ax.plot(months, 100 * curve(gain, *par), color="C0", label="Curve")
ax.set_xlabel("Months")
ax.set_ylabel("Leave in a year, %")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "22.4/exercise",
  title: "Your turn: interest only",
  code: String.raw`import numpy as np

def interest_only(own, market, yearly, months=360, fee=0.005):
    """Value of all interest payments (own - fee) on a pool that
    owes 100 today. Each year a share 'yearly' of the borrowers
    leaves. Discount with market - fee. Payments are monthly."""
    raise NotImplementedError


print(round(interest_only(0.06, 0.06, 0.06), 2))
print(round(interest_only(0.06, 0.04, 0.48), 2))`,
  check: String.raw`import numpy as np

def right(own, market, yearly, months=360, fee=0.005):
    g, y = own / 12, (market - fee) / 12
    k = np.arange(months)
    planned = (1 - (1 + g) ** -(months - k)) / (1 - (1 + g) ** -months)
    b = 100 * planned * (1 - yearly) ** (k / 12)
    return float(np.sum(b * (own - fee) / 12 / (1 + y) ** (k + 1)))

out = interest_only(0.06, 0.06, 0.06)
expect(out is not None, "interest_only gives nothing back. Does it end with a return line?")
want = right(0.06, 0.06, 0.06)
expect(not close(out, right(0.06, 0.06, 0.0), 0.01), "Nobody leaves your pool. Multiply the planned balance by the share that is still there.")
expect(not close(out, want * 6 / 5.5, 0.01), "The investor gets own - fee, not own.")
expect(not close(out, want * (1 + 0.055 / 12), 0.005), "The first payment comes after one month, not today.")
expect(close(out, want, 0.02), f"For 6%, 6% and 6% leavers the value is {want:.2f}. Yours is {float(out):.2f}.")
low = interest_only(0.06, 0.04, 0.48)
expect(close(low, right(0.06, 0.04, 0.48), 0.02), f"With a market rate of 4% and 48% leavers it is {right(0.06, 0.04, 0.48):.2f}. Yours is {float(low):.2f}. Do you discount with the market rate less the fee?")
expect(close(interest_only(0.05, 0.07, 0.1, 180), right(0.05, 0.07, 0.1, 180), 0.02), "It fails for a loan over 180 months. Use the argument months.")`,
  solution: String.raw`import numpy as np

def interest_only(own, market, yearly, months=360, fee=0.005):
    """Value of all interest payments (own - fee) on a pool that
    owes 100 today. Each year a share 'yearly' of the borrowers
    leaves. Discount with market - fee. Payments are monthly."""
    g, y = own / 12, (market - fee) / 12
    k = np.arange(months)                 # balance before payment k+1
    planned = (1 - (1 + g)**-(months - k)) / (1 - (1 + g)**-months)
    stay = (1 - yearly)**(k / 12)
    interest = 100 * planned * stay * (own - fee) / 12
    return np.sum(interest / (1 + y)**(k + 1))


print(round(interest_only(0.06, 0.06, 0.06), 2))
print(round(interest_only(0.06, 0.04, 0.48), 2))`,
};

export const cells = { loan, pool, check, sensitivity, fit, exercise };
