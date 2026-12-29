import type { Cell } from "@/lib/python/types";

const bump: Cell = {
  id: "5.4/bump",
  title: "Raise the start a little, and average the change",
  prints: ["0.6371", "70,026", "Slope of the bet on the path in the middle: 0.0"],
  code: String.raw`import numpy as np

S, K, r, sigma, T = 100.0, 100.0, 0.05, 0.20, 1.0
rng = np.random.default_rng(seed=54)
z = rng.standard_normal(400_000)
# What 1 grows to on each path in one year, under Q
growth = np.exp((r - sigma**2 / 2) * T + sigma * np.sqrt(T) * z)

def call(s):
    return np.maximum(s - K, 0.0)

def bet(s):
    return np.where(s > K, 1.0, 0.0)       # pays 1 above the strike

def slopes(payoff, h):
    """For each path: change of the discounted payoff, divided by h."""
    change = payoff((S + h) * growth) - payoff(S * growth)
    return np.exp(-r * T) * change / h

print("raise      call slope    bet slope   paths that move the bet")
for h in (10, 1, 0.1, 0.01):
    c, b = slopes(call, h), slopes(bet, h)
    print(f"{h:>5} {c.mean():>14.4f} {b.mean():>12.4f} {np.sum(b > 0):>12,}")

typical = np.median(slopes(bet, 0.01))
print(f"Slope of the bet on the path in the middle: {typical:.1f}")
print(f"Largest slope on one path in 400,000: {slopes(bet, 0.01).max():.1f}")`,
};

const check: Cell = {
  id: "5.4/check",
  title: "Compare with the exact slopes",
  prints: ["Exact slopes: call 0.6368, bet 0.01876", "0.6368", "All passed: True"],
  code: String.raw`def growth_density(x, sigma=sigma, T=T):
    """Density of the growth factor: how likely it is to land near x."""
    spread = sigma * np.sqrt(T)
    z = (np.log(x) - (r - sigma**2 / 2) * T) / spread
    return np.exp(-z**2 / 2) / (x * spread * np.sqrt(2 * np.pi))

# The call: average of the slopes of the single paths, as an area
x = np.linspace(K / S, 8, 20_001)
exact_call = np.exp(-r * T) * np.trapezoid(x * growth_density(x), x)
# The bet: its slope is the density at the strike, because raising the
# start by h moves the paths with a growth just below K / S across it
exact_bet = np.exp(-r * T) * growth_density(K / S) * K / S**2
print(f"Exact slopes: call {exact_call:.4f}, bet {exact_bet:.5f}")

good = True
for name, payoff, exact in (("call", call, exact_call),
                            ("bet", bet, exact_bet)):
    for h in (0.1, 0.01):
        d = slopes(payoff, h)
        se = d.std(ddof=1) / np.sqrt(len(d))
        off = (d.mean() - exact) / se
        good = good and abs(off) < 3
        print(f"{name:<5} h = {h:<5} error {d.mean() - exact:+.5f}, "
              f"{off:+.1f} standard errors")

# Now take the limit on each path first, and average afterwards
limit_call = np.exp(-r * T) * np.where(S * growth > K, growth, 0.0)
limit_bet = np.zeros_like(growth)          # a flat payoff has slope 0
print(f"Limit first: call {limit_call.mean():.4f}, bet {limit_bet.mean():.4f}")
se = limit_call.std(ddof=1) / np.sqrt(len(limit_call))
good = good and abs(limit_call.mean() - exact_call) < 3 * se
print("All passed:", bool(good))`,
};

const sensitivity: Cell = {
  id: "5.4/sensitivity",
  title: "Which raise is best, and what moves the hedge?",
  prints: ["about 1.3, error 2.3%", "one year 18.8, one month 68.7, one week 143.7"],
  code: String.raw`import matplotlib.pyplot as plt

def chance_above(start):
    """Chance under Q that a price that begins at 'start' ends above K."""
    grid = np.linspace(K / start, 8, 20_001)
    return np.trapezoid(growth_density(grid), grid)

paths = 100_000
raises = np.geomspace(0.01, 20, 34)
base, disc = chance_above(S), np.exp(-r * T)
error = {"bet": [], "call": []}
for h in raises:
    # The bet: too large a raise bends the answer, too small a one is noisy
    p = chance_above(S + h) - base
    bend = disc * p / h - exact_bet
    noise = disc * np.sqrt(p * (1 - p)) / h / np.sqrt(paths)
    error["bet"].append(np.hypot(bend, noise) / exact_bet)
    d = slopes(call, h)
    miss, noise = d.mean() - limit_call.mean(), d.std() / np.sqrt(paths)
    error["call"].append(np.hypot(miss, noise) / exact_call)

best = raises[int(np.argmin(error["bet"]))]
print(f"Best raise for the bet with 100,000 paths: about {best:.1f}, "
      f"error {min(error['bet']):.1%}")
print(f"With a raise of 0.01 the error is {error['bet'][0]:.0%} for the bet "
      f"and {error['call'][0]:.1%} for the call")

times = {"one year": 1, "one month": 1 / 12, "one week": 1 / 52}
print("Shares that hedge 1,000 bets:")
for vol in (0.10, 0.20, 0.30):
    n = [1000 * np.exp(-r * t) * growth_density(K / S, vol, t) * K / S**2
         for t in times.values()]
    row = ", ".join(f"{k} {v:.1f}" for k, v in zip(times, n))
    print(f"  volatility {vol:.0%}: {row}")

fig, ax = plt.subplots()
ax.loglog(raises, error["bet"], color="C1", label="Bet, pays 1 or 0")
ax.loglog(raises, error["call"], color="C0", label="Call")
ax.set_xlabel("Start raised by")
ax.set_ylabel("Typical error, as a share of the slope")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "5.4/fit",
  title: "A bet that ends tomorrow, hedged from a price history",
  prints: ["SYNTHETIC", "bell curve with this volatility: 349", "counted within 0.15%: 413", "408"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC daily moves, not a real market: ten years, volatility 1.2% a
# day, with more quiet days and more wild days than a bell curve has.
maker = np.random.default_rng(seed=7)
moves = 0.012 * maker.standard_t(5, 2520) / np.sqrt(5 / 3)
n = len(moves)

# The hedge of a bet at the strike is the density of tomorrow's move at 0,
# divided by the price
daily = moves.std(ddof=1)
bell = 1000 / (daily * np.sqrt(2 * np.pi)) / S
bell_se = bell / np.sqrt(n) * np.std((moves / daily)**2) / 2
print("SYNTHETIC moves:", n, f"days, volatility {daily:.2%} a day")
print("Shares that hedge 1,000 bets ending tomorrow")
print(f"  bell curve with this volatility: {bell:.0f} ± {1.96 * bell_se:.0f}")

# Without a formula: count the days that landed close to the strike
for h in (0.0060, 0.0030, 0.0015):
    share = np.mean(np.abs(moves) < h)
    count = 1000 * share / (2 * h) / S
    se = 1000 * np.sqrt(share * (1 - share) / n) / (2 * h) / S
    print(f"  counted within {h:.2%}: {count:.0f} ± {1.96 * se:.0f}")
print(f"  truth in this made-up world: {379.6 * np.sqrt(5 / 3) / 1.2:.0f}")

fig, ax = plt.subplots()
edges = np.linspace(-0.05, 0.05, 41)
ax.hist(moves, bins=edges, density=True, color="C1", alpha=0.6,
        label="Synthetic days")
grid = np.linspace(-0.05, 0.05, 300)
ax.plot(grid, np.exp(-(grid / daily)**2 / 2) / (daily * np.sqrt(2 * np.pi)),
        color="C2", label="Bell curve, same volatility")
ax.axvline(0, color="C4", linestyle="--")
ax.set_xlabel("Move in one day")
ax.set_ylabel("Density")
ax.legend()
plt.show()`,
};

const capped: Cell = {
  id: "5.4/capped",
  title: "Your turn: capped_averages",
  code: String.raw`import numpy as np

def capped_averages(x, caps):
    """x holds amounts of at least 0. For each number in caps, give back
    the average of x when no amount counts for more than that number."""
    raise NotImplementedError


# SYNTHETIC repair bills, with a few very large ones
bills = 100 / np.random.default_rng(seed=5).random(100_000)**0.7
caps = [1e2, 1e3, 1e4, 1e5]
for c, a in zip(caps, capped_averages(bills, caps)):
    print(f"Cap {c:>9,.0f}: average {a:.1f}")
print(f"No cap:         average {bills.mean():.1f}")`,
  check: String.raw`import numpy as np
x = np.array([1.0, 2.0, 5.0, 12.0])
out = capped_averages(x, [2.0, 10.0, 100.0])
expect(out is not None, "capped_averages gives nothing back. Does it end with a return line?")
expect(np.size(out) == 3, f"Give back one average for each cap. For three caps yours has {np.size(out)} numbers.")
out = np.asarray(out, dtype=float)
expect(not close(out[1], 8 / 3, 1e-9), "You left out the amounts above the cap. They still count, as much as the cap allows.")
expect(not close(out[1], 2.0, 1e-9), "You counted the amounts above the cap as 0. They count for the cap itself.")
expect(not close(out[1], 18.0, 1e-9), "That is the sum. Divide by the number of amounts.")
expect(close(out[1], 4.5, 1e-9), f"With a cap of 10 the amounts 1, 2, 5, 12 count as 1, 2, 5, 10, so 4.5 on average. Yours is {out[1]:.4f}.")
expect(close(out[0], 1.75, 1e-9), f"With a cap of 2 they count as 1, 2, 2, 2, so 1.75. Yours is {out[0]:.4f}.")
expect(close(out[2], 5.0, 1e-9), f"A cap of 100 changes nothing here, so the average is 5. Yours is {out[2]:.4f}.")
expect(np.allclose(np.asarray(capped_averages([3.0, 1.0], [2.0]), dtype=float), 1.5), "It fails when x is a plain list. Use np.minimum, or turn x into an array first.")
expect(close(x.sum(), 20.0, 1e-12), "Your function changes the list it is given. Work on a copy.")`,
  solution: String.raw`import numpy as np

def capped_averages(x, caps):
    """x holds amounts of at least 0. For each number in caps, give back
    the average of x when no amount counts for more than that number."""
    return np.array([np.minimum(x, c).mean() for c in caps])


# SYNTHETIC repair bills, with a few very large ones
bills = 100 / np.random.default_rng(seed=5).random(100_000)**0.7
caps = [1e2, 1e3, 1e4, 1e5]
for c, a in zip(caps, capped_averages(bills, caps)):
    print(f"Cap {c:>9,.0f}: average {a:.1f}")
print(f"No cap:         average {bills.mean():.1f}")`,
};

export const cells = { bump, check, sensitivity, fit, capped };
