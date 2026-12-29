import type { Cell } from "@/lib/python/types";

const shortcuts: Cell = {
  id: "21.7/shortcuts",
  title: "Nine shortcuts and their errors",
  prints: ["doubling at 20%        3.5000    3.8018   -7.94%", "call: 0.4 S vol root  16.0000   15.9407   +0.37%", "day: volatility / 20   1.6000    1.6084   -0.52%"],
  code: String.raw`import numpy as np

def by_averaging(S, vol, years):
    """A call, strike at the forward price, no interest: average the payoff."""
    z = np.linspace(-8, 8, 8001)
    weight = np.exp(-z**2 / 2)
    weight = weight / weight.sum()
    end = S * np.exp(-vol**2 * years / 2 + vol * np.sqrt(years) * z)
    return np.sum(weight * np.maximum(end - S, 0))

def years_to_double(p):
    return np.log(2) / np.log(1 + p / 100)

call = by_averaging(250, 0.32, 0.25)          # share 250, 32%, three months
one_day = 0.32 / np.sqrt(252)                 # assumes 252 trading days
rows = [                                      # name, shortcut, true value
    ("104 x 107", 11100 + 28, 104 * 107),
    ("1 / 1.04", 1 - 0.04, 1 / 1.04),
    ("37 / 97", 0.37 * 1.03, 37 / 97),
    ("doubling at 2%", 70 / 2, years_to_double(2)),
    ("doubling at 8%", 70 / 8, years_to_double(8)),
    ("doubling at 20%", 70 / 20, years_to_double(20)),
    ("call: 0.4 S vol root", 0.4 * 250 * 0.32 * 0.5, call),
    ("day: volatility / 16", 32 / 16, 100 * one_day),
    ("day: volatility / 20", 32 / 20, 100 * one_day * np.sqrt(2 / np.pi)),
]
print(f"{'':21s}{'head':>8s}{'true':>10s}{'error':>9s}")
for name, head, true in rows:
    print(f"{name:21s}{head:8.4f}{true:10.4f}{100 * (head / true - 1):+8.2f}%")`,
};

const first: Cell = {
  id: "21.7/first",
  title: "Two prices for a first visitor",
  prints: ["50%     33 and  67      17 and  83      4.17", "100%      0 and 100"],
  code: String.raw`import numpy as np

def gain_at_ask(ask, share):
    """Average gain from one visitor who may buy a ticket at 'ask'."""
    buys = 1 - ask / 100
    if_known = (ask + 100) / 2
    worth = share * if_known + (1 - share) * 50
    return buys * (ask - worth)

asks = np.linspace(50, 100, 5001)
print("who know   break even       best        gain of the best, both sides")
for share in (0.0, 0.2, 0.5, 0.8, 1.0):
    gain = gain_at_ask(asks, share)
    even = asks[np.argmax(gain >= -1e-9)]      # the lowest ask that loses nothing
    best = asks[np.argmax(gain)]
    print(f"{share:8.0%}{100 - even:7.0f} and{even:4.0f}"
          f"{100 - best:8.0f} and{best:4.0f}{2 * gain.max():10.2f}")`,
};

const check: Cell = {
  id: "21.7/check",
  title: "Three quotes, 400,000 visitors each",
  prints: ["40.0 and  60.0", "33.3 and  66.7", "16.7 and  83.3", "after a purchase at 60: 64.97 ± 0.13"],
  code: String.raw`rng = np.random.default_rng(seed=7)

def one_visitor(bid, ask, share, n):
    """Money from the first visitor of n different evenings."""
    jar = 100 * rng.random(n)                           # the number of sweets
    knows = rng.random(n) < share
    head = np.where(knows, jar, 100 * rng.random(n))    # the visitor's number
    bought, sold = head > ask, head < bid
    return bought * (ask - jar) + sold * (jar - bid), jar[bought]

n = 400_000
print("   quotes          simulated           exact   distance in errors")
for ask in (60, 200 / 3, 250 / 3):
    money, sweets = one_visitor(100 - ask, ask, 0.5, n)
    error = money.std() / np.sqrt(n)
    exact = 2 * gain_at_ask(ask, 0.5)
    print(f"{100 - ask:5.1f} and {ask:5.1f}   {money.mean():+6.3f}"
          f" ± {1.96 * error:.3f}   {exact:+7.3f}"
          f"{(money.mean() - exact) / error:12.1f}")
    if ask == 60:
        off = 1.96 * sweets.std() / np.sqrt(len(sweets))
        told = f"{sweets.mean():.2f} ± {off:.2f}"
print(f"Average number after a purchase at 60: {told}")`,
};

const evenings: Cell = {
  id: "21.7/evenings",
  title: "A whole evening, four ways to quote",
  prints: ["stays, distance 10", "knows the odds", "spread of one"],
  code: String.raw`import matplotlib.pyplot as plt

BOX = np.arange(100) + 0.5                # the number of sweets, in 100 boxes

def draw_evenings(rng, n, share, visitors=12):
    """The number in each of n jars, and the number in each visitor's head."""
    jar = 100 * rng.random(n)
    knows = rng.random((n, visitors)) < share
    guess = 100 * rng.random((n, visitors))
    return jar, np.where(knows, jar[:, None], guess)

def follow(distance, move):
    """Quotes at a fixed distance. The middle moves after each trade."""
    def rule(belief, middle, share):
        bid, ask = middle - distance, middle + distance
        return np.maximum(bid, 0), np.minimum(ask, 100)
    rule.move = move
    return rule

def gains(belief, share):
    """Average gain from the next visitor, for each whole number as a price."""
    price = np.arange(101)
    start = np.zeros((len(belief), 1))
    # P(number < price), and the part of the average that lies below the price
    below = np.hstack([start, np.cumsum(belief, axis=1)])
    part = np.hstack([start, np.cumsum(belief * BOX, axis=1)])
    mean = part[:, -1:]
    ask = (share * (price * (1 - below) - (mean - part))
           + (1 - share) * (1 - price / 100) * (price - mean))
    bid = (share * (part - price * below)
           + (1 - share) * price / 100 * (mean - price))
    return bid, ask

def know_odds(belief, middle, share):
    bid, ask = gains(belief, share)
    return bid.argmax(axis=1), 100 - ask[:, ::-1].argmax(axis=1)
know_odds.move = 0

def learn(belief, bid, ask, bought, sold, share):
    """Bayes' rule: which numbers fit what the visitor did?"""
    b, a = bid[:, None], ask[:, None]
    fits = np.where(bought[:, None], BOX > a,
                    np.where(sold[:, None], BOX < b, (BOX > b) & (BOX < a)))
    by_luck = np.where(bought, 100 - ask, np.where(sold, bid, ask - bid)) / 100
    belief = belief * (share * fits + (1 - share) * by_luck[:, None])
    return belief / belief.sum(axis=1, keepdims=True)

def play(rule, jar, heads, share):
    """Money of each evening, every ticket settled at the number in the jar."""
    belief = np.full((len(jar), 100), 0.01)
    middle, money = np.full(len(jar), 50.0), np.zeros(len(jar))
    for head in heads.T:
        bid, ask = rule(belief, middle, share)
        bought, sold = head > ask, head < bid
        money += bought * (ask - jar) + sold * (jar - bid)
        middle = np.clip(middle + rule.move * (1.0 * bought - 1.0 * sold), 0, 100)
        if rule is know_odds:
            belief = learn(belief, bid, ask, bought, sold, share)
    return money

rules = {"stays, distance 10": follow(10, 0), "stays, distance 25": follow(25, 0),
         "25, moves by 10": follow(25, 10), "knows the odds": know_odds}
n = 5_000
print("average money, ± 95% error                           spread of one")
print("                      20% know     50% know     80% know   evening")
for name, rule in rules.items():
    line = f"{name:19s}"
    for share in (0.2, 0.5, 0.8):
        rng = np.random.default_rng(seed=11)      # the same visitors for all
        money = play(rule, *draw_evenings(rng, n, share), share)
        line += f"{money.mean():7.1f} ± {1.96 * money.std() / np.sqrt(n):3.1f}"
        if share == 0.5:
            spread = money.std()
    print(line + f"{spread:8.0f}")

fig, ax = plt.subplots()
distances = np.arange(5, 46, 5)
for move, colour in ((0, "C4"), (5, "C0"), (10, "C1"), (20, "C2")):
    rng = np.random.default_rng(seed=12)
    jar, heads = draw_evenings(rng, 4_000, 0.5)
    average = [play(follow(d, move), jar, heads, 0.5).mean() for d in distances]
    ax.plot(distances, average, "o-", color=colour, label=f"moves by {move}")
ax.axhline(0, color="C3", linewidth=1)
ax.set_xlabel("Distance of bid and ask from the middle")
ax.set_ylabel("Average money of an evening")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "21.7/fit",
  title: "How many of them know?",
  prints: ["SYNTHETIC", "Share who know", "Break-even ask"],
  code: String.raw`rng = np.random.default_rng(seed=31)

# SYNTHETIC notebook: the first visitor of 900 evenings, quotes 40 and 60,
# and the number in the jar, written down when it was opened.
# In truth half of them have seen the jar, but they know it only roughly.
n = 900
jar = 100 * rng.random(n)
saw_it = rng.random(n) < 0.5
head = np.where(saw_it, jar + 12 * rng.standard_normal(n), 100 * rng.random(n))
bought, sold = head > 60, head < 40
print(f"SYNTHETIC notebook: {n} evenings,",
      bought.sum(), "bought,", sold.sum(), "sold")

# Those who know are right by 30 on average (80 against 50), the others by 0
right_by = np.concatenate([jar[bought] - 50, 50 - jar[sold]])
share = right_by.mean() / 30
error = right_by.std(ddof=1) / np.sqrt(len(right_by)) / 30
low, high = share - 1.96 * error, share + 1.96 * error
print(f"Share who know: {share:.2f}, 95% range {low:.2f} to {high:.2f}")
print(f"Break-even ask: {100 / (2 - share):.1f}, "
      f"range {100 / (2 - low):.1f} to {100 / (2 - high):.1f}")

# What the model says about purchases, and what the notebook says
edges = np.arange(0, 101, 10)
middle = edges[:-1] + 5
box = np.digitize(jar, edges) - 1
seen = np.array([bought[box == k].mean() for k in range(10)])
count = np.array([(box == k).sum() for k in range(10)])
model = (1 - share) * 0.4 + share * (middle > 60)
bars = 1.96 * np.sqrt(model * (1 - model) / count)
outside = np.abs(seen - model) > bars
print("Boxes where the model misses by more than its 95% range:",
      outside.sum(), "of 10")

fig, ax = plt.subplots()
ax.errorbar(middle, model, bars, color="C2", fmt="_", capsize=3, label="Model")
ax.plot(middle, seen, "o", color="C1", label="Notebook")
ax.axvline(60, color="C4", linestyle="--")
ax.set_xlabel("Number of sweets in the jar")
ax.set_ylabel("Share of visitors who bought at 60")
ax.legend()
plt.show()`,
};

const rival: Cell = {
  id: "21.7/rival",
  title: "A second stall",
  prints: ["Money of the stall in the row", "9 against 10", "break even"],
  code: String.raw`import pandas as pd

def break_even(belief, middle, share):
    """The narrowest whole-number quotes that lose nothing on the next visitor."""
    bid, ask = gains(belief, share)
    mean = (belief @ BOX)[:, None]
    price = np.arange(101)
    asks = (ask >= -1e-9) & (price >= mean)
    bids = (bid >= -1e-9) & (price <= mean)
    return 100 - bids[:, ::-1].argmax(axis=1), asks.argmax(axis=1)
break_even.move = 0

def two_stalls(one, two, n=2000, share=0.5, seed=13):
    """Each visitor goes to the better price. Equal prices: a coin decides."""
    rng = np.random.default_rng(seed)
    jar, heads = draw_evenings(rng, n, share)
    belief, money = np.full((n, 100), 0.01), np.zeros(n)
    middle = [np.full(n, 50.0), np.full(n, 50.0)]
    for head in heads.T:
        b1, a1 = one(belief, middle[0], share)
        b2, a2 = two(belief, middle[1], share)
        bid, ask = np.maximum(b1, b2), np.minimum(a1, a2)
        bought = head > ask
        sold = (head < bid) & ~bought
        coin = rng.random(n) < 0.5
        # Is the first stall the better one?
        sells = np.where(a1 == a2, coin, a1 < a2)
        buys = np.where(b1 == b2, coin, b1 > b2)
        money += (bought & sells) * (ask - jar) + (sold & buys) * (jar - bid)
        # Both see every trade
        for k, rule in enumerate((one, two)):
            step = rule.move * (1.0 * bought - 1.0 * sold)
            middle[k] = np.clip(middle[k] + step, 0, 100)
        belief = learn(belief, np.minimum(bid, ask), ask, bought, sold, share)
    return money

stalls = {"25, moves by 10": follow(25, 10), "15, moves by 10": follow(15, 10),
          "knows the odds": know_odds, "break even": break_even}
table = pd.DataFrame(index=stalls, columns=stalls, dtype=float)
largest = 0
for a in stalls:
    for b in stalls:
        money = two_stalls(stalls[a], stalls[b])
        table.loc[a, b] = money.mean()
        largest = max(largest, 1.96 * money.std() / np.sqrt(len(money)))
print("Money of the stall in the row, against the one in the column")
print(f"(95% error of each number at most {largest:.1f})")

print("One step closer than the other stall, both move by 10:")
for d in (15, 13, 11, 10, 9, 8):
    money = two_stalls(follow(d - 1, 10), follow(d, 10))
    error = 1.96 * money.std() / np.sqrt(len(money))
    print(f"  {d - 1} against {d}: {money.mean():+5.1f} ± {error:.1f}")
table.round(1)`,
};

const quote: Cell = {
  id: "21.7/quote",
  title: "Your turn: fair_quote",
  code: String.raw`import numpy as np

def fair_quote(low, high, share):
    """Bid and ask that earn nothing on a first visitor.

    The number is anything between low and high. A share of the
    visitors knows it, the others guess between low and high.
    """
    raise NotImplementedError


bid, ask = fair_quote(0, 100, 0.5)
print(f"{bid:.1f} bid, {ask:.1f} ask")`,
  check: String.raw`import numpy as np
out = fair_quote(0, 100, 0.5)
expect(out is not None, "fair_quote gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: the bid and the ask.")
bid, ask = float(out[0]), float(out[1])
expect(not (close(bid, 200 / 3, 0.01) and close(ask, 100 / 3, 0.01)), "The two are swapped. The bid is the lower one.")
expect(not close(ask, 250 / 3, 0.01), "That is the best ask for a stall without a rival. The question is where an average trade earns nothing.")
expect(not close(ask, 75, 0.01), "That is the average number if the buyer knows, for an ask of 50. The ask itself moves too: solve ask = average after a purchase at that ask.")
expect(close(ask, 200 / 3, 0.01), f"For 0 to 100 and a half who know, the ask is 66.67. Yours is {ask:.2f}.")
expect(close(bid, 100 / 3, 0.01), f"The ask is right. By symmetry the bid is 33.33. Yours is {bid:.2f}.")
b, a = fair_quote(0, 100, 0.0)
expect(close(b, 50, 1e-6) and close(a, 50, 1e-6), "If nobody knows anything, a trade tells you nothing, and both quotes stand in the middle.")
b, a = fair_quote(200, 260, 0.5)
expect(close(a, 240, 0.01) and close(b, 220, 0.01), f"Between 200 and 260 the answer is 220 and 240. Yours is {float(b):.1f} and {float(a):.1f}. Do you use the width and the middle of the range?")
b, a = fair_quote(0, 100, 1.0)
expect(close(b, 0, 1e-6) and close(a, 100, 1e-6), "If everybody knows, only the two ends of the range are safe.")`,
  solution: String.raw`import numpy as np

def fair_quote(low, high, share):
    """Bid and ask that earn nothing on a first visitor."""
    middle = (low + high) / 2
    # On 0 to 100 the ask is 100 / (2 - share).
    # So it stands share / (2 - share) of the half width away.
    distance = share / (2 - share) * (high - low) / 2
    return middle - distance, middle + distance


bid, ask = fair_quote(0, 100, 0.5)
print(f"{bid:.1f} bid, {ask:.1f} ask")`,
};

export const cells = { shortcuts, first, check, evenings, fit, rival, quote };
