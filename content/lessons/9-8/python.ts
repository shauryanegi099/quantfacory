import type { Cell } from "@/lib/python/types";

const price: Cell = {
  id: "9.8/price",
  title: "Is 3.60% a fair offer?",
  prints: ["Fair fixed rate:      3.4512%", "Rink gives away:      55,333 on day one", "Weights: [0.264 0.256 0.246 0.234]"],
  code: String.raw`import numpy as np

N = 10_000_000                                # notional
F = np.array([0.02, 0.03, 0.04, 0.05])        # forward rate of each year
tau = np.ones(4)                              # length of each period, years
quoted = 0.0360                               # what the bank asks for

# From one forward rate to the next discount factor
D = np.cumprod(1 / (1 + tau * F))
print("Discount factors:", D.round(5))

# The floating side is worth 1 - D[-1], the fixed side K times the annuity
floating = 1 - D[-1]
A = np.sum(tau * D)
S = floating / A
print(f"Annuity:              {A:.4f}")
print(f"Fair fixed rate:      {S:.4%}")

# The same number as an average of the forward rates
weights = tau * D / A
print("Weights:", weights.round(3))
print(f"Weighted average:     {weights @ F:.4%}")
print(f"Plain average:        {F.mean():.4%}")

value = N * (floating - quoted * A)           # for the side that pays fixed
print(f"\nAt {quoted:.2%} the swap is worth {value:,.0f} to the rink")
print(f"Rink gives away:      {-value:,.0f} on day one")`,
};

const check: Cell = {
  id: "9.8/check",
  title: "Two bonds against the swap, in 10,000 futures",
  prints: ["Fixed rate 3.4512%: needed on day one 0", "Fixed rate 3.6000%: needed on day one 55,333", "largest amount left over in any year 0.00"],
  code: String.raw`# Do it yourself instead of asking the bank. Receive fixed and pay floating:
#   borrow N overnight, again and again, and buy a bond that pays the fixed rate.
# Add the swap that pays fixed. Then every year must end at zero.
rng = np.random.default_rng(seed=98)
futures, days = 10_000, 250

for K in (S, quoted):
    bond = N * (K * A + D[-1])                # price of a bond with coupon K
    largest = 0.0
    for year in range(4):
        # overnight rates of the year: any pattern will do. This one wanders.
        start = F[year] + 0.005 * year * rng.standard_normal((futures, 1))
        steps = 0.005 / np.sqrt(days) * rng.standard_normal((futures, days))
        overnight = start + steps.cumsum(axis=1)
        R = np.prod(1 + overnight / days, axis=1) - 1   # compounded in arrears

        cash = N * K                          # coupon of the bond
        cash = cash - N * R                   # interest on the overnight loan
        cash = cash + N * (R - K)             # the swap: receive R, pay K
        largest = max(largest, np.abs(cash).max())
    print(f"Fixed rate {K:.4%}: needed on day one {abs(bond - N):,.0f}, "
          f"largest amount left over in any year {largest:.2f}")

print("At the end the bond pays back 10,000,000, and that repays the loan.")
print(f"The floating rate of year 4 ran from {R.min():.1%} to {R.max():.1%}")`,
};

const sensitivity: Cell = {
  id: "9.8/sensitivity",
  title: "What moves the fair rate, and what does it cost?",
  prints: ["all rates 1 point up", "later rates 1 point up", "eight years instead of four"],
  code: String.raw`import matplotlib.pyplot as plt
import pandas as pd

def fair_and_value(forwards, fixed=S):
    """Fair rate of a new swap, and value of paying 'fixed' on N."""
    d = np.cumprod(1 / (1 + np.asarray(forwards)))
    return (1 - d[-1]) / d.sum(), N * (1 - d[-1] - fixed * d.sum())

cases = {
    "as quoted": F,
    "all rates 1 point up": F + 0.01,
    "all rates 1 point down": F - 0.01,
    "first year 1 point up": F + [0.01, 0, 0, 0],
    "later rates 1 point up": F + [0, 0.01, 0.01, 0.01],
    "order reversed": F[::-1],
    "eight years instead of four": np.r_[F, F[-1], F[-1], F[-1], F[-1]],
}
rows = [[name, *fair_and_value(f)] for name, f in cases.items()]
table = pd.DataFrame(rows, columns=["forward rates", "fair rate", "value"])
table["fair rate"] = (100 * table["fair rate"]).round(3)
table["value"] = table["value"].round(-3).astype(int)
print(table.to_string(index=False))

shift = np.linspace(-0.02, 0.02, 41)
fig, ax = plt.subplots()
for years, color in ((2, "C4"), (4, "C2"), (10, "C1")):
    f = np.interp(np.arange(years), np.arange(4), F)      # flat after year 4
    fair, _ = fair_and_value(f)
    values = [fair_and_value(f + s, fair)[1] / 1e6 for s in shift]
    ax.plot(100 * shift, values, color=color, label=f"{years} years")
ax.axhline(0, color="C3", linewidth=0.8)
ax.set_xlabel("All rates move by, points")
ax.set_ylabel("Value of paying fixed, millions")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "9.8/fit",
  title: "Does the fixed rate forecast the floating rate?",
  prints: ["SYNTHETIC", "12 swaps that do not overlap", "Fixed minus floating"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC history, not a real market: 50 years of quarters. The floating
# rate is pulled towards 3%. Forward rates = best forecast + an extra that
# grows with the wait: 0.25 points for each year ahead.
maker = np.random.default_rng(seed=16)
quarters, keep, usual, extra = 200, 0.95, 0.03, 0.0025
r = np.full(quarters + 20, usual)
for q in range(1, len(r)):
    r[q] = usual + keep * (r[q - 1] - usual) + 0.004 * maker.standard_normal()

fixed, came = np.zeros(quarters), np.zeros(quarters)
for q in range(quarters):
    ahead = usual + keep ** np.arange(16) * (r[q] - usual)  # best forecast
    forward = ahead.reshape(4, 4).mean(axis=1) + extra * np.arange(4)
    d = np.cumprod(1 / (1 + forward))
    fixed[q] = (1 - d[-1]) / d.sum()                    # what the market asks
    w = d / d.sum()
    came[q] = w @ r[q:q + 16].reshape(4, 4).mean(axis=1)    # what then came

gap = 100 * (fixed - came)
own = gap[::16][:12]              # one swap every four years, none overlap
mean, se = own.mean(), own.std(ddof=1) / np.sqrt(len(own))
true = 100 * np.mean(extra * np.arange(4))
print("SYNTHETIC: 50 years of quarters, 12 swaps that do not overlap")
print(f"Fixed minus floating, average: {mean:.2f} points")
print(f"95% range: {mean - 2.20 * se:.2f} to {mean + 2.20 * se:.2f}")
print(f"Built into the data: about {true:.2f}")
print(f"Typical miss of one swap: {own.std(ddof=1):.2f} points")
wrong = gap.std(ddof=1) / np.sqrt(quarters)
print(f"Error if 200 linked quarters are taken as independent: "
      f"{wrong:.2f} instead of {se:.2f}")

t = np.arange(quarters) / 4
fig, ax = plt.subplots()
ax.plot(t, 100 * fixed, color="C0", label="Fixed rate asked for four years")
ax.plot(t, 100 * came, color="C1", label="Floating rate that then came")
ax.set_xlabel("Year in which the swap starts")
ax.set_ylabel("Percent a year")
ax.legend()
plt.show()`,
};

const exercise: Cell = {
  id: "9.8/exercise",
  title: "Your turn: swap_value",
  code: String.raw`import numpy as np

def swap_value(fixed, D, notional):
    """Value for the side that PAYS the fixed rate, right after a payment.
    D holds the discount factors of the yearly payments still to come."""
    raise NotImplementedError


# One year later: rates have fallen by a point, three payments are left
D_now = [1 / 1.02, 1 / 1.02 / 1.03, 1 / 1.02 / 1.03 / 1.04]
print(f"{swap_value(0.034512, D_now, 10_000_000):,.0f}")`,
  check: String.raw`import numpy as np
D = [0.97, 0.93, 0.88]
want = 1000 * (1 - 0.88 - 0.05 * (0.97 + 0.93 + 0.88))
out = swap_value(0.05, D, 1000)
expect(out is not None, "swap_value gives nothing back. Does it end with a return line?")
expect(np.ndim(out) == 0, f"Return one number. Yours has {np.size(out)}.")
expect(not close(out, -want, 1e-9), "The size is right and the sign is not. That is the value for the side that receives fixed.")
expect(not close(out, want / 1000, 1e-12), "That is the value for a notional of 1. Multiply by the notional.")
expect(not close(out, 1000 * (1 - 0.05 * sum(D)), 1e-9) and not close(out, 1000 * (0.88 - 0.05 * sum(D)), 1e-9), "The floating side is worth 1 minus the last discount factor, for each 1 of notional.")
expect(not close(out, 1000 * (1 - 0.88 - 0.05 * 3), 1e-9), "Each fixed payment needs its discount factor. Yours counts all three in full.")
expect(not close(out, 1000 * (1 - 0.88 - 0.05 * 0.88), 1e-9), "Only the last fixed payment is in there. Add up all discount factors.")
expect(close(out, want, 1e-6), f"For a fixed rate of 5%, D = 0.97, 0.93, 0.88 and a notional of 1,000 the value is {want:.2f}. Yours is {float(out):.2f}.")
fair = (1 - 0.88) / sum(D)
expect(close(swap_value(fair, np.array(D), 1e6), 0, 1e-6), "At the fair rate the value must be zero.")
expect(close(swap_value(0.03, [0.95], 100), 100 * (0.05 - 0.03 * 0.95), 1e-9), "It fails when only one payment is left.")`,
  solution: String.raw`import numpy as np

def swap_value(fixed, D, notional):
    """Value for the side that PAYS the fixed rate, right after a payment.
    D holds the discount factors of the yearly payments still to come."""
    D = np.asarray(D)
    floating_side = 1 - D[-1]            # the sum of D[i-1] - D[i]
    fixed_side = fixed * D.sum()
    return notional * (floating_side - fixed_side)


# One year later: rates have fallen by a point, three payments are left
D_now = [1 / 1.02, 1 / 1.02 / 1.03, 1 / 1.02 / 1.03 / 1.04]
print(f"{swap_value(0.034512, D_now, 10_000_000):,.0f}")`,
};

export const cells = { price, check, sensitivity, fit, exercise };
