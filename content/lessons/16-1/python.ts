import type { Cell } from "@/lib/python/types";

const offers: Cell = {
  id: "16.1/offers",
  title: "Four offers in one unit",
  prints: ["Cheapest: 5.00%, paid once", "50,324.76", "5.032%"],
  code: String.raw`import numpy as np
from datetime import date

start, end = date(2026, 1, 15), date(2027, 1, 15)
days = (end - start).days                     # two dates give a number of days
loan = 1_000_000
print("Days:", days)

# What 1 has grown to at the end of the loan, by each contract's own rule
growth = {
    "5.00%, paid once": 1 + 0.0500,
    "4.95%, actual/360": 1 + 0.0495 * days / 360,
    "4.92%, monthly": (1 + 0.0492 / 12) ** 12,
    "4.90%, continuous": np.exp(0.0490),
}
print(f"{'offer':20s}{'interest':>11s}{'yearly':>9s}{'continuous':>12s}")
for name, g in growth.items():
    interest = loan * (g - 1)
    print(f"{name:20s}{interest:11,.2f}{g - 1:9.3%}{np.log(g):12.3%}")

print("Cheapest:", min(growth, key=growth.get))`,
};

const curve: Cell = {
  id: "16.1/curve",
  title: "Is the bond cheap at 109.30?",
  prints: ["A rate for each payment:  109.479", "One rate for all:         109.206", "Zero rates    [2.    2.499 2.997 3.494]"],
  code: String.raw`import numpy as np

T = np.arange(1, 5)                                   # payment dates, years
D = np.cumprod(1 / (1 + np.array([0.02, 0.03, 0.04, 0.05])))   # the curve
coupon, face, ask = 0.06, 100, 109.30

# Three kinds of rate from the one curve, all paid once a year
zero = D ** (-1 / T) - 1
before = np.concatenate([[1], D[:-1]])                # D one year earlier
forward = before / D - 1
par = (1 - D) / np.cumsum(D)
print("Discount     ", D.round(4))
print("Zero rates   ", (100 * zero).round(3))
print("Forward rates", (100 * forward).round(3))
print("Par rates    ", (100 * par).round(3))

pay = np.full(4, coupon * face)
pay[-1] += face                                       # face value at the end
price = pay @ D                                       # each with its own D
one_rate = np.sum(pay / (1 + zero[-1]) ** T)          # all at the last rate
print(f"\nA rate for each payment:  {price:.3f}")
print(f"One rate for all:         {one_rate:.3f}")
print(f"Asked:                    {ask:.3f}")
print(f"Gain on 100 million face: {1e6 * (price - ask):,.0f}")`,
};

const check: Cell = {
  id: "16.1/check",
  title: "Lock in a rate for year four, and go back",
  prints: ["Rate for year 4: 5.0000%", "Largest difference: 0.0e+00", "Paid today: 0.00"],
  code: String.raw`# 1. A loan for year 4 only, built from two loans that anybody can make today
amount = 1_000_000
lend_4 = amount * D[2]                  # lent today, for four years
borrow_3 = amount * D[2]                # borrowed today, for three years
print(f"Paid today: {lend_4 - borrow_3:.2f}")
paid_3 = borrow_3 * (1 + zero[2]) ** 3
got_4 = lend_4 * (1 + zero[3]) ** 4
print(f"Paid after year 3: {paid_3:,.0f}, received after year 4: {got_4:,.0f}")
print(f"Rate for year 4: {got_4 / paid_3 - 1:.4%}")

# 2. Forget the curve and rebuild it from the par rates alone.
#    A bond at par costs 1 = c * (D1 + ... + Dn) + Dn. Solve for the last D.
rebuilt = []
for c in par:
    rebuilt.append((1 - c * sum(rebuilt)) / (1 + c))
gap = np.abs(np.array(rebuilt) - D).max()
print(f"Largest difference: {gap.round(12):.1e}")

# 3. The zero rate, as continuous interest, is the plain average of forwards
z = -np.log(D) / T
f = np.log(1 + forward)
print("Zero rates, continuous:     ", (100 * z).round(4))
print("Average of forwards so far: ", (100 * np.cumsum(f) / T).round(4))`,
};

const sensitivity: Cell = {
  id: "16.1/sensitivity",
  title: "What does each mistake cost on 100 million?",
  prints: ["one rate for all payments", "yearly rates used as continuous", "all zero rates up 1 basis point"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def bond(rates):
    """Price of the bond from yearly zero rates, one for each payment."""
    return np.sum(pay / (1 + rates) ** T)

cases = {
    "all zero rates up 1 basis point": bond(zero + 0.0001),
    "only the 4-year rate up 1 basis point": bond(zero + [0, 0, 0, 0.0001]),
    "one rate for all payments": bond(np.full(4, zero[-1])),
    "yearly rates used as continuous": np.sum(pay * np.exp(-zero * T)),
    "365-day rates used as 360-day rates": bond(zero * 365 / 360),
}
rows = [[name, 1e6 * (p - price)] for name, p in cases.items()]
table = pd.DataFrame(rows, columns=["mistake or change", "value changes by"])
table["value changes by"] = table["value changes by"].round(-2).astype(int)
print(table.to_string(index=False))

rates = np.linspace(0, 0.12, 121)
fig, ax = plt.subplots()
ax.plot(100 * rates, 1e4 * (rates - np.log(1 + rates)), color="C1",
        label="Yearly rate used as continuous")
ax.plot(100 * rates, 1e4 * rates * (365 / 360 - 1), color="C0",
        label="360-day rate used as 365-day rate")
ax.set_xlabel("Rate, percent")
ax.set_ylabel("Error in the rate, basis points")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "16.1/fit",
  title: "Small errors in zero rates, large ones in forwards",
  prints: ["SYNTHETIC", "zero rates off by 2.0 basis points", "Year 10"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC quotes, not a real market: a smooth curve of zero rates for one
# to ten years, and every quote is off by about 2 basis points.
maker = np.random.default_rng(seed=161)
years = np.arange(1, 11)
true_z = 0.02 + 0.002 * years
noise = 0.0002

def forwards(z):
    """Forward rate of each year, from continuous zero rates of years 1, 2, ..."""
    return np.diff(z * years, prepend=0)

true_f = forwards(true_z)
quotes = true_z + noise * maker.standard_normal((5000, 10))
errors = np.array([forwards(z) for z in quotes]) - true_f
spread = 1e4 * errors.std(axis=0)
rule = 1e4 * noise * np.sqrt(years**2 + (years - 1) ** 2)
print("SYNTHETIC: zero rates off by 2.0 basis points, 5,000 sets of quotes")
for y in (1, 5, 10):
    print(f"Year {y:2d}: forward off by {spread[y - 1]:4.1f} basis points, "
          f"by the formula {rule[y - 1]:4.1f}")

fig, ax = plt.subplots()
ax.plot(years, 100 * true_z, color="C2", label="Zero rate, true")
ax.plot(years, 100 * quotes[0], "o", color="C0",
        label="Zero rate, one set of quotes")
ax.step(years, 100 * true_f, where="mid", color="C4", label="Forward rate, true")
ax.step(years, 100 * forwards(quotes[0]), where="mid", color="C1",
        label="Forward rate from the quotes")
ax.set_xlabel("Year")
ax.set_ylabel("Percent, continuous interest")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "16.1/exercise",
  title: "Your turn: forward_rates",
  code: String.raw`import numpy as np

def forward_rates(z, T):
    """Forward rate for each stretch between the dates T, the first one from
    today to T[0]. z and T are arrays; interest is continuous."""
    raise NotImplementedError


z = np.array([0.020, 0.024, 0.030])
T = np.array([0.5, 1.0, 3.0])
print(forward_rates(z, T))`,
  check: String.raw`import numpy as np
z = np.array([0.03, 0.035, 0.034])
T = np.array([0.25, 1.0, 2.0])
want = np.array([0.03, (0.035 - 0.0075) / 0.75, 0.068 - 0.035])
out = forward_rates(z, T)
expect(out is not None, "forward_rates gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, f"Three dates give three rates, the first one from today to T[0]. Yours gives {np.size(out)}.")
out = np.asarray(out, dtype=float)
expect(np.abs(out - want * np.array([0.25, 0.75, 1.0])).max() > 1e-9, "You found the interest of each stretch. Divide it by the length of the stretch.")
expect(close(out[0], 0.03, 1e-9), f"The first forward rate starts today, so it equals the first zero rate, 0.03. Yours is {out[0]:.4f}.")
expect(not close(out[1], 0.035 - 0.0075, 1e-9), "You found the interest between the two dates. Divide it by the length of the stretch.")
expect(np.abs(out - want).max() < 1e-9, f"For z = 0.03, 0.035, 0.034 and T = 0.25, 1, 2 the answer is {want.round(4)}. Yours is {out.round(4)}.")
expect(np.abs(np.asarray(forward_rates(np.full(4, 0.05), np.array([1, 2, 5, 9.0]))) - 0.05).max() < 1e-9, "On a flat curve every forward rate must equal the zero rate.")`,
  solution: String.raw`import numpy as np

def forward_rates(z, T):
    """Forward rate for each stretch between the dates T, the first one from
    today to T[0]. z and T are arrays; interest is continuous."""
    interest = z * T                             # total interest up to T
    return np.diff(interest, prepend=0) / np.diff(T, prepend=0)


z = np.array([0.020, 0.024, 0.030])
T = np.array([0.5, 1.0, 3.0])
print(forward_rates(z, T))`,
};

export const cells = { offers, curve, check, sensitivity, fit, exercise };
