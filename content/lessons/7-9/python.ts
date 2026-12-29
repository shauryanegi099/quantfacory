import type { Cell } from "@/lib/python/types";

const copy: Cell = {
  id: "7.9/copy",
  title: "Copy the highest point of a path",
  prints: ["exact 0.798", "missing  0.042", "Share of the spread left   6.9%"],
  code: String.raw`import numpy as np
from scipy.special import ndtr                 # normal distribution function

average = np.sqrt(2 / np.pi)                   # E[highest point] for T = 1

def copy_highest(trades, paths=20_000, seed=9):
    """Copy the highest point of Brownian paths by trading the path itself."""
    rng = np.random.default_rng(seed=seed)
    h = 1 / trades
    B, M, gain = np.zeros((3, paths))          # path, its highest point, gain
    for i in range(trades):
        left = 1 - i * h                       # time left
        H = 2 * ndtr(-(M - B) / np.sqrt(left))
        dB = np.sqrt(h) * rng.standard_normal(paths)
        gain += H * dB
        # the highest point between two looks, drawn from its exact law
        U = 1 - rng.random(paths)
        top = B + (dB + np.sqrt(dB**2 - 2 * h * np.log(U))) / 2
        M = np.maximum(M, top)
        B = B + dB
    return M, gain

M, gain = copy_highest(250)
missing = M - (average + gain)
print(f"Average of the payoff      {M.mean():.3f}   exact {average:.3f}")
print(f"Spread of the payoff       {M.std():.3f}")
print(f"Spread of what is missing  {missing.std():.3f}")
print(f"Share of the spread left   {missing.std() / M.std():.1%}")
print("\nThree paths:    paid    average + gain")
for j in range(3):
    print(f"{M[j]:20.3f} {average + gain[j]:17.3f}")`,
};

const check: Cell = {
  id: "7.9/check",
  title: "Known errors, and the holding found without a formula",
  prints: ["All within 3 standard errors: True"],
  code: String.raw`import numpy as np

rng = np.random.default_rng(seed=7)

def square_error(trades, paths=40_000):
    """What is left of B_1 squared when 2B is held between the trades."""
    dB = rng.standard_normal((paths, trades)) / np.sqrt(trades)
    B = np.cumsum(dB, axis=1)
    before = np.column_stack([np.zeros(paths), B[:, :-1]])
    return B[:, -1]**2 - 1 - (2 * before * dB).sum(axis=1)

worst = 0
print("Copying the square: mean squared error")
print("trades   sample    exact 2/n")
for n in [10, 40, 160]:
    e2 = square_error(n)**2
    z = (e2.mean() - 2 / n) / (e2.std() / np.sqrt(len(e2)))
    worst = max(worst, abs(z))
    print(f"{n:6d} {e2.mean():8.4f} {2 / n:12.4f}")

# The holding today, from payoffs only: E[X * first move] / h
paths, h = 2_000_000, 0.01
first = np.sqrt(h) * rng.standard_normal(paths)
end = first + np.sqrt(1 - h) * rng.standard_normal(paths)
print("\nHolding at time 0, from E[X * first move] / h")
payoffs = {"the end": (end, 1.0), "its square": (end**2, 0.0),
           "its cube": (end**3, 3.0),
           "1 if above 0": (1.0 * (end > 0), 1 / np.sqrt(2 * np.pi))}
for name, (X, exact) in payoffs.items():
    y = (X - X.mean()) * first / h
    se = y.std() / np.sqrt(paths)
    worst = max(worst, abs(y.mean() - exact) / se)
    print(f"{name:14s} {y.mean():7.3f}  exact {exact:6.3f}  error/SE "
          f"{(y.mean() - exact) / se:5.1f}")
print("\nAll within 3 standard errors:", worst < 3)`,
};

const sensitivity: Cell = {
  id: "7.9/sensitivity",
  title: "How many trades does a good copy need?",
  prints: ["highest point", "above 0"],
  code: String.raw`import matplotlib.pyplot as plt
import numpy as np
from scipy.special import ndtr

rules = {                                      # payoff and holding
    "end squared": (lambda B, M: B**2, lambda B, M, s: 2 * B),
    "end cubed": (lambda B, M: B**3, lambda B, M, s: 3 * B**2 + 3 * s),
    "highest point": (lambda B, M: M,
                      lambda B, M, s: 2 * ndtr(-(M - B) / np.sqrt(s))),
    "1 if above 0": (lambda B, M: 1.0 * (B > 0),
                     lambda B, M, s: np.exp(-B**2 / (2*s)) / np.sqrt(2*np.pi*s)),
}

def left_over(name, trades, paths=6_000, seed=5):
    """Share of the spread that is missing at the end."""
    payoff, holding = rules[name]
    rng = np.random.default_rng(seed=seed)
    h = 1 / trades
    B, M, gain = np.zeros((3, paths))
    for i in range(trades):
        dB = np.sqrt(h) * rng.standard_normal(paths)
        gain += holding(B, M, 1 - i * h) * dB
        U = 1 - rng.random(paths)
        M = np.maximum(M, B + (dB + np.sqrt(dB**2 - 2*h*np.log(U))) / 2)
        B = B + dB
    X = payoff(B, M)
    return (X - gain).std() / X.std()

counts = [10, 40, 160, 640]
print("Share of the spread left over")
print(f"{'trades':>16s}" + "".join(f"{n:8d}" for n in counts))
fig, ax = plt.subplots(figsize=(6.4, 3.8))
colours = ["C4", "C0", "C2", "C1"]
for (name, _), colour in zip(rules.items(), colours):
    shares = [left_over(name, n) for n in counts]
    print(f"{name:>16s}" + "".join(f"{s:8.1%}" for s in shares))
    ax.loglog(counts, shares, "o-", color=colour, label=name)
ax.set(xlabel="Trades in the year", ylabel="Share of the spread left")
ax.set_xticks(counts, counts)
ax.set_yticks([0.05, 0.1, 0.2, 0.4], ["5%", "10%", "20%", "40%"])
ax.minorticks_off()
ax.legend(fontsize=8)
plt.tight_layout()
plt.show()

print("\nA second noise with correlation rho, trading without pause:")
for rho in [1.0, 0.99, 0.95, 0.9, 0.7, 0.5]:
    print(f"rho = {rho:4.2f}   left {np.sqrt(1 - rho**2):6.1%}")`,
};

const fit: Cell = {
  id: "7.9/fit",
  title: "Is there a second source of chance in these data?",
  prints: ["SYNTHETIC", "95% range"],
  code: String.raw`import numpy as np

# SYNTHETIC, not real prices: 500 days. A contract gains with the traded
# asset (true correlation 0.9 on ordinary days). On six days both jump.
rng = np.random.default_rng(seed=12)
days, rho = 500, 0.9
asset = rng.standard_normal(days)
own = rng.standard_normal(days)
contract = rho * asset + np.sqrt(1 - rho**2) * own
jump_days = rng.choice(days, 6, replace=False)
jump = 4 * rng.choice([-1, 1], 6)
asset[jump_days] += jump
contract[jump_days] += 0.9 * jump + 0.25 * jump**2       # a bent response

def left_over(x, y):
    """Share of the spread that the best fixed holding leaves."""
    return np.sqrt(1 - np.corrcoef(x, y)[0, 1]**2)

draws = rng.integers(0, days, size=(4000, days))
again = [left_over(asset[d], contract[d]) for d in draws]
low, high = np.quantile(again, [0.025, 0.975])
print(f"SYNTHETIC: {days} days, true share left on ordinary days "
      f"{np.sqrt(1 - rho**2):.0%}")
print(f"Measured share left  {left_over(asset, contract):.0%}, "
      f"95% range {low:.0%} to {high:.0%}")

beta = np.cov(asset, contract)[0, 1] / asset.var(ddof=1)
rest = contract - contract.mean() - beta * (asset - asset.mean())
size = np.abs(rest) / np.median(np.abs(rest)) * 0.6745
order = np.argsort(size)[::-1]
print("\nThe largest leftovers, in robust standard deviations:")
print("  ".join(f"{s:.1f}" for s in size[order[:8]]))
print("With a bell, the largest of 500 is usually near 3")
quiet = np.setdiff1d(np.arange(days), order[:6])
print(f"\nWithout the six largest: share left "
      f"{left_over(asset[quiet], contract[quiet]):.0%}")
found = len(set(order[:6]) & set(jump_days))
print(f"Of these six, {found} are days with a jump")`,
};

const bets: Cell = {
  id: "7.9/bets",
  title: "Your turn: the bets for a series",
  prints: [],
  code: String.raw`import numpy as np

def bets(need, prize=100.0):
    """Bets that turn even bets on single games into a bet on the series.

    The series is won by the first team with 'need' wins. You must end
    with +prize if your team wins it and with -prize if it loses.
    Return an array: bets[w, l] is the bet at the score w to l,
    for w and l from 0 to need - 1."""
    raise NotImplementedError

print(np.round(bets(4), 2))`,
  check: String.raw`b = np.asarray(bets(4), dtype=float)
expect(b.shape == (4, 4), "Return an array with one row for each number of wins 0 to 3 and one column for each number of losses 0 to 3.")
expect(not np.allclose(b[3, 3], 200), "At 3 to 3 you need +100 or -100 from a purse of 0. The bet is half of the gap between the two next values.")
expect(close(b[3, 3], 100, 1e-6), "At 3 to 3 the next game decides everything, so the bet is the whole prize, 100.")
expect(not np.allclose(b, b[0, 0]), "The bet has to change with the score. Work backwards from the end of the series.")
expect(not np.allclose(b[3, 0], 0), "At 3 to 0 the series is not over. A lost game takes the value from 87.5 down to 75, so there is something to bet.")
expect(close(b[3, 0], 12.5, 1e-6), "At 3 to 0 a win leads to 100 and a loss to 75. The bet is half of that gap, 12.5.")
expect(close(b[2, 1], 37.5, 1e-6), "At 2 to 1 the bet is wrong. The value at a score is the average of the two next values, and b[w, l] has the wins first.")
expect(close(b[1, 0], 31.25, 1e-6) and close(b[0, 0], 31.25, 1e-6), "The late scores are right and the first ones are not. Fill the table backwards, from the end of the series to 0 to 0.")
c = np.asarray(bets(2, prize=10.0), dtype=float)
expect(np.allclose(c, [[5, 5], [5, 10]]), "It works for four wins. Use 'need' and 'prize' instead of fixed numbers.")
rng = np.random.default_rng(seed=1)
for _ in range(200):
    w = l = 0
    purse = 0.0
    while w < 4 and l < 4:
        stake = b[w, l]
        if rng.random() < 0.5:
            purse, w = purse + stake, w + 1
        else:
            purse, l = purse - stake, l + 1
    expect(close(purse, 100 if w == 4 else -100, 1e-6), "In one of 200 series played with your bets, the purse did not end at +100 or -100.")`,
  solution: String.raw`import numpy as np

def bets(need, prize=100.0):
    value = np.zeros((need + 1, need + 1))
    value[need, :] = prize            # series won
    value[:, need] = -prize           # series lost
    stake = np.zeros((need, need))
    for w in range(need - 1, -1, -1):
        for l in range(need - 1, -1, -1):
            won, lost = value[w + 1, l], value[w, l + 1]
            value[w, l] = (won + lost) / 2
            stake[w, l] = (won - lost) / 2
    return stake`,
};

export const cells = { copy, check, sensitivity, fit, bets };
