import type { Cell } from "@/lib/python/types";

const reaction: Cell = {
  id: "14.2/reaction",
  title: "What is one tick worth in volatility?",
  prints: ["days", "one tick, in points"],
  code: String.raw`import numpy as np

F, TICK = 25_000, 0.05
z = np.linspace(-9, 9, 6001)
bell = np.exp(-z**2 / 2) / np.sqrt(2 * np.pi)

def put_by_averaging(K, days, vol):
    """Average the payoff over all prices at expiry, under Q, and discount."""
    T = days / 365
    S_T = F * np.exp(-vol**2 / 2 * T + vol * np.sqrt(T) * z)
    return np.exp(-0.065 * T) * np.trapezoid(np.maximum(K - S_T, 0) * bell, z)

print("days  below     price   one point moves it by   one tick, in points")
for days in (30, 7, 2):
    for below in (0.00, 0.03, 0.06):
        K = F * (1 - below)
        price = put_by_averaging(K, days, 0.13)
        low = put_by_averaging(K, days, 0.125)
        high = put_by_averaging(K, days, 0.135)
        per_point = high - low
        worth = f"{TICK / per_point:.3f}" if price > TICK / 2 else "no quote"
        print(f"{days:4d}  {below:4.0%} {price:10.4f} {per_point:15.4f}"
              f" {worth:>20s}")`,
};

const check: Cell = {
  id: "14.2/check",
  title: "From the floor to the cap",
  prints: ["floor", "cap", "steps that rise"],
  code: String.raw`days, K = 30, 26_500                              # a put 6% in the money
D = np.exp(-0.065 * days / 365)
print(f"floor D(K - F) = {D * (K - F):.4f},  cap D K = {D * K:.4f}\n")

vols = np.array([0.0001, 0.02, 0.05, 0.13, 0.5, 2, 5, 10, 20, 50])
prices = np.array([put_by_averaging(K, days, v) for v in vols])
print("volatility        price    above the floor    below the cap")
for v, p in zip(vols, prices):
    print(f"{v:10.2%} {p:12.4f} {p - D * (K - F):18.6f} {D * K - p:16.4f}")
print(f"steps that rise, as far as the computer can see: "
      f"{np.sum(np.diff(prices) > 0)} of {len(vols) - 1}")

# The slope at the forward. The formula of the theorem gives 28.4360 per point.
found = put_by_averaging(F, days, 0.135) - put_by_averaging(F, days, 0.125)
print(f"\nslope at the forward, per point: {found:.4f}, formula 28.4360")`,
};

const sensitivity: Cell = {
  id: "14.2/sensitivity",
  title: "When does a strike go blind?",
  prints: ["3% below", "6% below"],
  code: String.raw`import matplotlib.pyplot as plt

days = np.arange(1, 61)
for below, color in ((0.00, "C2"), (0.03, "C0"), (0.06, "C1")):
    K = F * (1 - below)
    worth = []
    for d in days:
        change = put_by_averaging(K, d, 0.135) - put_by_averaging(K, d, 0.125)
        worth.append(TICK / max(change, 1e-9))
    worth = np.array(worth)
    plt.plot(days, worth, color=color, label=f"{below:.0%} below")
    blind = days[worth > 0.1]
    last = blind.max() if len(blind) else 0
    print(f"{below:.0%} below: one tick is worth more than 0.1 points "
          f"in the last {last} days")

plt.axhline(0.1, color="C4", linestyle="--")
plt.yscale("log")
plt.ylim(1e-3, 1e3)
plt.xlabel("Days to expiry")
plt.ylabel("One tick, in points of volatility")
plt.legend()
plt.show()`,
};

const fit: Cell = {
  id: "14.2/fit",
  title: "Which contracts can be trusted?",
  prints: ["SYNTHETIC", "never moved", "errors from the spread alone"],
  code: String.raw`# SYNTHETIC: one hour of quotes, 20 per contract, volatility 13% everywhere.
# A quote wobbles by 0.01 plus 0.2% of the price, comes in ticks of 0.05,
# and is never lower than one tick.
rng = np.random.default_rng(seed=142)
expiries = (2, 7, 30)
belows = np.arange(0, 0.09, 0.01)

def report(add_tick):
    """Error of the volatility from 20 quotes, in points, for each contract."""
    table = np.zeros((len(expiries), len(belows)))
    for i, days in enumerate(expiries):
        for j, below in enumerate(belows):
            q = quotes[i, j]
            spread = q.std(ddof=1)
            if add_tick:                          # rounding hides this much
                spread = np.sqrt(spread**2 + TICK**2 / 12)
            K = F * (1 - below)
            slope = (put_by_averaging(K, days, 0.135)
                     - put_by_averaging(K, days, 0.125))
            table[i, j] = spread / max(slope, 1e-12)
    return table

quotes = np.zeros((3, 9, 20))
for i, days in enumerate(expiries):
    for j, below in enumerate(belows):
        fair = put_by_averaging(F * (1 - below), days, 0.13)
        wobble = (0.01 + 0.002 * fair) * rng.standard_normal(20)
        quotes[i, j] = np.maximum(np.round((fair + wobble) / TICK), 1) * TICK

print("SYNTHETIC. Contracts whose 20 quotes never moved:",
      int(np.sum(quotes.max(axis=2) == quotes.min(axis=2))), "of 27\n")
for add_tick, name in ((False, "errors from the spread alone"),
                       (True, "errors with the tick added")):
    error = report(add_tick)
    print(f"{name}: + below 0.25 points, . worse")
    print("  days   " + "  ".join(f"{b:3.0%}" for b in belows))
    for days, row in zip(expiries, error):
        print(f"  {days:4d}   " + "  ".join(" + " if e < 0.25 else " . "
                                            for e in row))
    print()`,
};

const verdict: Cell = {
  id: "14.2/verdict",
  title: "Your turn: verdict",
  code: String.raw`import numpy as np

def verdict(quote, floor, cap, answer, price_at, tick=0.05):
    """Judge one answer of somebody else's volatility solver.
    quote, floor, cap: the price it was given, and its lowest and highest
                       possible value. A volatility exists strictly between.
    answer:            what the solver returned, a volatility or nan
    price_at:          a function. price_at(0.13) is the model price at 13%
    Return one of these words:
      'right'      it has an answer, and its price is the quote,
                   up to half a tick
      'wrong'      it has an answer, and its price is not the quote
      'gave up'    it returned nan, but a volatility exists
      'refused'    it returned nan, and there is none
      'invented'   it returned a number, but there is none"""
    raise NotImplementedError


def price_at(vol):
    """A made-up price curve: floor 10, cap 90, rising in between."""
    return 90 - 80 / (1 + vol)

print(verdict(26, 10, 90, 0.25, price_at))
print(verdict(9.5, 10, 90, 0.20, price_at))
print(verdict(26, 10, 90, np.nan, price_at))`,
  check: String.raw`import numpy as np
def curve(vol):
    if np.isnan(vol):
        raise ValueError("nan")
    return 90 - 80 / (1 + vol)
def ask(quote, answer, tick=0.05):
    try:
        return verdict(quote, 10, 90, answer, curve, tick)
    except ValueError:
        return "price of nan"
out = ask(26, 0.25)
expect(out is not None, "The function gives nothing back. Does every path end with a return line?")
words = {"right", "wrong", "gave up", "refused", "invented"}
expect(out in words, f"Return one of the five words, written as in the description. You returned {out!r}.")
expect(out == "right", "The price at 25% is exactly 26, the quote. That answer is right.")
expect(ask(26, 0.2502) == "right", "The price at 25.02% is 26.01, less than half a tick from the quote. The screen would show the same quote, so the answer is right.")
expect(ask(26, 0.2508) == "wrong", "At 25.08% the price is 26.04. That is 0.04 away from the quote, more than half a tick of 0.05, so the answer is wrong.")
expect(ask(26, 0.30) == "wrong", "At 30% the price is 28.46, not 26. Put the answer back into the price and compare.")
expect(ask(26, 0.2504, 0.01) == "wrong", "With a tick of 0.01, a price that is 0.02 away from the quote is wrong. Use the tick that is handed over.")
out = ask(26, np.nan)
expect(out != "price of nan", "You asked for the price at nan. Find out first whether there is an answer, with np.isnan.")
expect(out != "wrong" and out != "refused", "The solver returned nan although 26 lies between floor and cap. It gave up. (nan == nan is False: use np.isnan.)")
expect(out == "gave up", "For a possible quote and the answer nan, the verdict is 'gave up'.")
expect(ask(9.5, np.nan) == "refused", "9.5 lies below the floor of 10, so nan is the honest answer: 'refused'.")
expect(ask(95, np.nan) == "refused", "95 lies above the cap of 90. Do you test both ends?")
expect(ask(9.5, 0.20) == "invented", "9.5 lies below the floor. No volatility fits, so 20% is invented.")
expect(ask(10, 0.0) == "invented", "A quote exactly on the floor is not strictly between the bounds. A volatility of 0 is no answer to it.")
expect(ask(90, 50.0) == "invented", "A quote exactly on the cap has no volatility either.")
expect(ask(26, -0.05) == "wrong", "A negative number is an answer, and its price is not the quote.")`,
  solution: String.raw`import numpy as np

def verdict(quote, floor, cap, answer, price_at, tick=0.05):
    """Judge one answer of somebody else's volatility solver.
    quote, floor, cap: the price it was given, and its lowest and highest
                       possible value. A volatility exists strictly between.
    answer:            what the solver returned, a volatility or nan
    price_at:          a function. price_at(0.13) is the model price at 13%
    Return one of these words:
      'right'      it has an answer, and its price is the quote,
                   up to half a tick
      'wrong'      it has an answer, and its price is not the quote
      'gave up'    it returned nan, but a volatility exists
      'refused'    it returned nan, and there is none
      'invented'   it returned a number, but there is none"""
    exists = floor < quote < cap
    if np.isnan(answer):
        return "gave up" if exists else "refused"
    if not exists:
        return "invented"
    return "right" if abs(price_at(answer) - quote) <= tick / 2 else "wrong"


def price_at(vol):
    """A made-up price curve: floor 10, cap 90, rising in between."""
    return 90 - 80 / (1 + vol)

print(verdict(26, 10, 90, 0.25, price_at))
print(verdict(9.5, 10, 90, 0.20, price_at))
print(verdict(26, 10, 90, np.nan, price_at))`,
};

export const cells = { reaction, check, sensitivity, fit, verdict };
