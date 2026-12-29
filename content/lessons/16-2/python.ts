import type { Cell } from "@/lib/python/types";

const curve: Cell = {
  id: "16.2/curve",
  title: "One curve from six quotes, two rules for the gaps",
  prints: [
    "flat forwards    [2.    2.811 3.641 4.392 4.392 4.177 4.177 3.986 3.986 3.986]",
    "straight zeros   [2.    2.811 3.641 4.079 4.717 4.074 4.284 3.921 3.987 4.054]",
  ],
  code: String.raw`import numpy as np
import matplotlib.pyplot as plt
from scipy.optimize import brentq

T = np.array([1, 2, 3, 5, 7, 10.0])                       # dates with a quote
S = np.array([2.0, 2.4, 2.8, 3.4, 3.6, 3.7]) / 100        # made-up quotes

def fill(t, T, D, rule):
    """Discount factors at the dates t, from those at the quoted dates T."""
    if rule == "flat forwards":                    # straight lines through ln D
        return np.exp(np.interp(t, np.r_[0, T], np.r_[0, np.log(D)]))
    zero = -np.log(D) / T                          # straight lines through z
    return np.exp(-np.interp(t, T, zero) * t)

def bootstrap(T, S, rule):
    """One discount factor after the other, each from one quote."""
    D = np.array([])
    for n, rate in zip(T, S):
        years = np.arange(1, n + 1)                # paid once a year

        def miss(last):
            """Value of the contract minus 1, if the new factor is 'last'."""
            new = np.append(D, last)
            P = fill(years, T[:len(new)], new, rule)
            return rate * P.sum() + P[-1] - 1

        D = np.append(D, brentq(miss, 0.01, 2.0, xtol=1e-14))
    return D

years = np.arange(1, 11)
rules = ["flat forwards", "straight zeros"]
P = {}                                  # P[rule][n - 1]: factor of year n
for rule in rules:
    P[rule] = fill(years, T, bootstrap(T, S, rule), rule)
    forward = np.r_[1, P[rule][:-1]] / P[rule] - 1
    print(f"{rule:16s} {(100 * forward).round(3)}")

t = np.linspace(0.001, 10, 4000)
fig, ax = plt.subplots()
for rule, color in zip(rules, ["C0", "C1"]):
    log_D = np.log(fill(t, T, bootstrap(T, S, rule), rule))
    ax.plot(t[1:], -100 * np.diff(log_D) / np.diff(t), color=color, label=rule)
ax.set_xlabel("Years from today")
ax.set_ylabel("Forward rate, percent, continuous")
ax.legend()
plt.show()`,
};

const check: Cell = {
  id: "16.2/check",
  title: "Do both curves give back every quote?",
  prints: ["Largest error in a quote, flat forwards:  0.0e+00", "Largest error in a quote, straight zeros: 0.0e+00", "Year 2 by hand: 0.953585"],
  code: String.raw`def par(P, n):
    """The yearly rate at which a contract over n years costs 1."""
    return (1 - P[n - 1]) / P[:n].sum()

# 1. All six quotes, from the finished curve
for rule in rules:
    again = np.array([par(P[rule], int(n)) for n in T])
    error = np.abs(again - S).max().round(12)
    print(f"Largest error in a quote, {rule + ':':15s} {error:.1e}")

# 2. Years 1 to 3 have no gap, so no rule is needed and a formula does it
by_hand = []
for rate in S[:3]:
    by_hand.append((1 - rate * sum(by_hand)) / (1 + rate))
print(f"Year 2 by hand: {by_hand[1]:.6f}")
print("Differences:", np.abs(by_hand - P["flat forwards"][:3]).round(12))

# 3. What the two curves say about a rate that nobody quotes
for rule in rules:
    print(f"Four-year rate, {rule}: {100 * par(P[rule], 4):.3f}%")`,
};

const sensitivity: Cell = {
  id: "16.2/sensitivity",
  title: "Who cares about the rule?",
  prints: ["pay 1 after 5 years", "loan in year 5"],
  code: String.raw`import pandas as pd

amount = 100_000_000

def values(P, fixed):
    """Value of some contracts on 100 million. 'fixed' holds their rates."""
    before = np.r_[1, P[:-1]]
    loan = lambda n: before[n - 1] - (1 + fixed["loan"]) * P[n - 1]
    return {
        "pay 1 after 5 years": P[4],
        "pay 1 after 4 years": P[3],
        "swap over 5 years": 1 - P[4] - 0.034 * P[:5].sum(),
        "swap over 4 years": 1 - P[3] - fixed["swap"] * P[:4].sum(),
        "loan in year 4": loan(4),
        "loan in year 5": loan(5),
    }

# Rates half way between the two curves, so that both sides are treated alike
flat, zeros = P["flat forwards"], P["straight zeros"]
fixed = {"swap": (par(flat, 4) + par(zeros, 4)) / 2, "loan": 0.0439}

other_rule = pd.Series(values(zeros, fixed)) - pd.Series(values(flat, fixed))
up = bootstrap(T, S + 0.0001 * (T == 5), "flat forwards")
moved = fill(years, T, up, "flat forwards")
quote = pd.Series(values(moved, fixed)) - pd.Series(values(flat, fixed))

table = pd.DataFrame({
    "other rule": amount * other_rule,
    "5-year quote up 1 bp": amount * quote,
})
print("Change in value, on 100 million")
print(table.round(-2).astype(int).to_string())`,
};

const fit: Cell = {
  id: "16.2/fit",
  title: "A true curve, hidden behind six noisy quotes",
  prints: ["SYNTHETIC", "straight zeros"],
  code: String.raw`# SYNTHETIC market: we choose a smooth curve, compute what the six contracts
# must pay, add an error of half a basis point, and hide the curve.
def true_interest(t):
    """Total interest up to t for the forward rate
    0.04 - 0.02 exp(-t/2) + 0.02 (t/3) exp(-t/3)."""
    first = 0.04 * t - 0.04 * (1 - np.exp(-t / 2))
    return first + 0.02 * (3 * (1 - np.exp(-t / 3)) - t * np.exp(-t / 3))

true_P = np.exp(-true_interest(years))
true_F = np.r_[1, true_P[:-1]] / true_P - 1
true_S = np.array([par(true_P, int(n)) for n in T])

rng = np.random.default_rng(seed=162)
market = true_S + 0.00005 * rng.standard_normal((100, 6))
print("SYNTHETIC: 100 markets, quotes off by 0.5 basis points")
print("Error of the forward rate in basis points: average, and its spread")
print(f"{'':16s}" + "".join(f"  year {y:2d}     " for y in (3, 4, 5, 8, 10)))
for rule in rules:
    found = np.array([fill(years, T, bootstrap(T, q, rule), rule)
                      for q in market])
    F = np.column_stack([np.ones(100), found[:, :-1]]) / found - 1
    error = 1e4 * (F - true_F)
    print(f"{rule:16s}" + "".join(
        f"{error[:, y - 1].mean():6.1f} ({error[:, y - 1].std():3.1f}) "
        for y in (3, 4, 5, 8, 10)))
    zero_error = -np.log(found) / years - true_interest(years) / years
    print(f"{'':16s}zero rates: off by at most "
          f"{1e4 * np.abs(zero_error.mean(axis=0)).max():.1f} on average")`,
};

const exercise: Cell = {
  id: "16.2/exercise",
  title: "Your turn: flat_forward",
  code: String.raw`import numpy as np
from scipy.optimize import brentq

def flat_forward(known, rate, n):
    """known: discount factors of years 1 to m. rate: quote for n years, n > m,
    paid once a year. Returns the one forward rate (interest once a year) for
    the years m + 1 to n that makes the contract cost 1."""
    raise NotImplementedError


known = np.array([0.980392, 0.953585, 0.920086])
print(flat_forward(known, 0.034, 5))`,
  check: String.raw`import numpy as np
one = np.array([1 / 1.03])
out = flat_forward(one, 0.03, 4)
expect(out is not None, "flat_forward gives nothing back. Does it end with a return line?")
expect(np.size(out) == 1, "One number is asked for: the same forward rate for all missing years.")
out = float(np.squeeze(out))
expect(not close(out, np.log(1.03), 1e-6), "That is the rate with continuous interest. The task asks for interest once a year: 1 has grown to 1 + F.")
expect(not close(out, 1 / 1.03, 1e-4), "That is the factor for one year. Turn it into a rate: 1/x - 1.")
expect(close(out, 0.03, 1e-6), f"With 3% quoted for one year and for four years, every forward rate is 3%. Yours is {out:.4%}.")
D = np.cumprod(1 / (1 + np.array([0.02, 0.03, 0.045, 0.045, 0.045])))
q = (1 - D[-1]) / D.sum()
got = float(np.squeeze(flat_forward(D[:2], q, 5)))
expect(not close(got, (5 * q - 0.05) / 3, 1e-6), "The plain average of rates ignores that early payments count more. Value the payments with discount factors and search for the rate.")
expect(close(got, 0.045, 1e-6), f"For years at 2% and 3%, then three years at 4.5%, your function gives {got:.4%} for the last three. Do the first payments use the known factors, and the later ones the last known factor times powers of 1/(1 + F)?")
D = np.cumprod(1 / (1 + np.array([0.05, 0.01, 0.01])))
q = (1 - D[-1]) / D.sum()
got = float(np.squeeze(flat_forward(D[:1], q, 3)))
expect(close(got, 0.01, 1e-6), f"A falling curve: 5%, then 1% and 1%. Yours gives {got:.4%}. Is the bracket of the search wide enough?")`,
  solution: String.raw`import numpy as np
from scipy.optimize import brentq

def flat_forward(known, rate, n):
    """known: discount factors of years 1 to m. rate: quote for n years, n > m,
    paid once a year. Returns the one forward rate (interest once a year) for
    the years m + 1 to n that makes the contract cost 1."""
    ahead = np.arange(1, n - len(known) + 1)     # 1, 2, ... years past year m

    def miss(F):
        new = known[-1] / (1 + F) ** ahead
        return rate * (known.sum() + new.sum()) + new[-1] - 1

    return brentq(miss, -0.5, 1.0)


known = np.array([0.980392, 0.953585, 0.920086])
print(flat_forward(known, 0.034, 5))`,
};

export const cells = { curve, check, sensitivity, fit, exercise };
