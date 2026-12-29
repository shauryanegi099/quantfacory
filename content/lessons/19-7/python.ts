import type { Cell } from "@/lib/python/types";

const book: Cell = {
  id: "19.7/book",
  title: "An order book you can send orders to",
  prints: ["The board", "Ann", "Ben"],
  code: String.raw`BUY, SELL = 1, -1

class Book:
    """Waiting orders of one share. Prices are whole numbers of ticks."""

    def __init__(self):
        self.waiting = {BUY: [], SELL: []}      # each order: [price, size, who]
        self.trades = []                        # (price, size, side of the taker)

    def best(self, side):
        orders = self.waiting[side]
        return orders[0][0] if orders else None

    def limit(self, side, price, size, who="?"):
        """Trade with orders that match, best first. The rest waits."""
        size = self.take(side, size, price)
        if size > 0:
            queue = self.waiting[side]
            # behind every order with a price that is better or equal
            place = sum(side * order[0] >= side * price for order in queue)
            queue.insert(place, [price, size, who])

    def market(self, side, size):
        """Trade at once, at any price. What finds no partner is dropped."""
        return self.take(side, size, None)

    def cancel(self, who):
        for side in (BUY, SELL):
            self.waiting[side] = [o for o in self.waiting[side] if o[2] != who]

    def take(self, side, size, limit):
        others = self.waiting[-side]
        while size > 0 and others:
            price, there, _ = others[0]                  # first in the queue
            if limit is not None and side * price > side * limit:
                break
            n = min(size, there)
            self.trades.append((price, n, side))
            size -= n
            others[0][1] -= n
            if others[0][1] == 0:
                others.pop(0)
        return size

    def show(self):
        for price, size, who in reversed(self.waiting[SELL]):
            print(f"{'':14}{price:4}  {size:2} {who}")
        for price, size, who in self.waiting[BUY]:
            print(f"{size:6} {who:6} {price:4}")

board = Book()
for who, side, price, size in [
        ("Ann", BUY, 29, 2), ("Ben", BUY, 28, 1), ("Cem", BUY, 29, 1),
        ("Dora", SELL, 31, 2), ("Eli", SELL, 33, 4), ("Finn", SELL, 31, 1)]:
    board.limit(side, price, size, who)
print("The board")
board.show()

board.market(BUY, 5)                                     # five tickets, now
print("\ntrades (price, size, side):", board.trades)
board.limit(SELL, 29, 1, "Gina")                         # meets Ann first
print("then:", board.trades[-1])
board.show()`,
};

const test: Cell = {
  id: "19.7/queue",
  title: "Rules that must always hold, and the time in the queue",
  prints: ["rules broken", "seconds until filled"],
  code: String.raw`import numpy as np

# 1. Throw 20,000 random orders at the book. Three rules must never break.
rng = np.random.default_rng(seed=1970)
market, broken, came, dropped = Book(), 0, 0, 0
for i in range(20_000):
    side = BUY if rng.random() < 0.5 else SELL
    size = int(rng.integers(1, 6))
    came += size
    if rng.random() < 0.3:
        dropped += market.market(side, size)
    else:
        market.limit(side, 100 + int(rng.integers(-8, 9)), size, i)
    bid, ask = market.best(BUY), market.best(SELL)
    broken += bid is not None and ask is not None and bid >= ask
    for s in (BUY, SELL):
        prices = [s * o[0] for o in market.waiting[s]]
        broken += prices != sorted(prices, reverse=True)
left = sum(o[1] for s in (BUY, SELL) for o in market.waiting[s])
traded = sum(n for _, n, _ in market.trades)
broken += came != 2 * traded + left + dropped       # a trade uses two orders
print("rules broken:", broken)

# 2. Your turn. One seller in 2 seconds, one waiting order leaves in 20.
def seconds_until_filled(rng, ahead, hits=0.5, leave=0.05):
    clock = 0.0
    for k in range(ahead, -1, -1):
        clock += rng.exponential(1 / (hits + k * leave))
    return clock

rng = np.random.default_rng(seed=1971)
print("\norders ahead   seconds until filled   sum of the waits")
for ahead in [0, 5, 10, 20]:
    t = np.array([seconds_until_filled(rng, ahead) for _ in range(20_000)])
    exact = sum(1 / (0.5 + k * 0.05) for k in range(ahead + 1))
    print(f"{ahead:8} {t.mean():17.2f} ± {1.96 * t.std() / 20_000**0.5:.2f} "
          f"{exact:16.2f}")`,
};

const roll: Cell = {
  id: "19.7/roll",
  title: "How far can you trust a spread read from prices?",
  prints: ["no answer"],
  code: String.raw`import matplotlib.pyplot as plt

def trade_prices(rng, runs, n, news, follow=0.0, spread=4.0):
    """SYNTHETIC. Prices in cents: fair value plus or minus half the spread."""
    same = rng.random((runs, n)) < (1 + follow) / 2
    first = rng.choice([-1, 1], size=(runs, 1))
    side = first * np.cumprod(np.where(same, 1, -1), axis=1)
    value = news * rng.standard_normal((runs, n)).cumsum(axis=1)
    return value + spread / 2 * side

def roll_spread(price):
    """2 * root of minus the covariance. nan where that is not possible."""
    d = np.diff(price, axis=1)
    cov = (d[:, 1:] * d[:, :-1]).mean(axis=1)
    return 2 * np.sqrt(np.where(cov < 0, -cov, np.nan))

rng = np.random.default_rng(seed=1972)
print("true spread 4 cents, 2,000 days for each row")
print("news  follow  trades   middle estimate   middle 90%      no answer")
for news, follow, n in [(1, 0.0, 1000), (3, 0.0, 1000), (10, 0.0, 1000),
                        (10, 0.0, 10_000), (3, 0.3, 1000), (3, 0.6, 1000)]:
    est = np.concatenate([roll_spread(trade_prices(rng, 100, n, news, follow))
                          for _ in range(20)])
    ok = est[~np.isnan(est)]
    low, mid, high = np.quantile(ok, [0.05, 0.5, 0.95])
    print(f"{news:4} {follow:7.1f} {n:7} {mid:14.2f} "
          f"{low:12.2f} to {high:5.2f} {np.isnan(est).mean():11.0%}")

fig, ax = plt.subplots()
follow = np.linspace(0, 0.9, 10)
for news, color in [(1, "C0"), (3, "C2")]:
    seen = [np.nanmedian(roll_spread(trade_prices(rng, 300, 1000, news, f)))
            for f in follow]
    ax.plot(follow, seen, "o", color=color, label=f"news {news} cents a trade")
ax.plot(follow, 4 * (1 - follow), color="C1", label="4 (1 - follow)")
ax.set_xlabel("Correlation of the sides of two trades in a row")
ax.set_ylabel("Spread by the formula, cents")
ax.legend()
plt.show()`,
};

const calls: Cell = {
  id: "19.7/calls",
  title: "A day of orders that call each other",
  prints: ["orders a minute", "variance / average", "Poisson"],
  code: String.raw`def self_exciting(rng, outside, calls, fade, minutes):
    """Times of all orders, built family by family as in the proof."""
    young = rng.random(rng.poisson(outside * minutes)) * minutes
    family = [young]
    while len(young):
        children = rng.poisson(calls, len(young)).astype(np.intp)
        delay = rng.exponential(1 / fade, children.sum())
        young = np.repeat(young, children) + delay
        family.append(young)
    times = np.sort(np.concatenate(family))
    return times[times < minutes]

def variance_ratio(times, minutes, window):
    counts = np.histogram(times, np.arange(0, minutes + 1e-9, window))[0]
    return counts.var(ddof=1) / counts.mean()

def exact_ratio(calls, fade, window):
    k, g = 1 / (1 - calls), fade * (1 - calls)
    return k**2 + (1 - k**2) * (1 - np.exp(-g * window)) / (g * window)

# SYNTHETIC. 40 weeks of 5 days with 390 minutes: 2 orders a minute come from
# outside, each order calls 0.6 others, a lift falls to 37% in 20 seconds
rng = np.random.default_rng(seed=1973)
minutes = 200 * 390
times = self_exciting(rng, 2.0, 0.6, 3.0, minutes)
steady = np.sort(rng.random(len(times)) * minutes)       # same number, no calls
print(f"orders a minute: {len(times) / minutes:.2f}   exact 2 / (1 - 0.6) = 5")
print("\nwindow    variance / average   exact   Poisson")
for window in [1 / 6, 1, 10]:
    print(f"{window * 60:4.0f} s {variance_ratio(times, minutes, window):14.2f} "
          f"{exact_ratio(0.6, 3.0, window):14.2f} "
          f"{variance_ratio(steady, minutes, window):9.2f}")

ratio = variance_ratio(times, minutes, 10)
print(f"\ncalls per order, read from windows of 10 minutes: "
      f"{1 - 1 / np.sqrt(ratio):.2f}")

# How often do 100 or more orders come in 10 minutes?
for name, x in [("calling", times), ("Poisson", steady)]:
    counts = np.histogram(x, np.arange(0, minutes + 1e-9, 10))[0]
    print(f"{name}: average {counts.mean():.0f}, largest {counts.max()}, "
          f"100 or more in {np.mean(counts >= 100):.2%} of the windows")`,
};

const yours: Cell = {
  id: "19.7/fills",
  title: "Your turn: fills",
  code: String.raw`import numpy as np

def fills(price, time, size, order):
    """Who gets what when a market order to buy arrives?

    price, time, size: one entry for each waiting order to sell.
    order: shares that the buyer wants, at any price.
    The lowest price is served first. At the same price, the earliest time.
    Give back an array: shares sold by each waiting order, in the order given.
    """
    raise NotImplementedError


price = np.array([31, 33, 31, 32])
time = np.array([5, 1, 2, 4])
size = np.array([2, 4, 1, 3])
print(fills(price, time, size, 5))`,
  check: String.raw`import numpy as np
_p, _t, _s = np.array([31, 33, 31, 32]), np.array([5, 1, 2, 4]), np.array([2, 4, 1, 3])
_out = fills(_p.copy(), _t.copy(), _s.copy(), 5)
expect(_out is not None, "fills gives nothing back. Does it end with a return line?")
_out = np.asarray(_out, float)
expect(_out.shape == (4,), "Give back one number for each waiting order.")
expect(close(_out.sum(), 5, 1e-9), f"The buyer wanted 5 shares and there are 10. You sell {_out.sum():g}.")
expect(not np.allclose(_out, [1, 2, 2, 0]), "The filled numbers are right but stand in sorted order. Put them back to the order given.")
_two = np.asarray(fills(_p.copy(), _t.copy(), _s.copy(), 2), float)
expect(not np.allclose(_two, [2, 0, 0, 0]), "Two orders wait at 31. The one from time 2 comes before the one from time 5.")
expect(not np.allclose(_two, [0, 2, 0, 0]), "The earliest order gets everything, although it is the dearest. Price comes first, time second.")
expect(np.allclose(_out, [2, 0, 1, 2]), f"For the example the answer is [2 0 1 2]. Yours is {_out}.")
expect(np.allclose(_two, [1, 0, 1, 0]), f"For an order of 2 the answer is [1 0 1 0]. Yours is {_two}.")
_all = np.asarray(fills(_p.copy(), _t.copy(), _s.copy(), 50), float)
expect(np.allclose(_all, _s), "An order larger than the book takes everything that is there, and not more.")
_g = np.random.default_rng(3)
for _ in range(20):
    _n = int(_g.integers(2, 12))
    _P, _T, _S = _g.integers(30, 34, _n), _g.permutation(_n), _g.integers(1, 9, _n)
    _q = int(_g.integers(1, 40))
    _left, _want = _q, np.zeros(_n)
    for _i in sorted(range(_n), key=lambda j: (_P[j], _T[j])):
        _want[_i] = min(_left, _S[_i]); _left -= _want[_i]
    _got = np.asarray(fills(_P.copy(), _T.copy(), _S.copy(), _q), float)
    expect(np.allclose(_got, _want), f"Prices {_P}, times {_T}, sizes {_S}, order {_q}: the answer is {_want}. Yours is {_got}.")`,
  solution: String.raw`import numpy as np

def fills(price, time, size, order):
    """Who gets what when a market order to buy arrives?

    price, time, size: one entry for each waiting order to sell.
    order: shares that the buyer wants, at any price.
    The lowest price is served first. At the same price, the earliest time.
    Give back an array: shares sold by each waiting order, in the order given.
    """
    queue = np.lexsort((time, price))          # by price, then by time
    before = np.cumsum(size[queue]) - size[queue]
    sold = np.zeros(len(size), dtype=int)
    sold[queue] = np.clip(order - before, 0, size[queue])
    return sold


price = np.array([31, 33, 31, 32])
time = np.array([5, 1, 2, 4])
size = np.array([2, 4, 1, 3])
print(fills(price, time, size, 5))`,
};

export const cells = { book, test, roll, calls, yours };
