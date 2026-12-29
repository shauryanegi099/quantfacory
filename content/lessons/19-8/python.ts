import type { Cell } from "@/lib/python/types";

const ladder: Cell = {
  id: "19.8/ladder",
  title: "Quotes from Bayes' rule",
  prints: ["after 4 trades"],
  code: String.raw`import numpy as np

def fair_quotes(belief, informed, low=99.0, high=101.0):
    """Bid and ask at which an average customer brings no gain and no loss.

    belief: probability of the high value before the next customer.
    informed: share of customers who know the value.
    """
    buy_high = (1 + informed) / 2                # P(buy | value is high)
    buy_low = (1 - informed) / 2                 # P(buy | value is low)
    after_buy = belief * buy_high / (
        belief * buy_high + (1 - belief) * buy_low)
    after_sale = belief * buy_low / (
        belief * buy_low + (1 - belief) * buy_high)
    bid = low + (high - low) * after_sale
    ask = low + (high - low) * after_buy
    return bid, ask, after_sale, after_buy

belief = 0.5
print("trade    belief     bid      ask")
print(f"start  {belief:8.3f} {fair_quotes(belief, 0.2)[0]:8.2f} "
      f"{fair_quotes(belief, 0.2)[1]:8.2f}")
for trade in ["buy", "buy", "sale", "buy"]:
    _, _, after_sale, after_buy = fair_quotes(belief, 0.2)
    belief = after_buy if trade == "buy" else after_sale
    bid, ask, _, _ = fair_quotes(belief, 0.2)
    print(f"{trade:6} {belief:8.3f} {bid:8.2f} {ask:8.2f}")

print(f"\nafter 4 trades the odds are 1.5 ** (3 - 1) = {1.5**2:.2f}, "
      f"the belief {1.5**2 / (1 + 1.5**2):.3f}")`,
};

const zero: Cell = {
  id: "19.8/zero",
  title: "Does the maker really break even?",
  prints: ["all customers", "customers who know", "covariance"],
  code: String.raw`def learning_market(rng, runs, trades, informed, fee=0.0):
    """Many markets with a value of 99 or 101. Gains are those of the maker."""
    value = np.where(rng.random(runs) < 0.5, 101.0, 99.0)
    belief = np.full(runs, 0.5)
    price, quoted, gain, knew = [], [], [], []
    for _ in range(trades):
        bid, ask, after_sale, after_buy = fair_quotes(belief, informed)
        knows = rng.random(runs) < informed
        coin = rng.random(runs) < 0.5
        buys = np.where(knows, value == 101, coin)
        p = np.where(buys, ask + fee, bid - fee)
        price.append(p)
        quoted.append(np.where(buys, after_buy, after_sale) * 2 + 99)
        gain.append(np.where(buys, p - value, value - p))
        knew.append(knows)
        belief = np.where(buys, after_buy, after_sale)
    return value, *map(np.array, (price, quoted, gain, knew))

rng = np.random.default_rng(seed=1980)
runs, trades = 40_000, 100
value, price, quoted, gain, knew = learning_market(rng, runs, trades, 0.2)

def line(name, x):                      # one number per market, then the average
    print(f"{name:27}{x.mean():8.3f} ± {1.96 * x.std() / len(x)**0.5:.3f}")

print("gain of the maker in 100 trades")
line("customers who know", (gain * knew).sum(axis=0))
line("all other customers", (gain * ~knew).sum(axis=0))
line("all customers", gain.sum(axis=0))

print("\nprice paid     value of these shares, on average")
for low, high in [(99.0, 99.5), (99.5, 100.0), (100.0, 100.5), (100.5, 101.0)]:
    here = (price >= low) & (price < high)
    truth = np.broadcast_to(value, price.shape)[here]
    print(f"{price[here].mean():8.3f} {truth.mean():16.3f}")

for fee in [0.0, 0.1]:
    rng = np.random.default_rng(seed=1981)
    _, price, _, _, _ = learning_market(rng, runs, 20, 0.2, fee)
    d = np.diff(price, axis=0)
    print(f"\ncost of handling {fee:.2f}: covariance of two price changes "
          f"in a row {np.mean(d[1:] * d[:-1]):8.4f}", end="")
print()`,
};

const lean: Cell = {
  id: "19.8/lean",
  title: "The approximate quotes and the exact ones",
  prints: ["approximate", "exact"],
  code: String.raw`import matplotlib.pyplot as plt

A, K, SIGMA, GAMMA = 140.0, 1.5, 2.0, 0.1        # the numbers of the paper

def lean_quotes(q, left):
    """Avellaneda and Stoikov: distance of bid and ask from the middle."""
    half = np.log(1 + GAMMA / K) / GAMMA
    risk = GAMMA * SIGMA**2 * left
    return half + risk * (q + 0.5), half - risk * (q - 0.5)

def exact_quotes(left, most=20):
    """Gueant, Lehalle and Fernandez-Tapia: q runs from -most to most."""
    q = np.arange(-most, most + 1)
    eta = A * (1 + GAMMA / K) ** -(1 + K / GAMMA)
    side = np.full(2 * most, -eta)
    M = np.diag(K / 2 * GAMMA * SIGMA**2 * q**2.0)
    M += np.diag(side, 1) + np.diag(side, -1)
    size, vectors = np.linalg.eigh(M)
    grow = np.exp(-(size - size[0]) * left)          # scaled, cancels below
    log_v = np.log(vectors @ (grow * vectors.sum(axis=0)))
    half = np.log(1 + GAMMA / K) / GAMMA
    bid, ask = np.full(len(q), np.inf), np.full(len(q), np.inf)
    bid[:-1] = (log_v[:-1] - log_v[1:]) / K + half
    ask[1:] = (log_v[1:] - log_v[:-1]) / K + half
    return bid, ask

print("time to go    with 5 shares both quotes move down by")
print("                 approximate      exact")
for left in [0.01, 0.05, 0.1, 0.5, 1.0]:
    bid, ask = exact_quotes(left)
    rough = GAMMA * SIGMA**2 * left * 5
    print(f"{left:8.2f} {rough:15.2f} {(bid[25] - ask[25]) / 2:12.2f}")

left = np.linspace(0.005, 1, 60)
fig, ax = plt.subplots()
for gamma, color in [(0.4, "C1"), (0.1, "C0")]:
    GAMMA = gamma
    each = [np.subtract(*(x[21] for x in exact_quotes(t))) / 2 for t in left]
    ax.plot(left, each, color=color, label=f"exact, risk aversion {gamma}")
    ax.plot(left, gamma * SIGMA**2 * left, "--", color=color,
            label=f"approximate, {gamma}")
GAMMA = 0.1
ax.set_ylim(0, 0.45)
ax.set_xlabel("Time to go, days")
ax.set_ylabel("Lean for each share held")
ax.legend()
plt.show()`,
};

const day: Cell = {
  id: "19.8/day",
  title: "Fit the customers, then run the days",
  prints: ["rate at distance 0", "leaning, exact", "one day in twenty"],
  code: String.raw`# SYNTHETIC. 30 days of quotes at five distances, and the hits that came
rng = np.random.default_rng(seed=1982)
distance = np.array([0.2, 0.5, 0.8, 1.1, 1.4])
hits = rng.poisson(A * np.exp(-K * distance) * 30)
slope, level = np.polyfit(distance, np.log(hits / 30), 1, w=np.sqrt(hits))
print("hits a day:", (hits / 30).round(1))
print(f"rate at distance 0: {np.exp(level):.0f} a day, "
      f"falls by the factor e at a distance of {-1 / slope:.2f}")

def run_days(rng, rule, runs=4_000, steps=1_000, jump=0.0):
    """SYNTHETIC days of a maker. Money and shares held in the evening."""
    dt, most = 1 / steps, 20
    shares = np.arange(-most, most + 1)
    s, cash = np.full(runs, 100.0), np.zeros(runs)
    q = np.zeros(runs, dtype=int)
    for i in range(steps):
        if i % 10 == 0:                              # new quotes, 100 a day
            left = 1 - i * dt
            if rule == "fixed":
                bid = ask = np.full(len(shares), 0.745)
            elif rule == "leaning, approximate":
                bid, ask = lean_quotes(shares, left)
            else:
                bid, ask = exact_quotes(left)
        b, a = bid[q + most], ask[q + most]
        bought = (rng.random(runs) < A * np.exp(-K * b) * dt) & (q < most)
        sold = (rng.random(runs) < A * np.exp(-K * a) * dt) & (q > -most)
        cash += np.where(sold, s + a, 0) - np.where(bought, s - b, 0)
        q = q + bought - sold
        s = s + SIGMA * dt**0.5 * rng.standard_normal(runs)
        if jump and i == steps // 2:                 # news that nobody expected
            s = s + jump * rng.choice([-1, 1], runs)
    return cash + q * s, q

print("\nquotes                  money a day   spread   shares, spread   worth")
for rule in ["fixed", "leaning, approximate", "leaning, exact"]:
    rng = np.random.default_rng(seed=1983)
    money, q = run_days(rng, rule)
    worth = -np.log(np.mean(np.exp(-GAMMA * money))) / GAMMA
    print(f"{rule:22}{money.mean():7.1f} ± {1.96 * money.std() / 4000**0.5:.1f}"
          f"{money.std():9.1f}{q.std():13.1f}{worth:13.1f}")

print("\nthe same with a jump of 8, up or down, at noon")
for rule in ["fixed", "leaning, exact"]:
    rng = np.random.default_rng(seed=1985)
    money, q = run_days(rng, rule, jump=8.0)
    print(f"{rule:22}{money.mean():7.1f}   spread {money.std():5.1f}   "
          f"one day in twenty below {np.quantile(money, 0.05):6.1f}")`,
};

const yours: Cell = {
  id: "19.8/books",
  title: "Your turn: split_profit",
  code: String.raw`import numpy as np

def split_profit(mid, bought, sold, half):
    """Split the money of a maker into spread and holdings.

    mid: middle prices at the times 0, 1, ..., n (n + 1 numbers).
    bought[t]: shares bought at time t, at mid[t] - half (n numbers).
    sold[t]: shares sold at time t, at mid[t] + half (n numbers).
    What is held after the trades of time t is held until time t + 1.
    Give back (money from the spread, money from the holdings).
    Together: cash at the end plus shares at the end times mid[n].
    """
    raise NotImplementedError


mid = np.array([100.0, 99.7, 99.9, 100.2])
bought = np.array([1, 1, 0])
sold = np.array([0, 0, 1])
print(split_profit(mid, bought, sold, 0.5))`,
  check: String.raw`import numpy as np
_m = np.array([100.0, 99.7, 99.9, 100.2]); _b = np.array([1, 1, 0]); _s = np.array([0, 0, 1])
_out = split_profit(_m.copy(), _b.copy(), _s.copy(), 0.5)
expect(_out is not None, "split_profit gives nothing back. Does it end with a return line?")
expect(np.size(_out) == 2, "Give back two numbers: spread and holdings.")
_g = np.random.default_rng(5)
_m = 100 + _g.standard_normal(41).cumsum(); _b = _g.integers(0, 4, 40); _s = _g.integers(0, 4, 40)
_x, _y = (float(v) for v in split_profit(_m.copy(), _b.copy(), _s.copy(), 0.3))
_q = np.cumsum(_b - _s); _d = np.diff(_m)
_w = 0.3 * (_b.sum() + _s.sum()); _h = float((_q * _d).sum())
_early = float((np.concatenate([[0], _q[:-1]]) * _d).sum())
expect(not close(_x, 2 * _w, 1e-9), "Each trade earns half the spread against the middle, not the whole of it.")
expect(close(_x, _w, 1e-9), f"The money from the spread should be {_w:.2f}. Yours is {_x:.2f}. Purchases and sales both earn it.")
expect(not close(_y, _early, 1e-9), "You use the shares held before the trades of time t. The trades of time t are already on the shelf when the price moves to t + 1.")
expect(not close(_y, -_h, 1e-9), "The sign is wrong. Shares that you hold gain when the price rises.")
expect(not close(_y, _q[-1] * (_m[-1] - _m[0]), 1e-9), "You use the shares of the evening for the whole day. The number held changes with every trade.")
expect(close(_y, _h, 1e-9), f"The money from the holdings should be {_h:.2f}. Yours is {_y:.2f}.")
_cash = float((_s * (_m[:-1] + 0.3)).sum() - (_b * (_m[:-1] - 0.3)).sum() + _q[-1] * _m[-1])
expect(close(_x + _y, _cash, 1e-9), "The two parts must add up to cash plus shares times the last middle price.")`,
  solution: String.raw`import numpy as np

def split_profit(mid, bought, sold, half):
    """Split the money of a maker into spread and holdings.

    mid: middle prices at the times 0, 1, ..., n (n + 1 numbers).
    bought[t]: shares bought at time t, at mid[t] - half (n numbers).
    sold[t]: shares sold at time t, at mid[t] + half (n numbers).
    What is held after the trades of time t is held until time t + 1.
    Give back (money from the spread, money from the holdings).
    Together: cash at the end plus shares at the end times mid[n].
    """
    held = np.cumsum(bought - sold)
    spread = half * (bought.sum() + sold.sum())
    holdings = (held * np.diff(mid)).sum()
    return spread, holdings


mid = np.array([100.0, 99.7, 99.9, 100.2])
bought = np.array([1, 1, 0])
sold = np.array([0, 0, 1])
print(split_profit(mid, bought, sold, 0.5))`,
};

export const cells = { ladder, zero, lean, day, yours };
