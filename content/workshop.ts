/**
 * The five functions the author writes for the papers.
 *
 * RULE: never add a solution here, in a hint, in a test, or anywhere else on this site.
 * Checks may compare with reference numbers and say what is wrong. They may not say how to fix it in code.
 */
import type { Cell } from "@/lib/python/types";

export interface Exercise {
  key: string;
  name: string;
  file: string;
  stage: string;
  asks: string;
  lessons: string[];
  /** exercises that must be written first */
  needs: string[];
  think: string[];
  cell: Cell;
}

const CONSTANTS = String.raw`
from math import exp, isnan, sqrt
import numpy as np
F, T7, D7 = 25_000.0, 7 / 365, exp(-0.065 * 7 / 365)
`;

export const EXERCISES: Exercise[] = [
  {
    key: "fn-black76",
    name: "black76_price",
    file: "pricing.py",
    stage: "build-the-tools",
    asks: "The price of a European option on a forward.",
    lessons: ["9.4", "11.5", "11.6"],
    needs: [],
    think: [
      "Why does the formula use the forward, with no dividend or spot price in it?",
      "What do N(d1) and N(d2) each mean?",
      "What must the price become as the volatility goes to 0? That is a free test case.",
    ],
    cell: {
      id: "workshop/black76_price",
      title: "pricing.py",
      code: String.raw`"""Black-76 price of a European option on a forward."""


def black76_price(F, K, T, sigma, D, kind):
    """
    F      forward price for the option's expiry
    K      strike
    T      time to expiry in years
    sigma  volatility as a decimal, so 13% is 0.13
    D      discount factor to expiry, exp(-r * T)
    kind   "call" or "put"
    """
    raise NotImplementedError("black76_price")
`,
      check: `${CONSTANTS}
f = black76_price
c = f(F, 25_000.0, T7, 0.13, D7, "call")
expect(c is not None, "The function gives nothing back. Does it end with a return line?")
expect(not close(c, 179.3283 / D7, 5e-3), "Your call is too high by exactly the discount factor. You have the value on the expiry date, not today.")
expect(not close(c, 179.3283 / 2, 0.5), "Your call is about half of what it should be.")
expect(close(c, 179.3283, 5e-5), f"With F = K = 25,000, volatility 13% and 7 days, the call should be 179.3283. Yours is {float(c):.4f}. Check the units: volatility as 0.13 and T in years.")
p = f(F, 24_500.0, T7, 0.13, D7, "put")
expect(not (p < 0), "Your put is negative. Look at the signs in the put.")
expect(close(p, 29.2192, 5e-5), f"The call is right. The 24,500 put should be 29.2192 and yours is {float(p):.4f}.")
for K in (22_000.0, 25_000.0, 27_000.0):
    gap = f(F, K, 30 / 365, 0.15, 0.99, "call") - f(F, K, 30 / 365, 0.15, 0.99, "put")
    expect(close(gap, 0.99 * (F - K), 1e-6), f"Put-call parity fails at strike {K:,.0f}: call minus put should be {0.99 * (F - K):,.2f}, yours is {gap:,.2f}.")
expect(close(f(F, 24_000.0, 30 / 365, 1e-4, 1.0, "call"), 1_000, 1e-3), "With almost no volatility, a call 1,000 in the money should be worth 1,000.")
`,
    },
  },
  {
    key: "fn-implied-vol",
    name: "implied_vol",
    file: "implied_vol.py",
    stage: "build-the-tools",
    asks: "The volatility that makes Black-76 match a market price.",
    lessons: ["1.8", "14.1", "14.2"],
    needs: ["fn-black76"],
    think: [
      "Why is there exactly one answer when the price is possible? Look at the sign of vega.",
      "Newton's method is fast but can fail far from the money. Why? What is safer?",
      "Which prices can no volatility produce?",
    ],
    cell: {
      id: "workshop/implied_vol",
      title: "implied_vol.py",
      code: String.raw`"""Implied volatility: the sigma that makes Black-76 match a price."""

# In the project this file starts with:  from pricing import black76_price
# On this site, your black76_price from the exercise above is already loaded.


def implied_vol(price, F, K, T, D, kind):
    """Return a decimal (0.13 for 13%).

    Return float("nan") when the price is outside the no-arbitrage bounds:
        call:  D * max(F - K, 0) < price < D * F
        put:   D * max(K - F, 0) < price < D * K
    """
    raise NotImplementedError("implied_vol")
`,
      check: `${CONSTANTS}
f = implied_vol
v = f(179.3283, F, 25_000.0, T7, D7, "call")
expect(v is not None, "The function gives nothing back. Does it end with a return line?")
expect(not close(v, 13, 0.01), "Your answer is 13. The function should return a decimal, 0.13.")
expect(close(v, 0.13, 1e-6), f"A 7-day call at 179.3283 has a volatility of 0.13. Yours is {float(v):.6f}.")
expect(close(f(29.2192, F, 24_500.0, T7, D7, "put"), 0.13, 1e-5), "The call works. The 24,500 put at 29.2192 should also give 0.13.")
for sigma in (0.08, 0.13, 0.45):
    for days in (3, 30, 91):
        for K, kind in ((0.97 * F, "put"), (1.03 * F, "call")):
            T, D = days / 365, exp(-0.065 * days / 365)
            price = black76_price(F, K, T, sigma, D, kind)
            if price < 0.05:
                continue
            got = f(price, F, K, T, D, kind)
            expect(close(got, sigma, 1e-6), f"Turning a price into a volatility and back fails for a {kind} at {K / F:.0%} of the forward with {days} days left: expected {sigma}, got {got}.")
for price, K, kind, why in (
    (D7 * 1_000 - 1, 24_000.0, "call", "is below the value of exercising"),
    (D7 * F + 1, 24_000.0, "call", "is more than the forward itself"),
    (D7 * 1_000 - 1, 26_000.0, "put", "is below the value of exercising"),
    (0.0, 25_000.0, "put", "is zero"),
):
    got = f(price, F, K, T7, D7, kind)
    expect(got is not None and isnan(got), f'A {kind} price that {why} is impossible, so the answer should be float("nan"). Yours is {got}.')
`,
    },
  },
  {
    key: "fn-forward",
    name: "implied_forward",
    file: "forwards.py",
    stage: "build-the-tools",
    asks: "The forward price hidden in a set of calls and puts.",
    lessons: ["9.4", "9.7"],
    needs: [],
    think: [
      "Each strike gives its own estimate of the forward. How will you combine them?",
      "Closing prices at different strikes are not from the same instant. Which way of combining is least upset by one stale price?",
    ],
    cell: {
      id: "workshop/implied_forward",
      title: "forwards.py",
      code: String.raw`"""Forward price from put-call parity, C - P = D * (F - K)."""


def implied_forward(strikes, calls, puts, D):
    """Return one number, F.

    strikes, calls, puts   equal-length sequences for one day and one expiry
    D                      discount factor
    """
    raise NotImplementedError("implied_forward")
`,
      check: `${CONSTANTS}
K = np.arange(24_800, 25_201, 50.0)
puts = 150 + 0.4 * (K - 25_000) + 0.0004 * (K - 25_000) ** 2
calls = puts + D7 * (25_037.5 - K)
got = implied_forward(K, calls, puts, D7)
expect(got is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.ndim(got) == 0, f"Return one number, not {np.size(got)} of them. How will you combine the strikes?")
expect(not close(got, 25_000 + 37.5 * D7, 0.03), "You are off by a small amount that looks like a missing discount factor.")
expect(close(got, 25_037.5, 1e-6), f"These prices were built from a forward of 25,037.50. Yours is {float(got):,.4f}.")
stale = calls.copy()
stale[0] += 60
moved = implied_forward(K, stale, puts, D7)
expect(close(moved, 25_037.5, 2), f"Exact prices work. But when one call out of nine is stale by 60 points, your forward moves by {abs(float(moved) - 25_037.5):.1f}. One bad strike should not matter that much.")
expect(close(implied_forward(list(K), list(calls), list(puts), D7), 25_037.5, 1e-6), "It works with arrays but not with plain lists.")
`,
    },
  },
  {
    key: "fn-gap-shift",
    name: "gap_shift",
    file: "significance.py",
    stage: "freeze-plan-1",
    asks: "The change in the average gap after the reform, with an honest standard error.",
    lessons: ["3.3", "3.6", "3.9"],
    needs: [],
    think: [
      "If today's gap is high, tomorrow's probably is too. Why does that make the ordinary standard error too small?",
      "Your dates are not evenly spaced. What does “lag 1” mean then, and is that a problem? Settle this before Gate 3.",
    ],
    cell: {
      id: "workshop/gap_shift",
      title: "significance.py",
      code: String.raw`"""The main statistical test of Paper 1."""


def gap_shift(gap, after, lags):
    """Return (estimate, std_error).

    gap    one number per date, in time order: Bank Nifty's measure minus Nifty's
    after  True for dates after the reform, False for dates before
    lags   number of Newey-West lags (0 means no correction)

    estimate   average gap after, minus average gap before
    std_error  Newey-West with Bartlett weights, no small-sample correction
    """
    raise NotImplementedError("gap_shift")
`,
      check: `${CONSTANTS}
gap = np.array([1.0, 2.0, 3.0, 10.0, 12.0])
after = np.array([False, False, False, True, True])
got = gap_shift(gap, after, 0)
expect(got is not None, "The function gives nothing back. Does it end with a return line?")
expect(np.size(got) == 2, "Return two things: the estimate and its standard error.")
est, se = got
expect(not close(est, -9, 1e-9), "Your sign is reversed. The estimate is after minus before.")
expect(close(est, 9, 1e-9), f"Before averages 2 and after averages 11, so the change is 9. Yours is {float(est):g}.")
want = (2 / 9 + 2 / 4) ** 0.5
expect(not close(se, want**2, 1e-6), "That is the variance. The standard error is its square root.")
expect(not close(se, (1 / 3 + 1.0) ** 0.5, 1e-6), "You divide by n - 1 somewhere. This version uses no small-sample correction.")
expect(close(se, want, 1e-9), f"With 0 lags, the residuals are -1, 0, 1 before and -1, 1 after. By hand that gives {want:.6f}. Yours is {float(se):.6f}.")
rng = np.random.default_rng(20241120)
n, runs = 200, 150
late = np.arange(n) >= n // 2
alarms = {0: 0, 12: 0}
for _ in range(runs):
    x = np.zeros(n)
    kicks = rng.normal(size=n)
    for t in range(1, n):
        x[t] = 0.6 * x[t - 1] + kicks[t]
    for lags in alarms:
        e, s = gap_shift(x, late, lags)
        alarms[lags] += abs(e / s) > 1.96
expect(alarms[12] < alarms[0], "Adding lags does not reduce false alarms. The lagged terms may have no effect, or the wrong sign.")
expect(alarms[12] / runs < 0.16, f"With 12 lags and no true change, your test still raises a false alarm {alarms[12] / runs:.0%} of the time. A correct version gives roughly 10%. Check the weights, and that each lagged term counts twice.")
`,
    },
  },
  {
    key: "fn-merton",
    name: "merton_price",
    file: "models.py",
    stage: "freeze-plan-2",
    asks: "An option price when the market can jump.",
    lessons: ["4.4", "8.8", "14.9"],
    needs: ["fn-black76", "fn-implied-vol"],
    think: [
      "Given exactly n jumps, why is the log price still normal? What are its mean and variance?",
      "Why must the drift be corrected so that the expected price stays at F?",
      "How many terms are enough, and how would you prove it to a referee?",
    ],
    cell: {
      id: "workshop/merton_price",
      title: "models.py (merton_price)",
      code: String.raw`"""Merton (1976) price as a series of Black-76 prices."""

# In the project this file starts with:  from pricing import black76_price
# On this site, your black76_price from the first exercise is already loaded.


def merton_price(F, K, T, D, kind, sigma, jump_rate, jump_mean, jump_std):
    """
    jump_rate  expected jumps per year, risk-neutral
    jump_mean  mean of the LOG jump size (-0.05 means about a 5% fall)
    jump_std   standard deviation of the log jump size
    """
    raise NotImplementedError("merton_price")
`,
      check: `${CONSTANTS}
T, D = 30 / 365, exp(-0.065 * 30 / 365)
plain = merton_price(F, 24_500.0, T, D, "put", 0.13, 0.0, -0.05, 0.04)
expect(plain is not None, "The function gives nothing back. Does it end with a return line?")
expect(close(plain, black76_price(F, 24_500.0, T, 0.13, D, "put"), 1e-8), "With a jump rate of 0 the price must equal Black-76 exactly. Yours does not.")
args = dict(sigma=0.12, jump_rate=1.0, jump_mean=-0.05, jump_std=0.04)
call = merton_price(F, 24_000.0, T, D, "call", **args)
put = merton_price(F, 24_000.0, T, D, "put", **args)
expect(close(call - put, D * (F - 24_000), 1e-4), f"Put-call parity fails once there are jumps. Call minus put is {call - put:,.2f} and should be {D * 1_000:,.2f}. The expected price is probably no longer F.")
table = {7: (21.680, 15.253, 12.710, 12.361), 30: (15.134, 13.817, 13.116, 12.771), 91: (13.968, 13.622, 13.356, 13.154)}
for days, row in table.items():
    t, d = days / 365, exp(-0.065 * days / 365)
    for x, want in zip((0.94, 0.97, 1.00, 1.03), row):
        kind = "put" if x < 1 else "call"
        got = merton_price(F, x * F, t, d, kind, **args)
        low, high = (black76_price(F, x * F, t, (want + e) / 100, d, kind) for e in (-0.0006, 0.0006))
        expect(low <= got <= high, f"No-jump case and parity are right. With {days} days left and a strike at {x:.0%} of the forward, the price should have an implied volatility of {want}%. Yours has {100 * implied_vol(got, F, x * F, t, d, kind):.3f}%.")
`,
    },
  },
];

export const exercise = (key: string) => {
  const found = EXERCISES.find((e) => e.key === key);
  if (!found) throw new Error(`No exercise ${key}`);
  return found;
};
