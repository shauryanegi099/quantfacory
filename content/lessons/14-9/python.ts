import type { Cell } from "@/lib/python/types";

const fade: Cell = {
  id: "14.9/fade",
  title: "Two markets, one month, one week",
  prints: ["4      5.78 ± 0.16            0.0557", "3      4.15 ± 0.14", "2      2.75 ± 0.11", "1      1.30 ± 0.07"],
  code: String.raw`import numpy as np

SIGMA, RATE, M, SD = 0.20, 0.5, -0.10, 0.15      # small moves, then the jumps

def factors(rng, n, T, sigma=SIGMA, rate=RATE, m=M, sd=SD):
    """Price at expiry divided by today's forward price, n futures under Q."""
    k = np.exp(m + sd**2 / 2) - 1                # average relative jump
    count = rng.poisson(rate * T, n)
    small = (-rate * k - sigma**2 / 2) * T
    small = small + sigma * np.sqrt(T) * rng.normal(size=n)
    jumps = m * count + sd * np.sqrt(count) * rng.normal(size=n)
    return np.exp(small + jumps)

def put(ends, K):
    """Average payoff of a put on a forward price of 100, and its error."""
    pays = np.maximum(K - 100 * ends, 0)
    return pays.mean(), pays.std() / np.sqrt(len(pays))

total = np.sqrt(SIGMA**2 + RATE * (M**2 + SD**2))   # the same yearly variance
rng = np.random.default_rng(seed=149)
n = 1_000_000
print("put on 100 units, strike 20% below the forward, by simulation")
print("weeks      with jumps         without jumps")
for weeks in (4, 3, 2, 1):
    T = 7 * weeks / 365
    a, error = put(factors(rng, n, T), 80)
    b, _ = put(factors(rng, n, T, sigma=total, rate=0), 80)
    print(f"{weeks:>5}{100 * a:10.2f} ± {200 * error:.2f}{100 * b:18.4f}")`,
};

const choice: Cell = {
  id: "14.9/choice",
  title: "One share, three sets of prices",
  prints: ["0.264 ± 0.003", "0.447 ± 0.004", "0.443 ± 0.004"],
  code: String.raw`# The same share with the same small moves. Only the weights of its jumps differ.
T, n = 30 / 365, 2_000_000
worlds = {"as in the past": dict(rate=0.5, m=-0.10),
          "twice as often": dict(rate=1.0, m=-0.10),
          "twice as deep": dict(rate=0.5, m=-0.20)}

print("30 days to expiry      average price   put 90          call 100")
for name, w in worlds.items():
    ends = factors(np.random.default_rng(seed=3), n, T, **w)
    average = 100 * ends.mean()
    p, p_error = put(ends, 90)
    call = np.maximum(100 * ends - 100, 0)
    print(f"{name:<22}{average:10.2f}{p:12.3f} ± {2 * p_error:.3f}"
          f"{call.mean():9.2f} ± {2 * call.std() / np.sqrt(n):.2f}")`,
};

const check: Cell = {
  id: "14.9/check",
  title: "A known price, a fair forward, and the limit",
  prints: ["11.6824  known  11.6617", "limit of price / years: 0.649", "28 days: 0.762", "2 days: 0.654 ± 0.025", "All passed: True"],
  code: String.raw`rng = np.random.default_rng(seed=15)
n = 2_000_000
D, F = np.exp(-0.05), 100 * np.exp(0.05)
ends = factors(rng, n, 1.0)
pay = D * np.maximum(F * ends - 100, 0)
plain = factors(rng, n, 1.0, rate=0)
pay_plain = D * np.maximum(F * plain - 100, 0)
# 11.6617 and 10.4506: from the tested library behind the animations
rows = [("average of the factors", ends, 1.0),
        ("one-year call, jumps", pay, 11.6617),
        ("one-year call, no jumps", pay_plain, 10.4506)]
ok = []
for name, x, known in rows:
    error = x.std() / np.sqrt(n)
    ok.append(abs(x.mean() - known) < 3 * error)
    print(f"{name:<26}{x.mean():9.4f}  known {known:8.4f}  "
          f"{(x.mean() - known) / error:+.1f} errors")

# The limit: price / time goes to rate x average payoff of a single jump
one_jump = 100 * np.exp(M + SD * rng.normal(size=n))
limit = RATE * np.maximum(80 - one_jump, 0).mean()
print(f"\nput 80, limit of price / years: {limit:.3f}")
for days in (28, 7, 2):
    T = days / 365
    p, error = put(factors(rng, 4 * n, T), 80)
    print(f"{days:>4} days: {p / T:.3f} ± {2 * error / T:.3f}")
ok.append(abs(p / T - limit) < 0.02 + 3 * error / T)
print("All passed:", all(ok))`,
};

const sensitivity: Cell = {
  id: "14.9/sensitivity",
  title: "Which input moves which option",
  prints: ["volatility between jumps                   +2                +52                +22                +20", "+60"],
  code: String.raw`import matplotlib.pyplot as plt

def one_price(days, K, **change):
    n = 1_500_000 if days < 10 else 250_000      # few futures reach a far strike
    ends = factors(np.random.default_rng(seed=4), n, days / 365, **change)
    if K < 100:
        return put(ends, K)[0]
    return np.maximum(100 * ends - K, 0).mean()

options = {"put 80, 7 days": (7, 80), "put 90, 30 days": (30, 90),
           "call 100, 30 days": (30, 100), "call 100, 1 year": (365, 100)}
changes = {"volatility between jumps": dict(sigma=1.25 * SIGMA),
           "jumps a year": dict(rate=1.25 * RATE),
           "average log jump": dict(m=1.25 * M),
           "spread of the jumps": dict(sd=1.25 * SD)}
table = np.zeros((len(changes), len(options)))
for j, option in enumerate(options.values()):
    base = one_price(*option)
    for i, change in enumerate(changes.values()):
        table[i, j] = 100 * (one_price(*option, **change) / base - 1)

print("change of the price in %, if one input is a quarter larger")
print(" " * 26 + "".join(f"{name:>19}" for name in options))
for name, row in zip(changes, table):
    print(f"{name:<26}" + "".join(f"{x:+19.0f}" for x in row))

fig, ax = plt.subplots(figsize=(8, 3.6))
colors = ["C0", "C1", "C2", "C4"]
for i, name in enumerate(changes):
    ax.bar(np.arange(4) + 0.2 * i - 0.3, table[i], 0.2, color=colors[i],
           label=name)
ax.set_xticks(range(4), list(options))
ax.set_ylabel("Change of the price, %")
ax.legend()
plt.show()`,
};

const fit: Cell = {
  id: "14.9/fit",
  title: "Jumps in a record, and jumps in prices",
  prints: ["SYNTHETIC", "record: 7 jumps, 0.7 a year, give or take 0.5", "1.08 a year, give or take 0.02. Typical miss 2%", "1.06 a year, give or take 0.15. Typical miss 20%", "1.02 a year, give or take 0.07. Typical miss 10%"],
  code: String.raw`import matplotlib.pyplot as plt

# SYNTHETIC: a share that jumps 0.5 times a year, and an option market that
# charges as if it jumped once a year. Quotes of far puts carry 5% errors.
rng = np.random.default_rng(seed=21)
strikes = np.array([70.0, 75.0, 80.0])
days = np.array([5, 7, 10])
true_ends = {d: factors(rng, 4_000_000, d / 365, rate=1.0) for d in days}
T = np.repeat(days, 3) / 365
K = np.tile(strikes, 3)
quotes = np.array([put(true_ends[d], x)[0] for d in days for x in strikes])
quotes *= 1 + 0.05 * rng.normal(size=len(quotes))

def rate_in(quotes, m, sd):
    """The jump rate that fits: quote = rate x years x payoff of one jump."""
    draws = np.random.default_rng(seed=1).normal(size=400_000)
    one = 100 * np.exp(m + sd * draws)
    x = T * np.array([np.maximum(k - one, 0).mean() for k in K])
    weight = 1 / quotes**2                       # equal errors in percent
    rate = np.sum(weight * x * quotes) / np.sum(weight * x**2)
    miss = quotes / (rate * x) - 1
    error = np.sqrt(np.sum(miss**2) / (len(x) - 1) / len(x)) * rate
    return rate, error, 100 * np.sqrt(np.mean(miss**2))

years = 10
seen = np.random.default_rng(seed=8).poisson(0.5 * years)
print("SYNTHETIC market, 9 quotes and a record of ten years")
print(f"record: {seen} jumps, {seen / years:.1f} a year, "
      f"give or take {2 * np.sqrt(seen) / years:.1f}")
for m, sd in [(-0.10, 0.15), (-0.15, 0.12), (-0.05, 0.18)]:
    rate, error, miss = rate_in(quotes, m, sd)
    print(f"prices, if jumps are {m:.2f} ± {sd:.2f}: {rate:.2f} a year, "
          f"give or take {2 * error:.2f}. Typical miss {miss:.0f}%")`,
};

const split: Cell = {
  id: "14.9/split",
  title: "Your turn: split_reward",
  code: String.raw`import numpy as np

def split_reward(mu, r, sigma, rate, k, rate_q, k_q):
    """Split the reward mu - r that a jumping share pays above the bank rate.

    mu:  average growth in the real world, jumps included
    rate, k:      jumps a year and their average relative size, real world
    rate_q, k_q:  the same two under the pricing measure
    Give back two numbers that add up to mu - r:
      jumps:  the part that is paid for carrying the jumps
      theta:  the part for the small moves, per unit of volatility.
              (So theta itself times sigma is the second part.)
    """
    raise NotImplementedError


jumps, theta = split_reward(0.10, 0.05, 0.20, 0.5, -0.085, 1.0, -0.085)
print(f"for jumps {jumps:.4f} a year, for small moves {theta * 0.20:.4f}")`,
  check: String.raw`import numpy as np
args = (0.12, 0.04, 0.25, 0.4, -0.10, 0.9, -0.12)
out = split_reward(*args)
expect(out is not None, "split_reward gives nothing back. Does it end with a return line?")
expect(np.size(out) == 2, "Give back two numbers: jumps and theta.")
jumps, theta = [float(np.ravel(v)[0]) for v in out]
want = 0.4 * -0.10 - 0.9 * -0.12
expect(not close(jumps, -want, 1e-9), "The sign of jumps is turned round. If the pricing measure has more or deeper falls than the real world, carrying them is rewarded: the part is positive.")
expect(not close(jumps, (0.9 - 0.4) * 0.12, 1e-9) and not close(jumps, (0.9 - 0.4) * 0.10, 1e-9), "Both the rate and the average size change. Compare rate * k with rate_q * k_q.")
expect(close(jumps, want, 1e-9), f"In the test, jumps should be {want:.4f}: the average fall per year under the pricing measure is that much worse than in the real world. Yours is {jumps:.4f}.")
expect(not close(theta, 0.08 / 0.25, 1e-9), "This is (mu - r) / sigma, as if small moves earned the whole reward. Take off the part for the jumps first.")
expect(not close(theta, 0.08 - want, 1e-9), "Divide by sigma: theta is the reward per unit of volatility.")
expect(close(theta, (0.08 - want) / 0.25, 1e-9), f"The two parts must add up to mu - r = 0.08. With yours, jumps + theta * sigma is {jumps + 0.25 * theta:.4f}.")
j, t = split_reward(0.10, 0.05, 0.20, 0.5, -0.085, 0.5, -0.085)
expect(close(j, 0, 1e-12) and close(t, 0.25, 1e-9), "If the jumps have the same weights in both measures, they earn nothing, and theta is (mu - r) / sigma.")`,
  solution: String.raw`import numpy as np

def split_reward(mu, r, sigma, rate, k, rate_q, k_q):
    """Split the reward mu - r that a jumping share pays above the bank rate."""
    jumps = rate * k - rate_q * k_q
    theta = (mu - r - jumps) / sigma
    return jumps, theta


jumps, theta = split_reward(0.10, 0.05, 0.20, 0.5, -0.085, 1.0, -0.085)
print(f"for jumps {jumps:.4f} a year, for small moves {theta * 0.20:.4f}")`,
};

export const cells = { fade, choice, check, sensitivity, fit, split };
