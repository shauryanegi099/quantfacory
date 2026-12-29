import type { Cell } from "@/lib/python/types";

const needs: Cell = {
  id: "17.6/needs",
  title: "How much money does a swap need?",
  prints: ["money to borrow", "initial margin"],
  code: String.raw`import numpy as np

# The swap and the Vasicek model of lesson 17.5, under Q. Made-up numbers
r0, a, theta, sigma = 0.03, 0.10, 0.03, 0.01
step, n_dates, futures = 0.5, 20, 20_000        # 10 years, twice a year
dates = step * np.arange(n_dates + 1)

def B(t):
    return (1 - np.exp(-a * t)) / a

def bond(r, t):
    """Price of a sure 1 in t years, if the short rate is r now."""
    b = B(t)
    A = (theta - sigma**2 / (2 * a**2)) * (b - t) - sigma**2 * b**2 / (4 * a)
    return np.exp(A - np.multiply.outer(r, b))

def simulate(rng):
    """Short rate, and value today of 1 paid on each date, by future."""
    e = np.exp(-a * step)
    sd = sigma * np.sqrt((1 - e**2) / (2 * a))
    cov = sigma**2 * B(step)**2 / 2
    var = sigma**2 / a**2 * (step - 2 * B(step) + (1 - e**2) / (2 * a))
    r, area = np.full(futures, r0), np.zeros(futures)
    rates, today = [r], [np.ones(futures)]
    for _ in range(n_dates):
        x, y = rng.standard_normal((2, futures))
        area = area + theta * step + (r - theta) * B(step)
        area += cov / sd * x + np.sqrt(var - cov**2 / sd**2) * y
        r = theta + (r - theta) * e + sd * x
        rates.append(r)
        today.append(np.exp(-area))
    return np.array(rates), np.array(today)

known = bond(r0, dates[1:])
fair = (1 - known[-1]) / (step * known.sum())

def swap_value(r, k, rate=fair, spread=0.0):
    """Pay fixed, receive floating on 100, just after payment k.
    With a spread, everything is discounted at the short rate + spread."""
    if k == n_dates:
        return np.zeros_like(r)
    wait = dates[k + 1:] - dates[k]
    p = bond(r, wait)
    before = np.concatenate([np.ones_like(p[..., :1]), p[..., :-1]], axis=-1)
    pays = before - p - rate * step * p
    return 100 * (pays * np.exp(-spread * wait)).sum(axis=-1)

def paths(rate=fair, spread=0.0):
    return np.array([swap_value(r, k, rate, spread)
                     for k, r in enumerate(rates)])

rates, today = simulate(np.random.default_rng(seed=176))
V = paths()
# Initial margin of the hedge: 99% of the moves in 10 trading days
bump = 1e-4
move = np.array([np.abs(swap_value(r + bump, k) - swap_value(r - bump, k))
                 for k, r in enumerate(rates)]) / (2 * bump)
initial = 2.326 * move * sigma * np.sqrt(10 / 250)

print(f"Fair fixed rate {fair:.3%}, notional 100")
print("year   money to borrow   money received   initial margin")
for k in (0, 2, 6, 10, 14, 18):
    print(f"{dates[k]:4.0f}{np.maximum(V[k], 0).mean():15.2f}"
          f"{np.maximum(-V[k], 0).mean():17.2f}{initial[k].mean():17.2f}")`,
};

const adjust: Cell = {
  id: "17.6/adjust",
  title: "Six letters and their size",
  prints: ["CVA", "funding, cost", "initial margin"],
  code: String.raw`R = 0.40
client, own = 0.02, 0.0125            # hazard rates under Q
spread = 0.010                        # the bank borrows at overnight + 1%
capital, hurdle = 0.12, 0.10          # made-up rule: 12% of the exposure

def price(each):
    """Average over the futures, with its error."""
    return each.mean(), 1.96 * each.std() / np.sqrt(each.size)

def default_part(amount, hazard):
    alive = np.exp(-hazard * dates)
    return (1 - R) * (alive[:-1] - alive[1:]) @ (today[1:] * amount[1:])

def carry(amount, rate):
    """Pay the yearly rate on the amount, as long as the swap lasts."""
    middle = (today[1:] * amount[1:] + today[:-1] * amount[:-1]) / 2
    return rate * step * middle.sum(axis=0)

def table(V, initial):
    get, owe = np.maximum(V, 0), np.maximum(-V, 0)
    return {
        "CVA, client may fail": -default_part(get, client),
        "DVA, bank may fail": default_part(owe, own),
        "funding, cost": -carry(get, spread),
        "funding, benefit": carry(owe, spread),
        "initial margin of the hedge": -carry(initial, spread),
        "capital": -carry(capital * get, hurdle)}

annuity = step * known.sum()
print("Value to the bank                    of 100          bp a year")
for name, each in table(V, initial).items():
    m, e = price(each)
    print(f"{name:30}{m:+9.3f} ± {e:.3f}{100 * m / annuity:+12.1f}")
m, e = price(-carry(V, spread))
print(f"{'funding, both together':30}{m:+9.3f} ± {e:.3f}")`,
};

const check: Cell = {
  id: "17.6/check",
  title: "Two roads to the funding cost",
  prints: ["two values", "sum over the dates"],
  code: String.raw`# 1. Discount at the bank's own rate, or add up the interest? Swap with a
#    fixed rate of 2%, so that the client owes the bank from the start.
low = 0.02
plain = float(swap_value(np.array([r0]), 0, low)[0])
own_rate = float(swap_value(np.array([r0]), 0, low, spread)[0])
v = paths(low, spread)
# each period ends just before the payment, so add what is paid then
paid = 100 * (today[:-1] / today[1:] - 1 - low * step)
middle = (today[:-1] * v[:-1] + today[1:] * (v[1:] + paid)) / 2
m, e = price(spread * step * middle.sum(axis=0))
print(f"discounted at overnight {plain:.3f}, at the bank's rate {own_rate:.3f}")
print(f"difference of the two values {plain - own_rate:.3f}")
print(f"interest, sum over the dates {m:.3f} ± {e:.3f}")
m, e = price(carry(paths(low), spread))
print(f"short cut of the last cell {m:.3f} ± {e:.3f}")

# 2. Full margin from the client as well: nothing to borrow, nothing left
from_client = paths(low)                      # the client deposits the value
to_borrow = paths(low) - from_client          # and it goes to the hedge
print(f"funding with full margin on both sides: "
      f"{np.abs(carry(to_borrow, spread)).max():.3f}")`,
};

const whose: Cell = {
  id: "17.6/whose",
  title: "Whose cost is it?",
  prints: ["shareholders", "creditors", "together"],
  code: String.raw`def who_gains(paid, sure=102.0, rate=0.02, q=0.025, back=0.40):
    """The bank borrows 'paid' for a year at a fair rate, buys a claim on a
    sure payment, and fails with the chance q. Values today."""
    fair_debt = (1 + rate) / (1 - q + q * back)    # lenders break even
    debt = paid * fair_debt
    shareholders = (1 - q) * (sure - debt) / (1 + rate)
    old_creditors = q * (sure - back * debt) / (1 + rate)
    lenders = ((1 - q) * debt + q * back * debt) / (1 + rate) - paid
    return shareholders, old_creditors, abs(lenders), fair_debt - 1

print(f"The bank borrows at {who_gains(100)[3]:.2%}, the safe rate is 2%")
print("price paid   shareholders   old creditors   new lenders   together")
for paid in (97.0, 98.5, 99.0, 100.0, 101.0):
    s, c, n, _ = who_gains(paid)
    s, all_of_them = round(s, 6) + 0, round(s + c, 6) + 0
    print(f"{paid:10.2f}{s:+14.3f}{c:+16.3f}{n:14.3f}{all_of_them:+11.3f}")

print("\nchance to fail   borrows at   break-even price of the shareholders")
for q in (0.0, 0.01, 0.025, 0.05):
    rate = who_gains(100, q=q)[3]
    print(f"{q:14.1%}{rate:13.2%}{102 / (1 + rate):20.2f}")`,
};

const sensitivity: Cell = {
  id: "17.6/sensitivity",
  title: "What makes it large, and two banks with two prices",
  prints: ["fixed rate", "the client keeps"],
  code: String.raw`print("fixed rate   value   CVA     DVA     funding (cost, benefit, sum)")
for low in (0.010, 0.020, fair, 0.040, 0.050):
    v = paths(low)
    get, owe = np.maximum(v, 0), np.maximum(-v, 0)
    parts = [-default_part(get, client), default_part(owe, own),
             -carry(get, spread), carry(owe, spread), -carry(v, spread)]
    print(f"{low:9.2%}{v[0, 0]:+9.2f}"
          + "".join(f"{x.mean():+8.3f}" for x in parts))

print("\nfunding spread   funding cost   initial margin")
for s in (0.0, 0.005, 0.01, 0.02):
    print(f"{s:13.1%}{carry(np.maximum(V, 0), s).mean():14.3f}"
          f"{carry(initial, s).mean():16.3f}")

# Two banks put their own funding into the price of the same sure claim
strong, weak = 0.004, 0.015
claim = 100 * bond(r0, np.array([5.0]))[0]
sells_to = claim * np.exp(-5 * strong)
buys_from = claim * np.exp(-5 * weak)
print(f"\nsure 100 in 5 years: worth {claim:.2f} at the overnight rate")
print(f"the strong bank pays {sells_to:.2f}, the weak one sells at "
      f"{buys_from:.2f}")
print(f"the client keeps {sells_to - buys_from:.2f} and has no position, "
      "if the weak bank does not fail")`,
};

const fit: Cell = {
  id: "17.6/fit",
  title: "How much of the spread is the danger of failing?",
  prints: ["SYNTHETIC", "rest"],
  code: String.raw`# SYNTHETIC quotes of one bank: spreads of 12 bonds over the overnight
# curve, and of default swaps with the same length, in basis points
maker = np.random.default_rng(seed=177)
length = np.linspace(1, 10, 12)
swaps = 45 + 5 * length + maker.normal(0, 2, 12)
bonds = 25 + 45 + 5 * length + maker.normal(0, 8, 12)

rest = bonds - swaps
m, e = rest.mean(), 2.20 * rest.std(ddof=1) / np.sqrt(12)
print(f"SYNTHETIC. Bond spread {bonds.mean():.0f} bp, "
      f"default swap {swaps.mean():.0f} bp")
print(f"rest that is not default: {m:.0f} ± {e:.0f} bp")

v = paths(0.02)                               # the client owes from the start
year = carry(v, 1e-4).mean()                  # cost of one basis point
print("\nfunding adjustment of the swap at 2%, notional 100")
print(f"  whole spread in the price  {year * bonds.mean():.3f} "
      f"± {year * 2.20 * bonds.std(ddof=1) / np.sqrt(12):.3f}")
print(f"  only the rest              {year * m:.3f} ± {year * e:.3f}")
print("  nothing                    0.000")`,
};

const yours: Cell = {
  id: "17.6/funding",
  title: "Your turn: cost and benefit of funding",
  code: String.raw`import numpy as np

def funding(V, today, step, lend, borrow):
    """
    V: value of the contract to the bank. Rows are dates
    0, 1, ..., n, columns are futures. The client gives no
    margin, the hedge is margined in full.
    today: value today of 1 paid then, same shape.
    When V > 0 the bank borrows V at overnight + borrow.
    When V < 0 it receives -V and saves the spread lend.
    The interest of a period is paid on the amount at its
    END date. Returns (cost, benefit), both >= 0,
    as averages over the futures.
    """
    raise NotImplementedError

V = np.array([[0.0, 0.0], [4.0, -4.0], [2.0, -6.0]])
print(funding(V, np.ones((3, 2)), 0.5, 0.01, 0.02))`,
  check: String.raw`import numpy as np
_V = np.array([[1.0, 1.0, 1.0], [6.0, -3.0, 1.0], [9.0, 3.0, -12.0],
               [2.0, -1.0, -4.0]])
_D = np.array([[1, 1, 1], [0.9, 0.95, 1.0], [0.8, 0.9, 1.0],
               [0.7, 0.8, 1.0]])
try:
    _o = funding(_V, _D, 0.5, 0.01, 0.03)
except NotImplementedError:
    raise AssertionError("The function is still empty. Replace the last line.")
expect(_o is not None and np.size(_o) == 2,
       "Return two numbers: the cost and the benefit.")
_c, _b = (float(x) for x in _o)
_pos, _neg = np.maximum(_V, 0), np.maximum(-_V, 0)
_wc = 0.5 * 0.03 * (_D[1:] * _pos[1:]).mean(axis=1).sum()
_wb = 0.5 * 0.01 * (_D[1:] * _neg[1:]).mean(axis=1).sum()
expect(_c >= 0 and _b >= 0, "Both numbers are sizes, so neither is negative.")
expect(not close(_c, 0.5 * 0.03 * np.maximum((_D[1:] * _V[1:]).mean(axis=1),
                                             0).sum(), 1e-9),
       "Cut off at zero in each future first, then average.")
expect(not close(_c, 0.5 * 0.03 * _pos[1:].mean(axis=1).sum(), 1e-9),
       "Bring the interest to today: multiply with the discount factors.")
expect(not close(_c, 0.5 * 0.03 * (_D[:-1] * _pos[:-1]).mean(axis=1).sum(),
                 1e-9),
       "The interest of a period uses the amount at its end date.")
expect(not close(_c, 2 * _wc, 1e-9),
       "The spreads are per year, and a period lasts only step years.")
expect(not close(_c, _wc / 3, 1e-9) or close(_wc, 0, 1e-12),
       "The money that the bank needs costs the borrowing spread.")
expect(close(_c, _wc, 1e-9), f"The cost should be {_wc:.5f}, "
                             f"and you have {_c:.5f}.")
expect(close(_b, _wb, 1e-9), f"The benefit should be {_wb:.5f}, "
                             f"and you have {_b:.5f}.")`,
  solution: String.raw`import numpy as np

def funding(V, today, step, lend, borrow):
    need = np.maximum(V, 0)
    spare = np.maximum(-V, 0)
    cost = borrow * step * np.sum(
        np.mean(today[1:] * need[1:], axis=1))
    benefit = lend * step * np.sum(
        np.mean(today[1:] * spare[1:], axis=1))
    return cost, benefit

V = np.array([[0.0, 0.0], [4.0, -4.0], [2.0, -6.0]])
print(funding(V, np.ones((3, 2)), 0.5, 0.01, 0.02))`,
};

export const cells = { needs, adjust, check, whose, sensitivity, fit, yours };
